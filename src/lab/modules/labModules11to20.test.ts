import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addKaleidoStroke,
  createDefaultKaleidoSettings,
  createKaleidoState,
  foldDihedralAngle,
  stepKaleidoPhysics,
  tumbleKaleidoBarrel,
} from './kaleidoscopeLab.ts';
import {
  completeSpiroCurve,
  computeSpiroPeriod,
  createDefaultSpiroSettings,
  createSpiroState,
  evaluateSpiroPoint,
  gcd,
  stampSpiroLayer,
} from './spirographLab.ts';
import {
  createDefaultFireworksSettings,
  createFireworksState,
  detonateShell,
  launchFireworkShell,
  launchGrandFinale,
  stepFireworksPhysics,
} from './fireworksLab.ts';
import {
  createDefaultSmokeSettings,
  createSmokeState,
  injectSmokeImpulse,
  stepSmokePhysics,
  triggerSmokeVortexBurst,
} from './smokeLab.ts';
import {
  applyCityBuildTool,
  CITY_GRID_SIZE,
  computeCityMetrics,
  computeDaylightFactor,
  generateCityGrid,
} from './isometricCityLab.ts';
import {
  createDefaultRdSettings,
  createReactionDiffusionState,
  paintReactionDish,
  stepReactionDiffusion,
} from './reactionDiffusionLab.ts';
import {
  createDefaultWaterRipplesSettings,
  createWaterRipplesState,
  dropWaterRipple,
  stepWaterRipples,
} from './waterRipplesLab.ts';
import {
  applySlimeTool,
  createDefaultSlimeSettings,
  createSlimeMoldState,
  stepSlimeMold,
} from './slimeMoldLab.ts';
import {
  computeDopplerColor,
  createDefaultStarfieldSettings,
  createStarfieldState,
  stepStarfieldPhysics,
  triggerHyperjump,
} from './starfieldWarpLab.ts';
import {
  createDefaultInfiniteTunnelSettings,
  createInfiniteTunnelState,
  evaluateTunnelVertex,
  fireTunnelResonancePulse,
  stepInfiniteTunnel,
  TUNNEL_SHAPES,
} from './infiniteTunnelLab.ts';

test('Module 11 Kaleidoscope: dihedral angle folding, barrel tumble, and bounded gems', () => {
  const sector = (Math.PI * 2) / 12;
  for (let i = 0; i < 24; i += 1) {
    const folded = foldDihedralAngle((i * Math.PI) / 7, 12);
    assert.ok(
      folded.localAngle >= -1e-9 && folded.localAngle <= sector + 1e-9,
      `folded ${folded.localAngle} outside [0, ${sector}]`,
    );
  }

  const settings = createDefaultKaleidoSettings();
  const state = createKaleidoState(settings.preset);
  assert.ok(state.gems.length >= 20);
  tumbleKaleidoBarrel(state, 1.2);
  addKaleidoStroke(state, 0.2, 0.3, 0.6, 0.7, settings);
  assert.equal(state.strokes.length, 1);

  for (let i = 0; i < 15; i += 1) {
    stepKaleidoPhysics(state, 0.016, settings);
  }
  for (const g of state.gems) {
    assert.ok(Number.isFinite(g.x) && Number.isFinite(g.y));
    assert.ok(Math.hypot(g.x, g.y) <= 1.05);
  }
});

test('Module 12 Spirograph: GCD period closure, curve evaluation, and layer stamping', () => {
  assert.equal(gcd(105, 42), 21);
  const period = computeSpiroPeriod(105, 42);
  // 42 / gcd(105, 42) = 2 full revolutions => 4*PI
  assert.ok(Math.abs(period - Math.PI * 4) < 1e-6);

  const settings = createDefaultSpiroSettings();
  const p0 = evaluateSpiroPoint(
    0,
    settings.ringTeeth,
    settings.gearTeeth,
    settings.penOffset,
    settings.curveType,
  );
  const pEnd = evaluateSpiroPoint(
    computeSpiroPeriod(settings.ringTeeth, settings.gearTeeth),
    settings.ringTeeth,
    settings.gearTeeth,
    settings.penOffset,
    settings.curveType,
  );
  assert.ok(Math.hypot(p0.x - pEnd.x, p0.y - pEnd.y) < 1e-4, 'closed hypotrochoid returns to start');

  const state = createSpiroState(settings);
  completeSpiroCurve(state, settings);
  assert.ok(state.trails[0].length > 50);
  stampSpiroLayer(state, settings);
  assert.equal(state.bakedLayers.length, 1);
  assert.equal(state.trails[0].length, 0);
});

test('Module 13 Fireworks: ballistic shell launch, Crossette split & Saturn bursts', () => {
  const settings = { ...createDefaultFireworksSettings(), shellType: 'crossette' as const, autoShow: false };
  const state = createFireworksState();
  launchFireworkShell(state, 800, 500, 400, 160, settings);
  assert.equal(state.rockets.length, 1);

  detonateShell(state, state.rockets[0], settings);
  assert.ok(state.stars.length >= 12);
  assert.ok(state.stars.some((p) => p.splitChild), 'Crossette shells produce splitting stars');

  launchGrandFinale(state, 800, 500, settings);
  assert.ok(state.rockets.length >= 5);

  for (let i = 0; i < 10; i += 1) {
    stepFireworksPhysics(state, 800, 500, 0.02, settings);
  }
  assert.ok(state.stars.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)));
});

test('Module 14 Smoke: Eulerian Navier-Stokes wind tunnel & vorticity stability', () => {
  const settings = createDefaultSmokeSettings();
  const state = createSmokeState(64, 40);
  injectSmokeImpulse(state, 0.35, 0.5, 18, -6, 2.5);
  triggerSmokeVortexBurst(state);

  let stats = { peakVelocity: 0, totalDensity: 0 };
  for (let i = 0; i < 12; i += 1) {
    stats = stepSmokePhysics(state, 0.016, settings);
  }
  assert.ok(Number.isFinite(stats.peakVelocity) && stats.peakVelocity > 0);
  assert.ok(Number.isFinite(stats.totalDensity) && stats.totalDensity > 0);
  assert.ok(state.dens.every((d) => Number.isFinite(d) && d >= 0));
});

test('Module 15 Isometric City: deterministic grid, build tools & daylight cycle', () => {
  const grid = generateCityGrid(42);
  assert.equal(grid.length, CITY_GRID_SIZE * CITY_GRID_SIZE);
  const metrics = computeCityMetrics(grid);
  assert.ok(metrics.towers > 10 && metrics.population > 0);

  // Pick a non-road plot (0, 0) and apply tower upgrade -> park -> bulldoze
  const upgraded = applyCityBuildTool(grid, 0, 0, 'spire');
  const cell0 = upgraded.find((c) => c.gx === 0 && c.gz === 0)!;
  assert.equal(cell0.kind, 'spire');

  const parked = applyCityBuildTool(upgraded, 0, 0, 'park');
  assert.equal(parked.find((c) => c.gx === 0 && c.gz === 0)!.kind, 'park');

  const cleared = applyCityBuildTool(parked, 0, 0, 'bulldoze');
  assert.equal(cleared.find((c) => c.gx === 0 && c.gz === 0)!.kind, 'plaza');

  assert.ok(computeDaylightFactor(12) > 0.85, 'noon should be bright daylight');
  assert.ok(computeDaylightFactor(0) < 0.15, 'midnight should be dark');
});

test('Module 16 Reaction Diffusion: Gray-Scott PDE bounded concentration & painting', () => {
  const settings = createDefaultRdSettings();
  const state = createReactionDiffusionState(settings, 64, 48);
  paintReactionDish(state, 0.5, 0.5, settings);
  const res = stepReactionDiffusion(state, settings);
  assert.ok(Number.isFinite(res.meanV) && res.meanV > 0 && res.meanV < 1);
  for (let i = 0; i < state.v.length; i += 1) {
    assert.ok(state.u[i] >= 0 && state.u[i] <= 1);
    assert.ok(state.v[i] >= 0 && state.v[i] <= 1);
  }
});

test('Module 17 Water Ripples: 2D shallow-water wave propagation & double-slit mode', () => {
  const settings = { ...createDefaultWaterRipplesSettings(), mode: 'double-slit' as const };
  const state = createWaterRipplesState(settings, 96, 60);
  dropWaterRipple(state, 0.25, 0.5, 2.0, 4);
  let stats = { waveEnergy: 0 };
  for (let i = 0; i < 15; i += 1) {
    stats = stepWaterRipples(state, 0.016, settings);
  }
  assert.ok(Number.isFinite(stats.waveEnergy) && stats.waveEnergy > 0);
  assert.ok(state.curr.every((h) => Number.isFinite(h)));
});

test('Module 18 Slime Mold: Physarum chemotaxis trail & interactive bio nodes', () => {
  const settings = { ...createDefaultSlimeSettings(), agentCount: 600 };
  const state = createSlimeMoldState(settings, 96, 64);
  const initialNodes = state.nodes.length;
  applySlimeTool(state, 0.4, 0.4, 'food');
  applySlimeTool(state, 0.6, 0.6, 'repellent');
  assert.equal(state.nodes.length, initialNodes + 2);

  let stats = { activeNodes: 0, meanTrail: 0 };
  for (let i = 0; i < 8; i += 1) {
    stats = stepSlimeMold(state, settings);
  }
  assert.ok(stats.meanTrail > 0 && Number.isFinite(stats.meanTrail));
});

test('Module 19 Starfield Warp: Doppler blue-shift & hyperjump boost decay', () => {
  const redIdle = computeDopplerColor(18, 50, 0.5, 1.0);
  const redWarp = computeDopplerColor(18, 50, 9.0, 1.0);
  assert.ok(redWarp.hue > redIdle.hue, 'high warp shifts warm hues toward blue/cyan');

  const settings = createDefaultStarfieldSettings();
  const state = createStarfieldState(240);
  triggerHyperjump(state);
  assert.ok(state.jumpBoost > 2.0);
  const stats = stepStarfieldPhysics(state, 0.03, settings, { nx: 0.7, ny: 0.4, active: true });
  assert.ok(stats.effectiveWarp > settings.warpFactor);
  assert.ok(state.stars.every((s) => s.z > 0 && Number.isFinite(s.x)));
});

test('Module 20 Infinite Tunnel: all 5 geometric profiles & resonance pulse propagation', () => {
  for (const sh of TUNNEL_SHAPES) {
    const pt = evaluateTunnelVertex(sh.id, 1, sh.sides, 120, 0.2, 2.5);
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
    assert.ok(Math.hypot(pt.x, pt.y) > 40);
  }

  const settings = createDefaultInfiniteTunnelSettings();
  const state = createInfiniteTunnelState();
  fireTunnelResonancePulse(state);
  const stats = stepInfiniteTunnel(state, 0.02, settings, { nx: 0.6, ny: 0.4, active: true });
  assert.ok(stats.depthMeters >= 0);
  assert.ok(stats.activePulses >= 1);
});
