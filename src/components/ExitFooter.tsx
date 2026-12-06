import React from 'react';
import { ArrowRight, ArrowUp, Heart } from 'lucide-react';
import { withBasePath } from '../utils/assetPath';
import { AeoFaqSection } from './AeoFaqSection';

interface ExitFooterProps {
  onReturnToSurface: () => void;
  onNavigateTarget: (selector: string) => void;
  onOpenSponsor: () => void;
  reducedMotion: boolean;
}

const ARCHITECTURE_PILLARS = [
  {
    num: '01',
    title: 'Clear visual hierarchy',
    body: 'Every workbench separates the live canvas from structured parameter groups so you can adjust physics without losing sight of the simulation.',
  },
  {
    num: '02',
    title: 'Real-time 2D & 3D engines',
    body: 'Navier-Stokes fluid grids, Gray-Scott morphogenesis PDEs, Voronoi clipping, and orthographic Three.js scenes run natively in the browser.',
  },
  {
    num: '03',
    title: 'Tactile micro-interactions',
    body: 'Fast 150ms hover elevation, tactile press feedback, high-contrast keyboard focus rings, and smooth easing make every control feel responsive.',
  },
  {
    num: '04',
    title: 'Readable editorial typography',
    body: 'Balanced display headings, 60 to 75 character prose lines, tabular numeric telemetry, and WCAG AA contrast keep dense tools effortless to scan.',
  },
];

export const ExitFooter: React.FC<ExitFooterProps> = ({
  onReturnToSurface,
  onNavigateTarget,
  onOpenSponsor,
}) => {
  return (
    <>
      {/* Clean Architecture & Usability Pillars Section */}
      <section
        id="principles"
        aria-labelledby="principles-heading"
        className="border-b border-slate-200 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-6 md:px-8">
          <div className="max-w-[66ch]">
            <p className="text-sm font-semibold text-[#d45d07]">Platform Architecture</p>
            <h2
              id="principles-heading"
              className="mt-2 font-display text-[clamp(1.875rem,3vw,2.5rem)] font-extrabold leading-[1.14] tracking-[-0.028em] text-[#0b1220]"
            >
              Designed for speed, clarity, and direct manipulation.
            </h2>
            <p className="mt-3 text-base leading-[1.65] text-slate-600">
              Complex generative systems become approachable when layout grids, spacing, contrast,
              and motion follow strict engineering discipline.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {ARCHITECTURE_PILLARS.map((pillar) => (
              <div key={pillar.num} className="border-t border-slate-200 pt-5">
                <span className="font-mono text-xs font-medium text-[#d45d07] tabular-nums">
                  {pillar.num}
                </span>
                <h3 className="mt-2.5 font-display text-base font-bold leading-[1.3] text-[#0b1220]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.65] text-slate-600">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AEO Questions & Technical Reference Section */}
      <AeoFaqSection />

      {/* About Section with Asymmetric 12-Column Grid */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="border-b border-slate-200 bg-[#f8fafc] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-6 md:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-[#d45d07]">About REALMS</p>
              <h2
                id="about-heading"
                className="mt-2 font-display text-[clamp(1.875rem,3vw,2.5rem)] font-extrabold leading-[1.14] tracking-[-0.028em] text-[#0b1220]"
              >
                Twenty interactive laboratories in one unified workspace.
              </h2>
              <p className="mt-4 max-w-[66ch] text-base leading-[1.65] text-slate-600">
                REALMS brings together twenty foundational generative art and physics disciplines—from
                218 reactive chemicals and articulated fish schools to double-slit wave tanks,
                Physarum slime mold networks, and interactive 3D paper folding—so students,
                designers, and engineers can test real parameters live.
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="about-sponsor-btn"
                  onClick={onOpenSponsor}
                  className="cf-btn-secondary cf-tap inline-flex items-center gap-2 rounded-lg px-5 py-3 text-[15px] font-semibold whitespace-nowrap shrink-0"
                >
                  <Heart className="h-4 w-4 text-[#d45d07]" />
                  <span>Sponsor via UPI</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTarget('#experiments')}
                  className="cf-btn-primary group inline-flex items-center gap-2 rounded-lg px-6 py-3 text-[15px] font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Start Experimenting</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                </button>
              </div>
              <p className="text-xs text-slate-500">
                All 20 modules run locally in your browser · UPI support: <span className="font-mono font-medium text-slate-700">7676644158</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Cloudflare-Style Footer */}
      <footer aria-label="Site footer" className="bg-white py-12">
        <div className="mx-auto max-w-[1280px] px-6 md:px-8">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-slate-200 pb-8 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5 text-[#f38020]"
                fill="none"
              >
                <rect x="2" y="2" width="9" height="9" rx="2" fill="currentColor" />
                <rect x="13" y="2" width="9" height="9" rx="2" fill="currentColor" fillOpacity="0.35" />
                <rect x="2" y="13" width="9" height="9" rx="2" fill="currentColor" fillOpacity="0.35" />
                <rect x="13" y="13" width="9" height="9" rx="2" fill="#0b1220" />
              </svg>
              <span className="font-display text-base font-extrabold tracking-[-0.03em] text-[#0b1220]">
                REALMS
              </span>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
              <button
                type="button"
                onClick={() => onNavigateTarget('#experiments')}
                className="transition-colors duration-150 hover:text-[#0b1220]"
              >
                Interactive Lab
              </button>
              <button
                type="button"
                onClick={() => onNavigateTarget('#dimensions')}
                className="transition-colors duration-150 hover:text-[#0b1220]"
              >
                Dimensions
              </button>
              <button
                type="button"
                onClick={() => onNavigateTarget('#principles')}
                className="transition-colors duration-150 hover:text-[#0b1220]"
              >
                Architecture
              </button>
              <button
                type="button"
                onClick={() => onNavigateTarget('#faq')}
                className="transition-colors duration-150 hover:text-[#0b1220]"
              >
                FAQ
              </button>
              <button
                type="button"
                onClick={() => onNavigateTarget('#about')}
                className="transition-colors duration-150 hover:text-[#0b1220]"
              >
                About
              </button>
              <button
                type="button"
                data-testid="footer-sponsor-btn"
                onClick={onOpenSponsor}
                className="inline-flex items-center gap-1 font-semibold text-[#d45d07] transition-colors duration-150 hover:text-[#0b1220]"
              >
                <Heart className="h-3.5 w-3.5" />
                <span>Sponsor</span>
              </button>
            </nav>

            <button
              type="button"
              onClick={onReturnToSurface}
              className="cf-btn-secondary group inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5" />
            </button>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-3 text-xs text-slate-500 sm:flex-row sm:items-center">
            <span>REALMS Generative Physics &amp; Art Laboratory</span>
            <div className="flex flex-wrap items-center gap-4">
              <span className="tabular-nums">20 Interactive Modules · 2D Canvas &amp; Three.js</span>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <a
                href={withBasePath('sitemap.xml')}
                className="underline-offset-2 transition-colors hover:text-[#0b1220] hover:underline"
              >
                Sitemap
              </a>
              <a
                href={withBasePath('llms.txt')}
                className="underline-offset-2 transition-colors hover:text-[#0b1220] hover:underline"
              >
                LLMs.txt
              </a>
              <a
                href={withBasePath('robots.txt')}
                className="underline-offset-2 transition-colors hover:text-[#0b1220] hover:underline"
              >
                Robots.txt
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
