import { ArrowDownRight, FileDown, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_DISCIPLINES, PROFILE } from '../data/seedProjects';
import { PortfolioSettings } from '../types/portfolio';
import { formatNumber, resolveAssetUrl } from '../utils/portfolio';

interface HeroIntroProps {
  totalViews: number;
  publishedCount: number;
  settings: PortfolioSettings;
  onOpenResume: () => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function HeroIntro({
  totalViews,
  publishedCount,
  settings,
  onOpenResume,
}: HeroIntroProps) {
  const resumeHref = resolveAssetUrl(settings.resumeUrl || PROFILE.resumePdfUrl);
  const isExternalResume = /^https?:\/\//i.test(resumeHref);

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between pt-6 pb-10 sm:pt-12 sm:pb-12"
    >
      {/* Hidden accessible image label for screen readers describing the formal backdrop portrait */}
      <span className="sr-only">
        Formal editorial studio portrait of Alexander G. Banton, founder of AGB SOFTWARE, in a tailored charcoal suit and navy tie
      </span>

      <div className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-between px-4 sm:px-6 lg:px-8">
        {/* Main Cinematic Split Flanking Alexander's Centered Formal Portrait */}
        <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 items-end lg:items-center gap-6 lg:gap-8 pt-[265px] sm:pt-[335px] lg:pt-8 pb-8">
          {/* Left Typography Block */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-blue-400">
              {PROFILE.brandName}
            </p>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-200">
              {PROFILE.fullName}
            </p>
            <h1
              className="mt-2.5 font-display font-bold tracking-tight text-white leading-[0.98]"
              style={{
                fontSize: 'clamp(2.5rem, 5.6vw, 5rem)',
                textWrap: 'balance',
              }}
            >
              <span className="sr-only">{PROFILE.fullName} — </span>
              {PROFILE.headline}
            </h1>
            <p className="mt-4 text-xs sm:text-sm font-medium text-slate-300">
              <span>{PROFILE.program}</span>
              <span aria-hidden="true" className="mx-2 text-slate-500">
                ·
              </span>
              <span>UI/UX & Full-Stack Builder</span>
            </p>
          </motion.div>

          {/* Center Breathing Room for Alexander's Formal Portrait */}
          <div className="hidden lg:block lg:col-span-3" aria-hidden="true" />

          {/* Right Editorial Statement & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT }}
            className="lg:col-span-4 lg:text-right flex flex-col lg:items-end"
          >
            <h2
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-snug max-w-sm"
              style={{ textWrap: 'balance' }}
            >
              {PROFILE.heroStatement}
            </h2>
            <p className="mt-3 max-w-sm text-sm sm:text-[15px] leading-relaxed text-slate-300">
              {PROFILE.introLead}
            </p>

            <div className="mt-6 flex flex-wrap items-center lg:justify-end gap-3">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Start a Project</span>
              </a>

              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>Explore Work</span>
                <ArrowDownRight className="h-4 w-4 text-blue-400" aria-hidden="true" />
              </a>

              <a
                href={resumeHref}
                download={isExternalResume ? undefined : 'Alexander-G-Banton-CV.pdf'}
                target={isExternalResume ? '_blank' : undefined}
                rel={isExternalResume ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <FileDown className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                <span>{settings.resumeLabel || 'Download CV'}</span>
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center rounded-full px-2 py-2 text-xs font-medium text-slate-400 hover:text-blue-300 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Preview CV
              </button>
            </div>
          </motion.div>
        </div>

        {/* Bottom 4-Discipline Strip + Frosted Portfolio Metrics Bar */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.22, ease: EASE_OUT }}
          className="space-y-6"
        >
          {/* 4 Editorial Disciplines Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-white/15 pt-5">
            {HERO_DISCIPLINES.map((item) => (
              <div key={item.index} className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-medium text-blue-400 tabular-nums">
                  {item.index}.
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white/95">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Frosted Live Metrics Bar */}
          <div className="glass-panel rounded-2xl px-6 py-5 sm:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 items-center">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  {totalViews >= 50 ? 'Live Portfolio Views' : 'Response Time'}
                </p>
                <p
                  data-testid="hero-total-views"
                  className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums"
                >
                  {totalViews >= 50 ? formatNumber(totalViews) : '< 24 hrs'}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">Published Projects</p>
                <p
                  data-testid="hero-project-count"
                  className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums"
                >
                  {formatNumber(publishedCount)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">Degree Program</p>
                <p className="mt-1 font-display text-lg sm:text-xl font-semibold tracking-tight text-white">
                  BSIT
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">Availability</p>
                <p className="mt-1 font-display text-lg sm:text-xl font-semibold tracking-tight text-white">
                  {settings.availabilityText || 'Internships & Projects'}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
