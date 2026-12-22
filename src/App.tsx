import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { Command, GitCommitVertical, LayoutGrid, Search } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AboutAndSkills } from './components/AboutAndSkills';
import { CommandPalette } from './components/CommandPalette';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GitHubActivitySection } from './components/GitHubActivitySection';
import { HeroIntro } from './components/HeroIntro';
import { Navbar } from './components/Navbar';
import { ProjectCard } from './components/ProjectCard';
import { ProjectTimeline } from './components/ProjectTimeline';
import { ScrollPortraitStage } from './components/ScrollPortraitStage';
import { ServicesSection } from './components/ServicesSection';
import { TechTagCloud } from './components/TechTagCloud';
import {
  DEFAULT_PORTFOLIO_SETTINGS,
  OWNER_EMAILS,
  SEED_MILESTONES,
  SEED_PROJECTS,
} from './data/seedProjects';

const OwnerStudio = lazy(() =>
  import('./components/OwnerStudio').then((m) => ({ default: m.OwnerStudio }))
);
const ProjectLightbox = lazy(() =>
  import('./components/ProjectLightbox').then((m) => ({ default: m.ProjectLightbox }))
);
const ResumeModal = lazy(() =>
  import('./components/ResumeModal').then((m) => ({ default: m.ResumeModal }))
);
import { auth, googleProvider } from './lib/firebase';
import {
  createCloudMilestone,
  createCloudProject,
  deleteCloudInquiry,
  deleteCloudMilestone,
  deleteCloudProject,
  recordCloudPortfolioVisit,
  recordCloudProjectLinkClick,
  recordCloudProjectOpen,
  saveCloudPortfolioSettings,
  seedStarterProjectsToCloud,
  submitCloudInquiry,
  subscribeAnalyticsSummary,
  subscribeInquiries,
  subscribeMilestones,
  subscribePortfolioSettings,
  subscribeProjects,
  subscribeViewEvents,
  updateCloudInquiryStatus,
  updateCloudMilestone,
  updateCloudProject,
} from './services/portfolioService';
import {
  AnalyticsSummary,
  AppView,
  Inquiry,
  InquiryFormValues,
  Milestone,
  PortfolioSettings,
  PortfolioSettingsFormValues,
  Project,
  ProjectCategory,
  ViewEvent,
} from './types/portfolio';
import {
  SanitizedMilestonePayload,
  SanitizedProjectPayload,
  collectProjectCategories,
  extractTechnologyTags,
  filterProjects,
  sanitizeCustomCategories,
} from './utils/portfolio';

const SESSION_VISIT_KEY = 'alexander_portfolio_visit_recorded_v1';

const EMPTY_ANALYTICS: AnalyticsSummary = {
  totalViews: 0,
  desktopViews: 0,
  mobileViews: 0,
  projectOpens: 0,
  demoClicks: 0,
  repoClicks: 0,
  updatedAtMs: Date.now(),
};

function PortfolioApp() {
  const [activeView, setActiveView] = useState<AppView>('portfolio');
  const [resumeOpen, setResumeOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [prefilledSubject, setPrefilledSubject] = useState<string>('');

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Cloud state
  const [cloudProjects, setCloudProjects] = useState<Project[]>([]);
  const [cloudMilestones, setCloudMilestones] = useState<Milestone[]>([]);
  const [cloudSettings, setCloudSettings] = useState<PortfolioSettings | null>(null);
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudAnalytics, setCloudAnalytics] = useState<AnalyticsSummary | null>(null);
  const [cloudViewEvents, setCloudViewEvents] = useState<ViewEvent[]>([]);
  const [cloudInquiries, setCloudInquiries] = useState<Inquiry[]>([]);
  const [inquiriesError, setInquiriesError] = useState<string | null>(null);

  // Offline / initial starter display fallbacks (public showcase only)
  const [fallbackProjects, setFallbackProjects] = useState<Project[]>(SEED_PROJECTS);
  const [fallbackAnalytics, setFallbackAnalytics] = useState<AnalyticsSummary>(EMPTY_ANALYTICS);

  // Portfolio filtering, layout & lightbox state
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory | 'All'>('All');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasFiltered, setHasFiltered] = useState(false);
  const [workLayout, setWorkLayout] = useState<'grid' | 'timeline'>('grid');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const visitRecordedRef = useRef(false);

  const isOwner = Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      OWNER_EMAILS.some((email) => email.toLowerCase() === user.email?.toLowerCase())
  );

  // Ensure dark architectural class stays applied (canonical & og:url are authoritative in index.html)
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Quick Command Palette
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Listen for Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe immediately to public settings and analytics (no need to wait for Firebase Auth)
  useEffect(() => {
    const unsubSettings = subscribePortfolioSettings(
      (cfg) => setCloudSettings(cfg),
      (err) => console.warn('Cloud settings fallback active:', err.message)
    );

    const unsubAnalytics = subscribeAnalyticsSummary(
      (summary) => setCloudAnalytics(summary),
      (err) => console.warn('Cloud analytics fallback active:', err.message)
    );

    return () => {
      unsubSettings();
      unsubAnalytics();
    };
  }, []);

  // Subscribe to projects and milestones immediately (re-subscribes to include drafts if owner signs in)
  useEffect(() => {
    const unsubProjects = subscribeProjects(
      isOwner,
      (items) => {
        setCloudProjects(items);
        setCloudLoaded(true);
      },
      (err) => {
        console.warn('Cloud projects fallback active:', err.message);
        setCloudLoaded(true);
      }
    );

    const unsubMilestones = subscribeMilestones(
      isOwner,
      (items) => setCloudMilestones(items),
      (err) => console.warn('Cloud milestones fallback active:', err.message)
    );

    return () => {
      unsubProjects();
      unsubMilestones();
    };
  }, [isOwner]);

  // Subscribe to owner-only collections (viewEvents & inquiries) strictly when authenticated as owner
  useEffect(() => {
    if (!authReady || !isOwner) {
      setCloudViewEvents([]);
      setCloudInquiries([]);
      setInquiriesError(null);
      return;
    }

    const unsubEvents = subscribeViewEvents(
      (events) => setCloudViewEvents(events),
      (err) => console.warn('View events listener notice:', err.message)
    );

    const unsubInquiries = subscribeInquiries(
      (items) => {
        setCloudInquiries(items);
        setInquiriesError(null);
      },
      (err) => {
        console.warn('Inquiries listener notice:', err.message);
        if (err.message.toLowerCase().includes('permission')) {
          setInquiriesError(
            `Firestore Rules are blocking ${user?.email ?? 'this account'} from reading Inquiries. Publish the updated firestore.rules in Firebase Console -> Firestore Database -> Rules to grant access.`
          );
        } else {
          setInquiriesError('Unable to load inquiries from Firestore right now.');
        }
      }
    );

    return () => {
      unsubEvents();
      unsubInquiries();
    };
  }, [authReady, isOwner, user?.email]);

  // Record a single portfolio visit per browser session (deferred after initial paint)
  useEffect(() => {
    if (visitRecordedRef.current) return;
    visitRecordedRef.current = true;

    const deviceType: 'desktop' | 'mobile' = window.innerWidth < 768 ? 'mobile' : 'desktop';

    try {
      if (window.sessionStorage.getItem(SESSION_VISIT_KEY)) {
        return;
      }
      window.sessionStorage.setItem(SESSION_VISIT_KEY, '1');
    } catch {
      // Proceed even if sessionStorage is unavailable
    }

    setFallbackAnalytics((prev) => ({
      ...prev,
      totalViews: prev.totalViews + 1,
      desktopViews: prev.desktopViews + (deviceType === 'desktop' ? 1 : 0),
      mobileViews: prev.mobileViews + (deviceType === 'mobile' ? 1 : 0),
      updatedAtMs: Date.now(),
    }));

    const scheduleRecord = () => {
      void recordCloudPortfolioVisit(deviceType).catch(() => {
        // Non-blocking when offline
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(scheduleRecord, { timeout: 2000 });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timer = window.setTimeout(scheduleRecord, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const displayedProjects = useMemo(() => {
    if (cloudProjects.length > 0) return cloudProjects;
    return fallbackProjects;
  }, [cloudProjects, fallbackProjects]);

  const displayedMilestones = useMemo(() => {
    if (cloudMilestones.length > 0) return cloudMilestones;
    return SEED_MILESTONES;
  }, [cloudMilestones]);

  const effectiveSettings = useMemo(
    () => cloudSettings ?? DEFAULT_PORTFOLIO_SETTINGS,
    [cloudSettings]
  );

  const effectiveAnalytics: AnalyticsSummary = useMemo(
    () => cloudAnalytics ?? fallbackAnalytics,
    [cloudAnalytics, fallbackAnalytics]
  );

  const effectiveViewEvents = isOwner ? cloudViewEvents : [];
  const effectiveInquiries = isOwner ? cloudInquiries : [];

  const technologyTags = useMemo(
    () => extractTechnologyTags(displayedProjects, true),
    [displayedProjects]
  );

  const publicCategories = useMemo(
    () => collectProjectCategories(displayedProjects, [], true),
    [displayedProjects]
  );

  const studioCategories = useMemo(
    () =>
      collectProjectCategories(
        cloudProjects,
        effectiveSettings.customCategories ?? [],
        false
      ),
    [cloudProjects, effectiveSettings.customCategories]
  );

  const filteredPublicProjects = useMemo(
    () =>
      filterProjects(displayedProjects, {
        category: categoryFilter,
        searchQuery,
        techTag: selectedTech,
        publishedOnly: true,
      }),
    [displayedProjects, categoryFilter, searchQuery, selectedTech]
  );

  const gridFilterKey = `${categoryFilter}|${selectedTech ?? 'all'}|${searchQuery
    .trim()
    .toLowerCase()}`;

  const publishedCount = useMemo(
    () => displayedProjects.filter((p) => p.published).length,
    [displayedProjects]
  );

  // Handlers
  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.'
        );
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in was cancelled. Click the button again whenever you are ready.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'This domain is not yet authorized in Firebase Authentication settings.'
        );
      } else {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Google sign-in popup was closed or blocked. Please try again.'
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleInspectProject = (project: Project) => {
    const deviceType: 'desktop' | 'mobile' = window.innerWidth < 768 ? 'mobile' : 'desktop';
    const incrementedProject: Project = { ...project, views: project.views + 1 };
    setActiveProject(incrementedProject);

    if (project.isSeed) {
      setFallbackProjects((prev) =>
        prev.map((item) => (item.id === project.id ? { ...item, views: item.views + 1 } : item))
      );
    }
    setFallbackAnalytics((prev) => ({
      ...prev,
      projectOpens: prev.projectOpens + 1,
      updatedAtMs: Date.now(),
    }));

    void recordCloudProjectOpen(project, deviceType).catch(() => {
      // Non-blocking when offline
    });
  };

  const handleTrackLinkClick = (project: Project, linkType: 'demo' | 'repo') => {
    const deviceType: 'desktop' | 'mobile' = window.innerWidth < 768 ? 'mobile' : 'desktop';

    if (project.isSeed) {
      setFallbackProjects((prev) =>
        prev.map((item) =>
          item.id === project.id
            ? {
                ...item,
                demoClicks: (item.demoClicks ?? 0) + (linkType === 'demo' ? 1 : 0),
                repoClicks: (item.repoClicks ?? 0) + (linkType === 'repo' ? 1 : 0),
              }
            : item
        )
      );
    }
    setFallbackAnalytics((prev) => ({
      ...prev,
      demoClicks: prev.demoClicks + (linkType === 'demo' ? 1 : 0),
      repoClicks: prev.repoClicks + (linkType === 'repo' ? 1 : 0),
      updatedAtMs: Date.now(),
    }));

    void recordCloudProjectLinkClick(project, linkType, deviceType).catch(() => {
      // Non-blocking when offline
    });
  };

  const handleSaveProject = async (payload: SanitizedProjectPayload, editingId?: string) => {
    if (!isOwner) throw new Error('Owner authentication required.');
    if (editingId && cloudProjects.some((p) => p.id === editingId)) {
      await updateCloudProject(editingId, payload);
    } else {
      await createCloudProject(payload);
    }
  };

  const handleTogglePublish = async (project: Project) => {
    if (!isOwner) return;
    await updateCloudProject(project.id, { published: !project.published });
  };

  const handleToggleFeature = async (project: Project) => {
    if (!isOwner) return;
    await updateCloudProject(project.id, { featured: !project.featured });
  };

  const handleDeleteProject = async (project: Project) => {
    if (!isOwner) return;
    await deleteCloudProject(project.id);
  };

  const handleSaveMilestone = async (payload: SanitizedMilestonePayload, editingId?: string) => {
    if (!isOwner) throw new Error('Owner authentication required.');
    if (editingId && cloudMilestones.some((m) => m.id === editingId)) {
      await updateCloudMilestone(editingId, payload);
    } else {
      await createCloudMilestone(payload);
    }
  };

  const handleToggleMilestonePublish = async (milestone: Milestone) => {
    if (!isOwner) return;
    await updateCloudMilestone(milestone.id, { published: !milestone.published });
  };

  const handleDeleteMilestone = async (milestone: Milestone) => {
    if (!isOwner) return;
    await deleteCloudMilestone(milestone.id);
  };

  const handleSaveSettings = async (payload: PortfolioSettingsFormValues) => {
    if (!isOwner) throw new Error('Owner authentication required.');
    await saveCloudPortfolioSettings({
      ...payload,
      customCategories: payload.customCategories ?? effectiveSettings.customCategories ?? [],
    });
  };

  const handleAddCustomCategory = async (category: string) => {
    if (!isOwner) return;
    const nextCustom = sanitizeCustomCategories([
      ...(effectiveSettings.customCategories ?? []),
      category,
    ]);
    await saveCloudPortfolioSettings({
      resumeUrl: effectiveSettings.resumeUrl,
      resumeLabel: effectiveSettings.resumeLabel,
      availabilityText: effectiveSettings.availabilityText,
      githubUrl: effectiveSettings.githubUrl,
      linkedinUrl: effectiveSettings.linkedinUrl,
      customCategories: nextCustom,
    });
  };

  const handleSubmitInquiry = async (payload: InquiryFormValues) => {
    try {
      await submitCloudInquiry(payload);
    } catch {
      throw new Error(
        'Could not deliver your message right now. Please try again in a moment.'
      );
    }
  };

  const handleToggleInquiryRead = async (inquiry: Inquiry) => {
    if (!isOwner) return;
    const nextStatus = inquiry.status === 'unread' ? 'read' : 'unread';
    await updateCloudInquiryStatus(inquiry.id, nextStatus);
  };

  const handleDeleteInquiry = async (inquiry: Inquiry) => {
    if (!isOwner) return;
    await deleteCloudInquiry(inquiry.id);
  };

  const handleNavigateSection = (selector: string) => {
    if (activeView !== 'portfolio') {
      setActiveView('portfolio');
      window.setTimeout(() => {
        document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
      return;
    }
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectServiceInquiry = (subject: string) => {
    setPrefilledSubject(subject);
    handleNavigateSection('#contact');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col bg-[#050811] text-[#F8FAFC] print:bg-white print:text-slate-900">
        {/* Fixed Full-Viewport Scroll-Driven Formal Portrait & Luminous Depth Stage */}
        {activeView === 'portfolio' && (
          <ScrollPortraitStage paused={Boolean(activeProject || resumeOpen || commandOpen)} />
        )}

        <Navbar activeView={activeView} onSelectView={setActiveView} />

        <main className="relative z-10 flex-1 print:hidden">
          <AnimatePresence mode="wait">
            {activeView === 'portfolio' ? (
              <motion.div
                key="public-portfolio"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <HeroIntro
                  totalViews={effectiveAnalytics.totalViews}
                  publishedCount={publishedCount}
                  settings={effectiveSettings}
                  onOpenResume={() => setResumeOpen(true)}
                />

                {/* Selected Works Section Floating Over Portrait Stage */}
                <section id="work" className="py-20 sm:py-28">
                  <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                      <div className="lg:col-span-6">
                        <p className="text-xs font-medium text-blue-400">Behind the Code</p>
                        <h2
                          className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.05]"
                          style={{ textWrap: 'balance' }}
                        >
                          Selected designs & engineering builds.
                        </h2>
                      </div>

                      <div className="lg:col-span-6 flex flex-col items-stretch lg:items-end gap-3">
                        <div className="flex flex-wrap items-center lg:justify-end gap-3">
                          <div
                            role="group"
                            aria-label="Project layout view"
                            className="glass-panel inline-flex items-center gap-1 rounded-xl p-1 shrink-0"
                          >
                            <button
                              type="button"
                              onClick={() => setWorkLayout('grid')}
                              aria-pressed={workLayout === 'grid'}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                                workLayout === 'grid'
                                  ? 'bg-[#2563EB] text-white shadow-sm'
                                  : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Grid</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setWorkLayout('timeline')}
                              aria-pressed={workLayout === 'timeline'}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                                workLayout === 'timeline'
                                  ? 'bg-[#2563EB] text-white shadow-sm'
                                  : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              <GitCommitVertical className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Timeline</span>
                            </button>
                          </div>

                          <div className="relative flex-1 sm:flex-initial">
                            <Search
                              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                              aria-hidden="true"
                            />
                            <label htmlFor="project-search" className="sr-only">
                              Search projects
                            </label>
                            <input
                              id="project-search"
                              type="search"
                              value={searchQuery}
                              onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setHasFiltered(true);
                              }}
                              placeholder="Search stack or title..."
                              className="glass-panel w-full sm:w-52 rounded-xl pl-10 pr-3.5 py-2 text-xs text-white placeholder:text-slate-400 min-h-[44px]"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => setCommandOpen(true)}
                            aria-label="Open quick command palette"
                            className="glass-panel inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                          >
                            <Command className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                            <span>Quick Jump</span>
                            <span className="font-mono text-[11px] text-slate-400">⌘K</span>
                          </button>
                        </div>

                        <div
                          role="group"
                          aria-label="Filter projects by category"
                          className="glass-panel flex flex-wrap items-center gap-1 rounded-xl p-1"
                        >
                          {(['All', ...publicCategories] as const).map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => {
                                setCategoryFilter(cat);
                                setHasFiltered(true);
                              }}
                              aria-pressed={categoryFilter === cat}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                                categoryFilter === cat
                                  ? 'bg-[#2563EB] text-white shadow-sm'
                                  : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <TechTagCloud
                      tags={technologyTags}
                      selectedTag={selectedTech}
                      onSelectTag={(tag) => {
                        setSelectedTech(tag);
                        setHasFiltered(true);
                      }}
                    />

                    {!cloudLoaded && displayedProjects.length === 0 ? (
                      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[0, 1].map((n) => (
                          <div
                            key={n}
                            className="glass-panel h-80 rounded-2xl animate-pulse"
                          />
                        ))}
                      </div>
                    ) : filteredPublicProjects.length === 0 ? (
                      <div className="glass-panel-strong mt-10 rounded-2xl px-6 py-14 text-center">
                        <p className="font-display text-lg font-semibold text-white">
                          No matching projects found
                        </p>
                        <p className="mt-2 text-sm text-slate-300">
                          Try clearing your search, technology filter, or switching back to all
                          categories.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryFilter('All');
                            setSelectedTech(null);
                            setSearchQuery('');
                            setHasFiltered(true);
                          }}
                          className="mt-5 rounded-full bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors min-h-[40px]"
                        >
                          Reset Filters
                        </button>
                      </div>
                    ) : workLayout === 'timeline' ? (
                      <ProjectTimeline
                        projects={filteredPublicProjects}
                        onInspect={handleInspectProject}
                        onTrackLinkClick={handleTrackLinkClick}
                      />
                    ) : (
                      <div
                        key={gridFilterKey}
                        data-testid="public-project-grid"
                        className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
                      >
                        {filteredPublicProjects.map((project, index) => {
                          const isUnfilteredAll =
                            categoryFilter === 'All' && !selectedTech && !searchQuery.trim();
                          const firstIsFeatured =
                            isUnfilteredAll && Boolean(filteredPublicProjects[0]?.featured);
                          const trailingIsOrphan =
                            firstIsFeatured &&
                            filteredPublicProjects.length >= 4 &&
                            (filteredPublicProjects.length - 1) % 2 === 1;
                          const shouldSpanFull =
                            (firstIsFeatured && index === 0) ||
                            (trailingIsOrphan && index === filteredPublicProjects.length - 1);

                          return (
                            <ProjectCard
                              key={project.id}
                              project={project}
                              featuredSpan={shouldSpanFull}
                              priority={index === 0}
                              instantReveal={hasFiltered}
                              onInspect={handleInspectProject}
                              onTrackLinkClick={handleTrackLinkClick}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>

                <AboutAndSkills
                  totalViews={effectiveAnalytics.totalViews}
                  publishedCount={publishedCount}
                  milestones={displayedMilestones}
                />

                <GitHubActivitySection settings={effectiveSettings} />

                <ServicesSection onSelectServiceInquiry={handleSelectServiceInquiry} />

                <ContactSection
                  settings={effectiveSettings}
                  prefilledSubject={prefilledSubject}
                  onOpenResume={() => setResumeOpen(true)}
                  onSubmitInquiry={handleSubmitInquiry}
                />
              </motion.div>
            ) : (
              <div key="owner-studio-wrapper" className="bg-[#050811]">
                <Suspense
                  fallback={
                    <div className="mx-auto max-w-[1200px] px-4 py-20 text-center text-sm text-slate-400">
                      Loading Owner Studio...
                    </div>
                  }
                >
                  <OwnerStudio
                    user={user}
                    isOwner={isOwner}
                    hasCloudProjects={cloudProjects.length > 0}
                    authBusy={authBusy}
                    authError={authError}
                    projects={cloudProjects}
                    availableCategories={studioCategories}
                    milestones={cloudMilestones}
                    settings={effectiveSettings}
                    analytics={effectiveAnalytics}
                    viewEvents={effectiveViewEvents}
                    inquiries={effectiveInquiries}
                    inquiriesError={inquiriesError}
                    onSignIn={handleSignIn}
                    onSignOut={handleSignOut}
                    onSeedCloudProjects={seedStarterProjectsToCloud}
                    onAddCategory={handleAddCustomCategory}
                    onSaveProject={handleSaveProject}
                    onTogglePublish={handleTogglePublish}
                    onToggleFeature={handleToggleFeature}
                    onDeleteProject={handleDeleteProject}
                    onSaveMilestone={handleSaveMilestone}
                    onToggleMilestonePublish={handleToggleMilestonePublish}
                    onDeleteMilestone={handleDeleteMilestone}
                    onSaveSettings={handleSaveSettings}
                    onPreviewResume={() => setResumeOpen(true)}
                    onToggleInquiryRead={handleToggleInquiryRead}
                    onDeleteInquiry={handleDeleteInquiry}
                    onBackToPortfolio={() => {
                      setActiveView('portfolio');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </Suspense>
              </div>
            )}
          </AnimatePresence>
        </main>

        <Footer
          onOpenStudio={() => {
            setActiveView((prev) => (prev === 'portfolio' ? 'studio' : 'portfolio'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCommandPalette={() => setCommandOpen(true)}
          activeView={activeView}
          settings={effectiveSettings}
        />

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          projects={displayedProjects}
          settings={effectiveSettings}
          activeView={activeView}
          onNavigateSection={handleNavigateSection}
          onInspectProject={handleInspectProject}
          onOpenResume={() => setResumeOpen(true)}
          onToggleStudio={() => {
            setActiveView((prev) => (prev === 'portfolio' ? 'studio' : 'portfolio'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {activeProject && (
          <Suspense fallback={null}>
            <ProjectLightbox
              project={activeProject}
              onClose={() => setActiveProject(null)}
              onTrackLinkClick={handleTrackLinkClick}
            />
          </Suspense>
        )}

        {resumeOpen && (
          <Suspense fallback={null}>
            <ResumeModal
              open={resumeOpen}
              onClose={() => setResumeOpen(false)}
              projects={displayedProjects}
              milestones={displayedMilestones}
              settings={effectiveSettings}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioApp />
    </ErrorBoundary>
  );
}
