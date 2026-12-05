import {
  getChemicalById,
  hasChemTag,
  type ChemicalDef,
} from './chemicalCatalog';

export interface ReactionPartnerTip {
  partnerId: string;
  partnerCommonName: string;
  title: string;
  equation: string;
}

export interface ChemicalEncyclopediaEntry {
  commonName: string;
  scientificName: string;
  wikiUrl: string;
  hazardLevel: 'SAFE' | 'IRRITANT' | 'CORROSIVE' | 'FLAMMABLE' | 'EXPLOSIVE' | 'CRYOGENIC' | 'EXTREME';
  everydayUses: string;
  behaviorSummary: string;
  reactivePartners: readonly ReactionPartnerTip[];
}

const COMMON_NAME_MAP: Record<string, string> = {
  'quinacridone-rose': 'Rose Pink Ink',
  'alizarin-crimson': 'Crimson Red Ink',
  'sumi-ink': 'Black Calligraphy Ink',
  'prussian-blue': 'Deep Blue Ink',
  'ultramarine-ink': 'Royal Blue Ink',
  'vermilion-ink': 'Scarlet Red Ink',
  'cobalt-teal': 'Teal Ink',
  'viridian-ink': 'Emerald Green Ink',
  'cadmium-yellow': 'Bright Yellow Ink',
  'indigo-dye': 'Indigo Denim Dye',
  'sepia-ink': 'Sepia Brown Ink',
  'ochre-ink': 'Golden Ochre Ink',
  'tyrian-purple': 'Royal Purple Ink',
  'carmine-dye': 'Ruby Red Food Dye',
  'titanium-white': 'Opaque White Paint',
  'phthalo-emerald': 'Sea-Green Ink',
  'burnt-umber': 'Dark Brown Ink',
  'saffron-ink': 'Saffron Gold Ink',
  'fluorescein': 'Highlighter Neon Dye',
  'rhodamine-b': 'Hot-Pink Laser Dye',
  'water': 'Water',
  'heavy-water': 'Heavy Water (D2O)',
  'brine': 'Salt Water (Brine)',
  'ethanol': 'Drinking / Lab Alcohol',
  'methanol': 'Wood Alcohol',
  'isopropanol': 'Rubbing Alcohol',
  'acetone': 'Nail Polish Remover',
  'hydrogen-peroxide': 'Peroxide (30%)',
  'glycerol': 'Glycerin',
  'ethylene-glycol': 'Car Antifreeze',
  'chloroform': 'Chloroform',
  'diethyl-ether': 'Starter Ether',
  'dmso': 'Lab Solvent (DMSO)',
  'liquid-soap': 'Dish Soap',
  'sodium-silicate': 'Water Glass (Crystal Grower)',
  'ammonia-water': 'Window Cleaner (Ammonia)',
  'vinegar': 'Household Vinegar',
  'acetic-acid': 'Pure Vinegar Acid',
  'hydrochloric-acid': 'Muriatic / Stomach Acid',
  'sulfuric-acid': 'Car Battery Acid',
  'nitric-acid': 'Etching Acid (Nitric)',
  'phosphoric-acid': 'Cola / Rust-Remover Acid',
  'hydrofluoric-acid': 'Glass-Eating Acid (HF)',
  'citric-acid': 'Lemon Juice Acid',
  'formic-acid': 'Ant-Sting Acid',
  'oxalic-acid': 'Wood Bleach Acid',
  'aqua-regia': 'Gold-Dissolving Acid',
  'fluoroantimonic': 'Strongest Superacid',
  'sodium-hydroxide': 'Drain Cleaner (Lye)',
  'potassium-hydroxide': 'Soap-Making Lye',
  'bleach': 'Household Bleach',
  'baking-soda': 'Baking Soda',
  'washing-soda': 'Laundry Washing Soda',
  'calcium-hydroxide': 'Slaked Lime',
  'universal-indicator': 'Rainbow pH Indicator',
  'phenolphthalein': 'Pink Base Detector',
  'red-cabbage': 'Red Cabbage pH Juice',
  'bromothymol-blue': 'Blue-Yellow pH Dye',
  'sodium': 'Sodium Metal (Water-Explosive)',
  'potassium': 'Potassium Metal (Violet Flame)',
  'lithium': 'Battery Lithium Metal',
  'cesium': 'Cesium (Instant Blast)',
  'rubidium': 'Rubidium Metal',
  'francium': 'Francium (Extreme Blast)',
  'calcium-carbide': 'Miner Lamp Carbide',
  'nak-alloy': 'Liquid NaK Explosive Metal',
  'mercury': 'Quicksilver (Liquid Mercury)',
  'gallium': 'Hand-Melting Gallium',
  'iron': 'Iron Metal',
  'molten-iron': 'White-Hot Molten Iron',
  'copper': 'Copper Metal',
  'gold': 'Pure Gold',
  'molten-gold': 'Liquid Molten Gold',
  'silver': 'Pure Silver',
  'tungsten': 'Lightbulb Tungsten',
  'steel': 'Stainless Steel',
  'quartz-sand': 'Beach / Quartz Sand',
  'table-salt': 'Table Salt',
  'copper-sulfate': 'Blue Crystal Salt',
  'potassium-permanganate': 'Purple Oxidizer Crystals',
  'silver-nitrate': 'Photo Silver Salt',
  'cobalt-chloride': 'Moisture-Sensor Salt',
  'iron-pyrite': "Fool's Gold (Pyrite)",
  'borosilicate-glass': 'Pyrex Lab Glass',
  'molten-glass': 'Molten Glass',
  'obsidian': 'Volcanic Obsidian Glass',
  'basalt': 'Volcanic Rock',
  'limestone': 'Limestone Rock',
  'chalk': 'Blackboard Chalk',
  'gunpowder': 'Black Gunpowder',
  'thermite': 'Thermite (Metal-Melter)',
  'nitroglycerin': 'Dynamite Oil (Nitroglycerin)',
  'c4': 'C4 Explosive',
  'magnesium-flare': 'Bright Flare Ribbon',
  'white-phosphorus': 'Self-Igniting Phosphorus',
  'napalm': 'Sticky Flame Gel',
  'oxy-acetylene': 'Welding Torch Flame',
  'fire': 'Open Flame',
  'lava': 'Volcanic Lava',
  'liquid-nitrogen': 'Liquid Nitrogen (-196°C)',
  'dry-ice': 'Dry Ice (-78°C)',
  'ice': 'Water Ice',
  'steam': 'Hot Steam',
  'hydrogen-gas': 'Flammable Hydrogen Gas',
  'oxygen-gas': 'Pure Oxygen Gas',
  'carbon-dioxide': 'Fizzy CO2 Gas',
  'nitrogen-gas': 'Cold Nitrogen Mist',
  'chlorine-gas': 'Toxic Green Chlorine Gas',
  'nitrogen-dioxide': 'Brown Acid Fumes (NO2)',
  'nitrous-oxide': 'Laughing Gas',
  'helium-gas': 'Balloon Helium',
  'acetylene': 'Welding Gas',
  'crude-oil': 'Crude Oil',
  'mineral-oil': 'Baby / Mineral Oil',
  'olive-oil': 'Cooking Olive Oil',
  'gasoline': 'Car Gasoline',
  'kerosene': 'Jet / Lamp Kerosene',
  'silicone-oil': 'Lubricant Silicone Oil',
  'honey': 'Natural Honey',
  'bio-moss': 'Living Water Moss',
  'biolum-algae': 'Glowing Sea Algae',
  'yeast': 'Baker Yeast (Foam Catalyst)',
  'volcanic-ash': 'Volcanic Ash',
  'charcoal': 'Activated Charcoal',
};

const WIKI_TITLE_OVERRIDES: Record<string, string> = {
  'quinacridone-rose': 'Quinacridone',
  'alizarin-crimson': 'Alizarin',
  'sumi-ink': 'India_ink',
  'prussian-blue': 'Prussian_blue',
  'ultramarine-ink': 'Ultramarine',
  'vermilion-ink': 'Vermilion',
  'cobalt-teal': 'Cobalt_green',
  'viridian-ink': 'Viridian',
  'cadmium-yellow': 'Cadmium_pigments',
  'indigo-dye': 'Indigo_dye',
  'sepia-ink': 'Sepia_(color)',
  'ochre-ink': 'Ochre',
  'tyrian-purple': 'Tyrian_purple',
  'carmine-dye': 'Carmine',
  'titanium-white': 'Titanium_dioxide',
  'phthalo-emerald': 'Phthalocyanine_Green_G',
  'burnt-umber': 'Umber',
  'saffron-ink': 'Crocin',
  'fluorescein': 'Fluorescein',
  'rhodamine-b': 'Rhodamine_B',
  'water': 'Water',
  'heavy-water': 'Heavy_water',
  'brine': 'Brine',
  'liquid-soap': 'Surfactant',
  'bleach': 'Sodium_hypochlorite',
  'baking-soda': 'Sodium_bicarbonate',
  'washing-soda': 'Sodium_carbonate',
  'table-salt': 'Sodium_chloride',
  'quartz-sand': 'Quartz',
  'borosilicate-glass': 'Borosilicate_glass',
  'universal-indicator': 'Universal_indicator',
  'red-cabbage': 'Anthocyanin',
  'liquid-nitrogen': 'Liquid_nitrogen',
  'dry-ice': 'Dry_ice',
  'nak-alloy': 'NaK',
  'aqua-regia': 'Aqua_regia',
  'fluoroantimonic': 'Fluoroantimonic_acid',
  'iron-pyrite': 'Pyrite',
  'biolum-algae': 'Bioluminescence',
  'bio-moss': 'Bryophyte',
};

export function getCommonName(chem: ChemicalDef): string {
  return COMMON_NAME_MAP[chem.id] ?? chem.name;
}

export function getWikipediaUrl(chem: ChemicalDef): string {
  const override = WIKI_TITLE_OVERRIDES[chem.id];
  if (override) {
    return `https://en.wikipedia.org/wiki/${override}`;
  }
  const slug = chem.name
    .replace(/\([^)]*\)/g, '')
    .trim()
    .replace(/\s+/g, '_');
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`;
}

export function getChemicalEncyclopedia(chem: ChemicalDef): ChemicalEncyclopediaEntry {
  const commonName = getCommonName(chem);
  const wikiUrl = getWikipediaUrl(chem);

  let hazardLevel: ChemicalEncyclopediaEntry['hazardLevel'] = 'SAFE';
  if (hasChemTag(chem, 'superacid') || hasChemTag(chem, 'radioactive') || chem.id === 'francium' || chem.id === 'cesium') {
    hazardLevel = 'EXTREME';
  } else if (hasChemTag(chem, 'explosive') || hasChemTag(chem, 'alkali') || hasChemTag(chem, 'thermite')) {
    hazardLevel = 'EXPLOSIVE';
  } else if (hasChemTag(chem, 'cryo')) {
    hazardLevel = 'CRYOGENIC';
  } else if (hasChemTag(chem, 'acid') || hasChemTag(chem, 'base') || hasChemTag(chem, 'halogen')) {
    hazardLevel = 'CORROSIVE';
  } else if (chem.flammability > 0.45 || hasChemTag(chem, 'fire') || hasChemTag(chem, 'molten')) {
    hazardLevel = 'FLAMMABLE';
  } else if (hasChemTag(chem, 'oxidizer') || chem.id === 'mercury') {
    hazardLevel = 'IRRITANT';
  }

  // Context-aware everyday uses & reaction behavior
  const partners: ReactionPartnerTip[] = [];
  const pushPartner = (partnerId: string, title: string, equation: string) => {
    const p = getChemicalById(partnerId);
    if (!p || p.id === chem.id) return;
    if (partners.some((x) => x.partnerId === p.id)) return;
    partners.push({
      partnerId: p.id,
      partnerCommonName: getCommonName(p),
      title,
      equation,
    });
  };

  if (hasChemTag(chem, 'ink')) {
    pushPartner('water', 'Swirling Botanical Ink Plumes', 'Ink + H2O → Fickian Diffusion & Marangoni Tendrils');
    pushPartner('bleach', 'Chemical Oxidation Bleaching', 'Pigment + NaClO → Clear Oxidized Solution + O2↑');
    pushPartner('liquid-soap', 'Surface Tension Burst', 'Ink + Surfactant → Rapid Radial Dispersion');
  } else if (chem.id === 'water' || hasChemTag(chem, 'water')) {
    pushPartner('sodium', 'Alkali Hydrogen Explosion', '2Na + 2H2O → 2NaOH + H2↑ + 1650°C Flash');
    pushPartner('lava', 'Magma Quench to Obsidian', 'Lava + H2O → Obsidian Glass + Steam Plume');
    pushPartner('liquid-nitrogen', 'Cryogenic Flash Freeze', 'H2O + LN2 (-196°C) → Glacial Ice + Nitrogen Fog');
    pushPartner('quinacridone-rose', 'Translucent Ink Blooms', 'Rose Ink + H2O → Optical Plume Diffusion');
  } else if (hasChemTag(chem, 'acid')) {
    pushPartner('baking-soda', 'Volcanic CO2 Fizz Reaction', 'Acid + NaHCO3 → CO2↑ Foam + Salt + Heat');
    pushPartner('universal-indicator', 'Instant pH Crimson Shift', 'pH < 3 + Indicator → Vivid Crimson Red');
    pushPartner('copper', 'Acid Metal Etching & Gas', 'Cu + Acid → Teal Cu²⁺ Ions + Gas Bubbles↑');
    pushPartner('sodium-hydroxide', 'Exothermic Neutralization', 'H⁺ + OH⁻ → H2O + Salt + Steam');
  } else if (chem.id === 'bleach') {
    pushPartner('quinacridone-rose', 'Instant Ink Bleaching', 'Dye + NaClO → Colorless + Micro-Bubbles');
    pushPartner('hydrochloric-acid', 'Green Chlorine Gas Plume', 'NaClO + 2HCl → Cl2↑ (Green Gas) + NaCl + H2O');
  } else if (hasChemTag(chem, 'base')) {
    pushPartner('hydrochloric-acid', 'Violent Acid-Base Fizz', 'Base + HCl → Salt + Heat + Gas Plume');
    pushPartner('universal-indicator', 'Instant pH Violet Shift', 'pH > 10 + Indicator → Deep Royal Violet');
    pushPartner('vinegar', 'Effervescent CO2 Bubbles', 'Base + CH3COOH → CO2↑ Fizz');
  } else if (hasChemTag(chem, 'indicator')) {
    pushPartner('hydrochloric-acid', 'Acid Test (Turns Crimson)', 'Indicator + HCl → Red (pH 1)');
    pushPartner('sodium-hydroxide', 'Base Test (Turns Violet)', 'Indicator + NaOH → Violet (pH 14)');
  } else if (hasChemTag(chem, 'alkali')) {
    pushPartner('water', 'Explosive Hydrogen Ignition', '2M + 2H2O → 2MOH + H2↑ + Shockwave Flash');
    pushPartner('hydrochloric-acid', 'Extreme Acid Detonation', '2M + 2HCl → 2MCl + H2↑ + Intense Sparks');
  } else if (hasChemTag(chem, 'oil')) {
    pushPartner('water', 'Immiscible Density Layering', 'Oil (0.85) floats on Water (1.0) with Rainbow Sheen');
    pushPartner('liquid-soap', 'Surfactant Emulsification', 'Oil + Soap → Milky Emulsion');
    pushPartner('fire', 'Hydrocarbon Ignition', 'CnHm + O2 → Flame + Carbon Smoke');
  } else if (chem.id === 'hydrogen-peroxide') {
    pushPartner('potassium-permanganate', 'Elephant Toothpaste O2 Eruption', '2H2O2 + KMnO4 → 2H2O + O2↑ Hot Foam Fountain');
    pushPartner('yeast', 'Catalytic Oxygen Foam', '2H2O2 → 2H2O + O2↑ Bubbles');
  } else if (chem.id === 'sodium-silicate') {
    pushPartner('copper-sulfate', 'Chemical Garden Crystal Spires', 'Na2SiO3 + CuSO4 → Growing Teal Silicate Towers');
    pushPartner('cobalt-chloride', 'Cobalt Crystal Forest', 'Na2SiO3 + CoCl2 → Violet Mineral Spires');
  } else if (hasChemTag(chem, 'thermite')) {
    pushPartner('fire', '2550°C White-Hot Thermite Melt', 'Fe2O3 + 2Al → 2Fe(liquid) + Al2O3 + Sparks');
    pushPartner('iron', 'Melt Through Solid Steel', 'Molten Iron (2550°C) liquefies Iron Plate');
  } else if (hasChemTag(chem, 'explosive') || chem.flammability > 0.65) {
    pushPartner('fire', 'Ignition & Blast Shockwave', 'Fuel + Heat → Rapid Gas Expansion + Sparks');
    pushPartner('lava', 'Thermal Detonation', 'Molten Contact → Instant Flash Ignition');
  } else if (hasChemTag(chem, 'cryo')) {
    pushPartner('water', 'Instant Cryogenic Freezing', 'LN2 (-196°C) + H2O → Solid Ice + Mist');
    pushPartner('lava', 'Extreme Thermal Shock', 'Cryo + Lava → Obsidian Shatter + Fog');
  } else if (hasChemTag(chem, 'metal')) {
    pushPartner('hydrochloric-acid', 'Metal Acid Corrosion', 'Metal + HCl → Dissolved Colored Ions + H2↑');
    pushPartner('nitric-acid', 'Nitric Etching + Brown NO2', 'Metal + HNO3 → NO2 Brown Vapor + Heat');
  } else if (chem.id === 'silver-nitrate') {
    pushPartner('brine', 'Milky Silver Chloride Snow', 'AgNO3 + NaCl → AgCl↓ White Precipitate');
  } else if (chem.id === 'potassium-permanganate' || chem.id === 'copper-sulfate') {
    pushPartner('water', 'Vibrant Salt Dissolution', 'Crystal + H2O → Deep Colored Ionic Plume');
    pushPartner('sodium-silicate', 'Chemical Garden Spires', 'Salt + Water Glass → Growing Mineral Towers');
  } else {
    pushPartner('water', 'Density & Solubility Test', `${chem.formula} + H2O → Buoyancy & Diffusion`);
    pushPartner('fire', 'Thermal Phase Test', `${chem.formula} + Heat → Melting / Vaporization`);
  }

  const categoryUses: Record<ChemicalDef['category'], string> = {
    inks: 'Fine-art watercolor & calligraphy, microscopy tracers, botanical glazing, and fluid-dynamics visualization.',
    solvents: 'Laboratory dissolving medium, cleaning formulations, chemical synthesis, and heat-transfer baths.',
    oils: 'Hydrophobic barriers, mechanical lubrication, fuel combustion, and thin-film interference optics.',
    acids: 'Metal etching, battery electrolytes, pH titration, descaling, and industrial synthesis.',
    bases: 'Acid neutralization, saponification (soap making), household cleaning, and colorimetric pH testing.',
    alkalis: 'High-energy battery chemistry, violent exothermic hydrogen demonstrations, and reactive metallurgy.',
    metals: 'Electrical conduction, structural alloys, liquid-metal mirrors, and catalytic surfaces.',
    salts: 'Ionic crystal growth, chemical gardens, water softening, photography, and mineral pigments.',
    pyro: 'Welding railways (thermite), flares, propellants, and high-temperature exothermic metallurgy.',
    gases: 'Buoyancy physics, atmospheric chemistry, welding torches, and pressurized gas plumes.',
    thermal: 'Cryogenic preservation, volcanic geology, supercooled phase changes, and blackbody radiation.',
    organics: 'Natural colloids, bioluminescent marine studies, enzymatic catalysis, and living moss hydration.',
  };

  return {
    commonName,
    scientificName: chem.name,
    wikiUrl,
    hazardLevel,
    everydayUses: categoryUses[chem.category],
    behaviorSummary: `${chem.note}. Phase: ${chem.phase}, density ${chem.density} g/cm³ (water = 1.0), melts at ${chem.meltingPoint}°C, boils at ${chem.boilingPoint}°C.`,
    reactivePartners: partners,
  };
}
