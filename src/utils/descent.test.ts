import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../data/chapters';
import {
  calculateDepthMeters,
  formatDepthMeters,
  getChapterEntranceVector,
  getMarqueeAfterChapter,
  getZigZagAlignment,
  resolveActiveChapterIndex,
} from './descent';
import {
  createDefaultLabParams,
  getNextStyleId,
  getPaletteById,
  LAB_BOUNDS,
  LAB_PALETTES,
  sanitizeLabParams,
} from '../lab/config';

test('CHAPTERS catalog has exactly 20 chapters in mandated order', () => {
  assert.equal(CHAPTERS.length, 20);
  const expectedTitles = [
    'INK',
    'MATRIX RAIN',
    'CHROME',
    'WIREFRAME',
    'STAINED GLASS',
    'BOIDS',
    'AURORA',
    'LOW POLY',
    'ORIGAMI',
    'VORONOI',
    'KALEIDOSCOPE',
    'SPIROGRAPH',
    'FIREWORKS',
    'SMOKE',
    'ISOMETRIC CITY',
    'REACTION DIFFUSION',
    'WATER RIPPLES',
    'SLIME MOLD',
    'STARFIELD WARP',
    'INFINITE TUNNEL',
  ];
  assert.deepEqual(
    CHAPTERS.map((c) => c.title),
    expectedTitles,
  );
  assert.equal(CHAPTERS[0].number, '01');
  assert.equal(CHAPTERS[19].number, '20');
  assert.equal(CHAPTERS[19].depthMeters, -2000);
});

test('depth calculation maps 0..1 scroll progress to 0M..-2000M with clamping', () => {
  assert.equal(calculateDepthMeters(0), 0);
  assert.equal(calculateDepthMeters(0.5), -1000);
  assert.equal(calculateDepthMeters(1), -2000);
  assert.equal(calculateDepthMeters(-0.4), 0);
  assert.equal(calculateDepthMeters(1.8), -2000);
  assert.equal(formatDepthMeters(0), '0M');
  assert.equal(formatDepthMeters(-1250), '-1250M');
});

test('zig-zag alignment and horizontal entrance vectors strictly alternate odd/even', () => {
  assert.equal(getZigZagAlignment(1), 'visual-left');
  assert.equal(getZigZagAlignment(2), 'visual-right');
  assert.equal(getZigZagAlignment(19), 'visual-left');
  assert.equal(getZigZagAlignment(20), 'visual-right');

  const oddEntrance = getChapterEntranceVector(1);
  const evenEntrance = getChapterEntranceVector(2);
  assert.ok(oddEntrance.x < 0);
  assert.ok(evenEntrance.x > 0);
  assert.equal(oddEntrance.x, -evenEntrance.x);
});

test('marquee transitions occur strictly after chapters 05, 10, and 15', () => {
  assert.equal(getMarqueeAfterChapter(5)?.primary, 'DESCENDING THROUGH GENERATIVE DIMENSIONS');
  assert.equal(getMarqueeAfterChapter(10)?.primary, 'FORM IS AN ALGORITHM');
  assert.equal(getMarqueeAfterChapter(15)?.primary, 'EXPLORE BEYOND THE VISIBLE');
  assert.equal(getMarqueeAfterChapter(1), null);
  assert.equal(getMarqueeAfterChapter(20), null);
});

test('resolveActiveChapterIndex tracks scroll focus position accurately', () => {
  const tops = [1000, 2000, 3000, 4000];
  assert.equal(resolveActiveChapterIndex(tops, 400), 0);
  assert.equal(resolveActiveChapterIndex(tops, 1000), 1);
  assert.equal(resolveActiveChapterIndex(tops, 2450), 2);
  assert.equal(resolveActiveChapterIndex(tops, 5000), 4);
});

test('lab config clamps parameters, resets cleanly, and cycles all 20 styles', () => {
  const defaults = createDefaultLabParams('voronoi');
  assert.equal(defaults.style, 'voronoi');
  assert.equal(defaults.paused, false);

  const clamped = sanitizeLabParams({
    ...defaults,
    intensity: 99,
    speed: -5,
    density: 0,
  });
  assert.equal(clamped.intensity, LAB_BOUNDS.intensity.max);
  assert.equal(clamped.speed, LAB_BOUNDS.speed.min);
  assert.equal(clamped.density, LAB_BOUNDS.density.min);

  assert.equal(getPaletteById('unknown-id').id, LAB_PALETTES[0].id);
  assert.equal(getNextStyleId('infinite-tunnel', 1), 'ink');
  assert.equal(getNextStyleId('ink', -1), 'infinite-tunnel');
});
