import { ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/seedProjects';
import { AppView, PortfolioSettings } from '../types/portfolio';

interface FooterProps {
  onOpenStudio: () => void;
  onOpenCommandPalette: () => void;
  activeView: AppView;
  settings: PortfolioSettings;
}

export function Footer({
  onOpenStudio,
  onOpenCommandPalette,
  activeView,
  settings,
}: FooterProps) {
  const githubHref = settings.githubUrl || PROFILE.githubUrl;
  const linkedinHref = settings.linkedinUrl || PROFILE.linkedinUrl;

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050811]/96 md:bg-[#050811]/92 md:backdrop-blur-xl py-12 print:hidden">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <p className="inline-flex items-baseline gap-1.5 font-display text-lg font-bold tracking-tight text-white">
              <span>{PROFILE.brandMark}</span>
              <span className="font-mono text-xs font-semibold tracking-[0.18em] text-blue-400">
                {PROFILE.brandSuffix}
              </span>
            </p>
            <p className="mt-2 max-w-sm text-sm text-slate-400 leading-relaxed">
              Founded by {PROFILE.fullName} — BSIT student crafting accessible design systems and
              full-stack software applications for desktop and mobile.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-slate-400">Navigation</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <a href="#work" className="hover:text-white transition-colors">
                  Selected Work
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  About & Credentials
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-white transition-colors">
                  AGB Services
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="hover:text-blue-400 transition-colors"
                >
                  Quick Jump (⌘K)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="hover:text-blue-400 transition-colors"
                >
                  {activeView === 'portfolio' ? 'Owner Studio' : 'Public Portfolio'}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-slate-400">Direct</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <a
                  href="#contact"
                  className="hover:text-blue-400 transition-colors"
                >
                  Send an Inquiry
                </a>
              </li>
              {githubHref && (
                <li>
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    GitHub
                  </a>
                </li>
              )}
              {linkedinHref && (
                <li>
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    LinkedIn
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>
              © {new Date().getFullYear()} {PROFILE.brandName} · {PROFILE.fullName}. All rights
              reserved.
            </p>
            <span aria-hidden="true" className="hidden sm:inline text-slate-600">
              ·
            </span>
            <a href="./privacy.html" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="./terms.html" className="hover:text-white transition-colors">
              Terms
            </a>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white transition-colors"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
