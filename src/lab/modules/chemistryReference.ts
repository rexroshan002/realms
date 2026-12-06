import type { ChapterStyleId } from '../../data/chapters';
import { CHEMICAL_CATALOG, type ChemicalDef } from './chemicalCatalog';
import { getCommonName } from './chemicalGuide';

export interface ChemistrySimReference {
  id: ChapterStyleId;
  number: string;
  shortLabel: string;
  fullName: string;
  formula: string;
  shortFormula: string;
  discipline: string;
  isChemistryThemed: true;
  tooltipDescription: string;
  wikiSummary: string;
  whatYouSee: string;
  realWorldExamples: readonly string[];
  keyParameters: readonly { name: string; explanation: string }[];
  relatedChemicalIds: readonly string[];
  wikiUrl: string;
}

export interface GeneralSimReference {
  id: ChapterStyleId;
  number: string;
  shortLabel: string;
  fullName: string;
  formula: string;
  discipline: string;
  isChemistryThemed: false;
  wikiSummary: string;
  whatYouSee: string;
  realWorldExamples: readonly string[];
  wikiUrl: string;
}

export type LabSimReference = ChemistrySimReference | GeneralSimReference;

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

/**
 * Formats ASCII chemical formulas such as "H2O", "NaHCO3", or "Fe2O3"
 * into readable Unicode subscript notation ("H₂O", "NaHCO₃", "Fe₂O₃")
 * while keeping leading stoichiometric coefficients (e.g. "2 H2O") and
 * decimals/wavelengths intact.
 */
export function formatChemicalFormula(raw: string): string {
  return raw.replace(/([A-Za-z)\]])(\d+)/g, (_match, prefix: string, digits: string) => {
    const sub = digits
      .split('')
      .map((d) => SUBSCRIPT_DIGITS[d] ?? d)
      .join('');
    return `${prefix}${sub}`;
  });
}

export const CHEMISTRY_SIM_REFERENCES: Readonly<
  Partial<Record<ChapterStyleId, ChemistrySimReference>>
> = {
  ink: {
    id: 'ink',
    number: '01',
    shortLabel: 'Ink Chemistry',
    fullName: 'Aqueous Reaction & Optical Fluid Chemistry',
    formula: 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑',
    shortFormula: 'NaHCO₃ + CH₃COOH → CO₂↑',
    discipline: 'Reaction Kinetics & Fluid Dynamics',
    isChemistryThemed: true,
    tooltipDescription:
      'Mix 218 real acids, bases, alkali metals, pigments, and oxidizers to observe pH color shifts, gas evolution, precipitation, and thermal convection.',
    wikiSummary:
      'Aqueous reaction chemistry studies how dissolved ions, polar solvents, acids, bases, and reactive metals exchange protons and electrons inside a liquid medium. Because every substance has a distinct density, viscosity, pH, and redox potential, pouring two reagents together triggers buoyancy plumes, neutralization fronts, effervescent CO₂ or H₂ bubbles, and vivid color-indicator shifts.',
    whatYouSee:
      'Pour any of the 218 reagents directly onto the canvas or launch a preset experiment. Watch heavy liquids sink beneath oils, acids shift universal pH indicators from violet to crimson, alkali metals ignite on water contact, and dense pigments diffuse along fluid streamlines.',
    realWorldExamples: [
      'Acid–base neutralization & colorimetric pH titration',
      'Elephant toothpaste catalytic decomposition of hydrogen peroxide',
      'Alkali metal exothermic reactions & thermite reduction',
    ],
    keyParameters: [
      {
        name: 'Substance & Brush Size',
        explanation: 'Selects which chemical reagent to pour and how wide the dropper stream is.',
      },
      {
        name: 'Gravity & Fluid Motion',
        explanation: 'Controls buoyancy settling, density stratification, and convective mixing.',
      },
      {
        name: 'Vessel Backdrop',
        explanation: 'Switches between dark contrast studio and backlit laboratory light-table.',
      },
    ],
    relatedChemicalIds: [
      'universal-indicator',
      'hydrochloric-acid',
      'sodium-hydroxide',
      'sodium',
      'hydrogen-peroxide',
      'potassium-permanganate',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Chemical_reaction',
  },

  chrome: {
    id: 'chrome',
    number: '03',
    shortLabel: 'Chrome Orb',
    fullName: 'Non-Newtonian Ferrofluid & Liquid-Metal Alloy',
    formula: 'Ga₀.₆₈₅In₀.₂₁₅Sn₀.₁₀ · Fe₃O₄ (Colloidal Suspension)',
    shortFormula: 'GaInSn · Fe₃O₄',
    discipline: 'Viscoelastic Materials Chemistry',
    isChemistryThemed: true,
    tooltipDescription:
      'Liquid-metal alloys and magnetic ferrofluids yield under shear stress like heavy mercury, then reform into mirror-smooth chrome under surface tension.',
    wikiSummary:
      'Viscoelastic liquid metals—such as eutectic gallium-indium-tin (Galinstan) and magnetite ferrofluids—bridge the boundary between crystalline solids and flowing liquids. Under touch or magnetic shear, inter-particle bonds temporarily yield so the surface ripples organically; once the stress lifts, high metallic surface tension pulls the sphere back to minimum surface energy.',
    whatYouSee:
      'The 3D metallic orb floats motionless until you press or drag directly across its surface. Touching it excites damped viscoelastic waves that ripple like heavy liquid metal before slowly solidifying back into mirror chrome.',
    realWorldExamples: [
      'Galinstan room-temperature liquid-metal thermal interfaces',
      'Magnetorheological ferrofluid dampers in aerospace optics',
      'High-surface-tension mercury & chromium mirror coatings',
    ],
    keyParameters: [
      {
        name: 'Solidification Recovery',
        explanation: 'How quickly elastic restoring force pulls deformed metal back to a sphere.',
      },
      {
        name: 'Ferrofluid Viscosity',
        explanation: 'Internal fluid friction that damps fast ripples into slow, heavy waves.',
      },
      {
        name: 'Chamber Alloy',
        explanation: 'Changes the reflective metallic environment and Fresnel rim chemistry.',
      },
    ],
    relatedChemicalIds: ['mercury', 'gallium', 'iron', 'silver'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Ferrofluid',
  },

  'stained-glass': {
    id: 'stained-glass',
    number: '05',
    shortLabel: 'Stained Glass',
    fullName: 'Silicate Oxide Glass & Brittle Fracture Mechanics',
    formula: 'SiO₂ + Na₂CO₃ + CaCO₃ + (CoO / CuO / Au⁰)',
    shortFormula: 'SiO₂ + CoO / Au⁰',
    discipline: 'Inorganic Materials & Solid-State Chemistry',
    isChemistryThemed: true,
    tooltipDescription:
      'Molten silica doped with trace transition-metal oxides creates vivid cathedral glass that shatters along Griffith stress fractures when struck.',
    wikiSummary:
      'Stained glass is an amorphous silicon dioxide (SiO₂) network softened with soda ash and lime, then colored at the atomic level by transition-metal oxides and metallic nanoparticles: cobalt oxide yields deep sapphire blue, copper(II) oxide produces emerald turquoise, and colloidal gold nanoparticles create ruby red. Because silica lacks crystal slip planes, mechanical impact propagates rapid branching fracture cracks.',
    whatYouSee:
      'Upload any image or pick a cathedral template to convert it into Voronoi leaded glass. Click anywhere on the pane to trigger realistic radial and concentric fracture cracks—or switch to Gravity Shatter to watch broken shards fall.',
    realWorldExamples: [
      'Cobalt(II) silicate blue and colloidal gold ruby cathedral glass',
      'Tempered architectural glass fracture propagation',
      'Borosilicate laboratory glassware thermal-shock resistance',
    ],
    keyParameters: [
      {
        name: 'Impact Force',
        explanation: 'Controls stored elastic strain energy released at the strike point.',
      },
      {
        name: 'Crack Branching',
        explanation: 'Adjusts secondary micro-fracture forks radiating through the glass.',
      },
      {
        name: 'Lead Came Width',
        explanation: 'Thickness of the soft lead-tin H-channels binding individual glass panes.',
      },
    ],
    relatedChemicalIds: ['borosilicate-glass', 'molten-glass', 'cobalt-chloride', 'gold', 'copper'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Stained_glass',
  },

  aurora: {
    id: 'aurora',
    number: '07',
    shortLabel: 'Aurora',
    fullName: 'Magnetospheric Oxygen & Nitrogen Ionosphere Emission',
    formula: 'O(¹S→¹D) 557.7 nm · O(¹D→³P) 630.0 nm · N₂⁺ 427.8 nm',
    shortFormula: 'O* 557.7 nm · N₂⁺',
    discipline: 'Atmospheric & Plasma Chemistry',
    isChemistryThemed: true,
    tooltipDescription:
      'Solar-wind electrons collide with upper-atmosphere oxygen and nitrogen atoms, releasing glowing green, crimson, and violet emission curtains.',
    wikiSummary:
      'Polar auroras are giant natural gas-discharge spectra occurring 90 to 400 kilometers above Earth. Energetic solar-wind electrons guided down geomagnetic field lines excite thermospheric oxygen and nitrogen molecules. When those excited atoms relax to lower energy states, they emit narrow spectral lines: bright emerald green (557.7 nm) and high-altitude crimson (630.0 nm) from atomic oxygen, plus violet-magenta fringes from ionized molecular nitrogen (N₂⁺).',
    whatYouSee:
      'Explore six authentic polar aurora formations—from quiet arcs and sweeping curtains to overhead coronas and rare STEVE sub-auroral ribbons. Move your pointer to tilt the geomagnetic zenith or trigger a substorm burst.',
    realWorldExamples: [
      'Atomic oxygen 557.7 nm green emission at 100–150 km altitude',
      'High-altitude 630.0 nm ruby-red oxygen glow above 250 km',
      'Ionized N₂⁺ violet lower borders during intense geomagnetic storms',
    ],
    keyParameters: [
      {
        name: 'Aurora Species',
        explanation: 'Switches between natural magnetospheric forms like Curtain, Corona, and STEVE.',
      },
      {
        name: 'Geomagnetic Kp Index',
        explanation: 'Higher solar storm activity pushes curtains brighter, faster, and deeper.',
      },
      {
        name: 'Altitude Spectrum',
        explanation: 'Shifts emission balance between low-altitude nitrogen violet and high oxygen red.',
      },
    ],
    relatedChemicalIds: ['oxygen-gas', 'nitrogen-gas', 'helium-gas'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Aurora',
  },

  fireworks: {
    id: 'fireworks',
    number: '13',
    shortLabel: 'Fireworks',
    fullName: 'Pyrotechnic Metal-Salt Atomic Emission Spectroscopy',
    formula: 'KNO₃ + C + S + (Sr²⁺ / Ba²⁺ / Cu²⁺ / Na⁺) → hν',
    shortFormula: 'Sr²⁺ · Ba²⁺ · Cu²⁺ → hν',
    discipline: 'Pyrotechnic & Spectroscopic Chemistry',
    isChemistryThemed: true,
    tooltipDescription:
      'Heated metal salts excite electrons that drop back to lower orbitals, emitting signature colors: strontium red, barium green, copper blue, and sodium gold.',
    wikiSummary:
      'Every firework burst is an open-air atomic emission spectrum. A black-powder lift charge (potassium nitrate, charcoal, and sulfur) propels a spherical shell skyward where a burst charge ignites tiny pressed stars containing metal salts. Thermal energy bumps outer electrons into higher orbitals; as they fall back, each element emits exact photon wavelengths—strontium for crimson, barium for emerald, copper chloride for vivid blue, and titanium or aluminum flakes for white-gold glitter.',
    whatYouSee:
      'Click anywhere in the night sky to launch targeted mortar shells and compare Chrysanthemum, Willow, Crossette, and Palm burst geometries—or fire a choreographed Grand Finale across all metal-salt spectra.',
    realWorldExamples: [
      'Strontium carbonate (SrCO₃) deep red flame test',
      'Barium chloride (BaCl₂) bright green emission stars',
      'Copper(I) chloride (CuCl) precision blue molecular band',
    ],
    keyParameters: [
      {
        name: 'Flame Salt Palette',
        explanation: 'Selects which metal-salt chemistry pigments the incandescent stars.',
      },
      {
        name: 'Shell Pattern',
        explanation: 'Changes the internal star packing inside the mortar shell.',
      },
      {
        name: 'Air Drag & Gravity',
        explanation: 'Controls ballistic arc droop and willow-trail hang time.',
      },
    ],
    relatedChemicalIds: ['gunpowder', 'magnesium-flare', 'copper-sulfate', 'copper', 'sodium'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Pyrotechnic_colorant',
  },

  smoke: {
    id: 'smoke',
    number: '14',
    shortLabel: 'Smoke Plumes',
    fullName: 'Combustion Aerosol & Navier-Stokes Fluid Vorticity',
    formula: 'CₓHᵧ + O₂ → CO₂ + H₂O + C(s) · ρ(∂u/∂t + u·∇u) = −∇p + μ∇²u',
    shortFormula: 'CₓHᵧ + O₂ → C(s) + CO₂',
    discipline: 'Combustion Aerosol & Fluid Chemistry',
    isChemistryThemed: true,
    tooltipDescription:
      'Incomplete hydrocarbon combustion suspends fine carbon aerosols that trace thermal buoyancy, laminar shear layers, and Kármán vortex streets.',
    wikiSummary:
      'Smoke is a colloidal aerosol of microscopic carbon soot particles and condensed droplets suspended in warm exhaust gases from incomplete combustion. Because the hot gas plume is less dense than surrounding air, buoyancy drives upward convection while viscosity and pressure gradients curl the rising column into turbulent eddies and swirling vortex rings governed by the incompressible Navier-Stokes equations.',
    whatYouSee:
      'Drag through the wind tunnel to stir the fluid velocity field directly. Place aerodynamic obstacles—like a cylinder or airfoil—in the stream to watch periodic Kármán vortex streets shed off the trailing edge.',
    realWorldExamples: [
      'Incense smoke transition from smooth laminar flow to turbulence',
      'Wind-tunnel aerosol streamlines over aircraft wings',
      'Volcanic ash and wildfire thermal plume dispersion',
    ],
    keyParameters: [
      {
        name: 'Vorticity Confinement',
        explanation: 'Amplifies fine swirling eddies that would otherwise dissipate numerically.',
      },
      {
        name: 'Buoyancy & Wind',
        explanation: 'Balances upward thermal rise against horizontal wind-tunnel airflow.',
      },
      {
        name: 'Obstacle Geometry',
        explanation: 'Inserts a solid cylinder, airfoil, or prism to test wake turbulence.',
      },
    ],
    relatedChemicalIds: ['charcoal', 'volcanic-ash', 'carbon-dioxide', 'fire', 'crude-oil'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Navier%E2%80%93Stokes_equations',
  },

  'reaction-diffusion': {
    id: 'reaction-diffusion',
    number: '16',
    shortLabel: 'Reaction Diff.',
    fullName: 'Gray-Scott Autocatalytic Reaction-Diffusion Morphogenesis',
    formula: 'U + 2V → 3V · ∂v/∂t = Dᵥ∇²v + uv² − (F + k)v',
    shortFormula: 'U + 2V → 3V',
    discipline: 'Autocatalytic Chemical Kinetics',
    isChemistryThemed: true,
    tooltipDescription:
      'Two reacting chemicals diffuse at different speeds—activator V consumes substrate U to self-organize into coral mazes, spots, and dividing cells.',
    wikiSummary:
      'First proposed by Alan Turing in 1952 and formalized in the Gray-Scott model, reaction-diffusion systems show how simple chemical kinetics can spontaneously create biological patterns. A fast-diffusing nutrient chemical U feeds a slower autocatalytic chemical V via U + 2V → 3V, while V decays at kill rate k and fresh U enters at feed rate F. Tiny nudges in F and k completely transform the macroscopic pattern from leopard spots to brain coral and self-replicating mitosis.',
    whatYouSee:
      'Paint activator chemical V directly into the petri dish or switch between presets like Brain Coral, Cell Mitosis, Fingerprint Labyrinths, and Leopard Spots to watch patterns evolve live.',
    realWorldExamples: [
      'Belousov-Zhabotinsky oscillating chemical spiral waves',
      'Tropical fish stripes, leopard spots, and sea-shell pigmentation',
      'Brain coral calcification ridges and embryonic morphogenesis',
    ],
    keyParameters: [
      {
        name: 'Feed Rate (F)',
        explanation: 'Speed at which fresh nutrient reagent U is replenished into the dish.',
      },
      {
        name: 'Kill Rate (k)',
        explanation: 'Rate at which activator V converts into an inert product and clears out.',
      },
      {
        name: 'Stain Palette',
        explanation: 'Changes the chemical visualization stain from coral reef to microscope ink.',
      },
    ],
    relatedChemicalIds: ['universal-indicator', 'bromothymol-blue', 'fluorescein', 'water'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Reaction%E2%80%93diffusion_system',
  },

  'water-ripples': {
    id: 'water-ripples',
    number: '17',
    shortLabel: 'Water Ripples',
    fullName: 'Liquid H₂O Surface-Wave Optics & Interference',
    formula: 'H₂O(l) · ∂²h/∂t² = c²∇²h − γ(∂h/∂t)',
    shortFormula: 'H₂O · ∂²h/∂t² = c²∇²h',
    discipline: 'Physical Chemistry & Wave Optics',
    isChemistryThemed: true,
    tooltipDescription:
      'Hydrogen-bonded water molecules transmit transverse capillary ripples that refract caustics and form constructive interference fringes.',
    wikiSummary:
      'Liquid water (H₂O) owes its unusually strong surface tension to an extensive hydrogen-bond network between polar molecules. When a droplet or barrier disturbs the surface, gravity and capillary surface tension restore equilibrium by propagating circular waves. Passing light through the curved ripples focuses bright caustic filaments onto the basin floor, while sending waves through two narrow slits reproduces Young’s classic interference pattern.',
    whatYouSee:
      'Click or drag across the water surface to launch expanding ripples and Kelvin wakes, or turn on the Double-Slit Tank barrier to watch constructive and destructive wave interference in real time.',
    realWorldExamples: [
      'Swimming-pool sunlit caustic networks from surface refraction',
      'Ripple-tank demonstration of wave diffraction and interference',
      'Surface-tension capillary ripples vs. deep-water gravity waves',
    ],
    keyParameters: [
      {
        name: 'Damping',
        explanation: 'Viscous energy loss that determines how long ripples echo across the basin.',
      },
      {
        name: 'Refractive Caustics',
        explanation: 'Controls light bending strength through sloped water surfaces.',
      },
      {
        name: 'Tank Barriers',
        explanation: 'Switches between open pond, double-slit diffraction wall, and wave emitters.',
      },
    ],
    relatedChemicalIds: ['water', 'heavy-water', 'brine', 'liquid-soap'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Capillary_wave',
  },

  'slime-mold': {
    id: 'slime-mold',
    number: '18',
    shortLabel: 'Slime Mold',
    fullName: 'Physarum polycephalum Biochemical Chemotaxis',
    formula: 'cAMP / ATP + Actin–Myosin → Shuttle Streaming Transport',
    shortFormula: 'cAMP / ATP → Chemotaxis',
    discipline: 'Biochemistry & Biological Transport',
    isChemistryThemed: true,
    tooltipDescription:
      'A single giant multinucleate cell senses chemical chemoattractants and builds efficient biological transport veins using rhythmic ATP contraction.',
    wikiSummary:
      'Physarum polycephalum is an acellular slime mold that solves complex shortest-path network problems without a brain. Thousands of motile fronts secrete and sense chemical trail markers (chemotaxis). When a branch discovers nutrients such as oat flakes, local biochemical oscillators driven by ATP and cyclic AMP widen that vein while unused branches prune away—producing resilient vascular networks closely resembling real rail and highway systems.',
    whatYouSee:
      'Click anywhere to drop oat nutrient nodes or place UV light repellents. Watch tens of thousands of chemotactic agents explore the petri dish and self-organize into glowing transport veins linking every food source.',
    realWorldExamples: [
      'Tokyo rail-network optimization replicated by Physarum polycephalum',
      'Biochemical chemotaxis in immune white blood cells',
      'Self-healing vascular routing in living organisms',
    ],
    keyParameters: [
      {
        name: 'Sensor Angle & Distance',
        explanation: 'How wide and far each organism samples the chemical pheromone gradient.',
      },
      {
        name: 'Trail Decay Rate',
        explanation: 'How quickly chemical markers evaporate—faster decay prunes weak routes.',
      },
      {
        name: 'Brush Mode',
        explanation: 'Switch between placing nutrient food hubs and repulsive UV light barriers.',
      },
    ],
    relatedChemicalIds: ['biolum-algae', 'bio-moss', 'yeast', 'fluorescein'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Physarum_polycephalum',
  },
};

export const GENERAL_SIM_REFERENCES: Readonly<
  Partial<Record<ChapterStyleId, GeneralSimReference>>
> = {
  'matrix-rain': {
    id: 'matrix-rain',
    number: '02',
    shortLabel: 'Matrix Rain',
    fullName: 'Cascading Phosphor Glyph Stream & Signal Decryption',
    formula: 'I(y, t) = I₀ · exp(−λ · Δy)',
    discipline: 'Typography & Signal VFX',
    isChemistryThemed: false,
    wikiSummary:
      'Simulates high-persistence phosphor CRT columns streaming procedural katakana, hexadecimal, or custom text payloads with real-time cursor decryption and electromagnetic wave distortion.',
    whatYouSee:
      'Sweep your cursor across falling code columns to reveal decoded characters inside the decrypt lens, or click to trigger an expanding EMP wave.',
    realWorldExamples: ['CRT phosphor decay modeling', 'Digital cinema motion-graphics shaders'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Matrix_digital_rain',
  },
  wireframe: {
    id: 'wireframe',
    number: '04',
    shortLabel: 'Wireframe',
    fullName: 'Sobel Edge Extraction & 3D Depth-Field Mesh',
    formula: 'G = √(Gₓ² + Gᵧ²) · z(x, y) = α · L(x, y)',
    discipline: 'Computer Vision & 3D Topology',
    isChemistryThemed: false,
    wikiSummary:
      'Converts any uploaded photo or specimen into a crisp architectural wireframe on a pure white studio canvas using Sobel edge detection and luminance-to-elevation heightfield projection.',
    whatYouSee:
      'Upload an image or switch specimens, then drag to orbit the extruded 3D wireframe mesh in perspective.',
    realWorldExamples: ['CAD wireframe modeling', 'Photogrammetry elevation heightfields'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Wire-frame_model',
  },
  boids: {
    id: 'boids',
    number: '06',
    shortLabel: 'Boids',
    fullName: 'Reynolds Emergent Flocking & Aquatic Schooling',
    formula: 'aᵢ = wₛF_sep + wₐF_align + w_cF_coh',
    discipline: 'Emergent Behavioral Ecology',
    isChemistryThemed: false,
    wikiSummary:
      'Craig Reynolds’ three local steering rules—separation, alignment, and cohesion—generate lifelike fish schools and starling murmurations without any central leader.',
    whatYouSee:
      'Click the water to drop food pellets and watch articulated fish bank, accelerate, and scatter dynamically around predators.',
    realWorldExamples: ['Coral-reef fish schooling', 'Autonomous drone swarm coordination'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Boids',
  },
  'low-poly': {
    id: 'low-poly',
    number: '08',
    shortLabel: 'Low Poly',
    fullName: '3D Faceted Voronoi Terrain & Seismic Fracture',
    formula: 'n̂ = normalize((v₁ − v₀) × (v₂ − v₀))',
    discipline: '3D Procedural Geometry',
    isChemistryThemed: false,
    wikiSummary:
      'Renders flat-shaded polygonal worlds where each triangle reflects a single crisp surface normal, paired with rigid-body seismic shatter impulses on click.',
    whatYouSee:
      'Drag to orbit the 3D faceted landscape and click directly on the mesh to trigger a seismic shockwave.',
    realWorldExamples: ['Delaunay terrain triangulation', 'Real-time 3D fracture physics'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Low_poly',
  },
  origami: {
    id: 'origami',
    number: '09',
    shortLabel: 'Origami',
    fullName: 'Interactive 3D Rigid-Fold Paper Geometry',
    formula: 'Σ α₂ᵢ = Σ α₂ᵢ₊₁ = π  (Kawasaki’s Theorem)',
    discipline: 'Computational Origami & Craft',
    isChemistryThemed: false,
    wikiSummary:
      'Step-by-step interactive 3D origami teacher modeling valley and mountain crease geometry, paper thickness (GSM), translucent fibers, and multi-sheet modular assemblies.',
    whatYouSee:
      'Follow animated fold arrows step by step, scrub any fold angle smoothly from 0% to 100%, and tune 30 authentic paper-craft controls.',
    realWorldExamples: ['Deployable spacecraft solar arrays', 'Miura-ori structural engineering'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Mathematics_of_paper_folding',
  },
  voronoi: {
    id: 'voronoi',
    number: '10',
    shortLabel: 'Voronoi',
    fullName: 'Image-Weighted Parametric Voronoi Tessellation',
    formula: 'V(pᵢ) = { x ∈ ℝ² : ‖x − pᵢ‖ ≤ ‖x − pⱼ‖ }',
    discipline: 'Computational Geometry',
    isChemistryThemed: false,
    wikiSummary:
      'Partitions the canvas into organic convex polygons around density-weighted seed points sampled from any image brightness map, with interactive Lloyd relaxation.',
    whatYouSee:
      'Upload an image or select a preset and drag across cells to warp the moving parametric mesh in real time.',
    realWorldExamples: ['Giraffe coat & dragonfly wing tessellations', 'Parametric architectural facades'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Voronoi_diagram',
  },
  kaleidoscope: {
    id: 'kaleidoscope',
    number: '11',
    shortLabel: 'Kaleidoscope',
    fullName: 'Dihedral Optical Mirror Reflection Chamber',
    formula: 'Dₙ = ⟨r, s | rⁿ = s² = (sr)² = 1⟩',
    discipline: 'Geometric Optics & Symmetry',
    isChemistryThemed: false,
    wikiSummary:
      'Simulates angled first-surface mirrors that fold a wedge of tumbling glass gems, brush strokes, or uploaded photos into crisp n-fold dihedral symmetry.',
    whatYouSee:
      'Drag to paint symmetric strokes inside the optical barrel or click to tumble the refracting glass gems.',
    realWorldExamples: ['Dihedral symmetry groups in crystallography', 'First-surface optical prisms'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Kaleidoscope',
  },
  spirograph: {
    id: 'spirograph',
    number: '12',
    shortLabel: 'Spirograph',
    fullName: 'Hypotrochoid & Epitrochoid Guilloché Lathe',
    formula: 'x(θ) = (R − r)cos θ + d cos((R − r)θ / r)',
    discipline: 'Parametric Curves & Kinematics',
    isChemistryThemed: false,
    wikiSummary:
      'Traces exact mathematical roulette curves produced by a stylus mounted inside or outside rolling gear wheels—the same precision geometry used on banknote engraving lathes.',
    whatYouSee:
      'Tune stator and rotor gear teeth to change petal symmetry, stamp layered ink passes, or instantly complete the closed curve.',
    realWorldExamples: ['Banknote security guilloché engraving', 'Planetary gear kinematics'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Hypotrochoid',
  },
  'isometric-city': {
    id: 'isometric-city',
    number: '15',
    shortLabel: 'Isometric City',
    fullName: 'Procedural 3D Orthographic Urban Generator',
    formula: 'P_iso = R_x(35.264°) · R_y(45°)',
    discipline: 'Procedural Architecture',
    isChemistryThemed: false,
    wikiSummary:
      'Constructs a living orthographic 3D metropolis with zoned towers, parks, transit light streams, and dynamic day-to-night lighting.',
    whatYouSee:
      'Click any city block to construct new towers, spires, or parks and drag to orbit the architectural skyline.',
    realWorldExamples: ['Orthographic architectural axonometrics', 'Procedural urban simulation'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Isometric_projection',
  },
  'starfield-warp': {
    id: 'starfield-warp',
    number: '19',
    shortLabel: 'Starfield Warp',
    fullName: 'Relativistic Aberration & Gravitational Lensing',
    formula: 'cos θ′ = (cos θ + β) / (1 + β cos θ) · β = v/c',
    discipline: 'Relativistic Astrophysics',
    isChemistryThemed: false,
    wikiSummary:
      'Models optical relativistic aberration, Doppler blueshift/redshift starlight stretching, and Schwarzschild-style gravitational lensing as velocity approaches light speed.',
    whatYouSee:
      'Steer your heading with the pointer and click to trigger a hyperjump burst past relativistic star clusters.',
    realWorldExamples: ['Relativistic Doppler shift in astronomy', 'Einstein ring gravitational lensing'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Relativistic_aberration',
  },
  'infinite-tunnel': {
    id: 'infinite-tunnel',
    number: '20',
    shortLabel: 'Infinite Tunnel',
    fullName: 'Non-Euclidean Raymarched Depth Manifold',
    formula: '(u, v) = (atan2(y, x) / 2π, k / √(x² + y²))',
    discipline: 'Spatial Projection Geometry',
    isChemistryThemed: false,
    wikiSummary:
      'Maps polar screen coordinates onto a continuous curved 3D shaft with steerable vanishing points and propagating luminous resonance rings.',
    whatYouSee:
      'Steer the tunnel curvature smoothly with your pointer and click to fire a luminous resonance pulse down the shaft.',
    realWorldExamples: ['Inverse-depth polar projection', 'Real-time procedural shader geometry'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Tunnel_effect_(computer_graphics)',
  },
};

export const CHEMISTRY_SIM_LIST: readonly ChemistrySimReference[] = Object.values(
  CHEMISTRY_SIM_REFERENCES,
).filter((entry): entry is ChemistrySimReference => Boolean(entry));

export function isChemistrySimulation(styleId: ChapterStyleId): boolean {
  return Boolean(CHEMISTRY_SIM_REFERENCES[styleId]);
}

export function getChemistryReference(styleId: ChapterStyleId): ChemistrySimReference | null {
  return CHEMISTRY_SIM_REFERENCES[styleId] ?? null;
}

export function getLabSimReference(styleId: ChapterStyleId): LabSimReference {
  const chem = CHEMISTRY_SIM_REFERENCES[styleId];
  if (chem) return chem;
  const general = GENERAL_SIM_REFERENCES[styleId];
  if (general) return general;
  return CHEMISTRY_SIM_REFERENCES.ink!;
}

export interface ChemicalIndexSearchResult {
  simulations: readonly ChemistrySimReference[];
  compounds: readonly ChemicalDef[];
}

export function searchChemicalIndex(query: string): ChemicalIndexSearchResult {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return {
      simulations: CHEMISTRY_SIM_LIST,
      compounds: CHEMICAL_CATALOG,
    };
  }

  const simulations = CHEMISTRY_SIM_LIST.filter(
    (sim) =>
      sim.fullName.toLowerCase().includes(trimmed) ||
      sim.shortLabel.toLowerCase().includes(trimmed) ||
      sim.formula.toLowerCase().includes(trimmed) ||
      sim.discipline.toLowerCase().includes(trimmed) ||
      sim.tooltipDescription.toLowerCase().includes(trimmed) ||
      sim.wikiSummary.toLowerCase().includes(trimmed),
  );

  const compounds = CHEMICAL_CATALOG.filter((chem) => {
    const common = getCommonName(chem).toLowerCase();
    return (
      common.includes(trimmed) ||
      chem.name.toLowerCase().includes(trimmed) ||
      chem.formula.toLowerCase().includes(trimmed) ||
      formatChemicalFormula(chem.formula).toLowerCase().includes(trimmed) ||
      chem.category.toLowerCase().includes(trimmed) ||
      chem.note.toLowerCase().includes(trimmed)
    );
  });

  return { simulations, compounds };
}
