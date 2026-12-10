import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Project } from '../types/portfolio';
import { formatNumber, resolveAssetUrl } from '../utils/portfolio';
import { SafeImage } from './SafeImage';

interface ProjectLightboxProps {
  project: Project | null;
  onClose: () => void;
  onTrackLinkClick: (project: Project, linkType: 'demo' | 'repo') => void;
}

export function ProjectLightbox({
  project,
  onClose,
  onTrackLinkClick,
}: ProjectLightboxProps) {
  const [slideIndex, setSlideIndex] = useState(0);

  const slides = useMemo(() => {
    if (!project) return [];
    const list: string[] = [];
    if (project.imageUrl) list.push(project.imageUrl);
    if (Array.isArray(project.galleryImages)) {
      for (const img of project.galleryImages) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    return list;
  }, [project]);

  useEffect(() => {
    setSlideIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && slides.length > 1) {
        setSlideIndex((prev) => (prev + 1) % slides.length);
      } else if (event.key === 'ArrowLeft' && slides.length > 1) {
        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose, slides.length]);

  const hasStructuredStudy = Boolean(
    project && (project.problem?.trim() || project.solution?.trim() || project.impact?.trim())
  );

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060E]/88 p-4 sm:p-6 print:hidden"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-project-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0A1020] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-[#0A1020]/96 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-medium text-blue-400">{project.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{project.year}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-300">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatNumber(project.views)} views
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 p-2 text-white hover:bg-white/15 transition-colors min-h-[40px] min-w-[40px]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Interactive Screenshot Carousel */}
            <div className="relative border-b border-white/10 bg-[#050811]">
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <SafeImage
                  key={slides[slideIndex] || 'fallback'}
                  src={slides[slideIndex] ?? ''}
                  alt={`Screenshot ${slideIndex + 1} of ${project.title}`}
                  fallbackTitle={project.title}
                  fallbackSubtitle={`${project.category} · ${project.year}`}
                  className="h-full w-full"
                  loading="eager"
                />

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                      }
                      aria-label="Previous screenshot"
                      className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#050811]/75 text-white backdrop-blur-md hover:bg-[#050811] transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                      aria-label="Next screenshot"
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#050811]/75 text-white backdrop-blur-md hover:bg-[#050811] transition-colors"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>

                    <div className="absolute bottom-3 right-3 rounded-md bg-[#050811]/80 px-2.5 py-1 font-mono text-[11px] text-slate-200 backdrop-blur-md tabular-nums">
                      {slideIndex + 1} / {slides.length}
                    </div>
                  </>
                )}
              </div>

              {slides.length > 1 && (
                <div
                  className="flex items-center gap-2 overflow-x-auto px-4 py-3 border-t border-white/10 bg-[#080D1B]"
                  aria-label="Project screenshot thumbnails"
                >
                  {slides.map((src, idx) => (
                    <button
                      key={`${src.slice(0, 32)}-${idx}`}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`View screenshot ${idx + 1}`}
                      aria-current={slideIndex === idx ? 'true' : undefined}
                      className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border transition-all ${
                        slideIndex === idx
                          ? 'border-[#3B82F6] ring-2 ring-[#3B82F6]/40 opacity-100'
                          : 'border-white/10 opacity-60 hover:opacity-95'
                      }`}
                    >
                      <img
                        src={resolveAssetUrl(src)}
                        alt=""
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-xs font-medium text-slate-400">Role: {project.role}</p>
              <h2
                id="lightbox-project-title"
                className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white"
              >
                {project.title}
              </h2>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
                {project.description}
              </p>

              {/* Structured Problem -> Solution -> Impact Case Study Breakdown */}
              {hasStructuredStudy && (
                <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-white/10 pt-6">
                  {project.problem?.trim() && (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="font-mono text-[11px] font-medium text-blue-400">01 · Problem</p>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
                        {project.problem}
                      </p>
                    </div>
                  )}
                  {project.solution?.trim() && (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="font-mono text-[11px] font-medium text-blue-400">
                        02 · Solution
                      </p>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
                        {project.solution}
                      </p>
                    </div>
                  )}
                  {project.impact?.trim() && (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="font-mono text-[11px] font-medium text-blue-400">03 · Impact</p>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
                        {project.impact}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {project.highlights.length > 0 && (
                <div className="mt-7 border-t border-white/10 pt-6">
                  <h3 className="text-sm font-semibold text-white">
                    Key Deliverables & Engineering Highlights
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {project.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-300"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-blue-400"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.techStack.length > 0 && (
                <div className="mt-6 border-t border-white/10 pt-5">
                  <p className="text-xs font-medium text-slate-400">Stack & Tools</p>
                  <p className="mt-1.5 font-mono text-xs sm:text-sm text-slate-200">
                    {project.techStack.join(' · ')}
                  </p>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onTrackLinkClick(project, 'demo')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <span>Open Live Project</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onTrackLinkClick(project, 'repo')}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    <span>View Source Code</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
