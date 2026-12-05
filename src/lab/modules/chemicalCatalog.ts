export type ChemicalCategory =
  | 'inks'
  | 'solvents'
  | 'oils'
  | 'acids'
  | 'bases'
  | 'alkalis'
  | 'metals'
  | 'salts'
  | 'pyro'
  | 'gases'
  | 'thermal'
  | 'organics';

export type ChemicalPhase = 'solid' | 'powder' | 'liquid' | 'viscous' | 'gas' | 'plasma';

export type ChemicalOptics =
  | 'translucent'
  | 'pigment'
  | 'metallic'
  | 'crystalline'
  | 'matte'
  | 'iridescent'
  | 'emissive'
  | 'vapor';

export type ChemicalTag =
  | 'ink'
  | 'solvent'
  | 'water'
  | 'oil'
  | 'acid'
  | 'superacid'
  | 'base'
  | 'indicator'
  | 'alkali'
  | 'metal'
  | 'noble'
  | 'salt'
  | 'mineral'
  | 'sand'
  | 'glass'
  | 'explosive'
  | 'flammable'
  | 'oxidizer'
  | 'thermite'
  | 'halogen'
  | 'cryo'
  | 'radioactive'
  | 'fire'
  | 'molten'
  | 'bio'
  | 'surfactant'
  | 'catalyst'
  | 'precipitate'
  | 'inert';

export interface ChemicalDef {
  /** Numeric cell ID stored in Uint16Array grid (1..N, 0 is Vacuum/Empty) */
  cellId: number;
  id: string;
  name: string;
  formula: string;
  category: ChemicalCategory;
  phase: ChemicalPhase;
  optics: ChemicalOptics;
  /** Physical density in g/cm^3 (gases < 0.05, oils 0.7-0.9, water 1.0, metals 2.7-22.6) */
  density: number;
  /** Fluid viscosity 0.0 (superfluid) to 1.0 (solid/tar) */
  viscosity: number;
  /** Melting point in °C */
  meltingPoint: number;
  /** Boiling / sublimation point in °C */
  boilingPoint: number;
  /** Starting spawn temperature in °C */
  defaultTemp: number;
  /** pH 0..14 (7 neutral) */
  pH: number;
  /** Base RGB color [0..255] */
  rgb: readonly [number, number, number];
  /** Swatch hex color for UI */
  swatch: string;
  /** Optical opacity 0.12 (clear glass/water) to 1.0 (opaque metal/rock) */
  opacity: number;
  /** Flammability 0..1 */
  flammability: number;
  /** Reactivity / chemical behavior tags */
  tags: readonly ChemicalTag[];
  /** Short laboratory note */
  note: string;
}

export interface CategoryMeta {
  id: ChemicalCategory;
  label: string;
  short: string;
  accent: string;
}

export const CHEMICAL_CATEGORIES: readonly CategoryMeta[] = [
  { id: 'inks', label: 'Inks & Pigments', short: 'INKS', accent: '#ec4899' },
  { id: 'solvents', label: 'Solvents & Aqueous', short: 'SOLVENTS', accent: '#38bdf8' },
  { id: 'oils', label: 'Oils & Hydrocarbons', short: 'OILS', accent: '#d97706' },
  { id: 'acids', label: 'Acids & Corrosives', short: 'ACIDS', accent: '#84cc16' },
  { id: 'bases', label: 'Bases & pH Indicators', short: 'BASES/pH', accent: '#a855f7' },
  { id: 'alkalis', label: 'Alkali & Reactive Metals', short: 'ALKALIS', accent: '#f43f5e' },
  { id: 'metals', label: 'Transition & Liquid Metals', short: 'METALS', accent: '#cbd5e1' },
  { id: 'salts', label: 'Salts & Minerals', short: 'SALTS', accent: '#14b8a6' },
  { id: 'pyro', label: 'Pyrotechnics & Oxidizers', short: 'PYRO', accent: '#f97316' },
  { id: 'gases', label: 'Gases & Halogens', short: 'GASES', accent: '#94a3b8' },
  { id: 'thermal', label: 'Thermal, Cryo & Isotopes', short: 'CRYO/RAD', accent: '#22d3ee' },
  { id: 'organics', label: 'Organics & Bio-Colloids', short: 'BIO', accent: '#22c55e' },
] as const;

type RawChem = [
  id: string,
  name: string,
  formula: string,
  category: ChemicalCategory,
  phase: ChemicalPhase,
  optics: ChemicalOptics,
  density: number,
  viscosity: number,
  meltingPoint: number,
  boilingPoint: number,
  defaultTemp: number,
  pH: number,
  rgb: readonly [number, number, number],
  opacity: number,
  flammability: number,
  tags: readonly ChemicalTag[],
  note: string,
];

function toHex([r, g, b]: readonly [number, number, number]): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

const RAW_CHEMICALS: readonly RawChem[] = [
  // =========================================================================
  // 01. INKS & PIGMENTS (20)
  // =========================================================================
  ['quinacridone-rose', 'Quinacridone Rose Ink', 'C20H12N2O2', 'inks', 'liquid', 'pigment', 1.07, 0.14, -4, 102, 22, 6.8, [224, 38, 126], 0.84, 0, ['ink'], 'Translucent rose pigment that blooms in water'],
  ['alizarin-crimson', 'Alizarin Crimson Ink', 'C14H8O4', 'inks', 'liquid', 'pigment', 1.11, 0.16, -2, 103, 22, 6.6, [176, 18, 44], 0.88, 0, ['ink'], 'Deep botanical crimson glaze ink'],
  ['sumi-ink', 'Sumi Carbon Ink', 'C·H2O', 'inks', 'liquid', 'pigment', 1.14, 0.19, -3, 104, 22, 7.2, [20, 22, 26], 0.96, 0, ['ink'], 'Pine-soot calligraphy ink with velvety trails'],
  ['prussian-blue', 'Prussian Blue Ink', 'Fe4[Fe(CN)6]3', 'inks', 'liquid', 'pigment', 1.16, 0.15, -2, 103, 22, 6.4, [14, 58, 128], 0.9, 0, ['ink'], 'Intense ferrocyanide deep blue pigment'],
  ['ultramarine-ink', 'Ultramarine Blue', 'Na8Al6Si6O24S2', 'inks', 'liquid', 'pigment', 1.18, 0.18, -2, 104, 22, 7.6, [34, 68, 214], 0.88, 0, ['ink'], 'Lapis-derived mineral blue dispersion'],
  ['vermilion-ink', 'Vermilion Cinnabar', 'HgS(aq)', 'inks', 'viscous', 'pigment', 1.48, 0.34, -1, 110, 22, 7.0, [218, 52, 28], 0.94, 0, ['ink'], 'Dense mineral scarlet suspension'],
  ['cobalt-teal', 'Cobalt Teal Ink', 'Co2TiO4', 'inks', 'liquid', 'pigment', 1.12, 0.14, -3, 102, 22, 7.1, [18, 178, 172], 0.84, 0, ['ink'], 'Luminous turquoise mineral glaze'],
  ['viridian-ink', 'Viridian Green Ink', 'Cr2O3·2H2O', 'inks', 'liquid', 'pigment', 1.13, 0.16, -2, 103, 22, 6.9, [22, 134, 96], 0.86, 0, ['ink'], 'Transparent hydrated chromium emerald'],
  ['cadmium-yellow', 'Cadmium Yellow Ink', 'CdS(aq)', 'inks', 'viscous', 'pigment', 1.29, 0.24, -1, 105, 22, 7.0, [242, 198, 26], 0.92, 0, ['ink'], 'High-chroma dense mineral yellow'],
  ['indigo-dye', 'Natural Indigo Dye', 'C16H10N2O2', 'inks', 'liquid', 'pigment', 1.09, 0.15, -3, 102, 22, 7.8, [34, 42, 116], 0.89, 0, ['ink'], 'Vat-dyed midnight blue ink'],
  ['sepia-ink', 'Cuttlefish Sepia', 'C18H10N2O4', 'inks', 'liquid', 'pigment', 1.12, 0.21, -2, 103, 22, 7.1, [104, 68, 42], 0.9, 0, ['ink', 'bio'], 'Warm archival umber sepia ink'],
  ['ochre-ink', 'Yellow Ochre Wash', 'FeO(OH)', 'inks', 'viscous', 'pigment', 1.32, 0.26, -1, 105, 22, 7.2, [196, 138, 44], 0.92, 0, ['ink'], 'Earth iron-hydroxide pigment'],
  ['tyrian-purple', 'Tyrian Purple Ink', 'C16H8Br2N2O2', 'inks', 'liquid', 'pigment', 1.15, 0.17, -2, 104, 22, 7.0, [118, 28, 92], 0.88, 0, ['ink'], 'Imperial dibromoindigo dye'],
  ['carmine-dye', 'Carmine Cochineal', 'C22H20O13', 'inks', 'liquid', 'pigment', 1.06, 0.12, -3, 101, 22, 6.2, [198, 26, 74], 0.82, 0, ['ink', 'indicator'], 'Vivid carminic acid crimson dye'],
  ['titanium-white', 'Titanium White Ink', 'TiO2(aq)', 'inks', 'viscous', 'matte', 1.44, 0.36, -1, 106, 22, 7.4, [242, 240, 236], 0.98, 0, ['ink'], 'High-refractive opaque white pigment'],
  ['phthalo-emerald', 'Phthalo Emerald', 'C32H16CuN8', 'inks', 'liquid', 'pigment', 1.08, 0.13, -3, 102, 22, 6.8, [12, 142, 112], 0.83, 0, ['ink'], 'High-tinting synthetic copper phthalocyanine'],
  ['burnt-umber', 'Burnt Umber Ink', 'Fe2O3·MnO2', 'inks', 'viscous', 'pigment', 1.34, 0.28, -1, 106, 22, 7.1, [82, 46, 28], 0.93, 0, ['ink'], 'Calcined manganese-iron brown wash'],
  ['saffron-ink', 'Saffron Crocin Dye', 'C44H64O24', 'inks', 'liquid', 'translucent', 1.04, 0.1, -2, 101, 22, 6.7, [238, 152, 24], 0.72, 0, ['ink', 'bio'], 'Luminous golden-amber botanical infusion'],
  ['fluorescein', 'Fluorescein Tracer', 'C20H12O5', 'inks', 'liquid', 'emissive', 1.05, 0.1, -2, 101, 22, 7.5, [132, 248, 52], 0.76, 0, ['ink'], 'Hydrological fluorescent yellow-green tracer'],
  ['rhodamine-b', 'Rhodamine B Tracer', 'C28H31ClN2O3', 'inks', 'liquid', 'emissive', 1.06, 0.11, -2, 101, 22, 6.5, [252, 42, 146], 0.78, 0, ['ink'], 'Laser-grade fluorescent magenta fluid dye'],

  // =========================================================================
  // 02. SOLVENTS & AQUEOUS LIQUIDS (18)
  // =========================================================================
  ['water', 'Distilled Water', 'H2O', 'solvents', 'liquid', 'translucent', 1.0, 0.05, 0, 100, 22, 7.0, [148, 206, 232], 0.34, 0, ['water', 'solvent'], 'Pure H2O with crisp meniscus and refraction'],
  ['heavy-water', 'Heavy Water', 'D2O', 'solvents', 'liquid', 'translucent', 1.11, 0.07, 3.8, 101.4, 22, 7.4, [132, 198, 238], 0.38, 0, ['water', 'solvent'], 'Deuterium oxide; denser than normal water'],
  ['brine', 'Saturated Brine', 'NaCl(aq)', 'solvents', 'liquid', 'translucent', 1.2, 0.09, -21, 108, 22, 7.2, [172, 214, 226], 0.42, 0, ['water', 'salt', 'solvent'], 'Dense saline solution; precipitates AgCl'],
  ['ethanol', 'Ethanol (95%)', 'C2H5OH', 'solvents', 'liquid', 'translucent', 0.79, 0.06, -114, 78, 22, 7.0, [202, 228, 236], 0.28, 0.82, ['solvent', 'flammable'], 'Volatile blue-flame laboratory alcohol'],
  ['methanol', 'Methanol', 'CH3OH', 'solvents', 'liquid', 'translucent', 0.79, 0.04, -98, 65, 22, 7.0, [196, 222, 234], 0.26, 0.88, ['solvent', 'flammable'], 'Low-viscosity flammable wood alcohol'],
  ['isopropanol', 'Isopropanol', 'C3H8O', 'solvents', 'liquid', 'translucent', 0.78, 0.08, -89, 82, 22, 7.0, [206, 224, 232], 0.3, 0.8, ['solvent', 'flammable'], 'Rubbing alcohol solvent'],
  ['acetone', 'Acetone', 'C3H6O', 'solvents', 'liquid', 'translucent', 0.78, 0.03, -95, 56, 22, 7.0, [218, 232, 238], 0.25, 0.92, ['solvent', 'flammable'], 'Rapidly evaporating organic ketone solvent'],
  ['glycerine', 'Vegetable Glycerine', 'C3H8O3', 'solvents', 'viscous', 'translucent', 1.26, 0.56, 18, 290, 22, 7.0, [216, 226, 224], 0.48, 0.12, ['solvent'], 'Dense syrupy polyol that slows ink diffusion'],
  ['hydrogen-peroxide', 'Hydrogen Peroxide 30%', 'H2O2', 'solvents', 'liquid', 'translucent', 1.11, 0.07, -26, 108, 22, 5.2, [176, 226, 240], 0.36, 0, ['oxidizer', 'water'], 'Concentrated oxidizer; foams on catalysts'],
  ['liquid-soap', 'Liquid Surfactant', 'R-SO4Na', 'solvents', 'viscous', 'iridescent', 1.04, 0.34, -2, 104, 22, 8.6, [186, 226, 218], 0.58, 0, ['surfactant'], 'Emulsifies oils and breaks surface tension'],
  ['vinegar', 'Distilled Vinegar', 'CH3COOH(aq)', 'solvents', 'liquid', 'translucent', 1.01, 0.06, -2, 101, 22, 2.5, [218, 208, 178], 0.38, 0, ['acid', 'water'], 'Mild acetic acid; fizzes with bicarbonate'],
  ['ammonia-water', 'Ammonia Solution', 'NH4OH', 'solvents', 'liquid', 'translucent', 0.91, 0.05, -58, 38, 22, 11.6, [186, 216, 224], 0.32, 0, ['base', 'solvent'], 'Pungent volatile alkaline solution'],
  ['bleach', 'Sodium Hypochlorite', 'NaClO', 'solvents', 'liquid', 'translucent', 1.11, 0.08, -6, 101, 22, 12.2, [224, 234, 198], 0.44, 0, ['base', 'oxidizer'], 'Alkaline oxidizer; releases Cl2 with acids'],
  ['formaldehyde', 'Formalin Solution', 'CH2O(aq)', 'solvents', 'liquid', 'translucent', 1.08, 0.08, -15, 96, 22, 6.8, [196, 214, 212], 0.36, 0.35, ['solvent'], 'Preservative aqueous aldehyde solution'],
  ['chloroform', 'Chloroform', 'CHCl3', 'solvents', 'liquid', 'translucent', 1.49, 0.05, -63, 61, 22, 7.0, [192, 212, 224], 0.35, 0, ['solvent'], 'Dense non-polar solvent that sinks under water'],
  ['diethyl-ether', 'Diethyl Ether', '(C2H5)2O', 'solvents', 'liquid', 'translucent', 0.71, 0.02, -116, 35, 22, 7.0, [214, 230, 234], 0.24, 0.98, ['solvent', 'flammable'], 'Ultra-light flash-flammable volatile ether'],
  ['turpentine', 'Pine Turpentine', 'C10H16', 'solvents', 'liquid', 'translucent', 0.86, 0.11, -55, 154, 22, 6.8, [216, 202, 152], 0.42, 0.74, ['oil', 'solvent', 'flammable'], 'Resinous artist oil-paint solvent'],
  ['carbon-disulfide', 'Carbon Disulfide', 'CS2', 'solvents', 'liquid', 'translucent', 1.26, 0.04, -111, 46, 22, 7.0, [218, 212, 168], 0.4, 0.96, ['solvent', 'flammable'], 'Dense highly refractive flammable solvent'],

  // =========================================================================
  // 03. OILS, FUELS & HYDROCARBONS (18)
  // =========================================================================
  ['crude-oil', 'Crude Petroleum', 'CnH2n+2', 'oils', 'viscous', 'iridescent', 0.86, 0.42, -30, 260, 22, 7.0, [48, 36, 24], 0.94, 0.76, ['oil', 'flammable'], 'Dark slick crude with iridescent sheen'],
  ['kerosene', 'Kerosene Jet Fuel', 'C12H26', 'oils', 'liquid', 'iridescent', 0.8, 0.12, -40, 210, 22, 7.0, [196, 184, 134], 0.48, 0.82, ['oil', 'flammable'], 'Refined hydrocarbon lamp & turbine fuel'],
  ['gasoline', 'Gasoline Octane', 'C8H18', 'oils', 'liquid', 'iridescent', 0.74, 0.06, -57, 125, 22, 7.0, [216, 194, 108], 0.42, 0.96, ['oil', 'flammable'], 'Highly volatile light motor fuel'],
  ['diesel', 'Diesel Fuel', 'C14H30', 'oils', 'liquid', 'iridescent', 0.84, 0.18, -20, 280, 22, 7.0, [174, 154, 82], 0.56, 0.68, ['oil', 'flammable'], 'Heavier oily distillate fuel'],
  ['napalm', 'Napalm Gel', 'C16H31AlO4', 'oils', 'viscous', 'pigment', 0.92, 0.68, -10, 240, 22, 6.8, [186, 98, 34], 0.86, 0.94, ['oil', 'flammable'], 'Sticky incendiary gel that burns persistently'],
  ['mineral-oil', 'Mineral Oil', 'CnH2n+2', 'oils', 'liquid', 'translucent', 0.85, 0.28, -15, 310, 22, 7.0, [224, 222, 206], 0.38, 0.45, ['oil'], 'Clear inert paraffin oil; protects alkali metals'],
  ['olive-oil', 'Cold-Pressed Olive Oil', 'C57H104O6', 'oils', 'liquid', 'translucent', 0.91, 0.34, -6, 300, 22, 7.0, [168, 166, 48], 0.64, 0.38, ['oil', 'bio'], 'Golden-green botanical lipid immiscible in water'],
  ['silicone-oil', 'Silicone Oil', '(C2H6OSi)n', 'oils', 'viscous', 'translucent', 0.97, 0.46, -50, 350, 22, 7.0, [214, 222, 228], 0.36, 0.05, ['oil', 'inert'], 'Heat-resistant optical polymer fluid'],
  ['linseed-oil', 'Linseed Oil', 'C57H98O6', 'oils', 'viscous', 'translucent', 0.93, 0.32, -20, 315, 22, 7.0, [188, 142, 42], 0.62, 0.48, ['oil', 'bio'], 'Amber drying oil used in oil painting'],
  ['coal-tar', 'Coal Tar Pitch', 'C24H12', 'oils', 'viscous', 'matte', 1.18, 0.78, 10, 340, 22, 6.9, [26, 22, 20], 0.98, 0.52, ['oil', 'flammable'], 'Dense viscous black aromatic tar'],
  ['bitumen', 'Asphalt Bitumen', 'C32H34S', 'oils', 'viscous', 'matte', 1.04, 0.82, 45, 380, 22, 7.0, [36, 34, 32], 0.98, 0.44, ['oil', 'flammable'], 'Thick pitch that flows slowly when warmed'],
  ['paraffin-wax', 'Paraffin Wax', 'C25H52', 'oils', 'solid', 'matte', 0.9, 0.92, 54, 370, 22, 7.0, [232, 224, 202], 0.88, 0.62, ['oil', 'flammable'], 'Translucent wax; melts cleanly above 54°C'],
  ['benzene', 'Benzene', 'C6H6', 'oils', 'liquid', 'iridescent', 0.88, 0.07, 5.5, 80, 22, 7.0, [206, 214, 218], 0.34, 0.9, ['oil', 'solvent', 'flammable'], 'Aromatic ring hydrocarbon with sooty flame'],
  ['toluene', 'Toluene', 'C7H8', 'oils', 'liquid', 'iridescent', 0.87, 0.07, -95, 111, 22, 7.0, [202, 210, 214], 0.36, 0.88, ['oil', 'solvent', 'flammable'], 'Industrial aromatic paint thinner'],
  ['hexane', 'n-Hexane', 'C6H14', 'oils', 'liquid', 'translucent', 0.66, 0.04, -95, 69, 22, 7.0, [218, 228, 232], 0.28, 0.94, ['oil', 'solvent', 'flammable'], 'Ultra-light non-polar alkane that floats high'],
  ['liquid-methane', 'Liquid Methane', 'CH4(l)', 'oils', 'liquid', 'translucent', 0.42, 0.04, -182, -161, -168, 7.0, [186, 224, 244], 0.32, 0.98, ['cryo', 'flammable'], 'Cryogenic rocket fuel; boils explosively at room temp'],
  ['liquid-propane', 'Liquid Propane', 'C3H8(l)', 'oils', 'liquid', 'translucent', 0.58, 0.05, -188, -42, -55, 7.0, [196, 224, 236], 0.34, 0.96, ['cryo', 'flammable'], 'Cold pressurized fuel that flashes to flammable gas'],
  ['biodiesel', 'Amber Biodiesel', 'C19H36O2', 'oils', 'liquid', 'translucent', 0.88, 0.2, -5, 310, 22, 7.0, [208, 168, 56], 0.54, 0.64, ['oil', 'bio', 'flammable'], 'Golden ester fuel immiscible with water'],

  // =========================================================================
  // 04. ACIDS & CORROSIVES (18)
  // =========================================================================
  ['hydrochloric-acid', 'Hydrochloric Acid', 'HCl', 'acids', 'liquid', 'translucent', 1.18, 0.08, -27, 108, 22, 0.4, [184, 224, 128], 0.48, 0, ['acid'], 'Strong mineral acid; etches metals & carbonates'],
  ['sulfuric-acid', 'Sulfuric Acid', 'H2SO4', 'acids', 'viscous', 'translucent', 1.84, 0.32, 10, 337, 22, 0.1, [208, 218, 134], 0.56, 0, ['acid'], 'Dense oily dehydrating acid; chars organics & heats water'],
  ['nitric-acid', 'Fuming Nitric Acid', 'HNO3', 'acids', 'liquid', 'translucent', 1.51, 0.1, -42, 83, 22, 0.3, [224, 186, 86], 0.58, 0, ['acid', 'oxidizer'], 'Oxidizing acid; reacts with copper into NO2 fumes'],
  ['aqua-regia', 'Aqua Regia', 'HNO3+3HCl', 'acids', 'liquid', 'translucent', 1.32, 0.11, -35, 102, 22, 0.0, [238, 148, 38], 0.66, 0, ['acid', 'superacid', 'oxidizer'], 'Royal fuming amber acid capable of dissolving gold & platinum'],
  ['hydrofluoric-acid', 'Hydrofluoric Acid', 'HF', 'acids', 'liquid', 'translucent', 1.15, 0.07, -44, 106, 22, 1.4, [174, 232, 182], 0.44, 0, ['acid', 'superacid'], 'Etches silicate glass and quartz sand rapidly'],
  ['phosphoric-acid', 'Phosphoric Acid', 'H3PO4', 'acids', 'viscous', 'translucent', 1.68, 0.42, 42, 158, 22, 1.5, [204, 218, 206], 0.52, 0, ['acid'], 'Syrupy rust-converting mineral acid'],
  ['perchloric-acid', 'Perchloric Acid', 'HClO4', 'acids', 'liquid', 'translucent', 1.67, 0.14, -17, 203, 22, 0.1, [212, 226, 168], 0.5, 0, ['acid', 'oxidizer'], 'Hyper-oxidizing mineral superacid'],
  ['fluoroantimonic', 'Fluoroantimonic Acid', 'HSbF6', 'acids', 'viscous', 'emissive', 2.88, 0.24, -10, 140, 22, 0.0, [142, 242, 62], 0.74, 0, ['acid', 'superacid'], 'Strongest known superacid; eats nearly all solids'],
  ['chromic-acid', 'Chromic Acid', 'H2CrO4', 'acids', 'liquid', 'pigment', 1.48, 0.18, -5, 115, 22, 0.8, [186, 54, 24], 0.78, 0, ['acid', 'oxidizer'], 'Deep red-orange glassware cleaning oxidizer'],
  ['formic-acid', 'Formic Acid', 'HCOOH', 'acids', 'liquid', 'translucent', 1.22, 0.09, 8.4, 101, 22, 2.2, [196, 224, 164], 0.42, 0.15, ['acid'], 'Pungent organic acid found in ant venom'],
  ['citric-acid', 'Citric Acid Solution', 'C6H8O7', 'acids', 'liquid', 'translucent', 1.24, 0.14, -4, 104, 22, 2.4, [232, 226, 142], 0.44, 0, ['acid', 'bio'], 'Organic citrus acid; reacts gently with bases'],
  ['oxalic-acid', 'Oxalic Acid', 'C2H2O4', 'acids', 'powder', 'crystalline', 1.65, 0.9, 101, 157, 22, 1.3, [232, 236, 224], 0.88, 0, ['acid', 'salt'], 'Crystalline rust-bleaching organic acid'],
  ['glacial-acetic', 'Glacial Acetic Acid', 'CH3COOH', 'acids', 'liquid', 'translucent', 1.05, 0.11, 16.6, 118, 22, 2.0, [212, 222, 198], 0.38, 0.28, ['acid', 'solvent'], 'Anhydrous freezing-crystal acetic acid'],
  ['carbonic-acid', 'Carbonic Acid', 'H2CO3', 'acids', 'liquid', 'translucent', 1.02, 0.06, -1, 95, 22, 4.1, [176, 218, 228], 0.36, 0, ['acid', 'water'], 'Effervescent dissolved CO2 solution'],
  ['boric-acid', 'Boric Acid', 'H3BO3', 'acids', 'powder', 'crystalline', 1.44, 0.9, 171, 300, 22, 5.1, [234, 238, 232], 0.86, 0, ['acid', 'salt'], 'Mild crystalline acid; colors flames green'],
  ['hydrobromic-acid', 'Hydrobromic Acid', 'HBr', 'acids', 'liquid', 'translucent', 1.49, 0.09, -11, 122, 22, 0.2, [214, 194, 126], 0.5, 0, ['acid', 'halogen'], 'Dense pale-amber mineral hydrohalic acid'],
  ['hydroiodic-acid', 'Hydroiodic Acid', 'HI', 'acids', 'liquid', 'translucent', 1.7, 0.11, -51, 127, 22, 0.1, [198, 168, 108], 0.56, 0, ['acid', 'halogen'], 'Very dense reducing hydrohalic acid'],
  ['piranha-solution', 'Piranha Solution', 'H2SO4+H2O2', 'acids', 'liquid', 'emissive', 1.65, 0.18, -5, 130, 58, 0.0, [224, 242, 118], 0.62, 0, ['acid', 'superacid', 'oxidizer'], 'Hot self-heating mixture that vaporizes organic matter'],

  // =========================================================================
  // 05. BASES, ALKALIS & pH INDICATORS (18)
  // =========================================================================
  ['sodium-hydroxide', 'Sodium Hydroxide (Lye)', 'NaOH', 'bases', 'liquid', 'translucent', 1.52, 0.22, 12, 140, 22, 13.8, [186, 174, 232], 0.54, 0, ['base'], 'Strong caustic alkali; neutralizes acids exothermically'],
  ['potassium-hydroxide', 'Potassium Hydroxide', 'KOH', 'bases', 'liquid', 'translucent', 1.46, 0.2, 10, 132, 22, 14.0, [172, 158, 234], 0.54, 0, ['base'], 'Caustic potash lye; turns oils into soap'],
  ['limewater', 'Calcium Hydroxide', 'Ca(OH)2', 'bases', 'liquid', 'translucent', 1.14, 0.12, -1, 102, 22, 12.4, [218, 224, 232], 0.52, 0, ['base'], 'Turns milky white on contact with CO2'],
  ['ammonium-hydroxide', 'Ammonium Hydroxide', 'NH4OH', 'bases', 'liquid', 'translucent', 0.9, 0.06, -55, 39, 22, 11.4, [178, 206, 232], 0.36, 0, ['base'], 'Light alkaline aqueous ammonia'],
  ['baking-soda', 'Sodium Bicarbonate', 'NaHCO3', 'bases', 'powder', 'crystalline', 2.2, 0.9, 50, 851, 22, 8.3, [238, 238, 234], 0.94, 0, ['base', 'salt'], 'Foams vigorously into CO2 when mixed with acid'],
  ['washing-soda', 'Sodium Carbonate', 'Na2CO3', 'bases', 'powder', 'crystalline', 2.54, 0.9, 851, 1600, 22, 11.5, [228, 232, 236], 0.94, 0, ['base', 'salt'], 'Soda ash flux used in glassmaking'],
  ['lithium-hydroxide', 'Lithium Hydroxide', 'LiOH', 'bases', 'powder', 'crystalline', 1.46, 0.9, 462, 924, 22, 13.2, [236, 228, 234], 0.92, 0, ['base', 'salt'], 'Spacecraft CO2 scrubber alkali'],
  ['barium-hydroxide', 'Barium Hydroxide', 'Ba(OH)2', 'bases', 'powder', 'crystalline', 2.18, 0.9, 78, 780, 22, 13.4, [224, 222, 228], 0.92, 0, ['base', 'salt'], 'Endothermic salt-reacting strong base'],
  ['milk-of-magnesia', 'Magnesium Hydroxide', 'Mg(OH)2', 'bases', 'viscous', 'matte', 1.38, 0.44, -1, 102, 22, 10.5, [236, 238, 240], 0.88, 0, ['base'], 'Milky antacid alkaline suspension'],
  ['potash-lye', 'Wood Ash Potash', 'K2CO3', 'bases', 'powder', 'matte', 2.43, 0.9, 891, 1400, 22, 11.6, [206, 204, 198], 0.92, 0, ['base', 'salt'], 'Alkaline wood ash extract'],
  ['litmus', 'Litmus Indicator', 'C7H7NO4', 'bases', 'liquid', 'pigment', 1.03, 0.08, -2, 101, 22, 7.0, [132, 86, 212], 0.72, 0, ['indicator', 'ink'], 'Shifts crimson in acid and deep blue in base'],
  ['phenolphthalein', 'Phenolphthalein', 'C20H14O4', 'bases', 'liquid', 'translucent', 1.01, 0.07, -3, 100, 22, 7.0, [218, 222, 232], 0.34, 0, ['indicator'], 'Colorless in acid; flashes vivid fuchsia in base'],
  ['universal-indicator', 'Universal pH Indicator', 'pH-MIX', 'bases', 'liquid', 'translucent', 1.02, 0.07, -3, 100, 22, 7.0, [42, 186, 118], 0.68, 0, ['indicator', 'ink'], 'Full spectrum pH probe: red acid -> green -> violet base'],
  ['bromothymol-blue', 'Bromothymol Blue', 'C27H28Br2O5S', 'bases', 'liquid', 'translucent', 1.03, 0.08, -2, 100, 22, 7.0, [34, 168, 148], 0.66, 0, ['indicator', 'ink'], 'Yellow in acid, emerald neutral, sapphire in base'],
  ['methyl-orange', 'Methyl Orange', 'C14H14N3NaO3S', 'bases', 'liquid', 'pigment', 1.03, 0.08, -2, 101, 22, 7.0, [238, 148, 34], 0.72, 0, ['indicator', 'ink'], 'Shifts scarlet red below pH 3.1'],
  ['thymol-blue', 'Thymol Blue', 'C27H30O5S', 'bases', 'liquid', 'translucent', 1.03, 0.08, -2, 101, 22, 7.0, [224, 188, 52], 0.64, 0, ['indicator', 'ink'], 'Dual-range red-yellow-blue pH indicator'],
  ['methylene-blue', 'Methylene Blue', 'C16H18ClN3S', 'bases', 'liquid', 'pigment', 1.05, 0.09, -2, 101, 22, 7.0, [24, 78, 218], 0.8, 0, ['indicator', 'ink'], 'Redox clock-reaction cobalt dye'],
  ['cabbage-indicator', 'Anthocyanin Extract', 'C15H11O6+', 'bases', 'liquid', 'pigment', 1.02, 0.08, -2, 101, 22, 7.0, [142, 58, 178], 0.72, 0, ['indicator', 'bio', 'ink'], 'Natural purple pH dye: pink acid, teal-yellow base'],

  // =========================================================================
  // 06. ALKALI & REACTIVE METALS (18)
  // =========================================================================
  ['lithium', 'Lithium Metal', 'Li', 'alkalis', 'solid', 'metallic', 0.53, 1.0, 180, 1342, 22, 13.0, [196, 202, 210], 0.98, 0.7, ['alkali', 'metal'], 'Lightest metal; floats and fizzes crimson on water'],
  ['sodium', 'Sodium Metal', 'Na', 'alkalis', 'solid', 'metallic', 0.97, 1.0, 98, 883, 22, 13.5, [212, 216, 220], 0.98, 0.85, ['alkali', 'metal'], 'Soft silver alkali; melts & ignites violently in water'],
  ['potassium', 'Potassium Metal', 'K', 'alkalis', 'solid', 'metallic', 0.86, 1.0, 63.5, 759, 22, 13.8, [202, 198, 216], 0.98, 0.92, ['alkali', 'metal'], 'Ignites instantly with lilac flame on water contact'],
  ['rubidium', 'Rubidium Metal', 'Rb', 'alkalis', 'solid', 'metallic', 1.53, 1.0, 39.3, 688, 22, 14.0, [194, 188, 202], 0.98, 0.96, ['alkali', 'metal', 'explosive'], 'Detonates rapidly on water or moist air'],
  ['cesium', 'Cesium Metal', 'Cs', 'alkalis', 'viscous', 'metallic', 1.93, 0.55, 28.5, 671, 22, 14.0, [224, 202, 132], 0.98, 0.99, ['alkali', 'metal', 'explosive'], 'Pale-gold low-melting alkali; shatters glass on water'],
  ['francium', 'Francium-223', 'Fr', 'alkalis', 'viscous', 'emissive', 2.48, 0.45, 27, 677, 45, 14.0, [242, 176, 118], 0.98, 1.0, ['alkali', 'metal', 'explosive', 'radioactive'], 'Hyper-reactive radioactive alkali super-blast'],
  ['magnesium', 'Magnesium Ribbon', 'Mg', 'alkalis', 'solid', 'metallic', 1.74, 1.0, 650, 1091, 22, 10.0, [220, 226, 232], 0.98, 0.78, ['metal', 'flammable'], 'Burns with blinding actinic white flame'],
  ['calcium-metal', 'Calcium Metal', 'Ca', 'alkalis', 'solid', 'metallic', 1.55, 1.0, 842, 1484, 22, 12.2, [192, 194, 198], 0.98, 0.5, ['alkali', 'metal'], 'Sinks in water and releases steady hydrogen bubbles'],
  ['strontium-metal', 'Strontium Metal', 'Sr', 'alkalis', 'solid', 'metallic', 2.64, 1.0, 777, 1382, 22, 12.6, [206, 198, 186], 0.98, 0.65, ['alkali', 'metal'], 'Reacts briskly with water; deep red pyrotechnic glow'],
  ['barium-metal', 'Barium Metal', 'Ba', 'alkalis', 'solid', 'metallic', 3.51, 1.0, 727, 1897, 22, 13.0, [186, 188, 182], 0.98, 0.65, ['alkali', 'metal'], 'Heavy alkaline-earth metal; green flame spectrum'],
  ['beryllium', 'Beryllium', 'Be', 'alkalis', 'solid', 'metallic', 1.85, 1.0, 1287, 2469, 22, 7.0, [164, 174, 178], 0.98, 0.1, ['metal'], 'Ultra-stiff grey aerospace metal'],
  ['aluminum-powder', 'Aluminum Powder', 'Al', 'alkalis', 'powder', 'metallic', 2.7, 0.9, 660, 2470, 22, 7.0, [204, 210, 218], 0.96, 0.68, ['metal', 'flammable'], 'Fine metallic powder; fuels thermite & flash reactions'],
  ['zinc-granules', 'Zinc Granules', 'Zn', 'alkalis', 'powder', 'metallic', 7.14, 0.9, 420, 907, 22, 7.0, [158, 168, 178], 0.96, 0.25, ['metal'], 'Fizzes rapidly in HCl producing hydrogen gas'],
  ['nak-alloy', 'NaK Liquid Alloy', 'NaK', 'alkalis', 'liquid', 'metallic', 0.87, 0.08, -12.6, 785, 22, 13.8, [224, 228, 234], 0.98, 0.98, ['alkali', 'metal', 'explosive'], 'Room-temp liquid silver alkali; pyrophoric on water'],
  ['lithium-hydride', 'Lithium Hydride', 'LiH', 'alkalis', 'powder', 'crystalline', 0.78, 0.9, 689, 1000, 22, 13.2, [218, 222, 228], 0.92, 0.84, ['alkali', 'flammable'], 'Generates massive hydrogen volume on water contact'],
  ['sodium-hydride', 'Sodium Hydride', 'NaH', 'alkalis', 'powder', 'crystalline', 1.39, 0.9, 425, 800, 22, 13.8, [210, 212, 216], 0.92, 0.9, ['alkali', 'flammable'], 'Superbase powder; ignites in moisture'],
  ['calcium-carbide', 'Calcium Carbide', 'CaC2', 'alkalis', 'powder', 'matte', 2.22, 0.9, 2160, 2300, 22, 11.5, [112, 114, 118], 0.96, 0.45, ['alkali', 'mineral'], 'Produces flammable acetylene gas on contact with water'],
  ['magnesium-turnings', 'Magnesium Turnings', 'Mg(s)', 'alkalis', 'powder', 'metallic', 1.74, 0.9, 650, 1091, 22, 9.5, [214, 222, 228], 0.96, 0.85, ['metal', 'flammable'], 'Shaved metallic curls; easy Grignard & flare ignition'],

  // =========================================================================
  // 07. TRANSITION, NOBLE & LIQUID METALS (18)
  // =========================================================================
  ['mercury', 'Liquid Mercury', 'Hg', 'metals', 'liquid', 'metallic', 13.53, 0.14, -38.8, 357, 22, 7.0, [212, 218, 226], 1.0, 0, ['metal'], 'Ultra-dense mirror-silver liquid metal; floats iron'],
  ['gallium', 'Liquid Gallium', 'Ga', 'metals', 'liquid', 'metallic', 6.09, 0.18, 29.8, 2400, 32, 7.0, [196, 208, 222], 1.0, 0, ['metal'], 'Silvery metal that melts in the palm of a hand'],
  ['molten-gold', 'Molten Gold', 'Au(l)', 'metals', 'viscous', 'emissive', 17.3, 0.28, 1064, 2856, 1180, 7.0, [255, 204, 64], 1.0, 0, ['metal', 'noble', 'molten'], 'Incandescent liquid gold; cools into solid bullion'],
  ['gold', 'Solid Gold', 'Au', 'metals', 'solid', 'metallic', 19.32, 1.0, 1064, 2856, 22, 7.0, [232, 186, 54], 1.0, 0, ['metal', 'noble'], 'Noble metal impervious to single acids; yields to Aqua Regia'],
  ['silver', 'Fine Silver', 'Ag', 'metals', 'solid', 'metallic', 10.49, 1.0, 962, 2162, 22, 7.0, [224, 228, 234], 1.0, 0, ['metal', 'noble'], 'High-reflectivity noble metal'],
  ['copper', 'Pure Copper', 'Cu', 'metals', 'solid', 'metallic', 8.96, 1.0, 1085, 2562, 22, 7.0, [202, 116, 72], 1.0, 0, ['metal'], 'Warm reddish conductor; turns nitric acid teal-blue'],
  ['iron', 'Wrought Iron', 'Fe', 'metals', 'solid', 'metallic', 7.87, 1.0, 1538, 2862, 22, 7.0, [122, 126, 134], 1.0, 0, ['metal'], 'Structural ferromagnetic metal; rusts in wet acid'],
  ['steel', 'Stainless Steel', 'Fe·Cr·Ni', 'metals', 'solid', 'metallic', 8.0, 1.0, 1480, 2900, 22, 7.0, [156, 162, 170], 1.0, 0, ['metal', 'inert'], 'Corrosion-resistant lab vessel wall alloy'],
  ['titanium', 'Titanium Grade-5', 'Ti', 'metals', 'solid', 'metallic', 4.51, 1.0, 1668, 3287, 22, 7.0, [168, 172, 180], 1.0, 0, ['metal', 'inert'], 'Lightweight high-melting refractory metal'],
  ['platinum', 'Platinum Catalyst', 'Pt', 'metals', 'solid', 'metallic', 21.45, 1.0, 1768, 3825, 22, 7.0, [218, 222, 228], 1.0, 0, ['metal', 'noble', 'catalyst'], 'Ultra-dense catalytic noble metal; decomposes H2O2'],
  ['tungsten', 'Tungsten', 'W', 'metals', 'solid', 'metallic', 19.25, 1.0, 3422, 5555, 22, 7.0, [118, 122, 128], 1.0, 0, ['metal', 'inert'], 'Highest melting point pure metal; crucible liner'],
  ['lead', 'Dense Lead', 'Pb', 'metals', 'solid', 'metallic', 11.34, 1.0, 327, 1749, 22, 7.0, [104, 108, 118], 1.0, 0, ['metal'], 'Soft radiation-shielding low-melting heavy metal'],
  ['tin', 'Tin Metal', 'Sn', 'metals', 'solid', 'metallic', 7.29, 1.0, 232, 2602, 22, 7.0, [192, 198, 204], 1.0, 0, ['metal'], 'Silvery solder metal; melts easily at 232°C'],
  ['bismuth', 'Bismuth Crystal', 'Bi', 'metals', 'solid', 'iridescent', 9.78, 1.0, 271, 1564, 22, 7.0, [174, 148, 204], 1.0, 0, ['metal'], 'Iridescent rainbow hopper-crystal metal'],
  ['cobalt-metal', 'Cobalt Metal', 'Co', 'metals', 'solid', 'metallic', 8.9, 1.0, 1495, 2927, 22, 7.0, [134, 148, 172], 1.0, 0, ['metal'], 'Bluish ferromagnetic transition metal'],
  ['nickel', 'Nickel Metal', 'Ni', 'metals', 'solid', 'metallic', 8.91, 1.0, 1455, 2913, 22, 7.0, [188, 188, 178], 1.0, 0, ['metal', 'catalyst'], 'Lustrous silvery catalyst metal'],
  ['chromium', 'Chromium', 'Cr', 'metals', 'solid', 'metallic', 7.19, 1.0, 1907, 2671, 22, 7.0, [206, 214, 222], 1.0, 0, ['metal'], 'Mirror-hard steely transition metal'],
  ['osmium', 'Osmium', 'Os', 'metals', 'solid', 'metallic', 22.59, 1.0, 3033, 5012, 22, 7.0, [118, 132, 152], 1.0, 0, ['metal', 'noble'], 'Densest naturally occurring element on Earth'],

  // =========================================================================
  // 08. SALTS, CRYSTALS & MINERALS (18)
  // =========================================================================
  ['quartz-sand', 'Quartz Sand', 'SiO2', 'salts', 'powder', 'crystalline', 2.65, 0.9, 1450, 2950, 22, 7.0, [214, 186, 128], 0.96, 0, ['sand', 'mineral'], 'Silica grains; fuses into clear glass above 1450°C'],
  ['basalt', 'Volcanic Basalt', 'MgFeSiO4', 'salts', 'solid', 'matte', 2.95, 1.0, 1200, 2800, 22, 7.0, [68, 64, 62], 1.0, 0, ['mineral'], 'Dense dark igneous chamber wall rock'],
  ['granite', 'Speckled Granite', 'SiO2·Al2O3', 'salts', 'solid', 'crystalline', 2.75, 1.0, 1260, 2900, 22, 7.0, [132, 126, 122], 1.0, 0, ['mineral'], 'Crystalline coarse-grained crustal stone'],
  ['limestone', 'Limestone Marble', 'CaCO3', 'salts', 'solid', 'matte', 2.71, 1.0, 1339, 2850, 22, 9.2, [212, 206, 194], 0.98, 0, ['mineral', 'base'], 'Effervesces rapidly with acids into CO2 bubbles'],
  ['table-salt', 'Halite Table Salt', 'NaCl', 'salts', 'powder', 'crystalline', 2.16, 0.9, 801, 1465, 22, 7.0, [238, 240, 244], 0.9, 0, ['salt'], 'Dissolves in water into brine; precipitates AgNO3'],
  ['copper-sulfate', 'Copper(II) Sulfate', 'CuSO4·5H2O', 'salts', 'powder', 'crystalline', 2.28, 0.9, 110, 650, 22, 4.2, [26, 144, 232], 0.9, 0, ['salt', 'precipitate'], 'Electric azure crystal; dissolves into vivid blue water'],
  ['potassium-permanganate', 'Potassium Permanganate', 'KMnO4', 'salts', 'powder', 'crystalline', 2.7, 0.9, 240, 600, 22, 7.2, [134, 18, 126], 0.94, 0, ['salt', 'oxidizer', 'ink'], 'Deep violet crystals; blooms magenta tendrils in water'],
  ['sodium-acetate', 'Sodium Acetate (Hot Ice)', 'CH3COONa', 'salts', 'liquid', 'translucent', 1.45, 0.24, 58, 122, 22, 8.9, [212, 224, 236], 0.52, 0, ['salt', 'precipitate'], 'Supercooled liquid that snaps into warm crystal needles'],
  ['sodium-silicate', 'Water Glass (Silicate)', 'Na2SiO3', 'salts', 'viscous', 'translucent', 1.39, 0.38, 1088, 1800, 22, 11.4, [202, 218, 222], 0.44, 0, ['salt', 'base'], 'Grows osmotic Chemical Garden crystal spires with salts'],
  ['silver-nitrate', 'Silver Nitrate', 'AgNO3', 'salts', 'liquid', 'translucent', 1.35, 0.1, 212, 440, 22, 5.8, [208, 216, 224], 0.42, 0, ['salt', 'oxidizer'], 'Forms instant milky-white AgCl clouds with salt/brine'],
  ['cobalt-chloride', 'Cobalt(II) Chloride', 'CoCl2', 'salts', 'powder', 'crystalline', 3.35, 0.9, 735, 1049, 22, 5.5, [198, 44, 108], 0.9, 0, ['salt', 'precipitate'], 'Rose-magenta crystals; grows blue-violet chemical towers'],
  ['iron-chloride', 'Iron(III) Chloride', 'FeCl3', 'salts', 'liquid', 'translucent', 1.42, 0.16, 306, 315, 22, 1.8, [188, 112, 22], 0.72, 0, ['salt', 'acid'], 'Amber PCB copper-etching acidic salt solution'],
  ['alum-crystal', 'Potassium Alum', 'KAl(SO4)2', 'salts', 'powder', 'crystalline', 1.76, 0.9, 92.5, 200, 22, 3.8, [224, 234, 240], 0.82, 0, ['salt'], 'Clear octahedral mineral crystal salt'],
  ['malachite', 'Malachite Mineral', 'Cu2CO3(OH)2', 'salts', 'solid', 'crystalline', 4.0, 1.0, 1080, 2100, 22, 8.2, [28, 146, 98], 0.96, 0, ['mineral', 'base'], 'Banded emerald copper carbonate stone'],
  ['pyrite', 'Iron Pyrite', 'FeS2', 'salts', 'solid', 'metallic', 5.01, 1.0, 1177, 2200, 22, 7.0, [196, 174, 96], 0.98, 0, ['mineral', 'metal'], 'Brassy metallic fool’s gold cubic sulfide'],
  ['obsidian', 'Volcanic Obsidian', 'SiO2·Fe3O4', 'salts', 'solid', 'crystalline', 2.4, 1.0, 1150, 2600, 22, 7.0, [36, 32, 44], 0.96, 0, ['glass', 'mineral'], 'Glossy black volcanic glass formed from quenched lava'],
  ['borosilicate-glass', 'Borosilicate Lab Glass', 'SiO2·B2O3', 'salts', 'solid', 'translucent', 2.23, 1.0, 1650, 2950, 22, 7.0, [202, 224, 234], 0.36, 0, ['glass', 'inert'], 'Crystal-clear thermal-shock resistant beaker wall'],
  ['chalk', 'Chalk Powder', 'CaCO3(p)', 'salts', 'powder', 'matte', 2.45, 0.9, 1339, 2850, 22, 9.0, [236, 234, 228], 0.94, 0, ['mineral', 'base'], 'Fine white carbonate dust; fizzes in acids'],

  // =========================================================================
  // 09. PYROTECHNICS, EXPLOSIVES & OXIDIZERS (18)
  // =========================================================================
  ['gunpowder', 'Black Gunpowder', 'KNO3·C·S', 'pyro', 'powder', 'matte', 1.72, 0.9, 400, 800, 22, 7.0, [68, 72, 80], 0.96, 0.98, ['explosive', 'flammable'], 'Classic deflagrating black powder charge'],
  ['thermite', 'Iron Thermite', 'Fe2O3+2Al', 'pyro', 'powder', 'metallic', 3.4, 0.9, 1600, 2900, 22, 7.0, [142, 74, 58], 0.98, 0.85, ['thermite', 'flammable'], 'Ignites at high heat to 2500°C molten iron slag'],
  ['nitroglycerin', 'Nitroglycerin', 'C3H5N3O9', 'pyro', 'liquid', 'translucent', 1.6, 0.16, 14, 218, 22, 6.8, [226, 224, 192], 0.46, 1.0, ['explosive', 'flammable'], 'Shock-sensitive oily liquid high explosive'],
  ['tnt', 'Trinitrotoluene (TNT)', 'C7H5N3O6', 'pyro', 'solid', 'crystalline', 1.65, 1.0, 80.3, 240, 22, 7.0, [214, 184, 92], 0.96, 0.96, ['explosive'], 'Pale yellow crystalline military explosive'],
  ['c4', 'C-4 Composition', 'RDX·C8', 'pyro', 'solid', 'matte', 1.73, 1.0, 205, 320, 22, 7.0, [218, 212, 192], 0.98, 0.92, ['explosive'], 'Moldable high-brisance plastic explosive'],
  ['flash-powder', 'Flash Powder', 'KClO4+Al', 'pyro', 'powder', 'metallic', 2.1, 0.9, 550, 1200, 22, 7.0, [188, 194, 202], 0.96, 1.0, ['explosive', 'flammable'], 'Blinding white-hot acoustic flash charge'],
  ['white-phosphorus', 'White Phosphorus', 'P4', 'pyro', 'solid', 'emissive', 1.82, 1.0, 44.1, 280, 28, 6.5, [242, 238, 196], 0.92, 1.0, ['flammable', 'explosive'], 'Self-ignites in warm air with dense white smoke'],
  ['red-phosphorus', 'Red Phosphorus', 'Pn', 'pyro', 'powder', 'matte', 2.34, 0.9, 590, 800, 22, 6.8, [158, 36, 38], 0.96, 0.86, ['flammable'], 'Deep crimson match-striker allotrope'],
  ['potassium-chlorate', 'Potassium Chlorate', 'KClO3', 'pyro', 'powder', 'crystalline', 2.32, 0.9, 356, 400, 22, 7.0, [234, 236, 242], 0.92, 0.4, ['oxidizer', 'salt'], 'Violet-flame oxidizer; violently ignites sugar & fuels'],
  ['potassium-nitrate', 'Saltpeter (KNO3)', 'KNO3', 'pyro', 'powder', 'crystalline', 2.11, 0.9, 334, 400, 22, 7.0, [232, 230, 224], 0.92, 0.25, ['oxidizer', 'salt'], 'Oxygen-rich smoke bomb & rocket oxidizer'],
  ['ammonium-nitrate', 'Ammonium Nitrate', 'NH4NO3', 'pyro', 'powder', 'crystalline', 1.72, 0.9, 170, 210, 22, 5.4, [236, 236, 232], 0.92, 0.65, ['oxidizer', 'explosive', 'salt'], 'Endothermic in water; explosive under intense fire'],
  ['picric-acid', 'Picric Acid', 'C6H3N3O7', 'pyro', 'powder', 'crystalline', 1.76, 0.9, 122, 300, 22, 1.2, [236, 214, 46], 0.94, 0.96, ['explosive', 'acid'], 'Bright lemon-yellow explosive nitro-phenol'],
  ['lead-azide', 'Lead Azide', 'Pb(N3)2', 'pyro', 'powder', 'crystalline', 4.71, 0.9, 315, 350, 22, 7.0, [224, 220, 206], 0.96, 1.0, ['explosive'], 'Ultra-sensitive primary detonator crystal'],
  ['cordite', 'Smokeless Cordite', 'NC+NG', 'pyro', 'solid', 'matte', 1.56, 1.0, 170, 320, 22, 7.0, [148, 126, 78], 0.96, 0.95, ['flammable', 'explosive'], 'High-energy propellant strands'],
  ['magnesium-flare', 'White Magnesium Flare', 'Mg·NaNO3', 'pyro', 'powder', 'emissive', 2.05, 0.9, 650, 1200, 22, 7.0, [234, 238, 246], 0.96, 0.94, ['flammable'], 'Dazzling white signal pyrotechnic'],
  ['strontium-flare', 'Crimson Strontium Flare', 'Sr(NO3)2', 'pyro', 'powder', 'crystalline', 2.45, 0.9, 570, 1100, 22, 7.0, [228, 72, 78], 0.94, 0.9, ['flammable', 'oxidizer'], 'Burns with vivid ruby-red road flare glow'],
  ['copper-flare', 'Azure Copper Flare', 'CuCl2·KClO4', 'pyro', 'powder', 'crystalline', 2.38, 0.9, 540, 1050, 22, 6.2, [58, 168, 232], 0.94, 0.9, ['flammable', 'oxidizer'], 'Burns with intense electric-blue flame'],
  ['barium-flare', 'Emerald Barium Flare', 'Ba(NO3)2', 'pyro', 'powder', 'crystalline', 2.68, 0.9, 592, 1150, 22, 7.0, [74, 214, 108], 0.94, 0.9, ['flammable', 'oxidizer'], 'Burns with vivid emerald-green flare luminescence'],

  // =========================================================================
  // 10. GASES, HALOGENS & VAPORS (18)
  // =========================================================================
  ['steam', 'Water Steam', 'H2O(g)', 'gases', 'gas', 'vapor', 0.0006, 0.01, 0, 100, 118, 7.0, [218, 230, 240], 0.42, 0, ['water'], 'Rising warm vapor; condenses back to water when cooled'],
  ['carbon-dioxide', 'Carbon Dioxide', 'CO2', 'gases', 'gas', 'vapor', 0.002, 0.01, -78, -56, 20, 5.6, [186, 194, 204], 0.28, 0, ['inert'], 'Dense smothering gas that extinguishes flames'],
  ['oxygen-gas', 'Oxygen Gas', 'O2', 'gases', 'gas', 'vapor', 0.0014, 0.01, -218, -183, 22, 7.0, [174, 218, 246], 0.26, 0, ['oxidizer'], 'Accelerates combustion and intensifies flames'],
  ['hydrogen-gas', 'Hydrogen Gas', 'H2', 'gases', 'gas', 'vapor', 0.0001, 0.01, -259, -253, 22, 7.0, [224, 236, 248], 0.24, 1.0, ['flammable', 'explosive'], 'Fast-rising ultra-light gas; detonates with spark'],
  ['nitrogen-gas', 'Nitrogen Gas', 'N2', 'gases', 'gas', 'vapor', 0.0012, 0.01, -210, -196, 22, 7.0, [196, 206, 218], 0.22, 0, ['inert'], 'Inert atmospheric blanket gas'],
  ['chlorine-gas', 'Chlorine Gas', 'Cl2', 'gases', 'gas', 'vapor', 0.0032, 0.01, -101, -34, 22, 2.2, [192, 222, 84], 0.56, 0, ['halogen', 'oxidizer', 'acid'], 'Dense yellow-green halogen plume; reacts with metals'],
  ['bromine', 'Liquid Bromine', 'Br2', 'gases', 'liquid', 'pigment', 3.12, 0.07, -7.2, 58.8, 22, 3.0, [148, 34, 18], 0.86, 0, ['halogen', 'oxidizer'], 'Heavy fuming dark-red halogen; emits amber vapor'],
  ['iodine-vapor', 'Iodine Vapor', 'I2(g)', 'gases', 'gas', 'vapor', 0.0048, 0.01, 113, 184, 125, 6.2, [164, 58, 198], 0.62, 0, ['halogen'], 'Sublimated deep-violet halogen cloud'],
  ['fluorine-gas', 'Fluorine Gas', 'F2', 'gases', 'gas', 'vapor', 0.0017, 0.01, -220, -188, 22, 1.0, [222, 236, 134], 0.46, 0.9, ['halogen', 'oxidizer', 'superacid'], 'Most electronegative element; ignites glass & water'],
  ['nitrogen-dioxide', 'Nitrogen Dioxide', 'NO2', 'gases', 'gas', 'vapor', 0.0028, 0.01, -11, 21, 26, 2.8, [186, 92, 38], 0.62, 0, ['oxidizer', 'acid'], 'Rusty red-brown acidic industrial fume'],
  ['sulfur-dioxide', 'Sulfur Dioxide', 'SO2', 'gases', 'gas', 'vapor', 0.0029, 0.01, -72, -10, 22, 2.6, [204, 206, 152], 0.44, 0, ['acid'], 'Sharp volcanic gas; dissolves into acid rain'],
  ['hydrogen-sulfide', 'Hydrogen Sulfide', 'H2S', 'gases', 'gas', 'vapor', 0.0015, 0.01, -85, -60, 22, 4.5, [198, 204, 118], 0.4, 0.72, ['flammable', 'acid'], 'Flammable sulfurous geothermal gas'],
  ['ammonia-gas', 'Ammonia Gas', 'NH3', 'gases', 'gas', 'vapor', 0.0007, 0.01, -77, -33, 22, 11.8, [202, 226, 236], 0.34, 0.25, ['base'], 'Light alkaline vapor; forms white smoke with HCl'],
  ['helium', 'Helium Gas', 'He', 'gases', 'gas', 'vapor', 0.0002, 0.01, -272, -269, 22, 7.0, [226, 232, 242], 0.2, 0, ['inert'], 'Buoyant noble lifting gas'],
  ['neon-gas', 'Excited Neon Gas', 'Ne*', 'gases', 'gas', 'emissive', 0.0009, 0.01, -249, -246, 22, 7.0, [252, 92, 44], 0.56, 0, ['inert'], 'Glowing ionized orange-red noble gas'],
  ['argon-gas', 'Argon Shield Gas', 'Ar', 'gases', 'gas', 'vapor', 0.0018, 0.01, -189, -186, 22, 7.0, [178, 174, 224], 0.28, 0, ['inert'], 'Heavy noble gas; shields alkali metals from fire'],
  ['acetylene', 'Acetylene Gas', 'C2H2', 'gases', 'gas', 'vapor', 0.0011, 0.01, -81, -84, 22, 7.0, [214, 218, 224], 0.3, 0.98, ['flammable', 'explosive'], 'Ultra-hot welding gas generated by CaC2 + water'],
  ['methane-gas', 'Methane Gas', 'CH4', 'gases', 'gas', 'vapor', 0.0007, 0.01, -182, -161, 22, 7.0, [194, 212, 222], 0.28, 0.94, ['flammable'], 'Buoyant natural fuel gas'],

  // =========================================================================
  // 11. THERMAL, CRYOGENICS & ISOTOPES (18)
  // =========================================================================
  ['fire', 'Open Flame', 'O2+Δ', 'thermal', 'plasma', 'emissive', 0.0003, 0.01, 0, 1200, 920, 7.0, [255, 148, 34], 0.88, 0, ['fire'], 'Active combustion plasma; ignites fuels and boils water'],
  ['lava', 'Basaltic Magma', 'SiO2(l)', 'thermal', 'viscous', 'emissive', 2.7, 0.54, 950, 2600, 1320, 7.0, [248, 86, 24], 1.0, 0, ['molten', 'fire'], 'Molten rock; quenches into obsidian & steam in water'],
  ['plasma', 'Ionized Plasma Arc', 'e-+ion', 'thermal', 'plasma', 'emissive', 0.0002, 0.01, 0, 6000, 3200, 7.0, [168, 214, 255], 0.95, 0, ['fire'], 'Superheated electrical arc; instantly melts tungsten & sand'],
  ['oxy-acetylene', 'Oxy-Acetylene Flame', 'C2H2+O2', 'thermal', 'plasma', 'emissive', 0.0003, 0.01, 0, 3400, 2900, 7.0, [132, 198, 255], 0.92, 0, ['fire'], 'Precision 3000°C welding jet'],
  ['molten-glass', 'Molten Silica Glass', 'SiO2(l)', 'thermal', 'viscous', 'emissive', 2.35, 0.58, 1380, 2950, 1580, 7.0, [255, 142, 42], 0.94, 0, ['molten', 'glass'], 'Glowing viscous liquid glass; cools clear'],
  ['molten-iron', 'Molten Iron', 'Fe(l)', 'thermal', 'viscous', 'emissive', 6.98, 0.3, 1538, 2862, 1720, 7.0, [255, 168, 56], 1.0, 0, ['molten', 'metal'], 'White-orange liquid steel produced by thermite'],
  ['liquid-nitrogen', 'Liquid Nitrogen', 'LN2', 'thermal', 'liquid', 'translucent', 0.81, 0.03, -210, -196, -196, 7.0, [182, 228, 248], 0.44, 0, ['cryo'], 'Boiling -196°C cryogen; flash-freezes water & quenches magma'],
  ['liquid-oxygen', 'Liquid Oxygen (LOX)', 'LOX', 'thermal', 'liquid', 'translucent', 1.14, 0.04, -218, -183, -188, 7.0, [122, 194, 248], 0.54, 0, ['cryo', 'oxidizer'], 'Pale-blue paramagnetic cryogenic oxidizer'],
  ['liquid-helium', 'Superfluid Helium', 'He-II', 'thermal', 'liquid', 'translucent', 0.14, 0.005, -272, -269, -269, 7.0, [206, 238, 252], 0.34, 0, ['cryo', 'inert'], 'Zero-viscosity quantum superfluid at -269°C'],
  ['dry-ice', 'Dry Ice', 'CO2(s)', 'thermal', 'solid', 'crystalline', 1.56, 1.0, -78.5, -78.5, -78, 5.8, [224, 234, 242], 0.9, 0, ['cryo'], 'Sublimates into heavy rolling fog in water'],
  ['ice', 'Glacial Ice', 'H2O(s)', 'thermal', 'solid', 'crystalline', 0.92, 1.0, 0, 100, -14, 7.0, [196, 232, 246], 0.62, 0, ['water', 'cryo'], 'Translucent crystalline ice; floats and melts above 0°C'],
  ['supercooled-water', 'Supercooled Water', 'H2O(-8°)', 'thermal', 'liquid', 'translucent', 1.0, 0.07, -12, 100, -8, 7.0, [164, 218, 244], 0.38, 0, ['water', 'cryo'], 'Metastable cold water that flash-freezes on ice contact'],
  ['cryo-gel', 'Cryogenic Thermal Gel', 'CRYO-G', 'thermal', 'viscous', 'translucent', 1.18, 0.48, -140, 20, -95, 7.0, [118, 224, 238], 0.68, 0, ['cryo'], 'Sustained cold thermal-sink laboratory gel'],
  ['uranium-235', 'Uranium-235', '235U', 'thermal', 'solid', 'metallic', 19.1, 1.0, 1132, 4131, 85, 7.0, [104, 152, 92], 0.98, 0, ['radioactive', 'metal'], 'Fissile heavy isotope; heats water & sustains chain reactions'],
  ['plutonium-239', 'Plutonium-239', '239Pu', 'thermal', 'solid', 'emissive', 19.8, 1.0, 639, 3228, 140, 7.0, [142, 214, 124], 0.98, 0, ['radioactive', 'metal'], 'Warm glowing supercritical alpha-emitter'],
  ['radium-226', 'Radium-226 Salt', '226Ra', 'thermal', 'powder', 'emissive', 5.5, 0.9, 700, 1737, 52, 7.0, [116, 242, 184], 0.92, 0, ['radioactive', 'salt'], 'Radioluminescent pale-teal glowing isotope'],
  ['cobalt-60', 'Cobalt-60 Source', '60Co', 'thermal', 'solid', 'emissive', 8.9, 1.0, 1495, 2927, 68, 7.0, [74, 154, 246], 0.96, 0, ['radioactive', 'metal'], 'Intense Cherenkov-blue gamma emitter'],
  ['tritium', 'Tritium Gas', '3H2', 'thermal', 'gas', 'emissive', 0.0003, 0.01, -252, -248, 24, 7.0, [94, 244, 182], 0.56, 0.88, ['radioactive', 'flammable'], 'Luminous emerald radioactive hydrogen isotope'],

  // =========================================================================
  // 12. ORGANICS, COLLOIDS & BIO-MATTER (18)
  // =========================================================================
  ['bio-moss', 'Living Bio-Moss', 'C6H10O5', 'organics', 'solid', 'matte', 1.15, 1.0, 280, 420, 22, 6.8, [46, 152, 72], 0.96, 0.72, ['bio', 'flammable'], 'Absorbs water to grow organically; flammable when dry'],
  ['biolum-algae', 'Bioluminescent Algae', 'LUC-2', 'organics', 'liquid', 'emissive', 1.02, 0.14, 0, 98, 22, 7.6, [34, 216, 224], 0.76, 0, ['bio', 'water'], 'Marine dinoflagellates that glow cyan when stirred'],
  ['yeast', 'Active Yeast Culture', 'S.cerev', 'organics', 'viscous', 'matte', 1.08, 0.34, 0, 95, 24, 6.2, [218, 198, 152], 0.88, 0.1, ['bio'], 'Ferments organic liquids into rising CO2 foam'],
  ['mycelium', 'Fungal Mycelium', 'HYPHAE', 'organics', 'solid', 'matte', 1.06, 1.0, 220, 380, 22, 6.5, [224, 216, 196], 0.94, 0.55, ['bio', 'flammable'], 'Living white network that spreads across wet wood'],
  ['oak-wood', 'Seasoned Oak Wood', 'C6H10O5', 'organics', 'solid', 'matte', 0.74, 1.0, 320, 500, 22, 6.8, [124, 82, 46], 0.98, 0.76, ['bio', 'flammable'], 'Fibrous organic wood; chars into glowing charcoal embers'],
  ['charcoal', 'Activated Charcoal', 'C(s)', 'organics', 'powder', 'matte', 1.45, 0.9, 3550, 4027, 22, 7.2, [34, 34, 38], 0.98, 0.74, ['flammable', 'mineral'], 'Porous black carbon; burns slowly with hot embers'],
  ['paper', 'Cellulose Filter Paper', '(C6H10O5)n', 'organics', 'solid', 'matte', 0.82, 1.0, 233, 390, 22, 7.0, [232, 226, 212], 0.94, 0.92, ['bio', 'flammable'], 'Wicks water and ignites rapidly into ash'],
  ['latex', 'Natural Rubber Latex', '(C5H8)n', 'organics', 'viscous', 'matte', 0.95, 0.62, -10, 220, 22, 7.2, [238, 232, 216], 0.92, 0.58, ['bio', 'flammable'], 'Milky elastic polymer emulsion'],
  ['amber-resin', 'Fossil Amber Resin', 'C10H16O', 'organics', 'viscous', 'translucent', 1.08, 0.72, 120, 340, 22, 6.5, [212, 126, 24], 0.74, 0.68, ['bio', 'flammable'], 'Warm honey-translucent pine resin'],
  ['honey', 'Raw Blossom Honey', 'C6H12O6', 'organics', 'viscous', 'translucent', 1.42, 0.74, 12, 160, 22, 3.9, [218, 148, 28], 0.76, 0.15, ['bio'], 'Heavy golden nectar that ribbons slowly through water'],
  ['ferrofluid', 'Magnetic Ferrofluid', 'Fe3O4(oil)', 'organics', 'viscous', 'metallic', 1.38, 0.36, -20, 260, 22, 7.0, [24, 26, 32], 0.98, 0.35, ['oil', 'metal'], 'Jet-black glossy magnetite colloid with crisp specular ridges'],
  ['oobleck', 'Oobleck Suspension', 'STARCH+H2O', 'organics', 'viscous', 'matte', 1.34, 0.52, 0, 100, 22, 7.0, [236, 232, 218], 0.94, 0, ['bio', 'water'], 'Shear-thickening non-Newtonian cornstarch fluid'],
  ['hydrogel', 'Hydrogel Beads', 'PAA-Na', 'organics', 'powder', 'translucent', 1.12, 0.85, 0, 140, 22, 7.0, [132, 206, 234], 0.56, 0, ['bio'], 'Absorbs water and swells into translucent gel spheres'],
  ['blood-plasma', 'Crimson Bio-Plasma', 'Hb·Fe2+', 'organics', 'liquid', 'pigment', 1.06, 0.22, -1, 100, 37, 7.4, [152, 18, 26], 0.9, 0, ['bio', 'catalyst'], 'Catalyzes rapid oxygen foaming with H2O2'],
  ['chlorophyll', 'Chlorophyll Extract', 'C55H72MgN4O5', 'organics', 'liquid', 'pigment', 1.01, 0.14, -4, 92, 22, 7.0, [34, 146, 58], 0.82, 0.2, ['bio', 'ink'], 'Deep botanical emerald pigment extract'],
  ['agar-gel', 'Nutrient Agar Gel', 'C14H24O9', 'organics', 'solid', 'translucent', 1.04, 0.95, 85, 102, 22, 7.0, [206, 218, 178], 0.58, 0, ['bio'], 'Translucent petri gel; melts at 85°C'],
  ['beeswax', 'Golden Beeswax', 'C15H31CO2', 'organics', 'solid', 'matte', 0.96, 0.94, 62, 360, 22, 7.0, [224, 186, 86], 0.9, 0.62, ['bio', 'oil', 'flammable'], 'Warm fragrant wax; melts at 62°C'],
  ['volcanic-ash', 'Volcanic Ash', 'SiO2·Al', 'organics', 'powder', 'matte', 1.36, 0.9, 1100, 2500, 22, 7.4, [96, 94, 92], 0.94, 0, ['mineral'], 'Fine grey-black pyroclastic tephra dust'],
];

export const CHEMICAL_CATALOG: readonly ChemicalDef[] = RAW_CHEMICALS.map((raw, idx) => ({
  cellId: idx + 1,
  id: raw[0],
  name: raw[1],
  formula: raw[2],
  category: raw[3],
  phase: raw[4],
  optics: raw[5],
  density: raw[6],
  viscosity: raw[7],
  meltingPoint: raw[8],
  boilingPoint: raw[9],
  defaultTemp: raw[10],
  pH: raw[11],
  rgb: raw[12],
  swatch: toHex(raw[12]),
  opacity: raw[13],
  flammability: raw[14],
  tags: raw[15],
  note: raw[16],
}));

export const CHEMICAL_COUNT = CHEMICAL_CATALOG.length;

const BY_ID_MAP = new Map<string, ChemicalDef>();
const BY_CELL_ID: (ChemicalDef | null)[] = [null];

for (const chem of CHEMICAL_CATALOG) {
  BY_ID_MAP.set(chem.id, chem);
  BY_CELL_ID[chem.cellId] = chem;
}

export function getChemicalById(id: string): ChemicalDef {
  return BY_ID_MAP.get(id) ?? CHEMICAL_CATALOG[0];
}

export function getChemicalByCellId(cellId: number): ChemicalDef | null {
  return BY_CELL_ID[cellId] ?? null;
}

export function getCellIdForChemical(id: string): number {
  return BY_ID_MAP.get(id)?.cellId ?? 0;
}

export function hasChemTag(chem: ChemicalDef | null, tag: ChemicalTag): boolean {
  if (!chem) return false;
  return chem.tags.includes(tag);
}

export function filterChemicals(
  category: ChemicalCategory | 'all',
  query: string,
): readonly ChemicalDef[] {
  const q = query.trim().toLowerCase();
  return CHEMICAL_CATALOG.filter((c) => {
    if (category !== 'all' && c.category !== category) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.formula.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.note.toLowerCase().includes(q) ||
      c.tags.some((t) => t.includes(q))
    );
  });
}

// Fast numeric IDs for core reaction products & unit tests
export const ID_EMPTY = 0;
export const ID_WATER = getCellIdForChemical('water');
export const ID_STEAM = getCellIdForChemical('steam');
export const ID_ICE = getCellIdForChemical('ice');
export const ID_FIRE = getCellIdForChemical('fire');
export const ID_LAVA = getCellIdForChemical('lava');
export const ID_QUARTZ_SAND = getCellIdForChemical('quartz-sand');
export const ID_BASALT = getCellIdForChemical('basalt');
export const ID_OBSIDIAN = getCellIdForChemical('obsidian');
export const ID_MOLTEN_GLASS = getCellIdForChemical('molten-glass');
export const ID_BOROSILICATE = getCellIdForChemical('borosilicate-glass');
export const ID_MOLTEN_IRON = getCellIdForChemical('molten-iron');
export const ID_IRON = getCellIdForChemical('iron');
export const ID_GOLD = getCellIdForChemical('gold');
export const ID_MOLTEN_GOLD = getCellIdForChemical('molten-gold');
export const ID_HYDROGEN = getCellIdForChemical('hydrogen-gas');
export const ID_CO2 = getCellIdForChemical('carbon-dioxide');
export const ID_CHLORINE = getCellIdForChemical('chlorine-gas');
export const ID_NO2 = getCellIdForChemical('nitrogen-dioxide');
export const ID_ACETYLENE = getCellIdForChemical('acetylene');
export const ID_ASH = getCellIdForChemical('volcanic-ash');
export const ID_CHARCOAL = getCellIdForChemical('charcoal');
export const ID_BRINE = getCellIdForChemical('brine');
export const ID_SALT = getCellIdForChemical('table-salt');
export const ID_OXYGEN = getCellIdForChemical('oxygen-gas');
export const ID_PINK_INK = getCellIdForChemical('quinacridone-rose');
export const ID_CRIMSON_INK = getCellIdForChemical('alizarin-crimson');
export const ID_GUNPOWDER = getCellIdForChemical('gunpowder');
export const ID_SODIUM = getCellIdForChemical('sodium');
export const ID_HYDROCHLORIC = getCellIdForChemical('hydrochloric-acid');
export const ID_NAOH = getCellIdForChemical('sodium-hydroxide');
export const ID_UNIVERSAL_IND = getCellIdForChemical('universal-indicator');
export const ID_LN2 = getCellIdForChemical('liquid-nitrogen');
export const ID_COPPER_SULFATE = getCellIdForChemical('copper-sulfate');
export const ID_BIO_MOSS = getCellIdForChemical('bio-moss');
export const ID_NITROGEN_GAS = getCellIdForChemical('nitrogen-gas');
