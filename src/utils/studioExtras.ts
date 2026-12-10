export interface GitHubRepoRaw {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage?: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork?: boolean;
  archived?: boolean;
  pushed_at: string;
}

export interface GitHubProfileRaw {
  login: string;
  public_repos: number;
  followers: number;
  html_url: string;
}

export interface GitHubRepoItem {
  id: number;
  name: string;
  description: string;
  url: string;
  homepage: string;
  language: string;
  stars: number;
  forks: number;
  pushedAt: string;
}

export interface GitHubSummary {
  repos: GitHubRepoItem[];
  totalStars: number;
  topLanguages: string[];
}

export interface CommandItem {
  id: string;
  group: 'Actions' | 'Projects' | 'Sections';
  title: string;
  subtitle: string;
  keywords: string[];
  shortcut?: string;
}

export interface StudioService {
  index: string;
  title: string;
  turnaround: string;
  description: string;
  deliverables: string;
  inquirySubject: string;
}

export const STUDIO_SERVICES: StudioService[] = [
  {
    index: '01',
    title: 'Web Application Engineering',
    turnaround: '2–4 weeks',
    description:
      'Production-ready React and TypeScript web applications engineered with cloud databases, authentication, and responsive desktop/mobile parity.',
    deliverables: 'React · TypeScript · Firebase / REST APIs · Deployment',
    inquirySubject: 'Web Application Engineering Inquiry — AGB SOFTWARE',
  },
  {
    index: '02',
    title: 'Interface & UI/UX Design Systems',
    turnaround: '1–2 weeks',
    description:
      'High-contrast editorial interfaces, accessible component libraries, and interactive prototypes built for clarity and fast user flows.',
    deliverables: 'UI Architecture · Design Tokens · Responsive Prototyping',
    inquirySubject: 'UI/UX & Design System Inquiry — AGB SOFTWARE',
  },
  {
    index: '03',
    title: 'Capstone, Student Systems & MVPs',
    turnaround: '1–3 weeks',
    description:
      'End-to-end software architecture, clean database modeling, and live hosted demos tailored for academic capstones and early-stage product launches.',
    deliverables: 'System Design · Full-Stack Build · Live Hosting & Docs',
    inquirySubject: 'MVP / System Collaboration Inquiry — AGB SOFTWARE',
  },
];

export function extractGitHubUsername(githubUrl: string, fallback = 'ZanyClaire'): string {
  const trimmed = githubUrl.trim();
  if (!trimmed) return fallback;

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(normalized);
    if (!parsed.hostname.toLowerCase().includes('github.com')) {
      return fallback;
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    const candidate = segments[0]?.trim() ?? '';
    if (/^[a-zA-Z0-9-]{1,39}$/.test(candidate)) {
      return candidate;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function summarizeGitHubRepos(
  rawRepos: GitHubRepoRaw[],
  limit = 4
): GitHubSummary {
  const safeList = Array.isArray(rawRepos) ? rawRepos : [];
  const active = safeList.filter((r) => !r.archived);
  const nonForks = active.filter((r) => !r.fork);
  const pool = nonForks.length > 0 ? nonForks : active;

  const sorted = [...pool].sort(
    (a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
  );

  const totalStars = safeList.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);

  const langCounts = new Map<string, number>();
  for (const repo of pool) {
    if (repo.language && repo.language.trim()) {
      const lang = repo.language.trim();
      langCounts.set(lang, (langCounts.get(lang) ?? 0) + 1);
    }
  }

  const topLanguages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([lang]) => lang);

  const repos: GitHubRepoItem[] = sorted.slice(0, limit).map((repo) => ({
    id: repo.id,
    name: repo.name,
    description:
      repo.description?.trim() ||
      'Software engineering repository built and maintained under AGB SOFTWARE.',
    url: repo.html_url,
    homepage: repo.homepage?.trim() || '',
    language: repo.language?.trim() || 'Code',
    stars: Number(repo.stargazers_count) || 0,
    forks: Number(repo.forks_count) || 0,
    pushedAt: repo.pushed_at,
  }));

  return {
    repos,
    totalStars,
    topLanguages,
  };
}

export function formatRelativeGitHubDate(isoDate: string, nowMs = Date.now()): string {
  const parsedMs = new Date(isoDate).getTime();
  if (Number.isNaN(parsedMs)) return 'Recently';

  const diffDays = Math.max(0, Math.floor((nowMs - parsedMs) / (1000 * 60 * 60 * 24)));
  if (diffDays === 0) return 'Updated today';
  if (diffDays === 1) return 'Updated yesterday';
  if (diffDays < 30) return `Updated ${diffDays}d ago`;

  const date = new Date(parsedMs);
  return `Updated ${date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
}

export function filterCommandItems(items: CommandItem[], rawQuery: string): CommandItem[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return items;

  const terms = query.split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const haystack = [item.title, item.subtitle, item.group, ...item.keywords]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
