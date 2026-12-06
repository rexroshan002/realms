import { CHAPTERS, type ChapterStyleId } from '../../data/chapters';
import type { PointerState } from '../renderers';

export type GestureKind = 'hover' | 'drag' | 'click' | 'orbit';

export interface BehaviorVideoChapter {
  index: 0 | 1 | 2;
  startSec: number;
  endSec: number;
  label: string;
  caption: string;
  gesture: GestureKind;
  gestureHint: string;
}

export interface UserGuideGesture {
  action: string;
  effect: string;
}

export interface CardBehaviorGuide {
  styleId: ChapterStyleId;
  paletteId: string;
  durationSec: number;
  headline: string;
  chapters: readonly [BehaviorVideoChapter, BehaviorVideoChapter, BehaviorVideoChapter];
  quickGestures: readonly [UserGuideGesture, UserGuideGesture, UserGuideGesture];
  first60Seconds: readonly [string, string, string];
  keyControls: readonly [string, string, string];
  proTip: string;
}

export interface DemoFrameState {
  pointer: PointerState;
  intensity: number;
  speed: number;
  density: number;
  chapterIndex: 0 | 1 | 2;
  chapter: BehaviorVideoChapter;
  progress: number;
  clampedTime: number;
}

export interface PlatformGuideSection {
  id: string;
  step: string;
  title: string;
  summary: string;
  bullets: readonly string[];
}

export const VIDEO_DURATION_SEC = 9;

export const PLATFORM_USER_GUIDE: readonly PlatformGuideSection[] = [
  {
    id: 'explore-cards',
    step: '01',
    title: 'Preview & Test Directly on Any Card',
    summary:
      'Every dimension card in the catalog is a live mini-lab. Interact directly inside a card preview or watch its 9-second behavior demo reel before opening the full workbench.',
    bullets: [
      'Hover or click Try Live on any card to move your cursor or drag directly across the live simulation.',
      'Click Watch Demo on a card to open the Behavior Video Player with timeline scrubbing, speed control (0.5x–1.5x), and step-by-step captions.',
      'Click Take Control Live inside the video player at any moment to override the demo pointer with your own touch.',
    ],
  },
  {
    id: 'workbench-navigation',
    step: '02',
    title: 'Navigate All 20 Labs with Banks I & II',
    summary:
      'In the Experimental Lab above, simulations are organized into two crisp 10-lab banks so controls stay uncluttered and easy to scan.',
    bullets: [
      'Switch between Bank I (01–10) and Bank II (11–20), then hover or focus any tab to inspect its scientific formula, domain, and plain-English explanation.',
      'Use Play/Pause, Reset, Snapshot PNG, and Expand Fullscreen in the stage footer to capture frames or inspect fine details on a larger canvas.',
      'Use Keyboard Arrow keys or the Previous/Next buttons to step sequentially through all 20 simulations.',
    ],
  },
  {
    id: 'instruments-experiments',
    step: '03',
    title: 'Read Live Instruments & Run Guided Experiments',
    summary:
      'Every lab includes a Deep Research Bench directly below the canvas, modeled after NASA, NOAA, MIT, and PhET interactive science workbenches.',
    bullets: [
      'Track 4 real-time quantitative instrument readouts (such as Reynolds number, Kp geomagnetic index, or ΔV warp factor) that respond dynamically as you adjust sliders.',
      'Click any of the 3 Guided Experiments per lab to load a curated scientific preset and compare the hypothesis with live observations.',
      'Use Custom Presets & Image Uploads in image-driven modules (Wireframe, Stained Glass, Voronoi, Kaleidoscope) to transform your own photos.',
    ],
  },
  {
    id: 'research-reference',
    step: '04',
    title: 'Open the Research Lab & Chemical Index Drawer',
    summary:
      'Need deeper context on an equation, chemical reaction, or physical model? Open the Reference Drawer from the top of the Experimental Lab.',
    bullets: [
      'Inspect institutional benchmarks, core equations, real-world phenomena, and variable definitions for all 20 simulations.',
      'Search the 218-compound Chemical Index for common names, IUPAC formulas, state of matter, and reaction products.',
      'Launch any chemistry simulation straight from its index entry without losing your place.',
    ],
  },
] as const;

export const CARD_BEHAVIOR_GUIDES: Record<ChapterStyleId, CardBehaviorGuide> = {
  ink: {
    styleId: 'ink',
    paletteId: 'torch-abyss',
    durationSec: 9,
    headline: 'Fluid advection & multi-chemical diffusion plumes',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Baseline Diffusion',
        caption: 'Suspended pigment blobs drift along gentle curl-noise currents at equilibrium.',
        gesture: 'hover',
        gestureHint: 'Hover gently to sense ambient drift',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Pointer Vortex Sweep',
        caption: 'Dragging across the fluid pulls pigment filaments into swirling laminar vortices.',
        gesture: 'drag',
        gestureHint: 'Drag across the canvas to stir currents',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'High-Energy Mixing',
        caption: 'Raising turbulence accelerates shear stretching and glowing boundary dispersion.',
        gesture: 'click',
        gestureHint: 'Click to pulse fresh reagent drops',
      },
    ],
    quickGestures: [
      { action: 'Drag', effect: 'Pour active reagent or stir fluid currents smoothly' },
      { action: 'Click', effect: 'Inject a localized pressure drop into the bath' },
      { action: 'Swap Compound', effect: 'Mix 218+ chemicals to trigger exothermic reactions' },
    ],
    first60Seconds: [
      'Open Ink Lab and drag across the bath to pour your first pigment or liquid chemical.',
      'Select a second reactant from the Chemical Drawer and pour it over the first layer to watch live reactions.',
      'Try one of the 3 Guided Experiments below the stage to test density buoyancy and exothermic spikes.',
    ],
    keyControls: ['218+ Chemical Selector', 'Brush Radius & Pour Rate', 'Heat / Shake Bath Impulse'],
    proTip: 'Open the Chemical Index drawer to inspect exact formulas and reaction pairs before mixing.',
  },
  'matrix-rain': {
    styleId: 'matrix-rain',
    paletteId: 'electric-cavern',
    durationSec: 9,
    headline: 'Cascading glyph streams with kinetic head luminescence',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Steady Stream Flow',
        caption: 'Independent character columns descend at staggered velocities with phosphor decay trails.',
        gesture: 'hover',
        gestureHint: 'Observe independent column cadence',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Cursor Wake Disturbance',
        caption: 'Sweeping across columns highlights nearby glyphs and accelerates local stream refresh.',
        gesture: 'drag',
        gestureHint: 'Sweep pointer across falling streams',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Dense Packet Surge',
        caption: 'Higher density and speed intensify glyph brightness for rapid terminal-telemetry playback.',
        gesture: 'click',
        gestureHint: 'Click to trigger a signal burst',
      },
    ],
    quickGestures: [
      { action: 'Hover / Sweep', effect: 'Deflect and brighten passing glyph columns' },
      { action: 'Click', effect: 'Send a horizontal sync pulse through the stream' },
      { action: 'Switch Charset', effect: 'Swap between Katakana, Binary-Hex, Cyber, or custom text' },
    ],
    first60Seconds: [
      'Move your cursor slowly across the rain to see nearby glyphs light up in real time.',
      'Switch the Charset selector to Binary-Hex or type a custom message into the stream.',
      'Increase Speed and Density sliders to compare sparse telemetry against full packet saturation.',
    ],
    keyControls: ['Charset Mode', 'Trail Decay & Glow', 'Column Speed & Density'],
    proTip: 'Use the Snapshot PNG button mid-pulse to export crisp dark-mode backdrops.',
  },
  chrome: {
    styleId: 'chrome',
    paletteId: 'obsidian-mono',
    durationSec: 9,
    headline: 'Viscoelastic liquid-metal orb with specular restoration',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Rest Equilibrium',
        caption: 'The chrome sphere hovers calmly, reflecting studio highlights across its metallic skin.',
        gesture: 'hover',
        gestureHint: 'Resting surface maintains mirror symmetry',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Tactile Surface Deformation',
        caption: 'Touching and dragging indents the surface into a viscoelastic ripple between solid and liquid.',
        gesture: 'drag',
        gestureHint: 'Touch and drag across the chrome surface',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Elastic Recovery',
        caption: 'Releasing the touch allows surface tension to smoothly damp ripples back to a true sphere.',
        gesture: 'click',
        gestureHint: 'Release to watch slow viscous recovery',
      },
    ],
    quickGestures: [
      { action: 'Touch / Press', effect: 'Indent the liquid-metal membrane locally' },
      { action: 'Drag', effect: 'Pull viscoelastic ridges across the metallic horizon' },
      { action: 'Release', effect: 'Let damped harmonic tension restore spherical balance' },
    ],
    first60Seconds: [
      'Click or press directly onto the hovering orb to trigger its first gentle surface indentation.',
      'Drag slowly across the silhouette to stretch the liquid-metal phase, then release and observe recovery.',
      'Run the Mercury Droplet vs. Viscoelastic Gel presets in the Research Bench below to compare damping.',
    ],
    keyControls: ['Viscosity & Surface Tension', 'Metallic Reflection Env', 'Deformation Stiffness'],
    proTip: 'Short, light taps create subtle alien-film surface ripples without over-stretching the shell.',
  },
  wireframe: {
    styleId: 'wireframe',
    paletteId: 'spectral-prism',
    durationSec: 9,
    headline: 'Image-to-mesh topology projection on crisp studio backdrops',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Iso-Grid Projection',
        caption: 'Procedural heightfields map luminance and depth onto an orthographic wireframe lattice.',
        gesture: 'orbit',
        gestureHint: 'Mesh tilts gently to reveal depth contours',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Interactive Perspective Tilt',
        caption: 'Moving the pointer steers pitch and yaw angles, exposing relief peaks across white space.',
        gesture: 'drag',
        gestureHint: 'Drag to orbit camera pitch and yaw',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Subdivision Relief Boost',
        caption: 'Elevating mesh density sharpens ridges and clarifies silhouette edges on uploaded imagery.',
        gesture: 'click',
        gestureHint: 'Click to pulse relief amplitude',
      },
    ],
    quickGestures: [
      { action: 'Drag / Hover', effect: 'Tilt 3D mesh orientation to inspect surface relief' },
      { action: 'Upload Image', effect: 'Convert any white-background photo into a clean wireframe' },
      { action: 'Tune Elevation', effect: 'Scale Z-depth displacement and line precision' },
    ],
    first60Seconds: [
      'Drag across the canvas to rotate the 3D wireframe lattice and inspect depth contours.',
      'Upload any portrait or product photo with a white background using the Image Upload control.',
      'Adjust Grid Density and Elevation Height to balance architectural clarity against organic detail.',
    ],
    keyControls: ['Image Upload (White BG Ready)', 'Mesh Subdivision', 'Elevation & Line Weight'],
    proTip: 'High-contrast silhouettes on clean white backgrounds produce razor-sharp sculptural meshes.',
  },
  'stained-glass': {
    styleId: 'stained-glass',
    paletteId: 'torch-abyss',
    durationSec: 9,
    headline: 'Natural stress-fracture optics & luminous leaded glass facets',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Intact Leaded Mosaic',
        caption: 'Translucent colored panes refract soft light through bevelled lead came seams.',
        gesture: 'hover',
        gestureHint: 'Move light across beveled glass facets',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Impact Fracture Propagation',
        caption: 'Clicking strikes an impact point, branching realistic radial and concentric stress cracks.',
        gesture: 'click',
        gestureHint: 'Click to fracture glass from impact point',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Refractive Light Sweep',
        caption: 'Sweeping light across freshly fractured shards catches internal specular glints.',
        gesture: 'drag',
        gestureHint: 'Drag to sweep skylight angle across shards',
      },
    ],
    quickGestures: [
      { action: 'Click', effect: 'Strike glass to generate natural branching stress cracks' },
      { action: 'Drag', effect: 'Shift directional skylight and glass specular highlights' },
      { action: 'Upload Photo', effect: 'Convert your own artwork into shatterable stained glass' },
    ],
    first60Seconds: [
      'Click anywhere on the glass panel to trigger a physically modeled radial crack network.',
      'Upload an image or switch fracture style to compare tempered spiderwebs against cathedral panes.',
      'Click Heal / Reset Glass to restore the mosaic and strike a different stress point.',
    ],
    keyControls: ['Image-to-Glass Upload', 'Fracture Energy & Branching', 'Lead Came & Light Angle'],
    proTip: 'Click near a corner rather than the center to observe asymmetric boundary crack reflection.',
  },
  boids: {
    styleId: 'boids',
    paletteId: 'electric-cavern',
    durationSec: 9,
    headline: 'Reynolds flocking hydrodynamics with schooling fish silhouettes',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Emergent Schooling',
        caption: 'Autonomous agents balance separation, alignment, and cohesion to form fluid schools.',
        gesture: 'hover',
        gestureHint: 'School self-organizes without a leader',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Predator Evasion Split',
        caption: 'Guiding the pointer through the flock parts the school into synchronized avoidance arcs.',
        gesture: 'drag',
        gestureHint: 'Sweep through flock to part or guide it',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Torus Bait-Ball Cohesion',
        caption: 'Increased density tightens neighbor coupling into a swirling marine bait-ball formation.',
        gesture: 'orbit',
        gestureHint: 'Circle gently to spin a schooling vortex',
      },
    ],
    quickGestures: [
      { action: 'Move Cursor', effect: 'Guide or scatter the fish school dynamically' },
      { action: 'Click & Hold', effect: 'Amplify predator avoidance or feeding attraction' },
      { action: 'Tune Weights', effect: 'Balance Cohesion, Alignment, and Separation forces' },
    ],
    first60Seconds: [
      'Sweep your pointer through the center of the school to watch instant flash-expansion evasion.',
      'Adjust Separation and Alignment controls to turn loose shoals into tight synchronized ribbons.',
      'Try the Murmuration vs. Bait-Ball presets in the Research Bench to inspect live polarization metrics.',
    ],
    keyControls: ['Cohesion / Alignment / Separation', 'School Species & Tail Motion', 'Predator Mode'],
    proTip: 'Watch the Polarization instrument readout jump above 0.85 when Alignment dominates Separation.',
  },
  aurora: {
    styleId: 'aurora',
    paletteId: 'electric-cavern',
    durationSec: 9,
    headline: 'Geomagnetic solar-wind curtains & atmospheric emission bands',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Quiet Arc Glow (557.7 nm)',
        caption: 'Oxygen excitation paints tranquil emerald curtains shimmering along polar field lines.',
        gesture: 'hover',
        gestureHint: 'Calm geomagnetic night sky arc',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Magnetic Zenith Drift',
        caption: 'Dragging shifts magnetic inclination and ripples vertical rays across the horizon.',
        gesture: 'drag',
        gestureHint: 'Drag across sky to bend curtain ribbons',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Substorm Corona Surge',
        caption: 'Elevated solar wind triggers nitrogen violet fringes and rapid pulsating aurora crowns.',
        gesture: 'click',
        gestureHint: 'Click to trigger a geomagnetic substorm',
      },
    ],
    quickGestures: [
      { action: 'Drag Across Sky', effect: 'Bend magnetic field curtains and shift viewing azimuth' },
      { action: 'Click', effect: 'Inject a brief solar-wind particle surge' },
      { action: 'Switch Species', effect: 'Explore Arc, Corona, Diffuse, and STEVE aurora forms' },
    ],
    first60Seconds: [
      'Select an Aurora Species (such as Corona or Pulsating Patch) to see how altitude changes emission color.',
      'Drag horizontally across the night sky to sweep viewing perspective along the auroral oval.',
      'Run the G4 Severe Geomagnetic Storm experiment to raise Kp index and unlock high-altitude red oxygen glow.',
    ],
    keyControls: ['Aurora Species Selector', 'Solar Wind / Kp Index', 'Altitude Emission Bands'],
    proTip: 'Green (557.7 nm) peaks around 110 km altitude while crimson (630.0 nm) appears above 220 km.',
  },
  'low-poly': {
    styleId: 'low-poly',
    paletteId: 'ultraviolet-rift',
    durationSec: 9,
    headline: 'Faceted 3D triangulated meshes with flat-shaded directional light',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Faceted Surface Breathing',
        caption: 'Delaunay-style triangular facets undulate smoothly with crisp flat-shaded lighting.',
        gesture: 'hover',
        gestureHint: 'Observe sharp geometric light normals',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Dynamic Light Steering',
        caption: 'Moving the pointer repositions the key light source, sweeping crisp highlights across planes.',
        gesture: 'drag',
        gestureHint: 'Drag to sweep the directional light angle',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Crystalline Displacement',
        caption: 'Boosting elevation amplitude turns rolling hills into bold architectural crystal peaks.',
        gesture: 'click',
        gestureHint: 'Click to ripple vertex height impulses',
      },
    ],
    quickGestures: [
      { action: 'Drag', effect: 'Orbit the 3D faceted sculpture or shift directional lighting' },
      { action: 'Click', effect: 'Send a height displacement wave across polygon vertices' },
      { action: 'Switch Form', effect: 'Morph between Crystal, Terrain, Planet, and Geodesic forms' },
    ],
    first60Seconds: [
      'Drag across the viewport to rotate the 3D low-poly form and watch flat normals catch the light.',
      'Switch between mesh archetypes (Terrain, Asteroid, Crystal Spire) in the module controls.',
      'Dial Subdivision lower for bold brutalist facets or higher for fine topographic folds.',
    ],
    keyControls: ['3D Mesh Archetype', 'Subdivision & Jitter', 'Wire Overlay & Specular Light'],
    proTip: 'Combining low subdivision with high specular contrast creates iconic editorial poster art.',
  },
  origami: {
    styleId: 'origami',
    paletteId: 'torch-abyss',
    durationSec: 9,
    headline: 'Interactive paper-folding instructor with crease kinematics',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Crease Geometry Blueprint',
        caption: 'Mountain and valley crease vectors map the folding axes of a crisp sheet.',
        gesture: 'hover',
        gestureHint: 'Inspect mountain and valley fold lines',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Guided Fold Progression',
        caption: 'Stepping along the fold angle rotates paper flaps cleanly along hinged seams.',
        gesture: 'drag',
        gestureHint: 'Drag to inspect fold angle from all sides',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Multi-Sheet Assembly',
        caption: 'Layered paper sheets interlock with crisp shadow depth and paper-grain lighting.',
        gesture: 'orbit',
        gestureHint: 'Orbit to verify underside crease alignment',
      },
    ],
    quickGestures: [
      { action: 'Step Forward / Back', effect: 'Follow YouTube-style guided folding lessons step by step' },
      { action: 'Drag Canvas', effect: 'Orbit around the paper sheet to see both sides of each fold' },
      { action: 'Paper Studio', effect: 'Choose from 25+ paper, crease, texture, and multi-sheet controls' },
    ],
    first60Seconds: [
      'Pick a guided lesson (Crane, Kabuto Helmet, Lotus, or Kusudama) in the Origami Studio.',
      'Press Play Step or drag the Fold Progress slider to watch each crease animate with teacher notes.',
      'Switch Paper Texture (Washi, Foil, Dual-Tone) and add up to 5 interlocking sheets.',
    ],
    keyControls: ['Guided Lesson Stepper', '25+ Paper & Crease Controls', '1–5 Multi-Sheet Selector'],
    proTip: 'Toggle Valley/Mountain crease lines on when learning complex reverse folds.',
  },
  voronoi: {
    styleId: 'voronoi',
    paletteId: 'spectral-prism',
    durationSec: 9,
    headline: 'Cellular tessellation & image-driven organic mosaic geometry',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Nearest-Neighbor Cells',
        caption: 'Moving generator seeds partition space into crisp convex Voronoi polygons.',
        gesture: 'hover',
        gestureHint: 'Seeds drift gently, reshaping boundaries',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Interactive Seed Repulsion',
        caption: 'Dragging introduces an active cursor seed that pushes adjacent cell walls aside.',
        gesture: 'drag',
        gestureHint: 'Drag to carve a moving Voronoi cell',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'High-Density Tessellation',
        caption: 'Adding seed density refines coarse stone cells into intricate biological foam.',
        gesture: 'click',
        gestureHint: 'Click to drop new focal tension',
      },
    ],
    quickGestures: [
      { action: 'Move / Drag', effect: 'Insert a live interactive seed that bends neighboring polygons' },
      { action: 'Upload Photo', effect: 'Transform any image into animated Voronoi cellular art' },
      { action: 'Lloyd Relax', effect: 'Smooth irregular polygons into uniform honeycomb proportions' },
    ],
    first60Seconds: [
      'Move your cursor over the tessellation to see nearby cell boundaries continuously recalculate.',
      'Upload any image in the Full Lab to sample real pixel colors into moving Voronoi tiles.',
      'Toggle Lloyd Relaxation and Distance Metric (Euclidean vs. Manhattan) to change cell geometry.',
    ],
    keyControls: ['Image-to-Voronoi Upload', 'Cell Count & Relaxation', 'Distance Metric & Borders'],
    proTip: 'Manhattan distance creates bold diagonal architectural tiles compared to organic Euclidean cells.',
  },
  kaleidoscope: {
    styleId: 'kaleidoscope',
    paletteId: 'spectral-prism',
    durationSec: 9,
    headline: 'Dihedral mirror symmetry & real-time chromatic prism optics',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Radial Mirror Folding',
        caption: 'A single live wedge reflects across n-fold dihedral mirrors into a seamless mandala.',
        gesture: 'hover',
        gestureHint: 'Observe mirrored wedge symmetry',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Live Symmetry Drawing',
        caption: 'Dragging rotates and shifts the internal optical source across every mirror plane at once.',
        gesture: 'drag',
        gestureHint: 'Drag in arcs to paint symmetric mandalas',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Chromatic Dispersion Surge',
        caption: 'Increasing prism intensity multiplies nested petals with vivid spectral edge bloom.',
        gesture: 'orbit',
        gestureHint: 'Trace circles to spin crystal petals',
      },
    ],
    quickGestures: [
      { action: 'Drag', effect: 'Shift and rotate the live mirror optical chamber' },
      { action: 'Click', effect: 'Pulse fresh chromatic crystal facets into symmetry' },
      { action: 'Fold Count', effect: 'Switch between 4-fold, 6-fold, 8-fold, and 12-fold mirrors' },
    ],
    first60Seconds: [
      'Drag smoothly in a slow spiral across the canvas to watch every mirror plane respond together.',
      'Change the Mirror Fold count from 6 to 12 to see dihedral group symmetry double in complexity.',
      'Upload a colorful photo or adjust Zoom to turn everyday textures into stained-crystal patterns.',
    ],
    keyControls: ['Mirror Fold Count (D_n)', 'Rotation Velocity & Zoom', 'Chromatic Prism Shift'],
    proTip: 'Slow circular drags near the outer third of the canvas produce the richest mandala geometry.',
  },
  spirograph: {
    styleId: 'spirograph',
    paletteId: 'torch-abyss',
    durationSec: 9,
    headline: 'Hypotrochoid gear harmonics & precision orbital tracing',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Harmonic Gear Tracing',
        caption: 'A rolling inner gear traces exact mathematical petals according to the R/r ratio.',
        gesture: 'hover',
        gestureHint: 'Pen traces continuous orbital loops',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Pen-Arm Modulation',
        caption: 'Moving the pointer shifts the effective pen offset, morphing sharp cusps into wide ribbons.',
        gesture: 'drag',
        gestureHint: 'Drag outward to widen orbital petal lobes',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Multi-Lobe Resonance',
        caption: 'Raising harmonic intensity layers intersecting rosette orbits with glowing persistence.',
        gesture: 'orbit',
        gestureHint: 'Orbit to phase-shift the rosette curve',
      },
    ],
    quickGestures: [
      { action: 'Drag Radial', effect: 'Modulate pen-arm offset distance live while drawing' },
      { action: 'Gear Ratios', effect: 'Tune Outer Ring (R) and Rolling Gear (r) tooth counts' },
      { action: 'Clear / Trace', effect: 'Start a fresh long-exposure rosette engraving' },
    ],
    first60Seconds: [
      'Watch the rosette close when the gear ratio simplifies—prime ratios yield dense lace patterns.',
      'Adjust Outer Ring R and Inner Gear r sliders in the Lab to predict exact petal counts.',
      'Use Snapshot PNG once a full period closes to save crisp mathematical line art.',
    ],
    keyControls: ['Ring (R) & Gear (r) Teeth', 'Pen Offset Distance (d)', 'Stroke Glow & Persistence'],
    proTip: 'The number of symmetry petals equals R / gcd(R, r) — watch the live Petal Count instrument confirm it.',
  },
  fireworks: {
    styleId: 'fireworks',
    paletteId: 'thermal-magma',
    durationSec: 9,
    headline: 'Ballistic pyrotechnic shells & metal-salt emission spectra',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Ballistic Ascent & Burst',
        caption: 'Mortar shells arc under gravity before detonating into spherical star bursts.',
        gesture: 'hover',
        gestureHint: 'Automatic volley cadence under gravity',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'On-Demand Shell Detonation',
        caption: 'Clicking anywhere launches and bursts an instant custom shell right at your target point.',
        gesture: 'click',
        gestureHint: 'Click anywhere in the night sky to burst',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Grand Finale Barrage',
        caption: 'Rapid clicks and higher density layer cascading willow, chrysanthemum, and strobe trails.',
        gesture: 'drag',
        gestureHint: 'Click rapidly across the horizon for a finale',
      },
    ],
    quickGestures: [
      { action: 'Click Sky', effect: 'Detonate a pyrotechnic burst right at your cursor coordinates' },
      { action: 'Drag Across', effect: 'Paint a choreographed volley sweep across the horizon' },
      { action: 'Metal Salts', effect: 'Switch Sr (red), Ba (green), Cu (blue), and Na (gold) spectra' },
    ],
    first60Seconds: [
      'Click three different spots across the dark sky to trigger staggered multi-altitude bursts.',
      'Switch Shell Archetype (Willow, Chrysanthemum, Peony) to compare drag and ember falloff.',
      'Run the Spectral Emission Test in the Research Bench to inspect flame-test wavelength physics.',
    ],
    keyControls: ['Shell Pattern & Metal Salt', 'Gravity & Air Drag', 'Launch Rate & Ember Trails'],
    proTip: 'Lower gravity slightly while raising trail persistence for dramatic slow-motion willow rain.',
  },
  smoke: {
    styleId: 'smoke',
    paletteId: 'obsidian-mono',
    durationSec: 9,
    headline: 'Buoyant thermal plumes & curled turbulent vorticity',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Laminar Buoyant Rise',
        caption: 'Warm smoke puffs ascend steadily from the emitter, expanding softly as they cool.',
        gesture: 'hover',
        gestureHint: 'Warm thermal column rises cleanly',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Crosswind Shear',
        caption: 'Dragging injects directional wind force, bending the plume into curling Kelvin-Helmholtz eddies.',
        gesture: 'drag',
        gestureHint: 'Drag across plume to push wind gusts',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Turbulent Dissipation',
        caption: 'Higher curl intensity fractures smooth columns into layered atmospheric wisps.',
        gesture: 'orbit',
        gestureHint: 'Swirl cursor to spin smoke vortices',
      },
    ],
    quickGestures: [
      { action: 'Drag Through Plume', effect: 'Apply live wind shear and curl vortices into the smoke' },
      { action: 'Click Emitter', effect: 'Release a buoyant thermal burst puff' },
      { action: 'Adjust Buoyancy', effect: 'Switch between heavy dry-ice fog and fast thermal exhaust' },
    ],
    first60Seconds: [
      'Sweep your pointer horizontally through the rising column to watch realistic wind deflection.',
      'Compare low vs. high Turbulence to observe the laminar-to-turbulent Reynolds transition.',
      'Switch lighting tint to backlight the billowing plumes like a wind-tunnel visualization.',
    ],
    keyControls: ['Buoyancy & Updraft', 'Vorticity / Turbulence', 'Dissipation & Crosswind'],
    proTip: 'Keep speed moderate and vorticity high to study classic von Kármán vortex shedding.',
  },
  'isometric-city': {
    styleId: 'isometric-city',
    paletteId: 'torch-abyss',
    durationSec: 9,
    headline: 'Procedural axonometric skyline with rhythmic architectural light',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Axonometric District Grid',
        caption: 'Isometric towers rise on an aligned grid with dual-tone sunlit and shadowed facades.',
        gesture: 'hover',
        gestureHint: 'City blocks breathe in rhythmic waves',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Interactive Zoning Pulse',
        caption: 'Sweeping across blocks elevates nearby towers and illuminates rooftop beacons.',
        gesture: 'drag',
        gestureHint: 'Move over blocks to raise local skyline',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Metropolis Density Wave',
        caption: 'Higher urban density packs vibrant districts into a kinetic architectural skyline.',
        gesture: 'click',
        gestureHint: 'Click to send an elevation ripple outward',
      },
    ],
    quickGestures: [
      { action: 'Hover / Drag', effect: 'Elevate surrounding towers and spotlight local blocks' },
      { action: 'Click Block', effect: 'Trigger a district-wide elevation pulse wave' },
      { action: 'Time of Day', effect: 'Transition lighting between Dawn, Noon, Dusk, and Night' },
    ],
    first60Seconds: [
      'Move your cursor over the isometric grid to watch individual towers respond to local proximity.',
      'Adjust Building Density and Height Variance to shift from suburban blocks to dense megacities.',
      'Toggle Day/Night lighting and inspect the Urban Floor-Area Ratio in the Research Bench.',
    ],
    keyControls: ['Grid Density & Skyline Scale', 'Lighting & Window Glow', 'Traffic / Pulse Cadence'],
    proTip: 'Use the Dusk palette with high window glow for clean isometric architectural diagrams.',
  },
  'reaction-diffusion': {
    styleId: 'reaction-diffusion',
    paletteId: 'electric-cavern',
    durationSec: 9,
    headline: 'Gray-Scott Turing morphogenesis & biological pattern formation',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Chemical Equilibrium Seed',
        caption: 'Two diffusing chemicals interact across a spatial grid, breaking uniform symmetry.',
        gesture: 'hover',
        gestureHint: 'Activators and inhibitors self-organize',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Activator Seeding',
        caption: 'Dragging paints fresh catalyst concentration that blooms into coral labyrinths and spots.',
        gesture: 'drag',
        gestureHint: 'Drag to paint fresh Turing seed paths',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Morphogenetic Bifurcation',
        caption: 'Shifting feed/kill parameters transitions living coral stripes into mitotic cells.',
        gesture: 'click',
        gestureHint: 'Click to drop new mitotic catalyst dots',
      },
    ],
    quickGestures: [
      { action: 'Drag', effect: 'Paint activator chemical V directly onto the tissue plane' },
      { action: 'Click', effect: 'Seed an isolated point that divides via mitosis' },
      { action: 'Feed / Kill (F, k)', effect: 'Cross phase boundaries from coral to zebra stripes or spots' },
    ],
    first60Seconds: [
      'Drag your initials across the canvas to watch biological labyrinths grow organically along the stroke.',
      'Try the Mitosis, Coral Growth, and Fingerprint Labyrinth presets in the Research Bench.',
      'Adjust Feed (F) and Kill (k) by tiny 0.005 increments—Turing systems are richly sensitive to ratio.',
    ],
    keyControls: ['Feed Rate (F) & Kill Rate (k)', 'Diffusion Ratio (Du/Dv)', 'Seed Brush & Clear'],
    proTip: 'Tiny changes in k (0.058 → 0.062) flip the entire system from spots to connected mazes.',
  },
  'water-ripples': {
    styleId: 'water-ripples',
    paletteId: 'electric-cavern',
    durationSec: 9,
    headline: '2D wave-equation interference & caustic surface refraction',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Gentle Raindrop Rings',
        caption: 'Concentric elliptical wavefronts expand smoothly and attenuate through viscous damping.',
        gesture: 'hover',
        gestureHint: 'Ambient drops emit calm concentric rings',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Multi-Point Interference',
        caption: 'Clicking two nearby spots creates classic constructive and destructive wave interference.',
        gesture: 'click',
        gestureHint: 'Click multiple spots to intersect wavefronts',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Continuous Wake Trail',
        caption: 'Dragging skims the pond surface, generating a V-shaped Kelvin wake across the pool.',
        gesture: 'drag',
        gestureHint: 'Drag across water to carve a boat wake',
      },
    ],
    quickGestures: [
      { action: 'Click', effect: 'Drop a pebble to emit a clean concentric ripple ring' },
      { action: 'Drag', effect: 'Skim the surface to generate a trailing V-shaped Kelvin wake' },
      { action: 'Tune Damping', effect: 'Switch between crisp glass-like reflections and heavy oil' },
    ],
    first60Seconds: [
      'Click twice side-by-side to recreate the famous double-slit constructive wave interference pattern.',
      'Drag steadily across the water to observe the classic 19.5° Kelvin ship-wake envelope.',
      'Increase Rain Density or lower Damping to build shimmering standing-wave caustics.',
    ],
    keyControls: ['Wave Speed & Damping', 'Drop Impulse & Rain Rate', 'Surface Refraction Tint'],
    proTip: 'Pause mid-collision when two rings cross to inspect crisp nodal interference diamonds.',
  },
  'slime-mold': {
    styleId: 'slime-mold',
    paletteId: 'torch-abyss',
    durationSec: 9,
    headline: 'Physarum polycephalum chemotaxis & optimal transport networks',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Foraging Exploration',
        caption: 'Hundreds of autonomous agents sense local chemoattractant trails and radiate outward.',
        gesture: 'hover',
        gestureHint: 'Agents lay and follow pheromone trails',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Nutrient Source Guidance',
        caption: 'Moving the pointer acts as a nutrient beacon, pulling slime hyphae into living veins.',
        gesture: 'drag',
        gestureHint: 'Move pointer to guide foraging veins',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Network Pruning & Fusion',
        caption: 'Strong trails reinforce while weak branches evaporate, converging on shortest paths.',
        gesture: 'orbit',
        gestureHint: 'Pause on nodes to grow thick transport arteries',
      },
    ],
    quickGestures: [
      { action: 'Hold Pointer', effect: 'Place a nutrient hotspot that draws foraging hyphae' },
      { action: 'Drag Slow', effect: 'Lead living Physarum arteries into custom transit maps' },
      { action: 'Sensor Angle', effect: 'Shift between webby meshes and tight branching highways' },
    ],
    first60Seconds: [
      'Rest your cursor in one corner for 3 seconds to watch foraging filaments lock onto the beacon.',
      'Move slowly to a new point and watch the network prune old links while optimizing the new corridor.',
      'Run the Tokyo Rail Network preset in the Research Bench to see biological graph optimization.',
    ],
    keyControls: ['Sensor Angle & Distance', 'Pheromone Decay Rate', 'Agent Count & Turn Speed'],
    proTip: 'Wider sensor angles create lacy biological webs; narrow angles form sharp highway trunks.',
  },
  'starfield-warp': {
    styleId: 'starfield-warp',
    paletteId: 'spectral-prism',
    durationSec: 9,
    headline: 'Relativistic stellar aberration & deep-space perspective flight',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Sub-Light Cruise',
        caption: '3D star coordinates project onto the viewport with smooth depth-cued parallax streaks.',
        gesture: 'hover',
        gestureHint: 'Centered flight through deep starfield',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Helm Pitch & Yaw Steering',
        caption: 'Moving the pointer shifts the vanishing point, banking the starship smoothly across space.',
        gesture: 'drag',
        gestureHint: 'Move pointer to steer heading pitch & yaw',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Relativistic Warp Surge',
        caption: 'Accelerating warp velocity elongates stars into blueshifted hyperspace light-lines.',
        gesture: 'click',
        gestureHint: 'Click & hold for a warp-factor impulse',
      },
    ],
    quickGestures: [
      { action: 'Move Cursor', effect: 'Steer vanishing-point flight heading smoothly in 3D' },
      { action: 'Click / Hold', effect: 'Trigger brief warp acceleration and trail elongation' },
      { action: 'Warp Factor', effect: 'Compare sub-light cruise with relativistic aberration streaks' },
    ],
    first60Seconds: [
      'Glide your cursor around the viewport to bank the starfield perspective like a flight helm.',
      'Slide Speed up to watch point-stars stretch into relativistic aberration light streaks.',
      'Compare the Lorentz Gamma & Doppler Blueshift instruments in the NASA-modeled Research Bench.',
    ],
    keyControls: ['Warp Velocity (v/c)', 'Starfield Density', 'Blueshift & Trail Length'],
    proTip: 'Pair high Density with moderate Speed to inspect true 3D depth parallax between near and far stars.',
  },
  'infinite-tunnel': {
    styleId: 'infinite-tunnel',
    paletteId: 'ultraviolet-rift',
    durationSec: 9,
    headline: 'Non-Euclidean perspective recursion & hypnotic wormhole geometry',
    chapters: [
      {
        index: 0,
        startSec: 0,
        endSec: 3,
        label: 'Recursive Aperture Flight',
        caption: 'Nested geometric frames scale exponentially toward the viewer along a helical axis.',
        gesture: 'hover',
        gestureHint: 'Continuous recursive forward descent',
      },
      {
        index: 1,
        startSec: 3,
        endSec: 6,
        label: 'Wormhole Axis Curving',
        caption: 'Dragging bends the distant focal vanishing point, curving the tunnel corridor dynamically.',
        gesture: 'drag',
        gestureHint: 'Drag to curve the tunnel vanishing point',
      },
      {
        index: 2,
        startSec: 6,
        endSec: 9,
        label: 'Helical Torsion Twist',
        caption: 'Amplifying twist torque rotates successive rings into a high-velocity architectural vortex.',
        gesture: 'orbit',
        gestureHint: 'Circle smoothly to bank through helical rings',
      },
    ],
    quickGestures: [
      { action: 'Move / Drag', effect: 'Bend the wormhole vanishing point left, right, up, or down' },
      { action: 'Click', effect: 'Pulse ring luminance along the recursion depth axis' },
      { action: 'Twist & Shape', effect: 'Morph tunnel cross-sections and angular torsion velocity' },
    ],
    first60Seconds: [
      'Drag your pointer gently around the center to steer around sweeping curves inside the tunnel.',
      'Increase Intensity to wind the rings into a tighter helical torsion spiral.',
      'Use Density to toggle between crisp minimal architectural gates and dense neon corridors.',
    ],
    keyControls: ['Tunnel Cross-Section', 'Helical Twist & Depth', 'Forward Velocity & Glow'],
    proTip: 'Gentle off-center hovering creates an optical banking illusion without losing visual stability.',
  },
};

export function getCardBehaviorGuide(styleId: ChapterStyleId): CardBehaviorGuide {
  return CARD_BEHAVIOR_GUIDES[styleId] ?? CARD_BEHAVIOR_GUIDES.ink;
}

export function formatTimecode(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function clampVideoTime(timeSec: number, durationSec = VIDEO_DURATION_SEC): number {
  if (!Number.isFinite(timeSec)) return 0;
  if (durationSec <= 0) return 0;
  return Math.max(0, Math.min(durationSec, timeSec));
}

export function evaluateDemoChoreography(
  styleId: ChapterStyleId,
  rawTimeSec: number,
  width: number,
  height: number,
): DemoFrameState {
  const guide = getCardBehaviorGuide(styleId);
  const safeW = Math.max(1, Number.isFinite(width) ? width : 320);
  const safeH = Math.max(1, Number.isFinite(height) ? height : 200);
  const duration = guide.durationSec > 0 ? guide.durationSec : VIDEO_DURATION_SEC;
  const looped = Number.isFinite(rawTimeSec)
    ? ((rawTimeSec % duration) + duration) % duration
    : 0;

  let chapterIndex: 0 | 1 | 2 = 0;
  if (looped >= guide.chapters[2].startSec) {
    chapterIndex = 2;
  } else if (looped >= guide.chapters[1].startSec) {
    chapterIndex = 1;
  }
  const chapter = guide.chapters[chapterIndex];
  const localSpan = Math.max(0.01, chapter.endSec - chapter.startSec);
  const localT = Math.max(0, Math.min(1, (looped - chapter.startSec) / localSpan));

  // Style-seeded phase offset so each of the 20 cards has an unmistakable motion signature
  const styleIdx = Math.max(0, CHAPTERS.findIndex((c) => c.id === styleId));
  const phase = styleIdx * 0.65;

  let nx = 0.5;
  let ny = 0.5;
  let active = false;
  let pulse = 0;
  let intensity = 1.05;
  let speed = 1.05;
  let density = 1.05;

  if (chapterIndex === 0) {
    // Stage 1: Calm baseline with subtle ambient gaze
    nx = 0.5 + Math.cos(localT * Math.PI * 1.2 + phase) * 0.14;
    ny = 0.5 + Math.sin(localT * Math.PI * 1.0 + phase) * 0.1;
    active = styleId === 'water-ripples' || styleId === 'fireworks';
    pulse = active && localT > 0.45 && localT < 0.56 ? 0.8 : 0;
    intensity = 0.95;
    speed = 0.95;
    density = 1.0;
  } else if (chapterIndex === 1) {
    // Stage 2: Active gesture choreography (drag sweep, clicks, or orbit)
    active = true;
    if (chapter.gesture === 'click') {
      const clickBeat = (localT * 3) % 1;
      const stepSlot = Math.floor(localT * 3);
      const targets: readonly [number, number][] = [
        [0.32, 0.44],
        [0.68, 0.36],
        [0.5, 0.58],
      ];
      const [tx, ty] = targets[stepSlot % targets.length];
      nx = tx;
      ny = ty;
      pulse = clickBeat < 0.24 ? 1 - clickBeat * 3.5 : 0;
    } else if (chapter.gesture === 'orbit') {
      const theta = localT * Math.PI * 2 + phase;
      nx = 0.5 + Math.cos(theta) * 0.28;
      ny = 0.5 + Math.sin(theta) * 0.26;
      pulse = 0.25;
    } else {
      // Smooth figure-8 sweep across the viewport
      const theta = localT * Math.PI * 2;
      nx = 0.5 + Math.sin(theta) * 0.32;
      ny = 0.5 + Math.sin(theta * 2 + phase * 0.3) * 0.2;
      pulse = localT > 0.18 && localT < 0.28 ? 0.7 : 0;
    }
    intensity = 1.2;
    speed = 1.15;
    density = 1.12;
  } else {
    // Stage 3: Peak impulse / high-energy modulation
    active = true;
    const theta = localT * Math.PI * 2.5 + phase;
    nx = 0.5 + Math.cos(theta) * 0.24;
    ny = 0.5 + Math.sin(theta * 1.5) * 0.22;
    const burstPhase = (localT * 2) % 1;
    pulse = burstPhase < 0.22 ? 0.95 - burstPhase * 3 : 0.15;
    intensity = 1.45;
    speed = 1.32;
    density = 1.3;
  }

  const clampedX = Math.max(0, Math.min(safeW, nx * safeW));
  const clampedY = Math.max(0, Math.min(safeH, ny * safeH));

  return {
    pointer: {
      x: clampedX,
      y: clampedY,
      active,
      pulse: Math.max(0, Math.min(1, pulse)),
    },
    intensity,
    speed,
    density,
    chapterIndex,
    chapter,
    progress: looped / duration,
    clampedTime: looped,
  };
}
