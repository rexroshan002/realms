import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Aperture,
  BookOpen,
  Building2,
  Compass,
  Download,
  Droplets,
  Fish,
  Flame,
  FlaskConical,
  Grid3X3,
  Hammer,
  Hand,
  Layers,
  Maximize2,
  Minimize2,
  Mountain,
  Orbit,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  Terminal,
  Trash2,
  Upload,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import { ChemicalIndexDrawer } from './ChemicalIndexDrawer';
import { LabResearchDeck } from './LabResearchDeck';
import { getChemistryReference } from '../lab/modules/chemistryReference';
import {
  computeLabInstruments,
  getResearchLabSpec,
  type GuidedLabExperiment,
} from '../lab/modules/researchLabSpecs';
import { CHAPTERS, type ChapterStyleId } from '../data/chapters';
import { createDefaultLabParams, type LabParams } from '../lab/config';
import { type PointerState } from '../lab/renderers';
import {
  applyInkTool,
  CHEMICAL_COUNT,
  createDefaultInkSettings,
  createInkSimState,
  inspectInkCell,
  renderInkLab,
  stepInkPhysics,
  triggerAlchemyExperiment,
  triggerInkPreset,
  triggerReactionPair,
  type InkCellProbe,
  type InkPresetId,
  type InkSettings,
  type InkSimState,
  type ReactionLogItem,
} from '../lab/modules/inkPhysics';
import { InkLabControls } from './InkLabControls';
import {
  createDefaultMatrixSettings,
  createMatrixSimState,
  MATRIX_THEMES,
  stepAndRenderMatrix,
  triggerMatrixEmp,
  type MatrixCharset,
  type MatrixSettings,
  type MatrixSimState,
} from '../lab/modules/matrixEngine';
import {
  CHROME_ENVS,
  createChromeOrbState,
  createDefaultChromeSettings,
  touchChromeOrb3D,
  type ChromeEnvId,
  type ChromeOrbSettings,
  type ChromeOrbState,
} from '../lab/modules/chromeOrbPhysics';
import {
  buildProceduralWireframeField,
  buildWireframeFieldFromImage,
  createDefaultWireframeSettings,
  createWireframeViewState,
  renderWireframeLab,
  WIREFRAME_INKS,
  WIREFRAME_SPECIMENS,
  type WireframeInkId,
  type WireframeMode,
  type WireframeSettings,
  type WireframeSpecimenId,
  type WireframeViewState,
} from '../lab/modules/wireframeProcessor';
import {
  buildStainedGlassState,
  createDefaultStainedGlassSettings,
  GLASS_TEMPLATES,
  healStainedGlass,
  renderStainedGlassLab,
  stepStainedGlassPhysics,
  strikeStainedGlass,
  type GlassBreakMode,
  type GlassTemplateId,
  type StainedGlassSettings,
  type StainedGlassState,
} from '../lab/modules/stainedGlassEngine';
import {
  createBoidsSimState,
  createDefaultBoidsSettings,
  dropBoidsPellet,
  renderBoidsLab,
  spawnRipple,
  stepBoidsPhysics,
  type BoidsSettings,
  type BoidsSimState,
} from '../lab/modules/boidsLab';
import {
  AURORA_SPECIES,
  createAuroraState,
  createDefaultAuroraSettings,
  renderAuroraLab,
  stepAuroraState,
  triggerAuroraSubstorm,
  type AuroraSettings,
  type AuroraState,
} from '../lab/modules/auroraLab';
import {
  createDefaultLowPolySettings,
  type LowPolySettings,
} from '../lab/modules/lowPolyLab';
import {
  createDefaultOrigamiSettings,
  getOrigamiLesson,
  ORIGAMI_CONTROL_COUNT,
  type OrigamiSettings,
} from '../lab/modules/origamiLab';
import {
  buildPresetVoronoiField,
  buildVoronoiFieldFromImageData,
  createDefaultVoronoiSettings,
  createVoronoiSimState,
  relaxVoronoiSites,
  renderVoronoiLab,
  stepVoronoiState,
  type VoronoiImageField,
  type VoronoiSettings,
  type VoronoiSimState,
} from '../lab/modules/voronoiLab';
import { ChromeOrb3D } from './ChromeOrb3D';
import { LowPoly3D } from './LowPoly3D';
import { Origami3D } from './Origami3D';
import { OrigamiLabControls } from './OrigamiLabControls';
import {
  AuroraLabControls,
  BoidsLabControls,
  LowPolyLabControls,
  VoronoiLabControls,
} from './LabModuleControlsExtra';
import {
  addKaleidoStroke,
  createDefaultKaleidoSettings,
  createKaleidoGems,
  createKaleidoState,
  renderKaleidoLab,
  stepKaleidoPhysics,
  tumbleKaleidoBarrel,
  type KaleidoSettings,
  type KaleidoSimState,
} from '../lab/modules/kaleidoscopeLab';
import {
  completeSpiroCurve,
  createDefaultSpiroSettings,
  createSpiroState,
  renderSpiroLab,
  stampSpiroLayer,
  stepSpiroState,
  type SpiroSettings,
  type SpiroSimState,
} from '../lab/modules/spirographLab';
import {
  createDefaultFireworksSettings,
  createFireworksState,
  launchFireworkShell,
  launchGrandFinale,
  renderFireworksLab,
  stepFireworksPhysics,
  type FireworksSettings,
  type FireworksSimState,
} from '../lab/modules/fireworksLab';
import {
  createDefaultSmokeSettings,
  createSmokeState,
  injectSmokeImpulse,
  renderSmokeLab,
  stepSmokePhysics,
  triggerSmokeVortexBurst,
  type SmokeSettings,
  type SmokeSimState,
} from '../lab/modules/smokeLab';
import {
  createDefaultIsometricCitySettings,
  type IsometricCitySettings,
} from '../lab/modules/isometricCityLab';
import { IsometricCity3D } from './IsometricCity3D';
import {
  createDefaultRdSettings,
  createReactionDiffusionState,
  paintReactionDish,
  renderReactionDiffusionLab,
  seedReactionDish,
  stepReactionDiffusion,
  type ReactionDiffusionSettings,
  type ReactionDiffusionState,
} from '../lab/modules/reactionDiffusionLab';
import {
  createDefaultWaterRipplesSettings,
  createWaterRipplesState,
  dropWaterRipple,
  renderWaterRipplesLab,
  stepWaterRipples,
  type WaterRipplesSettings,
  type WaterRipplesState,
} from '../lab/modules/waterRipplesLab';
import {
  applySlimeTool,
  createDefaultSlimeSettings,
  createSlimeMoldState,
  renderSlimeMoldLab,
  stepSlimeMold,
  type SlimeMoldSettings,
  type SlimeMoldState,
} from '../lab/modules/slimeMoldLab';
import {
  createDefaultStarfieldSettings,
  createStarfieldState,
  renderStarfieldLab,
  stepStarfieldPhysics,
  triggerHyperjump,
  type StarfieldSettings,
  type StarfieldSimState,
} from '../lab/modules/starfieldWarpLab';
import {
  createDefaultInfiniteTunnelSettings,
  createInfiniteTunnelState,
  fireTunnelResonancePulse,
  renderInfiniteTunnelLab,
  stepInfiniteTunnel,
  type InfiniteTunnelSettings,
  type InfiniteTunnelState,
} from '../lab/modules/infiniteTunnelLab';
import {
  FireworksLabControls,
  IsometricCityLabControls,
  KaleidoscopeLabControls,
  SmokeLabControls,
  SpirographLabControls,
} from './LabModuleControls11to15';
import {
  InfiniteTunnelLabControls,
  ReactionDiffusionLabControls,
  SlimeMoldLabControls,
  StarfieldWarpLabControls,
  WaterRipplesLabControls,
} from './LabModuleControls16to20';

interface ExperimentalLabProps {
  activeStyle: ChapterStyleId;
  onSelectStyle: (style: ChapterStyleId) => void;
  reducedMotion: boolean;
  onFullscreenChange?: (fullscreen: boolean) => void;
}

const FLAGSHIP_MODULES: readonly {
  id: ChapterStyleId;
  num: string;
  label: string;
  discipline: string;
  hint: string;
}[] = [
  {
    id: 'ink',
    num: '01',
    label: 'Ink Chemistry',
    discipline: `${CHEMICAL_COUNT} Chemicals`,
    hint: 'Click or drag to pour and mix reagents. Open Reference for formulas and 1-click live reactions.',
  },
  {
    id: 'matrix-rain',
    num: '02',
    label: 'Matrix Rain',
    discipline: 'Signal VFX',
    hint: 'Move your pointer to decrypt columns, or click to trigger an EMP wave.',
  },
  {
    id: 'chrome',
    num: '03',
    label: 'Chrome Orb',
    discipline: 'Ferrofluid 3D',
    hint: 'Press and drag directly on the orb to melt it; drag outside to orbit the 3D chamber.',
  },
  {
    id: 'wireframe',
    num: '04',
    label: 'Wireframe',
    discipline: '3D Topology',
    hint: 'Drag to orbit the 3D mesh, or upload any photo to convert it on a clean white studio stage.',
  },
  {
    id: 'stained-glass',
    num: '05',
    label: 'Stained Glass',
    discipline: 'Oxide Fracture',
    hint: 'Click anywhere on the glass to trigger realistic stress cracks, or upload your own image.',
  },
  {
    id: 'boids',
    num: '06',
    label: 'Boids',
    discipline: 'Fish Ecology',
    hint: 'Click the pond to drop food pellets and test schooling, vortex, or predator behaviors.',
  },
  {
    id: 'aurora',
    num: '07',
    label: 'Aurora',
    discipline: 'Ionosphere',
    hint: 'Move your pointer to shift the magnetic zenith, or trigger a geomagnetic substorm burst.',
  },
  {
    id: 'low-poly',
    num: '08',
    label: 'Low Poly',
    discipline: '3D Fracture',
    hint: 'Click the 3D landscape to detonate a seismic shatter, or drag to orbit the terrain.',
  },
  {
    id: 'origami',
    num: '09',
    label: 'Origami',
    discipline: `${ORIGAMI_CONTROL_COUNT} Controls`,
    hint: 'Follow animated fold arrows step by step and scrub fold angles across 1–5 paper sheets.',
  },
  {
    id: 'voronoi',
    num: '10',
    label: 'Voronoi',
    discipline: 'Parametric 2D',
    hint: 'Drag across the canvas to warp parametric cells, or upload any image to sample.',
  },
  {
    id: 'kaleidoscope',
    num: '11',
    label: 'Kaleidoscope',
    discipline: 'Optical Prism',
    hint: 'Drag to paint mirrored symmetry, click to tumble glass gems, or upload any photo.',
  },
  {
    id: 'spirograph',
    num: '12',
    label: 'Spirograph',
    discipline: 'Guilloché Lathe',
    hint: 'Adjust stator and rotor gear teeth, stamp ink layers, or complete the closed curve.',
  },
  {
    id: 'fireworks',
    num: '13',
    label: 'Fireworks',
    discipline: 'Flame Salts',
    hint: 'Click anywhere in the night sky to launch targeted shells and compare metal-salt colors.',
  },
  {
    id: 'smoke',
    num: '14',
    label: 'Smoke Plumes',
    discipline: 'Navier-Stokes',
    hint: 'Drag through the wind tunnel to swirl fluid vortices around cylinders and airfoils.',
  },
  {
    id: 'isometric-city',
    num: '15',
    label: 'Isometric City',
    discipline: '3D Metropolis',
    hint: 'Click any plot to build towers, spires, and parks, or drag to orbit the skyline.',
  },
  {
    id: 'reaction-diffusion',
    num: '16',
    label: 'Reaction Diff.',
    discipline: 'Gray-Scott PDE',
    hint: 'Paint activator chemical V directly into the petri dish and tune Feed (F) and Kill (k).',
  },
  {
    id: 'water-ripples',
    num: '17',
    label: 'Water Ripples',
    discipline: 'H₂O Wave Optics',
    hint: 'Click or drag the water for Kelvin wakes, or test Young’s Double-Slit wave interference.',
  },
  {
    id: 'slime-mold',
    num: '18',
    label: 'Slime Mold',
    discipline: 'Chemotaxis',
    hint: 'Click to drop oat food nodes or UV repellents and watch transport veins self-organize.',
  },
  {
    id: 'starfield-warp',
    num: '19',
    label: 'Starfield Warp',
    discipline: 'Relativistic',
    hint: 'Steer your heading with your pointer and click to engage a relativistic hyperjump.',
  },
  {
    id: 'infinite-tunnel',
    num: '20',
    label: 'Infinite Tunnel',
    discipline: '3D Wormhole',
    hint: 'Steer the tunnel curvature with your pointer and click to fire a resonance pulse ring.',
  },
] as const;

const BANK_TWO_IDS = new Set<ChapterStyleId>(FLAGSHIP_MODULES.slice(10).map((m) => m.id));
const THREE_D_STYLES = new Set<ChapterStyleId>(['chrome', 'low-poly', 'origami', 'isometric-city']);

interface SliderRowProps {
  id: string;
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  accent?: 'amber' | 'teal' | 'light';
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  id,
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  accent = 'amber',
  onChange,
}) => {
  const accentClass =
    accent === 'teal'
      ? 'text-[#0051c3]'
      : accent === 'light'
        ? 'text-[#0b1220]'
        : 'text-[#b84e05]';

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium text-slate-700">
          {label}
        </label>
        <span className={`font-mono text-xs font-semibold tabular-nums ${accentClass}`}>
          {valueLabel}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="lab-slider mt-2"
      />
    </div>
  );
};

export const ExperimentalLab: React.FC<ExperimentalLabProps> = ({
  activeStyle,
  onSelectStyle,
  reducedMotion,
  onFullscreenChange,
}) => {
  const [params, setParams] = useState<LabParams>(() => ({
    ...createDefaultLabParams(activeStyle),
    paused: reducedMotion,
  }));
  const [telemetry, setTelemetry] = useState<string>('READY');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activeBank, setActiveBank] = useState<0 | 1>(() => (BANK_TWO_IDS.has(activeStyle) ? 1 : 0));
  const [isChemIndexOpen, setIsChemIndexOpen] = useState<boolean>(false);
  const [hoveredChemTab, setHoveredChemTab] = useState<ChapterStyleId | null>(null);
  const [activeExperimentId, setActiveExperimentId] = useState<string | null>(null);

  // Module 01: Ink / 218-Chemical Physical Chemistry Lab + Live Reactions
  const [inkSettings, setInkSettings] = useState<InkSettings>(() => createDefaultInkSettings());
  const [inkProbe, setInkProbe] = useState<InkCellProbe | null>(null);
  const [inkReactionLog, setInkReactionLog] = useState<ReactionLogItem[]>([]);
  // Module 02: Matrix Rain Hacker & VFX Deck
  const [matrixSettings, setMatrixSettings] = useState<MatrixSettings>(() =>
    createDefaultMatrixSettings(),
  );
  // Module 03: True 3D Three.js Dark Chrome Orb
  const [chromeSettings, setChromeSettings] = useState<ChromeOrbSettings>(() =>
    createDefaultChromeSettings(),
  );
  // Module 04: Wireframe (pure white background)
  const [wireSettings, setWireSettings] = useState<WireframeSettings>(() =>
    createDefaultWireframeSettings(),
  );
  const [wireUploadName, setWireUploadName] = useState<string>('');
  const [wireVersion, setWireVersion] = useState<number>(0);

  // Module 05: Stained Glass + Natural Fracture
  const [glassSettings, setGlassSettings] = useState<StainedGlassSettings>(() =>
    createDefaultStainedGlassSettings(),
  );
  const [glassUploadName, setGlassUploadName] = useState<string>('');
  const [glassVersion, setGlassVersion] = useState<number>(0);

  // Module 06: Articulated Boids Fish & Creature Ecosystem
  const [boidsSettings, setBoidsSettings] = useState<BoidsSettings>(() =>
    createDefaultBoidsSettings(),
  );
  // Module 07: Authentic Night Aurora Species Explorer
  const [auroraSettings, setAuroraSettings] = useState<AuroraSettings>(() =>
    createDefaultAuroraSettings(),
  );
  // Module 08: 3D Three.js Low Poly World & Seismic Fracture
  const [lowPolySettings, setLowPolySettings] = useState<LowPolySettings>(() =>
    createDefaultLowPolySettings(),
  );
  const [lowPolyShatterTrigger, setLowPolyShatterTrigger] = useState<number>(0);
  // Module 09: 3D Three.js Origami Teacher (1-5 Sheets, 30 Controls)
  const [origamiSettings, setOrigamiSettings] = useState<OrigamiSettings>(() =>
    createDefaultOrigamiSettings(),
  );
  // Module 10: Grasshopper Image-to-Voronoi Moving Parametric Art
  const [voronoiSettings, setVoronoiSettings] = useState<VoronoiSettings>(() =>
    createDefaultVoronoiSettings(),
  );
  const [voronoiUploadName, setVoronoiUploadName] = useState<string>('');
  const [voronoiVersion, setVoronoiVersion] = useState<number>(0);

  // Modules 11–20 Flagship States
  const [kaleidoSettings, setKaleidoSettings] = useState<KaleidoSettings>(() =>
    createDefaultKaleidoSettings(),
  );
  const [kaleidoUploadName, setKaleidoUploadName] = useState<string>('');
  const [spiroSettings, setSpiroSettings] = useState<SpiroSettings>(() =>
    createDefaultSpiroSettings(),
  );
  const [fireworksSettings, setFireworksSettings] = useState<FireworksSettings>(() =>
    createDefaultFireworksSettings(),
  );
  const [smokeSettings, setSmokeSettings] = useState<SmokeSettings>(() =>
    createDefaultSmokeSettings(),
  );
  const [citySettings, setCitySettings] = useState<IsometricCitySettings>(() =>
    createDefaultIsometricCitySettings(),
  );
  const [rdSettings, setRdSettings] = useState<ReactionDiffusionSettings>(() =>
    createDefaultRdSettings(),
  );
  const [ripplesSettings, setRipplesSettings] = useState<WaterRipplesSettings>(() =>
    createDefaultWaterRipplesSettings(),
  );
  const [slimeSettings, setSlimeSettings] = useState<SlimeMoldSettings>(() =>
    createDefaultSlimeSettings(),
  );
  const [starfieldSettings, setStarfieldSettings] = useState<StarfieldSettings>(() =>
    createDefaultStarfieldSettings(),
  );
  const [tunnelSettings, setTunnelSettings] = useState<InfiniteTunnelSettings>(() =>
    createDefaultInfiniteTunnelSettings(),
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wireFileInputRef = useRef<HTMLInputElement | null>(null);
  const glassFileInputRef = useRef<HTMLInputElement | null>(null);
  const voronoiFileInputRef = useRef<HTMLInputElement | null>(null);
  const kaleidoFileInputRef = useRef<HTMLInputElement | null>(null);

  const paramsRef = useRef<LabParams>(params);
  const inkSettingsRef = useRef<InkSettings>(inkSettings);
  const matrixSettingsRef = useRef<MatrixSettings>(matrixSettings);
  const chromeSettingsRef = useRef<ChromeOrbSettings>(chromeSettings);
  const wireSettingsRef = useRef<WireframeSettings>(wireSettings);
  const glassSettingsRef = useRef<StainedGlassSettings>(glassSettings);
  const boidsSettingsRef = useRef<BoidsSettings>(boidsSettings);
  const auroraSettingsRef = useRef<AuroraSettings>(auroraSettings);
  const voronoiSettingsRef = useRef<VoronoiSettings>(voronoiSettings);
  const kaleidoSettingsRef = useRef<KaleidoSettings>(kaleidoSettings);
  const spiroSettingsRef = useRef<SpiroSettings>(spiroSettings);
  const fireworksSettingsRef = useRef<FireworksSettings>(fireworksSettings);
  const smokeSettingsRef = useRef<SmokeSettings>(smokeSettings);
  const rdSettingsRef = useRef<ReactionDiffusionSettings>(rdSettings);
  const ripplesSettingsRef = useRef<WaterRipplesSettings>(ripplesSettings);
  const slimeSettingsRef = useRef<SlimeMoldSettings>(slimeSettings);
  const starfieldSettingsRef = useRef<StarfieldSettings>(starfieldSettings);
  const tunnelSettingsRef = useRef<InfiniteTunnelSettings>(tunnelSettings);

  const inkStateRef = useRef<InkSimState | null>(null);
  const matrixStateRef = useRef<MatrixSimState | null>(null);
  const chromeStateRef = useRef<ChromeOrbState>(createChromeOrbState());
  const wireViewRef = useRef<WireframeViewState>(createWireframeViewState());
  const wireImageRef = useRef<HTMLImageElement | null>(null);
  const wireObjectUrlRef = useRef<string | null>(null);

  const glassStateRef = useRef<StainedGlassState | null>(null);
  const glassImageRef = useRef<HTMLImageElement | null>(null);
  const glassObjectUrlRef = useRef<string | null>(null);

  const boidsStateRef = useRef<BoidsSimState | null>(null);
  const auroraStateRef = useRef<AuroraState | null>(null);
  const voronoiStateRef = useRef<VoronoiSimState | null>(null);
  const voronoiCustomFieldRef = useRef<VoronoiImageField | null>(null);
  const voronoiBuiltKeyRef = useRef<string>('');

  const kaleidoStateRef = useRef<KaleidoSimState | null>(null);
  const kaleidoObjectUrlRef = useRef<string | null>(null);
  const spiroStateRef = useRef<SpiroSimState | null>(null);
  const fireworksStateRef = useRef<FireworksSimState | null>(null);
  const smokeStateRef = useRef<SmokeSimState | null>(null);
  const rdStateRef = useRef<ReactionDiffusionState | null>(null);
  const ripplesStateRef = useRef<WaterRipplesState | null>(null);
  const slimeStateRef = useRef<SlimeMoldState | null>(null);
  const starfieldStateRef = useRef<StarfieldSimState | null>(null);
  const tunnelStateRef = useRef<InfiniteTunnelState | null>(null);

  const pointerRef = useRef<PointerState & { down: boolean; lastX: number; lastY: number }>({
    x: 0,
    y: 0,
    active: false,
    pulse: 0,
    down: false,
    lastX: 0,
    lastY: 0,
  });
  const isVisibleRef = useRef<boolean>(true);
  const hudTimerRef = useRef<number>(0);

  // Sync incoming activeStyle prop when clicking "TEST IN LAB" from a chapter
  useEffect(() => {
    setParams((prev) => ({
      ...prev,
      style: activeStyle,
      paused: reducedMotion ? prev.paused : false,
    }));
    setActiveBank(BANK_TWO_IDS.has(activeStyle) ? 1 : 0);
  }, [activeStyle, reducedMotion]);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);
  useEffect(() => {
    inkSettingsRef.current = inkSettings;
  }, [inkSettings]);
  useEffect(() => {
    matrixSettingsRef.current = matrixSettings;
  }, [matrixSettings]);
  useEffect(() => {
    chromeSettingsRef.current = chromeSettings;
  }, [chromeSettings]);
  useEffect(() => {
    wireSettingsRef.current = wireSettings;
  }, [wireSettings]);
  useEffect(() => {
    glassSettingsRef.current = glassSettings;
  }, [glassSettings]);
  useEffect(() => {
    boidsSettingsRef.current = boidsSettings;
  }, [boidsSettings]);
  useEffect(() => {
    auroraSettingsRef.current = auroraSettings;
  }, [auroraSettings]);
  useEffect(() => {
    voronoiSettingsRef.current = voronoiSettings;
  }, [voronoiSettings]);
  useEffect(() => {
    kaleidoSettingsRef.current = kaleidoSettings;
  }, [kaleidoSettings]);
  useEffect(() => {
    spiroSettingsRef.current = spiroSettings;
  }, [spiroSettings]);
  useEffect(() => {
    fireworksSettingsRef.current = fireworksSettings;
  }, [fireworksSettings]);
  useEffect(() => {
    smokeSettingsRef.current = smokeSettings;
  }, [smokeSettings]);
  useEffect(() => {
    rdSettingsRef.current = rdSettings;
  }, [rdSettings]);
  useEffect(() => {
    ripplesSettingsRef.current = ripplesSettings;
  }, [ripplesSettings]);
  useEffect(() => {
    slimeSettingsRef.current = slimeSettings;
  }, [slimeSettings]);
  useEffect(() => {
    starfieldSettingsRef.current = starfieldSettings;
  }, [starfieldSettings]);
  useEffect(() => {
    tunnelSettingsRef.current = tunnelSettings;
  }, [tunnelSettings]);

  // Synchronize preset/mode resets for Modules 11, 16, 17, 18
  useEffect(() => {
    if (kaleidoStateRef.current) {
      kaleidoStateRef.current.gems = createKaleidoGems(kaleidoSettings.preset);
    }
  }, [kaleidoSettings.preset]);

  useEffect(() => {
    if (rdStateRef.current) {
      seedReactionDish(rdStateRef.current, 'center-cluster');
      stepReactionDiffusion(rdStateRef.current, rdSettingsRef.current, 900);
    }
  }, [rdSettings.preset]);

  useEffect(() => {
    if (ripplesStateRef.current) {
      ripplesStateRef.current = createWaterRipplesState(ripplesSettings);
    }
  }, [ripplesSettings.mode]);

  useEffect(() => {
    if (slimeStateRef.current) {
      slimeStateRef.current = createSlimeMoldState(slimeSettings);
    }
  }, [slimeSettings.preset, slimeSettings.agentCount]);

  useEffect(() => {
    return () => {
      if (wireObjectUrlRef.current) URL.revokeObjectURL(wireObjectUrlRef.current);
      if (glassObjectUrlRef.current) URL.revokeObjectURL(glassObjectUrlRef.current);
      if (kaleidoObjectUrlRef.current) URL.revokeObjectURL(kaleidoObjectUrlRef.current);
    };
  }, []);

  // Fullscreen keyboard escape, parent HUD sync & smooth scroll lock
  useEffect(() => {
    onFullscreenChange?.(isFullscreen);
    if (!isFullscreen) return;
    isVisibleRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen, onFullscreenChange]);

  // Load built-in image asset for Wireframe when an asset specimen is chosen
  useEffect(() => {
    const spec = WIREFRAME_SPECIMENS.find((s) => s.id === wireSettings.specimenId);
    if (!spec?.assetUrl) {
      if (wireSettings.specimenId !== 'custom') {
        wireImageRef.current = null;
        setWireVersion((v) => v + 1);
      }
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        wireImageRef.current = img;
        setWireVersion((v) => v + 1);
      }
    };
    img.src = spec.assetUrl;
    return () => {
      cancelled = true;
    };
  }, [wireSettings.specimenId]);

  // Load built-in image asset for Stained Glass when an asset template is chosen
  useEffect(() => {
    const tmpl = GLASS_TEMPLATES.find((t) => t.id === glassSettings.templateId);
    if (!tmpl?.assetUrl) {
      if (glassSettings.templateId !== 'custom') {
        glassImageRef.current = null;
        setGlassVersion((v) => v + 1);
      }
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        glassImageRef.current = img;
        setGlassVersion((v) => v + 1);
      }
    };
    img.src = tmpl.assetUrl;
    return () => {
      cancelled = true;
    };
  }, [glassSettings.templateId]);

  const ensureWireframeField = useCallback(() => {
    const ws = wireSettingsRef.current;
    const cols = ws.resolution;
    const rows = Math.max(16, Math.round(cols * 0.68));
    const key = `${ws.specimenId}:${cols}:${rows}:${ws.invertRelief}:${wireVersion}`;
    if (wireViewRef.current.fieldKey === key && wireViewRef.current.field) {
      return;
    }
    if (
      (ws.specimenId === 'custom' || ws.specimenId === 'origami-asset' || ws.specimenId === 'chrome-asset') &&
      wireImageRef.current &&
      wireImageRef.current.complete &&
      wireImageRef.current.naturalWidth > 0
    ) {
      const label =
        ws.specimenId === 'custom'
          ? wireUploadName || 'UPLOADED IMAGE'
          : (WIREFRAME_SPECIMENS.find((s) => s.id === ws.specimenId)?.name.toUpperCase() ?? 'SPECIMEN');
      wireViewRef.current.field = buildWireframeFieldFromImage(
        wireImageRef.current,
        cols,
        rows,
        ws.invertRelief,
        label,
      );
    } else {
      const procId = ws.specimenId === 'alpine-terrain' ? 'alpine-terrain' : 'torus-knot';
      wireViewRef.current.field = buildProceduralWireframeField(
        procId,
        cols,
        rows,
        ws.invertRelief,
      );
    }
    wireViewRef.current.fieldKey = key;
  }, [wireUploadName, wireVersion]);

  const ensureStainedGlass = useCallback(
    (width: number, height: number, force = false) => {
      const gs = glassSettingsRef.current;
      const label =
        gs.templateId === 'custom'
          ? glassUploadName || 'UPLOADED IMAGE'
          : (GLASS_TEMPLATES.find((t) => t.id === gs.templateId)?.name.toUpperCase() ?? 'FOX');
      const key = `${width}x${height}:${gs.paneDensity}:${gs.templateId}:${glassVersion}:${label}`;
      if (!force && glassStateRef.current && glassStateRef.current.builtKey === key) {
        return;
      }
      const img =
        gs.templateId === 'custom' || gs.templateId === 'stained-asset' || gs.templateId === 'origami-asset'
          ? glassImageRef.current
          : null;
      const built = buildStainedGlassState(width, height, gs, img, label);
      built.builtKey = key;
      glassStateRef.current = built;
    },
    [glassUploadName, glassVersion],
  );

  const ensureVoronoiState = useCallback(() => {
    const vs = voronoiSettingsRef.current;
    const isCustom = Boolean(voronoiCustomFieldRef.current);
    const key = `${isCustom ? 'custom' : vs.preset}:${vs.cellCount}:${voronoiVersion}`;
    if (voronoiStateRef.current && voronoiBuiltKeyRef.current === key) {
      return;
    }
    const field = voronoiCustomFieldRef.current ?? buildPresetVoronoiField(vs.preset);
    voronoiStateRef.current = createVoronoiSimState(vs, field);
    voronoiBuiltKeyRef.current = key;
  }, [voronoiVersion]);

  // Core 2D canvas renderer (Chrome 03, Low Poly 08, Origami 09 use dedicated Three.js WebGL components)
  const drawSingleFrame = useCallback(
    (dt: number, forceTelemetry = false) => {
      const current = paramsRef.current;
      const style = current.style;
      if (THREE_D_STYLES.has(style)) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;

      let nextTelemetry = '';

      if (style === 'ink') {
        if (!inkStateRef.current) {
          inkStateRef.current = createInkSimState(400, 240, false);
        }
        if (pointerRef.current.down && pointerRef.current.active) {
          const gx = Math.floor((pointerRef.current.x / Math.max(1, w)) * inkStateRef.current.cols);
          const gy = Math.floor((pointerRef.current.y / Math.max(1, h)) * inkStateRef.current.rows);
          applyInkTool(inkStateRef.current, gx, gy, gx, gy, inkSettingsRef.current);
        }
        stepInkPhysics(inkStateRef.current, dt, inkSettingsRef.current);
        renderInkLab(ctx, inkStateRef.current, w, h, inkSettingsRef.current.backdrop);
        nextTelemetry = `ATOMS ${inkStateRef.current.particleCount} · RXN ${inkStateRef.current.reactionCount} · ${Math.round(inkStateRef.current.avgTemp)}°C`;
      } else if (style === 'matrix-rain') {
        if (!matrixStateRef.current) {
          matrixStateRef.current = createMatrixSimState(w, h);
        }
        stepAndRenderMatrix(
          ctx,
          matrixStateRef.current,
          w,
          h,
          dt,
          matrixSettingsRef.current,
          pointerRef.current,
        );
        nextTelemetry = `STREAMS ${matrixStateRef.current.streams.length} · DECRYPTED ${matrixStateRef.current.decryptedCount}`;
      } else if (style === 'wireframe') {
        ensureWireframeField();
        renderWireframeLab(ctx, wireViewRef.current, w, h, dt, wireSettingsRef.current);
        const vc = wireViewRef.current.field?.vertexCount ?? 0;
        const bgTag = wireViewRef.current.field?.hasWhiteBg ? 'WHITE BG ISOLATED' : 'WHITE STUDIO';
        nextTelemetry = `VERTICES ${vc} · ${bgTag}`;
      } else if (style === 'stained-glass') {
        ensureStainedGlass(w, h);
        if (glassStateRef.current) {
          stepStainedGlassPhysics(glassStateRef.current, dt, glassSettingsRef.current);
          renderStainedGlassLab(ctx, glassStateRef.current, glassSettingsRef.current);
          nextTelemetry = `PANES ${glassStateRef.current.shards.length} · CRACKS ${glassStateRef.current.totalCracks} · SHATTERED ${glassStateRef.current.detachedCount}`;
        }
      } else if (style === 'boids') {
        if (!boidsStateRef.current) {
          boidsStateRef.current = createBoidsSimState(w, h, boidsSettingsRef.current.count);
        }
        boidsStateRef.current.width = w;
        boidsStateRef.current.height = h;
        stepBoidsPhysics(boidsStateRef.current, dt, boidsSettingsRef.current, pointerRef.current);
        renderBoidsLab(ctx, w, h, boidsStateRef.current, boidsSettingsRef.current, pointerRef.current);
        nextTelemetry = `SCHOOL ${boidsStateRef.current.agents.length} · PELLETS ${boidsStateRef.current.pellets.length} · FED ${boidsStateRef.current.eatenCount}`;
      } else if (style === 'aurora') {
        if (!auroraStateRef.current) {
          auroraStateRef.current = createAuroraState();
        }
        stepAuroraState(auroraStateRef.current, dt, auroraSettingsRef.current);
        renderAuroraLab(ctx, w, h, auroraStateRef.current, auroraSettingsRef.current, {
          nx: pointerRef.current.x / Math.max(1, w),
          ny: pointerRef.current.y / Math.max(1, h),
          active: pointerRef.current.active,
        });
        const spMeta = AURORA_SPECIES.find((s) => s.id === auroraSettingsRef.current.species);
        nextTelemetry = `KP ${auroraSettingsRef.current.kpIndex.toFixed(1)} · ${Math.round(auroraSettingsRef.current.solarWind)} KM/S · ${(spMeta?.label ?? 'AURORA').toUpperCase()}`;
      } else if (style === 'voronoi') {
        ensureVoronoiState();
        if (voronoiStateRef.current) {
          const normPtr = {
            x: pointerRef.current.x / Math.max(1, w),
            y: pointerRef.current.y / Math.max(1, h),
            active: pointerRef.current.active,
            down: pointerRef.current.down,
          };
          stepVoronoiState(voronoiStateRef.current, voronoiSettingsRef.current, dt, normPtr);
          const stats = renderVoronoiLab(
            ctx,
            w,
            h,
            voronoiStateRef.current,
            voronoiSettingsRef.current,
            normPtr,
          );
          nextTelemetry = `CELLS ${stats.cellCount} · AVG APERTURE ${Math.round(stats.avgAperture * 100)}% · ${voronoiStateRef.current.field.label.toUpperCase()}`;
        }
      } else if (style === 'kaleidoscope') {
        if (!kaleidoStateRef.current) {
          kaleidoStateRef.current = createKaleidoState(kaleidoSettingsRef.current.preset);
        }
        stepKaleidoPhysics(kaleidoStateRef.current, dt, kaleidoSettingsRef.current);
        renderKaleidoLab(ctx, w, h, kaleidoStateRef.current, kaleidoSettingsRef.current);
        nextTelemetry = `SYMMETRY D${kaleidoSettingsRef.current.segments} · GEMS ${kaleidoStateRef.current.gems.length} · ${kaleidoSettingsRef.current.sourceMode.toUpperCase()}`;
      } else if (style === 'spirograph') {
        if (!spiroStateRef.current) {
          spiroStateRef.current = createSpiroState(spiroSettingsRef.current);
        }
        stepSpiroState(spiroStateRef.current, dt, spiroSettingsRef.current);
        const spStats = renderSpiroLab(ctx, w, h, spiroStateRef.current, spiroSettingsRef.current);
        nextTelemetry = `RATIO ${spStats.ratioLabel} · ${spStats.completionPct}% ENGRAVED · ${spiroSettingsRef.current.penCount} STYLUS`;
      } else if (style === 'fireworks') {
        if (!fireworksStateRef.current) {
          fireworksStateRef.current = createFireworksState();
        }
        stepFireworksPhysics(fireworksStateRef.current, w, h, dt, fireworksSettingsRef.current);
        renderFireworksLab(ctx, w, h, fireworksStateRef.current, fireworksSettingsRef.current);
        nextTelemetry = `SHELLS ${fireworksStateRef.current.rockets.length} · STARS ${fireworksStateRef.current.stars.length} · ${fireworksSettingsRef.current.shellType.toUpperCase()}`;
      } else if (style === 'smoke') {
        if (!smokeStateRef.current) {
          smokeStateRef.current = createSmokeState();
        }
        const smStats = stepSmokePhysics(smokeStateRef.current, dt, smokeSettingsRef.current);
        renderSmokeLab(ctx, w, h, smokeStateRef.current, smokeSettingsRef.current);
        nextTelemetry = `VEL ${smStats.peakVelocity.toFixed(1)} · CURL ${smokeSettingsRef.current.vorticity.toFixed(1)} · ${smokeSettingsRef.current.flowMode.toUpperCase()}`;
      } else if (style === 'reaction-diffusion') {
        if (!rdStateRef.current) {
          rdStateRef.current = createReactionDiffusionState(rdSettingsRef.current);
        }
        const rdStats = stepReactionDiffusion(rdStateRef.current, rdSettingsRef.current);
        renderReactionDiffusionLab(ctx, w, h, rdStateRef.current, rdSettingsRef.current);
        nextTelemetry = `F ${rdSettingsRef.current.feed.toFixed(4)} · k ${rdSettingsRef.current.kill.toFixed(4)} · V-MASS ${Math.round(rdStats.meanV * 100)}%`;
      } else if (style === 'water-ripples') {
        if (!ripplesStateRef.current) {
          ripplesStateRef.current = createWaterRipplesState(ripplesSettingsRef.current);
        }
        const rpStats = stepWaterRipples(ripplesStateRef.current, dt, ripplesSettingsRef.current);
        renderWaterRipplesLab(ctx, w, h, ripplesStateRef.current, ripplesSettingsRef.current);
        nextTelemetry = `WAVE ENERGY ${(rpStats.waveEnergy * 100).toFixed(1)} · ${ripplesSettingsRef.current.mode.toUpperCase()}`;
      } else if (style === 'slime-mold') {
        if (!slimeStateRef.current) {
          slimeStateRef.current = createSlimeMoldState(slimeSettingsRef.current);
        }
        const slStats = stepSlimeMold(slimeStateRef.current, slimeSettingsRef.current);
        renderSlimeMoldLab(ctx, w, h, slimeStateRef.current, slimeSettingsRef.current);
        nextTelemetry = `AGENTS ${slimeStateRef.current.count} · NODES ${slStats.activeNodes} · TRAIL ${(slStats.meanTrail * 100).toFixed(0)}%`;
      } else if (style === 'starfield-warp') {
        if (!starfieldStateRef.current) {
          starfieldStateRef.current = createStarfieldState(starfieldSettingsRef.current.starCount);
        }
        const sfStats = stepStarfieldPhysics(
          starfieldStateRef.current,
          dt,
          starfieldSettingsRef.current,
          {
            nx: pointerRef.current.x / Math.max(1, w),
            ny: pointerRef.current.y / Math.max(1, h),
            active: pointerRef.current.active,
          },
        );
        renderStarfieldLab(ctx, w, h, starfieldStateRef.current, starfieldSettingsRef.current);
        nextTelemetry = `WARP ${sfStats.effectiveWarp.toFixed(2)} · STARS ${sfStats.starCount} · ${starfieldSettingsRef.current.sector.toUpperCase()}`;
      } else if (style === 'infinite-tunnel') {
        if (!tunnelStateRef.current) {
          tunnelStateRef.current = createInfiniteTunnelState();
        }
        const tnStats = stepInfiniteTunnel(
          tunnelStateRef.current,
          dt,
          tunnelSettingsRef.current,
          {
            nx: pointerRef.current.x / Math.max(1, w),
            ny: pointerRef.current.y / Math.max(1, h),
            active: pointerRef.current.active,
          },
        );
        renderInfiniteTunnelLab(ctx, w, h, tunnelStateRef.current, tunnelSettingsRef.current);
        nextTelemetry = `DEPTH ${tnStats.depthMeters}M · PULSES ${tnStats.activePulses} · ${tunnelSettingsRef.current.shape.toUpperCase()}`;
      }

      hudTimerRef.current += dt;
      if (forceTelemetry || hudTimerRef.current >= 0.2) {
        hudTimerRef.current = 0;
        setTelemetry(nextTelemetry);
        if (style === 'ink' && inkStateRef.current) {
          setInkReactionLog([...inkStateRef.current.reactionLog]);
        }
      }
    },
    [ensureStainedGlass, ensureVoronoiState, ensureWireframeField],
  );

  // Immediately re-render when switching style or changing static-heavy parameters
  useEffect(() => {
    if (THREE_D_STYLES.has(params.style)) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (params.style === 'matrix-rain' && matrixStateRef.current) {
      matrixStateRef.current.needsClear = true;
    }
    if (params.style === 'wireframe') {
      ensureWireframeField();
    }
    if (params.style === 'stained-glass') {
      ensureStainedGlass(canvas.width, canvas.height);
    }
    if (params.style === 'voronoi') {
      ensureVoronoiState();
    }
    for (let i = 0; i < 3; i += 1) {
      drawSingleFrame(0.016, i === 2);
    }
  }, [
    params.style,
    params.paletteId,
    inkSettings.backdrop,
    wireSettings,
    wireVersion,
    glassSettings.paneDensity,
    glassSettings.templateId,
    glassSettings.leadWidth,
    glassVersion,
    boidsSettings.species,
    auroraSettings.species,
    voronoiSettings,
    voronoiVersion,
    kaleidoSettings.segments,
    kaleidoSettings.sourceMode,
    kaleidoSettings.mirrorMode,
    kaleidoSettings.preset,
    spiroSettings.preset,
    spiroSettings.inkStyle,
    smokeSettings.flowMode,
    smokeSettings.visualMode,
    rdSettings.preset,
    rdSettings.palette,
    ripplesSettings.mode,
    ripplesSettings.bed,
    slimeSettings.preset,
    slimeSettings.palette,
    starfieldSettings.sector,
    tunnelSettings.shape,
    tunnelSettings.palette,
    isFullscreen,
    drawSingleFrame,
    ensureStainedGlass,
    ensureVoronoiState,
    ensureWireframeField,
  ]);

  // Size 2D canvas cleanly to container and manage visibility-aware rAF loop
  useEffect(() => {
    if (THREE_D_STYLES.has(params.style)) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!container || !canvas || !section) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const targetW = Math.max(320, Math.round(rect.width));
      const targetH = Math.max(260, Math.round(rect.height));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        matrixStateRef.current = createMatrixSimState(targetW, targetH);
        glassStateRef.current = null;
        if (boidsStateRef.current) {
          boidsStateRef.current.width = targetW;
          boidsStateRef.current.height = targetH;
        }
        for (let i = 0; i < 3; i += 1) {
          drawSingleFrame(0.016, i === 2);
        }
      }
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(container);

    let rafId = 0;
    let lastTs = performance.now();
    let loopActive = false;

    const tick = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.006, (now - lastTs) / 1000));
      lastTs = now;
      if (!isVisibleRef.current) {
        loopActive = false;
        return;
      }
      if (!paramsRef.current.paused) {
        drawSingleFrame(dt);
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoopIfNeeded = () => {
      if (!loopActive && isVisibleRef.current) {
        loopActive = true;
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    // Always kick off loop immediately so visible or fullscreen canvases never stall waiting on IO
    isVisibleRef.current = true;
    startLoopIfNeeded();

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting || isFullscreen;
        if (isVisibleRef.current) {
          startLoopIfNeeded();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(section);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [drawSingleFrame, params.style, isFullscreen]);

  const handleStyleChange = (nextStyle: ChapterStyleId) => {
    onSelectStyle(nextStyle);
    setParams((prev) => ({ ...prev, style: nextStyle }));
    setActiveBank(BANK_TWO_IDS.has(nextStyle) ? 1 : 0);
  };

  const handleReset = () => {
    const canvas = canvasRef.current;
    const w = canvas?.width ?? 760;
    const h = canvas?.height ?? 440;
    const st = paramsRef.current.style;

    if (st === 'ink') {
      setInkSettings(createDefaultInkSettings());
      inkStateRef.current = createInkSimState(400, 240, false);
      setInkProbe(null);
      setInkReactionLog([]);
    } else if (st === 'matrix-rain') {
      setMatrixSettings(createDefaultMatrixSettings());
      matrixStateRef.current = createMatrixSimState(w, h);
    } else if (st === 'chrome') {
      setChromeSettings(createDefaultChromeSettings());
      chromeStateRef.current = createChromeOrbState();
    } else if (st === 'wireframe') {
      setWireSettings(createDefaultWireframeSettings());
      wireViewRef.current = createWireframeViewState();
      setWireVersion((v) => v + 1);
    } else if (st === 'stained-glass') {
      setGlassSettings(createDefaultStainedGlassSettings());
      if (glassStateRef.current) healStainedGlass(glassStateRef.current);
      setGlassVersion((v) => v + 1);
    } else if (st === 'boids') {
      const def = createDefaultBoidsSettings();
      setBoidsSettings(def);
      boidsStateRef.current = createBoidsSimState(w, h, def.count);
    } else if (st === 'aurora') {
      setAuroraSettings(createDefaultAuroraSettings());
      auroraStateRef.current = createAuroraState();
    } else if (st === 'low-poly') {
      setLowPolySettings(createDefaultLowPolySettings());
    } else if (st === 'origami') {
      setOrigamiSettings(createDefaultOrigamiSettings());
    } else if (st === 'voronoi') {
      voronoiCustomFieldRef.current = null;
      setVoronoiUploadName('');
      setVoronoiSettings(createDefaultVoronoiSettings());
      voronoiBuiltKeyRef.current = '';
      setVoronoiVersion((v) => v + 1);
    } else if (st === 'kaleidoscope') {
      const def = createDefaultKaleidoSettings();
      setKaleidoSettings(def);
      setKaleidoUploadName('');
      kaleidoStateRef.current = createKaleidoState(def.preset);
    } else if (st === 'spirograph') {
      const def = createDefaultSpiroSettings();
      setSpiroSettings(def);
      spiroStateRef.current = createSpiroState(def);
    } else if (st === 'fireworks') {
      setFireworksSettings(createDefaultFireworksSettings());
      fireworksStateRef.current = createFireworksState();
    } else if (st === 'smoke') {
      setSmokeSettings(createDefaultSmokeSettings());
      smokeStateRef.current = createSmokeState();
    } else if (st === 'isometric-city') {
      setCitySettings(createDefaultIsometricCitySettings());
    } else if (st === 'reaction-diffusion') {
      const def = createDefaultRdSettings();
      setRdSettings(def);
      rdStateRef.current = createReactionDiffusionState(def);
    } else if (st === 'water-ripples') {
      const def = createDefaultWaterRipplesSettings();
      setRipplesSettings(def);
      ripplesStateRef.current = createWaterRipplesState(def);
    } else if (st === 'slime-mold') {
      const def = createDefaultSlimeSettings();
      setSlimeSettings(def);
      slimeStateRef.current = createSlimeMoldState(def);
    } else if (st === 'starfield-warp') {
      const def = createDefaultStarfieldSettings();
      setStarfieldSettings(def);
      starfieldStateRef.current = createStarfieldState(def.starCount);
    } else if (st === 'infinite-tunnel') {
      setTunnelSettings(createDefaultInfiniteTunnelSettings());
      tunnelStateRef.current = createInfiniteTunnelState();
    }

    setParams((p) => ({ ...p, paused: false }));
    requestAnimationFrame(() => drawSingleFrame(0.016, true));
  };

  const handleClearInkVessel = () => {
    inkStateRef.current = createInkSimState(400, 240, false);
    setInkProbe(null);
    setInkReactionLog([]);
    drawSingleFrame(0.016, true);
  };

  const handleTriggerInkPreset = (preset: InkPresetId) => {
    if (!inkStateRef.current) {
      inkStateRef.current = createInkSimState(400, 240, false);
    }
    triggerInkPreset(inkStateRef.current, preset);
    setParams((p) => ({ ...p, paused: false }));
    drawSingleFrame(0.016, true);
  };

  const handleTriggerInkReactionPair = (chemAId: string, chemBId: string) => {
    if (!inkStateRef.current) {
      inkStateRef.current = createInkSimState(400, 240, false);
    }
    triggerReactionPair(inkStateRef.current, chemAId, chemBId);
    setParams((p) => ({ ...p, paused: false }));
    for (let i = 0; i < 4; i += 1) {
      drawSingleFrame(0.016, i === 3);
    }
  };

  const handleWireframeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (wireObjectUrlRef.current) URL.revokeObjectURL(wireObjectUrlRef.current);
    const url = URL.createObjectURL(file);
    wireObjectUrlRef.current = url;
    const img = new Image();
    img.onload = () => {
      wireImageRef.current = img;
      setWireUploadName(file.name.slice(0, 24));
      setWireSettings((prev) => ({ ...prev, specimenId: 'custom' }));
      setWireVersion((v) => v + 1);
    };
    img.src = url;
    e.target.value = '';
  };

  const handleGlassImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (glassObjectUrlRef.current) URL.revokeObjectURL(glassObjectUrlRef.current);
    const url = URL.createObjectURL(file);
    glassObjectUrlRef.current = url;
    const img = new Image();
    img.onload = () => {
      glassImageRef.current = img;
      setGlassUploadName(file.name.slice(0, 24));
      setGlassSettings((prev) => ({ ...prev, templateId: 'custom' }));
      setGlassVersion((v) => v + 1);
    };
    img.src = url;
    e.target.value = '';
  };

  const handleVoronoiImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const sampleW = 160;
      const sampleH = 106;
      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext('2d');
      if (octx) {
        octx.fillStyle = '#ffffff';
        octx.fillRect(0, 0, sampleW, sampleH);
        const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const boxAspect = sampleW / sampleH;
        let dw = sampleW;
        let dh = sampleH;
        let dx = 0;
        let dy = 0;
        if (aspect > boxAspect) {
          dh = sampleW / aspect;
          dy = (sampleH - dh) * 0.5;
        } else {
          dw = sampleH * aspect;
          dx = (sampleW - dw) * 0.5;
        }
        octx.drawImage(img, dx, dy, dw, dh);
        const imgData = octx.getImageData(0, 0, sampleW, sampleH);
        voronoiCustomFieldRef.current = buildVoronoiFieldFromImageData(
          imgData.data,
          sampleW,
          sampleH,
          file.name.slice(0, 20),
        );
        setVoronoiUploadName(file.name.slice(0, 22));
        setVoronoiSettings((prev) => ({ ...prev, palette: 'source' }));
        voronoiBuiltKeyRef.current = '';
        setVoronoiVersion((v) => v + 1);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
    e.target.value = '';
  };

  const handleRelaxVoronoi = () => {
    ensureVoronoiState();
    if (voronoiStateRef.current) {
      relaxVoronoiSites(voronoiStateRef.current, 0.72);
      drawSingleFrame(0.016, true);
    }
  };

  const handleKaleidoImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (kaleidoObjectUrlRef.current) URL.revokeObjectURL(kaleidoObjectUrlRef.current);
    const url = URL.createObjectURL(file);
    kaleidoObjectUrlRef.current = url;
    const img = new Image();
    img.onload = () => {
      if (!kaleidoStateRef.current) {
        kaleidoStateRef.current = createKaleidoState(kaleidoSettingsRef.current.preset);
      }
      kaleidoStateRef.current.customImage = img;
      kaleidoStateRef.current.customImageName = file.name.slice(0, 22);
      setKaleidoUploadName(file.name.slice(0, 22));
      setKaleidoSettings((prev) => ({ ...prev, sourceMode: 'image' }));
      requestAnimationFrame(() => drawSingleFrame(0.016, true));
    };
    img.src = url;
    e.target.value = '';
  };

  const handleClearKaleidoPaint = () => {
    if (kaleidoStateRef.current) {
      kaleidoStateRef.current.strokes = [];
      drawSingleFrame(0.016, true);
    }
  };

  const handleStampSpiroLayer = () => {
    if (spiroStateRef.current) {
      stampSpiroLayer(spiroStateRef.current, spiroSettingsRef.current);
      drawSingleFrame(0.016, true);
    }
  };

  const handleReseedRd = (pattern: 'center-cluster' | 'scatter' | 'ring') => {
    if (!rdStateRef.current) {
      rdStateRef.current = createReactionDiffusionState(rdSettingsRef.current);
    }
    seedReactionDish(rdStateRef.current, pattern);
    stepReactionDiffusion(rdStateRef.current, rdSettingsRef.current, 320);
    drawSingleFrame(0.016, true);
  };

  const handleExportCanvasPng = (prefix: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `realms-${prefix}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasPoint(e);
    const dx = x - pointerRef.current.lastX;
    const dy = y - pointerRef.current.lastY;
    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.active = true;

    const canvas = canvasRef.current;
    const w = canvas?.width ?? 760;
    const h = canvas?.height ?? 440;
    const st = paramsRef.current.style;

    if (st === 'ink' && inkStateRef.current) {
      const x0 = Math.floor((pointerRef.current.lastX / Math.max(1, w)) * inkStateRef.current.cols);
      const y0 = Math.floor((pointerRef.current.lastY / Math.max(1, h)) * inkStateRef.current.rows);
      const x1 = Math.floor((x / Math.max(1, w)) * inkStateRef.current.cols);
      const y1 = Math.floor((y / Math.max(1, h)) * inkStateRef.current.rows);
      if (pointerRef.current.down) {
        applyInkTool(inkStateRef.current, x0, y0, x1, y1, inkSettingsRef.current);
      }
      setInkProbe(inspectInkCell(inkStateRef.current, x1, y1));
    } else if (st === 'wireframe' && pointerRef.current.down) {
      wireViewRef.current.yaw += dx * 0.008;
      wireViewRef.current.pitch = Math.max(-1.2, Math.min(1.45, wireViewRef.current.pitch + dy * 0.008));
      if (paramsRef.current.paused) drawSingleFrame(0.016);
    } else if (st === 'kaleidoscope' && pointerRef.current.down && kaleidoStateRef.current) {
      addKaleidoStroke(
        kaleidoStateRef.current,
        pointerRef.current.lastX / Math.max(1, w),
        pointerRef.current.lastY / Math.max(1, h),
        x / Math.max(1, w),
        y / Math.max(1, h),
        kaleidoSettingsRef.current,
      );
    } else if (st === 'smoke' && pointerRef.current.down && smokeStateRef.current) {
      injectSmokeImpulse(
        smokeStateRef.current,
        x / Math.max(1, w),
        y / Math.max(1, h),
        dx * 1.4,
        dy * 1.4,
        2.1,
      );
    } else if (st === 'reaction-diffusion' && pointerRef.current.down && rdStateRef.current) {
      paintReactionDish(
        rdStateRef.current,
        x / Math.max(1, w),
        y / Math.max(1, h),
        rdSettingsRef.current,
      );
    } else if (st === 'water-ripples' && pointerRef.current.down && ripplesStateRef.current) {
      dropWaterRipple(
        ripplesStateRef.current,
        x / Math.max(1, w),
        y / Math.max(1, h),
        1.15,
        3,
      );
    }

    pointerRef.current.lastX = x;
    pointerRef.current.lastY = y;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasPoint(e);
    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.lastX = x;
    pointerRef.current.lastY = y;
    pointerRef.current.active = true;
    pointerRef.current.down = true;
    pointerRef.current.pulse = 1;

    const canvas = canvasRef.current;
    const w = canvas?.width ?? 760;
    const h = canvas?.height ?? 440;
    const st = paramsRef.current.style;

    if (st === 'ink' && inkStateRef.current) {
      const gx = Math.floor((x / Math.max(1, w)) * inkStateRef.current.cols);
      const gy = Math.floor((y / Math.max(1, h)) * inkStateRef.current.rows);
      applyInkTool(inkStateRef.current, gx, gy, gx, gy, inkSettingsRef.current);
      setInkProbe(inspectInkCell(inkStateRef.current, gx, gy));
    } else if (st === 'matrix-rain' && matrixStateRef.current) {
      triggerMatrixEmp(matrixStateRef.current, x, y, w);
    } else if (st === 'stained-glass' && glassStateRef.current) {
      strikeStainedGlass(glassStateRef.current, x, y, glassSettingsRef.current);
    } else if (st === 'boids' && boidsStateRef.current) {
      if (boidsSettingsRef.current.cursorMode === 'feed') {
        dropBoidsPellet(boidsStateRef.current, x, y);
      } else {
        spawnRipple(boidsStateRef.current, x, y, 76);
      }
    } else if (st === 'aurora' && auroraStateRef.current) {
      triggerAuroraSubstorm(auroraStateRef.current);
    } else if (st === 'kaleidoscope' && kaleidoStateRef.current) {
      if (kaleidoSettingsRef.current.sourceMode === 'gems') {
        tumbleKaleidoBarrel(kaleidoStateRef.current, 0.9);
      } else {
        addKaleidoStroke(
          kaleidoStateRef.current,
          x / Math.max(1, w),
          y / Math.max(1, h),
          (x + 2) / Math.max(1, w),
          (y + 2) / Math.max(1, h),
          kaleidoSettingsRef.current,
        );
      }
    } else if (st === 'spirograph' && spiroStateRef.current) {
      stepSpiroState(spiroStateRef.current, 0.35, spiroSettingsRef.current);
    } else if (st === 'fireworks' && fireworksStateRef.current) {
      launchFireworkShell(fireworksStateRef.current, w, h, x, y, fireworksSettingsRef.current);
    } else if (st === 'smoke' && smokeStateRef.current) {
      injectSmokeImpulse(
        smokeStateRef.current,
        x / Math.max(1, w),
        y / Math.max(1, h),
        14,
        -12,
        2.6,
      );
    } else if (st === 'reaction-diffusion' && rdStateRef.current) {
      paintReactionDish(
        rdStateRef.current,
        x / Math.max(1, w),
        y / Math.max(1, h),
        rdSettingsRef.current,
      );
    } else if (st === 'water-ripples' && ripplesStateRef.current) {
      dropWaterRipple(ripplesStateRef.current, x / Math.max(1, w), y / Math.max(1, h), 1.85, 5);
    } else if (st === 'slime-mold' && slimeStateRef.current) {
      applySlimeTool(
        slimeStateRef.current,
        x / Math.max(1, w),
        y / Math.max(1, h),
        slimeSettingsRef.current.tool,
      );
    } else if (st === 'starfield-warp' && starfieldStateRef.current) {
      triggerHyperjump(starfieldStateRef.current);
    } else if (st === 'infinite-tunnel' && tunnelStateRef.current) {
      fireTunnelResonancePulse(tunnelStateRef.current);
    }

    drawSingleFrame(0.016, true);
  };

  const handlePointerUp = () => {
    pointerRef.current.down = false;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.down = false;
    setInkProbe(null);
  };

  const triggerPrimaryAction = () => {
    const canvas = canvasRef.current;
    const w = canvas?.width ?? 760;
    const h = canvas?.height ?? 440;
    const st = paramsRef.current.style;

    if (st === 'ink' && inkStateRef.current) {
      triggerAlchemyExperiment(inkStateRef.current);
    } else if (st === 'matrix-rain' && matrixStateRef.current) {
      triggerMatrixEmp(matrixStateRef.current, w * 0.5, h * 0.5, w);
    } else if (st === 'chrome') {
      const theta = (Math.random() - 0.5) * 0.9;
      const phi = (Math.random() - 0.5) * 0.7;
      touchChromeOrb3D(
        chromeStateRef.current,
        Math.sin(theta) * Math.cos(phi),
        Math.sin(phi),
        Math.cos(theta) * Math.cos(phi),
        1.35,
      );
      return;
    } else if (st === 'wireframe') {
      handleExportCanvasPng('wireframe-white');
      return;
    } else if (st === 'stained-glass' && glassStateRef.current) {
      strikeStainedGlass(
        glassStateRef.current,
        w * (0.38 + Math.random() * 0.24),
        h * (0.36 + Math.random() * 0.24),
        glassSettingsRef.current,
      );
    } else if (st === 'boids' && boidsStateRef.current) {
      for (let i = 0; i < 3; i += 1) {
        dropBoidsPellet(
          boidsStateRef.current,
          w * (0.28 + Math.random() * 0.44),
          h * (0.28 + Math.random() * 0.44),
        );
      }
    } else if (st === 'aurora' && auroraStateRef.current) {
      triggerAuroraSubstorm(auroraStateRef.current);
    } else if (st === 'low-poly') {
      setLowPolyShatterTrigger((t) => t + 1);
      return;
    } else if (st === 'origami') {
      setOrigamiSettings((s) => {
        const lesson = getOrigamiLesson(s.lessonId);
        const nextStep = (s.currentStep + 1) % lesson.steps.length;
        return { ...s, currentStep: nextStep, stepProgress: 0, autoTeach: true };
      });
      return;
    } else if (st === 'voronoi') {
      handleExportCanvasPng('voronoi-grasshopper');
      return;
    } else if (st === 'kaleidoscope' && kaleidoStateRef.current) {
      tumbleKaleidoBarrel(kaleidoStateRef.current, 1.35);
    } else if (st === 'spirograph' && spiroStateRef.current) {
      completeSpiroCurve(spiroStateRef.current, spiroSettingsRef.current);
    } else if (st === 'fireworks' && fireworksStateRef.current) {
      launchGrandFinale(fireworksStateRef.current, w, h, fireworksSettingsRef.current);
    } else if (st === 'smoke' && smokeStateRef.current) {
      triggerSmokeVortexBurst(smokeStateRef.current);
    } else if (st === 'isometric-city') {
      setCitySettings((s) => ({ ...s, seed: s.seed + 1 }));
      return;
    } else if (st === 'reaction-diffusion' && rdStateRef.current) {
      seedReactionDish(rdStateRef.current, 'scatter');
      stepReactionDiffusion(rdStateRef.current, rdSettingsRef.current, 360);
    } else if (st === 'water-ripples' && ripplesStateRef.current) {
      dropWaterRipple(ripplesStateRef.current, 0.35 + Math.random() * 0.3, 0.35 + Math.random() * 0.3, 2.2, 6);
    } else if (st === 'slime-mold' && slimeStateRef.current) {
      applySlimeTool(
        slimeStateRef.current,
        0.25 + Math.random() * 0.5,
        0.25 + Math.random() * 0.5,
        'food',
      );
    } else if (st === 'starfield-warp' && starfieldStateRef.current) {
      triggerHyperjump(starfieldStateRef.current);
    } else if (st === 'infinite-tunnel' && tunnelStateRef.current) {
      fireTunnelResonancePulse(tunnelStateRef.current);
    }

    drawSingleFrame(0.016, true);
  };

  const handleHealGlass = () => {
    if (glassStateRef.current) {
      healStainedGlass(glassStateRef.current);
      drawSingleFrame(0.016, true);
    }
  };

  useEffect(() => {
    setActiveExperimentId(null);
  }, [params.style]);

  const handleRunGuidedExperiment = (exp: GuidedLabExperiment, targetStyle?: ChapterStyleId) => {
    if (targetStyle && targetStyle !== params.style) {
      handleStyleChange(targetStyle);
    }
    const { action } = exp;
    const canvas = canvasRef.current;
    const w = canvas?.width ?? 760;
    const h = canvas?.height ?? 440;

    if (action.inkPatch) {
      setInkSettings((s) => ({ ...s, ...action.inkPatch }));
    }
    if (action.inkPreset) {
      handleTriggerInkPreset(action.inkPreset);
    }
    if (action.inkReactionPair) {
      handleTriggerInkReactionPair(action.inkReactionPair[0], action.inkReactionPair[1]);
    }
    if (action.matrixPatch) {
      setMatrixSettings((s) => ({ ...s, ...action.matrixPatch }));
    }
    if (action.matrixEmp && matrixStateRef.current) {
      triggerMatrixEmp(matrixStateRef.current, w * 0.5, h * 0.5, w);
    }
    if (action.chromePatch) {
      setChromeSettings((s) => ({ ...s, ...action.chromePatch }));
    }
    if (action.chromePoke) {
      touchChromeOrb3D(chromeStateRef.current, 0.25, 0.15, 0.95, 1.4);
    }
    if (action.wireframePatch) {
      setWireSettings((s) => ({ ...s, ...action.wireframePatch }));
    }
    if (action.glassPatch) {
      setGlassSettings((s) => ({ ...s, ...action.glassPatch }));
    }
    if (action.glassHeal && glassStateRef.current) {
      healStainedGlass(glassStateRef.current);
    }
    if (action.glassStrike) {
      setTimeout(() => {
        if (glassStateRef.current) {
          strikeStainedGlass(glassStateRef.current, w * 0.5, h * 0.48, glassSettingsRef.current);
          drawSingleFrame(0.016, true);
        }
      }, 60);
    }
    if (action.boidsPatch) {
      setBoidsSettings((s) => ({ ...s, ...action.boidsPatch }));
    }
    if (action.auroraPatch) {
      setAuroraSettings((s) => ({ ...s, ...action.auroraPatch }));
    }
    if (action.auroraSubstorm && auroraStateRef.current) {
      triggerAuroraSubstorm(auroraStateRef.current);
    }
    if (action.lowPolyPatch) {
      setLowPolySettings((s) => ({ ...s, ...action.lowPolyPatch }));
    }
    if (action.origamiPatch) {
      setOrigamiSettings((s) => ({ ...s, ...action.origamiPatch }));
    }
    if (action.voronoiPatch) {
      setVoronoiSettings((s) => ({ ...s, ...action.voronoiPatch }));
    }
    if (action.voronoiRelax) {
      setTimeout(() => handleRelaxVoronoi(), 80);
    }
    if (action.kaleidoPatch) {
      setKaleidoSettings((s) => ({ ...s, ...action.kaleidoPatch }));
    }
    if (action.kaleidoTumble && kaleidoStateRef.current) {
      tumbleKaleidoBarrel(kaleidoStateRef.current, 1.3);
    }
    if (action.spiroPatch) {
      setSpiroSettings((s) => ({ ...s, ...action.spiroPatch }));
    }
    if (action.spiroComplete) {
      setTimeout(() => {
        if (spiroStateRef.current) {
          completeSpiroCurve(spiroStateRef.current, spiroSettingsRef.current);
          drawSingleFrame(0.016, true);
        }
      }, 60);
    }
    if (action.fireworksPatch) {
      setFireworksSettings((s) => ({ ...s, ...action.fireworksPatch }));
    }
    if (action.fireworksFinale) {
      setTimeout(() => {
        if (fireworksStateRef.current) {
          launchGrandFinale(fireworksStateRef.current, w, h, fireworksSettingsRef.current);
          drawSingleFrame(0.016, true);
        }
      }, 50);
    }
    if (action.smokePatch) {
      setSmokeSettings((s) => ({ ...s, ...action.smokePatch }));
    }
    if (action.smokeVortexBurst && smokeStateRef.current) {
      triggerSmokeVortexBurst(smokeStateRef.current);
    }
    if (action.cityPatch) {
      setCitySettings((s) => ({ ...s, ...action.cityPatch }));
    }
    if (action.rdPatch) {
      setRdSettings((s) => ({ ...s, ...action.rdPatch }));
    }
    if (action.rdReseed) {
      const pattern = action.rdReseed;
      setTimeout(() => handleReseedRd(pattern), 40);
    }
    if (action.waterPatch) {
      setRipplesSettings((s) => ({ ...s, ...action.waterPatch }));
    }
    if (action.waterDrop && ripplesStateRef.current) {
      dropWaterRipple(ripplesStateRef.current, 0.5, 0.5, 2.2, 6);
    }
    if (action.slimePatch) {
      setSlimeSettings((s) => ({ ...s, ...action.slimePatch }));
    }
    if (action.starfieldPatch) {
      setStarfieldSettings((s) => ({ ...s, ...action.starfieldPatch }));
    }
    if (action.starfieldHyperjump && starfieldStateRef.current) {
      triggerHyperjump(starfieldStateRef.current);
    }
    if (action.tunnelPatch) {
      setTunnelSettings((s) => ({ ...s, ...action.tunnelPatch }));
    }
    if (action.tunnelPulse && tunnelStateRef.current) {
      fireTunnelResonancePulse(tunnelStateRef.current);
    }

    setParams((p) => ({ ...p, paused: false }));
    setActiveExperimentId(exp.id);
    requestAnimationFrame(() => drawSingleFrame(0.016, true));
  };

  const activeChapter = CHAPTERS.find((c) => c.id === params.style) ?? CHAPTERS[0];
  const activeFlagship = FLAGSHIP_MODULES.find((m) => m.id === params.style);
  const visibleBankModules = activeBank === 0 ? FLAGSHIP_MODULES.slice(0, 10) : FLAGSHIP_MODULES.slice(10, 20);
  const isLightStage =
    params.style === 'wireframe' ||
    (params.style === 'ink' && inkSettings.backdrop === 'lighttable') ||
    (params.style === 'voronoi' &&
      (voronoiSettings.palette === 'blueprint' || voronoiSettings.palette === 'terracotta')) ||
    (params.style === 'spirograph' && spiroSettings.inkStyle === 'banknote') ||
    (params.style === 'reaction-diffusion' && rdSettings.palette === 'microscope');

  const activeResearchSpec = getResearchLabSpec(params.style);
  const activeInstruments = computeLabInstruments(params.style, {
    ink: inkSettings,
    matrix: matrixSettings,
    chrome: chromeSettings,
    wireframe: wireSettings,
    glass: glassSettings,
    boids: boidsSettings,
    aurora: auroraSettings,
    lowPoly: lowPolySettings,
    origami: origamiSettings,
    voronoi: voronoiSettings,
    kaleido: kaleidoSettings,
    spiro: spiroSettings,
    fireworks: fireworksSettings,
    smoke: smokeSettings,
    city: citySettings,
    rd: rdSettings,
    water: ripplesSettings,
    slime: slimeSettings,
    starfield: starfieldSettings,
    tunnel: tunnelSettings,
  });

  return (
    <section
      id="experiments"
      ref={sectionRef}
      data-testid="lab-section"
      data-fullscreen={String(isFullscreen)}
      aria-labelledby="lab-heading"
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 overflow-y-auto bg-[#f8fafc] py-4 text-[#0b1220]'
          : 'relative border-b border-slate-200 bg-white py-16 lg:py-24'
      }
    >
      <div
        className={
          isFullscreen
            ? 'mx-auto w-full max-w-[1920px] px-4 md:px-6'
            : 'mx-auto max-w-[1280px] px-6 md:px-8'
        }
      >
        {/* Top Editorial Title Frame (Hidden in Fullscreen) */}
        {!isFullscreen && (
          <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-semibold text-[#d45d07]">
                Interactive Workbench · 20 Live Simulations
              </p>
              <h2
                id="lab-heading"
                className="mt-2 font-display text-[clamp(1.875rem,3vw,2.5rem)] font-extrabold leading-[1.14] tracking-[-0.028em] text-[#0b1220]"
              >
                The Experimental Lab
              </h2>
            </div>
            <p className="max-w-[60ch] text-[15px] leading-[1.65] text-slate-600">
              All 20 simulations pair live scientific instruments with 1-click guided experiments
              modeled after NASA, NOAA, and MIT research labs. Hover any tab to preview its
              formula, or open <strong className="font-semibold text-[#0b1220]">Reference</strong>{' '}
              for full briefs and all {CHEMICAL_COUNT} compounds.
            </p>
          </div>
        )}

        {/* Crisp Cloudflare-Light Workbench Shell */}
        <div
          className={
            isFullscreen
              ? 'text-[#0b1220]'
              : 'rounded-2xl border border-slate-200 bg-[#f8fafc] p-4 text-[#0b1220] shadow-[0_18px_48px_-28px_rgba(15,23,42,0.16)] sm:p-5'
          }
        >
          {/* FRAME 01: MODULE SWITCHER BAR (NO overflow-hidden so interactive hover tooltips NEVER clip!) */}
          <div className="relative z-20 rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-xl border-b border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  data-testid="lab-bank-1"
                  aria-pressed={activeBank === 0}
                  onClick={() => setActiveBank(0)}
                  className={`cf-tap min-h-[34px] rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeBank === 0
                      ? 'bg-[#d45d07] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b1220]'
                  }`}
                >
                  Bank I · 01–10
                </button>
                <button
                  type="button"
                  data-testid="lab-bank-2"
                  aria-pressed={activeBank === 1}
                  onClick={() => setActiveBank(1)}
                  className={`cf-tap min-h-[34px] rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeBank === 1
                      ? 'bg-[#d45d07] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b1220]'
                  }`}
                >
                  Bank II · 11–20
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="lab-style-select"
                    className="hidden text-xs font-medium text-slate-600 md:inline"
                  >
                    Quick Jump
                  </label>
                  <select
                    id="lab-style-select"
                    value={params.style}
                    onChange={(e) => handleStyleChange(e.target.value as ChapterStyleId)}
                    className="min-h-[38px] w-[205px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0b1220] transition-colors hover:border-slate-400 focus:border-[#0051c3] sm:w-[235px]"
                  >
                    {CHAPTERS.map((c) => (
                      <option key={c.id} value={c.id} className="bg-white text-[#0b1220]">
                        {c.number} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reference Icon Button -> Opens Slide-Out Chemical Index Side Window */}
                <button
                  type="button"
                  data-testid="lab-reference-btn"
                  aria-haspopup="dialog"
                  aria-expanded={isChemIndexOpen}
                  onClick={() => setIsChemIndexOpen(true)}
                  className="cf-btn-secondary inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#0b1220] whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4 text-[#d45d07]" aria-hidden="true" />
                  <span>Reference</span>
                </button>
              </div>
            </div>

            {/* 2x5 Module Tabs with Interactive Hover & Focus Research Tooltips for ALL 20 Labs */}
            <div className="grid grid-cols-2 sm:grid-cols-5">
              {visibleBankModules.map((mod, idx) => {
                const selected = params.style === mod.id;
                const chemRef = getChemistryReference(mod.id);
                const labSpec = getResearchLabSpec(mod.id);
                const showTooltip = hoveredChemTab === mod.id;
                const tooltipId = chemRef ? `chem-tooltip-${mod.id}` : `lab-tooltip-${mod.id}`;
                const colIdx = idx % 5;
                const tooltipAlignClass =
                  colIdx === 0
                    ? 'left-0'
                    : colIdx === 4
                      ? 'right-0'
                      : 'left-1/2 -translate-x-1/2';

                return (
                  <div
                    key={mod.id}
                    className="relative border-r border-b border-slate-200 last:border-r-0 [&:nth-child(5n)]:sm:border-r-0 [&:nth-child(n+6)]:sm:border-b-0"
                    onMouseEnter={() => setHoveredChemTab(mod.id)}
                    onMouseLeave={() => {
                      if (hoveredChemTab === mod.id) setHoveredChemTab(null);
                    }}
                  >
                    <button
                      type="button"
                      data-testid={`lab-tab-${mod.id}`}
                      data-chemistry={chemRef ? 'true' : 'false'}
                      aria-pressed={selected}
                      aria-describedby={tooltipId}
                      onClick={() => handleStyleChange(mod.id)}
                      onFocus={() => setHoveredChemTab(mod.id)}
                      onBlur={() => {
                        if (hoveredChemTab === mod.id) setHoveredChemTab(null);
                      }}
                      className={`cf-tap group relative flex min-h-[58px] w-full flex-col items-start justify-between px-3.5 ${
                        isFullscreen ? 'py-2' : 'py-2.5'
                      } text-left transition-colors ${
                        selected
                          ? 'bg-orange-50/70 text-[#0b1220]'
                          : 'bg-white text-slate-700 hover:bg-slate-50 hover:text-[#0b1220]'
                      }`}
                    >
                      {selected && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#d45d07]"
                        />
                      )}
                      <div className="flex w-full items-center justify-between gap-2 text-[11px]">
                        <span
                          className={`font-mono tabular-nums ${
                            selected ? 'font-bold text-[#d45d07]' : 'font-medium text-slate-400'
                          }`}
                        >
                          {mod.num}
                        </span>
                        <span className="flex min-w-0 items-center gap-1 text-slate-500">
                          {chemRef && (
                            <FlaskConical
                              className={`h-3 w-3 shrink-0 ${
                                selected ? 'text-[#d45d07]' : 'text-[#0051c3]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate text-[11px]">{mod.discipline}</span>
                        </span>
                      </div>
                      <span className="mt-1 font-display text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[#0b1220]">
                        {mod.label}
                      </span>
                    </button>

                    {/* Interactive Research & Chemistry Hover / Focus Tooltip */}
                    {showTooltip && (
                      <div
                        id={tooltipId}
                        role="tooltip"
                        data-testid={tooltipId}
                        className={`chem-tooltip-pop pointer-events-none absolute top-[calc(100%+8px)] z-50 w-[310px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22)] ${tooltipAlignClass}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                              chemRef ? 'text-[#d45d07]' : 'text-[#0051c3]'
                            }`}
                          >
                            {chemRef ? (
                              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {chemRef ? 'Chemistry Simulation' : labSpec.shortInstitution}
                            </span>
                          </span>
                          <span className="font-mono text-[11px] font-medium text-slate-400 tabular-nums">
                            #{labSpec.number}
                          </span>
                        </div>
                        <p className="mt-1.5 font-display text-sm font-bold leading-snug text-[#0b1220]">
                          {labSpec.fullName}
                        </p>
                        <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs font-semibold text-[#0b1220]">
                          {labSpec.shortFormula}
                        </div>
                        <p className="mt-2 text-xs leading-[1.55] text-slate-600">
                          {labSpec.tooltipDescription}
                        </p>
                        <p className="mt-2 border-t border-slate-100 pt-1.5 text-[11px] font-medium text-slate-500">
                          Benchmark: {labSpec.institution}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* FRAME 02 & FRAME 03: SPLIT WORKBENCH OR FULLSCREEN CANVAS + BOTTOM CONTROLS */}
          <div
            className={
              isFullscreen
                ? 'mt-4 flex flex-col gap-5'
                : 'mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.88fr)_minmax(350px,1fr)]'
            }
          >
            {/* FRAME 02: LIVE SIMULATION STAGE */}
            <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]">
              {/* Viewport Header Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 text-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="shrink-0 font-mono text-xs font-bold text-[#d45d07] tabular-nums">
                    {activeChapter.number}
                  </span>
                  <span className="shrink-0 font-display text-sm font-bold text-[#0b1220]">
                    {activeFlagship?.label ??
                      activeChapter.title
                        .toLowerCase()
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                  <span className="hidden shrink-0 text-slate-300 sm:inline" aria-hidden="true">
                    ·
                  </span>
                  <span className="hidden truncate font-mono text-xs text-slate-600 sm:inline">
                    {activeResearchSpec.shortFormula}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-xs font-medium text-slate-500 xl:inline">
                    {activeResearchSpec.shortInstitution}
                  </span>
                  <span
                    data-testid="lab-status"
                    className={`font-mono text-[11px] font-semibold ${
                      params.paused ? 'text-slate-400' : 'text-emerald-700'
                    }`}
                  >
                    {params.paused ? 'Paused' : 'Live'}
                  </span>

                  <button
                    type="button"
                    data-testid="lab-fullscreen-toggle"
                    aria-pressed={isFullscreen}
                    onClick={() => setIsFullscreen((f) => !f)}
                    className={`cf-tap inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isFullscreen
                        ? 'border-[#d45d07] bg-[#d45d07] text-white hover:bg-[#b84e05]'
                        : 'border-slate-300 bg-white text-[#0b1220] hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {isFullscreen ? (
                      <>
                        <Minimize2 className="h-3.5 w-3.5" />
                        <span>Exit Fullscreen</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="h-3.5 w-3.5 text-[#d45d07]" />
                        <span>Fullscreen</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Interactive Canvas Stage (High-Contrast Dark/Light Stage for Pure Visual Immersion) */}
              <div
                ref={containerRef}
                data-testid="lab-canvas-stage"
                className={`relative w-full overflow-hidden ${
                  isFullscreen
                    ? 'h-[70vh] min-h-[460px] max-h-[800px]'
                    : 'aspect-[16/9] min-h-[340px] lg:min-h-[420px] xl:min-h-[450px]'
                } ${isLightStage ? 'bg-[#f1f3f6]' : 'bg-[#080a0f]'}`}
              >
                {params.style === 'chrome' ? (
                  <ChromeOrb3D
                    orbStateRef={chromeStateRef}
                    settings={chromeSettings}
                    paused={params.paused}
                    onTelemetry={setTelemetry}
                  />
                ) : params.style === 'low-poly' ? (
                  <LowPoly3D
                    settings={lowPolySettings}
                    paused={params.paused}
                    shatterTrigger={lowPolyShatterTrigger}
                    onTelemetry={setTelemetry}
                  />
                ) : params.style === 'origami' ? (
                  <Origami3D
                    settings={origamiSettings}
                    onChange={setOrigamiSettings}
                    paused={params.paused}
                    onTelemetry={setTelemetry}
                  />
                ) : params.style === 'isometric-city' ? (
                  <IsometricCity3D
                    settings={citySettings}
                    paused={params.paused}
                    onTelemetry={setTelemetry}
                  />
                ) : (
                  <canvas
                    ref={canvasRef}
                    data-testid="lab-canvas"
                    data-style={params.style}
                    data-running={String(!params.paused)}
                    aria-label={`Interactive laboratory canvas for ${activeChapter.title}`}
                    onPointerMove={handlePointerMove}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onPointerLeave={handlePointerLeave}
                    className={`block h-full w-full touch-none ${
                      params.style === 'wireframe'
                        ? 'cursor-grab active:cursor-grabbing'
                        : 'cursor-crosshair'
                    }`}
                  />
                )}
              </div>

              {/* Viewport Footer Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 bg-slate-50/75 px-4 py-2.5 sm:flex-nowrap">
                <p className="min-w-0 text-xs leading-snug text-slate-600">
                  {activeFlagship?.hint ?? 'Click or drag directly on the canvas to interact.'}
                </p>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {activeFlagship && (
                    <button
                      type="button"
                      data-testid="lab-primary-action"
                      onClick={triggerPrimaryAction}
                      className="cf-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap"
                    >
                      {params.style === 'ink' && (
                        <>
                          <Droplets className="h-3.5 w-3.5" />
                          <span>Drop Sample</span>
                        </>
                      )}
                      {params.style === 'matrix-rain' && (
                        <>
                          <Terminal className="h-3.5 w-3.5" />
                          <span>EMP Pulse</span>
                        </>
                      )}
                      {params.style === 'chrome' && (
                        <>
                          <Hand className="h-3.5 w-3.5" />
                          <span>Touch Orb</span>
                        </>
                      )}
                      {params.style === 'wireframe' && (
                        <>
                          <Download className="h-3.5 w-3.5" />
                          <span>Export PNG</span>
                        </>
                      )}
                      {params.style === 'stained-glass' && (
                        <>
                          <Hammer className="h-3.5 w-3.5" />
                          <span>Strike Glass</span>
                        </>
                      )}
                      {params.style === 'boids' && (
                        <>
                          <Fish className="h-3.5 w-3.5" />
                          <span>Feed School</span>
                        </>
                      )}
                      {params.style === 'aurora' && (
                        <>
                          <Zap className="h-3.5 w-3.5" />
                          <span>Substorm Burst</span>
                        </>
                      )}
                      {params.style === 'low-poly' && (
                        <>
                          <Mountain className="h-3.5 w-3.5" />
                          <span>Seismic Shatter</span>
                        </>
                      )}
                      {params.style === 'origami' && (
                        <>
                          <Layers className="h-3.5 w-3.5" />
                          <span>Next Fold Step</span>
                        </>
                      )}
                      {params.style === 'voronoi' && (
                        <>
                          <Download className="h-3.5 w-3.5" />
                          <span>Export PNG</span>
                        </>
                      )}
                      {params.style === 'kaleidoscope' && (
                        <>
                          <Aperture className="h-3.5 w-3.5" />
                          <span>Tumble Barrel</span>
                        </>
                      )}
                      {params.style === 'spirograph' && (
                        <>
                          <Compass className="h-3.5 w-3.5" />
                          <span>Complete Curve</span>
                        </>
                      )}
                      {params.style === 'fireworks' && (
                        <>
                          <Flame className="h-3.5 w-3.5" />
                          <span>Grand Finale</span>
                        </>
                      )}
                      {params.style === 'smoke' && (
                        <>
                          <Wind className="h-3.5 w-3.5" />
                          <span>Vortex Burst</span>
                        </>
                      )}
                      {params.style === 'isometric-city' && (
                        <>
                          <Building2 className="h-3.5 w-3.5" />
                          <span>New Skyline</span>
                        </>
                      )}
                      {params.style === 'reaction-diffusion' && (
                        <>
                          <FlaskConical className="h-3.5 w-3.5" />
                          <span>Seed Dish</span>
                        </>
                      )}
                      {params.style === 'water-ripples' && (
                        <>
                          <Waves className="h-3.5 w-3.5" />
                          <span>Wave Pulse</span>
                        </>
                      )}
                      {params.style === 'slime-mold' && (
                        <>
                          <Droplets className="h-3.5 w-3.5" />
                          <span>Drop Nutrient</span>
                        </>
                      )}
                      {params.style === 'starfield-warp' && (
                        <>
                          <Rocket className="h-3.5 w-3.5" />
                          <span>Hyperjump</span>
                        </>
                      )}
                      {params.style === 'infinite-tunnel' && (
                        <>
                          <Orbit className="h-3.5 w-3.5" />
                          <span>Resonance Pulse</span>
                        </>
                      )}
                    </button>
                  )}

                  {params.style === 'ink' && (
                    <button
                      type="button"
                      onClick={handleClearInkVessel}
                      className="cf-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-slate-600" />
                      <span>Clear</span>
                    </button>
                  )}

                  {params.style === 'stained-glass' && (
                    <button
                      type="button"
                      data-testid="lab-heal-glass"
                      onClick={handleHealGlass}
                      className="cf-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0051c3] whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Heal Glass</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setParams((p) => ({ ...p, paused: !p.paused }))}
                    className="cf-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap"
                  >
                    {params.paused ? (
                      <>
                        <Play className="h-3.5 w-3.5 text-[#d45d07]" />
                        <span>Play</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5 text-slate-600" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="cf-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-slate-600" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Live Quantitative Research Instruments + 1-Click Guided Lab Experiments (NASA Eyes / NOAA / PhET Pattern) */}
              <LabResearchDeck
                spec={activeResearchSpec}
                instruments={activeInstruments}
                activeExperimentId={activeExperimentId}
                onRunExperiment={(exp) => handleRunGuidedExperiment(exp)}
                onOpenReference={() => setIsChemIndexOpen(true)}
              />
            </div>

            {/* FRAME 03: CLEAN, USER-FRIENDLY PER-MODULE CONTROL DECK */}
            <div
              data-testid="lab-controls-deck"
              className={
                isFullscreen && params.style !== 'ink' && params.style !== 'origami'
                  ? 'grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'
                  : 'flex flex-col gap-4'
              }
            >
              {/* MODULE 01: 218-CHEMICAL OPTICAL INK & CHEMISTRY LAB */}
              {params.style === 'ink' && (
                <InkLabControls
                  settings={inkSettings}
                  onChange={setInkSettings}
                  onTriggerPreset={handleTriggerInkPreset}
                  onTriggerReactionPair={handleTriggerInkReactionPair}
                  onOpenChemicalIndex={() => setIsChemIndexOpen(true)}
                  probe={inkProbe}
                  reactionLog={inkReactionLog}
                  isFullscreen={isFullscreen}
                />
              )}

              {/* MODULE 02: MATRIX RAIN SIGNAL VFX DECK */}
              {params.style === 'matrix-rain' && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Character Set &amp; Payload
                      </h3>
                      <span className="text-xs font-medium text-slate-500">Cipher</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {(
                        [
                          ['katakana', 'Katakana'],
                          ['binary-hex', 'Binary / Hex'],
                          ['cyber', 'Cyber Ops'],
                          ['custom', 'Custom Text'],
                        ] as const
                      ).map(([id, label]) => {
                        const active = matrixSettings.charset === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() =>
                              setMatrixSettings((s) => ({ ...s, charset: id as MatrixCharset }))
                            }
                            aria-pressed={active}
                            className={`cf-tap min-h-[38px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                              active
                                ? 'border-[#d45d07] bg-orange-50 text-[#9a3412]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-3.5">
                      <label
                        htmlFor="matrix-custom-text"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Custom Stream Message
                      </label>
                      <input
                        id="matrix-custom-text"
                        type="text"
                        value={matrixSettings.customText}
                        onChange={(e) =>
                          setMatrixSettings((s) => ({
                            ...s,
                            customText: e.target.value.toUpperCase(),
                            charset: 'custom',
                          }))
                        }
                        placeholder="Type text to stream..."
                        className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-[#0b1220] placeholder:text-slate-400 focus:border-[#0051c3]"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Color Grade
                      </h3>
                      <span className="text-xs font-medium text-slate-500">Phosphor LUT</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {MATRIX_THEMES.map((theme) => {
                        const active = matrixSettings.themeId === theme.id;
                        return (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => setMatrixSettings((s) => ({ ...s, themeId: theme.id }))}
                            aria-pressed={active}
                            className={`cf-tap flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                              active
                                ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-slate-300"
                              style={{ backgroundColor: theme.body }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{theme.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Stream Settings
                      </h3>
                      <span className="text-xs font-medium text-slate-500">Signal</span>
                    </div>
                    <div className="mt-4 space-y-3.5">
                      <SliderRow
                        id="matrix-speed"
                        label="Fall Speed"
                        valueLabel={`${matrixSettings.speed.toFixed(2)}×`}
                        min={0.3}
                        max={2.4}
                        step={0.05}
                        value={matrixSettings.speed}
                        accent="teal"
                        onChange={(v) => setMatrixSettings((s) => ({ ...s, speed: v }))}
                      />
                      <SliderRow
                        id="matrix-density"
                        label="Column Density"
                        valueLabel={`${matrixSettings.density.toFixed(2)}×`}
                        min={0.6}
                        max={1.9}
                        step={0.05}
                        value={matrixSettings.density}
                        onChange={(v) => setMatrixSettings((s) => ({ ...s, density: v }))}
                      />
                      <SliderRow
                        id="matrix-glitch"
                        label="Scanline Glitch"
                        valueLabel={`${Math.round(matrixSettings.glitchIntensity * 100)}%`}
                        min={0}
                        max={1}
                        step={0.05}
                        value={matrixSettings.glitchIntensity}
                        accent="light"
                        onChange={(v) => setMatrixSettings((s) => ({ ...s, glitchIntensity: v }))}
                      />
                      <SliderRow
                        id="matrix-lens"
                        label="Decrypt Lens Radius"
                        valueLabel={`${matrixSettings.decryptRadius} px`}
                        min={60}
                        max={220}
                        step={10}
                        value={matrixSettings.decryptRadius}
                        onChange={(v) => setMatrixSettings((s) => ({ ...s, decryptRadius: v }))}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* MODULE 03: TRUE 3D VISCOELASTIC CHROME ORB */}
              {params.style === 'chrome' && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Chamber Alloy
                      </h3>
                      <span className="text-xs font-medium text-slate-500">3D PBR Surface</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {CHROME_ENVS.map((env) => {
                        const active = chromeSettings.envId === env.id;
                        return (
                          <button
                            key={env.id}
                            type="button"
                            onClick={() =>
                              setChromeSettings((s) => ({ ...s, envId: env.id as ChromeEnvId }))
                            }
                            aria-pressed={active}
                            className={`cf-tap flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                              active
                                ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-slate-300"
                              style={{ backgroundColor: env.rimLightHex }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{env.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Solid ↔ Liquid Physics
                      </h3>
                      <span className="text-xs font-medium text-slate-500">Non-Newtonian</span>
                    </div>
                    <div className="mt-4 space-y-4">
                      <SliderRow
                        id="chrome-solidify"
                        label="Solidification Recovery"
                        valueLabel={`${chromeSettings.solidificationRate.toFixed(2)}×`}
                        min={0.35}
                        max={1.6}
                        step={0.05}
                        value={chromeSettings.solidificationRate}
                        accent="teal"
                        onChange={(v) => setChromeSettings((s) => ({ ...s, solidificationRate: v }))}
                      />
                      <SliderRow
                        id="chrome-viscosity"
                        label="Ferrofluid Viscosity"
                        valueLabel={`${chromeSettings.viscosity.toFixed(2)}`}
                        min={0.45}
                        max={2.0}
                        step={0.05}
                        value={chromeSettings.viscosity}
                        onChange={(v) => setChromeSettings((s) => ({ ...s, viscosity: v }))}
                      />
                      <SliderRow
                        id="chrome-hover"
                        label="Levitation Drift"
                        valueLabel={`${chromeSettings.hoverFloat.toFixed(2)}×`}
                        min={0}
                        max={1.8}
                        step={0.05}
                        value={chromeSettings.hoverFloat}
                        accent="teal"
                        onChange={(v) => setChromeSettings((s) => ({ ...s, hoverFloat: v }))}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    The 3D metallic sphere rests completely still until you press or drag directly
                    across its surface—yielding into a heavy semi-liquid ferrofluid before slowly
                    solidifying back into mirror chrome.
                  </div>
                </>
              )}

              {/* MODULE 04: WIREFRAME (PURE WHITE STUDIO BACKGROUND) */}
              {params.style === 'wireframe' && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Source Image
                      </h3>
                      <span className="text-xs font-medium text-slate-500">White Canvas</span>
                    </div>

                    <input
                      ref={wireFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleWireframeImageUpload}
                      className="sr-only"
                      aria-label="Upload image to convert into white-background wireframe"
                    />
                    <button
                      type="button"
                      data-testid="wireframe-upload-btn"
                      onClick={() => wireFileInputRef.current?.click()}
                      className="cf-tap mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#d45d07] bg-orange-50/70 px-3 py-2.5 text-xs font-semibold text-[#9a3412] transition-colors hover:bg-orange-50"
                    >
                      <Upload className="h-4 w-4 text-[#d45d07]" />
                      <span className="truncate">
                        {wireSettings.specimenId === 'custom' && wireUploadName
                          ? `Image: ${wireUploadName}`
                          : 'Upload Any Image'}
                      </span>
                    </button>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {WIREFRAME_SPECIMENS.map((spec) => {
                        const active = wireSettings.specimenId === spec.id;
                        return (
                          <button
                            key={spec.id}
                            type="button"
                            onClick={() =>
                              setWireSettings((s) => ({
                                ...s,
                                specimenId: spec.id as WireframeSpecimenId,
                              }))
                            }
                            aria-pressed={active}
                            className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-xs font-medium ${
                              active
                                ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {spec.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Mesh Style &amp; Ink
                      </h3>
                      <span className="text-xs font-medium text-slate-500">Topology</span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {(
                        [
                          ['heightfield', '3D Mesh'],
                          ['triangulated', 'Triangulate'],
                          ['contours', 'Contours'],
                        ] as const
                      ).map(([modeId, label]) => {
                        const active = wireSettings.mode === modeId;
                        return (
                          <button
                            key={modeId}
                            type="button"
                            onClick={() =>
                              setWireSettings((s) => ({ ...s, mode: modeId as WireframeMode }))
                            }
                            aria-pressed={active}
                            className={`cf-tap min-h-[38px] rounded-lg border px-2 py-2 text-xs font-semibold whitespace-nowrap ${
                              active
                                ? 'border-[#0051c3] bg-blue-50 text-[#0051c3]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {WIREFRAME_INKS.map((ink) => {
                        const active = wireSettings.inkId === ink.id;
                        return (
                          <button
                            key={ink.id}
                            type="button"
                            onClick={() =>
                              setWireSettings((s) => ({ ...s, inkId: ink.id as WireframeInkId }))
                            }
                            aria-pressed={active}
                            className={`cf-tap flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium ${
                              active
                                ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full border border-slate-300"
                              style={{ backgroundColor: ink.stroke }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{ink.name.split(' ')[0]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Geometry Controls
                      </h3>
                      <Grid3X3 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    </div>
                    <div className="mt-4 space-y-3.5">
                      <SliderRow
                        id="wire-res"
                        label="Mesh Resolution"
                        valueLabel={`${wireSettings.resolution} cols`}
                        min={24}
                        max={62}
                        step={2}
                        value={wireSettings.resolution}
                        onChange={(v) => setWireSettings((s) => ({ ...s, resolution: v }))}
                      />
                      <SliderRow
                        id="wire-relief"
                        label="3D Depth Relief"
                        valueLabel={`${wireSettings.relief.toFixed(2)}×`}
                        min={0}
                        max={1.8}
                        step={0.05}
                        value={wireSettings.relief}
                        accent="teal"
                        onChange={(v) => setWireSettings((s) => ({ ...s, relief: v }))}
                      />
                      <SliderRow
                        id="wire-edge"
                        label="Edge Sensitivity"
                        valueLabel={wireSettings.edgeThreshold.toFixed(2)}
                        min={0.05}
                        max={0.65}
                        step={0.02}
                        value={wireSettings.edgeThreshold}
                        accent="light"
                        onChange={(v) => setWireSettings((s) => ({ ...s, edgeThreshold: v }))}
                      />
                      <SliderRow
                        id="wire-stroke"
                        label="Line Weight"
                        valueLabel={`${wireSettings.lineWidth.toFixed(1)} px`}
                        min={0.5}
                        max={2.0}
                        step={0.1}
                        value={wireSettings.lineWidth}
                        onChange={(v) => setWireSettings((s) => ({ ...s, lineWidth: v }))}
                      />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
                      <button
                        type="button"
                        aria-pressed={wireSettings.invertRelief}
                        onClick={() =>
                          setWireSettings((s) => ({ ...s, invertRelief: !s.invertRelief }))
                        }
                        className={`cf-tap min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                          wireSettings.invertRelief
                            ? 'border-[#d45d07] bg-orange-50 text-[#9a3412]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        Invert Relief
                      </button>
                      <button
                        type="button"
                        aria-pressed={wireSettings.autoRotate}
                        onClick={() =>
                          setWireSettings((s) => ({ ...s, autoRotate: !s.autoRotate }))
                        }
                        className={`cf-tap min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                          wireSettings.autoRotate
                            ? 'border-[#0051c3] bg-blue-50 text-[#0051c3]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        Auto Orbit
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* MODULE 05: STAINED GLASS IMAGE & NATURAL FRACTURE LAB */}
              {params.style === 'stained-glass' && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Glass Artwork
                      </h3>
                      <span className="text-xs font-medium text-slate-500">Leaded Panes</span>
                    </div>

                    <input
                      ref={glassFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleGlassImageUpload}
                      className="sr-only"
                      aria-label="Upload any image to turn into breakable stained glass"
                    />
                    <button
                      type="button"
                      data-testid="glass-upload-btn"
                      onClick={() => glassFileInputRef.current?.click()}
                      className="cf-tap mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#0051c3] bg-blue-50/70 px-3 py-2.5 text-xs font-semibold text-[#0051c3] transition-colors hover:bg-blue-50"
                    >
                      <Upload className="h-4 w-4" />
                      <span className="truncate">
                        {glassSettings.templateId === 'custom' && glassUploadName
                          ? `Image: ${glassUploadName}`
                          : 'Upload Image to Glass'}
                      </span>
                    </button>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {GLASS_TEMPLATES.map((tmpl) => {
                        const active = glassSettings.templateId === tmpl.id;
                        return (
                          <button
                            key={tmpl.id}
                            type="button"
                            onClick={() =>
                              setGlassSettings((s) => ({
                                ...s,
                                templateId: tmpl.id as GlassTemplateId,
                              }))
                            }
                            aria-pressed={active}
                            className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-xs font-medium ${
                              active
                                ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {tmpl.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Fracture Mode
                      </h3>
                      <span className="text-xs font-medium text-slate-500">Break Behavior</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {(
                        [
                          ['spiderweb', 'Spiderweb Cracks'],
                          ['impact-crater', 'Impact Crater'],
                          ['gravity-shatter', 'Gravity Shatter'],
                          ['radial-burst', 'Radial Burst'],
                        ] as const
                      ).map(([modeId, label]) => {
                        const active = glassSettings.breakMode === modeId;
                        return (
                          <button
                            key={modeId}
                            type="button"
                            data-testid={`glass-mode-${modeId}`}
                            onClick={() =>
                              setGlassSettings((s) => ({
                                ...s,
                                breakMode: modeId as GlassBreakMode,
                              }))
                            }
                            aria-pressed={active}
                            className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-xs font-semibold ${
                              active
                                ? 'border-[#0051c3] bg-blue-50 text-[#0051c3]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="font-display text-sm font-bold text-[#0b1220]">
                        Crack &amp; Shard Physics
                      </h3>
                      <span className="text-xs font-medium text-slate-500">Stress Wave</span>
                    </div>
                    <div className="mt-4 space-y-3.5">
                      <SliderRow
                        id="glass-force"
                        label="Impact Force"
                        valueLabel={`${glassSettings.impactForce.toFixed(2)}×`}
                        min={0.45}
                        max={2.0}
                        step={0.05}
                        value={glassSettings.impactForce}
                        onChange={(v) => setGlassSettings((s) => ({ ...s, impactForce: v }))}
                      />
                      <SliderRow
                        id="glass-branching"
                        label="Crack Branching"
                        valueLabel={`${Math.round(glassSettings.crackBranching * 100)}%`}
                        min={0.25}
                        max={1.6}
                        step={0.05}
                        value={glassSettings.crackBranching}
                        accent="teal"
                        onChange={(v) => setGlassSettings((s) => ({ ...s, crackBranching: v }))}
                      />
                      <SliderRow
                        id="glass-panes"
                        label="Glass Pane Count"
                        valueLabel={`${glassSettings.paneDensity}`}
                        min={40}
                        max={140}
                        step={8}
                        value={glassSettings.paneDensity}
                        accent="light"
                        onChange={(v) => setGlassSettings((s) => ({ ...s, paneDensity: v }))}
                      />
                      <SliderRow
                        id="glass-lead"
                        label="Lead Came Width"
                        valueLabel={`${glassSettings.leadWidth.toFixed(1)} px`}
                        min={1.0}
                        max={5.0}
                        step={0.2}
                        value={glassSettings.leadWidth}
                        onChange={(v) => setGlassSettings((s) => ({ ...s, leadWidth: v }))}
                      />
                      <SliderRow
                        id="glass-gravity"
                        label="Shard Gravity"
                        valueLabel={`${glassSettings.gravity.toFixed(2)} g`}
                        min={0.3}
                        max={2.0}
                        step={0.05}
                        value={glassSettings.gravity}
                        accent="teal"
                        onChange={(v) => setGlassSettings((s) => ({ ...s, gravity: v }))}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* MODULE 06: ARTICULATED BOIDS ECOSYSTEM */}
              {params.style === 'boids' && (
                <BoidsLabControls settings={boidsSettings} onChange={setBoidsSettings} />
              )}

              {/* MODULE 07: AUTHENTIC NIGHT SKY AURORA SPECIES */}
              {params.style === 'aurora' && (
                <AuroraLabControls settings={auroraSettings} onChange={setAuroraSettings} />
              )}

              {/* MODULE 08: 3D LOW POLY SEISMIC FRACTURE WORLD */}
              {params.style === 'low-poly' && (
                <LowPolyLabControls settings={lowPolySettings} onChange={setLowPolySettings} />
              )}

              {/* MODULE 09: 3D ORIGAMI TEACHER (1-5 SHEETS & 30 PAPER CONTROLS) */}
              {params.style === 'origami' && (
                <OrigamiLabControls
                  settings={origamiSettings}
                  onChange={setOrigamiSettings}
                  isFullscreen={isFullscreen}
                />
              )}

              {/* MODULE 10: GRASSHOPPER IMAGE-TO-VORONOI MOVING ART */}
              {params.style === 'voronoi' && (
                <>
                  <input
                    ref={voronoiFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleVoronoiImageUpload}
                    className="sr-only"
                    aria-label="Upload any image to transform into moving Grasshopper Voronoi art"
                  />
                  <VoronoiLabControls
                    settings={voronoiSettings}
                    onChange={(updater) => {
                      voronoiCustomFieldRef.current =
                        typeof updater === 'function'
                          ? voronoiCustomFieldRef.current
                          : voronoiCustomFieldRef.current;
                      setVoronoiSettings((prev) => {
                        const next = typeof updater === 'function' ? updater(prev) : updater;
                        if (next.preset !== prev.preset) {
                          voronoiCustomFieldRef.current = null;
                          setVoronoiUploadName('');
                          voronoiBuiltKeyRef.current = '';
                        }
                        return next;
                      });
                    }}
                    uploadName={voronoiUploadName}
                    onUploadClick={() => voronoiFileInputRef.current?.click()}
                    onRelaxClick={handleRelaxVoronoi}
                  />
                </>
              )}

              {/* MODULE 11: KALEIDOSCOPE OPTICAL DIHEDRAL CHAMBER */}
              {params.style === 'kaleidoscope' && (
                <>
                  <input
                    ref={kaleidoFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleKaleidoImageUpload}
                    className="sr-only"
                    aria-label="Upload any photo into the kaleidoscope optical prism"
                  />
                  <KaleidoscopeLabControls
                    settings={kaleidoSettings}
                    onChange={setKaleidoSettings}
                    uploadName={kaleidoUploadName}
                    onUploadClick={() => kaleidoFileInputRef.current?.click()}
                    onClearPaint={handleClearKaleidoPaint}
                  />
                </>
              )}

              {/* MODULE 12: SPIROGRAPH MECHANICAL GUILLOCHÉ LATHE */}
              {params.style === 'spirograph' && (
                <SpirographLabControls
                  settings={spiroSettings}
                  onChange={setSpiroSettings}
                  onStampLayer={handleStampSpiroLayer}
                />
              )}

              {/* MODULE 13: FIREWORKS HANABI BALLISTIC PYROTECHNICS */}
              {params.style === 'fireworks' && (
                <FireworksLabControls
                  settings={fireworksSettings}
                  onChange={setFireworksSettings}
                />
              )}

              {/* MODULE 14: NAVIER-STOKES SMOKE & WIND TUNNEL */}
              {params.style === 'smoke' && (
                <SmokeLabControls settings={smokeSettings} onChange={setSmokeSettings} />
              )}

              {/* MODULE 15: 3D ISOMETRIC CITY METROPOLIS */}
              {params.style === 'isometric-city' && (
                <IsometricCityLabControls settings={citySettings} onChange={setCitySettings} />
              )}

              {/* MODULE 16: GRAY-SCOTT REACTION DIFFUSION PDE */}
              {params.style === 'reaction-diffusion' && (
                <ReactionDiffusionLabControls
                  settings={rdSettings}
                  onChange={setRdSettings}
                  onReseed={handleReseedRd}
                />
              )}

              {/* MODULE 17: 2D SHALLOW-WATER RIPPLES & DOUBLE-SLIT TANK */}
              {params.style === 'water-ripples' && (
                <WaterRipplesLabControls
                  settings={ripplesSettings}
                  onChange={setRipplesSettings}
                />
              )}

              {/* MODULE 18: PHYSARUM SLIME MOLD CHEMOTAXIS */}
              {params.style === 'slime-mold' && (
                <SlimeMoldLabControls settings={slimeSettings} onChange={setSlimeSettings} />
              )}

              {/* MODULE 19: RELATIVISTIC STARFIELD WARP & EVENT HORIZON */}
              {params.style === 'starfield-warp' && (
                <StarfieldWarpLabControls
                  settings={starfieldSettings}
                  onChange={setStarfieldSettings}
                />
              )}

              {/* MODULE 20: STEERABLE 3D INFINITE TUNNEL WORMHOLE */}
              {params.style === 'infinite-tunnel' && (
                <InfiniteTunnelLabControls settings={tunnelSettings} onChange={setTunnelSettings} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Slide-out Chemical Index & 20-Lab Research Reference Side Window */}
      <ChemicalIndexDrawer
        open={isChemIndexOpen}
        onClose={() => setIsChemIndexOpen(false)}
        activeStyle={params.style}
        activeChemicalId={inkSettings.chemicalId}
        onSelectSimulation={handleStyleChange}
        onSelectChemical={(chemId) =>
          setInkSettings((s) => ({ ...s, chemicalId: chemId, toolMode: 'pour' }))
        }
        onTriggerReactionPair={handleTriggerInkReactionPair}
        onRunGuidedExperiment={(styleId, exp) => handleRunGuidedExperiment(exp, styleId)}
      />
    </section>
  );
};
