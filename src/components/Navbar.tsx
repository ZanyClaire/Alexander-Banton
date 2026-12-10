import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { PROFILE } from '../data/seedProjects';
import { AppView } from '../types/portfolio';

interface NavbarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
}

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Process', href: '#process' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Contact', href: '#contact' },
] as const;

export function Navbar({ activeView, onSelectView }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.25,
  });

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (activeView !== 'portfolio') {
      onSelectView('portfolio');
      window.setTimeout(() => {
        const target = document.querySelector(href);
        target?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  };

  const handleToggleWorkspace = () => {
    setMobileOpen(false);
    onSelectView(activeView === 'portfolio' ? 'studio' : 'portfolio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#050811]/95 md:bg-[#050811]/78 md:backdrop-blur-xl print:hidden">
      <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: AGB SOFTWARE brand wordmark */}
        <a
          href="#top"
          aria-label="AGB SOFTWARE — Alexander G. Banton"
          onClick={(e) => {
            if (activeView !== 'portfolio') {
              e.preventDefault();
              onSelectView('portfolio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="inline-flex items-baseline gap-1.5 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <span>{PROFILE.brandMark}</span>
          <span className="font-mono text-xs font-semibold tracking-[0.18em] text-blue-400">
            {PROFILE.brandSuffix}
          </span>
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => handleNavClick(link.href)}
              className="text-sm font-medium text-slate-300 hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + mobile drawer button */}
        <div className="flex items-center gap-2 shrink-0">
          {activeView === 'portfolio' ? (
            <a
              href="#contact"
              onClick={() => handleNavClick('#contact')}
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white pl-4 pr-1.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span>Start a Project</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#2563EB] text-white">
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
          ) : (
            <button
              type="button"
              onClick={handleToggleWorkspace}
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white pl-4 pr-1.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span>Public Portfolio</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#2563EB] text-white">
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-white/15 bg-white/5 p-2.5 text-white min-h-[44px] min-w-[44px]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Subtle Scroll Progress Indicator pinned along bottom hairline */}
      {activeView === 'portfolio' && (
        <motion.div
          aria-hidden="true"
          data-testid="scroll-progress-bar"
          style={{ scaleX: smoothScaleX, transformOrigin: '0% 50%' }}
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-[#93C5FD]"
        />
      )}

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-b border-white/10 bg-[#080D1B]/98 px-4 py-4 shadow-2xl"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => handleNavClick(link.href)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-2 pt-3 border-t border-white/10">
                {activeView === 'portfolio' ? (
                  <a
                    href="#contact"
                    onClick={() => handleNavClick('#contact')}
                    className="flex items-center justify-center w-full rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors min-h-[44px]"
                  >
                    Start a Project
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleWorkspace}
                    className="w-full rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors min-h-[44px]"
                  >
                    Back to Public Portfolio
                  </button>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
