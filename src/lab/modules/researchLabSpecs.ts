import type { ChapterStyleId } from '../../data/chapters';
import { getChemicalById } from './chemicalCatalog';
import { getCommonName } from './chemicalGuide';
import {
  CHEMISTRY_SIM_REFERENCES,
  GENERAL_SIM_REFERENCES,
  formatChemicalFormula,
} from './chemistryReference';
import type { InkPresetId, InkSettings } from './inkPhysics';
import type { MatrixSettings } from './matrixEngine';
import type { ChromeOrbSettings } from './chromeOrbPhysics';
import type { WireframeSettings } from './wireframeProcessor';
import type { StainedGlassSettings } from './stainedGlassEngine';
import type { BoidsSettings } from './boidsLab';
import type { AuroraSettings } from './auroraLab';
import type { LowPolySettings } from './lowPolyLab';
import type { OrigamiSettings } from './origamiLab';
import { getOrigamiLesson } from './origamiLab';
import type { VoronoiSettings } from './voronoiLab';
import type { KaleidoSettings } from './kaleidoscopeLab';
import type { SpiroSettings } from './spirographLab';
import type { FireworksSettings } from './fireworksLab';
import type { SmokeSettings } from './smokeLab';
import type { IsometricCitySettings } from './isometricCityLab';
import type { ReactionDiffusionSettings } from './reactionDiffusionLab';
import type { WaterRipplesSettings } from './waterRipplesLab';
import type { SlimeMoldSettings } from './slimeMoldLab';
import type { StarfieldSettings } from './starfieldWarpLab';
import type { InfiniteTunnelSettings } from './infiniteTunnelLab';

export type InstrumentTone = 'nominal' | 'accent' | 'caution';

export interface LabInstrumentReading {
  label: string;
  value: string;
  unit?: string;
  interpretation: string;
  tone?: InstrumentTone;
}

export interface GuidedExperimentAction {
  inkPreset?: InkPresetId;
  inkReactionPair?: readonly [string, string];
  inkPatch?: Partial<InkSettings>;
  matrixPatch?: Partial<MatrixSettings>;
  matrixEmp?: boolean;
  chromePatch?: Partial<ChromeOrbSettings>;
  chromePoke?: boolean;
  wireframePatch?: Partial<WireframeSettings>;
  glassPatch?: Partial<StainedGlassSettings>;
  glassStrike?: boolean;
  glassHeal?: boolean;
  boidsPatch?: Partial<BoidsSettings>;
  auroraPatch?: Partial<AuroraSettings>;
  auroraSubstorm?: boolean;
  lowPolyPatch?: Partial<LowPolySettings>;
  origamiPatch?: Partial<OrigamiSettings>;
  voronoiPatch?: Partial<VoronoiSettings>;
  voronoiRelax?: boolean;
  kaleidoPatch?: Partial<KaleidoSettings>;
  kaleidoTumble?: boolean;
  spiroPatch?: Partial<SpiroSettings>;
  spiroComplete?: boolean;
  fireworksPatch?: Partial<FireworksSettings>;
  fireworksFinale?: boolean;
  smokePatch?: Partial<SmokeSettings>;
  smokeVortexBurst?: boolean;
  cityPatch?: Partial<IsometricCitySettings>;
  rdPatch?: Partial<ReactionDiffusionSettings>;
  rdReseed?: 'center-cluster' | 'scatter' | 'ring';
  waterPatch?: Partial<WaterRipplesSettings>;
  waterDrop?: boolean;
  slimePatch?: Partial<SlimeMoldSettings>;
  starfieldPatch?: Partial<StarfieldSettings>;
  starfieldHyperjump?: boolean;
  tunnelPatch?: Partial<InfiniteTunnelSettings>;
  tunnelPulse?: boolean;
}

export interface GuidedLabExperiment {
  id: string;
  title: string;
  tag: string;
  observation: string;
  action: GuidedExperimentAction;
}

export interface ResearchLabSpec {
  id: ChapterStyleId;
  number: string;
  shortLabel: string;
  fullName: string;
  institution: string;
  shortInstitution: string;
  methodology: string;
  shortFormula: string;
  formula: string;
  tooltipDescription: string;
  plainEnglishIntuition: string;
  keyParameters: readonly { name: string; explanation: string }[];
  guidedExperiments: readonly [GuidedLabExperiment, GuidedLabExperiment, GuidedLabExperiment];
  referenceSourceLabel: string;
  referenceSourceUrl: string;
}

export interface LabTelemetrySnapshot {
  ink: InkSettings;
  matrix: MatrixSettings;
  chrome: ChromeOrbSettings;
  wireframe: WireframeSettings;
  glass: StainedGlassSettings;
  boids: BoidsSettings;
  aurora: AuroraSettings;
  lowPoly: LowPolySettings;
  origami: OrigamiSettings;
  voronoi: VoronoiSettings;
  kaleido: KaleidoSettings;
  spiro: SpiroSettings;
  fireworks: FireworksSettings;
  smoke: SmokeSettings;
  city: IsometricCitySettings;
  rd: ReactionDiffusionSettings;
  water: WaterRipplesSettings;
  slime: SlimeMoldSettings;
  starfield: StarfieldSettings;
  tunnel: InfiniteTunnelSettings;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return Math.max(1, x);
}

export function classifyNoaaStormScale(kp: number): {
  scale: string;
  latitude: string;
  tone: InstrumentTone;
} {
  const rounded = Math.round(kp);
  if (rounded >= 9) return { scale: 'G5 Extreme', latitude: 'Visible to 35°N (Mid-Lat)', tone: 'caution' };
  if (rounded === 8) return { scale: 'G4 Severe', latitude: 'Visible to 42°N (N. US / EU)', tone: 'caution' };
  if (rounded === 7) return { scale: 'G3 Strong', latitude: 'Visible to 48°N (Seattle / UK)', tone: 'accent' };
  if (rounded === 6) return { scale: 'G2 Moderate', latitude: 'Visible to 54°N (Canada / Scot.)', tone: 'accent' };
  if (rounded === 5) return { scale: 'G1 Minor', latitude: 'Visible to 59°N (Oslo / Alaska)', tone: 'nominal' };
  if (rounded >= 3) return { scale: 'G0 Unsettled', latitude: '64°N Polar Oval (Iceland)', tone: 'nominal' };
  return { scale: 'G0 Quiet', latitude: '67°N Arctic Circle (Tromsø)', tone: 'nominal' };
}

export function classifyGrayScottRegime(feed: number, kill: number): string {
  if (feed < 0.025 && kill < 0.056) return 'Wave Solitons';
  if (feed >= 0.025 && feed <= 0.042 && kill >= 0.061) return 'Cell Mitosis';
  if (feed >= 0.048 && kill >= 0.060 && kill <= 0.064) return 'Coral Labyrinth';
  if (feed >= 0.032 && feed <= 0.044 && kill >= 0.058 && kill < 0.0615) return 'Fingerprint Stripes';
  if (feed <= 0.030 && kill >= 0.056) return 'Leopard Spots';
  if (kill < 0.054) return 'Turbulent Chaos';
  return 'Turing Morphogenesis';
}

export function computeRelativisticMetrics(warpFactor: number): {
  beta: number;
  gamma: number;
  dopplerFactor: number;
  regime: string;
} {
  // Smooth monotonic map from warpFactor (0.3..10) into sub-luminal relativistic beta (0.08c .. 0.965c)
  const clamped = Math.max(0.1, Math.min(12, warpFactor));
  const beta = Math.min(0.965, 1 - Math.exp(-0.34 * clamped));
  const gamma = 1 / Math.sqrt(Math.max(1e-6, 1 - beta * beta));
  const dopplerFactor = Math.sqrt((1 + beta) / (1 - beta));
  const regime =
    beta >= 0.85
      ? 'Ultra-Relativistic'
      : beta >= 0.5
        ? 'Relativistic Beaming'
        : beta >= 0.2
          ? 'Sub-Relativistic'
          : 'Newtonian Cruise';
  return { beta, gamma, dopplerFactor, regime };
}

export const RESEARCH_LAB_SPECS: Readonly<Record<ChapterStyleId, ResearchLabSpec>> = {
  ink: {
    id: 'ink',
    number: '01',
    shortLabel: 'Ink Chemistry',
    fullName: CHEMISTRY_SIM_REFERENCES.ink!.fullName,
    institution: 'ACS & NIST Aqueous Chemistry Lab',
    shortInstitution: 'NIST Aqueous',
    methodology: 'PhET Guided Titration · Optical Cuvette',
    shortFormula: CHEMISTRY_SIM_REFERENCES.ink!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES.ink!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES.ink!.tooltipDescription,
    plainEnglishIntuition:
      'Think of the canvas as a real backlit laboratory cuvette: heavy liquids sink beneath light oils, acids and bases neutralize on contact, and reactive metals release gas bubbles and heat.',
    keyParameters: CHEMISTRY_SIM_REFERENCES.ink!.keyParameters,
    guidedExperiments: [
      {
        id: 'ink-ph-rainbow',
        title: 'Universal pH Rainbow',
        tag: 'Acid–Base',
        observation:
          'Watch universal indicator shift cleanly from crimson acid (pH 1) through emerald neutral (pH 7) to deep violet alkali (pH 14).',
        action: { inkPreset: 'ph-rainbow' },
      },
      {
        id: 'ink-alkali-blast',
        title: 'Sodium + Water Ignition',
        tag: 'Exothermic',
        observation:
          'Observe alkali metal skittering across water as rapid H₂ gas bubbles and exothermic heat sparks erupt at the liquid boundary.',
        action: { inkPreset: 'alkali-blast' },
      },
      {
        id: 'ink-microgravity',
        title: 'ISS Microgravity Diffusion',
        tag: '0.00 G',
        observation:
          'With gravity set to zero like aboard the International Space Station, ink plumes expand purely via radial molecular diffusion instead of sinking.',
        action: { inkPreset: 'ink-in-water', inkPatch: { gravity: 0 } },
      },
    ],
    referenceSourceLabel: 'NIST Chemistry WebBook',
    referenceSourceUrl: 'https://webbook.nist.gov/chemistry/',
  },

  'matrix-rain': {
    id: 'matrix-rain',
    number: '02',
    shortLabel: 'Matrix Rain',
    fullName: GENERAL_SIM_REFERENCES['matrix-rain']!.fullName,
    institution: 'Bell Labs & MIT Information Theory Lab',
    shortInstitution: 'Bell Labs',
    methodology: 'Shannon Entropy & CRT Phosphor Decay',
    shortFormula: 'H = −Σ pᵢ log₂ pᵢ',
    formula: 'I(y, t) = I₀ · e^(−λΔy) · H = −Σ pᵢ log₂ pᵢ',
    tooltipDescription:
      'Models phosphor persistence decay, symbol information entropy, and cursor-driven signal demodulation across streaming glyph channels.',
    plainEnglishIntuition:
      'Each falling column acts like a real CRT oscilloscope trace: the bright leading character excites green phosphor that fades exponentially behind it while your cursor acts as a live signal decoder.',
    keyParameters: [
      {
        name: 'Symbol Alphabet',
        explanation: 'Changes channel entropy—Katakana carries ~6.2 bits per glyph vs. 1.0 bit for pure binary.',
      },
      {
        name: 'Decrypt Lens Radius',
        explanation: 'Sets the aperture size of your interactive signal demodulator around the pointer.',
      },
      {
        name: 'Stream Speed & Glitch',
        explanation: 'Controls symbol baud rate and simulated bit-error channel interference.',
      },
    ],
    guidedExperiments: [
      {
        id: 'matrix-binary-channel',
        title: 'Hex-Binary Telemetry',
        tag: '4.0 bit/sym',
        observation:
          'Switching to binary-hex lowers Shannon entropy to 4 bits per symbol—notice how hexadecimal patterns become immediately easier for the eye to lock onto.',
        action: { matrixPatch: { charset: 'binary-hex', speed: 0.9, glitchIntensity: 0.08 } },
      },
      {
        id: 'matrix-emp-burst',
        title: 'EMP Signal Jamming',
        tag: 'Pulse Wave',
        observation:
          'Watch the electromagnetic shockwave scramble glyph phase outward from the center before error-correction stabilizes the columns.',
        action: { matrixPatch: { glitchIntensity: 0.55, speed: 1.4 }, matrixEmp: true },
      },
      {
        id: 'matrix-wide-decoder',
        title: 'Wide-Aperture Decryptor',
        tag: 'Lens 200px',
        observation:
          'Sweep your pointer across the canvas to inspect clean decoded symbols inside an expanded 200 px signal lens.',
        action: { matrixPatch: { charset: 'cyber', decryptRadius: 200, density: 1.35 } },
      },
    ],
    referenceSourceLabel: 'Shannon Information Theory',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Information_theory',
  },

  chrome: {
    id: 'chrome',
    number: '03',
    shortLabel: 'Chrome Orb',
    fullName: CHEMISTRY_SIM_REFERENCES.chrome!.fullName,
    institution: 'NASA Glenn & MIT Ferrofluid Materials Lab',
    shortInstitution: 'NASA Glenn',
    methodology: 'Viscoelastic Surface-Tension Rheology',
    shortFormula: CHEMISTRY_SIM_REFERENCES.chrome!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES.chrome!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES.chrome!.tooltipDescription,
    plainEnglishIntuition:
      'Liquid-metal alloys like Galinstan have nearly 10× the surface tension of water—so touching the floating orb dents it like heavy mercury, then surface tension smoothly pulls it back into a perfect mirror sphere.',
    keyParameters: CHEMISTRY_SIM_REFERENCES.chrome!.keyParameters,
    guidedExperiments: [
      {
        id: 'chrome-slow-melt',
        title: 'Heavy Mercury Relaxation',
        tag: 'High Viscosity',
        observation:
          'Touch or drag across the orb: thick internal viscosity slows ripples into sculptural folds that linger between liquid and solid.',
        action: { chromePatch: { viscosity: 1.85, solidificationRate: 0.45 }, chromePoke: true },
      },
      {
        id: 'chrome-elastic-snap',
        title: 'High-Tension Mirror Snap',
        tag: '718 mN/m',
        observation:
          'Strong elastic recovery snaps displaced alloy rapidly back into a zero-distortion metallic sphere.',
        action: { chromePatch: { viscosity: 0.65, solidificationRate: 1.5 }, chromePoke: true },
      },
      {
        id: 'chrome-zero-g',
        title: 'Zero-G Acoustic Levitation',
        tag: 'Drift 0.0',
        observation:
          'Locks the orb motionless in an acoustic levitation node—like containerless alloy testing on NASA microgravity flights.',
        action: { chromePatch: { hoverFloat: 0, solidificationRate: 0.85, viscosity: 1.15 }, chromePoke: true },
      },
    ],
    referenceSourceLabel: 'NASA Fluid Physics & Colloids',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Ferrofluid',
  },

  wireframe: {
    id: 'wireframe',
    number: '04',
    shortLabel: 'Wireframe',
    fullName: GENERAL_SIM_REFERENCES.wireframe!.fullName,
    institution: 'NASA JPL Photogrammetry & Stanford 3D Lab',
    shortInstitution: 'NASA JPL',
    methodology: 'Sobel Edge Gradient & Elevation DEM',
    shortFormula: 'G = √(Gₓ² + Gᵧ²)',
    formula: GENERAL_SIM_REFERENCES.wireframe!.formula,
    tooltipDescription:
      'Extracts structural edges with Sobel convolution filters and maps image luminance into an interactive 3D digital elevation wireframe.',
    plainEnglishIntuition:
      'Just like NASA’s Mars Reconnaissance Orbiter converts grayscale radar scans into 3D terrain maps, brighter pixels lift higher on the Z-axis while Sobel filters trace crisp structural edges.',
    keyParameters: [
      {
        name: 'Mesh Resolution',
        explanation: 'Sets vertex sampling density across the white architectural studio plane.',
      },
      {
        name: '3D Elevation Relief',
        explanation: 'Scales how dramatically bright regions extrude upward into 3D topography.',
      },
      {
        name: 'Sobel Edge Threshold',
        explanation: 'Filters out soft shading so only sharp high-contrast contours remain.',
      },
    ],
    guidedExperiments: [
      {
        id: 'wire-alpine-dem',
        title: 'Mars-Style Topographic DEM',
        tag: 'Elevation Map',
        observation:
          'Watch brightness gradients extrude into crisp topographic ridge lines—drag to inspect the 3D terrain profile from any angle.',
        action: { wireframePatch: { specimenId: 'alpine-terrain', mode: 'contours', relief: 1.45, inkId: 'blueprint' } },
      },
      {
        id: 'wire-high-res-mesh',
        title: 'Dense Photogrammetry Mesh',
        tag: '60×60 Grid',
        observation:
          'Higher grid resolution captures fine curvature detail on the torus knot at the cost of tighter polygon spacing.',
        action: { wireframePatch: { specimenId: 'torus-knot', mode: 'triangulated', resolution: 58, relief: 1.1, inkId: 'obsidian' } },
      },
      {
        id: 'wire-inverted-relief',
        title: 'Inverted Cavity Scan',
        tag: 'Invert Z',
        observation:
          'Inverting elevation flips shadows into peaks—useful for inspecting recessed cavities and etched engravings.',
        action: { wireframePatch: { mode: 'heightfield', invertRelief: true, relief: 1.3 } },
      },
    ],
    referenceSourceLabel: 'Digital Elevation Modeling',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Digital_elevation_model',
  },

  'stained-glass': {
    id: 'stained-glass',
    number: '05',
    shortLabel: 'Stained Glass',
    fullName: CHEMISTRY_SIM_REFERENCES['stained-glass']!.fullName,
    institution: 'Corning Glass Research & Fracture Lab',
    shortInstitution: 'Corning Lab',
    methodology: 'Griffith Brittle Fracture & Oxide Optics',
    shortFormula: CHEMISTRY_SIM_REFERENCES['stained-glass']!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES['stained-glass']!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES['stained-glass']!.tooltipDescription,
    plainEnglishIntuition:
      'Glass is an amorphous silica network with no flexible crystal layers to bend—so once impact stress exceeds Griffith’s threshold, energy escapes instantaneously as branching radial and spiderweb cracks.',
    keyParameters: CHEMISTRY_SIM_REFERENCES['stained-glass']!.keyParameters,
    guidedExperiments: [
      {
        id: 'glass-spiderweb',
        title: 'Laminated Spiderweb Impact',
        tag: 'Radial + Ring',
        observation:
          'Radial stress cracks shoot outward first, followed by concentric ring fractures as elastic shockwaves reflect back.',
        action: { glassHeal: true, glassPatch: { breakMode: 'spiderweb', impactForce: 1.35, crackBranching: 1.25 }, glassStrike: true },
      },
      {
        id: 'glass-gravity-shatter',
        title: 'Tempered Gravity Shatter',
        tag: 'Free-Fall',
        observation:
          'High stored energy breaks the Voronoi panes free from the lead came channels so individual glass shards tumble under gravity.',
        action: { glassHeal: true, glassPatch: { breakMode: 'gravity-shatter', impactForce: 1.75, gravity: 1.4 }, glassStrike: true },
      },
      {
        id: 'glass-cathedral-rose',
        title: 'High-Density Cathedral Rose',
        tag: '140 Panes',
        observation:
          'More lead came joints localize fracture propagation inside smaller cells—one reason historic cathedral rose windows survive wind loads.',
        action: { glassHeal: true, glassPatch: { templateId: 'cathedral-rose', paneDensity: 140, leadWidth: 2.8, breakMode: 'impact-crater' }, glassStrike: true },
      },
    ],
    referenceSourceLabel: 'Corning Museum of Glass Science',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Fracture_mechanics',
  },

  boids: {
    id: 'boids',
    number: '06',
    shortLabel: 'Boids',
    fullName: GENERAL_SIM_REFERENCES.boids!.fullName,
    institution: 'Woods Hole Oceanographic & Princeton Swarm Lab',
    shortInstitution: 'Woods Hole',
    methodology: 'Couzin-Reynolds Collective Behavior',
    shortFormula: 'aᵢ = wₛF_sep + wₐF_align + w_cF_coh',
    formula: GENERAL_SIM_REFERENCES.boids!.formula,
    tooltipDescription:
      'Shows how three simple local rules—avoid crowding, match neighbors’ heading, stay with the group—create realistic fish schools with zero leader.',
    plainEnglishIntuition:
      'No fish knows the shape of the whole school. Each swimmer only watches its nearest neighbors, yet those local adjustments instantaneously transmit predator avoidance waves across the entire shoal.',
    keyParameters: [
      {
        name: 'Alignment vs. Cohesion',
        explanation: 'High alignment forms sleek parallel rivers; high cohesion tightens bait-ball toruses.',
      },
      {
        name: 'Interaction Mode',
        explanation: 'Switch between feeding pellets, predator flash-expansion scatter, and vortex currents.',
      },
      {
        name: 'School Population',
        explanation: 'Larger schools cross the phase transition into coherent collective waves faster.',
      },
    ],
    guidedExperiments: [
      {
        id: 'boids-baitball',
        title: 'Sardine Bait-Ball Vortex',
        tag: 'Torus Milling',
        observation:
          'High cohesion plus vortex current pulls 100 sardines into a tightly spinning defensive torus seen on marine documentaries.',
        action: { boidsPatch: { species: 'sardine', count: 100, cohesion: 1.75, alignment: 1.45, cursorMode: 'vortex' } },
      },
      {
        id: 'boids-predator-flash',
        title: 'Predator Flash Expansion',
        tag: 'Escape Wave',
        observation:
          'Move your cursor into the school: fish split symmetrically around the threat to confuse predator targeting, then re-merge behind it.',
        action: { boidsPatch: { species: 'tetra', count: 86, cursorMode: 'predator', speed: 1.65, separation: 1.4 } },
      },
      {
        id: 'boids-starling-murmuration',
        title: 'Starling Murmuration Wave',
        tag: 'High Alignment',
        observation:
          'Balanced alignment and speed produce fluid density waves that ripple across the entire flock in milliseconds.',
        action: { boidsPatch: { species: 'starling', count: 96, alignment: 1.85, cohesion: 1.15, cursorMode: 'observe' } },
      },
    ],
    referenceSourceLabel: 'Collective Animal Behavior',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Collective_animal_behavior',
  },

  aurora: {
    id: 'aurora',
    number: '07',
    shortLabel: 'Aurora',
    fullName: CHEMISTRY_SIM_REFERENCES.aurora!.fullName,
    institution: 'NOAA Space Weather Prediction Center (SWPC)',
    shortInstitution: 'NOAA SWPC',
    methodology: 'OVATION Kp Storm Scale & Emission Spectra',
    shortFormula: CHEMISTRY_SIM_REFERENCES.aurora!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES.aurora!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES.aurora!.tooltipDescription,
    plainEnglishIntuition:
      'Think of the Kp index (0–9) as a fever thermometer for Earth’s magnetic field: quiet Kp 2 stays near the Arctic Circle, while a Kp 9 G5 superstorm pushes glowing oxygen curtains all the way to mid-latitudes.',
    keyParameters: CHEMISTRY_SIM_REFERENCES.aurora!.keyParameters,
    guidedExperiments: [
      {
        id: 'aurora-g5-superstorm',
        title: 'May 2024 G5 Superstorm',
        tag: 'Kp 9 · Extreme',
        observation:
          'At Kp 9 and 860 km/s solar wind, intense 630.0 nm high-altitude crimson oxygen floods overhead as an explosive magnetic corona.',
        action: {
          auroraPatch: {
            species: 'corona',
            kpIndex: 9,
            solarWind: 860,
            oxygenRedMix: 0.92,
            nitrogenVioletMix: 0.72,
          },
          auroraSubstorm: true,
        },
      },
      {
        id: 'aurora-steve-ribbon',
        title: 'STEVE Sub-Auroral Ribbon',
        tag: 'Mauve Plasma',
        observation:
          'Discovered by citizen scientists & NASA: a narrow mauve plasma stream flowing at 6 km/s with green picket-fence pillars below.',
        action: {
          auroraPatch: {
            species: 'steve',
            kpIndex: 6,
            solarWind: 640,
            nitrogenVioletMix: 0.9,
            oxygenRedMix: 0.45,
          },
        },
      },
      {
        id: 'aurora-quiet-tromso',
        title: 'Quiet Arctic Curtain',
        tag: 'Kp 2 · 557.7 nm',
        observation:
          'Calm solar wind excites atomic oxygen at 110 km altitude, producing textbook emerald-green curtains mirrored on an arctic lake.',
        action: {
          auroraPatch: {
            species: 'curtains',
            kpIndex: 2,
            solarWind: 360,
            oxygenRedMix: 0.18,
            nitrogenVioletMix: 0.2,
            showLakeReflection: true,
          },
        },
      },
    ],
    referenceSourceLabel: 'NOAA SWPC Aurora Dashboard',
    referenceSourceUrl: 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast',
  },

  'low-poly': {
    id: 'low-poly',
    number: '08',
    shortLabel: 'Low Poly',
    fullName: GENERAL_SIM_REFERENCES['low-poly']!.fullName,
    institution: 'USGS & ETH Zürich Geomorphology Lab',
    shortInstitution: 'USGS / ETH',
    methodology: 'Delaunay Faceting & Seismic Rigid Fracture',
    shortFormula: 'n̂ = normalize((v₁−v₀)×(v₂−v₀))',
    formula: GENERAL_SIM_REFERENCES['low-poly']!.formula,
    tooltipDescription:
      'Triangulates procedural planetary terrain with flat-shaded face normals and interactive seismic fracture shockwaves.',
    plainEnglishIntuition:
      'Instead of smoothing light across curves, every flat triangle computes a single surface normal—turning terrain heightfields into crisp geological facets that crack apart along fault lines when struck.',
    keyParameters: [
      {
        name: 'Mesh Subdivision',
        explanation: 'Multiplies triangle face count by 4× per level, trading crisp facets for higher detail.',
      },
      {
        name: 'Elevation Relief & Sea Level',
        explanation: 'Sculpts mountain peak heights and floods basins to separate ocean from alpine ridges.',
      },
      {
        name: 'Seismic Shatter Force',
        explanation: 'Controls fault-line impulse velocity when you click directly on the 3D world.',
      },
    ],
    guidedExperiments: [
      {
        id: 'lowpoly-volcanic-planet',
        title: 'Volcanic Tectonic Planet',
        tag: 'Level 4 Mesh',
        observation:
          'High relief and volcanic biome expose glowing magma fissures—click anywhere on the crust to trigger a tectonic shockwave.',
        action: { lowPolyPatch: { world: 'planet', biome: 'volcanic', finish: 'obsidian', subdivision: 4, relief: 1.35, shatterForce: 1.7 } },
      },
      {
        id: 'lowpoly-glacial-archipelago',
        title: 'Glacial Sea-Level Survey',
        tag: 'Bathymetry',
        observation:
          'Raising sea level floods coastal lowlands while faceted glacial peaks catch directional polar sunlight.',
        action: { lowPolyPatch: { world: 'island', biome: 'glacial', finish: 'papercraft', seaLevel: 0.14, relief: 1.25 } },
      },
      {
        id: 'lowpoly-wire-topology',
        title: 'Geodesic Mesh Inspection',
        tag: 'Wire Overlay',
        observation:
          'Overlaying edge topology reveals how icosahedral subdivision distributes triangles evenly without polar pinching.',
        action: { lowPolyPatch: { world: 'relic', biome: 'crystal', finish: 'hologram', wireframeOverlay: true, subdivision: 3 } },
      },
    ],
    referenceSourceLabel: 'Geodesic Polyhedra & GIS',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Geodesic_polyhedron',
  },

  origami: {
    id: 'origami',
    number: '09',
    shortLabel: 'Origami',
    fullName: GENERAL_SIM_REFERENCES.origami!.fullName,
    institution: 'NASA JPL Deployable Origami & MIT CSAIL Lab',
    shortInstitution: 'NASA / MIT',
    methodology: 'Kawasaki Flat-Foldability & Crease Kinematics',
    shortFormula: 'Σ α₂ᵢ = Σ α₂ᵢ₊₁ = 180°',
    formula: GENERAL_SIM_REFERENCES.origami!.formula,
    tooltipDescription:
      'Interactive 3D origami engineering bench teaching step-by-step valley/mountain folds and rigid-panel crease kinematics used in spacecraft solar arrays.',
    plainEnglishIntuition:
      'NASA JPL engineers use the exact same valley-and-mountain crease math as paper cranes to pack 25-meter space telescope mirrors and solar wings inside narrow rocket fairings.',
    keyParameters: [
      {
        name: 'Fold Step & Angle Scrubber',
        explanation: 'Step through each crease like a live teacher or smoothly scrub the hinge angle from 0° to 180°.',
      },
      {
        name: 'Paper Weight (GSM) & Stiffness',
        explanation: 'Models real paper physics from translucent 50 GSM washi to rigid 260 GSM cardstock.',
      },
      {
        name: 'Multi-Sheet Assembly (1–5)',
        explanation: 'Switches into modular polyhedral origami using up to five interlocking paper sheets.',
      },
    ],
    guidedExperiments: [
      {
        id: 'origami-auto-crane',
        title: 'Guided Crane Lesson',
        tag: 'Auto-Teach',
        observation:
          'Follow the animated valley (dashed) and mountain crease guides step by step while rotating the 3D sheet from any angle.',
        action: { origamiPatch: { lessonId: 'crane', currentStep: 0, stepProgress: 0, autoTeach: true, foldSpeed: 1.1 } },
      },
      {
        id: 'origami-nasa-rigid',
        title: 'Rigid-Panel Kabuto Fold',
        tag: '220 GSM · Stiff',
        observation:
          'Notice how stiff, high-GSM panels fold cleanly along coupled creases—the same geometric principle NASA JPL uses for deployable solar arrays.',
        action: { origamiPatch: { lessonId: 'kabuto', paperGsm: 220, stiffness: 0.9, autoTeach: true, currentStep: 0, stepProgress: 0 } },
      },
      {
        id: 'origami-modular-5sheet',
        title: '5-Sheet Modular Kusudama',
        tag: '5 Sheets',
        observation:
          'Five independent sheets lock together purely through paper friction and dihedral symmetry without glue.',
        action: { origamiPatch: { lessonId: 'kusudama', sheetCount: 5, autoTeach: true, foldSpeed: 1.0 } },
      },
    ],
    referenceSourceLabel: 'NASA JPL Space Origami',
    referenceSourceUrl: 'https://www.jpl.nasa.gov/news/solar-power-origami-style/',
  },

  voronoi: {
    id: 'voronoi',
    number: '10',
    shortLabel: 'Voronoi',
    fullName: GENERAL_SIM_REFERENCES.voronoi!.fullName,
    institution: 'ETH Zürich & Parametric Geometry Lab',
    shortInstitution: 'ETH Zürich',
    methodology: 'Centroidal Lloyd Relaxation & Dual Delaunay',
    shortFormula: 'V(pᵢ) = {x : ‖x−pᵢ‖ ≤ ‖x−pⱼ‖}',
    formula: GENERAL_SIM_REFERENCES.voronoi!.formula,
    tooltipDescription:
      'Divides space into optimal nearest-neighbor cells weighted by image brightness—the same pattern found in bone trabeculae, dragonfly wings, and parametric architecture.',
    plainEnglishIntuition:
      'Every point inside a Voronoi cell is closer to its own seed than to any other seed. Running Lloyd relaxation gently nudges each seed to its cell’s center of mass, turning chaotic noise into balanced honeycombs.',
    keyParameters: [
      {
        name: 'Cell Count (N)',
        explanation: 'Sets how many seed sites sample the underlying brightness field.',
      },
      {
        name: 'Fillet Radius & Aperture',
        explanation: 'Rounds sharp polygon corners into organic cellular foam or CNC architectural cutouts.',
      },
      {
        name: 'Lloyd Relaxation',
        explanation: 'Iteratively equalizes cell spacing to minimize Voronoi energy like natural soap bubbles.',
      },
    ],
    guidedExperiments: [
      {
        id: 'voronoi-lloyd-foam',
        title: 'Organic Cellular Foam',
        tag: 'Lloyd Relax',
        observation:
          'High fillet radius plus Lloyd relaxation transforms jagged polygons into lightweight trabecular bone and leaf-vein geometry.',
        action: { voronoiPatch: { preset: 'monstera', style: 'fillet', filletRadius: 0.4, cellCount: 220, motion: 'breathe' }, voronoiRelax: true },
      },
      {
        id: 'voronoi-delaunay-dual',
        title: 'Delaunay Structural Truss',
        tag: 'Dual Graph',
        observation:
          'Connecting neighboring Voronoi seeds generates the mathematically dual Delaunay triangulation used in finite-element bridges.',
        action: { voronoiPatch: { style: 'delaunay', palette: 'blueprint', cellCount: 160, motion: 'magnetic' } },
      },
      {
        id: 'voronoi-cnc-facade',
        title: 'Parametric CNC Facade',
        tag: 'Architecture',
        observation:
          'Darker image zones open wider apertures—just like responsive solar-shading facades designed in Grasshopper.',
        action: { voronoiPatch: { preset: 'nautilus', style: 'architectural', palette: 'cnc', cellCount: 260, motion: 'ripple' } },
      },
    ],
    referenceSourceLabel: 'Centroidal Voronoi Tessellation',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Centroidal_Voronoi_tessellation',
  },

  kaleidoscope: {
    id: 'kaleidoscope',
    number: '11',
    shortLabel: 'Kaleidoscope',
    fullName: GENERAL_SIM_REFERENCES.kaleidoscope!.fullName,
    institution: 'NIST Geometric Optics & Symmetry Lab',
    shortInstitution: 'NIST Optics',
    methodology: 'Dihedral Group Dₙ Reflection & Dispersion',
    shortFormula: 'Dₙ = ⟨r, s | rⁿ = s² = 1⟩',
    formula: GENERAL_SIM_REFERENCES.kaleidoscope!.formula,
    tooltipDescription:
      'Models angled first-surface optical mirrors that fold tumbling glass gems or brushstrokes into exact dihedral symmetry with chromatic prism dispersion.',
    plainEnglishIntuition:
      'Two mirrors angled at 30° reflect one tiny wedge 12 times around a circle (group D₆). Adding prism dispersion splits white light into subtle spectral fringes along every faceted glass edge.',
    keyParameters: [
      {
        name: 'Mirror Folds (n)',
        explanation: 'Divides 360° into 2n alternating true and mirrored reflections (angle = 180°/n).',
      },
      {
        name: 'Chromatic Dispersion',
        explanation: 'Simulates wavelength-dependent glass refraction separating red, green, and violet rays.',
      },
      {
        name: 'Optical Source Mode',
        explanation: 'Switch between gravity-tumbling glass gems, live mirror painting, or uploaded photos.',
      },
    ],
    guidedExperiments: [
      {
        id: 'kaleido-hex-crystal',
        title: '12-Fold Hexagonal Crystal',
        tag: 'D₁₂ · 15° Wedge',
        observation:
          'Twelve mirror planes echo snowflake crystallography—click to tumble the refracting gems under chamber gravity.',
        action: { kaleidoPatch: { sourceMode: 'gems', mirrorMode: 'hex-tile', segments: 12, dispersion: 0.65 }, kaleidoTumble: true },
      },
      {
        id: 'kaleido-prism-dispersion',
        title: 'High-Dispersion Crown Prism',
        tag: 'RGB Split',
        observation:
          'Cranking dispersion separates short-wavelength violet from long-wavelength red along high-contrast crystal edges.',
        action: { kaleidoPatch: { mirrorMode: 'prism', preset: 'nebula-prism', dispersion: 0.95, segments: 8, rotationSpeed: 0.55 }, kaleidoTumble: true },
      },
      {
        id: 'kaleido-live-paint',
        title: 'Interactive Symmetry Paint',
        tag: 'Draw Live',
        observation:
          'Drag across the viewport to paint directly inside one mirror wedge and watch all reflections update simultaneously.',
        action: { kaleidoPatch: { sourceMode: 'paint', segments: 10, showMirrorLines: true, rotationSpeed: 0.1 } },
      },
    ],
    referenceSourceLabel: 'Dihedral Reflection Optics',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Dihedral_group',
  },

  spirograph: {
    id: 'spirograph',
    number: '12',
    shortLabel: 'Spirograph',
    fullName: GENERAL_SIM_REFERENCES.spirograph!.fullName,
    institution: 'Swiss Horology & Banknote Guilloché Lab',
    shortInstitution: 'Guilloché Lab',
    methodology: 'Exact Epitrochoid / Hypotrochoid GCD Kinematics',
    shortFormula: 'Petals = R / gcd(R, r)',
    formula: GENERAL_SIM_REFERENCES.spirograph!.formula,
    tooltipDescription:
      'Traces exact mathematical roulette curves from rolling toothed gears—the same precision geometry used on Swiss watch dials and anti-counterfeit currency.',
    plainEnglishIntuition:
      'The exact number of petals is pure number theory: divide the outer ring teeth R by the greatest common divisor gcd(R, r). Coprime gears weave dense rose-engine tapestries before closing!',
    keyParameters: [
      {
        name: 'Ring Teeth (R) & Gear Teeth (r)',
        explanation: 'Their reduced ratio R/gcd(R,r) fixes exact symmetry; r/gcd(R,r) fixes how many loops close the curve.',
      },
      {
        name: 'Pen Offset Ratio (d)',
        explanation: 'Moving the stylus past the gear edge (d > 1) produces crisp outer cusps and loops.',
      },
      {
        name: 'Hypotrochoid vs. Epitrochoid',
        explanation: 'Rolls the gear inside the ring for inward petals, or outside for billowing flower lobes.',
      },
    ],
    guidedExperiments: [
      {
        id: 'spiro-swiss-guilloche',
        title: 'Banknote Guilloché Rosette',
        tag: 'Prime Ratio',
        observation:
          'Nearly coprime teeth (R=105, r=32) force 32 full revolutions before the curve closes—creating authentic security-engraving moiré.',
        action: { spiroPatch: { preset: 'guilloche', curveType: 'hypotrochoid', ringTeeth: 105, gearTeeth: 32, penOffset: 0.85, penCount: 2 }, spiroComplete: true },
      },
      {
        id: 'spiro-watch-star',
        title: '8-Point Horology Star',
        tag: 'R:r = 8:3',
        observation:
          'With R=96 and r=36, gcd(96,36)=12 yields exactly 8 symmetric points in 3 revolutions.',
        action: { spiroPatch: { preset: 'watchmaker', curveType: 'hypotrochoid', ringTeeth: 96, gearTeeth: 36, penOffset: 0.95, penCount: 1, showGears: true }, spiroComplete: true },
      },
      {
        id: 'spiro-epitrochoid-lotus',
        title: 'Epitrochoid Outer Lotus',
        tag: 'Outer Roll',
        observation:
          'Rolling outside the stator ring flips curvature outward into radiant floral lobes with 3 parallel styluses.',
        action: { spiroPatch: { preset: 'lotus', curveType: 'epitrochoid', ringTeeth: 84, gearTeeth: 24, penOffset: 1.1, penCount: 3 }, spiroComplete: true },
      },
    ],
    referenceSourceLabel: 'Roulette & Hypotrochoid Math',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Hypotrochoid',
  },

  fireworks: {
    id: 'fireworks',
    number: '13',
    shortLabel: 'Fireworks',
    fullName: CHEMISTRY_SIM_REFERENCES.fireworks!.fullName,
    institution: 'NIST Atomic Spectra & Pyrotechnics Lab',
    shortInstitution: 'NIST Spectra',
    methodology: 'Atomic Emission Lines & Ballistic Drag',
    shortFormula: CHEMISTRY_SIM_REFERENCES.fireworks!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES.fireworks!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES.fireworks!.tooltipDescription,
    plainEnglishIntuition:
      'Each firework color is literally quantum mechanics in the sky: burning metal salts kick electrons into higher orbitals, and when they drop back they emit exact wavelengths—650 nm strontium red, 524 nm barium green, 450 nm copper blue.',
    keyParameters: CHEMISTRY_SIM_REFERENCES.fireworks!.keyParameters,
    guidedExperiments: [
      {
        id: 'fw-copper-blue',
        title: 'Copper(I) Chloride Blue',
        tag: '450 nm · 2.75 eV',
        observation:
          'Copper blue is the hardest firework color in chemistry—too hot and CuCl breaks down, too cool and it won’t emit 450 nm blue photons.',
        action: { fireworksPatch: { chemPalette: 'copper-cobalt', shellType: 'chrysanthemum', caliber: 110, airDrag: 1.0 }, fireworksFinale: true },
      },
      {
        id: 'fw-kamuro-willow',
        title: 'Charcoal Willow Hang-Time',
        tag: 'High Drag',
        observation:
          'High air drag slows incandescent carbon-iron sparks quickly so gravity pulls them downward into weeping willow curtains.',
        action: { fireworksPatch: { chemPalette: 'kamuro-gold', shellType: 'willow', airDrag: 1.6, gravity: 1.25, caliber: 120 }, fireworksFinale: true },
      },
      {
        id: 'fw-barium-crossette',
        title: 'Barium Emerald Crossette',
        tag: '524 nm · Split',
        observation:
          'Secondary flash charges inside each barium-salt star split mid-flight into synchronized green sub-bursts.',
        action: { fireworksPatch: { chemPalette: 'barium-emerald', shellType: 'crossette', caliber: 95 }, fireworksFinale: true },
      },
    ],
    referenceSourceLabel: 'NIST Atomic Spectra Database',
    referenceSourceUrl: 'https://www.nist.gov/pml/atomic-spectra-database',
  },

  smoke: {
    id: 'smoke',
    number: '14',
    shortLabel: 'Smoke Plumes',
    fullName: CHEMISTRY_SIM_REFERENCES.smoke!.fullName,
    institution: 'NASA Langley Wind Tunnel & Caltech Fluid Lab',
    shortInstitution: 'NASA Langley',
    methodology: 'Incompressible Navier-Stokes & Schlieren CFD',
    shortFormula: CHEMISTRY_SIM_REFERENCES.smoke!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES.smoke!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES.smoke!.tooltipDescription,
    plainEnglishIntuition:
      'Just like NASA Langley wind tunnels inject smoke filaments over wing models, this live Navier-Stokes solver lets you feel how air accelerates over an airfoil and sheds alternating Kármán vortices behind obstacles.',
    keyParameters: CHEMISTRY_SIM_REFERENCES.smoke!.keyParameters,
    guidedExperiments: [
      {
        id: 'smoke-karman-street',
        title: 'Kármán Vortex Street',
        tag: 'Re ≈ 180',
        observation:
          'Watch alternating clockwise and counter-clockwise vortices peel rhythmically off the top and bottom of the cylinder.',
        action: {
          smokePatch: {
            flowMode: 'cylinder-tunnel',
            visualMode: 'vorticity-schlieren',
            windSpeed: 1.35,
            vorticity: 11,
            obstacleScale: 1.15,
            buoyancy: 0.15,
          },
          smokeVortexBurst: true,
        },
      },
      {
        id: 'smoke-airfoil-stall',
        title: 'Airfoil Aerodynamic Stall',
        tag: 'AoA +18°',
        observation:
          'Tilting the wing to +18° angle of attack separates airflow off the upper surface—the exact stall transition aerospace engineers test to avoid.',
        action: {
          smokePatch: {
            flowMode: 'airfoil-tunnel',
            visualMode: 'cyan-vapor',
            windSpeed: 1.65,
            airfoilAngle: 18,
            vorticity: 10,
            buoyancy: 0.1,
          },
        },
      },
      {
        id: 'smoke-laminar-incense',
        title: 'Laminar-to-Turbulent Plume',
        tag: 'Thermal Rise',
        observation:
          'Notice how warm incense rises in a glassy smooth laminar ribbon first, then breaks into curling Kelvin-Helmholtz eddies higher up.',
        action: {
          smokePatch: {
            flowMode: 'incense',
            visualMode: 'silver-incense',
            buoyancy: 1.55,
            vorticity: 7.5,
            windSpeed: 0.45,
          },
        },
      },
    ],
    referenceSourceLabel: 'NASA Glenn Beginner’s Guide to Aerodynamics',
    referenceSourceUrl: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/',
  },

  'isometric-city': {
    id: 'isometric-city',
    number: '15',
    shortLabel: 'Isometric City',
    fullName: GENERAL_SIM_REFERENCES['isometric-city']!.fullName,
    institution: 'MIT City Science & Urban Informatics Lab',
    shortInstitution: 'MIT CitySci',
    methodology: 'Floor-Area-Ratio Zoning & Solar Daylight',
    shortFormula: 'P_iso = R_x(35.26°) · R_y(45°)',
    formula: GENERAL_SIM_REFERENCES['isometric-city']!.formula,
    tooltipDescription:
      'Models orthographic 3D urban blocks, vertical density zoning, transit flow corridors, and 24-hour solar daylight shadowing.',
    plainEnglishIntuition:
      'Orthographic projection eliminates perspective distortion so urban planners can measure building height ratios, solar shadow corridors, and transit load cleanly across every city block.',
    keyParameters: [
      {
        name: 'Solar Local Time (0–24h)',
        explanation: 'Sweeps the sun angle across the skyline to inspect midday daylight vs. dusk illumination.',
      },
      {
        name: 'Skyline Scale & Build Tool',
        explanation: 'Click blocks directly to zone residential towers, spires, transit hubs, or cooling green parks.',
      },
      {
        name: 'Transit Flow Density',
        explanation: 'Simulates arterial commuter flow volumes across primary avenue grids.',
      },
    ],
    guidedExperiments: [
      {
        id: 'city-golden-hour',
        title: 'Solar Shadow Study (17:30)',
        tag: 'Daylight',
        observation:
          'Low late-afternoon sun casts crisp diagonal shadows across plazas—showing how tall towers impact street-level sunlight.',
        action: { cityPatch: { timeOfDay: 17.5, skylineScale: 1.35, trafficDensity: 1.1 } },
      },
      {
        id: 'city-midnight-grid',
        title: 'Nocturnal Transit Load',
        tag: '22:00 Peak',
        observation:
          'Night lighting highlights illuminated residential occupancy and high-volume arterial transit corridors.',
        action: { cityPatch: { timeOfDay: 22.0, trafficDensity: 1.45, autoOrbit: true } },
      },
      {
        id: 'city-green-canopy',
        title: 'Low-Rise Garden District',
        tag: 'Park Zoning',
        observation:
          'Lower skyline heights with Park Builder selected let you click any block to insert urban heat-island cooling parks.',
        action: { cityPatch: { buildTool: 'park', timeOfDay: 11.5, skylineScale: 0.85, trafficDensity: 0.65 } },
      },
    ],
    referenceSourceLabel: 'MIT Media Lab City Science',
    referenceSourceUrl: 'https://www.media.mit.edu/groups/city-science/overview/',
  },

  'reaction-diffusion': {
    id: 'reaction-diffusion',
    number: '16',
    shortLabel: 'Reaction Diff.',
    fullName: CHEMISTRY_SIM_REFERENCES['reaction-diffusion']!.fullName,
    institution: 'Santa Fe Institute & Turing Morphogenesis Lab',
    shortInstitution: 'Santa Fe Inst.',
    methodology: 'Pearson (F, k) Phase-Space Diagram',
    shortFormula: CHEMISTRY_SIM_REFERENCES['reaction-diffusion']!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES['reaction-diffusion']!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES['reaction-diffusion']!.tooltipDescription,
    plainEnglishIntuition:
      'Alan Turing proved that two simple chemicals diffusing at different speeds spontaneously break symmetry into living patterns—changing Feed (F) or Kill (k) by just 0.005 shifts the entire dish from dividing cells to coral reefs.',
    keyParameters: CHEMISTRY_SIM_REFERENCES['reaction-diffusion']!.keyParameters,
    guidedExperiments: [
      {
        id: 'rd-mitosis',
        title: 'Self-Replicating Mitosis',
        tag: 'F=0.0367 k=0.0649',
        observation:
          'Watch individual circular chemical cells stretch, pinch at the waist, and divide into daughter cells until the dish fills.',
        action: { rdPatch: { preset: 'mitosis', feed: 0.0367, kill: 0.0649, palette: 'microscope' }, rdReseed: 'center-cluster' },
      },
      {
        id: 'rd-coral-labyrinth',
        title: 'Marine Brain Coral Maze',
        tag: 'F=0.0545 k=0.0620',
        observation:
          'Branching ridges grow outward until neighboring walls sense depletion of nutrient U and lock into uniform labyrinth spacing.',
        action: { rdPatch: { preset: 'coral', feed: 0.0545, kill: 0.062, palette: 'biolum' }, rdReseed: 'ring' },
      },
      {
        id: 'rd-soliton-spots',
        title: 'Leopard Spot Crystallization',
        tag: 'F=0.0290 k=0.0570',
        observation:
          'Slightly lower feed rate starves ridges into discrete hexagonal spot arrays closely matching mammal coat pigmentation.',
        action: { rdPatch: { preset: 'leopard', feed: 0.029, kill: 0.057, palette: 'obsidian-gold' }, rdReseed: 'scatter' },
      },
    ],
    referenceSourceLabel: 'Pearson Gray-Scott Pattern Map',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Reaction%E2%80%93diffusion_system',
  },

  'water-ripples': {
    id: 'water-ripples',
    number: '17',
    shortLabel: 'Water Ripples',
    fullName: CHEMISTRY_SIM_REFERENCES['water-ripples']!.fullName,
    institution: 'MIT Hydrodynamics & LIGO Wave Optics Lab',
    shortInstitution: 'MIT Optics',
    methodology: '2D Wave PDE & Young Double-Slit Tank',
    shortFormula: CHEMISTRY_SIM_REFERENCES['water-ripples']!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES['water-ripples']!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES['water-ripples']!.tooltipDescription,
    plainEnglishIntuition:
      'Water waves obey the exact same superposition math as laser light and gravitational waves: where two crests meet they double in height, and where a crest meets a trough they cancel into calm nodal lines.',
    keyParameters: CHEMISTRY_SIM_REFERENCES['water-ripples']!.keyParameters,
    guidedExperiments: [
      {
        id: 'water-double-slit',
        title: 'Young’s Double-Slit Fringes',
        tag: 'Interference',
        observation:
          'Plane waves passing through two narrow apertures diffract into radiating bands of constructive bright ridges and calm destructive nodes.',
        action: { waterPatch: { mode: 'double-slit', oscFrequency: 4.4, damping: 0.986, refraction: 7.5 } },
      },
      {
        id: 'water-dual-coherent',
        title: 'Dual Coherent Emitters',
        tag: 'Hyperbolic Nodes',
        observation:
          'Two synchronized point sources carve stationary hyperbolic nodal lines across the basin—just like phased-array radio antennas.',
        action: { waterPatch: { mode: 'dual-oscillator', oscFrequency: 5.2, damping: 0.985, bed: 'pool-tiles' } },
      },
      {
        id: 'water-caustic-lens',
        title: 'Sunlit Caustic Focusing',
        tag: 'High Refraction',
        observation:
          'Click the pond to launch crisp capillary rings whose curved surfaces focus light into bright caustic filaments on the riverbed.',
        action: { waterPatch: { mode: 'pond', bed: 'pebbles', refraction: 10.5, damping: 0.99 }, waterDrop: true },
      },
    ],
    referenceSourceLabel: 'Ripple Tank Wave Interference',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Ripple_tank',
  },

  'slime-mold': {
    id: 'slime-mold',
    number: '18',
    shortLabel: 'Slime Mold',
    fullName: CHEMISTRY_SIM_REFERENCES['slime-mold']!.fullName,
    institution: 'Hokkaido Univ. Nakagaki Physarum Lab',
    shortInstitution: 'Hokkaido Bio',
    methodology: 'Chemotactic Transport Network Optimization',
    shortFormula: CHEMISTRY_SIM_REFERENCES['slime-mold']!.shortFormula,
    formula: CHEMISTRY_SIM_REFERENCES['slime-mold']!.formula,
    tooltipDescription: CHEMISTRY_SIM_REFERENCES['slime-mold']!.tooltipDescription,
    plainEnglishIntuition:
      'Without a single neuron, Physarum solves real civil-engineering problems: agents wander outward sniffing chemical trails, reinforce highways between food hubs, and let dead-end paths evaporate away.',
    keyParameters: CHEMISTRY_SIM_REFERENCES['slime-mold']!.keyParameters,
    guidedExperiments: [
      {
        id: 'slime-tokyo-rail',
        title: 'Tokyo Rail Replication (2010)',
        tag: 'Ig Nobel Study',
        observation:
          'Reproduces Prof. Nakagaki’s famous Science paper: oat nodes laid out like greater Tokyo spontaneously converge onto fault-tolerant rail loops.',
        action: { slimePatch: { preset: 'tokyo-rail', agentCount: 6200, sensorAngleDeg: 32, decayRate: 0.945, palette: 'physarum-gold' } },
      },
      {
        id: 'slime-uv-barrier',
        title: 'UV Photophobic Avoidance',
        tag: 'Repellent Tool',
        observation:
          'Physarum is photophobic: paint UV barriers across an active vein and watch the organism reroute a new optimal bypass around the light.',
        action: { slimePatch: { tool: 'repellent', sensorAngleDeg: 42, turnSpeedDeg: 45 } },
      },
      {
        id: 'slime-fast-pruning',
        title: 'High-Efficiency Vein Pruning',
        tag: 'Fast Decay',
        observation:
          'Faster pheromone evaporation kills off redundant side branches, leaving only razor-sharp minimum-cost Steiner transport trunks.',
        action: { slimePatch: { preset: 'mycelium', decayRate: 0.905, sensorDist: 14, agentCount: 5400, palette: 'biolum-cyan' } },
      },
    ],
    referenceSourceLabel: 'Tero et al. (Science, 2010)',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Physarum_polycephalum',
  },

  'starfield-warp': {
    id: 'starfield-warp',
    number: '19',
    shortLabel: 'Starfield Warp',
    fullName: GENERAL_SIM_REFERENCES['starfield-warp']!.fullName,
    institution: 'NASA JPL Eyes & ESA Gaia Astrophysics Lab',
    shortInstitution: 'NASA JPL',
    methodology: 'Special Relativity Aberration & Doppler Shift',
    shortFormula: 'γ = 1 / √(1 − β²) · β = v/c',
    formula: GENERAL_SIM_REFERENCES['starfield-warp']!.formula,
    tooltipDescription:
      'Simulates relativistic headlight aberration, Doppler starlight blueshift, and gravitational lensing around compact astrophysical objects.',
    plainEnglishIntuition:
      'At near-light speed, space doesn’t just zoom past—Einstein’s relativistic aberration pulls stars forward into a glowing blue-shifted cone ahead of your ship while onboard clocks tick slower by the Lorentz factor γ.',
    keyParameters: [
      {
        name: 'Warp Factor (β = v/c)',
        explanation: 'Pushes ship velocity toward light speed, nonlinearly boosting Lorentz time dilation γ.',
      },
      {
        name: 'Relativistic Doppler Shift',
        explanation: 'Compresses incoming starlight wavelengths toward electric blue ahead and red behind.',
      },
      {
        name: 'Deep Space Sector',
        explanation: 'Navigates between Carina Nebula dust clouds, a Schwarzschild Black Hole, and Pulsar clusters.',
      },
    ],
    guidedExperiments: [
      {
        id: 'space-einstein-ring',
        title: 'Schwarzschild Black Hole Lens',
        tag: 'Gravity Lens',
        observation:
          'Steer your pointer across the event horizon: spacetime curvature bends background starlight into a luminous circular Einstein ring.',
        action: { starfieldPatch: { sector: 'black-hole', warpFactor: 2.2, dopplerShift: 0.75, showHudReticle: true } },
      },
      {
        id: 'space-ultra-relativistic',
        title: '0.94c Relativistic Headlight',
        tag: 'γ ≈ 2.9×',
        observation:
          'At 94% the speed of light, relativistic aberration bunches stars toward the forward heading and shifts light sharply into violet-blue.',
        action: { starfieldPatch: { sector: 'deep-void', warpFactor: 8.2, dopplerShift: 1.0, streakLength: 1.75, showHudReticle: true }, starfieldHyperjump: true },
      },
      {
        id: 'space-carina-cruise',
        title: 'JWST Carina Nebula Survey',
        tag: 'ESA / NASA',
        observation:
          'Slow sub-relativistic cruise lets you inspect volumetric star-forming dust clouds and parallax depth across 900 stars.',
        action: { starfieldPatch: { sector: 'carina-nebula', warpFactor: 1.1, nebulaOpacity: 0.9, starCount: 900, dopplerShift: 0.25 } },
      },
    ],
    referenceSourceLabel: 'NASA Eyes on the Universe',
    referenceSourceUrl: 'https://science.nasa.gov/eyes/',
  },

  'infinite-tunnel': {
    id: 'infinite-tunnel',
    number: '20',
    shortLabel: 'Infinite Tunnel',
    fullName: GENERAL_SIM_REFERENCES['infinite-tunnel']!.fullName,
    institution: 'Caltech & CERN Relativistic Manifold Lab',
    shortInstitution: 'Caltech / CERN',
    methodology: 'Morris-Thorne Wormhole & Polar Projection',
    shortFormula: 'ds² = −c²dt² + dl² + (b₀² + l²)dΩ²',
    formula: GENERAL_SIM_REFERENCES['infinite-tunnel']!.formula,
    tooltipDescription:
      'Projects inverse-depth polar coordinates onto a curved non-Euclidean tunnel manifold inspired by Kip Thorne’s Morris-Thorne wormhole visualizations.',
    plainEnglishIntuition:
      'Inverse-depth mapping turns radial distance from the screen center into infinite forward depth—allowing you to steer curvature smoothly like light rays grazing a spacetime wormhole throat.',
    keyParameters: [
      {
        name: 'Tunnel Geometry Cross-Section',
        explanation: 'Switches the polar harmonic boundary between circular wormhole, octagonal, and hexagonal shafts.',
      },
      {
        name: 'Twist & Curvature',
        explanation: 'Applies torsional frame-dragging twist and bends the vanishing-point geodesic path.',
      },
      {
        name: 'Depth Slice Count',
        explanation: 'Increases concentric longitudinal rings to heighten optical depth perception.',
      },
    ],
    guidedExperiments: [
      {
        id: 'tunnel-morris-thorne',
        title: 'Morris-Thorne Wormhole Throat',
        tag: 'Spacetime',
        observation:
          'Gentle spiral twist mimics Kerr frame-dragging as you click to send a luminous photon resonance wave down the throat.',
        action: { tunnelPatch: { shape: 'wormhole', palette: 'cyber-teal', speed: 1.75, twist: 0.85, curvature: 0.75, ringCount: 44 }, tunnelPulse: true },
      },
      {
        id: 'tunnel-cern-beamline',
        title: 'LHC Cryogenic Beamline',
        tag: 'Octagon · 3.0×',
        observation:
          'Zero curvature aligns the octagonal accelerator rings into a high-speed relativistic beamline with crisp standing pulses.',
        action: { tunnelPatch: { shape: 'octagon', palette: 'monolith-white', speed: 2.9, twist: 0.0, curvature: 0.08, ringCount: 48 }, tunnelPulse: true },
      },
      {
        id: 'tunnel-reverse-geodesic',
        title: 'Reverse-Time Geodesic Drift',
        tag: 'v < 0',
        observation:
          'Negative velocity reverses axial flow so resonance rings emerge outward from the vanishing point toward the observer.',
        action: { tunnelPatch: { shape: 'hex-matrix', palette: 'violet-abyss', speed: -1.6, twist: -0.65, curvature: 0.9 }, tunnelPulse: true },
      },
    ],
    referenceSourceLabel: 'Caltech Wormhole Visualization',
    referenceSourceUrl: 'https://en.wikipedia.org/wiki/Morris%E2%80%93Thorne_wormhole',
  },
};

export const ALL_RESEARCH_LAB_LIST: readonly ResearchLabSpec[] = Object.values(
  RESEARCH_LAB_SPECS,
).sort((a, b) => Number(a.number) - Number(b.number));

export function getResearchLabSpec(styleId: ChapterStyleId): ResearchLabSpec {
  return RESEARCH_LAB_SPECS[styleId] ?? RESEARCH_LAB_SPECS.ink;
}

/**
 * Pure, deterministic scientific instrument calculator for all 20 labs.
 * Computes 4 live quantitative readings directly from active simulation settings
 * following NASA JPL Eyes / NOAA SWPC / PhET linked-representation patterns.
 */
export function computeLabInstruments(
  styleId: ChapterStyleId,
  s: LabTelemetrySnapshot,
): readonly LabInstrumentReading[] {
  switch (styleId) {
    case 'ink': {
      const chem = getChemicalById(s.ink.chemicalId);
      const pH = chem?.pH ?? 7.0;
      const density = chem?.density ?? 1.0;
      const pHLabel =
        pH <= 3.5
          ? 'Strong Acid'
          : pH < 6.4
            ? 'Weak Acid'
            : pH <= 7.6
              ? 'Neutral'
              : pH < 10.5
                ? 'Weak Base'
                : 'Strong Alkali';
      const gravityLabel =
        Math.abs(s.ink.gravity) < 0.08
          ? 'Microgravity (ISS)'
          : s.ink.gravity < 0
            ? 'Inverted Buoyancy'
            : s.ink.gravity > 1.35
              ? 'High-G Centrifuge'
              : 'Earth 1G Standard';
      return [
        {
          label: 'Active Reagent',
          value: chem ? getCommonName(chem) : 'Rose Pink Ink',
          interpretation: chem ? formatChemicalFormula(chem.formula) : 'C₂₀H₁₂N₂O₂',
          tone: 'accent',
        },
        {
          label: 'Acidity (pH)',
          value: pH.toFixed(1),
          unit: 'pH',
          interpretation: pHLabel,
          tone: pH <= 3.5 || pH >= 10.5 ? 'caution' : 'nominal',
        },
        {
          label: 'Specific Gravity',
          value: density.toFixed(2),
          unit: 'g/cm³',
          interpretation: density > 1.05 ? 'Sinks below H₂O' : density < 0.95 ? 'Floats on H₂O' : 'Near-neutral buoyancy',
        },
        {
          label: 'Gravity Field',
          value: `${s.ink.gravity.toFixed(2)}`,
          unit: 'G',
          interpretation: gravityLabel,
        },
      ];
    }

    case 'matrix-rain': {
      const entropyBits =
        s.matrix.charset === 'binary-hex'
          ? 4.0
          : s.matrix.charset === 'cyber'
            ? 5.17
            : s.matrix.charset === 'custom'
              ? 4.7
              : 6.18;
      const baudRate = Math.round(s.matrix.speed * s.matrix.density * 420);
      const snrDb = Math.max(4, Math.round(32 - s.matrix.glitchIntensity * 24));
      return [
        {
          label: 'Shannon Entropy',
          value: entropyBits.toFixed(2),
          unit: 'bits/sym',
          interpretation: s.matrix.charset === 'binary-hex' ? '4-bit hexadecimal channel' : 'High-density symbol channel',
          tone: 'accent',
        },
        {
          label: 'Stream Throughput',
          value: `${baudRate}`,
          unit: 'chars/s',
          interpretation: `Density ${s.matrix.density.toFixed(1)}× · Speed ${s.matrix.speed.toFixed(1)}×`,
        },
        {
          label: 'Signal-to-Noise',
          value: `${snrDb}`,
          unit: 'dB',
          interpretation: snrDb < 14 ? 'Heavy EMP interference' : 'Clean carrier lock',
          tone: snrDb < 14 ? 'caution' : 'nominal',
        },
        {
          label: 'Decoder Aperture',
          value: `${Math.round(s.matrix.decryptRadius)}`,
          unit: 'px',
          interpretation: 'Interactive cursor lens radius',
        },
      ];
    }

    case 'chrome': {
      const tension = Math.round(520 + s.chrome.solidificationRate * 180);
      const viscosityPaS = (s.chrome.viscosity * 0.48).toFixed(2);
      const recoverySec = (2.6 / Math.max(0.25, s.chrome.solidificationRate)).toFixed(1);
      const stateLabel =
        s.chrome.viscosity > 1.45
          ? 'Thick Ferrofluid Gel'
          : s.chrome.solidificationRate > 1.2
            ? 'Elastic Mirror Alloy'
            : 'Viscoelastic Liquid Metal';
      return [
        {
          label: 'Surface Tension',
          value: `${tension}`,
          unit: 'mN/m',
          interpretation: '~9× higher than liquid water',
          tone: 'accent',
        },
        {
          label: 'Shear Viscosity',
          value: viscosityPaS,
          unit: 'Pa·s',
          interpretation: stateLabel,
        },
        {
          label: 'Relaxation Half-Time',
          value: recoverySec,
          unit: 's',
          interpretation: 'Time to re-form sphere after touch',
        },
        {
          label: 'Levitation Drift',
          value: s.chrome.hoverFloat.toFixed(2),
          unit: 'mm/s',
          interpretation: s.chrome.hoverFloat < 0.05 ? 'Acoustic trap locked' : 'Free micro-hover active',
          tone: 'nominal',
        },
      ];
    }

    case 'wireframe': {
      const vertices = s.wireframe.resolution * s.wireframe.resolution;
      const triangles = (s.wireframe.resolution - 1) * (s.wireframe.resolution - 1) * 2;
      return [
        {
          label: 'Mesh Vertices',
          value: vertices.toLocaleString(),
          unit: 'pts',
          interpretation: `${s.wireframe.resolution}×${s.wireframe.resolution} elevation grid`,
          tone: 'accent',
        },
        {
          label: 'Triangle Facets',
          value: triangles.toLocaleString(),
          unit: 'Δ',
          interpretation: `${s.wireframe.mode} topology`,
        },
        {
          label: 'Z-Elevation Scale',
          value: (s.wireframe.relief * 100).toFixed(0),
          unit: 'mm',
          interpretation: s.wireframe.invertRelief ? 'Inverted cavity heightmap' : 'Standard luminance extrusion',
        },
        {
          label: 'Sobel Edge Cutoff',
          value: `${Math.round(s.wireframe.edgeThreshold * 100)}`,
          unit: '%',
          interpretation: 'Gradient magnitude filter',
        },
      ];
    }

    case 'stained-glass': {
      const kIc = (0.75 * s.glass.impactForce).toFixed(2);
      const crackSpeed = Math.round(1150 + s.glass.impactForce * 420);
      return [
        {
          label: 'Stress Intensity',
          value: kIc,
          unit: 'MPa·√m',
          interpretation: Number(kIc) > 0.75 ? 'Exceeds silica K_Ic (0.75)' : 'Near elastic fracture threshold',
          tone: Number(kIc) > 1.0 ? 'caution' : 'accent',
        },
        {
          label: 'Fracture Velocity',
          value: crackSpeed.toLocaleString(),
          unit: 'm/s',
          interpretation: 'Supersonic brittle crack tip',
        },
        {
          label: 'Voronoi Glass Panes',
          value: `${Math.round(s.glass.paneDensity)}`,
          unit: 'cells',
          interpretation: `Lead came ${s.glass.leadWidth.toFixed(1)} mm H-channel`,
        },
        {
          label: 'Failure Mode',
          value: s.glass.breakMode.replace('-', ' '),
          interpretation: `Branch factor ${s.glass.crackBranching.toFixed(1)}×`,
        },
      ];
    }

    case 'boids': {
      const polarization = Math.min(
        0.99,
        Math.max(0.18, 0.35 + s.boids.alignment * 0.32 - s.boids.separation * 0.06),
      );
      const swimBls = (s.boids.speed * 2.4).toFixed(1);
      return [
        {
          label: 'Polarization (Φ)',
          value: polarization.toFixed(2),
          interpretation:
            polarization > 0.78
              ? 'Coherent polarized stream'
              : polarization > 0.52
                ? 'Dynamic schooling'
                : 'Disordered swarm',
          tone: 'accent',
        },
        {
          label: 'School Size',
          value: `${Math.round(s.boids.count)}`,
          unit: 'agents',
          interpretation: `Species: ${s.boids.species}`,
        },
        {
          label: 'Mean Swim Speed',
          value: swimBls,
          unit: 'BL/s',
          interpretation: 'Body lengths per second',
        },
        {
          label: 'Cohesion / Align',
          value: `${s.boids.cohesion.toFixed(1)} : ${s.boids.alignment.toFixed(1)}`,
          interpretation: `Mode: ${s.boids.cursorMode}`,
        },
      ];
    }

    case 'aurora': {
      const storm = classifyNoaaStormScale(s.aurora.kpIndex);
      const dominantLine =
        s.aurora.oxygenRedMix > 0.7
          ? { val: '630.0', alt: '240–350 km O(¹D) Red' }
          : s.aurora.nitrogenVioletMix > 0.7
            ? { val: '427.8', alt: '90–105 km N₂⁺ Violet' }
            : { val: '557.7', alt: '105–150 km O(¹S) Green' };
      const dynamicPressureNpa = (0.000018 * s.aurora.solarWind * s.aurora.solarWind).toFixed(1);
      return [
        {
          label: 'NOAA Storm Scale',
          value: storm.scale,
          unit: `Kp ${s.aurora.kpIndex.toFixed(0)}`,
          interpretation: storm.latitude,
          tone: storm.tone,
        },
        {
          label: 'Solar Wind Speed',
          value: `${Math.round(s.aurora.solarWind)}`,
          unit: 'km/s',
          interpretation: `Dynamic pressure ~${dynamicPressureNpa} nPa`,
        },
        {
          label: 'Peak Emission Line',
          value: dominantLine.val,
          unit: 'nm',
          interpretation: dominantLine.alt,
          tone: 'accent',
        },
        {
          label: 'Magnetospheric Form',
          value: s.aurora.species.toUpperCase(),
          interpretation: s.aurora.showLakeReflection ? 'Arctic horizon + water mirror' : 'Zenith sky view',
        },
      ];
    }

    case 'low-poly': {
      const faces = 20 * Math.pow(4, Math.round(s.lowPoly.subdivision));
      const seismicMw = (4.2 + s.lowPoly.shatterForce * 2.1).toFixed(1);
      return [
        {
          label: 'Faceted Triangles',
          value: faces.toLocaleString(),
          unit: 'Δ',
          interpretation: `Subdivision level ${s.lowPoly.subdivision}`,
          tone: 'accent',
        },
        {
          label: 'Seismic Impulse',
          value: `M${seismicMw}`,
          unit: 'Mw',
          interpretation: 'Click mesh to fracture crust',
          tone: s.lowPoly.shatterForce > 1.4 ? 'caution' : 'nominal',
        },
        {
          label: 'Terrain Relief',
          value: `${Math.round(s.lowPoly.relief * 2800)}`,
          unit: 'm',
          interpretation: `Biome: ${s.lowPoly.biome}`,
        },
        {
          label: 'Surface Finish',
          value: s.lowPoly.finish,
          interpretation: s.lowPoly.wireframeOverlay ? 'Edge topology overlay ON' : 'Flat-normal Lambertian',
        },
      ];
    }

    case 'origami': {
      const lesson = getOrigamiLesson(s.origami.lessonId);
      const totalSteps = lesson.steps.length;
      const stepNum = Math.min(totalSteps, s.origami.currentStep + 1);
      const angleDeg = Math.round(s.origami.stepProgress * 180);
      const thicknessUm = Math.round(s.origami.paperGsm * 1.18);
      return [
        {
          label: 'Active Crease Step',
          value: `${stepNum} / ${totalSteps}`,
          interpretation: lesson.label,
          tone: 'accent',
        },
        {
          label: 'Dihedral Fold Angle',
          value: `${angleDeg}°`,
          unit: '0–180°',
          interpretation: s.origami.autoTeach ? 'Auto-teaching active' : 'Manual angle inspection',
        },
        {
          label: 'Paper Stock Weight',
          value: `${Math.round(s.origami.paperGsm)}`,
          unit: 'GSM',
          interpretation: `Caliper ~${thicknessUm} µm · ${s.origami.sheetCount} sheet${s.origami.sheetCount > 1 ? 's' : ''}`,
        },
        {
          label: 'Kawasaki Invariant',
          value: '180.0°',
          interpretation: 'Flat-foldable alternating sum',
          tone: 'nominal',
        },
      ];
    }

    case 'voronoi': {
      const n = Math.round(s.voronoi.cellCount);
      const avgCellArea = Math.round((960 * 600) / Math.max(1, n));
      const eulerEdges = Math.round(3 * n - 6);
      return [
        {
          label: 'Voronoi Seed Sites',
          value: `${n}`,
          unit: 'cells',
          interpretation: `~${eulerEdges} dual Delaunay edges`,
          tone: 'accent',
        },
        {
          label: 'Mean Cell Area',
          value: avgCellArea.toLocaleString(),
          unit: 'px²',
          interpretation: `Style: ${s.voronoi.style}`,
        },
        {
          label: 'Corner Fillet',
          value: `${Math.round(s.voronoi.filletRadius * 100)}`,
          unit: '%',
          interpretation: s.voronoi.filletRadius > 0.3 ? 'Organic trabecular rounding' : 'Sharp polygonal facets',
        },
        {
          label: 'Kinematic Field',
          value: s.voronoi.motion,
          interpretation: `Source: ${s.voronoi.preset}`,
        },
      ];
    }

    case 'kaleidoscope': {
      const n = Math.max(4, Math.round(s.kaleido.segments));
      const wedgeDeg = (360 / (2 * n)).toFixed(1);
      const rpm = (Math.abs(s.kaleido.rotationSpeed) * 9.55).toFixed(1);
      return [
        {
          label: 'Symmetry Group',
          value: `D${n}`,
          unit: `${2 * n}×`,
          interpretation: `${n} rotations + ${n} mirror planes`,
          tone: 'accent',
        },
        {
          label: 'Mirror Wedge Angle',
          value: `${wedgeDeg}°`,
          interpretation: `Mode: ${s.kaleido.mirrorMode}`,
        },
        {
          label: 'Chromatic Dispersion',
          value: `${Math.round(s.kaleido.dispersion * 100)}`,
          unit: '%',
          interpretation: s.kaleido.dispersion > 0.6 ? 'Strong crown-glass prism split' : 'Subtle spectral rim',
        },
        {
          label: 'Barrel Rotation',
          value: rpm,
          unit: 'RPM',
          interpretation: `Source: ${s.kaleido.sourceMode}`,
        },
      ];
    }

    case 'spirograph': {
      const R = Math.round(s.spiro.ringTeeth);
      const r = Math.round(s.spiro.gearTeeth);
      const g = gcd(R, r);
      const petals = R / g;
      const turns = r / g;
      return [
        {
          label: 'Exact Petal Count',
          value: `${petals}`,
          unit: 'lobes',
          interpretation: `R / gcd(${R}, ${r}) = ${R} / ${g}`,
          tone: 'accent',
        },
        {
          label: 'Closure Revolutions',
          value: `${turns}`,
          unit: 'turns',
          interpretation: `Reduced gear ratio ${petals}:${turns}`,
        },
        {
          label: 'Pen Offset Ratio',
          value: s.spiro.penOffset.toFixed(2),
          unit: 'd/r',
          interpretation: s.spiro.penOffset > 1 ? 'External loops (d > r)' : 'Inscribed cusps (d ≤ r)',
        },
        {
          label: 'Roulette Geometry',
          value: s.spiro.curveType === 'epitrochoid' ? 'Epitrochoid' : 'Hypotrochoid',
          interpretation: `${s.spiro.penCount} active stylus${s.spiro.penCount > 1 ? 'es' : ''}`,
        },
      ];
    }

    case 'fireworks': {
      const specMap: Record<
        FireworksSettings['chemPalette'],
        { lambda: number; ion: string; tempK: number }
      > = {
        festival: { lambda: 589, ion: 'Sr²⁺ · Ba²⁺ · Cu⁺', tempK: 2250 },
        'strontium-gold': { lambda: 650, ion: 'SrCO₃ Red (650 nm)', tempK: 2150 },
        'copper-cobalt': { lambda: 450, ion: 'CuCl Blue (450 nm)', tempK: 1680 },
        'barium-emerald': { lambda: 524, ion: 'BaCl₂ Green (524 nm)', tempK: 2100 },
        'kamuro-gold': { lambda: 589, ion: 'Na⁺ / Fe Carbon Gold', tempK: 2400 },
        'titanium-ice': { lambda: 486, ion: 'Ti / Mg Broad White', tempK: 2850 },
      };
      const spec = specMap[s.fireworks.chemPalette] ?? specMap.festival;
      const photonEv = (1239.84 / spec.lambda).toFixed(2);
      const peakAlt = Math.round(145 / Math.max(0.4, s.fireworks.gravity));
      return [
        {
          label: 'Emission Line (λ)',
          value: `${spec.lambda}`,
          unit: 'nm',
          interpretation: spec.ion,
          tone: 'accent',
        },
        {
          label: 'Photon Energy',
          value: photonEv,
          unit: 'eV',
          interpretation: 'E = hc / λ quantum drop',
        },
        {
          label: 'Star Flame Temp',
          value: spec.tempK.toLocaleString(),
          unit: 'K',
          interpretation: `Caliber: ${Math.round(s.fireworks.caliber)} stars/shell`,
        },
        {
          label: 'Burst Apex Altitude',
          value: `${peakAlt}`,
          unit: 'm',
          interpretation: `Shell: ${s.fireworks.shellType}`,
        },
      ];
    }

    case 'smoke': {
      const reynolds = Math.round(s.smoke.windSpeed * s.smoke.obstacleScale * 135);
      const flowRegime =
        reynolds < 55
          ? 'Laminar Creeping Flow'
          : reynolds < 240
            ? 'Kármán Vortex Street'
            : 'Turbulent Shear Wake';
      const strouhalHz = (0.2 * s.smoke.windSpeed * 2.1 / Math.max(0.4, s.smoke.obstacleScale)).toFixed(2);
      return [
        {
          label: 'Reynolds Number',
          value: `${reynolds}`,
          unit: 'Re',
          interpretation: flowRegime,
          tone: reynolds >= 240 ? 'caution' : 'accent',
        },
        {
          label: 'Vortex Shedding',
          value: strouhalHz,
          unit: 'Hz',
          interpretation: 'Strouhal St ≈ 0.20 cylinder law',
        },
        {
          label: 'Tunnel Airspeed',
          value: (s.smoke.windSpeed * 12).toFixed(1),
          unit: 'm/s',
          interpretation:
            s.smoke.flowMode === 'airfoil-tunnel'
              ? `Airfoil AoA ${s.smoke.airfoilAngle > 0 ? '+' : ''}${s.smoke.airfoilAngle}°`
              : `Mode: ${s.smoke.flowMode}`,
        },
        {
          label: 'Vorticity Curl',
          value: s.smoke.vorticity.toFixed(1),
          interpretation: `Buoyancy lift ${s.smoke.buoyancy.toFixed(1)}×`,
        },
      ];
    }

    case 'isometric-city': {
      const h = Math.floor(s.city.timeOfDay) % 24;
      const m = Math.round((s.city.timeOfDay - Math.floor(s.city.timeOfDay)) * 60) % 60;
      const clock = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const far = (s.city.skylineScale * 4.2).toFixed(1);
      const popK = Math.round(s.city.skylineScale * 48 + s.city.trafficDensity * 14);
      const daylightPhase =
        h >= 6 && h < 10
          ? 'Morning Low Sun'
          : h >= 10 && h < 16
            ? 'Midday Zenith'
            : h >= 16 && h < 19
              ? 'Golden Hour Shadow'
              : 'Nocturnal Illumination';
      return [
        {
          label: 'Solar Local Time',
          value: clock,
          interpretation: daylightPhase,
          tone: 'accent',
        },
        {
          label: 'Floor Area Ratio',
          value: `${far}`,
          unit: 'FAR',
          interpretation: s.city.skylineScale > 1.25 ? 'High-density core' : 'Mid-rise mixed zoning',
        },
        {
          label: 'Est. District Pop.',
          value: `${popK}k`,
          unit: 'res.',
          interpretation: `Transit load ${Math.round(s.city.trafficDensity * 100)}%`,
        },
        {
          label: 'Active Build Tool',
          value: s.city.buildTool,
          interpretation: 'Click any block to re-zone',
        },
      ];
    }

    case 'reaction-diffusion': {
      const regime = classifyGrayScottRegime(s.rd.feed, s.rd.kill);
      const ratio = (s.rd.du / Math.max(0.05, s.rd.dv)).toFixed(2);
      return [
        {
          label: 'Phase Regime',
          value: regime,
          interpretation: 'Pearson (F, k) classification',
          tone: 'accent',
        },
        {
          label: 'Feed Rate (F)',
          value: s.rd.feed.toFixed(4),
          interpretation: 'Nutrient reagent U inflow',
        },
        {
          label: 'Kill Rate (k)',
          value: s.rd.kill.toFixed(4),
          interpretation: 'Activator V decay constant',
        },
        {
          label: 'Diffusion Ratio',
          value: `${ratio} : 1`,
          unit: 'Du/Dv',
          interpretation: 'Turing instability requires Du > Dv',
          tone: Number(ratio) > 1.5 ? 'nominal' : 'caution',
        },
      ];
    }

    case 'water-ripples': {
      const speedCms = (s.water.waveSpeed * 95).toFixed(1);
      const wavelengthMm = (Number(speedCms) * 10 / Math.max(0.8, s.water.oscFrequency)).toFixed(1);
      const halfLifeSec = (Math.log(0.5) / Math.log(Math.min(0.999, s.water.damping)) / 60).toFixed(2);
      return [
        {
          label: 'Wave Phase Speed',
          value: speedCms,
          unit: 'cm/s',
          interpretation: 'Capillary-gravity dispersion',
          tone: 'accent',
        },
        {
          label: 'Wavelength (λ)',
          value: wavelengthMm,
          unit: 'mm',
          interpretation: `Drive freq ${s.water.oscFrequency.toFixed(1)} Hz`,
        },
        {
          label: 'Decay Half-Life',
          value: halfLifeSec,
          unit: 's',
          interpretation: `Viscous damping ${s.water.damping.toFixed(3)}`,
        },
        {
          label: 'Optical Refraction',
          value: `${s.water.refraction.toFixed(1)}×`,
          interpretation: `Tank: ${s.water.mode.replace('-', ' ')}`,
        },
      ];
    }

    case 'slime-mold': {
      const halfLifeSec = (Math.log(0.5) / Math.log(Math.min(0.995, s.slime.decayRate)) / 60).toFixed(2);
      const regime =
        s.slime.decayRate < 0.92
          ? 'Aggressive Vein Pruning'
          : s.slime.sensorAngleDeg > 45
            ? 'Wide Foraging Mesh'
            : 'Balanced Vascular Routing';
      return [
        {
          label: 'Motile Fronts',
          value: s.slime.agentCount.toLocaleString(),
          unit: 'agents',
          interpretation: regime,
          tone: 'accent',
        },
        {
          label: 'Sensor Cone',
          value: `±${Math.round(s.slime.sensorAngleDeg)}°`,
          unit: `${Math.round(s.slime.sensorDist)} px`,
          interpretation: 'Chemoattractant gradient probe',
        },
        {
          label: 'Trail Half-Life',
          value: halfLifeSec,
          unit: 's',
          interpretation: 'Evaporation prunes dead ends',
        },
        {
          label: 'Active Bio-Tool',
          value: s.slime.tool === 'food' ? 'Oat Nutrients' : s.slime.tool === 'repellent' ? 'UV Barrier' : 'Spore Drop',
          interpretation: 'Click petri dish to intervene',
        },
      ];
    }

    case 'starfield-warp': {
      const rel = computeRelativisticMetrics(s.starfield.warpFactor);
      return [
        {
          label: 'Velocity (β = v/c)',
          value: `${(rel.beta * 100).toFixed(1)}%`,
          unit: 'c',
          interpretation: rel.regime,
          tone: rel.beta >= 0.85 ? 'caution' : 'accent',
        },
        {
          label: 'Lorentz Factor (γ)',
          value: `${rel.gamma.toFixed(2)}×`,
          interpretation: `1 s ship = ${rel.gamma.toFixed(2)} s Earth`,
          tone: 'accent',
        },
        {
          label: 'Doppler Blueshift',
          value: `${rel.dopplerFactor.toFixed(2)}×`,
          unit: 'ν′/ν',
          interpretation: s.starfield.dopplerShift > 0.5 ? 'Forward spectral compression' : 'Subtle chromatic shift',
        },
        {
          label: 'Deep Space Sector',
          value: s.starfield.sector.replace('-', ' '),
          interpretation: `${Math.round(s.starfield.starCount)} Gaia catalog stars`,
        },
      ];
    }

    case 'infinite-tunnel': {
      const symmetry =
        s.tunnel.shape === 'octagon'
          ? '8-Fold'
          : s.tunnel.shape === 'hex-matrix'
            ? '6-Fold'
            : s.tunnel.shape === 'triangle-prism'
              ? '3-Fold'
              : 'Continuous S¹';
      const curvatureRadius = (1 / Math.max(0.08, s.tunnel.curvature)).toFixed(2);
      return [
        {
          label: 'Axial Velocity',
          value: `${s.tunnel.speed >= 0 ? '+' : ''}${s.tunnel.speed.toFixed(2)}`,
          unit: 'z/s',
          interpretation: s.tunnel.speed < 0 ? 'Reverse geodesic flow' : 'Forward throat transit',
          tone: 'accent',
        },
        {
          label: 'Throat Curvature',
          value: curvatureRadius,
          unit: 'r₀',
          interpretation: s.tunnel.curvature < 0.2 ? 'Straight beamline axis' : 'Curved non-Euclidean bend',
        },
        {
          label: 'Frame-Drag Twist',
          value: `${s.tunnel.twist.toFixed(2)}`,
          unit: 'rad/z',
          interpretation: 'Spiral torsion per depth slice',
        },
        {
          label: 'Manifold Section',
          value: symmetry,
          interpretation: `${Math.round(s.tunnel.ringCount)} longitudinal depth rings`,
        },
      ];
    }
  }
}
