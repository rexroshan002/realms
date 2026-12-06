import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Heart, Menu, Search, X } from 'lucide-react';
import { CHAPTERS, type ChapterStyleId } from '../data/chapters';
import { clampUnit } from '../utils/descent';

interface NavbarProps {
  activeSection: string;
  onNavigateTarget: (selector: string) => void;
  onLaunchLab: (styleId: ChapterStyleId) => void;
  onOpenSponsor: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigateTarget,
  onLaunchLab,
  onOpenSponsor,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Scroll-reactive elevation + zero-re-render progress bar update
  useEffect(() => {
    let rafPending = false;
    const syncScroll = () => {
      rafPending = false;
      const y = window.scrollY;
      setScrolled((prev) => {
        const next = y > 8;
        return prev === next ? prev : next;
      });
      if (progressBarRef.current) {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const progress = clampUnit(y / maxScroll);
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
    };
    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(syncScroll);
      }
    };
    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, selector: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigateTarget(selector);
  };

  const filteredChapters = query.trim()
    ? CHAPTERS.filter((ch) => {
        const q = query.toLowerCase();
        return (
          ch.title.toLowerCase().includes(q) ||
          ch.number.includes(q) ||
          ch.algorithm.toLowerCase().includes(q) ||
          ch.description.toLowerCase().includes(q)
        );
      })
    : CHAPTERS;

  return (
    <>
      {/* Sticky Header: stays anchored cleanly on scroll with subtle frosted elevation */}
      <header
        data-testid="site-navbar"
        data-scrolled={String(scrolled)}
        className={`sticky top-0 z-40 h-16 w-full border-b transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? 'border-slate-200/90 bg-white/94 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.12)] backdrop-blur-md'
            : 'border-slate-200/70 bg-white/90 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 px-6 md:px-8">
          {/* Zone 1: Clean single-line brand wordmark */}
          <a
            href="#top"
            onClick={(e) => handleLinkClick(e, '#top')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-[-0.03em] text-[#0b1220] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#d45d07]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 text-[#f38020]"
              fill="none"
            >
              <rect x="2" y="2" width="9" height="9" rx="2" fill="currentColor" />
              <rect x="13" y="2" width="9" height="9" rx="2" fill="currentColor" fillOpacity="0.35" />
              <rect x="2" y="13" width="9" height="9" rx="2" fill="currentColor" fillOpacity="0.35" />
              <rect x="13" y="13" width="9" height="9" rx="2" fill="#0b1220" />
            </svg>
            <span>REALMS</span>
          </a>

          {/* Zone 2: Four concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 md:flex"
          >
            <a
              href="#experiments"
              onClick={(e) => handleLinkClick(e, '#experiments')}
              data-active={String(activeSection === 'experiments')}
              className={`nav-link-underline text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                activeSection === 'experiments'
                  ? 'text-[#0b1220]'
                  : 'text-slate-600 hover:text-[#0b1220]'
              }`}
            >
              Interactive Lab
            </a>
            <a
              href="#dimensions"
              onClick={(e) => handleLinkClick(e, '#dimensions')}
              data-active={String(activeSection === 'dimensions')}
              className={`nav-link-underline text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                activeSection === 'dimensions'
                  ? 'text-[#0b1220]'
                  : 'text-slate-600 hover:text-[#0b1220]'
              }`}
            >
              Dimensions
            </a>
            <a
              href="#principles"
              onClick={(e) => handleLinkClick(e, '#principles')}
              data-active={String(activeSection === 'principles')}
              className={`nav-link-underline text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                activeSection === 'principles'
                  ? 'text-[#0b1220]'
                  : 'text-slate-600 hover:text-[#0b1220]'
              }`}
            >
              Architecture
            </a>
            <a
              href="#about"
              onClick={(e) => handleLinkClick(e, '#about')}
              data-active={String(activeSection === 'about')}
              className={`nav-link-underline text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                activeSection === 'about'
                  ? 'text-[#0b1220]'
                  : 'text-slate-600 hover:text-[#0b1220]'
              }`}
            >
              About
            </a>
          </nav>

          {/* Zone 3: Sponsor + Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-testid="navbar-sponsor-btn"
              onClick={onOpenSponsor}
              className="cf-btn-secondary cf-tap hidden items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 md:inline-flex"
            >
              <Heart className="h-3.5 w-3.5 text-[#d45d07]" />
              <span>Sponsor</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTarget('#experiments')}
              className="cf-btn-primary group hidden items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 md:inline-flex"
            >
              <span>Open Lab</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open dimensions directory menu"
              aria-expanded={menuOpen}
              className="cf-tap inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0b1220] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Hairline scroll-progress indicator anchored to sticky header bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
        >
          <div
            ref={progressBarRef}
            data-testid="scroll-progress-bar"
            className="h-full w-full origin-left bg-[#f38020] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      {/* Accessible Slide-Over Quick Directory Drawer (Mobile & Search Jump) */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dimensions Directory"
          className="fixed inset-0 z-50 overflow-y-auto bg-white/98 backdrop-blur-md"
        >
          <div className="mx-auto max-w-[960px] px-6 py-6 md:px-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <span className="font-display text-lg font-extrabold tracking-[-0.03em] text-[#0b1220]">
                REALMS Directory
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close dimensions directory menu"
                className="cf-tap inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Section links */}
            <div className="mt-5 flex flex-wrap gap-3 border-b border-slate-200 pb-5">
              {[
                { label: 'Interactive Lab', href: '#experiments' },
                { label: 'All 20 Dimensions', href: '#dimensions' },
                { label: 'Architecture', href: '#principles' },
                { label: 'About', href: '#about' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className="cf-btn-secondary rounded-lg px-3.5 py-2 text-sm font-medium"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSponsor();
                }}
                className="cf-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold"
              >
                <Heart className="h-3.5 w-3.5" />
                <span>Sponsor via UPI</span>
              </button>
            </div>

            {/* Instant Search */}
            <div className="relative mt-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter 20 labs by name or technique..."
                aria-label="Filter 20 labs"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-[#0b1220] placeholder:text-slate-400 focus:border-[#0051c3]"
              />
            </div>

            {/* Filtered Grid */}
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredChapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLaunchLab(ch.id);
                  }}
                  className="cf-tap group flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left hover:border-[#f38020] hover:bg-slate-50"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-medium text-[#d45d07] tabular-nums">
                        {ch.number}
                      </span>
                      <span className="font-display text-sm font-semibold text-[#0b1220]">
                        {ch.title
                          .toLowerCase()
                          .replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{ch.algorithm}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#d45d07]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
