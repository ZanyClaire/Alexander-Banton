import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  Check,
  Copy,
  Eye,
  EyeOff,
  FolderPlus,
  Inbox,
  LogIn,
  LogOut,
  Mail,
  Pencil,
  Send,
  SlidersHorizontal,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { motion } from 'motion/react';
import { OWNER_EMAIL } from '../data/seedProjects';
import {
  AnalyticsSummary,
  Inquiry,
  Milestone,
  PortfolioSettings,
  PortfolioSettingsFormValues,
  Project,
  ViewEvent,
} from '../types/portfolio';
import {
  SanitizedMilestonePayload,
  SanitizedProjectPayload,
  computePortfolioMetrics,
  formatNumber,
  formatRelativeDate,
} from '../utils/portfolio';
import { ProjectUploadForm } from './ProjectUploadForm';
import { StudioAnalyticsTab } from './StudioAnalyticsTab';
import { StudioCredentialsTab } from './StudioCredentialsTab';
import { StudioProfileSettingsTab } from './StudioProfileSettingsTab';

type StudioTab = 'projects' | 'credentials' | 'analytics' | 'inquiries' | 'settings';

interface OwnerStudioProps {
  user: User | null;
  isOwner: boolean;
  hasCloudProjects: boolean;
  authBusy: boolean;
  authError: string | null;
  projects: Project[];
  availableCategories: string[];
  milestones: Milestone[];
  settings: PortfolioSettings;
  analytics: AnalyticsSummary;
  viewEvents: ViewEvent[];
  inquiries: Inquiry[];
  inquiriesError?: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSeedCloudProjects: () => Promise<void>;
  onAddCategory: (category: string) => Promise<void>;
  onSaveProject: (payload: SanitizedProjectPayload, editingId?: string) => Promise<void>;
  onTogglePublish: (project: Project) => Promise<void>;
  onToggleFeature: (project: Project) => Promise<void>;
  onDeleteProject: (project: Project) => Promise<void>;
  onSaveMilestone: (payload: SanitizedMilestonePayload, editingId?: string) => Promise<void>;
  onToggleMilestonePublish: (milestone: Milestone) => Promise<void>;
  onDeleteMilestone: (milestone: Milestone) => Promise<void>;
  onSaveSettings: (payload: PortfolioSettingsFormValues) => Promise<void>;
  onPreviewResume: () => void;
  onToggleInquiryRead: (inquiry: Inquiry) => Promise<void>;
  onDeleteInquiry: (inquiry: Inquiry) => Promise<void>;
  onBackToPortfolio: () => void;
}

export function OwnerStudio({
  user,
  isOwner,
  hasCloudProjects,
  authBusy,
  authError,
  projects,
  availableCategories,
  milestones,
  settings,
  analytics,
  viewEvents,
  inquiries,
  inquiriesError,
  onSignIn,
  onSignOut,
  onSeedCloudProjects,
  onAddCategory,
  onSaveProject,
  onTogglePublish,
  onToggleFeature,
  onDeleteProject,
  onSaveMilestone,
  onToggleMilestonePublish,
  onDeleteMilestone,
  onSaveSettings,
  onPreviewResume,
  onToggleInquiryRead,
  onDeleteInquiry,
  onBackToPortfolio,
}: OwnerStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('projects');
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [seedingCloud, setSeedingCloud] = useState(false);
  const [replyingInquiryId, setReplyingInquiryId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [copiedReplyId, setCopiedReplyId] = useState<string | null>(null);

  const metrics = computePortfolioMetrics(projects, analytics);
  const unreadCount = inquiries.filter((i) => i.status === 'unread').length;

  const handleCopyLink = (project: Project) => {
    const shareTarget = project.liveUrl || `${window.location.origin}/#work`;
    void navigator.clipboard?.writeText(shareTarget);
    setCopiedId(project.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSeedCloud = async () => {
    setSeedingCloud(true);
    try {
      await onSeedCloudProjects();
    } finally {
      setSeedingCloud(false);
    }
  };

  const handleOpenReply = (inq: Inquiry) => {
    if (replyingInquiryId === inq.id) {
      setReplyingInquiryId(null);
      return;
    }
    setReplyingInquiryId(inq.id);
    setReplySubject(inq.subject.startsWith('Re:') ? inq.subject : `Re: ${inq.subject}`);
    setReplyBody(
      `Hi ${inq.senderName},\n\nThank you for reaching out regarding "${inq.subject}".\n\n\n\nBest regards,\nAlexander G. Banton\nAGB SOFTWARE`
    );
  };

  const handleSendViaGmail = (inq: Inquiry) => {
    const gmailUrl = `https://mail.google.com/mail/?authuser=${encodeURIComponent(
      OWNER_EMAIL
    )}&view=cm&fs=1&to=${encodeURIComponent(
      inq.senderEmail
    )}&su=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(replyBody)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    if (inq.status === 'unread') {
      void onToggleInquiryRead(inq);
    }
  };

  const handleCopyReply = (inqId: string) => {
    void navigator.clipboard?.writeText(replyBody);
    setCopiedReplyId(inqId);
    window.setTimeout(() => setCopiedReplyId(null), 1800);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="py-10 sm:py-14 min-h-[calc(100vh-4rem)]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Studio Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Public Portfolio</span>
            </button>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Owner Studio
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Upload projects & screenshots, manage credentials and your CV link, and inspect live visitor analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isOwner && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Owner Authenticated
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111622] px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[40px]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Strict Owner Authentication Gate */}
        {!isOwner ? (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 sm:p-8">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Owner Authentication
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Sign in as Alexander G. Banton
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Publishing projects, editing credentials, updating your CV link, and reading
                private inquiries are protected by Firebase Authentication and Firestore rules for
                the authorized portfolio owner.
              </p>

              {user && !isOwner && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs font-medium text-amber-800 dark:text-amber-200"
                >
                  This signed-in Google account does not have owner permissions for this portfolio.
                  Please sign out and sign in with the authorized owner account.
                </div>
              )}

              {authError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
                >
                  {authError}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {user && !isOwner ? (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors min-h-[44px]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out &amp; Switch Account</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    disabled={authBusy}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors min-h-[44px]"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{authBusy ? 'Connecting...' : 'Sign in with Google'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 sm:p-8">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Public Portfolio Snapshot
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-6">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Total Views</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-slate-950 dark:text-white tabular-nums">
                    {formatNumber(metrics.totalViews)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Live Demo Clicks</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-blue-400 tabular-nums">
                    {formatNumber(metrics.demoClicks)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Published Work</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-slate-950 dark:text-white tabular-nums">
                    {formatNumber(metrics.publishedCount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Mobile Visitors</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-slate-950 dark:text-white tabular-nums">
                    {metrics.mobileSharePct}%
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        ) : (
          <>
            {/* Cloud Starter Seed Prompt if Owner just signed into an empty DB */}
            {isOwner && !hasCloudProjects && (
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-5">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Your Cloud Firestore database is ready
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Upload your first project below, or copy the starter projects and BSIT
                    credentials into your live cloud database to customize them.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSeedCloud}
                  disabled={seedingCloud}
                  className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  {seedingCloud ? 'Publishing...' : 'Publish Starter Data to Cloud'}
                </button>
              </div>
            )}

            {/* Studio Segmented Tabs */}
            <div className="mt-8 flex items-center overflow-x-auto pb-1">
              <div
                role="tablist"
                aria-label="Owner Studio Sections"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-[#111622] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'projects'}
                  onClick={() => setActiveTab('projects')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    activeTab === 'projects'
                      ? 'bg-white dark:bg-[#1B2436] text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Projects ({projects.length})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'credentials'}
                  onClick={() => setActiveTab('credentials')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    activeTab === 'credentials'
                      ? 'bg-white dark:bg-[#1B2436] text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Credentials ({milestones.length})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'analytics'}
                  onClick={() => setActiveTab('analytics')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    activeTab === 'analytics'
                      ? 'bg-white dark:bg-[#1B2436] text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Analytics ({formatNumber(metrics.totalViews)})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'inquiries'}
                  onClick={() => setActiveTab('inquiries')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    activeTab === 'inquiries'
                      ? 'bg-white dark:bg-[#1B2436] text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Inquiries ({inquiries.length}
                    {unreadCount > 0 ? ` · ${unreadCount} new` : ''})
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'settings'}
                  onClick={() => setActiveTab('settings')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    activeTab === 'settings'
                      ? 'bg-white dark:bg-[#1B2436] text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Profile & CV</span>
                </button>
              </div>
            </div>

            {/* Tab 1: Projects & Upload */}
            {activeTab === 'projects' && (
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7">
                  <ProjectUploadForm
                    editingProject={editingProject}
                    availableCategories={availableCategories}
                    onAddCategory={onAddCategory}
                    onSave={async (payload, editingId) => {
                      await onSaveProject(payload, editingId);
                      setEditingProject(null);
                    }}
                    onCancelEdit={() => setEditingProject(null)}
                  />
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                      <div>
                        <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
                          Managed Projects
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {metrics.publishedCount} published · {metrics.draftCount} draft
                        </p>
                      </div>
                    </div>

                    {projects.length === 0 ? (
                      <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                        No projects yet. Upload your first project using the form.
                      </p>
                    ) : (
                      <ul
                        data-testid="studio-project-list"
                        className="mt-4 divide-y divide-slate-200 dark:divide-slate-800"
                      >
                        {projects.map((project) => (
                          <li key={project.id} className="py-4 first:pt-1 last:pb-1">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-950 dark:text-white truncate">
                                  {project.title}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                  <span>{project.category}</span>
                                  <span aria-hidden="true"> · </span>
                                  <span className="font-mono tabular-nums">{project.year}</span>
                                  <span aria-hidden="true"> · </span>
                                  <span className="font-mono tabular-nums">
                                    {formatNumber(project.views)} views
                                  </span>
                                  <span aria-hidden="true"> · </span>
                                  <span>{project.published ? 'Published' : 'Draft'}</span>
                                  {project.featured && (
                                    <>
                                      <span aria-hidden="true"> · </span>
                                      <span className="text-blue-400 font-medium">Featured</span>
                                    </>
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingProject(project)}
                                aria-label={`Edit ${project.title}`}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onTogglePublish(project)}
                                aria-label={
                                  project.published
                                    ? `Unpublish ${project.title}`
                                    : `Publish ${project.title}`
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                {project.published ? (
                                  <>
                                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                                    <span>Hide</span>
                                  </>
                                ) : (
                                  <>
                                    <Eye className="h-3 w-3" aria-hidden="true" />
                                    <span>Publish</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => onToggleFeature(project)}
                                aria-label={
                                  project.featured
                                    ? `Unfeature ${project.title}`
                                    : `Feature ${project.title}`
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                <Star className="h-3 w-3" aria-hidden="true" />
                                <span>{project.featured ? 'Unfeature' : 'Feature'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCopyLink(project)}
                                aria-label={`Copy link for ${project.title}`}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                {copiedId === project.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-blue-400" aria-hidden="true" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" aria-hidden="true" />
                                    <span>Copy Link</span>
                                  </>
                                )}
                              </button>

                              {confirmDeleteId === project.id ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await onDeleteProject(project);
                                      setConfirmDeleteId(null);
                                      if (editingProject?.id === project.id) {
                                        setEditingProject(null);
                                      }
                                    }}
                                    className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition-colors"
                                  >
                                    Confirm Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(project.id)}
                                  aria-label={`Delete ${project.title}`}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-950/40 transition-colors"
                                >
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Credentials & Milestones */}
            {activeTab === 'credentials' && (
              <StudioCredentialsTab
                milestones={milestones}
                onSaveMilestone={onSaveMilestone}
                onToggleMilestonePublish={onToggleMilestonePublish}
                onDeleteMilestone={onDeleteMilestone}
              />
            )}

            {/* Tab 3: Enhanced Analytics */}
            {activeTab === 'analytics' && (
              <StudioAnalyticsTab
                analytics={analytics}
                metrics={metrics}
                viewEvents={viewEvents}
                projects={projects}
              />
            )}

            {/* Tab 4: Visitor Inquiries */}
            {activeTab === 'inquiries' && (
              <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 sm:p-8">
                <h2 className="font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                  Visitor Inquiries
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Messages submitted from your public contact form (private to owner). Replies via
                  Gmail compose from <span className="font-mono">{OWNER_EMAIL}</span>.
                </p>

                {inquiriesError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-3 text-xs leading-relaxed text-amber-200"
                  >
                    {inquiriesError}
                  </div>
                )}

                {inquiries.length === 0 ? (
                  <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    No messages received yet.
                  </p>
                ) : (
                  <ul className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
                    {inquiries.map((inq) => (
                      <li key={inq.id} className="py-5 first:pt-2 last:pb-1">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-950 dark:text-white">
                              {inq.subject}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              <span>{inq.senderName}</span>
                              <span aria-hidden="true"> · </span>
                              <button
                                type="button"
                                onClick={() => handleOpenReply(inq)}
                                className="text-blue-400 hover:underline"
                                title="Open reply composer"
                              >
                                {inq.senderEmail}
                              </button>
                              <span aria-hidden="true"> · </span>
                              <span>{formatRelativeDate(inq.createdAtMs)}</span>
                              <span aria-hidden="true"> · </span>
                              <span className="font-medium text-slate-700 dark:text-slate-200">
                                {inq.status === 'unread' ? 'Unread' : 'Read'}
                              </span>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenReply(inq)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                                replyingInquiryId === inq.id
                                  ? 'border-blue-500/50 bg-blue-500/15 text-blue-300'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Send className="h-3 w-3" aria-hidden="true" />
                              <span>{replyingInquiryId === inq.id ? 'Close Reply' : 'Reply'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleInquiryRead(inq)}
                              className="rounded-md border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              {inq.status === 'unread' ? 'Mark Read' : 'Mark Unread'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteInquiry(inq)}
                              aria-label={`Delete inquiry from ${inq.senderName}`}
                              className="rounded-md border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-950/40 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {inq.message}
                        </p>

                        {replyingInquiryId === inq.id && (
                          <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0B101D] p-4 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                Reply to {inq.senderName}{' '}
                                <span className="font-normal text-slate-500 dark:text-slate-400">
                                  ({inq.senderEmail})
                                </span>
                              </p>
                              <button
                                type="button"
                                onClick={() => setReplyingInquiryId(null)}
                                aria-label="Close reply composer"
                                className="rounded-md p-1 text-slate-400 hover:text-slate-200 transition-colors"
                              >
                                <X className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>

                            <div>
                              <label
                                htmlFor={`reply-subject-${inq.id}`}
                                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                              >
                                Subject
                              </label>
                              <input
                                id={`reply-subject-${inq.id}`}
                                type="text"
                                value={replySubject}
                                onChange={(e) => setReplySubject(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`reply-body-${inq.id}`}
                                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                              >
                                Message
                              </label>
                              <textarea
                                id={`reply-body-${inq.id}`}
                                rows={5}
                                value={replyBody}
                                onChange={(e) => setReplyBody(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs leading-relaxed text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                              />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSendViaGmail(inq)}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
                                >
                                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Send via Gmail</span>
                                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleCopyReply(inq.id)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                >
                                  {copiedReplyId === inq.id ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Copy Reply</span>
                                    </>
                                  )}
                                </button>

                                <a
                                  href={`mailto:${inq.senderEmail}?subject=${encodeURIComponent(
                                    replySubject
                                  )}&body=${encodeURIComponent(replyBody)}`}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                >
                                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Mail App</span>
                                </a>
                              </div>

                              <button
                                type="button"
                                onClick={() => setReplyingInquiryId(null)}
                                className="text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors px-2 py-1"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Tab 5: Resume / CV & Profile Settings */}
            {activeTab === 'settings' && (
              <StudioProfileSettingsTab
                settings={settings}
                onSaveSettings={onSaveSettings}
                onPreviewResume={onPreviewResume}
              />
            )}
          </>
        )}
      </div>
    </motion.section>
  );
}
