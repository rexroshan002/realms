import { MARQUEE_TRANSITIONS } from '../data/chapters';

export const MIN_DEPTH_METERS = 0;
export const MAX_DEPTH_METERS = -2000;

/**
 * Clamp a normalized value to [0, 1].
 */
export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * Convert normalized page scroll progress (0..1) to cavern depth in meters (0..-2000).
 */
export function calculateDepthMeters(scrollProgress: number): number {
  const t = clampUnit(scrollProgress);
  const meters = Math.round(t * MAX_DEPTH_METERS);
  return meters === 0 ? 0 : meters;
}

/**
 * Format depth meters for technical HUD displays (e.g. "0M", "-450M", "-2000M").
 */
export function formatDepthMeters(meters: number): string {
  const safe = Number.isFinite(meters) ? Math.round(meters) : 0;
  if (safe === 0) return '0M';
  return `${safe}M`;
}

/**
 * Determine chapter zig-zag layout polarity.
 * Odd chapters (1, 3, 5...): visual LEFT, editorial RIGHT.
 * Even chapters (2, 4, 6...): editorial LEFT, visual RIGHT.
 */
export function getZigZagAlignment(chapterIndex: number): 'visual-left' | 'visual-right' {
  return chapterIndex % 2 === 1 ? 'visual-left' : 'visual-right';
}

/**
 * Return the horizontal scroll-reveal entrance offset (in px) and slight rotation (deg)
 * for a chapter based on odd/even alternation.
 */
export function getChapterEntranceVector(chapterIndex: number): { x: number; rotation: number } {
  const isOdd = chapterIndex % 2 === 1;
  return {
    x: isOdd ? -110 : 110,
    rotation: isOdd ? -1.4 : 1.4,
  };
}

/**
 * Check whether a marquee transition should appear immediately after the given chapter index.
 */
export function getMarqueeAfterChapter(
  chapterIndex: number,
): { primary: string; secondary: string } | null {
  return MARQUEE_TRANSITIONS[chapterIndex] ?? null;
}

/**
 * Compute active chapter index (0 = surface/hero, 1..20 = chapters) from scroll ratios.
 */
export function resolveActiveChapterIndex(
  sectionTops: readonly number[],
  viewportFocusY: number,
): number {
  let active = 0;
  for (let i = 0; i < sectionTops.length; i += 1) {
    if (sectionTops[i] <= viewportFocusY) {
      active = i + 1;
    } else {
      break;
    }
  }
  return active;
}
