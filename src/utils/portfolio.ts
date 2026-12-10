import {
  AnalyticsSummary,
  InquiryFormValues,
  MILESTONE_KINDS,
  MilestoneFormValues,
  MilestoneKind,
  PROJECT_CATEGORIES,
  PortfolioSettingsFormValues,
  Project,
  ProjectCategory,
  ProjectFormValues,
  ViewEvent,
} from '../types/portfolio';

export const BLUEPRINT_LIMITS = {
  titleMin: 2,
  titleMax: 100,
  summaryMin: 10,
  summaryMax: 240,
  descriptionMin: 10,
  descriptionMax: 2500,
  caseStudyFieldMax: 600,
  roleMin: 2,
  roleMax: 80,
  urlMax: 300,
  resumeUrlMax: 500,
  imageUrlMax: 500,
  dataImageMax: 140000,
  maxGalleryImages: 4,
  maxTechStack: 8,
  maxHighlights: 6,
  maxListItemLen: 120,
  yearPattern: /^20[0-9]{2}$/,
  idPattern: /^[a-zA-Z0-9_-]{1,128}$/,
  senderNameMin: 2,
  senderNameMax: 100,
  senderEmailMin: 5,
  senderEmailMax: 160,
  subjectMin: 2,
  subjectMax: 140,
  messageMin: 10,
  messageMax: 2000,
  milestoneTitleMin: 2,
  milestoneTitleMax: 120,
  milestoneOrgMin: 2,
  milestoneOrgMax: 100,
  milestonePeriodMin: 2,
  milestonePeriodMax: 40,
  milestoneDescMin: 10,
  milestoneDescMax: 500,
  resumeLabelMin: 2,
  resumeLabelMax: 40,
  availabilityMin: 2,
  availabilityMax: 80,
  categoryMin: 2,
  categoryMax: 40,
  maxCustomCategories: 20,
  categoryPattern: /^[a-zA-Z0-9][a-zA-Z0-9 &/+-]*$/,
} as const;

export function normalizeCategoryName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export function validateCategoryName(raw: string): {
  valid: boolean;
  error?: string;
  normalized?: string;
} {
  const normalized = normalizeCategoryName(raw);
  if (
    normalized.length < BLUEPRINT_LIMITS.categoryMin ||
    normalized.length > BLUEPRINT_LIMITS.categoryMax
  ) {
    return {
      valid: false,
      error: `Category must be between ${BLUEPRINT_LIMITS.categoryMin} and ${BLUEPRINT_LIMITS.categoryMax} characters.`,
    };
  }
  if (!BLUEPRINT_LIMITS.categoryPattern.test(normalized)) {
    return {
      valid: false,
      error: 'Use letters, numbers, spaces, or & / + - characters only.',
    };
  }
  return { valid: true, normalized };
}

export function sanitizeCustomCategories(categories?: readonly string[]): string[] {
  if (!Array.isArray(categories)) return [];
  const builtInKeys = new Set(PROJECT_CATEGORIES.map((c) => c.toLowerCase()));
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of categories) {
    const check = validateCategoryName(String(raw ?? ''));
    if (!check.valid || !check.normalized) continue;
    const key = check.normalized.toLowerCase();
    if (builtInKeys.has(key) || seen.has(key)) continue;
    seen.add(key);
    result.push(check.normalized);
    if (result.length >= BLUEPRINT_LIMITS.maxCustomCategories) break;
  }

  return result;
}

export function collectProjectCategories(
  projects: Project[],
  customCategories: readonly string[] = [],
  publishedOnly = false
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const appendIfUnique = (raw: string) => {
    const check = validateCategoryName(raw);
    if (!check.valid || !check.normalized) return;
    const key = check.normalized.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push(check.normalized);
  };

  for (const builtIn of PROJECT_CATEGORIES) {
    appendIfUnique(builtIn);
  }
  for (const project of projects) {
    if (publishedOnly && !project.published) continue;
    appendIfUnique(project.category);
  }
  for (const custom of customCategories) {
    appendIfUnique(custom);
  }

  return result;
}

export function isValidImageDataUri(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length > BLUEPRINT_LIMITS.dataImageMax) return false;
  return (
    trimmed.startsWith('data:image/jpeg;base64,') ||
    trimmed.startsWith('data:image/webp;base64,') ||
    trimmed.startsWith('data:image/png;base64,')
  );
}

function isLocalAssetPath(value: string): boolean {
  return (
    value.startsWith('/src/assets/images/') ||
    value.startsWith('/assets/aistudio/') ||
    value.startsWith('/Alexander-Banton/src/assets/images/') ||
    value.startsWith('/Alexander-Banton/assets/aistudio/')
  );
}

export function toStorageAssetUrl(path: string): string {
  const trimmed = path.trim();
  const marker = '/src/assets/images/';
  const idx = trimmed.indexOf(marker);
  if (idx > 0 && !trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('data:')) {
    return trimmed.slice(idx);
  }
  return trimmed;
}

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (isLocalAssetPath(trimmed)) {
    return resolveAssetUrl(trimmed);
  }
  if (isValidImageDataUri(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

export function resolveAssetUrl(src: string, baseUrl?: string): string {
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('//')
  ) {
    return trimmed;
  }
  const rawBase =
    baseUrl ??
    ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/');
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  if (normalizedBase === '/') {
    return trimmed;
  }
  const withoutLeadingSlash = trimmed.replace(/^\/+/, '');
  if (withoutLeadingSlash.startsWith(normalizedBase.replace(/^\/+/, ''))) {
    return trimmed;
  }
  return `${normalizedBase}${withoutLeadingSlash}`;
}

export function isValidOptionalUrl(raw: string, maxLen: number): boolean {
  const trimmed = raw.trim();
  if (trimmed === '') return true;
  if (trimmed.length > maxLen) return false;
  if (isLocalAssetPath(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidImageSource(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed === '') return true;
  if (isValidImageDataUri(trimmed)) return true;
  return isValidOptionalUrl(trimmed, BLUEPRINT_LIMITS.imageUrlMax);
}

export function parseDelimitedList(
  raw: string,
  delimiter: ',' | '\n',
  maxItems: number,
  maxItemLen = BLUEPRINT_LIMITS.maxListItemLen
): string[] {
  return raw
    .split(delimiter)
    .map((item) => item.trim().slice(0, maxItemLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function createSlugId(prefix: string, title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 8);
  const raw = `${prefix}-${base || 'item'}-${suffix}`;
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
}

export interface ValidationResult<T> {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: T;
}

export interface SanitizedProjectPayload {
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
  techStack: string[];
  highlights: string[];
  featured: boolean;
  published: boolean;
}

export function validateProjectInput(
  values: ProjectFormValues
): ValidationResult<SanitizedProjectPayload> {
  const errors: Record<string, string> = {};

  const title = values.title.trim();
  const summary = values.summary.trim();
  const description = values.description.trim();
  const problem = (values.problem ?? '').trim();
  const solution = (values.solution ?? '').trim();
  const impact = (values.impact ?? '').trim();
  const year = values.year.trim();
  const role = values.role.trim();
  const liveUrl = values.liveUrl.trim();
  const repoUrl = values.repoUrl.trim();
  const imageUrl = values.imageUrl.trim();
  const rawGallery = Array.isArray(values.galleryImages) ? values.galleryImages : [];

  if (title.length < BLUEPRINT_LIMITS.titleMin || title.length > BLUEPRINT_LIMITS.titleMax) {
    errors.title = `Project title must be between ${BLUEPRINT_LIMITS.titleMin} and ${BLUEPRINT_LIMITS.titleMax} characters.`;
  }

  if (summary.length < BLUEPRINT_LIMITS.summaryMin || summary.length > BLUEPRINT_LIMITS.summaryMax) {
    errors.summary = `Short summary must be between ${BLUEPRINT_LIMITS.summaryMin} and ${BLUEPRINT_LIMITS.summaryMax} characters.`;
  }

  if (
    description.length < BLUEPRINT_LIMITS.descriptionMin ||
    description.length > BLUEPRINT_LIMITS.descriptionMax
  ) {
    errors.description = `Case study description must be between ${BLUEPRINT_LIMITS.descriptionMin} and ${BLUEPRINT_LIMITS.descriptionMax} characters.`;
  }

  if (problem.length > BLUEPRINT_LIMITS.caseStudyFieldMax) {
    errors.problem = `Problem summary must be at most ${BLUEPRINT_LIMITS.caseStudyFieldMax} characters.`;
  }

  if (solution.length > BLUEPRINT_LIMITS.caseStudyFieldMax) {
    errors.solution = `Solution summary must be at most ${BLUEPRINT_LIMITS.caseStudyFieldMax} characters.`;
  }

  if (impact.length > BLUEPRINT_LIMITS.caseStudyFieldMax) {
    errors.impact = `Impact summary must be at most ${BLUEPRINT_LIMITS.caseStudyFieldMax} characters.`;
  }

  const categoryCheck = validateCategoryName(values.category);
  if (!categoryCheck.valid) {
    errors.category = categoryCheck.error ?? 'Enter or select a valid project category.';
  }

  if (!BLUEPRINT_LIMITS.yearPattern.test(year)) {
    errors.year = 'Enter a valid four-digit year (e.g., 2026).';
  }

  if (role.length < BLUEPRINT_LIMITS.roleMin || role.length > BLUEPRINT_LIMITS.roleMax) {
    errors.role = `Role must be between ${BLUEPRINT_LIMITS.roleMin} and ${BLUEPRINT_LIMITS.roleMax} characters.`;
  }

  if (!isValidOptionalUrl(liveUrl, BLUEPRINT_LIMITS.urlMax)) {
    errors.liveUrl = 'Live project link must start with https:// or http:// (max 300 chars).';
  }

  if (!isValidOptionalUrl(repoUrl, BLUEPRINT_LIMITS.urlMax)) {
    errors.repoUrl = 'Repository link must start with https:// or http:// (max 300 chars).';
  }

  if (!isValidImageSource(imageUrl)) {
    errors.imageUrl = 'Cover image must be a valid https:// URL or uploaded screenshot.';
  }

  const cleanedGallery = rawGallery.map((g) => g.trim()).filter(Boolean);
  if (cleanedGallery.length > BLUEPRINT_LIMITS.maxGalleryImages) {
    errors.galleryImages = `Attach at most ${BLUEPRINT_LIMITS.maxGalleryImages} extra screenshots.`;
  } else if (cleanedGallery.some((g) => !isValidImageSource(g))) {
    errors.galleryImages = 'Every gallery image must be a valid https:// URL or uploaded screenshot.';
  }

  const rawTechItems = values.techStackText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (rawTechItems.length > BLUEPRINT_LIMITS.maxTechStack) {
    errors.techStackText = `Please list at most ${BLUEPRINT_LIMITS.maxTechStack} technologies.`;
  }

  const rawHighlightItems = values.highlightsText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  if (rawHighlightItems.length > BLUEPRINT_LIMITS.maxHighlights) {
    errors.highlightsText = `Please list at most ${BLUEPRINT_LIMITS.maxHighlights} highlights.`;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      title,
      summary,
      description,
      problem,
      solution,
      impact,
      category: categoryCheck.normalized ?? normalizeCategoryName(values.category),
      year,
      role,
      liveUrl: sanitizeUrl(liveUrl),
      repoUrl: sanitizeUrl(repoUrl),
      imageUrl: sanitizeUrl(imageUrl),
      galleryImages: cleanedGallery.map(sanitizeUrl).filter(Boolean),
      techStack: parseDelimitedList(values.techStackText, ',', BLUEPRINT_LIMITS.maxTechStack),
      highlights: parseDelimitedList(values.highlightsText, '\n', BLUEPRINT_LIMITS.maxHighlights),
      featured: Boolean(values.featured),
      published: Boolean(values.published),
    },
  };
}

export interface SanitizedMilestonePayload {
  title: string;
  organization: string;
  period: string;
  kind: MilestoneKind;
  description: string;
  credentialUrl: string;
  sortOrder: number;
  published: boolean;
}

export function validateMilestoneInput(
  values: MilestoneFormValues
): ValidationResult<SanitizedMilestonePayload> {
  const errors: Record<string, string> = {};
  const title = values.title.trim();
  const organization = values.organization.trim();
  const period = values.period.trim();
  const description = values.description.trim();
  const credentialUrl = values.credentialUrl.trim();
  const sortOrder = Math.max(0, Math.min(1000, Math.round(Number(values.sortOrder) || 0)));

  if (
    title.length < BLUEPRINT_LIMITS.milestoneTitleMin ||
    title.length > BLUEPRINT_LIMITS.milestoneTitleMax
  ) {
    errors.title = `Title must be between ${BLUEPRINT_LIMITS.milestoneTitleMin} and ${BLUEPRINT_LIMITS.milestoneTitleMax} characters.`;
  }

  if (
    organization.length < BLUEPRINT_LIMITS.milestoneOrgMin ||
    organization.length > BLUEPRINT_LIMITS.milestoneOrgMax
  ) {
    errors.organization = `Organization must be between ${BLUEPRINT_LIMITS.milestoneOrgMin} and ${BLUEPRINT_LIMITS.milestoneOrgMax} characters.`;
  }

  if (
    period.length < BLUEPRINT_LIMITS.milestonePeriodMin ||
    period.length > BLUEPRINT_LIMITS.milestonePeriodMax
  ) {
    errors.period = 'Enter a date or period (e.g., 2026 or 2024 — Present).';
  }

  if (!MILESTONE_KINDS.includes(values.kind)) {
    errors.kind = 'Select Education, Certification, or Achievement.';
  }

  if (
    description.length < BLUEPRINT_LIMITS.milestoneDescMin ||
    description.length > BLUEPRINT_LIMITS.milestoneDescMax
  ) {
    errors.description = `Description must be between ${BLUEPRINT_LIMITS.milestoneDescMin} and ${BLUEPRINT_LIMITS.milestoneDescMax} characters.`;
  }

  if (!isValidOptionalUrl(credentialUrl, BLUEPRINT_LIMITS.urlMax)) {
    errors.credentialUrl = 'Credential verification URL must start with https:// or http://.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      title,
      organization,
      period,
      kind: values.kind,
      description,
      credentialUrl: sanitizeUrl(credentialUrl),
      sortOrder,
      published: Boolean(values.published),
    },
  };
}

export function validateSettingsInput(
  values: PortfolioSettingsFormValues
): ValidationResult<PortfolioSettingsFormValues> {
  const errors: Record<string, string> = {};
  const resumeUrl = values.resumeUrl.trim();
  const resumeLabel = values.resumeLabel.trim();
  const availabilityText = values.availabilityText.trim();
  const githubUrl = values.githubUrl.trim();
  const linkedinUrl = values.linkedinUrl.trim();

  if (!isValidOptionalUrl(resumeUrl, BLUEPRINT_LIMITS.resumeUrlMax)) {
    errors.resumeUrl = 'Resume URL must start with https:// or http:// (or leave blank for built-in CV).';
  }

  if (
    resumeLabel.length < BLUEPRINT_LIMITS.resumeLabelMin ||
    resumeLabel.length > BLUEPRINT_LIMITS.resumeLabelMax
  ) {
    errors.resumeLabel = 'Resume button label must be 2–40 characters.';
  }

  if (
    availabilityText.length < BLUEPRINT_LIMITS.availabilityMin ||
    availabilityText.length > BLUEPRINT_LIMITS.availabilityMax
  ) {
    errors.availabilityText = 'Availability status must be 2–80 characters.';
  }

  if (!isValidOptionalUrl(githubUrl, BLUEPRINT_LIMITS.urlMax)) {
    errors.githubUrl = 'GitHub URL must start with https:// or http://.';
  }

  if (!isValidOptionalUrl(linkedinUrl, BLUEPRINT_LIMITS.urlMax)) {
    errors.linkedinUrl = 'LinkedIn URL must start with https:// or http://.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      resumeUrl: sanitizeUrl(resumeUrl),
      resumeLabel,
      availabilityText,
      githubUrl: sanitizeUrl(githubUrl),
      linkedinUrl: sanitizeUrl(linkedinUrl),
    },
  };
}

export function validateInquiryInput(
  values: InquiryFormValues
): ValidationResult<InquiryFormValues> {
  const errors: Record<string, string> = {};
  const senderName = values.senderName.trim();
  const senderEmail = values.senderEmail.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (
    senderName.length < BLUEPRINT_LIMITS.senderNameMin ||
    senderName.length > BLUEPRINT_LIMITS.senderNameMax
  ) {
    errors.senderName = 'Please enter your name (at least 2 characters).';
  }

  if (
    senderEmail.length < BLUEPRINT_LIMITS.senderEmailMin ||
    senderEmail.length > BLUEPRINT_LIMITS.senderEmailMax ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)
  ) {
    errors.senderEmail = 'Please enter a valid email address.';
  }

  if (
    subject.length < BLUEPRINT_LIMITS.subjectMin ||
    subject.length > BLUEPRINT_LIMITS.subjectMax
  ) {
    errors.subject = 'Please add a short subject line.';
  }

  if (
    message.length < BLUEPRINT_LIMITS.messageMin ||
    message.length > BLUEPRINT_LIMITS.messageMax
  ) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: { senderName, senderEmail, subject, message },
  };
}

export interface TechTagSummary {
  tag: string;
  count: number;
  weight: 'primary' | 'secondary' | 'standard';
}

export function extractTechnologyTags(
  projects: Project[],
  publishedOnly = true
): TechTagSummary[] {
  const counts = new Map<string, { tag: string; count: number }>();

  for (const project of projects) {
    if (publishedOnly && !project.published) continue;
    const seenInProject = new Set<string>();
    for (const rawTag of project.techStack) {
      const cleaned = rawTag.trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (seenInProject.has(key)) continue;
      seenInProject.add(key);

      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { tag: cleaned, count: 1 });
      }
    }
  }

  const entries = Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || a.tag.localeCompare(b.tag)
  );
  const maxCount = entries.length > 0 ? entries[0].count : 1;

  return entries.map(({ tag, count }) => {
    let weight: TechTagSummary['weight'] = 'standard';
    if (count >= 3 || (maxCount >= 2 && count === maxCount)) {
      weight = 'primary';
    } else if (count >= 2) {
      weight = 'secondary';
    }
    return { tag, count, weight };
  });
}

export function filterProjects(
  projects: Project[],
  options: {
    category: ProjectCategory | 'All';
    searchQuery: string;
    techTag?: string | null;
    publishedOnly?: boolean;
  }
): Project[] {
  const normalizedQuery = options.searchQuery.trim().toLowerCase();
  const normalizedTag = options.techTag?.trim().toLowerCase() ?? '';

  return projects
    .filter((project) => {
      if (options.publishedOnly && !project.published) return false;
      if (
        options.category !== 'All' &&
        project.category.trim().toLowerCase() !== options.category.trim().toLowerCase()
      ) {
        return false;
      }
      if (
        normalizedTag &&
        !project.techStack.some((t) => t.trim().toLowerCase() === normalizedTag)
      ) {
        return false;
      }
      if (!normalizedQuery) return true;

      const haystack = [
        project.title,
        project.summary,
        project.category,
        project.role,
        project.year,
        ...project.techStack,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    })
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.createdAtMs - a.createdAtMs;
    });
}

export type TimelineOrder = 'newest' | 'oldest';

export interface ProjectYearGroup {
  year: string;
  projects: Project[];
}

export function groupProjectsChronologically(
  projects: Project[],
  order: TimelineOrder = 'newest'
): ProjectYearGroup[] {
  if (projects.length === 0) return [];

  const direction = order === 'newest' ? -1 : 1;
  const sorted = [...projects].sort((a, b) => {
    const yearA = Number.parseInt(a.year, 10) || 0;
    const yearB = Number.parseInt(b.year, 10) || 0;
    if (yearA !== yearB) return (yearA - yearB) * direction;
    if (a.createdAtMs !== b.createdAtMs) return (a.createdAtMs - b.createdAtMs) * direction;
    return a.title.localeCompare(b.title);
  });

  const groups: ProjectYearGroup[] = [];
  for (const project of sorted) {
    const yearLabel = project.year.trim() || 'Undated';
    const current = groups[groups.length - 1];
    if (current && current.year === yearLabel) {
      current.projects.push(project);
    } else {
      groups.push({ year: yearLabel, projects: [project] });
    }
  }
  return groups;
}

export interface DailyActivityPoint {
  dateKey: string;
  label: string;
  visits: number;
  opens: number;
  clicks: number;
  total: number;
}

export function buildDailyActivitySeries(
  events: ViewEvent[],
  days = 7,
  nowMs = Date.now()
): DailyActivityPoint[] {
  const buckets: DailyActivityPoint[] = [];
  const indexByKey = new Map<string, number>();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(nowMs - i * 24 * 60 * 60 * 1000);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(
      d.getUTCDate()
    ).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    indexByKey.set(key, buckets.length);
    buckets.push({ dateKey: key, label, visits: 0, opens: 0, clicks: 0, total: 0 });
  }

  for (const evt of events) {
    const d = new Date(evt.createdAtMs);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(
      d.getUTCDate()
    ).padStart(2, '0')}`;
    const idx = indexByKey.get(key);
    if (idx === undefined) continue;
    const bucket = buckets[idx];
    if (evt.eventType === 'portfolio_visit') bucket.visits += 1;
    else if (evt.eventType === 'project_open') bucket.opens += 1;
    else bucket.clicks += 1;
    bucket.total += 1;
  }

  return buckets;
}

export interface PortfolioMetrics {
  totalViews: number;
  projectOpens: number;
  demoClicks: number;
  repoClicks: number;
  totalOutboundClicks: number;
  outboundCtrPct: number;
  publishedCount: number;
  draftCount: number;
  desktopSharePct: number;
  mobileSharePct: number;
  topProject: Project | null;
  rankedByViews: Project[];
}

export function computePortfolioMetrics(
  projects: Project[],
  analytics: AnalyticsSummary
): PortfolioMetrics {
  const publishedCount = projects.filter((p) => p.published).length;
  const draftCount = projects.length - publishedCount;
  const rankedByViews = [...projects].sort((a, b) => b.views - a.views);
  const topProject = rankedByViews.length > 0 ? rankedByViews[0] : null;

  const deviceTotal = analytics.desktopViews + analytics.mobileViews;
  const desktopSharePct =
    deviceTotal > 0 ? Math.round((analytics.desktopViews / deviceTotal) * 100) : 60;
  const mobileSharePct = deviceTotal > 0 ? 100 - desktopSharePct : 40;

  const demoClicks = analytics.demoClicks ?? 0;
  const repoClicks = analytics.repoClicks ?? 0;
  const totalOutboundClicks = demoClicks + repoClicks;
  const outboundCtrPct =
    analytics.totalViews > 0
      ? Math.min(100, Math.round((totalOutboundClicks / analytics.totalViews) * 100))
      : 0;

  return {
    totalViews: analytics.totalViews,
    projectOpens: analytics.projectOpens,
    demoClicks,
    repoClicks,
    totalOutboundClicks,
    outboundCtrPct,
    publishedCount,
    draftCount,
    desktopSharePct,
    mobileSharePct,
    topProject,
    rankedByViews,
  };
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.max(0, Math.floor(value)));
}

export function formatRelativeDate(timestampMs: number): string {
  const date = new Date(timestampMs);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
