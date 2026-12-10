import { useEffect } from 'react';
import { ArrowUpRight, Printer, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PROFILE, SKILL_GROUPS } from '../data/seedProjects';
import { Milestone, PortfolioSettings, Project } from '../types/portfolio';
import { resolveAssetUrl } from '../utils/portfolio';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  milestones: Milestone[];
  settings: PortfolioSettings;
}

export function ResumeModal({
  open,
  onClose,
  projects,
  milestones,
  settings,
}: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const publishedProjects = projects.filter((p) => p.published).slice(0, 5);
  const publishedMilestones = milestones.filter((m) => m.published);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060E]/84 p-3 sm:p-6 backdrop-blur-md print:static print:bg-white print:p-0"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0A1020] shadow-2xl print:max-h-none print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:bg-white print:shadow-none"
          >
            {/* Sticky Action Header (hidden when printing) */}
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A1020]/95 px-5 py-4 backdrop-blur-md print:hidden">
              <p className="font-mono text-xs font-medium tracking-[0.1em] text-blue-400">
                {PROFILE.brandName} · Curriculum Vitae
              </p>

              <div className="flex items-center gap-2.5">
                {settings.resumeUrl && (
                  <a
                    href={settings.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors min-h-[38px]"
                  >
                    <span>Open PDF File</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors min-h-[38px] ${
                    settings.resumeUrl
                      ? 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
                      : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                  }`}
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 p-2 text-white hover:bg-white/15 transition-colors min-h-[38px] min-w-[38px]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Printable Formal Resume Sheet */}
            <div className="resume-print-sheet p-6 sm:p-10 text-slate-100 print:p-8 print:text-slate-900">
              {/* Top Identity Block */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/15 pb-6 print:border-slate-300">
                <div className="flex items-center gap-4">
                  <img
                    src={resolveAssetUrl(PROFILE.formalPortraitUrl)}
                    alt={PROFILE.legalFullName}
                    className="h-16 w-16 rounded-xl object-cover object-top border border-white/15 print:border-slate-300"
                  />
                  <div>
                    <h2
                      id="resume-modal-title"
                      className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white print:text-slate-950"
                    >
                      {PROFILE.legalFullName}
                    </h2>
                    <p className="mt-0.5 text-sm font-medium text-blue-400 print:text-blue-700">
                      {PROFILE.roleTitle} · {PROFILE.degreeFull}
                    </p>
                  </div>
                </div>

                <div className="text-xs text-slate-300 space-y-1 sm:text-right print:text-slate-700">
                  <p>Contact via portfolio inquiry form</p>
                  <p>{settings.availabilityText || 'Internships & Projects'}</p>
                  <p className="font-mono text-[11px] text-slate-400 print:text-slate-600">
                    {settings.githubUrl.replace(/^https?:\/\//, '')}
                  </p>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-400 print:text-blue-800">
                  Profile
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300 print:text-slate-800">
                  {PROFILE.aboutBio}
                </p>
              </div>

              {/* Technical Skills */}
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-400 print:text-blue-800">
                  Technical Stack
                </h3>
                <dl className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {SKILL_GROUPS.map((g) => (
                    <div
                      key={g.group}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-3 print:border-slate-200 print:bg-slate-50"
                    >
                      <dt className="font-semibold text-white print:text-slate-950">{g.group}</dt>
                      <dd className="mt-1 text-slate-300 leading-relaxed print:text-slate-700">
                        {g.items}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Selected Projects */}
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-400 print:text-blue-800">
                  Selected Software & Design Projects
                </h3>
                <div className="mt-3 space-y-4">
                  {publishedProjects.map((project) => (
                    <div
                      key={project.id}
                      className="border-b border-white/10 pb-3.5 last:border-b-0 print:border-slate-200"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-base font-semibold text-white print:text-slate-950">
                          {project.title}
                        </h4>
                        <span className="font-mono text-xs text-slate-400 print:text-slate-600">
                          {project.role} · {project.year}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300 print:text-slate-800">
                        {project.summary}
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] text-slate-400 print:text-slate-600">
                        {project.techStack.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education & Certifications */}
              {publishedMilestones.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-400 print:text-blue-800">
                    Education, Certifications & Achievements
                  </h3>
                  <div className="mt-3 space-y-3">
                    {publishedMilestones.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-white print:text-slate-950">
                            {item.title}
                          </span>
                          <span className="text-slate-400 print:text-slate-600">
                            {' '}
                            — {item.organization}
                          </span>
                        </div>
                        <span className="font-mono text-slate-400 shrink-0 print:text-slate-600">
                          {item.period}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
