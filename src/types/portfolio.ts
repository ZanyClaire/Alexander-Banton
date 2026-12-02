export type ProjectCategory = string;

export const PROJECT_CATEGORIES: readonly string[] = [
  'Development',
  'UI/UX Design',
  'Full-Stack',
  'Mobile',
] as const;

export type MilestoneKind = 'Education' | 'Certification' | 'Achievement';

export const MILESTONE_KINDS: readonly MilestoneKind[] = [
  'Education',
  'Certification',
  'Achievement',
] as const;

export interface Project {
  id: string;
  title: string;
  summary: string;
  description: string;
  problem?: string;
  solution?: string;
  impact?: string;
  category: ProjectCategory;
  year: string;
  role: string;
  liveUrl: string;
  repoUrl: string;
  imageUrl: string;
  galleryImages?: string[];
  techStack: string[];
  highlights: string[];
  featured: boolean;
  published: boolean;
  views: number;
  demoClicks?: number;
  repoClicks?: number;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
  isSeed?: boolean;
}

export interface ProjectFormValues {
  title: string;
  summary: string;
  description: string;
  problem: string;
  solution: string;
  impact: string;
  category: ProjectCategory;
  year: string;
  role: string;
  liveUrl: string;
  repoUrl: string;
  imageUrl: string;
  galleryImages: string[];
  techStackText: string;
  highlightsText: string;
  featured: boolean;
  published: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  organization: string;
  period: string;
  kind: MilestoneKind;
  description: string;
  credentialUrl: string;
  sortOrder: number;
  published: boolean;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
  isSeed?: boolean;
}

export interface MilestoneFormValues {
  title: string;
  organization: string;
  period: string;
  kind: MilestoneKind;
  description: string;
  credentialUrl: string;
  sortOrder: number;
  published: boolean;
}

export interface PortfolioSettings {
  resumeUrl: string;
  resumeLabel: string;
  availabilityText: string;
  githubUrl: string;
  linkedinUrl: string;
  customCategories?: string[];
  updatedAtMs: number;
}

export interface PortfolioSettingsFormValues {
  resumeUrl: string;
  resumeLabel: string;
  availabilityText: string;
  githubUrl: string;
  linkedinUrl: string;
  customCategories?: string[];
}

export interface AnalyticsSummary {
  totalViews: number;
  desktopViews: number;
  mobileViews: number;
  projectOpens: number;
  demoClicks: number;
  repoClicks: number;
  updatedAtMs: number;
}

export type ViewEventType = 'portfolio_visit' | 'project_open' | 'demo_click' | 'repo_click';

export interface ViewEvent {
  id: string;
  eventType: ViewEventType;
  projectId: string;
  projectTitle: string;
  deviceType: 'desktop' | 'mobile';
  createdAtMs: number;
}

export interface Inquiry {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  createdAtMs: number;
}

export interface InquiryFormValues {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}

export type AppView = 'portfolio' | 'studio';
