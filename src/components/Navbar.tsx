import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';

interface NavbarProps {
  activeChapterIndex: number;
  onNavigateTarget: (selector: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeChapterIndex, onNavigateTarget }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const chapterLabel =
    activeChapterIndex === 0
      ? 'CH. 00'
      : `CH. ${String(activeChapterIndex).padStart(2, '0')}`;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, selector: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigateTarget(selector);
  };

  return (
    <>
      {/* Strictly NON-STICKY header: natural document flow, scrolls away with the hero */}
      <header
        data-testid="site-navbar"
        className="relative z-30 w-full border-b border-white/12 bg-[#0c0a08]/75 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-6 py-5 md:px-10 lg:px-14">
          {/* Left: Minimal typographic wordmark */}
          <a
            href="#top"
            onClick={(e) => handleLinkClick(e, '#top')}
            className="font-display text-2xl font-black tracking-[0.06em] text-[#f5f2ed] whitespace-nowrap shrink-0 transition-colors hover:text-[#e69138]"
            data-cursor="expand"
          >
            REALMS®
          </a>

          {/* Center: Clean uppercase navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-10 md:flex"
          >
            <a
              href="#chapter-01"
              onClick={(e) => handleLinkClick(e, '#chapter-01')}
              className="nav-link-underline font-mono text-[11px] tracking-[0.24em] text-white/75 transition-colors hover:text-white whitespace-nowrap shrink-0"
              data-cursor="expand"
            >
              EXPLORE
            </a>
            <a
              href="#experiments"
              onClick={(e) => handleLinkClick(e, '#experiments')}
              className="nav-link-underline font-mono text-[11px] tracking-[0.24em] text-white/75 transition-colors hover:text-white whitespace-nowrap shrink-0"
              data-cursor="expand"
            >
              EXPERIMENTS
            </a>
            <a
              href="#about"
              onClick={(e) => handleLinkClick(e, '#about')}
              className="nav-link-underline font-mono text-[11px] tracking-[0.24em] text-white/75 transition-colors hover:text-white whitespace-nowrap shrink-0"
              data-cursor="expand"
            >
              ABOUT
            </a>
          </nav>

          {/* Right: Current chapter indicator + accessible directory menu trigger */}
          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden font-mono text-[11px] tracking-[0.22em] text-white/55 tabular-nums sm:inline whitespace-nowrap">
              {chapterLabel} / 20
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open dimensions index menu"
              aria-expanded={menuOpen}
              className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-white/[0.03] text-white/85 transition-colors hover:border-[#e69138] hover:text-white"
              data-cursor="expand"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Subtle hacker-grid bottom border corner detailing */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto flex max-w-[1440px] items-center justify-between px-6 md:px-10 lg:px-14"
        >
          <span className="h-1.5 w-px bg-[#e69138]/60" />
          <span className="h-1 w-px bg-white/25" />
          <span className="h-1.5 w-px bg-[#19c4b0]/60" />
        </div>
      </header>

      {/* Fullscreen Chapter Directory Overlay */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dimensions Index"
          className="fixed inset-0 z-50 overflow-y-auto bg-[#0c0a08]/96 backdrop-blur-xl"
        >
          <div className="mx-auto max-w-[1320px] px-6 py-8 md:px-12">
            <div className="flex items-center justify-between border-b border-white/12 pb-6">
              <div>
                <span className="font-display text-2xl font-black tracking-[0.06em] text-[#f5f2ed]">
                  REALMS®
                </span>
                <p className="mt-1 font-mono text-[11px] tracking-[0.22em] text-white/50">
                  DIMENSIONS DIRECTORY · 00M TO -2000M
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close dimensions index menu"
                className="inline-flex h-11 w-11 items-center justify-center border border-white/20 text-white transition-colors hover:border-[#e69138] hover:text-[#e69138]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Section Links */}
            <div className="mt-6 flex flex-wrap gap-6 border-b border-white/10 pb-6 font-mono text-xs tracking-[0.2em]">
              <a
                href="#chapter-01"
                onClick={(e) => handleLinkClick(e, '#chapter-01')}
                className="text-white/80 hover:text-[#e69138]"
              >
                01. EXPLORE DIMENSIONS
              </a>
              <a
                href="#experiments"
                onClick={(e) => handleLinkClick(e, '#experiments')}
                className="text-white/80 hover:text-[#19c4b0]"
              >
                02. THE EXPERIMENTAL LAB
              </a>
              <a
                href="#about"
                onClick={(e) => handleLinkClick(e, '#about')}
                className="text-white/80 hover:text-white"
              >
                03. ABOUT THE LAB
              </a>
            </div>

            {/* All 20 Chapters Grid */}
            <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
              {CHAPTERS.map((ch) => (
                <a
                  key={ch.id}
                  href={`#chapter-${ch.number}`}
                  onClick={(e) => handleLinkClick(e, `#chapter-${ch.number}`)}
                  className="group flex items-baseline justify-between border-b border-white/8 py-3 transition-colors hover:border-[#e69138]/60"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#e69138] tabular-nums">
                      {ch.number}
                    </span>
                    <span className="font-display text-2xl font-bold uppercase tracking-[0.02em] text-white/85 group-hover:text-white">
                      {ch.title}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-white/40 tabular-nums">
                    {ch.depthLabel}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
