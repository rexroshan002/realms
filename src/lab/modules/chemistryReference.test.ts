import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../../data/chapters';
import {
  CHEMISTRY_SIM_LIST,
  formatChemicalFormula,
  getChemistryReference,
  getLabSimReference,
  isChemistrySimulation,
  searchChemicalIndex,
} from './chemistryReference';
import { CHEMICAL_CATALOG } from './chemicalCatalog';

test('formatChemicalFormula converts ASCII numbers after symbols to unicode subscripts', () => {
  assert.equal(formatChemicalFormula('H2O'), 'H₂O');
  assert.equal(formatChemicalFormula('NaHCO3'), 'NaHCO₃');
  assert.equal(formatChemicalFormula('H2SO4'), 'H₂SO₄');
  assert.equal(formatChemicalFormula('Ca(OH)2'), 'Ca(OH)₂');
  assert.equal(formatChemicalFormula('2 H2 + O2 -> 2 H2O'), '2 H₂ + O₂ -> 2 H₂O');
});

test('every chemistry-themed simulation has complete tooltip and wiki metadata', () => {
  assert.ok(CHEMISTRY_SIM_LIST.length >= 8, 'Expected at least 8 chemistry-themed simulations');

  for (const sim of CHEMISTRY_SIM_LIST) {
    assert.equal(isChemistrySimulation(sim.id), true);
    assert.ok(sim.fullName.length > 8, `${sim.id} missing fullName`);
    assert.ok(sim.formula.length > 2, `${sim.id} missing formula`);
    assert.ok(sim.shortFormula.length > 2, `${sim.id} missing shortFormula`);
    assert.ok(sim.tooltipDescription.length > 30, `${sim.id} missing human-readable tooltipDescription`);
    assert.ok(sim.wikiSummary.length > 80, `${sim.id} missing wikiSummary`);
    assert.ok(sim.wikiUrl.startsWith('https://en.wikipedia.org/wiki/'), `${sim.id} invalid wikiUrl`);
    assert.ok(sim.realWorldExamples.length >= 2, `${sim.id} needs realWorldExamples`);
  }
});

test('all 20 lab chapters resolve to a valid lab reference summary', () => {
  for (const chapter of CHAPTERS) {
    const ref = getLabSimReference(chapter.id);
    assert.equal(ref.id, chapter.id);
    assert.ok(ref.fullName.length > 4);
    assert.ok(ref.wikiSummary.length > 40);
    assert.ok(ref.wikiUrl.startsWith('https://en.wikipedia.org/wiki/'));
  }

  assert.equal(isChemistrySimulation('reaction-diffusion'), true);
  assert.equal(isChemistrySimulation('ink'), true);
  assert.equal(isChemistrySimulation('fireworks'), true);
  assert.equal(isChemistrySimulation('origami'), false);
  assert.equal(getChemistryReference('origami'), null);
});

test('searchChemicalIndex finds chemistry simulations and compounds by name or formula', () => {
  const all = searchChemicalIndex('');
  assert.equal(all.simulations.length, CHEMISTRY_SIM_LIST.length);
  assert.equal(all.compounds.length, CHEMICAL_CATALOG.length);

  const grayScott = searchChemicalIndex('Gray-Scott');
  assert.ok(grayScott.simulations.some((s) => s.id === 'reaction-diffusion'));

  const water = searchChemicalIndex('H2O');
  assert.ok(water.compounds.some((c) => c.id === 'water'));

  const strontium = searchChemicalIndex('strontium');
  assert.ok(strontium.simulations.some((s) => s.id === 'fireworks'));
});
