import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../../data/chapters';
import {
  ALL_RESEARCH_LAB_LIST,
  classifyGrayScottRegime,
  classifyNoaaStormScale,
  computeLabInstruments,
  computeRelativisticMetrics,
  gcd,
  getResearchLabSpec,
  type LabTelemetrySnapshot,
} from './researchLabSpecs';
import { createDefaultInkSettings } from './inkPhysics';
import { createDefaultMatrixSettings } from './matrixEngine';
import { createDefaultChromeSettings } from './chromeOrbPhysics';
import { createDefaultWireframeSettings } from './wireframeProcessor';
import { createDefaultStainedGlassSettings } from './stainedGlassEngine';
import { createDefaultBoidsSettings } from './boidsLab';
import { createDefaultAuroraSettings } from './auroraLab';
import { createDefaultLowPolySettings } from './lowPolyLab';
import { createDefaultOrigamiSettings } from './origamiLab';
import { createDefaultVoronoiSettings } from './voronoiLab';
import { createDefaultKaleidoSettings } from './kaleidoscopeLab';
import { createDefaultSpiroSettings } from './spirographLab';
import { createDefaultFireworksSettings } from './fireworksLab';
import { createDefaultSmokeSettings } from './smokeLab';
import { createDefaultIsometricCitySettings } from './isometricCityLab';
import { createDefaultRdSettings } from './reactionDiffusionLab';
import { createDefaultWaterRipplesSettings } from './waterRipplesLab';
import { createDefaultSlimeSettings } from './slimeMoldLab';
import { createDefaultStarfieldSettings } from './starfieldWarpLab';
import { createDefaultInfiniteTunnelSettings } from './infiniteTunnelLab';

function createDefaultSnapshot(): LabTelemetrySnapshot {
  return {
    ink: createDefaultInkSettings(),
    matrix: createDefaultMatrixSettings(),
    chrome: createDefaultChromeSettings(),
    wireframe: createDefaultWireframeSettings(),
    glass: createDefaultStainedGlassSettings(),
    boids: createDefaultBoidsSettings(),
    aurora: createDefaultAuroraSettings(),
    lowPoly: createDefaultLowPolySettings(),
    origami: createDefaultOrigamiSettings(),
    voronoi: createDefaultVoronoiSettings(),
    kaleido: createDefaultKaleidoSettings(),
    spiro: createDefaultSpiroSettings(),
    fireworks: createDefaultFireworksSettings(),
    smoke: createDefaultSmokeSettings(),
    city: createDefaultIsometricCitySettings(),
    rd: createDefaultRdSettings(),
    water: createDefaultWaterRipplesSettings(),
    slime: createDefaultSlimeSettings(),
    starfield: createDefaultStarfieldSettings(),
    tunnel: createDefaultInfiniteTunnelSettings(),
  };
}

test('all 20 simulations have complete deep research specs and 3 guided experiments each (60 total)', () => {
  assert.equal(ALL_RESEARCH_LAB_LIST.length, 20);
  let totalExperiments = 0;

  for (const chapter of CHAPTERS) {
    const spec = getResearchLabSpec(chapter.id);
    assert.equal(spec.id, chapter.id);
    assert.ok(spec.institution.length > 5, `${chapter.id} missing institution`);
    assert.ok(spec.plainEnglishIntuition.length > 30, `${chapter.id} missing intuition`);
    assert.ok(spec.tooltipDescription.length > 25, `${chapter.id} missing tooltip`);
    assert.ok(spec.shortFormula.length > 3, `${chapter.id} missing formula`);
    assert.ok(spec.keyParameters.length >= 3, `${chapter.id} needs at least 3 keyParameters`);
    assert.equal(spec.guidedExperiments.length, 3, `${chapter.id} must have 3 guided experiments`);
    for (const exp of spec.guidedExperiments) {
      assert.ok(exp.title.length > 3);
      assert.ok(exp.observation.length > 20);
      totalExperiments += 1;
    }
  }

  assert.equal(totalExperiments, 60);
});

test('computeLabInstruments returns 4 valid quantitative readouts for every one of the 20 labs', () => {
  const snapshot = createDefaultSnapshot();
  for (const chapter of CHAPTERS) {
    const readings = computeLabInstruments(chapter.id, snapshot);
    assert.equal(readings.length, 4, `${chapter.id} must produce 4 instrument readings`);
    for (const r of readings) {
      assert.ok(r.label.trim().length > 0);
      assert.ok(r.value.trim().length > 0);
      assert.ok(!r.value.includes('NaN'), `${chapter.id} reading ${r.label} produced NaN`);
      assert.ok(!r.value.includes('Infinity'), `${chapter.id} reading ${r.label} produced Infinity`);
      assert.ok(r.interpretation.trim().length > 0);
    }
  }
});

test('NOAA SWPC G-scale, NASA relativistic Lorentz math, Spirograph GCD, and Gray-Scott regimes are scientifically accurate', () => {
  assert.equal(classifyNoaaStormScale(2).scale, 'G0 Quiet');
  assert.equal(classifyNoaaStormScale(5).scale, 'G1 Minor');
  assert.equal(classifyNoaaStormScale(7).scale, 'G3 Strong');
  assert.equal(classifyNoaaStormScale(9).scale, 'G5 Extreme');

  const slow = computeRelativisticMetrics(0.5);
  const fast = computeRelativisticMetrics(8.5);
  assert.ok(slow.gamma > 1 && slow.gamma < 1.1);
  assert.ok(fast.beta > 0.9 && fast.gamma > 2.3);
  assert.ok(fast.dopplerFactor > slow.dopplerFactor);

  assert.equal(gcd(96, 36), 12);
  const snapshot = createDefaultSnapshot();
  snapshot.spiro.ringTeeth = 96;
  snapshot.spiro.gearTeeth = 36;
  const spiroReadings = computeLabInstruments('spirograph', snapshot);
  assert.equal(spiroReadings[0].value, '8');
  assert.equal(spiroReadings[1].value, '3');

  assert.equal(classifyGrayScottRegime(0.0367, 0.0649), 'Cell Mitosis');
  assert.equal(classifyGrayScottRegime(0.0545, 0.062), 'Coral Labyrinth');
});
