import { useMemo, useState } from 'react';
import { ArrowDownUp, ArrowUpRight, Code2, Eye, Images } from 'lucide-react';
import { motion } from 'motion/react';
import { Project } from '../types/portfolio';
import {
  TimelineOrder,
  formatNumber,
  groupProjectsChronologically,
} from '../utils/portfolio';
import { SafeImage } from './SafeImage';

interface ProjectTimelineProps {
  projects: Project[];
  onInspect: (project: Project) => void;
  onTrackLinkClick: (project: Project, linkType: 'demo' | 'repo') => void;
}

export function ProjectTimeline({
  projects,
  onInspect,
  onTrackLinkClick,
}: ProjectTimelineProps) {
  const [order, setOrder] = useState<TimelineOrder>('newest');

  const yearGroups = useMemo(
    () => groupProjectsChronologically(projects, order),
    [projects, order]
  );

  const yearSpanLabel = useMemo(() => {
    if (yearGroups.length === 0) return '';
    const years = yearGroups.map((g) => g.year);
    const earliest = years[years.length - 1];
    const latest = years[0];
    if (order === 'oldest') {
      return years.length > 1 ? `${years[0]} — ${years[years.length - 1]}` : years[0];
    }
    return years.length > 1 ? `${earliest} — ${latest}` : latest;
  }, [yearGroups, order]);

  let sequenceCounter = 0;

  return (
    <div data-testid="project-timeline-view" className="mt-10">
      {/* Compact Chronological Progression Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-300">
          <span className="font-medium text-white">Development Progression</span>
          <span aria-hidden="true" className="text-slate-500">
            ·
          </span>
          <span className="font-mono tabular-nums text-blue-400">{yearSpanLabel}</span>
          <span aria-hidden="true" className="text-slate-500">
            ·
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {projects.length} {projects.length === 1 ? 'milestone' : 'milestones'}
          </span>
        </div>

        <div
          role="group"
          aria-label="Chronological sort order"
          className="glass-panel inline-flex items-center gap-1 rounded-xl p-1"
        >
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 text-xs text-slate-400">
            <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Order</span>
          </span>
          <button
            type="button"
            onClick={() => setOrder('newest')}
            aria-pressed={order === 'newest'}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
              order === 'newest'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Newest First
          </button>
          <button
            type="button"
            onClick={() => setOrder('oldest')}
            aria-pressed={order === 'oldest'}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
              order === 'oldest'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Oldest First
          </button>
        </div>
      </div>

      {/* Vertical Editorial Year Chapters */}
      <div className="mt-10 space-y-12 sm:space-y-16">
        {yearGroups.map((group) => (
          <section
            key={group.year}
            aria-label={`Projects from ${group.year}`}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8"
          >
            {/* Sticky Editorial Year Rail */}
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-24 flex items-baseline lg:flex-col gap-3 lg:gap-1">
                <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums">
                  {group.year}
                </h3>
                <p className="font-mono text-xs text-slate-400 tabular-nums">
                  {group.projects.length}{' '}
                  {group.projects.length === 1 ? 'project shipped' : 'projects shipped'}
                </p>
              </div>
            </div>

            {/* Vertical Hairline Spine & Chronological Project Entries */}
            <div className="lg:col-span-10 relative pl-6 sm:pl-9">
              {/* Continuous Vertical Sapphire-to-Slate Hairline Spine */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[7px] top-3 bottom-3 w-px bg-gradient-to-b from-[#3B82F6]/70 via-slate-600/40 to-slate-700/15"
              />

              <ol className="space-y-6 sm:space-y-8">
                {group.projects.map((project, itemIdx) => {
                  sequenceCounter += 1;
                  const stepNumber = String(sequenceCounter).padStart(2, '0');
                  const totalImages =
                    (project.imageUrl ? 1 : 0) + (project.galleryImages?.length ?? 0);

                  return (
                    <motion.li
                      key={`${order}-${project.id}`}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
                      transition={{
                        duration: 0.28,
                        delay: Math.min(itemIdx * 0.04, 0.12),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="relative"
                    >
                      {/* Architectural Timeline Milestone Node */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-6 sm:-left-9 top-6 flex h-[15px] w-[15px] items-center justify-center rounded-full border border-[#3B82F6] bg-[#050811] shadow-[0_0_0_4px_rgba(5,8,17,0.95)]"
                      >
                        <span className="h-[5px] w-[5px] rounded-full bg-[#3B82F6]" />
                      </span>

                      <motion.article
                        whileHover={{
                          scale: 1.012,
                          y: -3,
                          transition: { type: 'spring', stiffness: 360, damping: 24, mass: 0.7 },
                        }}
                        whileTap={{ scale: 0.997 }}
                        className="glass-panel-strong group relative overflow-hidden rounded-2xl will-change-transform transition-[border-color,box-shadow] duration-300 hover:border-[#3B82F6]/45 hover:shadow-[0_24px_50px_-20px_rgba(37,99,235,0.42),0_0_26px_-6px_rgba(59,130,246,0.28),inset_0_1px_0_rgba(147,197,253,0.22)]"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-10 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                          style={{
                            background:
                              'radial-gradient(65% 45% at 50% 0%, rgba(96, 165, 250, 0.11) 0%, rgba(37, 99, 235, 0.03) 55%, transparent 100%)',
                          }}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                          {/* Project Visual Preview */}
                          <button
                            type="button"
                            onClick={() => onInspect(project)}
                            aria-label={`Inspect case study for ${project.title}`}
                            className="relative block md:col-span-5 aspect-[16/10] md:aspect-auto w-full overflow-hidden text-left bg-[#060A16]"
                          >
                            <SafeImage
                              src={project.imageUrl}
                              alt={`Preview mockup of ${project.title}`}
                              fallbackTitle={project.title}
                              fallbackSubtitle={`${project.category} · ${project.year}`}
                              className="h-full w-full md:min-h-[250px] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          </button>

                          {/* Chronological Details & Actions */}
                          <div className="md:col-span-7 flex flex-col justify-between p-5 sm:p-6">
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-blue-400 tabular-nums">
                                    {stepNumber}.
                                  </span>
                                  <span className="font-medium text-blue-400">
                                    {project.category}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums text-slate-300">
                                    {project.year}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{project.role}</span>
                                </div>

                                <div className="flex items-center gap-3 font-mono tabular-nums text-slate-300">
                                  {totalImages > 1 && (
                                    <span
                                      className="inline-flex items-center gap-1 text-slate-400"
                                      title={`${totalImages} screenshots available`}
                                    >
                                      <Images className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>{totalImages}</span>
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1">
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{formatNumber(project.views)}</span>
                                  </span>
                                </div>
                              </div>

                              <h4 className="mt-3 font-display text-xl sm:text-2xl font-semibold tracking-tight text-white leading-snug">
                                <button
                                  type="button"
                                  onClick={() => onInspect(project)}
                                  className="text-left hover:text-blue-400 transition-colors"
                                >
                                  {project.title}
                                </button>
                              </h4>

                              <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-300">
                                {project.summary}
                              </p>

                              {project.impact?.trim() && (
                                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-400">
                                  <span className="font-medium text-slate-200">Outcome: </span>
                                  {project.impact}
                                </p>
                              )}

                              {project.techStack.length > 0 && (
                                <p className="mt-4 font-mono text-xs text-slate-400">
                                  {project.techStack.join(' · ')}
                                </p>
                              )}
                            </div>

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                              <button
                                type="button"
                                onClick={() => onInspect(project)}
                                className="text-sm font-semibold text-blue-400 hover:text-blue-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 min-h-[40px] inline-flex items-center"
                              >
                                Inspect Case Study
                              </button>

                              <div className="flex items-center gap-4">
                                {project.liveUrl && (
                                  <a
                                    href={project.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => onTrackLinkClick(project, 'demo')}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                                  >
                                    <span>Live Demo</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                  </a>
                                )}
                                {project.repoUrl && (
                                  <a
                                    href={project.repoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => onTrackLinkClick(project, 'repo')}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                                  >
                                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Source</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    </motion.li>
                  );
                })}
              </ol>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
