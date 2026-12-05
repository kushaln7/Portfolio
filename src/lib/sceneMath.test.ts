import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeStillWidth,
  computeWordmarkLetterSpacing,
  computeStageProgress,
  computeTargetFrame,
  stepPlayhead,
  computeFramingT,
  computeDrawRect,
  computePanelStates,
  computePartnerBarFraction,
  computeNextNovubarStop,
} from './sceneMath';

test('still width rounds to multiple of 64 within [1408, 2048]', () => {
  assert.equal(computeStillWidth(390, 2), 1408);
  assert.equal(computeStillWidth(390, 3), 1472);
  assert.equal(computeStillWidth(1440, 2), 2048);
  assert.equal(computeStillWidth(1280, 1), 1600);
});

test('wordmark letter spacing maps natural width to target width', () => {
  const lsNovu = computeWordmarkLetterSpacing(464, 1, 410, 4);
  assert.equal(lsNovu, 18);
  const lsLondon = computeWordmarkLetterSpacing(737, 1, 687, 6);
  assert.equal(lsLondon, 10);
});

test('stage progress and target frame reach 240 at 85% and hold', () => {
  assert.equal(computeStageProgress(0, 3600, 900), 0);
  assert.equal(computeStageProgress(-2700, 3600, 900), 1);
  assert.equal(computeTargetFrame(0), 0);
  assert.equal(Math.round(computeTargetFrame(0.425)), 120);
  assert.equal(computeTargetFrame(0.85), 240);
  assert.equal(computeTargetFrame(1), 240);
});

test('playhead eases toward target and snaps within 0.02', () => {
  const easedLenis = stepPlayhead(0, 100, 16.7, true);
  assert.ok(Math.abs(easedLenis - 60) < 0.001);
  const easedNative = stepPlayhead(0, 100, 16.7, false);
  assert.ok(Math.abs(easedNative - 25) < 0.001);
  assert.equal(stepPlayhead(99.985, 100, 16.7, true), 100);
});

test('framing interpolation transitions cleanly between Rect 0 and Rect 1', () => {
  assert.equal(computeFramingT(0), 0);
  assert.equal(computeFramingT(84), 0);
  assert.equal(computeFramingT(216), 1);
  assert.equal(computeFramingT(240), 1);

  const aspect = 16 / 9;
  const r0 = computeDrawRect(1920, 900, aspect, 0);
  assert.equal(r0.h, 1200);
  assert.equal(r0.y, 0);
  assert.ok(Math.abs(r0.w - 1200 * aspect) < 0.001);

  const r1 = computeDrawRect(1920, 900, aspect, 1);
  assert.equal(r1.h, 900);
  assert.equal(r1.w, 1600);
  assert.equal(r1.x, 160);
  assert.equal(r1.y, 0);
});

test('panel states follow exact timing windows in video mode and midpoint in reduced motion', () => {
  const start = computePanelStates(0.1, true);
  assert.equal(start.a1, 0);
  assert.equal(start.a2, 0);
  assert.equal(start.dashesOpacity, 0);

  const mid1 = computePanelStates(0.35, true);
  assert.equal(mid1.a1, 1);
  assert.equal(mid1.a2, 0);
  assert.equal(mid1.dashesOnRight, true);

  const gap = computePanelStates(0.55, true);
  assert.equal(gap.a1, 0);
  assert.equal(gap.a2, 0);
  assert.equal(gap.dashesOpacity, 0);
  assert.equal(gap.dash1, 1);
  assert.equal(gap.dash2, 0);

  const mid2 = computePanelStates(0.8, true);
  assert.equal(mid2.a1, 0);
  assert.equal(mid2.a2, 1);
  assert.equal(mid2.dashesOnRight, false);

  const reducedBefore = computePanelStates(0.49, false);
  assert.equal(reducedBefore.a1, 1);
  assert.equal(reducedBefore.a2, 0);
  const reducedAfter = computePanelStates(0.5, false);
  assert.equal(reducedAfter.a1, 0);
  assert.equal(reducedAfter.a2, 1);
});

test('partner bar width and NOVUBAR stop cycling', () => {
  assert.equal(computePartnerBarFraction(0, 2000, 1000), 0.5);
  assert.equal(computePartnerBarFraction(1000, 2000, 1000), 1);

  const stops = [0, 918, 2115, 3600];
  assert.equal(computeNextNovubarStop(0, stops), 1);
  assert.equal(computeNextNovubarStop(918, stops), 2);
  assert.equal(computeNextNovubarStop(2115, stops), 3);
  assert.equal(computeNextNovubarStop(3600, stops), 0);
});
