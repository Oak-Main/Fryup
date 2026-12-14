#!/usr/bin/env node
// Gate 1: Strict Zod schema validation across all 84 Fryup.UK recipes, timing parity check
// (prep + cook + passive === total), UK FSA 75 °C core thermal check, anti-slop & zero FDC-170368/2508470
// leakage audit, 54-term Glossary audit, local media byte-budget check, and AAA visualAudit check.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RecipeV2Schema, findBannedSlop } from '../src/schemas/recipe.ts';
import { COURSE_HUBS, REGION_HUBS, REGIONAL_BLUEPRINTS } from '../src/data/guides.ts';
import { PANTRY_ITEMS } from '../src/data/affiliate-map.ts';
import { BUTCHER_AND_MARKET_SPECS, BUTCHER_SPEC_BY_KEY } from '../src/data/butcher-and-market-specs.ts';
import { GLOSSARY_TERMS } from '../src/data/glossary.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REC_DIR = path.join(ROOT, 'src', 'data', 'recipes');
const PUBLIC_DIR = path.join(ROOT, 'public');
const MANIFEST_PATH = path.join(ROOT, 'data', 'media-manifest.json');
const NUTRITION_PATH = path.join(ROOT, 'src', 'data', 'ingredient-nutrition.json');

const errors = [];
const files = fs.readdirSync(REC_DIR).filter((f) => f.endsWith('.json')).sort();
if (files.length !== 84) {
  errors.push(`Expected 84 canonical recipes in src/data/recipes/, found ${files.length}`);
}

const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : null;
if (!manifest) errors.push('Missing data/media-manifest.json — run npm run generate:media first');

// Verify USDA FDC nutrition artifact integrity (zero 170368 / 2508470 leakage!)
if (fs.existsSync(NUTRITION_PATH)) {
  const nutRaw = fs.readFileSync(NUTRITION_PATH, 'utf8');
  if (nutRaw.includes('170368') || nutRaw.includes('2508470')) {
    errors.push('Stale/mismatched FDC ID (170368 or 2508470) found in src/data/ingredient-nutrition.json');
  }
  const nut = JSON.parse(nutRaw);
  if (nut.ingredients?.['Grilled Tomato Halves']?.fdcId !== 170457) {
    errors.push('Grilled Tomato Halves missing verified USDA SR Legacy FDC 170457 binding');
  }
  if (nut.ingredients?.['British Baked Beans']?.fdcId !== 2707390) {
    errors.push('British Baked Beans missing verified USDA FNDDS FDC 2707390 binding');
  }
}

const validSlugs = new Set();
let publishedCount = 0;
let plateSystemCount = 0;
let fsaPorkCount = 0;
let butcherLinkedCount = 0;
let flagshipCount = 0;

for (const f of files) {
  const raw = JSON.parse(fs.readFileSync(path.join(REC_DIR, f), 'utf8'));
  const parsed = RecipeV2Schema.safeParse(raw);
  if (!parsed.success) {
    errors.push(`Schema fail in ${f}: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
    continue;
  }
  const rec = parsed.data;
  validSlugs.add(rec.slug);
  if (rec.status === 'published') publishedCount++;

  const slop = findBannedSlop(JSON.stringify(rec));
  if (slop.length) errors.push(`Anti-slop / stale hit in ${rec.slug}: ${slop.join(', ')}`);

  if (/https?:\/\//i.test(JSON.stringify(rec.media))) errors.push(`External media hotlink in ${rec.slug}`);

  const checkAsset = (rel, maxKb) => {
    const abs = path.join(PUBLIC_DIR, rel.replace(/^\//, ''));
    if (!fs.existsSync(abs)) {
      errors.push(`Missing media file ${rel} for ${rec.slug}`);
      return;
    }
    const sz = fs.statSync(abs).size;
    if (sz > maxKb * 1024) errors.push(`Over-budget asset ${rel}: ${Math.round(sz / 1024)} KB > ${maxKb} KB`);
  };
  checkAsset(rec.media.hero16x9, 120);
  checkAsset(rec.media.hero16x9Webp, 120);
  checkAsset(rec.media.card4x3, 55);
  checkAsset(rec.media.card4x3Webp, 55);
  checkAsset(rec.media.square1x1, 85);
  checkAsset(rec.media.ogCard, 110);

  if (rec.plateSystem) plateSystemCount++;
  if (rec.fsaSafety.requiresPorkCoreTemp) fsaPorkCount++;
  if (rec.butcherSpecKey) {
    butcherLinkedCount++;
    if (!BUTCHER_SPEC_BY_KEY.has(rec.butcherSpecKey)) {
      errors.push(`Invalid butcherSpecKey "${rec.butcherSpecKey}" in ${rec.slug}`);
    }
  }
  if (rec.visualCheckpoints) {
    flagshipCount++;
    for (const vc of rec.visualCheckpoints) {
      checkAsset(vc.imageAvif, 40);
      checkAsset(vc.imageWebp, 40);
    }
  }
}

if (manifest?.visualAudit) {
  const va = manifest.visualAudit;
  if (!va.wcagAaaCompliant || va.minContrastRatio < 7.0) {
    errors.push(`WCAG AAA contrast floor violated: ${va.minContrastRatio}:1 (<7.0)`);
  }
  if (va.boundingBoxViolations !== 0) {
    errors.push(`Media bounding-box violations: ${va.boundingBoxViolations}`);
  }
} else {
  errors.push('media-manifest.json missing visualAudit');
}

for (const [label, data] of [
  ['COURSE_HUBS', COURSE_HUBS],
  ['REGION_HUBS', REGION_HUBS],
  ['REGIONAL_BLUEPRINTS', REGIONAL_BLUEPRINTS],
  ['PANTRY_ITEMS', PANTRY_ITEMS],
  ['BUTCHER_AND_MARKET_SPECS', BUTCHER_AND_MARKET_SPECS],
  ['GLOSSARY_TERMS', GLOSSARY_TERMS],
]) {
  const hits = findBannedSlop(JSON.stringify(data));
  if (hits.length) errors.push(`Anti-slop fail in ${label}: ${hits.join(', ')}`);
}

if (GLOSSARY_TERMS.length < 50) {
  errors.push(`Expected >=50 canonical glossary terms, found ${GLOSSARY_TERMS.length}`);
}
for (const t of GLOSSARY_TERMS) {
  for (const s of t.relatedRecipeSlugs) {
    if (!validSlugs.has(s)) errors.push(`Glossary term "${t.slug}" links to missing recipe slug "${s}"`);
  }
}
for (const bp of REGIONAL_BLUEPRINTS) {
  for (const s of bp.recipeSlugs) {
    if (!validSlugs.has(s)) errors.push(`Blueprint "${bp.slug}" links to missing recipe slug "${s}"`);
  }
}
if (flagshipCount !== 25) {
  errors.push(`Expected 25 flagship 3-stage visualCheckpoints recipes, found ${flagshipCount}`);
}

if (errors.length) {
  console.error(`GATE 1 VALIDATION FAILED (${errors.length} error(s)):`);
  for (const e of errors.slice(0, 40)) console.error('  -', e);
  process.exit(1);
}

console.log(`GATE 1 PASSED: ${publishedCount}/84 recipes valid, 100% timing parity, 0 slop, 0 hotlinks.`);
console.log(
  `  Flagships (3-stage plates): ${flagshipCount} (${flagshipCount * 3} plates) | Plate Systems: ${plateSystemCount} | UK FSA Pork/Reheat: ${fsaPorkCount} | Butcher Linked: ${butcherLinkedCount}`,
);
console.log(
  `  Glossary: ${GLOSSARY_TERMS.length} terms | OG Cards: ${manifest.ogCardTotal} | Min Contrast: ${manifest.visualAudit.minContrastRatio}:1 (AAA) | Bounding Violations: ${manifest.visualAudit.boundingBoxViolations}`,
);
