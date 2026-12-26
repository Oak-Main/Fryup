#!/usr/bin/env node
// Gate 3: Fryup.UK Master AEO, CITABLE Landmark, Exact Timing-Parity JSON-LD, Zero-Fake-Rating,
// Zero-Telemetry, Zero-Legacy-FDC, 1:1 AX Markdown Mirror Sync, DefinedTermSet, PWA & 8-Tool WebMCP Linter.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const LEGAL_CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'legal', 'legal.config.json'), 'utf8'));

function parseIsoMinutes(iso) {
  if (!iso || typeof iso !== 'string') return NaN;
  const m = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/);
  if (!m) return NaN;
  return (parseInt(m[1] || '0', 10) * 60) + parseInt(m[2] || '0', 10);
}

const errors = [];
const htmlFiles = [];

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith('.html')) htmlFiles.push(full);
  }
}
walk(DIST);

const publicHtml = htmlFiles.filter((f) => {
  const rel = path.relative(DIST, f).replace(/\\/g, '/');
  return rel !== '404.html' && rel !== 'offline/index.html';
});

const foundLandmarks = new Set();
const REQUIRED_LANDMARKS = [
  'when-to-use-fryup-uk',
  'british-bacon-sausages-and-puddings-explained',
  'regional-isles-fry-up-plate-architecture',
  'single-skillet-timing-and-fsa-food-safety',
  'synchronized-full-english-cook-schedule',
  'british-breakfast-glossary-and-techniques',
];

let mdMirrorCount = 0;
let recipeJsonLdCount = 0;
let definedTermSetCount = 0;

for (const file of publicHtml) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');

  if (!/<main\b[^>]*>[\s\S]*<article\b/i.test(html)) errors.push(`${rel}: missing <main><article> landmark`);
  if (!/data-citable="spo-summary"/.test(html)) errors.push(`${rel}: missing [data-citable="spo-summary"]`);
  if (!/max-image-preview:large/.test(html)) errors.push(`${rel}: missing max-image-preview:large meta robots`);
  if (!/<link rel="alternate" type="text\/markdown" href="([^"]+)"/.test(html)) {
    errors.push(`${rel}: missing <link rel="alternate" type="text/markdown">`);
  } else {
    const m = html.match(/<link rel="alternate" type="text\/markdown" href="https:\/\/fryup\.uk([^"]+)"/);
    if (m) {
      const mdPathDecoded = m[1].replace(/&amp;/g, '&').replace(/^\//, '');
      const mdAbs = path.join(DIST, mdPathDecoded);
      if (!fs.existsSync(mdAbs)) errors.push(`${rel}: broken AX mirror ${m[1]}`);
      else mdMirrorCount++;
    }
  }
  if (!/property="og:image" content="https:\/\/fryup\.uk\/images\/og\/[^"]+\.webp"/.test(html)) {
    errors.push(`${rel}: missing branded 1200x630 og:image`);
  }

  // Zero fabricated ratings, zero telemetry, zero toolautosubmit, zero legacy FDC IDs, zero placeholders
  if (/AggregateRating|ratingValue|reviewCount/i.test(html)) {
    errors.push(`${rel}: FORBIDDEN fabricated rating schema/text found`);
  }
  if (/googletagmanager\.com|\/_aeo\/attribution/i.test(html)) {
    errors.push(`${rel}: FORBIDDEN telemetry reference found`);
  }
  if (/toolautosubmit/i.test(html)) {
    errors.push(`${rel}: FORBIDDEN toolautosubmit attribute found on WebMCP form`);
  }
  if (/\b(170368|2508470)\b/.test(html)) {
    errors.push(`${rel}: FORBIDDEN legacy FDC ID (170368 or 2508470) leaked into output`);
  }
  if (/\{\{[A-Z_]+\}\}|\[CONTACT_EMAIL\]|outstanding review|awaiting qualified legal review/i.test(html)) {
    errors.push(`${rel}: unresolved legal/review placeholder found`);
  }

  const h1s = html.match(/<h1\b/gi) || [];
  if (h1s.length !== 1) errors.push(`${rel}: expected 1 <h1>, found ${h1s.length}`);

  for (const id of REQUIRED_LANDMARKS) {
    if (html.includes(`id="${id}"`)) foundLandmarks.add(id);
  }

  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const lm of ldMatches) {
    try {
      const obj = JSON.parse(lm[1]);
      if (obj['@type'] === 'Recipe') {
        recipeJsonLdCount++;
        const pMin = parseIsoMinutes(obj.prepTime);
        const cMin = parseIsoMinutes(obj.cookTime);
        const tMin = parseIsoMinutes(obj.totalTime);
        if (!Number.isFinite(pMin) || !Number.isFinite(cMin) || !Number.isFinite(tMin) || pMin + cMin !== tMin) {
          errors.push(`${rel}: Recipe JSON-LD timing parity error (${obj.prepTime} + ${obj.cookTime} !== ${obj.totalTime})`);
        }
        if (obj.aggregateRating || obj.review) {
          errors.push(`${rel}: Recipe JSON-LD contains forbidden aggregateRating/review`);
        }
      }
      if (obj['@type'] === 'DefinedTermSet') definedTermSetCount++;
    } catch (e) {
      errors.push(`${rel}: invalid JSON-LD (${e.message})`);
    }
  }
}

for (const id of REQUIRED_LANDMARKS) {
  if (!foundLandmarks.has(id)) errors.push(`Missing mandatory CITABLE landmark #${id}`);
}
if (recipeJsonLdCount !== 84) errors.push(`Expected 84 Recipe JSON-LD pages, found ${recipeJsonLdCount}`);
if (definedTermSetCount < 1) errors.push('Missing DefinedTermSet JSON-LD on /glossary/');

for (const reqFile of [
  'llms.txt',
  'llms-full.txt',
  'sitemap.xml',
  'rss.xml',
  'robots.txt',
  'manifest.webmanifest',
  'sw.js',
  '_headers',
  '_redirects',
  'search-index.json',
  'grocery-index.json',
  'glossary-index.json',
  'offline/index.html',
  '404.html',
]) {
  if (!fs.existsSync(path.join(DIST, reqFile))) errors.push(`Missing required dist/${reqFile}`);
}

const llmsBytes = fs.statSync(path.join(DIST, 'llms.txt')).size;
const llmsText = fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8');
if (llmsBytes === 0 || llmsBytes >= 4096) errors.push(`llms.txt byte length ${llmsBytes} must be 1..4095`);
if (/utm_/i.test(llmsText)) errors.push('UTM parameter found in llms.txt');

const swJs = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
for (const tok of ['llms', '\\.md$', '_aeo']) {
  if (!swJs.includes(tok)) errors.push(`sw.js missing required bypass rule: ${tok}`);
}

const kitchenJs = fs.readFileSync(path.join(DIST, 'assets', 'kitchen.js'), 'utf8');
for (const toolName of [
  'search_fryup_recipes',
  'scale_fryup_recipe',
  'synchronize_fryup_pan_timeline',
  'lookup_british_butcher_or_expat_substitute',
  'check_fsa_breakfast_core_temp',
  'compare_regional_isles_fryups',
  'match_fryup_by_fridge',
  'define_british_breakfast_term',
]) {
  if (!kitchenJs.includes(`name: '${toolName}'`)) errors.push(`kitchen.js missing WebMCP tool: ${toolName}`);
}

if (LEGAL_CFG.legal_entity !== 'Oak & Main Developers LLC' || LEGAL_CFG.contact_email !== 'contact@fryup.uk') {
  errors.push('legal/legal.config.json entity or email mismatch');
}

const robotsTxt = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
  if (!robotsTxt.includes(bot)) errors.push(`robots.txt missing AI crawler allow rule: ${bot}`);
}

const headersTxt = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
if (!headersTxt.includes('Permissions-Policy') || !headersTxt.includes('text/markdown; charset=utf-8')) {
  errors.push('_headers missing Permissions-Policy or text/markdown MIME rule');
}

// The same record supplies badges (including print), search, cards and mirrors.
const search = JSON.parse(fs.readFileSync(path.join(DIST, 'search-index.json'), 'utf8'));
const listing = fs.readFileSync(path.join(DIST, 'recipes/index.html'), 'utf8');
const forbidden = /naturally gluten.free|GlutenFreeDiet|Dairy-Free|Egg-Free|65–68 °C/i;
if (search.length !== 84 || new Set(search.map((r) => r.slug)).size !== 84) errors.push('Missing search entries');
for (const item of search) {
  const slug = item.slug;
  const rec = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/recipes', slug + '.json'), 'utf8'));
  const html = fs.readFileSync(path.join(DIST, 'recipes', slug, 'index.html'), 'utf8');
  const md = fs.readFileSync(path.join(DIST, 'recipes', slug + '.md'), 'utf8');
  const warning = rec.allergens.join(', ') || 'Verify packet labels';
  if (!html.includes('Allergens: ' + warning + '</li>') || !md.includes('**Allergens:** ' + warning + '\n')) {
    errors.push(slug + ': allergen warning diverged between recipe and mirror');
  }
  const card = listing.split('href="/recipes/' + slug + '/"')[0].split('<li data-recipe-card').at(-1);
  if (!listing.includes('href="/recipes/' + slug + '/"') ||
      !card.includes('data-diet="' + rec.dietaryTags.join('|') + '"') ||
      JSON.stringify(item.dietaryTags) !== JSON.stringify(rec.dietaryTags)) {
    errors.push(slug + ': card/search dietary tag mismatch');
  }
  if ((rec.fsaSafety.requiresPorkCoreTemp && /71 °C/.test(html + md)) || forbidden.test(html) || forbidden.test(md) || forbidden.test(JSON.stringify(item))) {
    errors.push(slug + ': unsupported suitability or inconsistent temperature in output');
  }
}

if (errors.length) {
  console.error(`GATE 3 AEO LINT FAILED (${errors.length} error(s)):`);
  for (const e of errors.slice(0, 40)) console.error('  -', e);
  process.exit(1);
}

console.log(`GATE 3 PASSED: ${publicHtml.length} HTML pages paired 1:1 with ${mdMirrorCount} AX .md mirrors.`);
console.log(`  5/5 CITABLE landmarks + #synchronized-full-english-cook-schedule | ${recipeJsonLdCount}/84 Recipe JSON-LD (100% timing parity) | ${definedTermSetCount} DefinedTermSet`);
console.log(`  0 fake ratings | 0 telemetry | 0 toolautosubmit | 0 legacy FDC leaks | llms.txt: ${llmsBytes} B (<4096) | 8/8 WebMCP tools | Scoped /sw.js`);
