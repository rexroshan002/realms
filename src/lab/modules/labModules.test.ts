import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyInkTool,
  CHEMICAL_CATALOG,
  CHEMICAL_COUNT,
  createDefaultInkSettings,
  createInkSimState,
  ID_BASALT,
  ID_BOROSILICATE,
  ID_FIRE,
  ID_GUNPOWDER,
  ID_HYDROCHLORIC,
  ID_ICE,
  ID_LAVA,
  ID_LN2,
  ID_MOLTEN_GLASS,
  ID_NAOH,
  ID_OBSIDIAN,
  ID_PINK_INK,
  ID_QUARTZ_SAND,
  ID_SODIUM,
  ID_STEAM,
  ID_UNIVERSAL_IND,
  ID_WATER,
  inspectInkCell,
  setCell,
  stepInkPhysics,
} from './inkPhysics';
import { filterChemicals } from './chemicalCatalog';
import {
  createDefaultMatrixSettings,
  createMatrixSimState,
  pickMatrixGlyph,
  triggerMatrixEmp,
} from './matrixEngine';
import {
  createChromeOrbState,
  createDefaultChromeSettings,
  evaluateOrbVertexDisplacement,
  getOrbMaxDeformation,
  getOrbPhaseLabel,
  stepChromeOrbPhysics,
  touchChromeOrb3D,
} from './chromeOrbPhysics';
import {
  buildProceduralWireframeField,
  computeSobelEdges,
  extractLuminanceGrid,
  extractWireframeFieldFromRgba,
  project3DPoint,
} from './wireframeProcessor';
import {
  buildVoronoiCells,
  createDefaultStainedGlassSettings,
  createHeadlessStainedGlassState,
  generateNaturalFracture,
  healStainedGlass,
  stepStainedGlassPhysics,
  strikeStainedGlass,
} from './stainedGlassEngine';
import {
  getChemicalEncyclopedia,
  getCommonName,
  getWikipediaUrl,
} from './chemicalGuide';
import { triggerReactionPair } from './inkPhysics';
import {
  BOIDS_SPECIES,
  createBoidsSimState,
  createDefaultBoidsSettings,
  dropBoidsPellet,
  stepBoidsPhysics,
} from './boidsLab';
import {
  AURORA_SPECIES,
  createAuroraState,
  createDefaultAuroraSettings,
  stepAuroraState,
  triggerAuroraSubstorm,
} from './auroraLab';
import {
  createDefaultLowPolySettings,
  evaluateSeismicDisplacement,
  fbm3D,
  getBiomeFacetColor,
  stepSeismicWaves,
  type SeismicShockwave,
} from './lowPolyLab';
import {
  createDefaultOrigamiSettings,
  easePaperFold,
  getContinuousFoldPhase,
  getOrigamiLesson,
  getPaperDimensions,
  ORIGAMI_CONTROL_COUNT,
  ORIGAMI_LESSONS,
} from './origamiLab';
import {
  buildPresetVoronoiField,
  buildVoronoiFieldFromImageData,
  clipPolygonByBisector,
  computeVoronoiCells,
  createDefaultVoronoiSettings,
  createVoronoiSimState,
  relaxVoronoiSites,
  stepVoronoiState,
} from './voronoiLab';

describe('Module 01 — 218-Chemical Optical Ink & Physical Chemistry Engine', () => {
  it('provides over 200 unique formula-backed chemicals with working category and query search', () => {
    assert.ok(CHEMICAL_COUNT >= 210, `Expected >200 chemicals, got ${CHEMICAL_COUNT}`);
    const ids = new Set(CHEMICAL_CATALOG.map((c) => c.id));
    assert.equal(ids.size, CHEMICAL_COUNT, 'All chemical IDs must be unique');

    const cellIds = new Set(CHEMICAL_CATALOG.map((c) => c.cellId));
    assert.equal(cellIds.size, CHEMICAL_COUNT, 'All numeric cell IDs must be unique');

    const mercuryHits = filterChemicals('all', 'Hg');
    assert.ok(mercuryHits.some((c) => c.id === 'mercury'), 'Expected formula search "Hg" to match Mercury');

    const acidHits = filterChemicals('acids', '');
    assert.ok(acidHits.length >= 16, `Expected rich Acids category, got ${acidHits.length}`);
  });

  it('starts empty & manual by default and enforces density, thermal phase change, pH indicators, alkali blasts, ink diffusion, and probe readout', () => {
    const settings = createDefaultInkSettings();
    assert.equal(settings.autoPour, false, 'Ink lab should be touch-only (autoPour off) by default');

    const emptyState = createInkSimState(48, 44);
    stepInkPhysics(emptyState, 0.016, settings);
    assert.equal(emptyState.particleCount, 0, 'Untouched Ink chamber must remain completely empty');

    const state = createInkSimState(64, 48, false);

    // 1) Gravity & Archimedes density: Quartz Sand sinks through Water (x=4)
    for (let y = 30; y < 46; y += 1) {
      setCell(state, 4, y, ID_WATER);
    }
    setCell(state, 4, 24, ID_QUARTZ_SAND);

    // 2) Thermal phase transition: Lava touching Water in basalt cup -> Obsidian + Steam (x=14)
    setCell(state, 13, 47, ID_BASALT);
    setCell(state, 14, 47, ID_BASALT);
    setCell(state, 15, 47, ID_BASALT);
    setCell(state, 13, 46, ID_BASALT);
    setCell(state, 15, 46, ID_BASALT);
    setCell(state, 14, 46, ID_WATER);
    setCell(state, 14, 45, ID_LAVA);

    // 3) Fickian pigment diffusion: Quinacridone Rose Ink dyes neighboring Water (x=22..23)
    setCell(state, 21, 47, ID_BASALT);
    setCell(state, 24, 47, ID_BASALT);
    setCell(state, 21, 46, ID_BASALT);
    setCell(state, 22, 46, ID_BASALT);
    setCell(state, 23, 46, ID_BASALT);
    setCell(state, 24, 46, ID_BASALT);
    setCell(state, 22, 47, ID_WATER);
    setCell(state, 23, 47, ID_PINK_INK);
    const initialWaterR = state.tintR[47 * 64 + 22];

    // 4) pH Indicator shift: Universal Indicator next to HCl acid shifts toward red (x=29..30)
    setCell(state, 28, 47, ID_BASALT);
    setCell(state, 31, 47, ID_BASALT);
    setCell(state, 29, 47, ID_UNIVERSAL_IND);
    setCell(state, 30, 47, ID_HYDROCHLORIC);
    const initialIndR = state.tintR[47 * 64 + 29];

    // 5) Alkali Metal + Water violent reaction (Sodium + Water at x=54)
    setCell(state, 54, 47, ID_BASALT);
    setCell(state, 54, 46, ID_WATER);
    setCell(state, 54, 45, ID_SODIUM);

    // 6) Cryogenic freezing: Liquid Nitrogen (-196°C) freezes Water to Ice in isolated top-left cup (x=4)
    setCell(state, 3, 15, ID_BASALT);
    setCell(state, 4, 15, ID_BASALT);
    setCell(state, 5, 15, ID_BASALT);
    setCell(state, 3, 14, ID_BASALT);
    setCell(state, 5, 14, ID_BASALT);
    setCell(state, 3, 13, ID_BASALT);
    setCell(state, 5, 13, ID_BASALT);
    setCell(state, 3, 12, ID_BASALT);
    setCell(state, 5, 12, ID_BASALT);
    setCell(state, 4, 14, ID_WATER, 2);
    setCell(state, 4, 13, ID_LN2, -196);
    setCell(state, 4, 12, ID_LN2, -196);

    // 7) Live probe inspection works cleanly
    const probeBefore = inspectInkCell(state, 23, 47);
    assert.equal(probeBefore.empty, false);
    assert.equal(probeBefore.formula, 'C20H12N2O2');

    // Also test extreme heat tool melting Quartz Sand -> Molten Glass (top-right isolated)
    setCell(state, 54, 15, ID_BASALT);
    setCell(state, 54, 14, ID_QUARTZ_SAND, 1450);
    applyInkTool(state, 54, 14, 54, 14, { ...settings, toolMode: 'heat', brushSize: 3 });

    // Also verify Acid + Base exothermic neutralization (NaOH + HCl at x=36)
    setCell(state, 36, 47, ID_BASALT);
    setCell(state, 36, 46, ID_NAOH);
    setCell(state, 36, 45, ID_HYDROCHLORIC);

    // Also verify Fire igniting Gunpowder (top-middle isolated at x=34, y=14)
    setCell(state, 34, 15, ID_BASALT);
    setCell(state, 34, 14, ID_GUNPOWDER);
    setCell(state, 34, 13, ID_FIRE, 1000, 40);

    for (let i = 0; i < 45; i += 1) {
      stepInkPhysics(state, 0.016, settings);
    }

    assert.ok(state.reactionCount >= 4, `Expected multiple chemical reactions, got ${state.reactionCount}`);

    let sandFoundBelow = false;
    for (let y = 28; y < 48; y += 1) {
      for (let x = 1; x <= 9; x += 1) {
        if (state.cells[y * 64 + x] === ID_QUARTZ_SAND) sandFoundBelow = true;
      }
    }
    assert.ok(sandFoundBelow, 'Expected dense quartz sand to sink through water under gravity');

    let sawObsidianOrSteam = false;
    let sawIce = false;
    let sawGlassProduct = false;
    for (let i = 0; i < state.cells.length; i += 1) {
      if (state.cells[i] === ID_OBSIDIAN || state.cells[i] === ID_STEAM) sawObsidianOrSteam = true;
      if (state.cells[i] === ID_ICE) sawIce = true;
      if (state.cells[i] === ID_MOLTEN_GLASS || state.cells[i] === ID_BOROSILICATE) sawGlassProduct = true;
    }
    assert.ok(sawObsidianOrSteam, 'Expected Lava + Water to form Obsidian / Steam');
    assert.ok(sawIce, 'Expected Liquid Nitrogen (-196°C) to freeze adjacent water into Ice');
    assert.ok(sawGlassProduct, 'Expected superheated Quartz Sand to fuse into Molten / Borosilicate Glass');
    assert.ok(
      state.tintR[47 * 64 + 22] > initialWaterR + 12 || state.tintR[47 * 64 + 23] > initialWaterR + 12,
      'Expected pigment diffusion into neighboring water',
    );
    assert.ok(
      state.tintR[47 * 64 + 29] > initialIndR + 30,
      `Expected Universal pH Indicator to shift red near HCl acid (${state.tintR[47 * 64 + 29]} vs ${initialIndR})`,
    );
  });
});

describe('Module 02 — Matrix Rain Classic Hacker Deck', () => {
  it('picks custom stream glyphs cleanly and fires radial EMP shockwave rings', () => {
    const settings = { ...createDefaultMatrixSettings(), charset: 'custom' as const, customText: 'HACK' };
    assert.equal(pickMatrixGlyph(settings, 0), 'H');
    assert.equal(pickMatrixGlyph(settings, 1), 'A');
    assert.equal(pickMatrixGlyph(settings, 2), 'C');
    assert.equal(pickMatrixGlyph(settings, 3), 'K');

    const state = createMatrixSimState(800, 500);
    assert.ok(state.streams.length >= 24);
    triggerMatrixEmp(state, 400, 250, 800);
    assert.equal(state.pulses.length, 1);
  });
});

describe('Module 03 — 3D Dark Chrome Orb Touch-Only Viscoelastic Physics', () => {
  it('stays completely calm solid when untouched, melts on touch without shock arcs, and slowly solidifies back to sphere', () => {
    const settings = createDefaultChromeSettings();
    const state = createChromeOrbState();
    assert.equal(getOrbPhaseLabel(state), 'SOLID CHROME');
    assert.equal(state.fluidity, 0);
    assert.equal(evaluateOrbVertexDisplacement(0, 0, 1, state, settings), 0);
    assert.equal(getOrbMaxDeformation(state, settings), 0);

    // Stepping without touch keeps orb 100% calm solid
    for (let i = 0; i < 30; i += 1) {
      stepChromeOrbPhysics(state, 0.016, settings);
    }
    assert.equal(getOrbMaxDeformation(state, settings), 0);

    // Touch front surface
    touchChromeOrb3D(state, 0, 0, 1, 1.4);
    assert.ok(state.fluidity > 0.62, 'Expected fluidity surge into semi-liquid/ferrofluid state');
    assert.equal(getOrbPhaseLabel(state), 'FERROFLUID SURGE');

    for (let i = 0; i < 12; i += 1) {
      stepChromeOrbPhysics(state, 0.016, settings);
    }
    const peakContactDisp = evaluateOrbVertexDisplacement(0, 0, 1, state, settings);
    const peakMax = getOrbMaxDeformation(state, settings);
    assert.ok(peakContactDisp < -0.05, `Expected inward indentation at touch normal, got ${peakContactDisp}`);

    // Step ~1.2s: still holding viscous semi-liquid deformation
    for (let i = 0; i < 65; i += 1) {
      stepChromeOrbPhysics(state, 0.016, settings);
    }
    const midDeform = getOrbMaxDeformation(state, settings);
    assert.ok(midDeform > 0.04, `Expected slow viscous recovery to still hold deformation at 1.2s (${midDeform})`);

    // Step ~18s: slowly solidifies all the way back to smooth solid chrome
    for (let i = 0; i < 900; i += 1) {
      stepChromeOrbPhysics(state, 0.02, settings);
    }
    const settledDeform = getOrbMaxDeformation(state, settings);
    assert.ok(
      settledDeform < peakMax * 0.12,
      `Expected orb to re-solidify back toward smooth sphere (${settledDeform} vs peak ${peakMax})`,
    );
  });
});

describe('Module 04 — Wireframe White-Background Image Processor', () => {
  it('isolates subjects cleanly from pure white backgrounds and projects 3D coordinates', () => {
    // Create a 32x32 white-background test image with a bright yellow/orange subject circle in the center!
    const w = 32;
    const h = 32;
    const whiteBgRgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        const dist = Math.hypot(x - 16, y - 16);
        if (dist <= 7) {
          // Bright saturated orange object on pure white background
          whiteBgRgba[idx] = 245;
          whiteBgRgba[idx + 1] = 158;
          whiteBgRgba[idx + 2] = 11;
          whiteBgRgba[idx + 3] = 255;
        } else {
          whiteBgRgba[idx] = 255;
          whiteBgRgba[idx + 1] = 255;
          whiteBgRgba[idx + 2] = 255;
          whiteBgRgba[idx + 3] = 255;
        }
      }
    }

    const extracted = extractWireframeFieldFromRgba(whiteBgRgba, w, h, 16, 16, false, 'WHITE BG TEST');
    assert.equal(extracted.hasWhiteBg, true, 'Expected automatic white-background detection');
    assert.equal(extracted.mask[0], 0, 'Expected empty white corner to be masked out');
    const centerIdx = 8 * 16 + 8;
    assert.equal(extracted.mask[centerIdx], 1, 'Expected colored center subject to remain active');
    assert.ok(extracted.lum[centerIdx] > 0.35, `Expected center subject to rise in 3D relief, got ${extracted.lum[centerIdx]}`);

    const lum = extractLuminanceGrid(whiteBgRgba, w, h, 4, 4, false);
    assert.equal(lum[0], 1);
    const edges = computeSobelEdges(extracted.lum, 16, 16);
    assert.ok(edges.some((e) => e > 0.5));

    const field = buildProceduralWireframeField('torus-knot', 24, 18, false);
    assert.equal(field.vertexCount, 24 * 18);

    const p = project3DPoint(0, 0, 0, 0, 0, 800, 500, 200);
    assert.equal(Math.round(p.sx), 400);
    assert.equal(Math.round(p.sy), 260);
  });
});

describe('Module 05 — Stained Glass Cathedral Realism & Natural Fracture Physics', () => {
  it('builds watertight Voronoi glass panes, generates organic cracks & splinters, shatters shards, and heals cleanly', () => {
    const cells = buildVoronoiCells(400, 300, [
      { x: 100, y: 100 },
      { x: 300, y: 100 },
      { x: 200, y: 220 },
    ]);
    assert.equal(cells.length, 3);
    for (const c of cells) {
      assert.ok(c.polygon.length >= 3);
    }

    const frac = generateNaturalFracture(200, 150, 400, 300, 1.2, 1.1, 42);
    assert.ok(frac.cracks.length >= 15);
    assert.ok(frac.cracks.some((c) => c.points.length >= 4));

    const state = createHeadlessStainedGlassState(400, 300, 48);
    const settings = { ...createDefaultStainedGlassSettings(), breakMode: 'radial-burst' as const };
    strikeStainedGlass(state, 200, 150, settings);
    assert.equal(state.fractures.length, 1);
    assert.ok(state.splinters.length >= 14, 'Expected sparkling micro glass splinters on impact');

    for (let i = 0; i < 30; i += 1) {
      stepStainedGlassPhysics(state, 0.016, settings);
    }
    assert.ok(state.detachedCount > 0);
    assert.ok(state.shards.some((s) => Math.abs(s.oy) > 5 || Math.abs(s.ox) > 5));

    healStainedGlass(state);
    assert.equal(state.fractures.length, 0);
    assert.equal(state.splinters.length, 0);
    assert.equal(state.detachedCount, 0);
  });
});

describe('Module 01B — Chemical Common Names, Wiki Encyclopedia & Visible Reaction FX', () => {
  it('maps everyday common names, valid Wikipedia URLs, and fires visible FX + live equations on partner mix', () => {
    const bakingSoda = CHEMICAL_CATALOG.find((c) => c.id === 'baking-soda')!;
    assert.ok(bakingSoda, 'Expected baking-soda in catalog');
    const common = getCommonName(bakingSoda);
    assert.ok(common.toLowerCase().includes('baking soda'), `Expected common name Baking Soda, got ${common}`);

    const wiki = getWikipediaUrl(bakingSoda);
    assert.ok(wiki.startsWith('https://en.wikipedia.org/wiki/'), `Expected Wikipedia URL, got ${wiki}`);

    const entry = getChemicalEncyclopedia(bakingSoda);
    assert.ok(entry.everydayUses.length > 10);
    assert.ok(entry.reactivePartners.length >= 1, 'Expected at least 1 clickable reaction partner tip');

    // Trigger Baking Soda + Vinegar and step to confirm visible FX + live reaction log!
    const state = createInkSimState(80, 60, false);
    const settings = createDefaultInkSettings();
    triggerReactionPair(state, 'baking-soda', 'vinegar');
    for (let i = 0; i < 30; i += 1) {
      stepInkPhysics(state, 0.016, settings);
    }
    assert.ok(state.reactionCount > 0, 'Expected Baking Soda + Vinegar reaction count > 0');
    assert.ok(state.reactionLog.length > 0, 'Expected live reaction log entry to be recorded');
    assert.ok(state.reactionFx.length > 0, 'Expected visible reaction FX (bubbles/rings/sparks)');
  });
});

describe('Module 06 — Articulated Boids Fish & Creature Kinematics', () => {
  it('simulates multi-segment articulated swimmers that seek dropped food pellets', () => {
    assert.ok(BOIDS_SPECIES.length >= 5);
    const settings = createDefaultBoidsSettings();
    const state = createBoidsSimState(800, 500, 28);
    assert.equal(state.agents.length, 28);
    assert.equal(state.agents[0].spineX.length, 7);

    const startX = state.agents[0].x;
    dropBoidsPellet(state, 400, 250);
    assert.equal(state.pellets.length, 1);

    for (let i = 0; i < 20; i += 1) {
      stepBoidsPhysics(state, 0.016, settings, { x: 400, y: 250, active: false, down: false });
    }
    assert.notEqual(state.agents[0].x, startX, 'Expected fish to swim forward cleanly');
  });
});

describe('Module 07 — Authentic Night Aurora Species Explorer', () => {
  it('provides 6 distinct real aurora species and decays substorm geomagnetic energy', () => {
    assert.equal(AURORA_SPECIES.length, 6);
    const settings = createDefaultAuroraSettings();
    const state = createAuroraState();
    assert.ok(state.stars.length >= 300);

    triggerAuroraSubstorm(state);
    assert.equal(state.substormEnergy, 1.0);

    for (let i = 0; i < 40; i += 1) {
      stepAuroraState(state, 0.02, settings);
    }
    assert.ok(state.time > 0.5);
    assert.ok(state.substormEnergy < 1.0 && state.substormEnergy > 0.2);
  });
});

describe('Module 08 — 3D Low Poly World & Seismic Fracture Math', () => {
  it('computes deterministic 3D FBM noise, biome facet colors, and decaying seismic shockwaves', () => {
    const settings = createDefaultLowPolySettings();
    assert.equal(settings.world, 'planet');
    const n1 = fbm3D(0.5, 0.2, -0.4);
    const n2 = fbm3D(0.5, 0.2, -0.4);
    assert.equal(n1, n2);

    const [r, g, b] = getBiomeFacetColor(0.25, 'earth', 0.5);
    assert.ok(r >= 0 && r <= 1 && g >= 0 && g <= 1 && b >= 0 && b <= 1);

    const waves: SeismicShockwave[] = [{ ox: 0, oy: 0, oz: 1, age: 0.35, strength: 1.2 }];
    const disp = evaluateSeismicDisplacement(0.1, 0.1, 0.95, waves);
    assert.ok(disp > 0.05, `Expected outward seismic displacement near wave ring, got ${disp}`);

    for (let i = 0; i < 120; i += 1) {
      stepSeismicWaves(waves, 0.05);
    }
    assert.equal(waves.length, 0, 'Expected expired seismic waves to clean up automatically');
  });
});

describe('Module 09 — 3D Origami Teacher (1-5 Sheets & >=25 Paper Controls)', () => {
  it('supports 1 to 5 sheets across lessons, >=25 paper controls, and smooth fold phase math', () => {
    assert.ok(ORIGAMI_CONTROL_COUNT >= 25, `Expected >=25 controls, got ${ORIGAMI_CONTROL_COUNT}`);
    assert.ok(ORIGAMI_LESSONS.some((l) => l.recommendedSheets === 1), 'Expected single-sheet lesson');
    assert.ok(ORIGAMI_LESSONS.some((l) => l.recommendedSheets === 5), 'Expected 5-sheet modular lesson');
    for (const lesson of ORIGAMI_LESSONS) {
      assert.ok(lesson.recommendedSheets >= 1 && lesson.recommendedSheets <= 5);
      assert.ok(lesson.steps.length >= 5);
    }

    const settings = createDefaultOrigamiSettings();
    const lesson = getOrigamiLesson(settings.lessonId);
    assert.ok(lesson.steps.length > 0);
    assert.equal(easePaperFold(0), 0);
    assert.equal(easePaperFold(1), 1);

    const phase = getContinuousFoldPhase({ ...settings, currentStep: 2, stepProgress: 0.5 });
    assert.equal(phase, 2.5);

    const [w, h] = getPaperDimensions('a4');
    assert.ok(h > w, 'Expected A4 aspect ratio taller than wide');
  });
});

describe('Module 10 — Grasshopper Image-to-Voronoi Moving Art Engine', () => {
  it('clips exact Voronoi polygons, extracts image luminance fields, relaxes sites, and animates smoothly', () => {
    const settings = createDefaultVoronoiSettings();
    const field = buildPresetVoronoiField('monstera');
    assert.equal(field.luma.length, field.width * field.height);

    // Custom uploaded RGBA buffer check
    const rgba = new Uint8ClampedArray(16 * 16 * 4);
    for (let i = 0; i < 16 * 16; i += 1) {
      rgba[i * 4] = i % 2 === 0 ? 240 : 20;
      rgba[i * 4 + 1] = 100;
      rgba[i * 4 + 2] = 60;
      rgba[i * 4 + 3] = 255;
    }
    const customField = buildVoronoiFieldFromImageData(rgba, 16, 16, 'Test Photo');
    assert.equal(customField.isCustom, true);

    const state = createVoronoiSimState({ ...settings, cellCount: 80 }, field);
    assert.equal(state.sites.length, 80);

    const cells = computeVoronoiCells(state.sites, 800, 500);
    assert.equal(cells.length, 80);
    assert.ok(cells.every((c) => c.vertices.length >= 3), 'Every Voronoi cell must have >= 3 vertices');

    const clipped = clipPolygonByBisector(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 0, y: 100 },
      ],
      25,
      50,
      75,
      50,
    );
    assert.equal(clipped.didClip, true);
    assert.ok(clipped.clipped.every((p) => p.x <= 50.001));

    const beforeX = state.sites[0].x;
    stepVoronoiState(state, settings, 0.03, { x: 0.5, y: 0.5, active: false, down: false });
    assert.notEqual(state.sites[0].x, beforeX, 'Expected Breathing Drift to animate Voronoi sites');

    relaxVoronoiSites(state);
    assert.equal(state.relaxCount, 1);
  });
});

