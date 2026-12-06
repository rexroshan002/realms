import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Hand,
  Play,
  Search,
  Video,
  X,
} from 'lucide-react';
import { CHAPTERS, type ChapterData, type ChapterStyleId } from '../data/chapters';
import {
  VIDEO_DURATION_SEC,
  formatTimecode,
  getCardBehaviorGuide,
} from '../lab/modules/cardBehaviorGuides';
import {
  CardBehaviorModal,
  type BehaviorModalTab,
} from './CardBehaviorModal';
import { GenerativeArtPlate } from './GenerativeArtPlate';
import {
  InteractiveBehaviorCanvas,
  type BehaviorCanvasMode,
} from './InteractiveBehaviorCanvas';

type DisciplineFilter = 'all' | 'fluid' | 'optics' | 'spatial' | 'bio';

const DISCIPLINE_MAP: Record<ChapterStyleId, Exclude<DisciplineFilter, 'all'>> = {
  ink: 'fluid',
  'matrix-rain': 'optics',
  chrome: 'spatial',
  wireframe: 'optics',
  'stained-glass': 'optics',
  boids: 'fluid',
  aurora: 'fluid',
  'low-poly': 'spatial',
  origami: 'spatial',
  voronoi: 'optics',
  kaleidoscope: 'optics',
  spirograph: 'optics',
  fireworks: 'fluid',
  smoke: 'fluid',
  'isometric-city': 'spatial',
  'reaction-diffusion': 'bio',
  'water-ripples': 'fluid',
  'slime-mold': 'bio',
  'starfield-warp': 'spatial',
  'infinite-tunnel': 'spatial',
};

const DISCIPLINE_LABELS: Record<Exclude<DisciplineFilter, 'all'>, string> = {
  fluid: 'Fluid & Physics',
  optics: 'Optics & Geometry',
  spatial: '3D & Spatial',
  bio: 'Biology & PDE',
};

const FILTER_TABS: readonly { id: DisciplineFilter; label: string }[] = [
  { id: 'all', label: 'All (20)' },
  { id: 'fluid', label: 'Fluid & Physics' },
  { id: 'optics', label: 'Optics & Geometry' },
  { id: 'spatial', label: '3D & Spatial' },
  { id: 'bio', label: 'Biology & PDE' },
];

interface DimensionsDirectoryProps {
  activeLabStyle: ChapterStyleId;
  onLaunchLab: (styleId: ChapterStyleId) => void;
}

const formatTitleCase = (raw: string) =>
  raw.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());

interface DimensionCardProps {
  chapter: ChapterData;
  isActive: boolean;
  liveMode: BehaviorCanvasMode | null;
  modalOpen: boolean;
  onActivateLive: (styleId: ChapterStyleId, mode: BehaviorCanvasMode, pinned: boolean) => void;
  onHoverLeave: (styleId: ChapterStyleId) => void;
  onOpenModal: (styleId: ChapterStyleId, tab: BehaviorModalTab) => void;
  onLaunchLab: (styleId: ChapterStyleId) => void;
}

const DimensionCard: React.FC<DimensionCardProps> = React.memo(
  ({
    chapter,
    isActive,
    liveMode,
    modalOpen,
    onActivateLive,
    onHoverLeave,
    onOpenModal,
    onLaunchLab,
  }) => {
    const [imgError, setImgError] = useState(false);
    const [reelTime, setReelTime] = useState(0);
    const [reelChapterIdx, setReelChapterIdx] = useState<0 | 1 | 2>(0);

    const discipline = DISCIPLINE_LABELS[DISCIPLINE_MAP[chapter.id]];
    const guide = getCardBehaviorGuide(chapter.id);
    const isLive = liveMode !== null && !modalOpen;
    const activeStage = guide.chapters[reelChapterIdx] ?? guide.chapters[0];
    const progressPct = Math.min(100, Math.max(0, (reelTime / VIDEO_DURATION_SEC) * 100));

    const handleTimeUpdate = useCallback((timeSec: number, idx: 0 | 1 | 2) => {
      setReelTime(timeSec);
      setReelChapterIdx(idx);
    }, []);

    return (
      <article
        id={`chapter-${chapter.number}`}
        data-chapter-index={chapter.index}
        data-testid={`dimension-card-${chapter.id}`}
        onMouseEnter={() => onActivateLive(chapter.id, 'demo', false)}
        onMouseLeave={() => onHoverLeave(chapter.id)}
        className={`cf-card-interactive group flex flex-col overflow-hidden rounded-xl border bg-white ${
          isActive
            ? 'border-[#f38020] ring-1 ring-[#f38020]/30'
            : 'border-slate-200'
        }`}
      >
        {/* Interactive 16:10 Stage — Live Demo Video OR Hands-On Interactive Canvas */}
        <div className="chapter-media-frame relative aspect-[16/10] w-full overflow-hidden bg-[#0d1117]">
          {isLive ? (
            <>
              <InteractiveBehaviorCanvas
                styleId={chapter.id}
                mode={liveMode}
                playing
                width={360}
                height={225}
                showCursorIndicator={liveMode === 'demo'}
                onTimeUpdate={handleTimeUpdate}
                onUserInteract={() => onActivateLive(chapter.id, 'interactive', true)}
              />

              {/* Compact On-Card Stage Overlay Controls */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1220]/90 via-[#0b1220]/45 to-transparent px-3 pb-2.5 pt-7">
                <div className="flex items-center justify-between gap-2 text-[11px] text-white">
                  <span className="truncate font-medium">
                    {liveMode === 'interactive'
                      ? 'Interactive — drag or click'
                      : activeStage.label}
                  </span>
                  {liveMode === 'demo' && (
                    <span className="shrink-0 font-mono text-[10px] text-slate-300 tabular-nums">
                      {formatTimecode(reelTime)} / {formatTimecode(VIDEO_DURATION_SEC)}
                    </span>
                  )}
                </div>

                {liveMode === 'demo' && (
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-[#f38020] transition-[width] duration-100"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Corner Mode Switcher */}
              <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-md bg-[#0b1220]/85 p-0.5 text-[11px]">
                <button
                  type="button"
                  data-testid={`card-try-live-${chapter.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onActivateLive(
                      chapter.id,
                      liveMode === 'interactive' ? 'demo' : 'interactive',
                      true,
                    );
                  }}
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 font-semibold whitespace-nowrap transition-colors ${
                    liveMode === 'interactive'
                      ? 'bg-[#f38020] text-white'
                      : 'text-slate-200 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <Hand className="h-3 w-3" />
                  <span>{liveMode === 'interactive' ? 'Live' : 'Try'}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Expand ${formatTitleCase(chapter.title)} behavior video`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenModal(chapter.id, 'video');
                  }}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 font-semibold text-slate-200 whitespace-nowrap transition-colors hover:bg-white/15 hover:text-white"
                >
                  <Video className="h-3 w-3" />
                  <span>Player</span>
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onActivateLive(chapter.id, 'interactive', true)}
              data-testid={`card-stage-activate-${chapter.id}`}
              aria-label={`Interact with ${formatTitleCase(chapter.title)} live preview`}
              className="relative block h-full w-full text-left focus-visible:outline-offset-[-2px]"
            >
              {chapter.imageSrc && !imgError ? (
                <img
                  src={chapter.imageSrc}
                  alt={chapter.imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="chapter-media-img h-full w-full object-cover"
                />
              ) : (
                <div className="chapter-media-img h-full w-full">
                  <GenerativeArtPlate styleId={chapter.id} title={chapter.imageAlt} />
                </div>
              )}

              {/* Subtle Hover / Rest Cue */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#0b1220]/80 via-[#0b1220]/25 to-transparent px-3 pb-2.5 pt-7 text-[11px] font-medium text-white">
                <span className="inline-flex items-center gap-1.5">
                  <Play className="h-3 w-3 fill-current text-[#f38020]" />
                  <span>Hover for demo · Tap to try</span>
                </span>
                <span className="font-mono text-[10px] text-slate-300 tabular-nums">0:09</span>
              </div>
            </button>
          )}
        </div>

        {/* Card Body — outer padding (20px) > inner vertical rhythm (12px) */}
        <div className="flex flex-1 flex-col p-5">
          {/* Clean unboxed metadata row */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-medium text-[#d45d07] tabular-nums">
              {chapter.number}
            </span>
            <span aria-hidden="true">·</span>
            <span>{discipline}</span>
            {isActive && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#0051c3]">Active in Lab</span>
              </>
            )}
          </div>

          <h3 className="mt-2 font-display text-lg font-bold leading-[1.25] tracking-[-0.02em] text-[#0b1220]">
            {formatTitleCase(chapter.title)}
          </h3>

          <p className="mt-2 flex-1 text-sm leading-[1.6] text-slate-600">
            {chapter.description}
          </p>

          <p className="mt-3 text-xs leading-[1.5] text-slate-500">
            <span className="font-semibold text-slate-700">{guide.quickGestures[0].action}:</span>{' '}
            {guide.quickGestures[0].effect}
          </p>

          {/* Clean Action Footer: Demo Video, User Guide, Open Lab */}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid={`card-watch-video-${chapter.id}`}
                onClick={() => onOpenModal(chapter.id, 'video')}
                className="cf-tap inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-[#f8fafc] px-2.5 text-[11px] font-semibold text-slate-700 whitespace-nowrap transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-[#0b1220]"
              >
                <Play className="h-3 w-3 text-[#d45d07]" />
                <span>Demo</span>
              </button>

              <button
                type="button"
                data-testid={`card-open-guide-${chapter.id}`}
                onClick={() => onOpenModal(chapter.id, 'guide')}
                className="cf-tap inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-[#f8fafc] px-2.5 text-[11px] font-semibold text-slate-700 whitespace-nowrap transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-[#0b1220]"
              >
                <BookOpen className="h-3 w-3 text-[#0051c3]" />
                <span>Guide</span>
              </button>
            </div>

            <button
              type="button"
              data-testid={`card-open-lab-${chapter.id}`}
              onClick={() => onLaunchLab(chapter.id)}
              className="cf-tap inline-flex h-8 shrink-0 items-center gap-1 text-xs font-semibold text-[#0051c3] transition-colors duration-150 group-hover:text-[#d45d07] whitespace-nowrap"
            >
              <span>Open Lab</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </article>
    );
  },
);

DimensionCard.displayName = 'DimensionCard';

export const DimensionsDirectory: React.FC<DimensionsDirectoryProps> = ({
  activeLabStyle,
  onLaunchLab,
}) => {
  const [filter, setFilter] = useState<DisciplineFilter>('all');
  const [search, setSearch] = useState('');

  // Only one card runs a live canvas loop at a time for crisp 60fps performance
  const [livePreview, setLivePreview] = useState<{
    id: ChapterStyleId;
    mode: BehaviorCanvasMode;
    pinned: boolean;
  } | null>(null);

  const [modalState, setModalState] = useState<{
    open: boolean;
    styleId: ChapterStyleId;
    tab: BehaviorModalTab;
  }>({
    open: false,
    styleId: activeLabStyle,
    tab: 'video',
  });

  const handleActivateLive = useCallback(
    (styleId: ChapterStyleId, mode: BehaviorCanvasMode, pinned: boolean) => {
      setLivePreview((prev) => {
        // Keep pinned interactive card active if just casually hovering another card?
        // Switching smoothly on hover gives instant interactivity across all 20 cards.
        if (prev && prev.id === styleId && prev.pinned && !pinned) {
          return prev;
        }
        return { id: styleId, mode, pinned };
      });
    },
    [],
  );

  const handleHoverLeave = useCallback((styleId: ChapterStyleId) => {
    setLivePreview((prev) => {
      if (!prev || prev.id !== styleId) return prev;
      if (prev.pinned) return prev;
      return null;
    });
  }, []);

  const handleOpenModal = useCallback((styleId: ChapterStyleId, tab: BehaviorModalTab) => {
    setModalState({ open: true, styleId, tab });
  }, []);

  const visibleChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHAPTERS.filter((ch) => {
      if (filter !== 'all' && DISCIPLINE_MAP[ch.id] !== filter) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.number.includes(q) ||
        ch.description.toLowerCase().includes(q) ||
        ch.whenToUse.toLowerCase().includes(q) ||
        ch.algorithm.toLowerCase().includes(q)
      );
    });
  }, [filter, search]);

  return (
    <section
      id="dimensions"
      aria-labelledby="dimensions-heading"
      className="border-b border-slate-200 bg-[#f8fafc] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-8">
        {/* Section Header with comfortable 60-75ch line length + User Guide trigger */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-semibold text-[#d45d07]">
              Interactive Dimension Catalog
            </p>
            <h2
              id="dimensions-heading"
              className="mt-2 font-display text-[clamp(1.875rem,3vw,2.5rem)] font-extrabold leading-[1.14] tracking-[-0.028em] text-[#0b1220]"
            >
              Twenty live visual laboratories.
            </h2>
            <p className="mt-3 max-w-[64ch] text-base leading-[1.65] text-slate-600">
              Hover any card to watch its live 9-second behavior reel, tap directly on the canvas
              to test how it reacts, or open the step-by-step User Guide before launching the full
              lab.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm font-medium text-slate-500 tabular-nums whitespace-nowrap">
              Showing {visibleChapters.length} of {CHAPTERS.length} dimensions
            </span>
            <button
              type="button"
              data-testid="open-platform-user-guide"
              onClick={() => handleOpenModal(activeLabStyle, 'platform')}
              className="cf-btn-secondary cf-tap inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-semibold whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4 text-[#0051c3]" />
              <span>User Guide</span>
            </button>
          </div>
        </div>

        {/* Interactive Filter Bar + Instant Search */}
        <div className="mt-8 flex flex-col justify-between gap-4 border-y border-slate-200 py-4 md:flex-row md:items-center">
          <div
            role="tablist"
            aria-label="Filter dimensions by discipline"
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-200/70 p-1"
          >
            {FILTER_TABS.map((tab) => {
              const selected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`dir-filter-${tab.id}`}
                  onClick={() => setFilter(tab.id)}
                  className={`cf-tap rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                    selected
                      ? 'bg-white text-[#0b1220] shadow-xs'
                      : 'text-slate-600 hover:text-[#0b1220]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search labs or techniques..."
              aria-label="Search dimensions catalog"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-[#0b1220] placeholder:text-slate-400 transition-colors focus:border-[#0051c3]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 12-Column Responsive Card Grid (24px consistent gutters) */}
        {visibleChapters.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleChapters.map((chapter) => (
              <DimensionCard
                key={chapter.id}
                chapter={chapter}
                isActive={activeLabStyle === chapter.id}
                liveMode={livePreview?.id === chapter.id ? livePreview.mode : null}
                modalOpen={modalState.open}
                onActivateLive={handleActivateLive}
                onHoverLeave={handleHoverLeave}
                onOpenModal={handleOpenModal}
                onLaunchLab={onLaunchLab}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
            <p className="font-display text-base font-bold text-[#0b1220]">
              No matching dimensions found
            </p>
            <p className="mt-1.5 max-w-[48ch] text-sm text-slate-600">
              Try a different keyword or reset the discipline filter to view all 20 simulations.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearch('');
              }}
              className="cf-btn-secondary mt-5 rounded-lg px-4 py-2 text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Expanded Behavior Video Player & Interactive User Guide Modal */}
      <CardBehaviorModal
        isOpen={modalState.open}
        styleId={modalState.styleId}
        initialTab={modalState.tab}
        onClose={() => setModalState((prev) => ({ ...prev, open: false }))}
        onSelectStyle={(nextId) => setModalState((prev) => ({ ...prev, styleId: nextId }))}
        onLaunchLab={onLaunchLab}
      />
    </section>
  );
};
