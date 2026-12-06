import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAPTERS } from '../../data/chapters';
import {
  CARD_BEHAVIOR_GUIDES,
  PLATFORM_USER_GUIDE,
  VIDEO_DURATION_SEC,
  clampVideoTime,
  evaluateDemoChoreography,
  formatTimecode,
  getCardBehaviorGuide,
} from './cardBehaviorGuides';

test('every one of the 20 simulations has a complete CardBehaviorGuide', () => {
  assert.equal(CHAPTERS.length, 20);
  for (const ch of CHAPTERS) {
    const guide = CARD_BEHAVIOR_GUIDES[ch.id];
    assert.ok(guide, `Missing CardBehaviorGuide for ${ch.id}`);
    assert.equal(guide.styleId, ch.id);
    assert.equal(guide.durationSec, VIDEO_DURATION_SEC);
    assert.equal(guide.chapters.length, 3);
    assert.equal(guide.quickGestures.length, 3);
    assert.equal(guide.first60Seconds.length, 3);
    assert.equal(guide.keyControls.length, 3);
    assert.ok(guide.proTip.length >= 16);

    // Chapters span 0 -> 9s continuously without gaps or overlaps
    assert.equal(guide.chapters[0].startSec, 0);
    assert.equal(guide.chapters[0].endSec, guide.chapters[1].startSec);
    assert.equal(guide.chapters[1].endSec, guide.chapters[2].startSec);
    assert.equal(guide.chapters[2].endSec, guide.durationSec);
  }
});

test('evaluateDemoChoreography returns bounded finite pointer coordinates and chapters across all styles', () => {
  const sampleTimes = [-2, 0, 1.5, 2.99, 3.0, 4.5, 5.99, 6.0, 7.5, 8.99, 9.0, 14.2, Number.NaN];
  const width = 480;
  const height = 300;

  for (const ch of CHAPTERS) {
    for (const t of sampleTimes) {
      const frame = evaluateDemoChoreography(ch.id, t, width, height);
      assert.ok(Number.isFinite(frame.pointer.x));
      assert.ok(Number.isFinite(frame.pointer.y));
      assert.ok(frame.pointer.x >= 0 && frame.pointer.x <= width);
      assert.ok(frame.pointer.y >= 0 && frame.pointer.y <= height);
      assert.ok(frame.pointer.pulse >= 0 && frame.pointer.pulse <= 1);
      assert.ok(frame.chapterIndex === 0 || frame.chapterIndex === 1 || frame.chapterIndex === 2);
      assert.ok(frame.progress >= 0 && frame.progress <= 1);
      assert.ok(frame.intensity > 0 && frame.speed > 0 && frame.density > 0);
    }
  }
});

test('chapter index advances accurately across 0-3s, 3-6s, and 6-9s', () => {
  const c0 = evaluateDemoChoreography('fireworks', 1.2, 320, 200);
  const c1 = evaluateDemoChoreography('fireworks', 4.1, 320, 200);
  const c2 = evaluateDemoChoreography('fireworks', 7.4, 320, 200);
  assert.equal(c0.chapterIndex, 0);
  assert.equal(c1.chapterIndex, 1);
  assert.equal(c2.chapterIndex, 2);
  assert.equal(c1.pointer.active, true);
  assert.equal(c2.pointer.active, true);
});

test('timecode formatting and platform user guide are well-formed', () => {
  assert.equal(formatTimecode(0), '0:00');
  assert.equal(formatTimecode(4.9), '0:04');
  assert.equal(formatTimecode(9), '0:09');
  assert.equal(formatTimecode(-5), '0:00');
  assert.equal(clampVideoTime(-1), 0);
  assert.equal(clampVideoTime(12), VIDEO_DURATION_SEC);
  assert.equal(PLATFORM_USER_GUIDE.length, 4);
  assert.equal(getCardBehaviorGuide('starfield-warp').styleId, 'starfield-warp');
});
