import { ArrowUpRight, Code2, Eye, Images } from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import { Project } from '../types/portfolio';
import { formatNumber } from '../utils/portfolio';
import { SafeImage } from './SafeImage';

export const projectCardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

interface ProjectCardProps {
  project: Project;
  featuredSpan?: boolean;
  priority?: boolean;
  instantReveal?: boolean;
  onInspect: (project: Project) => void;
  onTrackLinkClick: (project: Project, linkType: 'demo' | 'repo') => void;
}

export function ProjectCard({
  project,
  featuredSpan = false,
  priority = false,
  instantReveal = false,
  onInspect,
  onTrackLinkClick,
}: ProjectCardProps) {
  const totalImages = (project.imageUrl ? 1 : 0) + (project.galleryImages?.length ?? 0);

  return (
    <motion.article
      variants={projectCardVariants}
      initial={instantReveal ? false : 'hidden'}
      animate={instantReveal ? 'visible' : undefined}
      whileInView={instantReveal ? undefined : 'visible'}
      viewport={instantReveal ? undefined : { once: true, amount: 'some', margin: '0px 0px 140px 0px' }}
      whileHover={{
        scale: 1.015,
        y: -4,
        transition: { type: 'spring', stiffness: 360, damping: 24, mass: 0.7 },
      }}
      whileTap={{ scale: 0.996 }}
      className={`glass-panel-strong group relative flex flex-col overflow-hidden rounded-2xl transition-[border-color,box-shadow] duration-300 hover:border-[#3B82F6]/45 hover:shadow-[0_24px_50px_-20px_rgba(37,99,235,0.42),0_0_26px_-6px_rgba(59,130,246,0.28),inset_0_1px_0_rgba(147,197,253,0.22)] ${
        featuredSpan ? 'md:col-span-2' : ''
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(65% 45% at 50% 0%, rgba(96, 165, 250, 0.12) 0%, rgba(37, 99, 235, 0.03) 55%, transparent 100%)',
        }}
      />
      <button
        type="button"
        onClick={() => onInspect(project)}
        aria-label={`Inspect case study for ${project.title}`}
        className={`relative block w-full overflow-hidden text-left ${
          featuredSpan ? 'aspect-[16/9] sm:aspect-[21/10]' : 'aspect-[4/3]'
        }`}
      >
        <SafeImage
          src={project.imageUrl}
          alt={`Preview mockup of ${project.title}`}
          fallbackTitle={project.title}
          fallbackSubtitle={`${project.category} · ${project.year}`}
          loading={priority ? 'eager' : 'lazy'}
          className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-medium text-blue-400">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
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

          <h3 className="mt-3 font-display text-xl sm:text-2xl font-semibold tracking-tight text-white leading-snug">
            <button
              type="button"
              onClick={() => onInspect(project)}
              className="text-left hover:text-blue-400 transition-colors"
            >
              {project.title}
            </button>
          </h3>

          <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-300">
            {project.summary}
          </p>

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
    </motion.article>
  );
}
