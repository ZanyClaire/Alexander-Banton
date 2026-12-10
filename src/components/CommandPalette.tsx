import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  FolderGit2,
  Layers,
  Mail,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PROFILE } from '../data/seedProjects';
import { AppView, PortfolioSettings, Project } from '../types/portfolio';
import { CommandItem, filterCommandItems } from '../utils/studioExtras';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  settings: PortfolioSettings;
  activeView: AppView;
  onNavigateSection: (selector: string) => void;
  onInspectProject: (project: Project) => void;
  onOpenResume: () => void;
  onToggleStudio: () => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  settings,
  activeView,
  onNavigateSection,
  onInspectProject,
  onOpenResume,
  onToggleStudio,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.published),
    [projects]
  );

  const allItems = useMemo<CommandItem[]>(() => {
    const githubHref = settings.githubUrl || PROFILE.githubUrl;

    const actionItems: CommandItem[] = [
      {
        id: 'action-resume',
        group: 'Actions',
        title: 'Open CV / Resume Preview',
        subtitle: `Formal curriculum vitae for ${PROFILE.legalFullName}`,
        keywords: ['cv', 'resume', 'pdf', 'download', 'print'],
      },
      {
        id: 'action-copy-email',
        group: 'Actions',
        title: copiedNotice ? 'Email Copied to Clipboard' : 'Copy Direct Email',
        subtitle: PROFILE.email,
        keywords: ['email', 'contact', 'copy', 'gmail', 'hire'],
      },
      {
        id: 'action-studio',
        group: 'Actions',
        title: activeView === 'portfolio' ? 'Open Owner Studio' : 'Return to Public Portfolio',
        subtitle: 'Manage projects, credentials, inquiries & analytics',
        keywords: ['admin', 'owner', 'studio', 'cms', 'dashboard'],
      },
      ...(githubHref
        ? [
            {
              id: 'action-github',
              group: 'Actions' as const,
              title: 'Open GitHub Profile',
              subtitle: githubHref.replace(/^https?:\/\//, ''),
              keywords: ['github', 'code', 'repos', 'open source', 'zanyclaire'],
            },
          ]
        : []),
    ];

    const sectionItems: CommandItem[] = [
      {
        id: 'section-work',
        group: 'Sections',
        title: 'Selected Work & Case Studies',
        subtitle: 'Browse UI/UX designs and full-stack software builds',
        keywords: ['work', 'projects', 'portfolio', 'builds'],
      },
      {
        id: 'section-services',
        group: 'Sections',
        title: 'AGB SOFTWARE Capabilities',
        subtitle: 'Web engineering, UI/UX systems, and MVP builds',
        keywords: ['services', 'agb', 'hire', 'freelance', 'studio', 'mvp'],
      },
      {
        id: 'section-github',
        group: 'Sections',
        title: 'Live GitHub Proof of Work',
        subtitle: 'Recent public repositories and coding activity',
        keywords: ['github', 'activity', 'commits', 'open source'],
      },
      {
        id: 'section-about',
        group: 'Sections',
        title: 'About, Stack & Credentials',
        subtitle: 'BSIT education, certifications, and technical focus',
        keywords: ['about', 'skills', 'credentials', 'education', 'bsit'],
      },
      {
        id: 'section-contact',
        group: 'Sections',
        title: 'Send an Inquiry',
        subtitle: 'Direct message form for internships and projects',
        keywords: ['contact', 'message', 'inquiry', 'internship'],
      },
    ];

    const projectItems: CommandItem[] = publishedProjects.map((project) => ({
      id: `project-${project.id}`,
      group: 'Projects',
      title: project.title,
      subtitle: `${project.category} · ${project.year} · ${project.techStack.slice(0, 3).join(', ')}`,
      keywords: [project.category, project.role, ...project.techStack],
    }));

    return [...actionItems, ...projectItems, ...sectionItems];
  }, [activeView, copiedNotice, publishedProjects, settings.githubUrl]);

  const filteredItems = useMemo(
    () => filterCommandItems(allItems, query),
    [allItems, query]
  );

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      setCopiedNotice(false);
      return;
    }

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeItem = async (item: CommandItem) => {
    if (item.id === 'action-resume') {
      onClose();
      onOpenResume();
      return;
    }

    if (item.id === 'action-copy-email') {
      try {
        await navigator.clipboard?.writeText(PROFILE.email);
      } catch {
        // Ignore clipboard restriction fallback
      }
      setCopiedNotice(true);
      window.setTimeout(() => {
        onClose();
      }, 650);
      return;
    }

    if (item.id === 'action-studio') {
      onClose();
      onToggleStudio();
      return;
    }

    if (item.id === 'action-github') {
      const githubHref = settings.githubUrl || PROFILE.githubUrl;
      onClose();
      if (githubHref) {
        window.location.href = githubHref;
      }
      return;
    }

    if (item.id.startsWith('section-')) {
      const hashMap: Record<string, string> = {
        'section-work': '#work',
        'section-services': '#services',
        'section-github': '#github',
        'section-about': '#about',
        'section-contact': '#contact',
      };
      onClose();
      onNavigateSection(hashMap[item.id] ?? '#top');
      return;
    }

    if (item.id.startsWith('project-')) {
      const projectId = item.id.replace('project-', '');
      const target = publishedProjects.find((p) => p.id === projectId);
      onClose();
      if (target) {
        onInspectProject(target);
      }
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0
        );
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length > 0
            ? (prev - 1 + filteredItems.length) % filteredItems.length
            : 0
        );
        return;
      }
      if (event.key === 'Enter' && filteredItems[activeIndex]) {
        event.preventDefault();
        void executeItem(filteredItems[activeIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, filteredItems, open]);

  const renderIcon = (item: CommandItem) => {
    if (item.id === 'action-resume') return <FileText className="h-4 w-4 text-blue-400" aria-hidden="true" />;
    if (item.id === 'action-copy-email') {
      return copiedNotice ? (
        <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4 text-blue-400" aria-hidden="true" />
      );
    }
    if (item.id === 'action-github' || item.id === 'section-github') {
      return <FolderGit2 className="h-4 w-4 text-blue-400" aria-hidden="true" />;
    }
    if (item.id === 'section-contact') return <Mail className="h-4 w-4 text-blue-400" aria-hidden="true" />;
    if (item.group === 'Projects') return <Layers className="h-4 w-4 text-slate-300" aria-hidden="true" />;
    if (item.id === 'section-services') return <Sparkles className="h-4 w-4 text-blue-400" aria-hidden="true" />;
    return <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#02040a]/78 backdrop-blur-md px-4 pt-[12vh] pb-8"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick command palette"
            data-testid="command-palette"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
          >
            {/* Search input header */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <label htmlFor="command-palette-search" className="sr-only">
                Search projects, sections, or quick actions
              </label>
              <input
                ref={inputRef}
                id="command-palette-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, jump to sections, or run an action..."
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick command"
                className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors min-h-[32px] min-w-[32px]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Results list */}
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filteredItems.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-white">No matching commands</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Try searching for a project name, tech stack, CV, or GitHub.
                  </p>
                </div>
              ) : (
                <ul role="listbox" aria-label="Available commands" className="space-y-1">
                  {filteredItems.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={item.id} role="option" aria-selected={isActive}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => void executeItem(item)}
                          className={`w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors min-h-[44px] ${
                            isActive
                              ? 'bg-[#2563EB]/20 text-white'
                              : 'text-slate-200 hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="shrink-0">{renderIcon(item)}</span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-white">
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-slate-400">{item.subtitle}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[11px] text-slate-400">
                              {item.group}
                            </span>
                            {item.id === 'action-github' ? (
                              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            ) : (
                              <ArrowRight
                                className={`h-3.5 w-3.5 transition-opacity ${
                                  isActive ? 'opacity-100 text-blue-400' : 'opacity-0'
                                }`}
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Quiet keyboard hints footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#050811]/70 px-4 py-2.5 text-[11px] text-slate-400">
              <span className="font-mono">{PROFILE.brandName} · Quick Navigation</span>
              <span className="font-mono">↑↓ navigate · Enter open · Esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
