import { useEffect, useState } from 'react';
import { ArrowUpRight, FolderGit2, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { PROFILE } from '../data/seedProjects';
import { PortfolioSettings } from '../types/portfolio';
import {
  GitHubProfileRaw,
  GitHubRepoRaw,
  GitHubSummary,
  extractGitHubUsername,
  formatRelativeGitHubDate,
  summarizeGitHubRepos,
} from '../utils/studioExtras';

interface GitHubActivitySectionProps {
  settings: PortfolioSettings;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function GitHubActivitySection({ settings }: GitHubActivitySectionProps) {
  const githubUrl = settings.githubUrl || PROFILE.githubUrl;
  const username = extractGitHubUsername(githubUrl);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [publicReposCount, setPublicReposCount] = useState<number | null>(null);
  const [summary, setSummary] = useState<GitHubSummary>({
    repos: [],
    totalStars: 0,
    topLanguages: [],
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadGitHubActivity() {
      setLoading(true);
      setFailed(false);

      try {
        const [profileRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=10`,
            {
              signal: controller.signal,
              headers: { Accept: 'application/vnd.github+json' },
            }
          ),
        ]);

        if (!profileRes.ok || !reposRes.ok) {
          throw new Error(`GitHub API responded with ${profileRes.status}/${reposRes.status}`);
        }

        const profileData = (await profileRes.json()) as GitHubProfileRaw;
        const reposData = (await reposRes.json()) as GitHubRepoRaw[];

        if (controller.signal.aborted) return;

        setPublicReposCount(Number(profileData.public_repos) || 0);
        setSummary(summarizeGitHubRepos(reposData, 4));
      } catch {
        if (!controller.signal.aborted) {
          setFailed(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadGitHubActivity();
    return () => controller.abort();
  }, [username]);

  return (
    <section id="github" data-testid="github-proof-section" className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="glass-panel-strong rounded-2xl p-6 sm:p-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.14em] text-blue-400">
                {PROFILE.brandName} · OPEN SOURCE
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Live GitHub Proof of Work
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                Public repositories synced directly from{' '}
                <span className="font-mono text-slate-200">@{username}</span>.
              </p>
            </div>

            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
            >
              <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View github.com/{username}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {loading ? (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-28 rounded-xl border border-white/10 bg-white/[0.03] animate-pulse"
                />
              ))}
            </div>
          ) : failed ? (
            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  {
                    label: 'Primary Stack',
                    value: 'TypeScript · React · Node',
                    detail: 'Production-typed frontends & APIs',
                  },
                  {
                    label: 'Delivery Standard',
                    value: 'CI/CD Automated',
                    detail: 'GitHub Actions & clean deployments',
                  },
                  {
                    label: 'Code Handover',
                    value: '100% Ownership',
                    detail: 'Readable repos & clear documentation',
                  },
                  {
                    label: 'Response Time',
                    value: 'Within 24 Hours',
                    detail: 'Direct founder communication',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-wider text-blue-400">
                      {item.label}
                    </p>
                    <p className="mt-1.5 font-display text-sm font-semibold text-white">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{item.detail}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-5 py-4">
                <p className="text-xs sm:text-sm text-slate-300">
                  Inspect public repositories, commit history, and active engineering builds directly on{' '}
                  <span className="font-mono text-white">github.com/{username}</span>.
                </p>
                <a
                  href={`https://github.com/${username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <span>Open GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <>
              {/* Clean unboxed tabular summary row */}
              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-slate-300">
                <div className="inline-flex items-baseline gap-1.5">
                  <span className="text-slate-400">Public Repositories</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {publicReposCount ?? summary.repos.length}
                  </span>
                </div>
                <div className="inline-flex items-baseline gap-1.5">
                  <span className="text-slate-400">Total Stars</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {summary.totalStars}
                  </span>
                </div>
                {summary.topLanguages.length > 0 && (
                  <div className="inline-flex items-baseline gap-1.5">
                    <span className="text-slate-400">Primary Stack</span>
                    <span className="font-mono font-medium text-slate-200">
                      {summary.topLanguages.join(' · ')}
                    </span>
                  </div>
                )}
              </div>

              {summary.repos.length === 0 ? (
                <p className="mt-6 text-sm text-slate-400">
                  No public repositories listed yet on @{username}.
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {summary.repos.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.02] p-5 hover:border-blue-400/40 hover:bg-white/[0.05] transition-colors"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-display text-base font-semibold text-white group-hover:text-blue-300 transition-colors truncate">
                            {repo.name}
                          </h3>
                          <ArrowUpRight
                            className="h-4 w-4 text-slate-500 group-hover:text-blue-400 shrink-0 transition-colors"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-300">
                          {repo.description}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-slate-400">
                        <span className="text-slate-200">{repo.language}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Star className="h-3 w-3 text-slate-400" aria-hidden="true" />
                          {repo.stars}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeGitHubDate(repo.pushedAt)}</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
