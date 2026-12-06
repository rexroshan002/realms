import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Hand,
  Pause,
  Play,
  RotateCcw,
  Video,
  X,
} from 'lucide-react';
import { CHAPTERS, type ChapterStyleId } from '../data/chapters';
import {
  PLATFORM_USER_GUIDE,
  VIDEO_DURATION_SEC,
  formatTimecode,
  getCardBehaviorGuide,
} from '../lab/modules/cardBehaviorGuides';
import { getResearchLabSpec } from '../lab/modules/researchLabSpecs';
import {
  InteractiveBehaviorCanvas,
  type BehaviorCanvasMode,
  type InteractiveBehaviorCanvasHandle,
} from './InteractiveBehaviorCanvas';

export type BehaviorModalTab = 'video' | 'guide' | 'platform';

interface CardBehaviorModalProps {
  isOpen: boolean;
  styleId: ChapterStyleId;
  initialTab: BehaviorModalTab;
  onClose: () => void;
  onSelectStyle: (styleId: ChapterStyleId) => void;
  onLaunchLab: (styleId: ChapterStyleId) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5] as const;

const formatTitleCase = (raw: string) =>
  raw.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());

export const CardBehaviorModal: React.FC<CardBehaviorModalProps> = ({
  isOpen,
  styleId,
  initialTab,
  onClose,
  onSelectStyle,
  onLaunchLab,
}) => {
  const [activeTab, setActiveTab] = useState<BehaviorModalTab>(initialTab);
  const [canvasMode, setCanvasMode] = useState<BehaviorCanvasMode>('demo');
  const [playing, setPlaying] = useState(true);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState<0 | 1 | 2>(0);
  const [recording, setRecording] = useState(false);

  const canvasHandleRef = useRef<InteractiveBehaviorCanvasHandle | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setCanvasMode('demo');
      setPlaying(true);
      setCurrentTime(0);
      setActiveChapterIdx(0);
    }
  }, [isOpen, initialTab, styleId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
    };
  }, []);

  const handleTimeUpdate = useCallback((timeSec: number, chapterIdx: 0 | 1 | 2) => {
    setCurrentTime(timeSec);
    setActiveChapterIdx(chapterIdx);
  }, []);

  if (!isOpen) return null;

  const chapterIndex = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.id === styleId),
  );
  const chapter = CHAPTERS[chapterIndex] ?? CHAPTERS[0];
  const guide = getCardBehaviorGuide(chapter.id);
  const researchSpec = getResearchLabSpec(chapter.id);
  const currentVideoChapter = guide.chapters[activeChapterIdx] ?? guide.chapters[0];

  const prevChapter = CHAPTERS[(chapterIndex - 1 + CHAPTERS.length) % CHAPTERS.length];
  const nextChapter = CHAPTERS[(chapterIndex + 1) % CHAPTERS.length];

  const supportsRecording =
    typeof window !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    'captureStream' in HTMLCanvasElement.prototype;

  const handleScrub = (nextSec: number) => {
    setCanvasMode('demo');
    setCurrentTime(nextSec);
    canvasHandleRef.current?.seekTo(nextSec);
  };

  const handleReplay = () => {
    setCanvasMode('demo');
    setPlaying(true);
    setCurrentTime(0);
    setActiveChapterIdx(0);
    canvasHandleRef.current?.resetSimulation();
  };

  const handleRecordClip = () => {
    if (!supportsRecording || recording) return;
    const canvas = canvasHandleRef.current?.getCanvas();
    if (!canvas) return;
    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        setRecording(false);
        if (chunks.length === 0) return;
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `realms-${chapter.number}-${chapter.id}-behavior.webm`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      };
      recorderRef.current = recorder;
      setCanvasMode('demo');
      setPlaying(true);
      setRecording(true);
      recorder.start();
      window.setTimeout(() => {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }, 4500);
    } catch {
      setRecording(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="behavior-modal-title"
      data-testid="card-behavior-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#f8fafc] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-[#d45d07] tabular-nums">
                {chapter.number}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate font-medium text-slate-600">
                {researchSpec.shortInstitution}
              </span>
            </div>
            <h2
              id="behavior-modal-title"
              className="mt-0.5 truncate font-display text-lg font-extrabold tracking-[-0.02em] text-[#0b1220] sm:text-xl"
            >
              {activeTab === 'platform'
                ? 'REALMS Interactive User Guide'
                : `${formatTitleCase(chapter.title)} — Behavior & Guide`}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Prev / Next simulation quick jumper */}
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                onClick={() => onSelectStyle(prevChapter.id)}
                aria-label={`Previous simulation: ${formatTitleCase(prevChapter.title)}`}
                className="cf-tap inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-[#0b1220]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectStyle(nextChapter.id)}
                aria-label={`Next simulation: ${formatTitleCase(nextChapter.title)}`}
                className="cf-tap inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-[#0b1220]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close behavior player and user guide"
              data-testid="close-behavior-modal"
              className="cf-tap inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-[#0b1220]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs + Video Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-5 py-2.5 sm:px-6">
          <div
            role="tablist"
            aria-label="Behavior video and user guide sections"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'video'}
              data-testid="modal-tab-video"
              onClick={() => setActiveTab('video')}
              className={`cf-tap inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'video'
                  ? 'bg-[#0b1220] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b1220]'
              }`}
            >
              <Video className="h-3.5 w-3.5" />
              <span>Behavior Video</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'guide'}
              data-testid="modal-tab-guide"
              onClick={() => setActiveTab('guide')}
              className={`cf-tap inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'guide'
                  ? 'bg-[#0b1220] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b1220]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{formatTitleCase(chapter.title)} Guide</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'platform'}
              data-testid="modal-tab-platform"
              onClick={() => setActiveTab('platform')}
              className={`cf-tap inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'platform'
                  ? 'bg-[#0b1220] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b1220]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Platform User Guide</span>
            </button>
          </div>

          {activeTab === 'video' && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs">
              <button
                type="button"
                data-testid="modal-mode-demo"
                onClick={() => {
                  setCanvasMode('demo');
                  setPlaying(true);
                }}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 font-semibold whitespace-nowrap transition-colors ${
                  canvasMode === 'demo'
                    ? 'bg-white text-[#0b1220] shadow-xs'
                    : 'text-slate-600 hover:text-[#0b1220]'
                }`}
              >
                <Video className="h-3 w-3" />
                <span>Behavior Reel</span>
              </button>
              <button
                type="button"
                data-testid="modal-mode-interactive"
                onClick={() => {
                  setCanvasMode('interactive');
                  setPlaying(true);
                }}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 font-semibold whitespace-nowrap transition-colors ${
                  canvasMode === 'interactive'
                    ? 'bg-[#f38020] text-white'
                    : 'text-slate-600 hover:text-[#0b1220]'
                }`}
              >
                <Hand className="h-3 w-3" />
                <span>Try Live Here</span>
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {activeTab === 'video' && (
            <div className="space-y-3.5">
              {/* Video Viewport */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#0b1220]">
                <div className="relative h-[240px] w-full sm:h-[330px]">
                  <InteractiveBehaviorCanvas
                    ref={canvasHandleRef}
                    styleId={chapter.id}
                    mode={canvasMode}
                    playing={playing}
                    playbackRate={playbackRate}
                    width={720}
                    height={360}
                    showCursorIndicator={canvasMode === 'demo'}
                    onTimeUpdate={handleTimeUpdate}
                    onUserInteract={() => {
                      if (canvasMode === 'demo') {
                        setCanvasMode('interactive');
                        setPlaying(true);
                      }
                    }}
                  />
                </div>

                {/* Transport & Scrubber Bar */}
                <div className="border-t border-slate-800 bg-[#0f172a] px-4 py-3 text-white">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? 'Pause behavior video' : 'Play behavior video'}
                      data-testid="video-play-toggle"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                      {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={handleReplay}
                      aria-label="Replay behavior video from start"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>

                    <div className="flex flex-1 flex-col gap-1">
                      <input
                        type="range"
                        min={0}
                        max={VIDEO_DURATION_SEC}
                        step={0.1}
                        value={Number(currentTime.toFixed(1))}
                        aria-label="Behavior video timeline"
                        data-testid="video-scrubber"
                        onChange={(e) => handleScrub(Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer accent-[#f38020]"
                      />
                    </div>

                    <span className="font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                      {formatTimecode(currentTime)} / {formatTimecode(VIDEO_DURATION_SEC)}
                    </span>

                    <div className="hidden items-center gap-1 sm:flex">
                      {SPEED_OPTIONS.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setPlaybackRate(rate)}
                          className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                            playbackRate === rate
                              ? 'bg-[#f38020] text-white'
                              : 'bg-white/10 text-slate-300 hover:bg-white/20'
                          }`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>

                    {supportsRecording && (
                      <button
                        type="button"
                        onClick={handleRecordClip}
                        disabled={recording}
                        className="hidden h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-semibold text-slate-200 whitespace-nowrap transition-colors hover:bg-white/10 disabled:opacity-60 md:inline-flex"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{recording ? 'Recording 4s...' : 'Save Clip'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Active Behavior Caption & 3 Clickable Video Chapters */}
              <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-[#d45d07]">
                    {canvasMode === 'interactive'
                      ? 'Interactive Hands-On Mode Active'
                      : `Stage 0${currentVideoChapter.index + 1} · ${currentVideoChapter.label}`}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    {canvasMode === 'interactive'
                      ? 'Move, drag, or click directly on the stage'
                      : currentVideoChapter.gestureHint}
                  </p>
                </div>
                <p
                  data-testid="video-chapter-caption"
                  className="mt-1.5 text-sm leading-[1.6] text-slate-700"
                >
                  {canvasMode === 'interactive'
                    ? `You have live control of ${formatTitleCase(chapter.title)}. ${guide.quickGestures[0].action} to ${guide.quickGestures[0].effect.toLowerCase()}, or switch back to Behavior Reel to resume the guided tour.`
                    : currentVideoChapter.caption}
                </p>

                <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {guide.chapters.map((seg) => {
                    const isCurrent = canvasMode === 'demo' && activeChapterIdx === seg.index;
                    return (
                      <button
                        key={seg.index}
                        type="button"
                        data-testid={`video-chapter-btn-${seg.index}`}
                        onClick={() => handleScrub(seg.startSec + 0.05)}
                        className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                          isCurrent
                            ? 'border-[#f38020] bg-white shadow-xs'
                            : 'border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                          <span className={isCurrent ? 'font-bold text-[#d45d07]' : 'text-slate-500'}>
                            0{seg.index + 1} · {formatTimecode(seg.startSec)}–{formatTimecode(seg.endSec)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#0b1220]">{seg.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="space-y-6" data-testid="simulation-user-guide-panel">
              <div>
                <p className="text-sm font-semibold text-[#d45d07]">{guide.headline}</p>
                <p className="mt-1.5 max-w-[70ch] text-sm leading-[1.65] text-slate-600">
                  {chapter.description}
                </p>
              </div>

              {/* Mouse & Touch Gestures */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {guide.quickGestures.map((item) => (
                  <div
                    key={item.action}
                    className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4"
                  >
                    <p className="font-mono text-xs font-semibold text-[#0051c3]">{item.action}</p>
                    <p className="mt-1.5 text-sm leading-[1.55] text-slate-700">{item.effect}</p>
                  </div>
                ))}
              </div>

              {/* First 60 Seconds Walkthrough */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-display text-base font-bold text-[#0b1220]">
                  Your First 60 Seconds
                </h3>
                <ol className="mt-3.5 space-y-3">
                  {guide.first60Seconds.map((stepText, idx) => (
                    <li key={stepText} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0b1220] font-mono text-xs font-bold text-white tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-sm leading-[1.6] text-slate-700">{stepText}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Key Controls + Pro Tip */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Key Controls in Full Lab
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                    {guide.keyControls.map((ctrl) => (
                      <li key={ctrl} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#d45d07]" />
                        <span>{ctrl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Lab Pro Tip
                  </h4>
                  <p className="mt-2 text-sm leading-[1.6] text-slate-700">{guide.proTip}</p>
                  <p className="mt-3 font-mono text-xs text-slate-500">
                    Research Benchmark: {researchSpec.institution}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'platform' && (
            <div className="space-y-6" data-testid="platform-user-guide-panel">
              <p className="max-w-[68ch] text-sm leading-[1.65] text-slate-600">
                REALMS pairs 20 interactive physics, optics, geometry, and biology engines with
                live research instruments and hands-on experiments. Follow these four steps to get
                the most out of every lab.
              </p>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {PLATFORM_USER_GUIDE.map((section) => (
                  <div
                    key={section.id}
                    className="rounded-xl border border-slate-200 bg-[#f8fafc] p-5"
                  >
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#d45d07]">
                      <span>STEP {section.step}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#0b1220]">
                      {section.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-[1.55] text-slate-600">
                      {section.summary}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-xs leading-[1.55] text-slate-700">
                      {section.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0051c3]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Quick 20-Simulation Directory Jumper */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Jump to Any Simulation Behavior Video or Guide
                </p>
                <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {CHAPTERS.map((ch) => {
                    const selected = ch.id === chapter.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          onSelectStyle(ch.id);
                          setActiveTab('video');
                        }}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                          selected
                            ? 'border-[#f38020] bg-orange-50/70 text-[#0b1220]'
                            : 'border-slate-200 bg-[#f8fafc] text-slate-700 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-semibold text-[#d45d07] tabular-nums">
                          {ch.number}
                        </span>
                        <span className="truncate">{formatTitleCase(ch.title)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-[#f8fafc] px-5 py-3.5 sm:px-6">
          <div className="text-xs text-slate-500">
            Selected: <strong className="font-semibold text-[#0b1220]">{chapter.number} {formatTitleCase(chapter.title)}</strong>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cf-tap inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              Close
            </button>
            <button
              type="button"
              data-testid="modal-open-full-lab"
              onClick={() => {
                onClose();
                onLaunchLab(chapter.id);
              }}
              className="cf-btn-primary cf-tap inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold whitespace-nowrap"
            >
              <span>Open in Full Lab</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
