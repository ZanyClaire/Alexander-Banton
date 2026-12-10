import { ArrowUpRight, Check, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { PROFILE } from '../data/seedProjects';
import { STUDIO_GUARANTEES, STUDIO_SERVICES } from '../utils/studioExtras';

interface ServicesSectionProps {
  onSelectServiceInquiry: (subject: string) => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function ServicesSection({ onSelectServiceInquiry }: ServicesSectionProps) {
  return (
    <section id="services" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end"
        >
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-blue-400">
              {PROFILE.brandName} · CAPABILITIES &amp; SCOPES
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Focused software services built for real launch readiness.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:text-right flex flex-col lg:items-end">
            <p className="max-w-md text-sm sm:text-base leading-relaxed text-slate-300">
              Every project is scoped transparently with a custom quote, concrete deliverables, and
              milestone demos—built to production engineering standards.
            </p>
          </div>
        </motion.div>

        <div className="glass-panel-strong mt-12 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {STUDIO_SERVICES.map((service, idx) => (
              <motion.article
                key={service.index}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.1), ease: EASE_OUT }}
                className="flex flex-col justify-between p-6 sm:p-8"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-blue-400 tabular-nums">
                        {service.index}.
                      </span>
                      <span className="rounded-full border border-blue-500/30 bg-blue-500/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-blue-300">
                        {service.pricingLabel}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-400">
                      {service.turnaround}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-white">
                    {service.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    Best for: {service.bestFor}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {service.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                    {service.scopeChecklist.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-200">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-white/10">
                  <p className="font-mono text-[11px] text-slate-400 leading-relaxed">
                    {service.deliverables}
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectServiceInquiry(service.inquirySubject)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-blue-500/35 bg-blue-500/12 px-4 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-500/20 hover:text-white transition-colors min-h-[40px]"
                  >
                    <span>Request Custom Quote</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Authentic Studio Delivery Guarantees */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="mt-6 glass-panel rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.12em] text-blue-400 uppercase">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Why Work With {PROFILE.brandName}</span>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STUDIO_GUARANTEES.map((g) => (
              <div key={g.title} className="space-y-1.5">
                <h3 className="font-display text-sm font-semibold text-white">{g.title}</h3>
                <p className="text-xs leading-relaxed text-slate-400">{g.detail}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
