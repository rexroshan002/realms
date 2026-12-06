import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ChapterStyleId } from './data/chapters';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ExperimentalLab } from './components/ExperimentalLab';
import { DimensionsDirectory } from './components/DimensionsDirectory';
import { ExitFooter } from './components/ExitFooter';
import { SponsorModal } from './components/SponsorModal';
import { readInitialLabFromUrl, syncRuntimeSeo } from './seo/seoRuntime';
import { hasSponsorUrlTrigger } from './utils/upiSponsor';

const HEADER_OFFSET_PX = 72;

export default function App() {
  const initialDeepLinkRef = useRef<ChapterStyleId | null>(readInitialLabFromUrl());
  const userNavigatedLabRef = useRef(false);
  const [activeSection, setActiveSection] = useState<string>('top');
  const [labStyle, setLabStyle] = useState<ChapterStyleId>(
    () => initialDeepLinkRef.current ?? 'reaction-diffusion',
  );
  const [labFullscreen, setLabFullscreen] = useState(false);
  const [sponsorOpen, setSponsorOpen] = useState<boolean>(() => hasSponsorUrlTrigger());
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  // Sync dynamic canonical URL, og:url, social metadata, and active lab title
  useEffect(() => {
    syncRuntimeSeo(labStyle, userNavigatedLabRef.current);
  }, [labStyle]);

  // If user arrived via a deep-link (?lab=aurora), bring the Experimental Lab into focus
  useEffect(() => {
    if (!initialDeepLinkRef.current) return;
    const rafId = window.requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>('#experiments');
      if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET_PX);
      window.scrollTo({ top, behavior: 'auto' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Sync prefers-reduced-motion dynamically
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track active page section for sticky header underline feedback
  useEffect(() => {
    const ids = ['top', 'experiments', 'dimensions', 'principles', 'about'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.05, 0.2, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToTarget = useCallback(
    (selector: string) => {
      if (selector === '#top') {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET_PX);
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion],
  );

  const handleSelectStyle = useCallback((styleId: ChapterStyleId) => {
    userNavigatedLabRef.current = true;
    setLabStyle(styleId);
  }, []);

  const handleLaunchLab = useCallback(
    (styleId: ChapterStyleId) => {
      userNavigatedLabRef.current = true;
      setLabStyle(styleId);
      scrollToTarget('#experiments');
    },
    [scrollToTarget],
  );

  return (
    <div className="relative min-h-screen bg-white text-[#0b1220]">
      {/* Sticky Cloudflare-Style Header (hidden cleanly while Lab is in Fullscreen) */}
      {!labFullscreen && (
        <Navbar
          activeSection={activeSection}
          onNavigateTarget={scrollToTarget}
          onLaunchLab={handleLaunchLab}
          onOpenSponsor={() => setSponsorOpen(true)}
        />
      )}

      <main className={labFullscreen ? 'relative z-[80]' : 'relative'}>
        {/* Above-the-Fold 12-Column Hero */}
        <HeroSection
          onOpenLab={() => scrollToTarget('#experiments')}
          onBrowseDimensions={() => scrollToTarget('#dimensions')}
          onLaunchLab={handleLaunchLab}
          reducedMotion={reducedMotion}
        />

        {/* Interactive 20-Module Physics & 3D Studio Workbench */}
        <ExperimentalLab
          activeStyle={labStyle}
          onSelectStyle={handleSelectStyle}
          reducedMotion={reducedMotion}
          onFullscreenChange={setLabFullscreen}
        />

        {/* Filterable & Searchable 20-Dimension Directory */}
        <DimensionsDirectory
          activeLabStyle={labStyle}
          onLaunchLab={handleLaunchLab}
        />
      </main>

      {/* Platform Architecture, AEO FAQ, About & Quiet Footer */}
      {!labFullscreen && (
        <ExitFooter
          onReturnToSurface={() => scrollToTarget('#top')}
          onNavigateTarget={scrollToTarget}
          onOpenSponsor={() => setSponsorOpen(true)}
          reducedMotion={reducedMotion}
        />
      )}

      {/* UPI Sponsor Modal (7676644158) */}
      <SponsorModal isOpen={sponsorOpen} onClose={() => setSponsorOpen(false)} />
    </div>
  );
}
