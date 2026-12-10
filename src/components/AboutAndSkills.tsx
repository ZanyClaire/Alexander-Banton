import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { PROFILE, SKILL_GROUPS, WORKFLOW_STEPS } from '../data/seedProjects';
import { Milestone } from '../types/portfolio';
import { formatNumber } from '../utils/portfolio';

interface AboutAndSkillsProps {
  totalViews: number;
  publishedCount: number;
  milestones: Milestone[];
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function AboutAndSkills({
  totalViews,
  publishedCount,
  milestones,
}: AboutAndSkillsProps) {
  const publishedMilestones = milestones
    .filter((m) => m.published)
    .sort((a, b) => b.sortOrder - a.sortOrder || b.createdAtMs - a.createdAtMs);

  return (
    <div>
      {/* Chapter 1: Engineering Sprint Workflow (Floating Staggered Milestones Over Scroll Portrait) */}
      <section id="process" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="lg:col-span-7"
            >
              <p className="text-xs font-medium text-blue-400">Workflow Plan</p>
              <h2
                className="mt-3 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.06]"
                style={{ textWrap: 'balance' }}
              >
                A structured engineering sprint from concept to deployed product.
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
              transition={{ duration: 0.3, delay: 0.05, ease: EASE_OUT }}
              className="lg:col-span-5 lg:pt-8"
            >
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                Every application I build follows a disciplined four-phase workflow — aligning
                visual hierarchy, responsive interaction design, type-safe engineering, and live
                cloud analytics so projects remain maintainable well beyond launch.
              </p>
            </motion.div>
          </div>

          {/* Staggered Floating Timeline Milestones */}
          <div className="mt-14 space-y-5 max-w-4xl">
            {WORKFLOW_STEPS.map((step, idx) => (
              <motion.div
                key={step.index}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.12), ease: EASE_OUT }}
                className={`glass-panel rounded-2xl p-5 sm:p-6 max-w-2xl ${step.offsetClass}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-white">
                    <span className="font-mono text-sm text-blue-400 mr-2.5 tabular-nums">
                      {step.index}.
                    </span>
                    {step.title}
                  </h3>
                  <span className="font-mono text-xs text-slate-400">{step.duration}</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{step.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 2: Giant Live Impact Spread + BSIT Foundation + Credentials Timeline */}
      <section id="about" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          {/* Giant Typographic Metrics Framing the Centered Portrait */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 items-start">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
            >
              <p
                className="font-display font-bold tracking-tight text-white tabular-nums leading-none"
                style={{ fontSize: 'clamp(3.25rem, 6.5vw, 5.5rem)' }}
              >
                {totalViews >= 50 ? `${formatNumber(totalViews)}+` : '100%'}
              </p>
              <p className="mt-3 max-w-xs text-sm sm:text-base text-slate-300">
                {totalViews >= 50
                  ? 'Recorded portfolio views across desktop and mobile visitors inspecting live builds.'
                  : 'Responsive, high-contrast execution verified across desktop, tablet, and mobile viewports.'}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
              transition={{ duration: 0.3, delay: 0.05, ease: EASE_OUT }}
              className="md:text-right flex flex-col md:items-end"
            >
              <p
                className="font-display font-bold tracking-tight text-white tabular-nums leading-none"
                style={{ fontSize: 'clamp(3.25rem, 6.5vw, 5.5rem)' }}
              >
                {formatNumber(publishedCount)}
              </p>
              <p className="mt-3 max-w-xs text-sm sm:text-base text-slate-300">
                Published design and full-stack software projects shipped under AGB SOFTWARE.
              </p>
            </motion.div>
          </div>

          {/* About & Technical Stack Frosted Glass Monograph */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            className="glass-panel-strong mt-20 rounded-2xl p-6 sm:p-10 lg:p-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs font-medium tracking-[0.14em] text-blue-400">
                  {PROFILE.brandName} · ABOUT
                </p>
                <h2
                  className="mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Engineering clean digital products under AGB SOFTWARE.
                </h2>
                <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-slate-300">
                  {PROFILE.aboutBio}
                </p>
              </div>

              <div className="lg:col-span-7">
                <dl className="divide-y divide-white/10 border-t border-b border-white/10">
                  {SKILL_GROUPS.map((row) => (
                    <div
                      key={row.group}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 py-4"
                    >
                      <dt className="sm:col-span-4 text-sm font-semibold text-white">
                        {row.group}
                      </dt>
                      <dd className="sm:col-span-8 text-sm text-slate-300 leading-relaxed">
                        {row.items}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Education, Certifications & Achievements Timeline */}
            {publishedMilestones.length > 0 && (
              <div
                id="credentials"
                data-testid="credentials-timeline"
                className="mt-12 border-t border-white/10 pt-10"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-blue-400">Credentials & Milestones</p>
                    <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
                      Education, certifications & achievements.
                    </h3>
                  </div>
                  <p className="font-mono text-xs text-slate-400 tabular-nums">
                    {publishedMilestones.length} verified{' '}
                    {publishedMilestones.length === 1 ? 'record' : 'records'}
                  </p>
                </div>

                <ol className="mt-6 divide-y divide-white/10 border-t border-white/10">
                  {publishedMilestones.map((item) => (
                    <li
                      key={item.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 py-5"
                    >
                      <div className="md:col-span-3 flex flex-wrap md:flex-col items-baseline gap-x-2 gap-y-1">
                        <span className="font-mono text-xs font-medium text-blue-400">
                          {item.kind}
                        </span>
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {item.period}
                        </span>
                      </div>

                      <div className="md:col-span-9">
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <h4 className="font-display text-base sm:text-lg font-semibold text-white">
                            {item.title}
                          </h4>
                          {item.credentialUrl && (
                            <a
                              href={item.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                            >
                              <span>Verify Credential</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-400">
                          {item.organization}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
