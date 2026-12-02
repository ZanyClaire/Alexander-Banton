import { Monitor, Smartphone } from 'lucide-react';
import { AnalyticsSummary, Project, ViewEvent } from '../types/portfolio';
import {
  PortfolioMetrics,
  buildDailyActivitySeries,
  formatNumber,
  formatRelativeDate,
} from '../utils/portfolio';

interface StudioAnalyticsTabProps {
  analytics: AnalyticsSummary;
  metrics: PortfolioMetrics;
  viewEvents: ViewEvent[];
  projects: Project[];
}

function describeEvent(evt: ViewEvent): string {
  switch (evt.eventType) {
    case 'project_open':
      return `Opened ${evt.projectTitle}`;
    case 'demo_click':
      return `Clicked Live Demo · ${evt.projectTitle}`;
    case 'repo_click':
      return `Clicked GitHub · ${evt.projectTitle}`;
    default:
      return 'Visited Portfolio Intro';
  }
}

export function StudioAnalyticsTab({
  analytics,
  metrics,
  viewEvents,
}: StudioAnalyticsTabProps) {
  const dailySeries = buildDailyActivitySeries(viewEvents, 7);
  const maxDaily = Math.max(...dailySeries.map((d) => d.total), 1);

  return (
    <div className="mt-8 space-y-8">
      {/* 6-KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Views</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tabular-nums">
            {formatNumber(metrics.totalViews)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Case Study Opens</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tabular-nums">
            {formatNumber(metrics.projectOpens)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Live Demo Clicks</p>
          <p
            data-testid="analytics-demo-clicks"
            className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-blue-400 tabular-nums"
          >
            {formatNumber(metrics.demoClicks)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">GitHub Clicks</p>
          <p
            data-testid="analytics-repo-clicks"
            className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tabular-nums"
          >
            {formatNumber(metrics.repoClicks)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Link CTR</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tabular-nums">
            {metrics.outboundCtrPct}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Mobile Share</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tabular-nums">
            {metrics.mobileSharePct}%
          </p>
        </div>
      </div>

      {/* 7-Day Daily Activity Trend SVG Chart */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
              7-Day Visitor Activity Trend
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Daily portfolio visits, case study opens, and Live Demo / GitHub clicks.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />
              Visits & Opens
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]" />
              Demo / GitHub Clicks
            </span>
          </div>
        </div>

        <div className="mt-6" data-testid="analytics-trend-chart">
          <svg
            viewBox="0 0 700 190"
            role="img"
            aria-label="7-day portfolio visitor activity bar chart"
            className="h-48 w-full overflow-visible"
          >
            {/* Subtle horizontal grid hairlines */}
            {[0, 0.5, 1].map((ratio) => {
              const y = 148 - ratio * 124;
              return (
                <line
                  key={ratio}
                  x1={0}
                  y1={y}
                  x2={700}
                  y2={y}
                  stroke="rgba(148, 163, 184, 0.14)"
                  strokeDasharray="3 4"
                />
              );
            })}

            {dailySeries.map((day, idx) => {
              const colWidth = 700 / dailySeries.length;
              const xCenter = idx * colWidth + colWidth / 2;
              const barWidth = 38;
              const totalHeight = Math.max(day.total > 0 ? 12 : 4, (day.total / maxDaily) * 120);
              const clicksHeight =
                day.total > 0 ? Math.round((day.clicks / day.total) * totalHeight) : 0;
              const baseHeight = Math.max(0, totalHeight - clicksHeight);

              const yBase = 148 - baseHeight;
              const yClicks = yBase - clicksHeight;

              return (
                <g key={day.dateKey}>
                  {/* Visits & Opens base segment */}
                  <rect
                    x={xCenter - barWidth / 2}
                    y={yBase}
                    width={barWidth}
                    height={baseHeight}
                    rx={4}
                    fill={day.total > 0 ? '#2563EB' : 'rgba(148,163,184,0.18)'}
                  />
                  {/* Outbound Demo/GitHub Clicks top segment */}
                  {clicksHeight > 0 && (
                    <rect
                      x={xCenter - barWidth / 2}
                      y={yClicks}
                      width={barWidth}
                      height={clicksHeight}
                      rx={4}
                      fill="#38BDF8"
                    />
                  )}
                  {/* Count label above bar */}
                  <text
                    x={xCenter}
                    y={Math.min(yBase, yClicks) - 7}
                    textAnchor="middle"
                    fill="#CBD5E1"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {day.total}
                  </text>
                  {/* Date label */}
                  <text
                    x={xCenter}
                    y={172}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="11"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {day.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Project Engagement Ranking + Recent Visitor Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
            Engagement by Project
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Compares case study opens alongside Live Demo and GitHub link clicks.
          </p>

          <div className="mt-6 space-y-5">
            {metrics.rankedByViews.map((proj) => {
              const topCount = Math.max(metrics.rankedByViews[0]?.views ?? 1, 1);
              const barWidth =
                proj.views === 0 ? 0 : Math.max(4, Math.round((proj.views / topCount) * 100));
              return (
                <div key={proj.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {proj.title}
                    </span>
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                      {formatNumber(proj.views)} views · {formatNumber(proj.demoClicks ?? 0)} demo ·{' '}
                      {formatNumber(proj.repoClicks ?? 0)} code
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Device Breakdown Bar */}
          <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-5">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                Desktop {metrics.desktopSharePct}% ({formatNumber(analytics.desktopViews)})
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                Mobile {metrics.mobileSharePct}% ({formatNumber(analytics.mobileViews)})
              </span>
            </div>
            <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full bg-[#2563EB]"
                style={{ width: `${metrics.desktopSharePct}%` }}
              />
              <div
                className="h-full bg-slate-400 dark:bg-slate-500"
                style={{ width: `${metrics.mobileSharePct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
            Recent Visitor Activity
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Latest visits, project inspections, and outbound link clicks.
          </p>

          {viewEvents.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No visitor activity recorded yet.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-slate-200 dark:divide-slate-800">
              {viewEvents.slice(0, 10).map((evt) => (
                <li
                  key={evt.id}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {describeEvent(evt)}
                    </p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      {evt.deviceType === 'mobile' ? 'Mobile' : 'Desktop'} ·{' '}
                      {formatRelativeDate(evt.createdAtMs)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
