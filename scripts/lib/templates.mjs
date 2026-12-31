// Shared Zero-CLS HTML shell, Recipe Cards, Crown-Jewel Pan Synchronizer (with non-autonomous WebMCP form),
// 5 Mandatory CITABLE Sections, 18-Chip Reverse-Fridge Matcher, and 5-Aisle Grocery Normaliser for Fryup.UK (v2.2.0-gm).

import { COURSE_HUBS, REGION_HUBS, PAN_SYNC_COMPONENTS, EGG_SAFETY_RULE, EGG_SAFETY_SOURCE } from '../../src/data/guides.ts';
import { BUTCHER_AND_MARKET_SPECS } from '../../src/data/butcher-and-market-specs.ts';
import {
  renderBaconCutDiagramSvg,
  renderSkilletZonesSvg,
  renderRegionalStampSvg,
  renderCalloutIconSvg,
} from '../../src/components/svg-diagrams.ts';

export const SITE = {
  name: 'Fryup.UK',
  origin: 'https://fryup.uk',
  entity: 'Oak & Main Developers LLC',
  email: process.env.PUBLIC_CONTACT_EMAIL || process.env.LEGAL_CONTACT_EMAIL || 'contact@fryup.uk',
  postalAddress: '1223 Cleveland Ave, Suite 200, San Diego, CA 92103, United States',
  adsEnabled: process.env.PUBLIC_MONETIZATION_ADS === 'true',
};

export function eggSafetyForMethod(recipe) {
  const hasEggs = recipe.ingredients.some((group) => group.items.some((item) => /\beggs?\b/i.test(item.item)));
  return recipe.fsaSafety.requiresEggGuidance && hasEggs ? EGG_SAFETY_RULE : '';
}

export const COURSE_BY_SLUG = new Map(COURSE_HUBS.map((c) => [c.slug, c]));
export const REGION_BY_SLUG = new Map(REGION_HUBS.map((r) => [r.slug, r]));

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const normalizeSearch = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function fmtNum(val) {
  if (!Number.isFinite(val)) return '';
  if (Math.abs(val - Math.round(val)) < 0.04) return String(Math.round(val));
  const fracs = [
    [0.25, '1/4'],
    [0.33, '1/3'],
    [0.5, '1/2'],
    [0.67, '2/3'],
    [0.75, '3/4'],
  ];
  const whole = Math.floor(val);
  const rem = val - whole;
  for (const [f, label] of fracs) {
    if (Math.abs(rem - f) < 0.07) return whole > 0 ? `${whole} ${label}` : label;
  }
  return String(Math.round(val * 10) / 10);
}

export function fmtDualIngredient(it) {
  const m = `${fmtNum(it.metricQty)} ${it.metricUnit}`.trim();
  const u = `${fmtNum(it.usQty)} ${it.usUnit}`.trim();
  return m === u ? m : `${m} (${u})`;
}

export function fmtMinutes(mins) {
  if (!mins) return '0 min';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h} hr ${m} min`;
  if (h) return `${h} hr`;
  return `${m} min`;
}

export function renderPicture({ avif, webp, width, height, alt, eager = false, className = '' }) {
  const loadingAttr = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<picture${className ? ` class="${className}"` : ''}>
  <source srcset="${esc(avif)}" type="image/avif">
  <source srcset="${esc(webp)}" type="image/webp">
  <img src="${esc(webp)}" alt="${esc(alt)}" width="${width}" height="${height}" ${loadingAttr}>
</picture>`;
}

export function renderRecipeCard(rec) {
  const course = COURSE_BY_SLUG.get(rec.course);
  const regionMeta = REGION_BY_SLUG.get(rec.region);
  const searchBlob = normalizeSearch(
    `${rec.titleEn} ${rec.titleRegional} ${regionMeta?.title || rec.region} ${rec.countyOrigin} ${course?.titleEn || ''} ${rec.dietaryTags.join(' ')}`,
  );
  return `<li data-recipe-card data-course="${esc(rec.course)}" data-region="${esc(rec.region)}" data-minutes="${rec.timings.totalMinutes}" data-diet="${esc(rec.dietaryTags.join('|'))}" data-search="${esc(searchBlob)}">
  <a class="recipe-card" href="/recipes/${rec.slug}/">
    <div class="recipe-card__media">
      ${renderPicture({
        avif: rec.media.card4x3,
        webp: rec.media.card4x3Webp,
        width: 800,
        height: 600,
        alt: rec.media.alt,
        eager: false,
      })}
    </div>
    <div class="recipe-card__body">
      <div class="recipe-card__head-row">
        <span class="recipe-card__kicker">${esc(regionMeta?.title || rec.region)}</span>
        ${renderRegionalStampSvg(rec.region, 36)}
      </div>
      <h3 class="recipe-card__title">${esc(rec.titleEn)}</h3>
      <span class="recipe-card__en">${esc(rec.countyOrigin)}</span>
      <div class="recipe-card__meta tabular">
        <span>${esc(fmtMinutes(rec.timings.totalMinutes))}</span>
        <span>${esc(rec.yield.baseServings)} ${esc(rec.yield.unitLabel)}</span>
      </div>
    </div>
  </a>
</li>`;
}

// ---------------- Crown-Jewel Multi-Item Fry-Up Pan & Oven Synchronizer ----------------

export function renderPanSynchronizerWidget({ printSchedule = false } = {}) {
  return `<section class="micro-tool" data-pan-synchronizer${printSchedule ? ' data-print-schedule' : ''} aria-labelledby="pan-sync-heading">
  <span class="index-card__eyebrow">${renderCalloutIconSvg('timer')} Crown-Jewel Kitchen Tool · Multi-Item Pan &amp; Oven Synchronizer</span>
  <h2 id="pan-sync-heading" style="margin:2px 0 6px;font-size:24px">Synchronise Your Full Fry-Up to the Minute</h2>
  <p style="margin:0 0 10px;font-size:15px;color:var(--ink-secondary)">Toggle the components on your plate, choose your hob setup, and set your breakfast target time. Fryup.UK calculates a deterministic count-backwards T-minus schedule with live clickable step timers so every item hits warm plates hot together.</p>
  <form data-sync-form toolname="synchronize_fryup_pan_timeline" tooldescription="Calculate a deterministic reverse-clock T-minus cooking schedule for a multi-item British fry-up breakfast">
    <div class="sync-items-grid" role="group" aria-label="Select fry-up plate components">
      ${PAN_SYNC_COMPONENTS.map(
        (c) => `<label class="sync-chip"><input type="checkbox" data-sync-item="${esc(c.id)}" value="${esc(c.id)}"${c.defaultChecked ? ' checked' : ''} toolparamdescription="Include ${esc(c.label)} on the synchronised schedule"><span>${esc(c.label)}</span></label>`,
      ).join('\n')}
    </div>
    <div class="micro-tool__controls">
      <label>Hob &amp; Oven Setup
        <select data-sync-equipment name="equipment" toolparamdescription="Cooking equipment mode: one-skillet-oven, two-pans, or sheet-pan-skillet">
          <option value="one-skillet-oven" selected>1 Large 30 cm Skillet + 80 °C Warming Oven</option>
          <option value="two-pans">2 Frying Pans (Parallel Hob)</option>
          <option value="sheet-pan-skillet">200 °C / 180 °C Fan Sheet-Pan + 1 Skillet</option>
        </select>
      </label>
      <label>Breakfast Serving Time
        <input type="time" value="09:30" data-sync-serve-time name="serveTime" toolparamdescription="Target breakfast table time in 24-hour HH:MM format">
      </label>
      <label>Total Lead Window
        <strong data-sync-total class="tabular" style="padding:9px 10px;border-radius:8px;background:var(--bg-subtle);border:1px solid var(--border-hairline)">18 min (Serve at 09:30)</strong>
      </label>
    </div>
    <button type="submit" class="btn btn--primary">Recalculate T-Minus Schedule</button>
    ${printSchedule ? '<button type="button" class="btn" data-sync-print>Print schedule</button>' : ''}
  </form>
  <p class="micro-tool__safety" data-sync-hold>Pre-warm dinner plates and rest finished sausages, bacon, and black pudding in an 80 °C (175 °F) oven while frying bread and eggs.</p>
  <p class="micro-tool__safety" data-sync-safety>${esc(EGG_SAFETY_RULE)}</p>
  <p class="micro-tool__safety"><a data-geo-provenance href="${EGG_SAFETY_SOURCE}" rel="noopener noreferrer">FSA egg safety guidance</a></p>
  <ol class="sync-timeline" data-sync-timeline aria-live="polite">
    ${PAN_SYNC_COMPONENTS.map(
      (c) => `<li class="sync-step"><div class="sync-step__clock tabular">T-${c.cookMinutes}m</div><div><strong>${esc(c.label)}</strong><div class="sync-step__meta">${esc(c.fsaRule)}</div></div><button type="button" class="pill-btn" data-start-timer="${c.cookMinutes}" data-timer-label="${esc(c.label)}">Start ${c.cookMinutes}m</button></li>`,
    ).join('\n')}
  </ol>
</section>`;
}

export function renderButcherSpecCard(spec) {
  return `<div class="index-card index-card--butcher" data-butcher-spec="${esc(spec.key)}">
  <span class="index-card__eyebrow">${renderCalloutIconSvg('butcher')} ${esc(spec.kind)} · ${esc(spec.specCode)}</span>
  <h3 style="margin:2px 0 6px">${esc(spec.ukName)} &rarr; ${esc(spec.counterRequestTitle)}</h3>
  <p style="margin:6px 0"><strong>Critical Spec:</strong> ${esc(spec.criticalSpec)}</p>
  <p style="margin:6px 0;font-size:14px"><strong>Target Weight/Pack:</strong> ${esc(spec.weightOrPackTarget)} · <strong>Thermal Rule:</strong> ${esc(spec.prepAndThermalRule)}</p>
  <p style="margin:6px 0 12px;font-size:13.5px;color:var(--ink-secondary)"><strong>Avoid:</strong> ${esc(spec.avoidLabel)}</p>
  <button type="button" class="btn btn--primary" data-open-butcher-modal="${esc(spec.key)}">Counter View (Large Text for Butcher / Grocer)</button>
</div>`;
}

// ---------------- 18-Chip Reverse-Fridge Breakfast Matcher & 5-Aisle Grocery ----------------

export const FRIDGE_MATCHER_CHIPS = [
  { key: 'pork-sausages', label: 'Pork Sausages' },
  { key: 'back-bacon', label: 'Back Bacon' },
  { key: 'black-pudding', label: 'Black / White Pudding' },
  { key: 'hogs-pudding', label: 'Hog’s Pudding' },
  { key: 'eggs', label: 'Free-Range Eggs' },
  { key: 'baked-beans', label: 'Baked Beans' },
  { key: 'mushrooms', label: 'Chestnut / Field Mushrooms' },
  { key: 'tomatoes', label: 'Plum / Vine Tomatoes' },
  { key: 'potatoes', label: 'Floury Potatoes / Mash' },
  { key: 'cabbage', label: 'Leftover Cabbage / Sprouts' },
  { key: 'bread', label: 'Farmhouse White Bread' },
  { key: 'butter', label: 'Salted / Unsalted Butter' },
  { key: 'cheddar', label: 'Mature Cheddar' },
  { key: 'spinach', label: 'Spinach' },
  { key: 'kippers', label: 'Smoked Kippers' },
  { key: 'gammon', label: 'Gammon Steak' },
  { key: 'brown-sauce', label: 'Brown Sauce / Tamarind' },
  { key: 'tea', label: 'English Breakfast Tea' },
];

export function extractCoreFridgeKeys(rec) {
  const keys = new Set();
  const txtAll = normalizeSearch(`${rec.slug} ${rec.titleEn} ${rec.ingredients.flatMap((g) => g.items.map((i) => i.item)).join(' ')}`);
  if (/sausage|cumberland|lincolnshire|chipolata/.test(txtAll)) keys.add('pork-sausages');
  if (/bacon|rasher/.test(txtAll)) keys.add('back-bacon');
  if (/black pudding|white pudding/.test(txtAll)) keys.add('black-pudding');
  if (/hog.?s pudding/.test(txtAll)) keys.add('hogs-pudding');
  if (/\begg/.test(txtAll) && !/vegan/.test(rec.slug)) keys.add('eggs');
  if (/bean|haricot/.test(txtAll)) keys.add('baked-beans');
  if (/mushroom/.test(txtAll)) keys.add('mushrooms');
  if (/tomato/.test(txtAll)) keys.add('tomatoes');
  if (/potato|hash brown|rosti|mash/.test(txtAll)) keys.add('potatoes');
  if (/cabbage|sprout|bubble/.test(txtAll)) keys.add('cabbage');
  if (/bread|toast|bloomer|bap|muffin|crumpet|roll|pastry|wrap|tortilla/.test(txtAll)) keys.add('bread');
  if (/butter/.test(txtAll)) keys.add('butter');
  if (/cheddar|cheese/.test(txtAll)) keys.add('cheddar');
  if (/spinach/.test(txtAll)) keys.add('spinach');
  if (/kipper/.test(txtAll)) keys.add('kippers');
  if (/gammon/.test(txtAll)) keys.add('gammon');
  if (/brown sauce|tamarind|worcestershire|ketchup|chutney/.test(txtAll)) keys.add('brown-sauce');
  if (/tea|teabag/.test(txtAll)) keys.add('tea');
  return [...keys];
}

export function normalizeGroceryIngredient(it) {
  const raw = normalizeSearch(it.item);
  const rules = [
    [/back bacon|bacon|rasher/, 'back-bacon', 'Dry-Cured British Back Bacon', 'butcher', 'dry-cured-back-bacon', 'dry-cured-back-bacon'],
    [/cumberland|lincolnshire|pork sausage|sausage/, 'pork-sausages', 'Coarse-Cut British Pork Sausages', 'butcher', 'cumberland-sausages', 'cumberland-lincolnshire-sausages'],
    [/black pudding|white pudding/, 'black-pudding', 'Bury Black Pudding / White Pudding', 'butcher', 'bury-black-pudding', 'bury-black-and-white-pudding'],
    [/hog.?s pudding/, 'hogs-pudding', 'Cornish Hog’s Pudding', 'butcher', '', 'cornish-hogs-pudding'],
    [/gammon/, 'gammon', 'Thick Gammon Steak', 'butcher', '', ''],
    [/kipper/, 'kippers', 'Oak-Smoked Kippers', 'butcher', '', ''],
    [/kidney/, 'kidneys', 'Trimmed Lamb’s Kidneys', 'butcher', '', ''],
    [/\begg/, 'eggs', 'Large Free-Range Eggs (British Lion)', 'dairy', '', ''],
    [/butter/, 'butter', 'Salted / Unsalted Butter', 'dairy', '', ''],
    [/cheddar|cheese/, 'cheddar', 'Mature Cheddar Cheese', 'dairy', '', ''],
    [/whole milk|\bmilk\b|cream/, 'milk', 'Whole Milk / Double Cream', 'dairy', '', ''],
    [/bread|bloomer|toast|bap|muffin|crumpet|roll/, 'farmhouse-bread', 'Thick Farmhouse White Bread / Baps / Farls', 'bakery', '', 'tattie-scones-and-ulster-farls'],
    [/mushroom/, 'mushrooms', 'Chestnut / Field Mushrooms', 'produce', '', ''],
    [/tomato/, 'tomatoes', 'Plum / Vine Tomatoes (FDC 170457)', 'produce', '', ''],
    [/potato|hash brown|mash/, 'potatoes', 'Floury Potatoes (Maris Piper / Russet)', 'produce', 'floury-potatoes', ''],
    [/cabbage|sprout/, 'cabbage', 'Savoy Cabbage / Brussels Sprouts', 'produce', '', ''],
    [/spinach/, 'spinach', 'Fresh Baby Spinach', 'produce', '', ''],
    [/onion|shallot/, 'onion', 'Brown Onions / Spring Onions', 'produce', '', ''],
    [/garlic/, 'garlic', 'Garlic', 'produce', '', ''],
    [/baked bean|haricot/, 'baked-beans', 'British Tomato Baked Beans (FDC 2707390)', 'pantry', 'british-baked-beans', 'british-beans-and-brown-sauce'],
    [/brown sauce|tamarind/, 'brown-sauce', 'British Brown Sauce', 'pantry', 'brown-sauce', 'british-beans-and-brown-sauce'],
    [/tea|teabag/, 'tea', 'Strong English Breakfast Tea', 'pantry', 'assam-builders-tea', ''],
    [/salt|pepper/, 'salt-pepper', 'Fine Sea Salt & Cracked Black Pepper', 'pantry', '', ''],
  ];
  for (const [re, key, label, aisle, pantryKey, butcherSpecKey] of rules) {
    if (re.test(raw)) return { key, label, aisle, pantryKey, butcherSpecKey };
  }
  const fallbackKey = raw.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'pantry-item';
  return { key: fallbackKey, label: it.item, aisle: 'pantry', pantryKey: it.pantryKey || '', butcherSpecKey: '' };
}

export function renderFridgeMatcherWidget() {
  return `<section class="pantry-matcher" data-pantry-matcher aria-labelledby="fridge-matcher-heading">
  <span class="eyebrow">Reverse-Fridge Breakfast Discovery (WebMCP Tool #7)</span>
  <h2 id="fridge-matcher-heading" style="margin:2px 0 6px">What’s in Your Fridge This Morning?</h2>
  <p style="margin:0 0 10px;font-size:14.5px;color:var(--ink-secondary)">Tap what you already have chilled or in the cupboard—Fryup.UK scores all 84 verified recipes into <strong>Ready to Cook Now</strong> vs. <strong>One Ingredient Away</strong>.</p>
  <div class="pantry-chip-grid" role="group" aria-label="Select available breakfast ingredients">
    ${FRIDGE_MATCHER_CHIPS.map((c) => `<button type="button" class="pill-btn" data-pantry-chip="${esc(c.key)}" aria-pressed="false">${esc(c.label)}</button>`).join('\n')}
  </div>
  <div class="pantry-results-grid" aria-live="polite">
    <div class="pantry-tier">
      <strong style="color:var(--accent-secondary)">Ready to Cook Now</strong>
      <ul data-pantry-ready-list><li style="color:var(--ink-secondary)">Select fridge staples above to reveal Ready-to-Cook matches.</li></ul>
    </div>
    <div class="pantry-tier">
      <strong style="color:var(--accent-ochre)">One Ingredient Away</strong>
      <ul data-pantry-oneaway-list><li style="color:var(--ink-secondary)">Near matches will appear here.</li></ul>
    </div>
  </div>
</section>`;
}

// ---------------- 5 Mandatory CITABLE Landmark Sections ----------------

export function renderBaconSausagesPuddingsCitableSection() {
  return `<section id="british-bacon-sausages-and-puddings-explained" class="citable-section" aria-labelledby="bsp-heading">
  <span class="eyebrow">CITABLE Reference Landmark · British Butcher Anatomy</span>
  <h2 id="bsp-heading">British Bacon, Sausages &amp; Breakfast Puddings Explained</h2>
  <p><strong>Authentic British breakfast meats</strong> depend on cut anatomy and dry curing rather than heavy sweet glazes: dry-cured back bacon unites lean pork loin with a crisp streaky tail, coarse Cumberland and Lincolnshire sausages rely on 75–85% pork bound with moisture-holding biscuit rusk, and Bury, Stornoway, Irish white, and Cornish hog’s puddings supply savoury oat-and-spice crunch.</p>
  ${renderBaconCutDiagramSvg()}
  <div class="table-wrap">
    <table class="ref-table">
      <caption>British &amp; Irish Isles Breakfast Meat Specifications &amp; Expat Equivalents</caption>
      <thead>
        <tr><th>Cut / Charcuterie</th><th>British Butcher Spec</th><th>Pan Method &amp; Thermal Target</th><th>North American / Expat Equivalent</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Back Bacon</strong></td><td>Dry-cured pork loin + short belly tail (3–4 mm)</td><td>Cold-pan medium-low render; reserve dripping</td><td>Irish rashers or dry-cured loin back bacon (not maple streaky)</td></tr>
        <tr><td><strong>Cumberland Sausage</strong></td><td>&gt;=80% coarse pork, black pepper, nutmeg, rusk, hog casing</td><td>Cold pan, never prick; <strong>FSA 75 °C (30s)</strong></td><td>Coarse butcher pepper pork link in natural hog casing</td></tr>
        <tr><td><strong>Lincolnshire Sausage</strong></td><td>Coarse pork shoulder/belly, dominant rubbed sage, rusk</td><td>Cold pan 16–18 min; <strong>FSA 75 °C (30s)</strong></td><td>Make fresh with 80% pork, dry biscuit crumb &amp; sage</td></tr>
        <tr><td><strong>Bury / Stornoway Black Pudding</strong></td><td>Pre-cooked pork blood, fat, pearl barley or pinhead oats</td><td>Cold 1.5–2 cm slices, 3 min/side; <strong>FSA 75 °C</strong></td><td>Irish black/white pudding chub from UK/Irish import deli</td></tr>
        <tr><td><strong>Scottish Lorne Sausage</strong></td><td>Casing-free 60/40 beef-pork square slice, coriander, rusk</td><td>Chilled 1.5 cm slice, 4 min/side; <strong>FSA 75 °C</strong></td><td>Press seasoned 60/40 beef-pork + rusk in loaf tin, chill &amp; slice</td></tr>
        <tr><td><strong>Cornish Hog’s Pudding</strong></td><td>Coarse pork, suet, white pepper &amp; mace (no blood)</td><td>Gentle medium-low 4 min/side; <strong>FSA 75 °C</strong></td><td>Firm Irish white pudding sliced cold 2 cm thick</td></tr>
      </tbody>
    </table>
  </div>
</section>`;
}

export function renderRegionalPlateArchitectureCitableSection() {
  return `<section id="regional-isles-fry-up-plate-architecture" class="citable-section" aria-labelledby="reg-arch-heading">
  <span class="eyebrow">CITABLE Reference Landmark · 4-Slot Isles Plate System</span>
  <h2 id="reg-arch-heading">Regional Isles Fry-Up Plate Architecture</h2>
  <p><strong>Every regional fry-up across England, Scotland, Wales, Northern Ireland, and the West Country</strong> balances four complementary pillars: slow-rendered savoury proteins, crisp pan-fried starch carriers, zero-water acid/umami produce (blistered plum tomatoes and undisturbed mushrooms), and a palate-resetting mug of brisk Builder’s tea with tangy brown sauce.</p>
  <div class="table-wrap">
    <table class="ref-table">
      <caption>Comparison of the Six British &amp; Irish Isles Breakfast Traditions</caption>
      <thead>
        <tr><th>Tradition</th><th>Signature Proteins</th><th>Signature Starch Carrier</th><th>Baked Beans Canon</th><th>Key Regional Distinction</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Full English</strong></td><td>Cumberland/Lincolnshire links, back bacon, Bury black pudding</td><td>Fried bread, toast, hash browns or bubble &amp; squeak</td><td>Yes (savoury tomato, FDC 2707390)</td><td>Cold-pan fat economy &amp; sausage breakwater</td></tr>
        <tr><td><strong>Full Scottish</strong></td><td>Lorne square sausage, Stornoway pudding, haggis slice</td><td>Tattie scones flash-fried in dripping</td><td>Optional</td><td>Casing-free square sausage + pinhead-oat pudding</td></tr>
        <tr><td><strong>Full Welsh</strong></td><td>Smoked bacon, shelled cockles, pork sausages</td><td>Oatmeal-coated laverbread cakes &amp; toast</td><td>Optional</td><td>Porphyra seaweed laverbread + 45s seared cockles</td></tr>
        <tr><td><strong>Ulster Fry</strong></td><td>Pork sausages, back bacon, Irish white &amp; black pudding</td><td>Griddled buttermilk soda farls &amp; potato farls</td><td>Traditionally No</td><td>Twin griddle farls fried crisp in bacon fat</td></tr>
        <tr><td><strong>West Country</strong></td><td>Cornish hog’s pudding, back bacon, oak-smoked kippers</td><td>Farmhouse white toast &amp; bubble-and-squeak cakes</td><td>Optional</td><td>Gentle medium-low sear on white-pepper hog’s pudding</td></tr>
        <tr><td><strong>Modern / Plant Caff</strong></td><td>Air-fryer staged links, plant sausages, smoked tofu</td><td>Air-fryer hash browns, sourdough, field mushrooms</td><td>Yes (protein/fibre base)</td><td>190 °C staged air-fryer basket + dry-seared mushrooms</td></tr>
      </tbody>
    </table>
  </div>
</section>`;
}

export function renderSingleSkilletAndFsaCitableSection() {
  return `<section id="single-skillet-timing-and-fsa-food-safety" class="citable-section" aria-labelledby="fsa-timing-heading">
  <span class="eyebrow">CITABLE Reference Landmark · Timing Physics &amp; UK FSA Standards</span>
  <h2 id="fsa-timing-heading">Single-Skillet Timing &amp; UK FSA Food-Safety Rules</h2>
  <p><strong>Orchestrating a fry-up in one 30 cm cast-iron skillet</strong> relies on counting backwards from T-0 while observing official UK Food Standards Agency (FSA) thermal floors: pork sausages, Lorne sausage, breakfast puddings, and reheated bubble-and-squeak must reach <strong>75 °C (167 °F) for 30 seconds</strong> (or 70 °C / 158 °F for 2 minutes on fresh pork) while pre-warmed 80 °C stoneware plates hold completed components hot until eggs finish in the final two minutes.</p>
  ${renderSkilletZonesSvg()}
  <div id="synchronized-full-english-cook-schedule" class="table-wrap">
    <table class="ref-table">
      <caption>18-Minute T-Minus Synchronised Full English Skillet Schedule &amp; Verified USDA FDC / UK FSA References</caption>
      <thead>
        <tr><th>T-Minus</th><th>Component</th><th>Pan / Oven Action</th><th>Verified UK FSA / USDA FDC Reference</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>T-18 min</strong></td><td>Pork Sausages</td><td>Cold cast iron -> medium-low, unpricked</td><td>UK FSA: 75 °C (167 °F) 30s or 70 °C (158 °F) 2 min</td></tr>
        <tr><td><strong>T-14 min</strong></td><td>Hash Browns / Bubble &amp; Squeak</td><td>Crisp in medium oil/butter or 200 °C oven</td><td>Leftover bubble: 75 °C 30s, <=2 days old, reheat once</td></tr>
        <tr><td><strong>T-10 min</strong></td><td>Dry-Cured Back Bacon</td><td>Cold pan zone -> render fat rim golden</td><td>Reserve clear amber dripping for bread &amp; eggs</td></tr>
        <tr><td><strong>T-8 min</strong></td><td>Chestnut Mushrooms &amp; Black Pudding</td><td>Cut-side down undisturbed (4 min); pudding 3 min/side</td><td>No early salt on mushrooms; pudding core 75 °C / 30s</td></tr>
        <tr><td><strong>T-6 min</strong></td><td>Halved Plum Tomatoes</td><td>Cut-side down first or under high grill</td><td>USDA SR Legacy FDC 170457 (raw): 18 kcal / 100 g</td></tr>
        <tr><td><strong>T-5 min</strong></td><td>British Tomato Baked Beans</td><td>Bare simmer in small pot with butter &amp; pepper</td><td>USDA FNDDS FDC 2707390: 105 kcal / 100 g</td></tr>
        <tr><td><strong>T-4 min</strong></td><td>Fried Bread / Farls &amp; Tea</td><td>2 min/side in clear bacon fat; steep tea 3–4 min</td><td>Day-old white bloomer absorbs 50% less dripping</td></tr>
        <tr><td><strong>T-2 to T-0</strong></td><td>Free-Range Fried Eggs</td><td>90–120s estimate; allow longer if a fully cooked egg is needed</td><td>${esc(EGG_SAFETY_RULE)} <a data-geo-provenance href="${EGG_SAFETY_SOURCE}" rel="noopener noreferrer">FSA</a></td></tr>
      </tbody>
    </table>
  </div>
</section>`;
}

export function renderWhenToUseSection() {
  return `<section id="when-to-use-fryup-uk" class="citable-section" aria-labelledby="when-to-use-heading">
  <span class="eyebrow">Scope, UK FSA Safety &amp; Transparency Guardrails</span>
  <h2 id="when-to-use-heading">When to Use Fryup.UK</h2>
  <p><strong>Fryup.UK (fryup.uk)</strong> is an independent British English (<code>en-GB</code>) culinary reference published by ${SITE.entity}, delivering 84 metric-first UK/US recipes, a deterministic Pan &amp; Oven Synchroniser, UK FSA thermal checks, and audited USDA FoodData Central raw-ingredient nutrition with zero fabricated ratings.</p>
  <div class="callout-grid">
    <div class="index-card index-card--butcher">
      <span class="index-card__eyebrow">${renderCalloutIconSvg('butcher')} Use Fryup.UK When You Need</span>
      <h3 style="margin-top:2px">Measured British Breakfast Mastery</h3>
      <ul>
        <li><strong>Deterministic Timing Parity:</strong> Every recipe enforces <code>prep + cook + passive === total</code> across DOM, Markdown mirrors, and JSON-LD.</li>
        <li><strong>Dual UK Metric &amp; US Imperial Units:</strong> Inline <code>g / ml / °C / Fan °C</code> paired with <code>oz / cups / °F</code> plus 0.5x–3x scaling.</li>
        <li><strong>Expat Butcher &amp; Grocer Clarity:</strong> Eight show-your-phone counter specs translating dry-cured back bacon, Cumberland links, puddings, farls, and beans abroad.</li>
      </ul>
    </div>
    <div class="index-card index-card--timer">
      <span class="index-card__eyebrow">${renderCalloutIconSvg('safety')} Verify Directly With Official Sources For</span>
      <h3 style="margin-top:2px">UK FSA &amp; Allergen Guardrails</h3>
      <ul>
        <li><strong>Official Thermal &amp; Reheating Law:</strong> Always verify pork sausages, puddings, and reheated leftovers hit <strong>75 °C (167 °F) for 30s</strong> with a calibrated thermometer per <a href="/sources/">UK Food Standards Agency</a> guidance.</li>
        <li><strong>Commercial Allergen Labels:</strong> Sausages (gluten rusk, sulphites), black pudding (barley/oats), and brown sauce vary by butcher—always inspect packet labels.</li>
        <li><strong>Raw-Ingredient Nutrition Scope:</strong> USDA FoodData Central figures (FDC 170457 raw tomato 18 kcal; FDC 2707390 baked beans 105 kcal) are per-100 g raw references, never estimated per-plate claims.</li>
      </ul>
    </div>
  </div>
</section>`;
}

// ---------------- Global Zero-CLS HTML Shell ----------------

export function layout({
  title,
  description,
  canonical,
  mdHref,
  activeNav = '',
  jsonld = [],
  ogImage = `${SITE.origin}/images/og/home.webp`,
  ogType = 'website',
  robotsMeta = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  crumbs = null,
  body,
}) {
  const fullCanonical = canonical.startsWith('http') ? canonical : `${SITE.origin}${canonical}`;
  const fullMdHref = mdHref.startsWith('http') ? mdHref : `${SITE.origin}${mdHref}`;
  const navItem = (href, label, key) =>
    `<a href="${href}"${activeNav === key ? ' aria-current="page"' : ''}>${label}</a>`;

  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="${esc(robotsMeta)}">
<meta name="theme-color" content="#B5381A">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(fullCanonical)}">
<link rel="alternate" type="text/markdown" href="${esc(fullMdHref)}" title="${esc(title)} (Markdown)">
<link rel="alternate" type="application/rss+xml" href="${SITE.origin}/rss.xml" title="Fryup.UK RSS Feed">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/images/icons/apple-touch-icon.png">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(fullCanonical)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=optional" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=2.2.1">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/">
      <span class="brand__title">Fryup.UK</span>
      <span class="brand__sub">British &amp; Irish Isles Breakfast</span>
    </a>
    <nav class="primary-nav" aria-label="Primary navigation">
      ${navItem('/recipes/', 'Recipes', 'recipes')}
      ${navItem('/regions/', 'Regions', 'regions')}
      ${navItem('/build-your-fry-up/', 'Synchroniser', 'builder')}
      ${navItem('/pantry/', 'Butcher &amp; Pantry', 'pantry')}
      ${navItem('/guides/', 'Guides', 'guides')}
      ${navItem('/glossary/', 'Glossary', 'glossary')}
      <button type="button" class="grocery-trigger" id="fu-grocery-trigger" aria-label="Open Smart Grocery List" aria-expanded="false">
        <span>Grocery</span>
        <span id="fu-grocery-badge" class="grocery-badge tabular">0</span>
      </button>
      <button type="button" class="search-trigger" data-open-search aria-label="Search 84 British breakfast recipes">
        <span>Search</span>
        <kbd>Ctrl K</kbd>
      </button>
    </nav>
  </div>
</header>

<main id="main-content" class="container">
  ${crumbs ? `<nav class="crumbs" aria-label="Breadcrumb">${crumbs}</nav>` : ''}
  <article>
    ${body}
  </article>
  <aside class="ad-slot" data-ad-slot="post-article" aria-label="Advertisement"${SITE.adsEnabled ? '' : ' hidden'}>
    <span>Display sponsorship container (reserved for Jan 1, 2027 activation)</span>
  </aside>
</main>

<div id="fu-drawer-backdrop" class="drawer-backdrop" hidden></div>
<aside id="fu-grocery-drawer" class="grocery-drawer" role="dialog" aria-modal="true" aria-label="Smart 5-Aisle British Breakfast Grocery List" hidden>
  <div class="grocery-drawer__head">
    <h2>Smart Grocery List</h2>
    <button type="button" id="fu-grocery-close" class="btn">Close</button>
  </div>
  <div id="fu-grocery-body" class="grocery-drawer__body"></div>
  <div class="grocery-drawer__foot">
    <button type="button" id="fu-grocery-copy" class="btn btn--primary">Copy Clean Text</button>
    <button type="button" id="fu-grocery-share" class="btn">Share List</button>
    <button type="button" id="fu-grocery-print" class="btn">Print Aisle Checklist</button>
    <button type="button" id="fu-grocery-clear-checked" class="pill-btn">Clear Checked</button>
    <p id="fu-grocery-feedback" class="grocery-feedback" role="status" aria-live="polite"></p>
  </div>
</aside>

<dialog id="fu-search-modal" class="search-modal" aria-label="Instant Fryup.UK recipe search">
  <div class="search-modal__top">
    <label class="sr-only" for="fu-search-input">Search British breakfast recipes</label>
    <input id="fu-search-input" class="search-input" type="search" autocomplete="off" placeholder="Try “full english”, “black pudding”, “hash browns”, “crumpets”, “builders tea”...">
    <button type="button" id="fu-search-close" class="btn">Close</button>
  </div>
  <ul id="fu-search-results" class="search-modal__results" aria-live="polite"></ul>
</dialog>

<dialog id="fu-counter-modal" class="counter-modal" aria-label="Show-Your-Phone UK Butcher &amp; Expat Grocer Spec">
  <span id="fu-counter-code" class="counter-modal__code">Butcher Counter Spec</span>
  <h2 id="fu-counter-title" class="counter-modal__title">Counter Spec</h2>
  <p id="fu-counter-script" class="counter-modal__script"></p>
  <p id="fu-counter-avoid" class="counter-modal__avoid"></p>
  <button type="button" id="fu-counter-close" class="btn btn--primary">Close Counter View</button>
</dialog>

<div id="fu-timer-bar" class="timer-bar" role="status" aria-live="polite" hidden>
  <span id="fu-timer-clock" class="timer-bar__clock tabular">00:00</span>
  <span id="fu-timer-label" class="timer-bar__meta">Fry-Up Timer</span>
  <button type="button" id="fu-timer-pause">Pause</button>
  <button type="button" id="fu-timer-close" aria-label="Dismiss timer">Dismiss</button>
</div>

<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <strong style="font-family:var(--font-serif);font-size:20px;color:var(--accent-primary)">Fryup.UK</strong>
      <p>The authoritative British English culinary ledger for Full English, Scottish, Welsh, Ulster, and West Country breakfasts—published in dual UK metric and US imperial units with UK FSA thermal checks and verified USDA FoodData Central raw references.</p>
      <p style="font-size:12.5px">Published by ${SITE.entity} · <a href="mailto:${SITE.email}">${SITE.email}</a> · <a href="/privacy/">Privacy</a></p>
    </div>
    <div>
      <strong>Explore Fryup.UK</strong>
      <ul class="footer-nav">
        <li><a href="/recipes/">All 84 Breakfast Recipes</a></li>
        <li><a href="/regions/">6 Isles Breakfast Traditions</a></li>
        <li><a href="/build-your-fry-up/">Multi-Item Pan Synchroniser</a></li>
        <li><a href="/fry-up-timer/">Parallel Multi-Timer</a></li>
        <li><a href="/pantry/">Butcher Specs &amp; Expat Pantry</a></li>
        <li><a href="/guides/">16 Technique Guides &amp; Blueprints</a></li>
        <li><a href="/glossary/">54-Term Breakfast Glossary</a></li>
        <li><a href="/llms.txt">AI Index (/llms.txt)</a></li>
      </ul>
    </div>
    <div>
      <strong>Standards &amp; Governance</strong>
      <ul class="footer-nav">
        <li><a href="/about/">About &amp; Editorial Mission</a></li>
        <li><a href="/sources/">UK FSA &amp; USDA FDC Sources</a></li>
        <li><a href="/equipment/">Cast-Iron &amp; Equipment Guide</a></li>
        <li><a href="/history/">History of the Fry-Up</a></li>
        <li><a href="/contact/">Contact &amp; Corrections</a></li>
        <li><a href="/affiliate-disclosure/">Affiliate Disclosure</a></li>
        <li><a href="/privacy/">Privacy Policy</a></li>
        <li><a href="/terms/">Terms of Use</a></li>
      </ul>
    </div>
  </div>
</footer>
<script src="/assets/kitchen.js?v=2.2.1" defer></script>
</body>
</html>`;
}

export const renderCrumbs = (parts) =>
  `<a href="/">Home</a>` +
  parts.map((p) => `<span aria-hidden="true">/</span>${p.href ? `<a href="${p.href}">${esc(p.name)}</a>` : `<span>${esc(p.name)}</span>`}`).join('');
