import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRecipeJsonLd } from '../../scripts/lib/recipe-jsonld.mjs';
import { layout, SITE } from '../../scripts/lib/templates.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const REC_DIR = path.join(ROOT, 'src', 'data', 'recipes');
const PUBLIC_DIR = path.join(ROOT, 'public');

const ISO_DURATION = /^P(?!$)(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+(\.\d+)?S)?)?$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isoMinutes(v) {
  const m = /^(?:P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?))$/.exec(v);
  return m ? Number(m[1] || 0) * 1440 + Number(m[2] || 0) * 60 + Number(m[3] || 0) : NaN;
}

// Same extraction the IMP-12 audit uses on built pages: every application/ld+json block must parse.
function extractJsonLdBlocks(html) {
  // Index scan rather than a tag regex: an end tag is "</script" followed by
  // anything up to the next ">", which is how browsers end a script element.
  const blocks = [];
  const lower = html.toLowerCase();
  let at = 0;
  for (;;) {
    const open = lower.indexOf('<script', at);
    if (open === -1) break;
    const openEnd = lower.indexOf('>', open);
    if (openEnd === -1) break;
    const close = lower.indexOf('</script', openEnd);
    if (close === -1) break;
    const closeEnd = lower.indexOf('>', close);
    const attrs = html.slice(open + 7, openEnd);
    if (/type\s*=\s*["']?application\/ld\+json["']?/i.test(attrs)) blocks.push(html.slice(openEnd + 1, close));
    at = closeEnd === -1 ? lower.length : closeEnd + 1;
  }
  return blocks;
}

function findRecipes(node, out = []) {
  if (Array.isArray(node)) node.forEach((n) => findRecipes(n, out));
  else if (node && typeof node === 'object') {
    if (node['@type'] === 'Recipe') out.push(node);
    if (node['@graph']) findRecipes(node['@graph'], out);
  }
  return out;
}

describe('Recipe JSON-LD (IMP-12): Google Recipe structured data on every published recipe', () => {
  const files = fs.readdirSync(REC_DIR).filter((f) => f.endsWith('.json')).sort();
  const recipes = files.map((f) => JSON.parse(fs.readFileSync(path.join(REC_DIR, f), 'utf8')));
  const built = recipes.map((rec) => ({ rec, ld: buildRecipeJsonLd(rec) }));

  it('builds one Recipe object for all 84 recipes and serialises to valid JSON', () => {
    assert.equal(recipes.length, 84);
    for (const { rec, ld } of built) {
      const round = JSON.parse(JSON.stringify(ld));
      assert.equal(round['@type'], 'Recipe', `${rec.slug}: @type`);
      assert.equal(round['@context'], 'https://schema.org', `${rec.slug}: @context`);
      assert.equal(findRecipes(round).length, 1, `${rec.slug}: expected exactly one Recipe object`);
    }
  });

  it('emits the required name and image fields with absolute, existing image files in 16x9, 4x3 and 1x1', () => {
    for (const { rec, ld } of built) {
      assert.ok(typeof ld.name === 'string' && ld.name.trim().length >= 3, `${rec.slug}: missing required name`);
      assert.ok(Array.isArray(ld.image) && ld.image.length === 3, `${rec.slug}: image must list 3 plates`);
      for (const src of ld.image) {
        assert.match(src, /^https:\/\/fryup\.uk\/images\/recipes\//, `${rec.slug}: image must be an absolute fryup.uk URL (${src})`);
        const [, rel] = /^https:\/\/fryup\.uk(\/.+)$/.exec(src);
        assert.ok(fs.existsSync(path.join(PUBLIC_DIR, rel)), `${rec.slug}: image file missing in public/ (${rel})`);
      }
      assert.match(rec.media.hero16x9Webp, /hero-16x9\.webp$/, `${rec.slug}: 16x9 plate`);
      assert.match(rec.media.card4x3Webp, /card-4x3\.webp$/, `${rec.slug}: 4x3 plate`);
      assert.match(rec.media.square1x1, /square-1x1\.webp$/, `${rec.slug}: 1x1 plate`);
    }
  });

  it('maps datePublished and dateModified from the recipe record, never a default date', () => {
    for (const { rec, ld } of built) {
      assert.match(ld.datePublished, ISO_DATE, `${rec.slug}: datePublished must be YYYY-MM-DD`);
      assert.match(ld.dateModified, ISO_DATE, `${rec.slug}: dateModified must be YYYY-MM-DD`);
      assert.equal(ld.datePublished, rec.datePublished, `${rec.slug}: datePublished must come from the recipe record`);
      assert.equal(ld.dateModified, rec.dateModified, `${rec.slug}: dateModified must come from the recipe record`);
    }
  });

  it('keeps ISO 8601 prep, cook and total times with exact timing parity (prep + cook === total)', () => {
    for (const { rec, ld } of built) {
      for (const key of ['prepTime', 'cookTime', 'totalTime']) {
        assert.match(ld[key], ISO_DURATION, `${rec.slug}: ${key} must be ISO 8601 (${ld[key]})`);
      }
      const prep = isoMinutes(ld.prepTime);
      const cook = isoMinutes(ld.cookTime);
      const total = isoMinutes(ld.totalTime);
      assert.equal(prep, rec.timings.prepMinutes + rec.timings.passiveMinutes, `${rec.slug}: prepTime`);
      assert.equal(cook, rec.timings.cookMinutes, `${rec.slug}: cookTime`);
      assert.equal(total, rec.timings.totalMinutes, `${rec.slug}: totalTime`);
      assert.equal(prep + cook, total, `${rec.slug}: prep + cook !== total`);
    }
  });

  it('maps description, author, yield, ingredients and HowToStep instructions from recipe data', () => {
    for (const { rec, ld } of built) {
      assert.ok(typeof ld.description === 'string' && ld.description.trim().length > 0, `${rec.slug}: missing description`);
      assert.equal(ld.description, rec.spoSummary, `${rec.slug}: description must be the recipe spoSummary`);
      assert.equal(ld.author?.['@type'], 'Organization', `${rec.slug}: author @type`);
      assert.ok(typeof ld.author?.name === 'string' && ld.author.name.trim().length > 0, `${rec.slug}: missing author name`);
      assert.ok(typeof ld.recipeYield === 'string' && ld.recipeYield.trim().length > 0, `${rec.slug}: missing recipeYield`);
      assert.ok(Array.isArray(ld.recipeIngredient) && ld.recipeIngredient.length > 0, `${rec.slug}: missing recipeIngredient`);
      assert.equal(ld.recipeIngredient.length, rec.ingredients.reduce((n, g) => n + g.items.length, 0), `${rec.slug}: ingredient count`);
      for (const line of ld.recipeIngredient) assert.ok(typeof line === 'string' && line.trim().length > 0, `${rec.slug}: blank ingredient line`);
      assert.ok(Array.isArray(ld.recipeInstructions) && ld.recipeInstructions.length === rec.steps.length, `${rec.slug}: recipeInstructions count`);
      ld.recipeInstructions.forEach((step, i) => {
        assert.equal(step['@type'], 'HowToStep', `${rec.slug}: step ${i + 1} must be a HowToStep`);
        assert.ok(typeof step.text === 'string' && step.text.trim().length > 0, `${rec.slug}: step ${i + 1} missing text`);
        assert.ok(typeof step.name === 'string' && step.name.trim().length > 0, `${rec.slug}: step ${i + 1} missing name`);
      });
      for (const key of ['recipeCategory', 'recipeCuisine', 'keywords']) {
        assert.ok(typeof ld[key] === 'string' && ld[key].trim().length > 0, `${rec.slug}: missing ${key}`);
      }
    }
  });

  it('never invents ratings, reviews or nutrition the site does not hold', () => {
    for (const { rec, ld } of built) {
      for (const key of Object.keys(ld)) {
        assert.equal(/rating|review/i.test(key), false, `${rec.slug}: ${key} must not be emitted`);
      }
      assert.equal(ld.nutrition, undefined, `${rec.slug}: no per-recipe nutrition data is held, so nutrition stays out`);
    }
  });

  it('renders exactly one parsable Recipe block (no duplicate JSON-LD) in the page shell', () => {
    for (const { rec, ld } of built) {
      const html = layout({
        title: `${rec.titleEn} | ${SITE.name}`,
        description: rec.spoSummary,
        canonical: `/recipes/${rec.slug}/`,
        mdHref: `/recipes/${rec.slug}.md`,
        activeNav: 'recipes',
        ogType: 'article',
        jsonld: [ld],
        body: '',
      });
      const blocks = extractJsonLdBlocks(html);
      assert.equal(blocks.length, 1, `${rec.slug}: expected one JSON-LD block`);
      let parsed;
      assert.doesNotThrow(() => {
        parsed = JSON.parse(blocks[0]);
      }, `${rec.slug}: JSON-LD block is not valid JSON`);
      assert.equal(findRecipes(parsed).length, 1, `${rec.slug}: duplicate Recipe objects`);
      assert.equal(parsed.name, rec.titleEn, `${rec.slug}: rendered name`);
      assert.equal(parsed.datePublished, rec.datePublished, `${rec.slug}: rendered datePublished`);
    }
  });
});
