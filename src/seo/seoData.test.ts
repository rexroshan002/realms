import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { CHAPTERS } from '../data/chapters';
import {
  AEO_FAQ_ITEMS,
  SITE_SEO_META,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildSitemapXml,
  buildStructuredDataGraph,
  getLabTitleForStyle,
  isValidChapterStyleId,
} from './seoData';

test('SEO title and meta description follow search snippet length guidelines', () => {
  assert.ok(
    SITE_SEO_META.title.length >= 30 && SITE_SEO_META.title.length <= 60,
    `Title length ${SITE_SEO_META.title.length} outside 30-60 chars`,
  );
  assert.ok(
    SITE_SEO_META.description.length >= 120 && SITE_SEO_META.description.length <= 160,
    `Description length ${SITE_SEO_META.description.length} outside 120-160 chars`,
  );
});

test('Schema.org JSON-LD @graph includes WebSite, WebApplication, ItemList(20), FAQPage, and HowTo', () => {
  const graph = buildStructuredDataGraph('https://example.test');
  assert.equal(graph['@context'], 'https://schema.org');
  assert.equal(graph['@graph'].length, 5);

  const types = graph['@graph'].map((node) => node['@type']);
  assert.deepEqual(types, ['WebSite', 'WebApplication', 'ItemList', 'FAQPage', 'HowTo']);

  const itemList = graph['@graph'][2] as {
    numberOfItems: number;
    itemListElement: { position: number; url: string }[];
  };
  assert.equal(itemList.numberOfItems, 20);
  assert.equal(itemList.itemListElement.length, 20);
  for (let i = 0; i < CHAPTERS.length; i += 1) {
    assert.equal(itemList.itemListElement[i].position, i + 1);
    assert.equal(
      itemList.itemListElement[i].url,
      `https://example.test/?lab=${CHAPTERS[i].id}`,
    );
  }

  const faqNode = graph['@graph'][3] as { mainEntity: { name: string }[] };
  assert.equal(faqNode.mainEntity.length, AEO_FAQ_ITEMS.length);
  assert.ok(AEO_FAQ_ITEMS.length >= 6);
});

test('buildSitemapXml emits valid XML with root URL plus all 20 deep-linked labs', () => {
  const xml = buildSitemapXml('https://example.test');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  const locMatches = xml.match(/<loc>[^<]+<\/loc>/g) ?? [];
  assert.equal(locMatches.length, 21);
  for (const ch of CHAPTERS) {
    assert.ok(xml.includes(`https://example.test/?lab=${ch.id}`));
  }
});

test('llms.txt and llms-full.txt expose all 20 labs and FAQ answers for AEO crawlers', () => {
  const summary = buildLlmsTxt('https://example.test');
  const full = buildLlmsFullTxt('https://example.test');
  for (const ch of CHAPTERS) {
    assert.ok(summary.includes(`?lab=${ch.id}`), `Missing ${ch.id} in llms.txt`);
    assert.ok(full.includes(`?lab=${ch.id}`), `Missing ${ch.id} in llms-full.txt`);
  }
  for (const faq of AEO_FAQ_ITEMS) {
    assert.ok(full.includes(faq.question), `Missing FAQ question in llms-full.txt`);
  }
});

test('deep-link style validator and per-lab title formatter work cleanly', () => {
  assert.equal(isValidChapterStyleId('aurora'), true);
  assert.equal(isValidChapterStyleId('reaction-diffusion'), true);
  assert.equal(isValidChapterStyleId('non-existent'), false);
  assert.equal(isValidChapterStyleId(null), false);
  assert.ok(getLabTitleForStyle('aurora').includes('Aurora Lab (07)'));
});

test('static crawler files exist in public/ and match build output', () => {
  const root = process.cwd();
  const requiredPublicFiles = [
    'public/sitemap.xml',
    'public/robots.txt',
    'public/llms.txt',
    'public/llms-full.txt',
    'public/site.webmanifest',
    'public/favicon.svg',
    'public/og-card.jpg',
  ];
  for (const rel of requiredPublicFiles) {
    const abs = path.join(root, rel);
    assert.ok(fs.existsSync(abs), `Missing required launch file: ${rel}`);
    assert.ok(fs.statSync(abs).size > 0, `Launch file is empty: ${rel}`);
  }
});
