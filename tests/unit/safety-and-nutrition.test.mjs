import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EGG_SAFETY_RULE } from '../../src/data/guides.ts';
import { buildRecipeJsonLd } from '../../scripts/lib/recipe-jsonld.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const REC_DIR = path.join(ROOT, 'src', 'data', 'recipes');
const NUT_PATH = path.join(ROOT, 'src', 'data', 'ingredient-nutrition.json');

describe('Fryup.UK Food Safety, Timing Parity & USDA FDC Verification', () => {
  const files = fs.readdirSync(REC_DIR).filter((f) => f.endsWith('.json')).sort();
  const recipes = files.map((f) => JSON.parse(fs.readFileSync(path.join(REC_DIR, f), 'utf8')));

  it('enforces exact deterministic timing math (prep + cook + passive === total) on all 84 recipes', () => {
    assert.equal(recipes.length, 84);
    for (const r of recipes) {
      const sum = r.timings.prepMinutes + r.timings.cookMinutes + r.timings.passiveMinutes;
      assert.equal(sum, r.timings.totalMinutes, `${r.slug}: ${sum} !== ${r.timings.totalMinutes}`);
    }
  });

  it('enforces UK FSA 75 °C (167 °F) core safety on all pork, pudding, and reheated recipes', () => {
    const fsaPork = recipes.filter((r) => r.fsaSafety.requiresPorkCoreTemp);
    assert.ok(fsaPork.length >= 40, `Expected >=40 FSA pork/reheat recipes, found ${fsaPork.length}`);
    for (const r of fsaPork) {
      assert.match(r.fsaSafety.coreTempRule, /75\s*°C/, `${r.slug} missing 75 °C UK FSA rule`);
    }
  });

  it('enforces strict UK FSA bubble-and-squeak 2-day storage, 75 °C/30s core, and reheat-once-only rules', () => {
    const bubbleSlugs = ['bubble-and-squeak', 'bubble-and-squeak-cakes', 'bubble-and-squeak-with-fried-eggs', 'bubble-and-squeak-eggs-benedict'];
    for (const slug of bubbleSlugs) {
      const r = recipes.find((x) => x.slug === slug);
      assert.ok(r, `Missing recipe ${slug}`);
      assert.match(r.fsaSafety.coreTempRule, /steaming hot throughout/i, `${slug} coreTempRule`);
      assert.match(r.fsaSafety.coreTempRule, /75\s*°C.*30 seconds/i, `${slug} 75C 30s`);
      assert.match(r.fsaSafety.storageAndReheatRule, /within 2 days of originally cooking/i, `${slug} 2-day rule`);
      assert.match(r.fsaSafety.storageAndReheatRule, /only once/i, `${slug} reheat-once rule`);
    }
  });

  it('preserves verified USDA FDC 170457 (Tomato 18 kcal) & FDC 2707390 (Baked Beans 105 kcal) with zero 170368/2508470 leakage', () => {
    const raw = fs.readFileSync(NUT_PATH, 'utf8');
    assert.equal(raw.includes('170368'), false, 'Legacy wrong FDC 170368 detected');
    assert.equal(raw.includes('2508470'), false, 'Legacy wrong FDC 2508470 detected');
    const data = JSON.parse(raw);
    assert.equal(data.ingredients['Grilled Tomato Halves'].fdcId, 170457);
    assert.equal(data.ingredients['Grilled Tomato Halves'].per100g.kcal, 18);
    assert.equal(data.ingredients['British Baked Beans'].fdcId, 2707390);
    assert.equal(data.ingredients['British Baked Beans'].per100g.kcal, 105);
    assert.equal(data.ingredients['Sea Salt & Black Pepper'].resolved, false);
  });

  it('includes the medically supervised diet exception in every flagged egg recipe and the client rule', () => {
    const eggRecipes = recipes.filter((r) => r.fsaSafety.requiresEggGuidance);
    assert.equal(eggRecipes.length, 49);
    for (const recipe of eggRecipes) {
      assert.ok(recipe.fsaSafety.coreTempRule.includes(EGG_SAFETY_RULE), recipe.slug);
      assert.doesNotMatch(recipe.fsaSafety.coreTempRule, /for all (groups|diners)/i);
      const hasEggs = recipe.ingredients.some((group) => group.items.some((item) => /\beggs?\b/i.test(item.item)));
      const step = buildRecipeJsonLd(recipe).recipeInstructions[0].text;
      assert.equal(step.includes(EGG_SAFETY_RULE), hasEggs, `${recipe.slug} standalone Recipe instruction`);
    }
    const kitchen = fs.readFileSync(path.join(ROOT, 'src', 'assets', 'kitchen.js'), 'utf8');
    assert.ok(kitchen.includes(EGG_SAFETY_RULE), 'browser and recipe egg guidance agree');
    const mini = recipes.find((recipe) => recipe.slug === 'mini-full-english-brunch-plates');
    assert.match(mini.steps[2].instruction, /whites and yolks are completely firm/);
    assert.doesNotMatch(mini.steps[2].instruction, /45–60 seconds/);
  });
});
