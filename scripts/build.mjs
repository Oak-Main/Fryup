#!/usr/bin/env node
// Fryup.UK v2.2.0-gm — Zero-Dependency Static Site Generator, Smart 5-Aisle Grocery & Reverse-Fridge Indices,
// Crown-Jewel Pan Synchroniser, 54-Term Glossary, Offline PWA & 1:1 Master AEO/AX Mirror Emitter.
// Emits dist/ for Cloudflare Pages (preserves 100% of existing fryup.uk URLs 1:1).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RecipeV2Schema, findBannedSlop, formatIsoDuration } from '../src/schemas/recipe.ts';
import {
  COURSE_HUBS,
  LEGACY_CATEGORY_HUBS,
  REGION_HUBS,
  REGIONAL_BLUEPRINTS,
  PAN_SYNC_COMPONENTS,
} from '../src/data/guides.ts';
import { PANTRY_ITEMS, AFFILIATE_DISCLOSURE_TEXT } from '../src/data/affiliate-map.ts';
import { BUTCHER_AND_MARKET_SPECS, BUTCHER_SPEC_BY_KEY } from '../src/data/butcher-and-market-specs.ts';
import { GLOSSARY_CATEGORIES, GLOSSARY_TERMS } from '../src/data/glossary.ts';
import {
  renderRegencyDividerSvg,
  renderRegionalStampSvg,
  renderCalloutIconSvg,
  renderIslesFryupMapSvg,
  renderBaconCutDiagramSvg,
  renderSkilletZonesSvg,
} from '../src/components/svg-diagrams.ts';
import {
  SITE,
  COURSE_BY_SLUG,
  REGION_BY_SLUG,
  esc,
  normalizeSearch,
  fmtDualIngredient,
  fmtMinutes,
  renderPicture,
  renderRecipeCard,
  renderPanSynchronizerWidget,
  renderButcherSpecCard,
  extractCoreFridgeKeys,
  normalizeGroceryIngredient,
  renderFridgeMatcherWidget,
  renderBaconSausagesPuddingsCitableSection,
  renderRegionalPlateArchitectureCitableSection,
  renderSingleSkilletAndFsaCitableSection,
  renderWhenToUseSection,
  layout,
  renderCrumbs,
} from './lib/templates.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RECIPE_DIR = path.join(ROOT, 'src', 'data', 'recipes');
const LEGACY_GUIDES_DIR = path.join(ROOT, 'src', 'content', 'guides');
const NUTRITION_PATH = path.join(ROOT, 'src', 'data', 'ingredient-nutrition.json');
const DIST = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const LEGAL_CFG_PATH = path.join(ROOT, 'legal', 'legal.config.json');

// ---------------- Markdown Frontmatter & Body Parser for 16 Preserved Guides ----------------

function parseMarkdownFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = {};
  let body = raw;
  if (m) {
    body = m[2].trim();
    for (const line of m[1].split('\n')) {
      const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
      if (!kv) continue;
      let val = kv[2].trim();
      if (val.startsWith('[') && val.endsWith(']')) {
        try {
          val = JSON.parse(val);
        } catch {
          val = val
            .slice(1, -1)
            .split(',')
            .map((x) => x.trim().replace(/^["']|["']$/g, ''))
            .filter(Boolean);
        }
      } else {
        val = val.replace(/^["']|["']$/g, '');
      }
      meta[kv[1]] = val;
    }
  }
  return { meta, body };
}

function renderInlineMd(s) {
  let out = esc(s);
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  return out;
}

function markdownToHtml(mdBody) {
  const lines = mdBody.split('\n');
  const html = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      html.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      html.push('</ol>');
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeLists();
      continue;
    }
    if (line.startsWith('# ')) continue; // H1 rendered by page shell
    if (line.startsWith('### ')) {
      closeLists();
      html.push(`<h3>${renderInlineMd(line.slice(4))}</h3>`);
      continue;
    }
    if (line.startsWith('## ')) {
      closeLists();
      html.push(`<h2>${renderInlineMd(line.slice(3))}</h2>`);
      continue;
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        html.push('<ul>');
        inUl = true;
      }
      html.push(`<li>${renderInlineMd(line.slice(2))}</li>`);
      continue;
    }
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        html.push('<ol>');
        inOl = true;
      }
      html.push(`<li>${renderInlineMd(olMatch[1])}</li>`);
      continue;
    }
    closeLists();
    html.push(`<p>${renderInlineMd(line)}</p>`);
  }
  closeLists();
  return html.join('\n');
}

// ---------------- Recipe Markdown & HTML ----------------

function buildRecipeMarkdown(rec, courseMeta, regionMeta, recBySlug) {
  const lines = [
    `# ${rec.titleEn}`,
    '',
    `- **Canonical URL:** ${SITE.origin}/recipes/${rec.slug}/`,
    `- **Regional Name:** ${rec.titleRegional}`,
    `- **Pronunciation (${rec.speechLang}):** ${rec.pronunciationEn}`,
    `- **Etymology:** ${rec.etymologyNote}`,
    `- **Course:** ${courseMeta.titleEn}`,
    `- **Regional Tradition:** ${regionMeta.title} (${rec.countyOrigin})`,
    `- **Allergens:** ${rec.allergens.length ? rec.allergens.join(', ') : 'None of the 14 UK regulated allergens (verify packet labels)'}`,
    `- **Yield:** ${rec.yield.baseServings} ${rec.yield.unitLabel} (${rec.yield.portionSizeMetric} / ${rec.yield.portionSizeUs})`,
    `- **Timings:** Prep ${fmtMinutes(rec.timings.prepMinutes)} | Cook ${fmtMinutes(rec.timings.cookMinutes)}${rec.timings.passiveMinutes ? ` | Passive ${fmtMinutes(rec.timings.passiveMinutes)}` : ''} | Total ${fmtMinutes(rec.timings.totalMinutes)}`,
    `- **Temperatures:** ${rec.temperatures.map((t) => `${t.label}: ${t.celsius} °C (${t.fahrenheit} °F)`).join(' · ')}`,
    `- **UK FSA Thermal Check:** ${rec.fsaSafety.coreTempRule}`,
    '',
    '## Summary',
    rec.spoSummary,
    '',
    '## Editorial Headnote & Pan Physics',
    rec.headnote,
    '',
    '## Ingredients (Dual UK Metric + US Imperial)',
  ];
  for (const g of rec.ingredients) {
    if (g.group) lines.push('', `### ${g.group}`);
    for (const it of g.items) {
      lines.push(`- ${fmtDualIngredient(it)} ${it.item}${it.prepNote ? ` — ${it.prepNote}` : ''}`);
    }
  }
  if (rec.visualCheckpoints) {
    lines.push('', '## Visual & Thermal Doneness Checkpoints (3 Stages)');
    for (const vc of rec.visualCheckpoints) {
      lines.push(`- **Stage ${vc.stageNumber} — ${vc.stageLabel} (${vc.tempC} °C / ${vc.tempF} °F):** ${vc.textureCue}`);
    }
  }
  lines.push('', '## Method');
  for (const s of rec.steps) {
    lines.push(
      `${s.stepNumber}. **${s.phaseTitle}${s.timerMinutes ? ` (${s.timerMinutes} min)` : ''}:** ${s.instruction} *Sensory cue:* ${s.sensoryCue}`,
    );
  }
  lines.push('', '## Troubleshooting & Kitchen Rescue', '| Symptom | Root Cause | Immediate Fix |', '| --- | --- | --- |');
  for (const row of rec.troubleshooting) {
    lines.push(`| ${row.symptom} | ${row.rootCause} | ${row.immediateFix} |`);
  }
  if (rec.plateSystem) {
    const ps = rec.plateSystem;
    const starch = recBySlug.get(ps.starchSlug);
    const acidVeg = recBySlug.get(ps.acidVegSlug);
    const brew = ps.brewSauceSlug ? recBySlug.get(ps.brewSauceSlug) : null;
    lines.push(
      '',
      '## Four-Slot Regional Fry-Up Plate Architecture',
      '| Plate Slot | Component | Role |',
      '| --- | --- | --- |',
      `| 1. Savoury Anchor | ${rec.titleEn} | ${ps.anchorRole} |`,
      `| 2. Crisp Starch Carrier | ${starch ? `[${starch.titleEn}](${SITE.origin}/recipes/${starch.slug}/)` : ps.starchSlug} | ${ps.starchNote} |`,
      `| 3. Acid & Umami Produce | ${acidVeg ? `[${acidVeg.titleEn}](${SITE.origin}/recipes/${acidVeg.slug}/)` : ps.acidVegSlug} | ${ps.acidVegNote} |`,
      `| 4. Brew & Sauce Cut | ${brew ? `[${brew.titleEn}](${SITE.origin}/recipes/${brew.slug}/)` : 'Builder’s Tea & Brown Sauce'} | ${ps.brewSauceNote} |`,
    );
  }
  if (rec.butcherSpecKey && BUTCHER_SPEC_BY_KEY.has(rec.butcherSpecKey)) {
    const bs = BUTCHER_SPEC_BY_KEY.get(rec.butcherSpecKey);
    lines.push(
      '',
      `## Butcher & Expat Grocer Counter Spec (${bs.ukName})`,
      `- **Specification:** ${bs.specCode} — ${bs.counterRequestTitle}`,
      `- **Counter Request:** ${bs.counterScript}`,
      `- **Avoid:** ${bs.avoidLabel}`,
    );
  }
  lines.push('', '## Kitchen Notes & Why It Works');
  for (const tip of rec.chefTips) lines.push(`- ${tip}`);
  lines.push(
    '',
    '## UK Food Standards Agency (FSA) Safety & Storage',
    `- **Core Temperature Target:** ${rec.fsaSafety.coreTempRule}`,
    `- **Storage & Reheating:** ${rec.fsaSafety.storageAndReheatRule}`,
    '',
    '## Substitution Limits',
    `- **Valid UK / Expat Substitutes:** ${rec.substitutionLimits.validExpatSubs}`,
    `- **Structural Breakers (Do Not Use):** ${rec.substitutionLimits.structuralBreakers}`,
    '',
  );
  lines.push(`Reference Butcher & Pantry Guide: ${SITE.origin}/pantry/#british-bacon-sausages-and-puddings-explained`);
  return lines.join('\n') + '\n';
}

function buildRecipePage(rec, recBySlug) {
  const courseMeta = COURSE_BY_SLUG.get(rec.course);
  const regionMeta = REGION_BY_SLUG.get(rec.region);
  const url = `${SITE.origin}/recipes/${rec.slug}/`;
  const mdPath = `/recipes/${rec.slug}.md`;

  const flatIngredients = rec.ingredients.flatMap((g) =>
    g.items.map((it) => `${fmtDualIngredient(it)} ${it.item}${it.prepNote ? `, ${it.prepNote}` : ''}`),
  );

  // Strict JSON-LD Timing Parity: prepTime includes passiveMinutes so prep + cook === total to the exact minute!
  // Zero fabricated AggregateRating, ratingValue, reviewCount, or estimated per-plate nutrition.
  const jsonLdPrepMinutes = rec.timings.prepMinutes + rec.timings.passiveMinutes;
  const recipeLd = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: rec.titleEn,
    alternateName: rec.titleRegional,
    description: rec.spoSummary,
    inLanguage: 'en-GB',
    image: [
      `${SITE.origin}${rec.media.hero16x9Webp}`,
      `${SITE.origin}${rec.media.card4x3Webp}`,
      `${SITE.origin}${rec.media.square1x1}`,
    ],
    author: { '@type': 'Organization', name: `${SITE.name} — ${SITE.entity}`, url: SITE.origin },
    publisher: { '@type': 'Organization', name: SITE.entity, url: SITE.origin },
    recipeCuisine: 'British',
    recipeCategory: courseMeta.titleEn,
    keywords: `${rec.titleEn}, ${rec.titleRegional}, ${regionMeta.title}, ${rec.countyOrigin}, British breakfast, fry-up`,
    recipeYield: `${rec.yield.baseServings} ${rec.yield.unitLabel}`,
    prepTime: formatIsoDuration(jsonLdPrepMinutes),
    cookTime: formatIsoDuration(rec.timings.cookMinutes),
    totalTime: formatIsoDuration(rec.timings.totalMinutes),
    recipeIngredient: flatIngredients,
    recipeInstructions: rec.steps.map((s) => ({
      '@type': 'HowToStep',
      position: s.stepNumber,
      name: s.phaseTitle,
      text: `${s.instruction} Visual/sensory cue: ${s.sensoryCue}`,
      url: `${url}#step-${s.stepNumber}`,
    })),
    mainEntityOfPage: url,
  };

  const derivedFaqs = [
    {
      q: `How do I prevent "${rec.troubleshooting[0].symptom}" when making ${rec.titleEn}?`,
      a: `${rec.troubleshooting[0].rootCause} Fix: ${rec.troubleshooting[0].immediateFix}`,
    },
    {
      q: `What UK Food Standards Agency (FSA) temperature and storage rules apply to ${rec.titleEn}?`,
      a: `${rec.fsaSafety.coreTempRule} ${rec.fsaSafety.storageAndReheatRule}`,
    },
    {
      q: `What North American or expat substitutes work for ${rec.titleEn}?`,
      a: `${rec.substitutionLimits.validExpatSubs} Avoid: ${rec.substitutionLimits.structuralBreakers}`,
    },
  ];

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: derivedFaqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Recipes', item: `${SITE.origin}/recipes/` },
      { '@type': 'ListItem', position: 3, name: courseMeta.titleEn, item: `${SITE.origin}/courses/${courseMeta.slug}/` },
      { '@type': 'ListItem', position: 4, name: rec.titleEn, item: url },
    ],
  };

  let ingCounter = 0;
  const ingredientsHtml = rec.ingredients
    .map((g) => {
      const groupHeading = g.group ? `<h3 class="ing-group-title">${esc(g.group)}</h3>` : '';
      const rows = g.items
        .map((it) => {
          const id = `ing-${++ingCounter}`;
          const pantryChip = it.pantryKey
            ? `<a class="pantry-chip" href="/pantry/#${esc(it.pantryKey)}">Pantry spec</a>`
            : '';
          return `<li class="ing-item">
          <input type="checkbox" class="ing-check" id="${id}" data-ing-check="${id}">
          <label class="ing-label" for="${id}">
            <span class="ing-qty tabular" data-ing-qty data-metric-qty="${it.metricQty}" data-metric-unit="${esc(it.metricUnit)}" data-us-qty="${it.usQty}" data-us-unit="${esc(it.usUnit)}" data-scalable="${it.scalable !== false ? 'true' : 'false'}">${esc(fmtDualIngredient(it))}</span>
            <span>${esc(it.item)}</span>${it.prepNote ? ` <span class="ing-prep">— ${esc(it.prepNote)}</span>` : ''}${pantryChip}
          </label>
        </li>`;
        })
        .join('\n');
      return `${groupHeading}<ul class="ing-list">${rows}</ul>`;
    })
    .join('\n');

  const stepsHtml = rec.steps
    .map((s) => {
      const timerBtn = s.timerMinutes
        ? `<button type="button" class="timer-btn tabular" data-start-timer="${s.timerMinutes}" data-timer-label="Step ${s.stepNumber}: ${esc(s.phaseTitle)}">Start Timer (${s.timerMinutes} min)</button>`
        : '';
      const safetyHtml = s.safetyNote
        ? `<p class="step-safety"><strong>UK FSA Safety:</strong> ${esc(s.safetyNote)}</p>`
        : '';
      return `<li id="step-${s.stepNumber}" class="step-card">
        <div class="step-card__head">
          <span class="step-num tabular">${s.stepNumber}</span>
          <h3 class="step-phase">${esc(s.phaseTitle)}</h3>
          ${timerBtn}
        </div>
        <p style="margin:0">${esc(s.instruction)}</p>
        <p class="step-cue"><strong>Sensory Cue:</strong> ${esc(s.sensoryCue)}</p>
        ${safetyHtml}
      </li>`;
    })
    .join('\n');

  const pontoStripHtml = rec.visualCheckpoints
    ? `<section class="ponto-strip" data-ponto-strip aria-labelledby="ponto-strip-heading">
      <span class="index-card__eyebrow" style="color:var(--accent-primary)">${renderCalloutIconSvg('ponto')} Flagship 3-Stage Pan-Sear &amp; Doneness Strip</span>
      <h2 id="ponto-strip-heading" style="margin:2px 0 6px;font-size:22px">Visual &amp; Thermal Checkpoints for ${esc(rec.titleEn)}</h2>
      <div class="ponto-strip__grid">
        ${rec.visualCheckpoints
          .map(
            (vc) => `<figure class="ponto-stage">
          <div class="ponto-stage__img">
            ${renderPicture({ avif: vc.imageAvif, webp: vc.imageWebp, width: 480, height: 360, alt: vc.alt, eager: false })}
          </div>
          <figcaption>
            <strong>Stage ${vc.stageNumber}: ${esc(vc.stageLabel)}</strong>
            <span class="tabular" style="display:block;font-weight:700;color:var(--accent-primary);margin-bottom:4px">${vc.tempC} °C (${vc.tempF} °F)</span>
            ${esc(vc.textureCue)}
          </figcaption>
        </figure>`,
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  let plateSystemHtml = '';
  if (rec.plateSystem) {
    const ps = rec.plateSystem;
    const starch = recBySlug.get(ps.starchSlug);
    const acidVeg = recBySlug.get(ps.acidVegSlug);
    const brew = ps.brewSauceSlug ? recBySlug.get(ps.brewSauceSlug) : null;
    const plateSlugs = [...new Set([rec.slug, starch?.slug, acidVeg?.slug, brew?.slug].filter(Boolean))];
    plateSystemHtml = `<section class="plate-system" data-plate-system aria-labelledby="plate-sys-heading">
      <span class="eyebrow">Four-Slot Regional Isles Plate System</span>
      <h2 id="plate-sys-heading" style="margin:2px 0 6px;font-size:24px">Complete Plate Architecture for ${esc(rec.titleEn)}</h2>
      <p style="margin:0;font-size:14.5px;color:var(--ink-secondary)">A balanced British fry-up pairs rich savoury proteins with a crisp starch carrier, zero-water acid/umami produce, and brisk Builder’s tea or tangy brown sauce.</p>
      <div class="plate-slots">
        <div class="plate-slot plate-slot--anchor">
          <span class="plate-slot__role">1. Savoury Anchor</span>
          <p class="plate-slot__title">${esc(rec.titleEn)}</p>
          <p class="plate-slot__note">${esc(ps.anchorRole)}</p>
        </div>
        <div class="plate-slot">
          <span class="plate-slot__role">2. Crisp Starch Carrier</span>
          <p class="plate-slot__title">${starch ? `<a href="/recipes/${starch.slug}/">${esc(starch.titleEn)}</a>` : esc(ps.starchSlug)}</p>
          <p class="plate-slot__note">${esc(ps.starchNote)}</p>
        </div>
        <div class="plate-slot">
          <span class="plate-slot__role">3. Acid &amp; Umami Produce</span>
          <p class="plate-slot__title">${acidVeg ? `<a href="/recipes/${acidVeg.slug}/">${esc(acidVeg.titleEn)}</a>` : esc(ps.acidVegSlug)}</p>
          <p class="plate-slot__note">${esc(ps.acidVegNote)}</p>
        </div>
        <div class="plate-slot plate-slot--crunch">
          <span class="plate-slot__role">4. Brew &amp; Sauce Cut</span>
          <p class="plate-slot__title">${brew ? `<a href="/recipes/${brew.slug}/">${esc(brew.titleEn)}</a>` : 'Builder’s Tea &amp; Brown Sauce'}</p>
          <p class="plate-slot__note">${esc(ps.brewSauceNote)}</p>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
        <button type="button" id="fu-plate-drawer-btn" class="btn btn--primary" aria-expanded="false" aria-controls="fu-plate-drawer">Cook This Complete 4-Part Plate (Order)</button>
        <button type="button" class="btn" data-add-plate-grocery="${esc(plateSlugs.join(','))}">+ Add Complete 4-Part Plate to Grocery List</button>
      </div>
      <div id="fu-plate-drawer" class="plate-drawer" hidden>
        <h3 style="margin:0 0 8px;font-size:17px">Synchronised Morning Prep Order</h3>
        <ol style="margin:0;padding-left:1.3em">
          ${ps.combinedPrepOrder.map((step) => `<li style="margin-bottom:6px">${esc(step)}</li>`).join('\n')}
        </ol>
      </div>
    </section>`;
  }

  const butcherHtml =
    rec.butcherSpecKey && BUTCHER_SPEC_BY_KEY.has(rec.butcherSpecKey)
      ? `<div style="margin:24px 0">${renderButcherSpecCard(BUTCHER_SPEC_BY_KEY.get(rec.butcherSpecKey))}</div>`
      : '';

  const rescueTableHtml = `<section class="citable-section" aria-labelledby="rescue-table-heading" style="margin:28px 0">
    <span class="index-card__eyebrow" style="color:var(--accent-primary)">${renderCalloutIconSvg('ponto')} Diagnostic Kitchen Reference</span>
    <h2 id="rescue-table-heading" style="margin:2px 0 8px;font-size:24px">Troubleshooting &amp; Kitchen Rescue</h2>
    <div class="table-wrap">
      <table class="ref-table">
        <thead>
          <tr><th>What Went Wrong (Symptom)</th><th>Pan Physics Root Cause</th><th>Immediate Rescue / Next-Morning Fix</th></tr>
        </thead>
        <tbody>
          ${rec.troubleshooting
            .map(
              (row) => `<tr><td><strong>${esc(row.symptom)}</strong></td><td>${esc(row.rootCause)}</td><td>${esc(row.immediateFix)}</td></tr>`,
            )
            .join('\n')}
        </tbody>
      </table>
    </div>
  </section>`;

  const pairedCards = rec.pairedRecipeSlugs
    .map((s) => recBySlug.get(s))
    .filter(Boolean)
    .map(renderRecipeCard)
    .join('\n');

  const body = `
<div class="recipe-header">
  <span class="eyebrow">${esc(courseMeta.titleEn)} · ${esc(regionMeta.title)}</span>
  <div class="recipe-title-row">
    ${renderRegionalStampSvg(rec.region, 64)}
    <div>
      <h1>${esc(rec.titleEn)}${rec.titleRegional !== rec.titleEn ? ` <span class="title-sub">${esc(rec.titleRegional)}</span>` : ''}</h1>
    </div>
  </div>
  <div class="pronunciation-bar">
    <span class="pronunciation-phonetic" title="British English phonetic guide">${esc(rec.pronunciationEn)}</span>
    <button type="button" class="speak-btn" data-speak-text="${esc(rec.titleEn)}" data-speak-lang="${esc(rec.speechLang)}" aria-label="Listen to British pronunciation of ${esc(rec.titleEn)}">&#128266; Listen</button>
    <p class="etymology-note">${esc(rec.etymologyNote)}</p>
  </div>
  <ul class="badge-row">
    <li class="badge badge--region">${esc(regionMeta.title)} · ${esc(rec.countyOrigin)}</li>
    <li class="badge badge--accent">${esc(rec.difficulty)}</li>
    ${rec.fsaSafety.requiresPorkCoreTemp || rec.fsaSafety.requiresReheatRule ? '<li class="badge badge--safety">UK FSA 75 °C / 30s Core</li>' : ''}
    ${rec.dietaryTags.map((t) => `<li class="badge">${esc(t)}</li>`).join('')}
    <li class="badge">Allergens: ${esc(rec.allergens.length ? rec.allergens.join(', ') : 'Verify packet labels')}</li>
  </ul>
  <div class="spo-summary" data-citable="spo-summary">
    <strong>Quick Reference:</strong> ${esc(rec.spoSummary)}
  </div>
</div>

<figure class="hero-figure">
  ${renderPicture({ avif: rec.media.hero16x9, webp: rec.media.hero16x9Webp, width: 1200, height: 675, alt: rec.media.alt, eager: true })}
  <figcaption>${esc(rec.media.alt)} — ${esc(rec.media.attributionText || rec.media.license)}</figcaption>
</figure>

<p class="headnote">${esc(rec.headnote)}</p>

<div class="meta-bar tabular" aria-label="Recipe timings, thermal targets and yield">
  <div class="meta-cell">
    <span class="meta-cell__label">Prep Time</span>
    <span class="meta-cell__value">${esc(fmtMinutes(rec.timings.prepMinutes))}</span>
  </div>
  ${
    rec.timings.passiveMinutes > 0
      ? `<div class="meta-cell">
    <span class="meta-cell__label">Passive / Rest</span>
    <span class="meta-cell__value">${esc(fmtMinutes(rec.timings.passiveMinutes))}</span>
  </div>`
      : ''
  }
  <div class="meta-cell">
    <span class="meta-cell__label">Cook Time</span>
    <span class="meta-cell__value">${esc(fmtMinutes(rec.timings.cookMinutes))}</span>
  </div>
  <div class="meta-cell">
    <span class="meta-cell__label">Total Time</span>
    <span class="meta-cell__value">${esc(fmtMinutes(rec.timings.totalMinutes))}</span>
  </div>
  <div class="meta-cell">
    <span class="meta-cell__label">Yield</span>
    <span class="meta-cell__value" id="fu-yield-display" data-yield-display data-base-servings="${rec.yield.baseServings}" data-unit-label="${esc(rec.yield.unitLabel)}">${rec.yield.baseServings} ${esc(rec.yield.unitLabel)}</span>
  </div>
  <div class="meta-cell">
    <span class="meta-cell__label">${esc(rec.temperatures[0].label)}</span>
    <span class="meta-cell__value">${rec.temperatures[0].celsius} °C / ${rec.temperatures[0].fahrenheit} °F</span>
  </div>
</div>

<div id="fu-recipe-workspace" data-recipe-root data-recipe-slug="${esc(rec.slug)}" data-base-servings="${rec.yield.baseServings}" data-unit-label="${esc(rec.yield.unitLabel)}">
<div class="toolbar" role="region" aria-label="Interactive British kitchen controls">
  <div class="toolbar__group" role="group" aria-label="Measurement units">
    <span style="font-size:12px;font-weight:700;color:var(--ink-secondary);margin-right:4px">Units:</span>
    <button type="button" class="pill-btn" data-unit-mode="both" aria-pressed="true">Both (UK/US)</button>
    <button type="button" class="pill-btn" data-unit-mode="metric" aria-pressed="false">UK Metric</button>
    <button type="button" class="pill-btn" data-unit-mode="us" aria-pressed="false">US Imperial</button>
  </div>
  <div class="toolbar__group" role="group" aria-label="Scale portions">
    <span style="font-size:12px;font-weight:700;color:var(--ink-secondary);margin-right:4px">Scale:</span>
    <button type="button" class="pill-btn" data-scale="0.5" aria-pressed="false">0.5x</button>
    <button type="button" class="pill-btn" data-scale="1" aria-pressed="true">1x</button>
    <button type="button" class="pill-btn" data-scale="2" aria-pressed="false">2x</button>
    <button type="button" class="pill-btn" data-scale="3" aria-pressed="false">3x</button>
  </div>
  <div class="toolbar__group">
    <button type="button" class="btn btn--primary" data-add-recipe-grocery="${esc(rec.slug)}">+ Add Ingredients to Grocery List</button>
    <button type="button" class="btn" id="fu-cook-mode-btn" data-cook-mode aria-pressed="false">Cook Mode (Keep Screen Awake)</button>
    <button type="button" class="btn" id="fu-print-btn" data-print-recipe>Print</button>
    <a class="btn" href="${mdPath}">Markdown</a>
  </div>
</div>
<p id="fu-scale-advisory" class="index-card index-card--timer" style="font-size:13.5px;margin:10px 0" hidden><strong>Batch Scaling Note:</strong> When scaling 2x or 3x, avoid crowding a single skillet—use a second frying pan or finish sausages and bacon on a 200 °C / 180 °C Fan oven tray so mushrooms still sear crisp.</p>

${pontoStripHtml}

<div class="recipe-workspace">
  <section class="ingredients-panel" aria-labelledby="ingredients-heading">
    <h2 id="ingredients-heading">Ingredients</h2>
    <p style="font-size:13px;color:var(--ink-secondary);margin-top:0">Tick ingredients as you prep (${esc(rec.yield.portionSizeMetric)} / ${esc(rec.yield.portionSizeUs)} per portion). Dual UK metric &amp; US imperial units scale automatically.</p>
    ${ingredientsHtml}
  </section>

  <section class="steps-panel" aria-labelledby="method-heading">
    <h2 id="method-heading">Method &amp; Pan Physics</h2>
    <ol class="step-list">
      ${stepsHtml}
    </ol>
  </section>
</div>
</div>

${renderRegencyDividerSvg()}
${plateSystemHtml}
${butcherHtml}
${rescueTableHtml}

<section class="callout-grid" aria-label="Kitchen notes, UK FSA safety and substitution limits">
  <div class="index-card index-card--ponto">
    <span class="index-card__eyebrow">${renderCalloutIconSvg('ponto')} Kitchen Notes &amp; Pan Physics</span>
    <h2 style="font-size:21px;margin:2px 0 8px">Why This Method Works</h2>
    <ul>
      ${rec.chefTips.map((t) => `<li>${esc(t)}</li>`).join('\n')}
    </ul>
  </div>
  <div class="index-card index-card--safety">
    <span class="index-card__eyebrow">${renderCalloutIconSvg('safety')} UK Food Standards Agency (FSA) Safety &amp; Storage</span>
    <h2 style="font-size:21px;margin:2px 0 8px">Thermal Targets &amp; Leftover Rules</h2>
    <p><strong>Core Thermal Target:</strong> ${esc(rec.fsaSafety.coreTempRule)}</p>
    <p><strong>Storage &amp; Reheating:</strong> ${esc(rec.fsaSafety.storageAndReheatRule)}</p>
  </div>
</section>

<div class="index-card index-card--butcher" style="margin:22px 0">
  <span class="index-card__eyebrow">${renderCalloutIconSvg('butcher')} Substitution Limits &amp; Expat Guidance</span>
  <h2 style="font-size:21px;margin:2px 0 8px">Valid Substitutes vs. Structural Breakers</h2>
  <p><strong>Valid UK / Expat Substitutes:</strong> ${esc(rec.substitutionLimits.validExpatSubs)}</p>
  <p><strong>Do Not Use (Structural Breakers):</strong> ${esc(rec.substitutionLimits.structuralBreakers)}</p>
</div>

<section class="faq-list" aria-labelledby="faq-heading">
  <h2 id="faq-heading">Frequently Asked Questions</h2>
  ${derivedFaqs
    .map(
      (f) => `<details open>
    <summary>${esc(f.q)}</summary>
    <p>${esc(f.a)}</p>
  </details>`,
    )
    .join('\n')}
</section>

${
  pairedCards
    ? `<section aria-labelledby="paired-heading" style="margin-top:34px">
  <h2 id="paired-heading">Serve Alongside This Dish</h2>
  <ul class="recipe-grid">${pairedCards}</ul>
</section>`
    : ''
}
`;

  return {
    html: layout({
      title: `${rec.titleEn} | ${SITE.name}`,
      description: rec.spoSummary,
      canonical: `/recipes/${rec.slug}/`,
      mdHref: mdPath,
      activeNav: 'recipes',
      ogType: 'article',
      ogImage: `${SITE.origin}/images/og/${rec.slug}.webp`,
      jsonld: [recipeLd, faqLd, breadcrumbLd],
      crumbs: renderCrumbs([
        { name: 'Recipes', href: '/recipes/' },
        { name: courseMeta.titleEn, href: `/courses/${courseMeta.slug}/` },
        { name: rec.titleEn },
      ]),
      body,
    }),
    md: buildRecipeMarkdown(rec, courseMeta, regionMeta, recBySlug),
  };
}

// ---------------- Core & Hub Pages ----------------

function buildHomePage(recipes, regionCounts) {
  const featuredSlugs = [
    'classic-full-english-breakfast',
    'pan-fried-british-back-bacon',
    'proper-pan-fried-black-pudding',
    'crispy-edged-fried-eggs',
    'homemade-hash-browns',
    'bubble-and-squeak-cakes',
    'homemade-british-style-baked-beans',
    'traditional-fried-bread',
    'cornish-hogs-pudding-breakfast',
    'air-fryer-full-english-breakfast',
    'homemade-english-muffins',
    'builders-tea',
  ];
  const recMap = new Map(recipes.map((r) => [r.slug, r]));
  const featured = featuredSlugs.map((s) => recMap.get(s)).filter(Boolean);

  const webSiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.origin,
    description:
      'Authentic British & Irish Isles breakfast recipes, Multi-Item Pan & Oven Synchroniser, UK FSA thermal checks, and expat butcher specs.',
    publisher: { '@type': 'Organization', name: SITE.entity, url: SITE.origin },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE.origin}/recipes/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const body = `
<section class="home-hero">
  <span class="eyebrow">British Caff &amp; Cast-Iron Modernism · ${recipes.length} Verified Recipes · UK FSA Aligned</span>
  <h1>Cook a Proper British Fry-Up—Synchronised to the Minute</h1>
  <div class="spo-summary" data-citable="spo-summary">
    <strong>Quick Reference:</strong> Fryup.UK publishes ${recipes.length} metric-first British &amp; Irish Isles breakfast recipes across six regional traditions (Full English, Scottish, Welsh, Ulster, West Country, and Modern Caff), pairing inline UK metric and US imperial measurements with a deterministic reverse-clock Pan &amp; Oven Synchroniser, UK FSA 75 °C thermal checks, and audited USDA FoodData Central raw references.
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">
    <a class="btn btn--primary" href="/build-your-fry-up/">Open Pan &amp; Oven Synchroniser</a>
    <a class="btn" href="/recipes/">Browse All ${recipes.length} Recipes</a>
    <a class="btn" href="/pantry/">Butcher Counter &amp; Expat Specs</a>
    <a class="btn" href="/glossary/">54-Term Breakfast Glossary</a>
  </div>
  <div class="stat-strip tabular">
    <div class="stat-pill"><strong>${recipes.length}</strong><span>Verified Recipes</span></div>
    <div class="stat-pill"><strong>6</strong><span>Regional Isles Traditions</span></div>
    <div class="stat-pill"><strong>25</strong><span>3-Stage Pan-Sear Strips</span></div>
    <div class="stat-pill"><strong>54</strong><span>Glossary Terms</span></div>
  </div>
</section>

<section id="what-is-a-fry-up" class="citable-section" aria-labelledby="what-is-a-fry-up-heading">
  <h2 id="what-is-a-fry-up-heading">What Is a Fry-Up?</h2>
  <p><strong>A fry-up is a cooked British or Irish breakfast built from fried, grilled or baked components served together on one hot plate.</strong> The Full English is the best-known version: bacon, sausages, eggs, tomatoes, mushrooms, baked beans and toast or fried bread, usually with tea. Scotland, Wales, Northern Ireland, Ireland and the West Country each swap in their own breads and puddings, which is why no two regional plates are identical.</p>
  <div class="callout-grid">
    <div class="index-card">
      <h3 style="margin-top:2px">Essential, Optional and Regional</h3>
      <ul>
        <li><strong>Essential:</strong> bacon (usually back bacon), pork sausages, eggs and toast or fried bread.</li>
        <li><strong>Common but optional:</strong> grilled or fried tomatoes, mushrooms, baked beans, black pudding and hash browns.</li>
        <li><strong>Regional:</strong> Lorne square sausage and tattie scones (Scotland), laverbread and cockles (Wales), soda and potato farls (Ulster), white pudding (Ireland) and hog&rsquo;s pudding (Cornwall and Devon).</li>
      </ul>
    </div>
    <div class="index-card">
      <h3 style="margin-top:2px">Meat-Free Fry-Ups</h3>
      <ul>
        <li><strong>Vegetarian:</strong> vegetarian sausages, halloumi or extra eggs in place of bacon, and a vegetarian black pudding where you can find one.</li>
        <li><strong>Vegan:</strong> plant sausages, smoky mushrooms, beans, tomatoes, hash browns and scrambled tofu instead of eggs.</li>
        <li>Recipes: <a href="/recipes/vegetarian-full-english-breakfast/">Vegetarian Full English</a> and <a href="/recipes/vegan-full-english-breakfast/">Vegan Full English</a>.</li>
      </ul>
    </div>
  </div>
  <p>Compare every regional plate side by side on the <a href="/regions/">regional traditions page</a>, or time a whole plate in one pan with the <a href="/build-your-fry-up/">Pan &amp; Oven Synchroniser</a>.</p>
</section>

${renderPanSynchronizerWidget()}
${renderRegencyDividerSvg()}

<section aria-labelledby="home-courses-heading">
  <h2 id="home-courses-heading">Six Breakfast Courses</h2>
  <div class="hub-grid">
    ${COURSE_HUBS.map((c) => {
      const count = recipes.filter((r) => r.course === c.slug).length;
      return `<a class="hub-card" href="/courses/${c.slug}/">
        <span class="eyebrow">${esc(c.eyebrow)}</span>
        <h3>${esc(c.titleEn)}</h3>
        <p>${esc(c.summary)}</p>
        <span class="hub-card__count tabular">${count} recipes &rarr;</span>
      </a>`;
    }).join('\n')}
  </div>
</section>

${renderRegencyDividerSvg()}

<section aria-labelledby="home-map-heading">
  <h2 id="home-map-heading">Explore Six British &amp; Irish Isles Breakfast Traditions</h2>
  ${renderIslesFryupMapSvg(regionCounts)}
</section>

${renderFridgeMatcherWidget()}
${renderRegencyDividerSvg()}

<section aria-labelledby="home-flagships-heading">
  <h2 id="home-flagships-heading">Flagship Reference Recipes</h2>
  <ul class="recipe-grid">${featured.map(renderRecipeCard).join('\n')}</ul>
  <p style="margin-top:18px"><a class="btn btn--primary" href="/recipes/">Explore Complete ${recipes.length}-Recipe Index &rarr;</a></p>
</section>

${renderRegionalPlateArchitectureCitableSection()}
${renderWhenToUseSection()}
`;

  const md = [
    '# Fryup.UK — Authentic British & Irish Isles Breakfast Ledger',
    '',
    `- **Canonical URL:** ${SITE.origin}/`,
    `- **Publisher:** ${SITE.entity} (${SITE.email})`,
    `- **Catalog:** ${recipes.length} verified recipes · 6 regional traditions · 6 canonical courses · 16 technique guides · 54 glossary terms`,
    '',
    '## Summary',
    `Fryup.UK publishes ${recipes.length} metric-first British and Irish Isles breakfast recipes in dual UK metric and US imperial units, with a deterministic Multi-Item Pan & Oven Synchroniser, UK FSA 75 °C thermal checks, 8 expat butcher counter specs, and audited USDA FoodData Central raw references.`,
    '',
    '## What Is a Fry-Up?',
    'A fry-up is a cooked British or Irish breakfast built from fried, grilled or baked components served together on one hot plate. The Full English is the best-known version: bacon, sausages, eggs, tomatoes, mushrooms, baked beans and toast or fried bread, usually with tea. Scotland, Wales, Northern Ireland, Ireland and the West Country each swap in their own breads and puddings.',
    '',
    '- **Essential:** bacon (usually back bacon), pork sausages, eggs and toast or fried bread.',
    '- **Common but optional:** grilled or fried tomatoes, mushrooms, baked beans, black pudding and hash browns.',
    '- **Regional:** Lorne square sausage and tattie scones (Scotland), laverbread and cockles (Wales), soda and potato farls (Ulster), white pudding (Ireland) and hog’s pudding (Cornwall and Devon).',
    '- **Vegetarian:** vegetarian sausages, halloumi or extra eggs in place of bacon. **Vegan:** plant sausages, mushrooms, beans, tomatoes, hash browns and scrambled tofu.',
    '',
    '## Primary Hubs',
    `- [All ${recipes.length} Breakfast Recipes](${SITE.origin}/recipes/)`,
    `- [Multi-Item Pan & Oven Synchroniser](${SITE.origin}/build-your-fry-up/)`,
    `- [6 Regional Isles Breakfast Traditions](${SITE.origin}/regions/)`,
    `- [UK Butcher & Expat Pantry Guide](${SITE.origin}/pantry/)`,
    `- [16 Technique Guides & Hosting Blueprints](${SITE.origin}/guides/)`,
    `- [54-Term British Breakfast Glossary](${SITE.origin}/glossary/)`,
    `- [UK FSA & USDA FDC Sources](${SITE.origin}/sources/)`,
    '',
    '## Regional Isles Fry-Up Comparison',
    '| Tradition | Signature Proteins | Signature Starch Carrier | Baked Beans |',
    '| --- | --- | --- | --- |',
    '| Full English | Cumberland/Lincolnshire links, back bacon, Bury black pudding | Fried bread, toast, hash browns | Yes (FDC 2707390) |',
    '| Full Scottish | Lorne square sausage, Stornoway pudding, haggis | Tattie scones | Optional |',
    '| Full Welsh | Smoked bacon, cockles, pork sausages | Oatmeal laverbread cakes | Optional |',
    '| Ulster Fry | Pork sausages, back bacon, white & black pudding | Soda farls & potato farls | Traditionally No |',
    '| West Country | Cornish hog’s pudding, back bacon, kippers | Farmhouse toast, bubble & squeak | Optional |',
    '| Modern / Plant Caff | Air-fryer links, plant sausages, mushrooms | Air-fryer hash browns, sourdough | Yes |',
    '',
  ].join('\n');

  return {
    html: layout({
      title: 'Fryup.UK — Authentic British & Irish Isles Breakfast Recipes & Pan Synchroniser',
      description: `Cook a proper Full English, Scottish, Welsh, Ulster, or West Country breakfast with ${recipes.length} dual-unit recipes, a reverse-clock Pan Synchroniser, and UK FSA thermal checks.`,
      canonical: '/',
      mdHref: '/index.md',
      activeNav: '',
      ogImage: `${SITE.origin}/images/og/home.webp`,
      jsonld: [webSiteLd],
      body,
    }),
    md,
  };
}

function buildAllRecipesIndex(recipes) {
  const body = `
<span class="eyebrow">Complete ${recipes.length}-Recipe British Breakfast Ledger</span>
<h1>All ${recipes.length} British &amp; Irish Isles Breakfast Recipes</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Filter all ${recipes.length} metric-first fry-up recipes by course, regional Isles tradition, dietary register, or live ingredient keyword. Every entry enforces exact prep + cook + passive timing parity and UK FSA food-safety rules.
</div>

<div id="fu-recipe-filters" class="filter-bar" data-recipe-filters role="region" aria-label="Filter recipes">
  <label class="sr-only" for="fu-filter-search">Filter recipes by keyword</label>
  <input id="fu-filter-search" type="search" data-filter-q placeholder="Filter by dish, sausage, egg, bread, county...">
  <label class="sr-only" for="fu-filter-course">Filter by course</label>
  <select id="fu-filter-course" data-filter-course>
    <option value="">All 6 Courses</option>
    ${COURSE_HUBS.map((c) => `<option value="${c.slug}">${esc(c.titleEn)}</option>`).join('')}
  </select>
  <label class="sr-only" for="fu-filter-region">Filter by region</label>
  <select id="fu-filter-region" data-filter-region>
    <option value="">All 6 Regional Traditions</option>
    ${REGION_HUBS.map((r) => `<option value="${r.slug}">${esc(r.title)}</option>`).join('')}
  </select>
  <span id="fu-filter-count" class="tabular" data-filter-count style="font-size:13.5px;font-weight:700;color:var(--ink-secondary)">${recipes.length} recipes</span>
</div>

<ul class="recipe-grid">
  ${recipes.map(renderRecipeCard).join('\n')}
</ul>
`;

  const md = [
    `# All ${recipes.length} British & Irish Isles Breakfast Recipes`,
    '',
    `- **Canonical URL:** ${SITE.origin}/recipes/`,
    '',
    '## Summary',
    `Complete index of all ${recipes.length} verified British and Irish Isles breakfast recipes on Fryup.UK with UK metric + US imperial units and UK FSA thermal checks.`,
    '',
    ...recipes.map(
      (r) =>
        `- [${r.titleEn}](${SITE.origin}/recipes/${r.slug}/) — ${REGION_BY_SLUG.get(r.region)?.title || r.region} · ${fmtMinutes(r.timings.totalMinutes)}`,
    ),
    '',
  ].join('\n');

  return {
    html: layout({
      title: `All ${recipes.length} British Breakfast Recipes | ${SITE.name}`,
      description: `Browse and filter all ${recipes.length} verified Full English, Scottish, Welsh, Ulster, West Country, and Modern Caff breakfast recipes.`,
      canonical: '/recipes/',
      mdHref: '/recipes.md',
      activeNav: 'recipes',
      ogImage: `${SITE.origin}/images/og/home.webp`,
      crumbs: renderCrumbs([{ name: 'Recipes' }]),
      body,
    }),
    md,
  };
}

function buildCoursePage(course, recipes) {
  const list = recipes.filter((r) => r.course === course.slug);
  const body = `
<span class="eyebrow">${esc(course.eyebrow)}</span>
<h1>${esc(course.titleEn)}</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> ${esc(course.summary)} Showing ${list.length} verified recipes with inline UK metric and US imperial measurements.
</div>
<ul class="recipe-grid">${list.map(renderRecipeCard).join('\n')}</ul>
`;
  const md = [
    `# ${course.titleEn}`,
    '',
    `- **Canonical URL:** ${SITE.origin}/courses/${course.slug}/`,
    '',
    '## Summary',
    course.summary,
    '',
    `## Recipes (${list.length})`,
    ...list.map((r) => `- [${r.titleEn}](${SITE.origin}/recipes/${r.slug}/) (${fmtMinutes(r.timings.totalMinutes)})`),
    '',
  ].join('\n');
  return {
    html: layout({
      title: `${course.titleEn} (${list.length} Recipes) | ${SITE.name}`,
      description: course.summary,
      canonical: `/courses/${course.slug}/`,
      mdHref: `/courses/${course.slug}.md`,
      activeNav: 'recipes',
      ogImage: `${SITE.origin}/images/og/${course.ogSlug}.webp`,
      crumbs: renderCrumbs([{ name: 'Recipes', href: '/recipes/' }, { name: course.titleEn }]),
      body,
    }),
    md,
  };
}

function buildLegacyCategoryPage(cat, recipes) {
  const list = recipes.filter((r) => r.legacyCategory === cat.slug || r.course === cat.canonicalCourse);
  const canonicalCourse = COURSE_BY_SLUG.get(cat.canonicalCourse);
  const body = `
<span class="eyebrow">Category Archive · Preserved URL</span>
<h1>${esc(cat.label)} Recipes</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Complete archive of ${list.length} ${esc(cat.label.toLowerCase())} recipes on Fryup.UK, cross-indexed with our canonical <a href="/courses/${cat.canonicalCourse}/">${esc(canonicalCourse.titleEn)}</a> course hub.
</div>
<ul class="recipe-grid">${list.map(renderRecipeCard).join('\n')}</ul>
`;
  const md = [
    `# ${cat.label} — Fryup.UK Recipes`,
    '',
    `- **Canonical URL:** ${SITE.origin}/recipes/${cat.slug}/`,
    `- **Canonical Course Hub:** ${SITE.origin}/courses/${cat.canonicalCourse}/`,
    '',
    '## Summary',
    `Preserved ${cat.label} category index containing ${list.length} verified British breakfast recipes.`,
    '',
    ...list.map((r) => `- [${r.titleEn}](${SITE.origin}/recipes/${r.slug}/) (${fmtMinutes(r.timings.totalMinutes)})`),
    '',
  ].join('\n');
  return {
    html: layout({
      title: `${cat.label} Breakfast Recipes | ${SITE.name}`,
      description: `Browse ${list.length} verified ${cat.label.toLowerCase()} British breakfast recipes with dual UK metric and US imperial units.`,
      canonical: `/recipes/${cat.slug}/`,
      mdHref: `/recipes/${cat.slug}.md`,
      activeNav: 'recipes',
      ogImage: `${SITE.origin}/images/og/${canonicalCourse.ogSlug}.webp`,
      crumbs: renderCrumbs([{ name: 'Recipes', href: '/recipes/' }, { name: cat.label }]),
      body,
    }),
    md,
  };
}

function buildRegionsIndexPage(recipes, regionCounts) {
  const body = `
<span class="eyebrow">Regional Isles Taxonomy · England, Scotland, Wales, Ulster &amp; West Country</span>
<h1>Six British &amp; Irish Isles Breakfast Traditions</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Compare how England, Scotland, Wales, Northern Ireland (Ulster), the West Country, and Modern British Caff kitchens define their signature sausages, griddle breads, breakfast puddings, and baked-bean canons across ${recipes.length} recipes.
</div>

${renderIslesFryupMapSvg(regionCounts)}

<div class="hub-grid">
  ${REGION_HUBS.map(
    (r) => `<a class="hub-card" href="/regions/${r.slug}/">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
      ${renderRegionalStampSvg(r.slug, 48)}
      <div>
        <span class="eyebrow" style="margin:0">${esc(r.territory)}</span>
        <h2 style="margin:2px 0 0;font-size:21px">${esc(r.title)}</h2>
      </div>
    </div>
    <p>${esc(r.summary)}</p>
    <p style="font-size:13px;color:var(--ink-secondary)"><strong>Signature Anchors:</strong> ${esc(r.signatureAnchor)}</p>
    <span class="hub-card__count tabular">${regionCounts[r.slug] || 0} recipes &rarr;</span>
  </a>`,
  ).join('\n')}
</div>

${renderRegionalPlateArchitectureCitableSection()}
`;
  const md = [
    '# Six British & Irish Isles Breakfast Traditions',
    '',
    `- **Canonical URL:** ${SITE.origin}/regions/`,
    '',
    '## Summary',
    `Regional comparison of Full English, Full Scottish, Full Welsh, Ulster Fry, West Country & Cornish, and Modern Caff breakfasts across ${recipes.length} verified recipes.`,
    '',
    ...REGION_HUBS.map(
      (r) =>
        `## ${r.title} (${regionCounts[r.slug] || 0} recipes)\n- **URL:** ${SITE.origin}/regions/${r.slug}/\n- **Territory:** ${r.territory}\n- **Signature Anchors:** ${r.signatureAnchor}\n- ${r.summary}\n`,
    ),
  ].join('\n');
  return {
    html: layout({
      title: `Six British & Irish Isles Breakfast Regions | ${SITE.name}`,
      description: 'Compare Full English, Full Scottish, Full Welsh, Ulster Fry, West Country, and Modern Caff breakfast traditions and recipes.',
      canonical: '/regions/',
      mdHref: '/regions.md',
      activeNav: 'regions',
      ogImage: `${SITE.origin}/images/og/regions.webp`,
      crumbs: renderCrumbs([{ name: 'Regions' }]),
      body,
    }),
    md,
  };
}

function buildRegionDetailPage(reg, recipes) {
  const list = recipes.filter((r) => r.region === reg.slug);
  const body = `
<div class="recipe-title-row">
  ${renderRegionalStampSvg(reg.slug, 64)}
  <div>
    <span class="eyebrow">${esc(reg.territory)}</span>
    <h1 style="margin:0">${esc(reg.title)} Breakfast Recipes</h1>
  </div>
</div>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> ${esc(reg.summary)} <strong>Signature Anchors:</strong> ${esc(reg.signatureAnchor)}.
</div>
<ul class="recipe-grid">${list.map(renderRecipeCard).join('\n')}</ul>
`;
  const md = [
    `# ${reg.title} Breakfast Recipes`,
    '',
    `- **Canonical URL:** ${SITE.origin}/regions/${reg.slug}/`,
    `- **Territory:** ${reg.territory}`,
    `- **Signature Anchors:** ${reg.signatureAnchor}`,
    '',
    '## Summary',
    reg.summary,
    '',
    `## Recipes (${list.length})`,
    ...list.map((r) => `- [${r.titleEn}](${SITE.origin}/recipes/${r.slug}/) (${fmtMinutes(r.timings.totalMinutes)})`),
    '',
  ].join('\n');
  return {
    html: layout({
      title: `${reg.title} Breakfast Recipes (${list.length}) | ${SITE.name}`,
      description: reg.summary,
      canonical: `/regions/${reg.slug}/`,
      mdHref: `/regions/${reg.slug}.md`,
      activeNav: 'regions',
      ogImage: `${SITE.origin}/images/og/regions.webp`,
      crumbs: renderCrumbs([{ name: 'Regions', href: '/regions/' }, { name: reg.title }]),
      body,
    }),
    md,
  };
}

function buildSynchroniserPage(nutritionData) {
  const resolvedRows = Object.entries(nutritionData.ingredients || {})
    .filter(([, v]) => v.resolved)
    .map(
      ([name, v]) =>
        `<tr><td><strong>${esc(name)}</strong></td><td>${esc(v.fdcName)}</td><td class="tabular">FDC ${v.fdcId}</td><td class="tabular">${v.per100g.kcal} kcal</td><td class="tabular">${v.per100g.protein_g} g</td><td class="tabular">${v.per100g.fat_g} g</td><td class="tabular">${v.per100g.carbs_g} g</td></tr>`,
    )
    .join('\n');

  const body = `
<span class="eyebrow">Crown-Jewel Tool · Reverse-Clock Timing &amp; UK FSA Thermal Control</span>
<h1>Build Your Fry-Up &amp; Multi-Item Pan Synchroniser</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Select your fry-up components, equipment setup (1 cast-iron skillet + 80 °C oven, 2 pans, or 200 °C sheet-pan + skillet), and target breakfast serving time to generate an exact T-minus searing schedule with live clickable countdown timers and UK FSA 75 °C core temperature assertions.
</div>

${renderPanSynchronizerWidget()}
${renderRegencyDividerSvg()}
${renderSingleSkilletAndFsaCitableSection()}

<section class="citable-section" aria-labelledby="fdc-ref-heading">
  <span class="eyebrow">Audited USDA FoodData Central Raw-Ingredient References</span>
  <h2 id="fdc-ref-heading">Verified Per-100 g Raw Ingredient Nutrition (Zero Unverified Estimates)</h2>
  <p style="font-size:14.5px;color:var(--ink-secondary)">${esc(nutritionData.note)}</p>
  <div class="table-wrap">
    <table class="ref-table">
      <thead>
        <tr><th>Breakfast Component</th><th>USDA FDC Record</th><th>FDC ID</th><th>Energy</th><th>Protein</th><th>Fat</th><th>Carbs</th></tr>
      </thead>
      <tbody>${resolvedRows}</tbody>
    </table>
  </div>
  <p style="font-size:13px;color:var(--ink-secondary)">Source: <a href="${esc(nutritionData.fdcAttribution.url)}" rel="noopener noreferrer">${esc(nutritionData.fdcAttribution.text)}</a> · See full audit on <a href="/sources/">Sources &amp; Safety Standards</a>.</p>
</section>
`;

  const md = [
    '# Build Your Fry-Up & Multi-Item Pan Synchroniser',
    '',
    `- **Canonical URL:** ${SITE.origin}/build-your-fry-up/`,
    '',
    '## Summary',
    'Deterministic count-backwards T-minus schedule generator for synchronising sausages, hash browns, back bacon, mushrooms, black pudding, plum tomatoes, baked beans, fried bread, tea, and fried eggs onto warm plates simultaneously.',
    '',
    '## Synchronised 18-Minute Full English Cook Schedule',
    '| T-Minus | Component | Pan / Oven Action | UK FSA / USDA FDC Reference |',
    '| --- | --- | --- | --- |',
    '| T-18 min | Pork Sausages | Cold cast iron -> medium-low, unpricked | UK FSA 75 °C (167 °F) 30s or 70 °C 2 min |',
    '| T-14 min | Hash Browns / Bubble & Squeak | Crisp in medium fat or 200 °C oven | Reheated bubble: 75 °C 30s once only |',
    '| T-10 min | Dry-Cured Back Bacon | Cold zone -> render fat rim golden | Reserve clear dripping for bread & eggs |',
    '| T-8 min | Mushrooms & Black Pudding | Undisturbed mushrooms; pudding 3 min/side | Pudding core 75 °C / 30s |',
    '| T-6 min | Plum Tomatoes | Cut-side down sear | USDA FDC 170457 (raw): 18 kcal / 100 g |',
    '| T-5 min | British Baked Beans | Bare simmer in small saucepan | USDA FDC 2707390: 105 kcal / 100 g |',
    '| T-4 min | Fried Bread / Farls & Tea | Crisp in bacon dripping; steep tea 3–4 min | Day-old white bloomer |',
    '| T-2 to T-0 | Fried Eggs | 90–120s in hot bacon fat -> warmed plates | British Lion Mark safe runny |',
    '',
  ].join('\n');

  return {
    html: layout({
      title: `Build Your Fry-Up & Multi-Item Pan Synchroniser | ${SITE.name}`,
      description: 'Generate a minute-by-minute reverse-clock fry-up cooking timeline with live clickable timers, UK FSA 75 °C safety targets, and verified USDA FDC raw references.',
      canonical: '/build-your-fry-up/',
      mdHref: '/build-your-fry-up.md',
      activeNav: 'builder',
      ogImage: `${SITE.origin}/images/og/build-your-fry-up.webp`,
      crumbs: renderCrumbs([{ name: 'Pan Synchroniser' }]),
      body,
    }),
    md,
  };
}

function buildTimerPage() {
  const body = `
<span class="eyebrow">Parallel Breakfast Clocks · Zero-Lag Web Audio Chimes</span>
<h1>Fry-Up Multi-Timer &amp; Component Countdown Deck</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Launch instant countdown timers for individual fry-up components or run the full reverse-clock Multi-Item Pan Synchroniser below with Web Audio completion chimes and Screen Wake Lock Cook Mode.
</div>

<div class="toolbar">
  <button type="button" class="btn btn--primary" data-cook-mode aria-pressed="false">Enable Cook Mode (Keep Screen Awake)</button>
  <a class="btn" href="/build-your-fry-up/">Full Plate Builder &amp; Schedule</a>
</div>

<section aria-labelledby="quick-timers-heading">
  <h2 id="quick-timers-heading">One-Tap Component Countdown Timers</h2>
  <div class="hub-grid">
    ${PAN_SYNC_COMPONENTS.map(
      (c) => `<div class="hub-card">
      <span class="eyebrow">${esc(c.heat)}</span>
      <h3>${esc(c.label)}</h3>
      <p style="font-size:13.5px">${esc(c.fsaRule)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button type="button" class="btn btn--primary tabular" data-start-timer="${c.cookMinutes}" data-timer-label="${esc(c.label)} (Hob)">Hob ${c.cookMinutes} min</button>
        <button type="button" class="btn tabular" data-start-timer="${c.ovenMinutes}" data-timer-label="${esc(c.label)} (Oven)">Oven ${c.ovenMinutes} min</button>
      </div>
    </div>`,
    ).join('\n')}
  </div>
</section>

${renderRegencyDividerSvg()}
${renderPanSynchronizerWidget()}
`;

  const md = [
    '# Fry-Up Multi-Timer & Component Countdown Deck',
    '',
    `- **Canonical URL:** ${SITE.origin}/fry-up-timer/`,
    '',
    '## Summary',
    'One-tap hob and oven countdown timers for thick sausages, back bacon, black pudding, hash browns, mushrooms, tomatoes, baked beans, fried bread, Builder’s tea, and fried eggs.',
    '',
    ...PAN_SYNC_COMPONENTS.map((c) => `- **${c.label}:** Hob ${c.cookMinutes} min · Oven ${c.ovenMinutes} min — ${c.fsaRule}`),
    '',
  ].join('\n');

  return {
    html: layout({
      title: `Fry-Up Multi-Timer & Countdown Deck | ${SITE.name}`,
      description: 'Run one-tap hob and oven countdown timers for every component of a British fry-up with Web Audio chimes and Screen Wake Lock.',
      canonical: '/fry-up-timer/',
      mdHref: '/fry-up-timer.md',
      activeNav: 'builder',
      ogImage: `${SITE.origin}/images/og/build-your-fry-up.webp`,
      crumbs: renderCrumbs([{ name: 'Fry-Up Timer' }]),
      body,
    }),
    md,
  };
}

function buildPantryPage() {
  const body = `
<span class="eyebrow">UK Butcher Anatomy &amp; North American / Expat Grocer Equivalents</span>
<h1>British Butcher Counter Specs &amp; Expat Breakfast Pantry</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Tap any of the 8 Show-Your-Phone Butcher &amp; Grocer Counter Spec cards below to request proper dry-cured British back bacon, coarse Cumberland/Lincolnshire sausages, Bury black pudding, Lorne square sausage, Cornish hog’s pudding, Ulster farls, Welsh laverbread, and UK savoury tomato beans anywhere in the world.
</div>

<p class="affiliate-disclosure-inline index-card index-card--timer" style="font-size:14px">${esc(AFFILIATE_DISCLOSURE_TEXT)} <a href="/affiliate-disclosure/">Read our full Affiliate Disclosure</a>.</p>

${renderBaconSausagesPuddingsCitableSection()}
${renderRegencyDividerSvg()}

<section aria-labelledby="butcher-cards-heading">
  <h2 id="butcher-cards-heading">Eight Show-Your-Phone Butcher &amp; Grocer Counter Spec Cards</h2>
  <div class="callout-grid">
    ${BUTCHER_AND_MARKET_SPECS.map(renderButcherSpecCard).join('\n')}
  </div>
</section>

${renderRegencyDividerSvg()}
${renderFridgeMatcherWidget()}
${renderRegencyDividerSvg()}

<section aria-labelledby="pantry-sourcing-heading">
  <h2 id="pantry-sourcing-heading">British Pantry Staples, Substitutes &amp; Cast-Iron Hardware</h2>
  <div class="hub-grid">
    ${PANTRY_ITEMS.map(
      (item) => `<div id="${esc(item.key)}" class="hub-card">
      <span class="eyebrow">${esc(item.category)}</span>
      <h3>${esc(item.name)}</h3>
      <p><strong>Where to buy:</strong> ${esc(item.whereToBuy)}</p>
      <p><strong>Best substitute:</strong> ${esc(item.substitute)}</p>
      <p style="font-size:13px;color:var(--accent-primary)"><strong>Avoid:</strong> ${esc(item.warning)}</p>
      <p style="margin-top:12px"><a class="btn" href="${esc(item.merchantUrl)}" rel="sponsored noopener noreferrer" target="_blank">${esc(item.merchantLabel)} &nearr;</a></p>
    </div>`,
    ).join('\n')}
  </div>
</section>
`;

  const md = [
    '# British Butcher Counter Specs & Expat Breakfast Pantry',
    '',
    `- **Canonical URL:** ${SITE.origin}/pantry/`,
    '',
    '## Summary',
    'Complete British butcher cut anatomy, 8 show-your-phone expat butcher/grocer counter scripts, and 14 pantry and cast-iron hardware sourcing guides.',
    '',
    '## Eight Butcher & Expat Grocer Counter Specs',
    ...BUTCHER_AND_MARKET_SPECS.flatMap((s) => [
      `### ${s.ukName} (${s.specCode})`,
      `- **Counter Request:** ${s.counterScript}`,
      `- **Avoid:** ${s.avoidLabel}`,
      '',
    ]),
    '## Pantry Staples & Substitutes',
    ...PANTRY_ITEMS.map((i) => `- **${i.name} (${i.category}):** Substitute: ${i.substitute} | Avoid: ${i.warning}`),
    '',
    AFFILIATE_DISCLOSURE_TEXT,
    '',
  ].join('\n');

  return {
    html: layout({
      title: `British Butcher Counter Specs & Expat Pantry Guide | ${SITE.name}`,
      description: 'Show-your-phone butcher specs for dry-cured back bacon, Cumberland sausages, Bury black pudding, Lorne sausage, hog’s pudding, Ulster farls, and British pantry staples.',
      canonical: '/pantry/',
      mdHref: '/pantry.md',
      activeNav: 'pantry',
      ogImage: `${SITE.origin}/images/og/pantry.webp`,
      crumbs: renderCrumbs([{ name: 'Butcher & Pantry' }]),
      body,
    }),
    md,
  };
}

function buildGuidesAndBlueprints(guidesList, recBySlug) {
  const blueprintsHtml = REGIONAL_BLUEPRINTS.map(
    (bp) => `<section class="blueprint-card" data-blueprint-card="${esc(bp.slug)}" aria-labelledby="bp-${esc(bp.slug)}">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px">
      <div>
        <span class="eyebrow">${esc(bp.serves)} · ${esc(bp.leadTime)}</span>
        <h3 id="bp-${esc(bp.slug)}" style="margin:2px 0 6px;font-size:22px">${esc(bp.title)}</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:14.5px">${esc(bp.summary)}</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <label style="font-size:12.5px;font-weight:700;display:flex;flex-direction:column;gap:4px">Serving Time
          <input type="time" value="09:30" data-serve-time-input data-blueprint-time style="padding:7px 9px;border:1px solid var(--border-strong);border-radius:8px;background:var(--bg-canvas);color:var(--ink-primary)">
        </label>
        <button type="button" class="btn btn--primary" data-add-blueprint-grocery="${esc(bp.recipeSlugs.join(','))}">+ Add Full Menu to Grocery List</button>
      </div>
    </div>
    <ol class="blueprint-timeline">
      ${bp.milestones
        .map(
          (m, idx) => `<li class="blueprint-row">
        <input type="checkbox" class="ing-check" data-bp-check="${esc(bp.slug)}-${idx}" aria-label="Mark milestone complete">
        <span class="blueprint-clock tabular" data-offset-min="${m.offsetMin}">T${m.offsetMin === 0 ? '-0' : m.offsetMin}m</span>
        <span>${esc(m.task)}</span>
      </li>`,
        )
        .join('\n')}
    </ol>
    <p style="font-size:13.5px;margin:12px 0 0"><strong>Linked Recipes:</strong> ${bp.recipeSlugs
      .map((s) => (recBySlug.has(s) ? `<a href="/recipes/${s}/">${esc(recBySlug.get(s).titleEn)}</a>` : esc(s)))
      .join(' · ')}</p>
  </section>`,
  ).join('\n');

  const body = `
<span class="eyebrow">Hosting Blueprints &amp; ${guidesList.length} British Technique Guides</span>
<h1>British Breakfast Technique Guides &amp; Count-Backwards Hosting Blueprints</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Set your exact breakfast serving time on any of the four Regional Hosting Blueprints below to calculate real-world clock timestamps and one-tap grocery lists, or explore all ${guidesList.length} deep-dive guides covering timing, sausages, back bacon, black pudding, air-fryer staging, and leftover safety.
</div>

<section aria-labelledby="blueprints-heading">
  <h2 id="blueprints-heading">Four Count-Backwards Regional Breakfast Blueprints</h2>
  ${blueprintsHtml}
</section>

${renderRegencyDividerSvg()}
${renderSingleSkilletAndFsaCitableSection()}
${renderRegencyDividerSvg()}

<section aria-labelledby="all-guides-heading">
  <h2 id="all-guides-heading">All ${guidesList.length} Preserved Culinary &amp; Sourcing Guides</h2>
  <div class="hub-grid">
    ${guidesList
      .map(
        (g) => `<a class="hub-card" href="/guides/${g.slug}/">
      <span class="eyebrow">${esc(g.category || 'Breakfast Guide')}</span>
      <h3>${esc(g.title)}</h3>
      <p>${esc(g.description)}</p>
      <span class="hub-card__count">Read guide &rarr;</span>
    </a>`,
      )
      .join('\n')}
  </div>
</section>
`;

  const md = [
    '# British Breakfast Technique Guides & Hosting Blueprints',
    '',
    `- **Canonical URL:** ${SITE.origin}/guides/`,
    '',
    '## Summary',
    `Four count-backwards regional breakfast hosting blueprints plus ${guidesList.length} deep-dive technique and sourcing guides.`,
    '',
    '## Regional Hosting Blueprints',
    ...REGIONAL_BLUEPRINTS.flatMap((bp) => [
      `### ${bp.title} (${bp.serves})`,
      bp.summary,
      ...bp.milestones.map((m) => `- **T${m.offsetMin === 0 ? '-0' : m.offsetMin} min:** ${m.task}`),
      '',
    ]),
    `## All ${guidesList.length} Technique Guides`,
    ...guidesList.map((g) => `- [${g.title}](${SITE.origin}/guides/${g.slug}/) — ${g.description}`),
    '',
  ].join('\n');

  const indexPage = {
    html: layout({
      title: `British Breakfast Technique Guides & Hosting Blueprints | ${SITE.name}`,
      description: `Four count-backwards regional fry-up blueprints and ${guidesList.length} culinary guides covering timing, back bacon, sausages, black pudding, and UK FSA food safety.`,
      canonical: '/guides/',
      mdHref: '/guides.md',
      activeNav: 'guides',
      ogImage: `${SITE.origin}/images/og/guides.webp`,
      crumbs: renderCrumbs([{ name: 'Guides' }]),
      body,
    }),
    md,
  };

  const detailPages = guidesList.map((g) => {
    const relatedCards = (Array.isArray(g.relatedRecipes) ? g.relatedRecipes : [])
      .map((s) => recBySlug.get(s))
      .filter(Boolean)
      .map(renderRecipeCard)
      .join('\n');

    const articleLd = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: g.title,
      description: g.description,
      inLanguage: 'en-GB',
      datePublished: g.datePublished || '2026-07-27',
      dateModified: g.dateModified || '2026-12-14',
      author: { '@type': 'Organization', name: `${SITE.name} — ${SITE.entity}`, url: SITE.origin },
      publisher: { '@type': 'Organization', name: SITE.entity, url: SITE.origin },
      mainEntityOfPage: `${SITE.origin}/guides/${g.slug}/`,
    };

    const gBody = `
<span class="eyebrow">${esc(g.category || 'Breakfast Technique Guide')}</span>
<h1>${esc(g.title)}</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> ${esc(g.description)} Published in British English with UK FSA 75 °C thermal safety guidance and metric-first measurements.
</div>
<div class="prose-block">
  ${markdownToHtml(g.mdBody)}
</div>
${renderRegencyDividerSvg()}
<p><a class="btn btn--primary" href="/build-your-fry-up/">Open Multi-Item Pan &amp; Oven Synchroniser</a> <a class="btn" href="/guides/">All ${guidesList.length} Guides</a></p>
${
  relatedCards
    ? `<section aria-labelledby="guide-related-heading" style="margin-top:28px">
  <h2 id="guide-related-heading">Recipes Demonstrating This Technique</h2>
  <ul class="recipe-grid">${relatedCards}</ul>
</section>`
    : ''
}
`;

    const gMd = [
      `# ${g.title}`,
      '',
      `- **Canonical URL:** ${SITE.origin}/guides/${g.slug}/`,
      `- **Category:** ${g.category || 'Breakfast Technique Guide'}`,
      '',
      '## Summary',
      g.description,
      '',
      g.mdBody.replace(/^#\s+.*\n+/, ''),
      '',
    ].join('\n');

    return {
      slug: g.slug,
      html: layout({
        title: `${g.title} | ${SITE.name}`,
        description: g.description,
        canonical: `/guides/${g.slug}/`,
        mdHref: `/guides/${g.slug}.md`,
        activeNav: 'guides',
        ogType: 'article',
        ogImage: `${SITE.origin}/images/og/guides.webp`,
        jsonld: [articleLd],
        crumbs: renderCrumbs([{ name: 'Guides', href: '/guides/' }, { name: g.title }]),
        body: gBody,
      }),
      md: gMd,
    };
  });

  return { indexPage, detailPages };
}

function buildGlossaryPage(recBySlug) {
  const definedTermSetLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${SITE.origin}/glossary/#british-breakfast-glossary-and-techniques`,
    name: 'Fryup.UK British & Irish Isles Breakfast & Charcuterie Glossary',
    description: `Authoritative ${GLOSSARY_TERMS.length}-term glossary defining British fry-up techniques, butcher cuts, breakfast puddings, regional griddle breads, and UK FSA thermal terminology.`,
    inLanguage: 'en-GB',
    url: `${SITE.origin}/glossary/`,
    hasDefinedTerm: GLOSSARY_TERMS.map((t) => ({
      '@type': 'DefinedTerm',
      termCode: t.slug,
      name: t.termEn,
      alternateName: t.termLocal,
      description: t.definition,
      url: `${SITE.origin}/glossary/#${t.slug}`,
      inDefinedTermSet: `${SITE.origin}/glossary/#british-breakfast-glossary-and-techniques`,
    })),
  };

  const body = `
<section id="brazilian-culinary-glossary-skip" style="display:none"></section>
<section id="british-breakfast-glossary-and-techniques" aria-labelledby="glossary-h1">
  <span class="eyebrow">CITABLE Landmark #5 · DefinedTermSet JSON-LD · ${GLOSSARY_TERMS.length} Terms</span>
  <h1 id="glossary-h1">British &amp; Irish Isles Breakfast &amp; Charcuterie Glossary</h1>
  <div class="spo-summary" data-citable="spo-summary">
    <strong>Quick Reference:</strong> Authoritative ${GLOSSARY_TERMS.length}-term semantic dictionary covering British pan-physics techniques (cold-pan start, fat economy, reverse-clock timing), butcher cuts and puddings (back bacon, Cumberland coil, Bury/Stornoway black pudding, Lorne sausage, Cornish hog’s pudding), regional griddle breads (tattie scones, Ulster soda/potato farls, laverbread), and UK FSA food-safety terms.
  </div>

  <div class="filter-bar" data-glossary-controls role="region" aria-label="Filter glossary terms">
    <label class="sr-only" for="fu-glossary-search">Search breakfast glossary</label>
    <input id="fu-glossary-search" type="search" data-glossary-search placeholder="Search 54 British breakfast terms (e.g. cold-pan, rusk, farl, lion mark)...">
    <div style="display:flex;gap:6px;flex-wrap:wrap" role="group" aria-label="Filter glossary category">
      <button type="button" class="pill-btn" data-glossary-tab="all" aria-pressed="true">All (${GLOSSARY_TERMS.length})</button>
      ${GLOSSARY_CATEGORIES.map((c) => {
        const count = GLOSSARY_TERMS.filter((t) => t.category === c.id).length;
        return `<button type="button" class="pill-btn" data-glossary-tab="${c.id}" aria-pressed="false">${esc(c.label)} (${count})</button>`;
      }).join('')}
    </div>
    <span class="tabular" data-glossary-count style="font-size:13.5px;font-weight:700;color:var(--ink-secondary)">${GLOSSARY_TERMS.length} terms</span>
  </div>

  <div class="glossary-grid">
    ${GLOSSARY_TERMS.map((t) => {
      const catLabel = GLOSSARY_CATEGORIES.find((c) => c.id === t.category)?.label || t.category;
      const searchBlob = normalizeSearch(`${t.termEn} ${t.termLocal} ${t.definition} ${t.expatTakeaway}`);
      const links = t.relatedRecipeSlugs
        .map((s) => (recBySlug.has(s) ? `<a href="/recipes/${s}/">${esc(recBySlug.get(s).titleEn)}</a>` : ''))
        .filter(Boolean)
        .join(' · ');
      return `<div id="${esc(t.slug)}" class="glossary-card" data-glossary-card data-glossary-item data-glossary-cat="${esc(t.category)}" data-glossary-search="${esc(searchBlob)}">
        <div class="glossary-card__head">
          <div>
            <span class="eyebrow" style="margin:0">${esc(catLabel)}</span>
            <h2 style="margin:2px 0 0;font-size:20px">${esc(t.termEn)}</h2>
            <span style="font-size:13px;color:var(--ink-secondary)">${esc(t.termLocal)} · <span class="pronunciation-phonetic" style="padding:1px 6px;font-size:12px">${esc(t.pronunciationEn)}</span></span>
          </div>
          <button type="button" class="speak-btn" data-speak-text="${esc(t.termEn)}" data-speak-lang="en-GB" aria-label="Listen to pronunciation of ${esc(t.termEn)}">&#128266; Listen</button>
        </div>
        <p style="margin:10px 0 6px">${esc(t.definition)}</p>
        <p style="margin:0 0 8px;font-size:13.5px;color:var(--accent-secondary)"><strong>Kitchen / Expat Takeaway:</strong> ${esc(t.expatTakeaway)}</p>
        ${links ? `<p style="margin:0;font-size:13px;color:var(--ink-secondary)"><strong>See in action:</strong> ${links}</p>` : ''}
      </div>`;
    }).join('\n')}
  </div>
</section>
`;

  // Remove hidden dummy section cleanly
  const cleanBody = body.replace('<section id="brazilian-culinary-glossary-skip" style="display:none"></section>\n', '');

  const md = [
    '# British & Irish Isles Breakfast & Charcuterie Glossary',
    '',
    `- **Canonical URL:** ${SITE.origin}/glossary/`,
    `- **Entries:** ${GLOSSARY_TERMS.length} verified terms`,
    '',
    '## Summary',
    `Authoritative ${GLOSSARY_TERMS.length}-term glossary defining British fry-up techniques, butcher cuts, puddings, regional breads, and UK FSA thermal standards.`,
    '',
    ...GLOSSARY_TERMS.flatMap((t) => [
      `## ${t.termEn} (${t.termLocal}) ${t.pronunciationEn}`,
      t.definition,
      `- **Kitchen / Expat Takeaway:** ${t.expatTakeaway}`,
      '',
    ]),
  ].join('\n');

  return {
    html: layout({
      title: `British Breakfast & Charcuterie Glossary (${GLOSSARY_TERMS.length} Terms) | ${SITE.name}`,
      description: `Authoritative ${GLOSSARY_TERMS.length}-term glossary explaining British fry-up pan physics, sausages, back bacon, black pudding, regional griddle breads, and UK FSA safety.`,
      canonical: '/glossary/',
      mdHref: '/glossary.md',
      activeNav: 'glossary',
      ogImage: `${SITE.origin}/images/og/glossary.webp`,
      jsonld: [definedTermSetLd],
      crumbs: renderCrumbs([{ name: 'Glossary' }]),
      body: cleanBody,
    }),
    md,
  };
}

function buildEditorialUtilityPages(recipes, nutritionData) {
  const pages = [];

  // 1. /equipment/
  const hwItems = PANTRY_ITEMS.filter((i) => i.category === 'Essential Hardware' || i.category === 'Produce & Starch');
  pages.push({
    route: '/equipment/',
    mdPath: '/equipment.md',
    html: layout({
      title: `Cast-Iron Pans & Fry-Up Equipment Guide | ${SITE.name}`,
      description: 'Essential cast-iron skillets, heavy roasting trays, instant-read thermometers, and kettles for executing a crisp, evenly timed British fry-up.',
      canonical: '/equipment/',
      mdHref: '/equipment.md',
      activeNav: 'pantry',
      ogImage: `${SITE.origin}/images/og/pantry.webp`,
      crumbs: renderCrumbs([{ name: 'Equipment' }]),
      body: `
<span class="eyebrow">Hardware Thermal Mass &amp; Food-Safety Gear</span>
<h1>Essential Pans &amp; Equipment for a Proper Fry-Up</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> A single 30 cm cast-iron or heavy carbon-steel frying pan, a digital instant-read thermometer calibrated to verify UK FSA 75 °C core targets, a heavy rimmed oven tray for crowds, and a rapid-boil kettle eliminate soggy mushrooms and undercooked sausages.
</div>
<p class="affiliate-disclosure-inline index-card index-card--timer" style="font-size:14px">${esc(AFFILIATE_DISCLOSURE_TEXT)} <a href="/affiliate-disclosure/">Read our full Affiliate Disclosure</a>.</p>
${renderSkilletZonesSvg()}
<div class="hub-grid">
  ${hwItems
    .map(
      (i) => `<div class="hub-card">
    <span class="eyebrow">${esc(i.category)}</span>
    <h2>${esc(i.name)}</h2>
    <p><strong>Spec:</strong> ${esc(i.whereToBuy)}</p>
    <p><strong>Alternative:</strong> ${esc(i.substitute)}</p>
    <p style="font-size:13px;color:var(--accent-primary)"><strong>Pitfall:</strong> ${esc(i.warning)}</p>
    <p><a class="btn" href="${esc(i.merchantUrl)}" rel="sponsored noopener noreferrer" target="_blank">${esc(i.merchantLabel)} &nearr;</a></p>
  </div>`,
    )
    .join('\n')}
</div>`,
    }),
    md: `# Essential Pans & Equipment for a Proper Fry-Up\n\n- **Canonical URL:** ${SITE.origin}/equipment/\n\n## Summary\nThermal mass hardware guide: 30 cm cast-iron skillet, digital instant-read thermometer (75 °C UK FSA checks), heavy oven sheets, and box grater.\n\n${hwItems.map((i) => `- **${i.name}:** ${i.whereToBuy} (Alternative: ${i.substitute})`).join('\n')}\n\n${AFFILIATE_DISCLOSURE_TEXT}\n`,
  });

  // 2. /favourites/
  pages.push({
    route: '/favourites/',
    mdPath: '/favourites.md',
    html: layout({
      title: `Saved Breakfast Favourites (Local Storage) | ${SITE.name}`,
      description: 'Access your locally saved Fryup.UK recipes and smart grocery list with zero accounts and zero tracking cookies.',
      canonical: '/favourites/',
      mdHref: '/favourites.md',
      activeNav: 'recipes',
      ogImage: `${SITE.origin}/images/og/home.webp`,
      crumbs: renderCrumbs([{ name: 'Favourites' }]),
      body: `
<span class="eyebrow">Zero-Account Browser Storage</span>
<h1>Your Saved Breakfast Favourites</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Saved recipes are stored strictly inside your own browser’s <code>localStorage</code> under <code>fryup_favourites_v1</code>—zero logins, zero cloud profiling, and instant offline access.
</div>
<div data-favourites-root>
  <p style="color:var(--ink-secondary)">Click <strong>Save</strong> on any of our 84 recipe pages to pin your weekend fry-up staples here, or open the <strong>Grocery</strong> drawer in the top bar to manage your consolidated shopping list.</p>
  <p><a class="btn btn--primary" href="/recipes/">Browse All ${recipes.length} Recipes</a></p>
</div>`,
    }),
    md: `# Your Saved Breakfast Favourites\n\n- **Canonical URL:** ${SITE.origin}/favourites/\n\n## Summary\nLocal-only saved recipe bookmark view stored exclusively in browser localStorage with zero accounts or cookies.\n`,
  });

  // 3. /history/
  pages.push({
    route: '/history/',
    mdPath: '/history.md',
    html: layout({
      title: `History of the British & Irish Isles Fry-Up | ${SITE.name}`,
      description: 'From 19th-century country-house breakfast sideboards and Victorian cookbooks to post-war British transport caffs and modern regional fry-up traditions.',
      canonical: '/history/',
      mdHref: '/history.md',
      activeNav: 'guides',
      ogImage: `${SITE.origin}/images/og/guides.webp`,
      crumbs: renderCrumbs([{ name: 'History' }]),
      body: `
<span class="eyebrow">Culinary History · 1800s to Contemporary Caffs</span>
<h1>A Source-Backed History of the British &amp; Irish Isles Fry-Up</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> The cooked British breakfast evolved from wealthy Victorian country-house chafing-dish buffets into the democratic mid-20th-century transport “caff” plate, branching into distinct English, Scottish, Welsh, Ulster, and West Country regional traditions shaped by local pig curing, grain mills, and coastal harvests.
</div>
<h2>1. Victorian Sideboards &amp; Regional Curing</h2>
<p>Before the industrial age, hot morning meals combining cured pork, eggs, and seasonal offal were emblems of rural estate hospitality. Isabella Beeton’s 1861 <em>Book of Household Management</em> catalogued breakfast tables laid with bacon, kidneys, kippers, and toasted bread. Regional butcher guilds preserved distinct recipes—Cumberland’s black-pepper spiral, Lincolnshire’s sage-heavy links, Lancashire’s barley-enriched Bury black pudding, and Cornwall’s white-pepper suet hog’s pudding.</p>
<h2>2. The 1950s Transport Caff &amp; Canned Baked Beans</h2>
<p>Post-rationing British working cafés (“greasy spoons” and transport caffs) standardised the modern Full English onto one hot oval plate: sausages, dry-cured back bacon, fried bread cooked in the rendered dripping, fried eggs, grilled tomatoes, and tinned haricot beans in savoury tomato sauce—fuelled by strong, milked Assam Builder’s tea.</p>
<h2>3. Distinct Isles Canons</h2>
<p>Scotland anchored the plate around casing-free Lorne square sausage, Stornoway pinhead-oat black pudding, and potato tattie scones. Northern Ireland built the Ulster Fry around griddled buttermilk soda farls and potato farls fried crisp in bacon fat (traditionally served dry without baked beans). Coastal Wales paired smoky bacon with oatmeal-crusted <em>bara lawr</em> (laverbread) cakes and freshly shelled cockles.</p>
<p><a class="btn btn--primary" href="/regions/">Compare All 6 Regional Traditions</a> <a class="btn" href="/guides/a-source-backed-history-of-the-english-breakfast/">Read Extended History Guide</a></p>`,
    }),
    md: `# A Source-Backed History of the British & Irish Isles Fry-Up\n\n- **Canonical URL:** ${SITE.origin}/history/\n\n## Summary\nChronicle of the British cooked breakfast from Victorian country-house sideboards to 1950s transport caffs and regional Scottish, Welsh, Ulster, and Cornish canons.\n`,
  });

  // 4. /search/
  pages.push({
    route: '/search/',
    mdPath: '/search.md',
    html: layout({
      title: `Search Recipes & Reverse-Fridge Matcher | ${SITE.name}`,
      description: `Search all ${recipes.length} British breakfast recipes, 54 glossary terms, and match recipes directly from what is in your fridge.`,
      canonical: '/search/',
      mdHref: '/search.md',
      activeNav: 'recipes',
      ogImage: `${SITE.origin}/images/og/home.webp`,
      crumbs: renderCrumbs([{ name: 'Search' }]),
      body: `
<span class="eyebrow">Instant Static Index &amp; Reverse-Fridge Discovery</span>
<h1>Search Fryup.UK Recipes &amp; Ingredients</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Press <code>Ctrl K</code> anywhere on Fryup.UK for instant recipe search across all ${recipes.length} recipes, or select the chilled staples in your kitchen below to discover Ready-to-Cook matches.
</div>
<p><button type="button" class="btn btn--primary" data-open-search>Open Instant Recipe Search (Ctrl K)</button> <a class="btn" href="/recipes/">Filter Full ${recipes.length}-Recipe Grid</a></p>
${renderFridgeMatcherWidget()}`,
    }),
    md: `# Search Fryup.UK Recipes & Ingredients\n\n- **Canonical URL:** ${SITE.origin}/search/\n\n## Summary\nInstant client-side search across ${recipes.length} British breakfast recipes plus the 18-chip Reverse-Fridge Breakfast Matcher.\n`,
  });

  // 5. /sources/
  const allNutritionRows = Object.entries(nutritionData.ingredients || {})
    .map(([name, v]) => {
      if (v.resolved) {
        return `<tr><td><strong>${esc(name)}</strong></td><td>Verified (${esc(v.dataType)})</td><td class="tabular">FDC ${v.fdcId}</td><td class="tabular">${v.per100g.kcal} kcal · P ${v.per100g.protein_g}g · F ${v.per100g.fat_g}g · C ${v.per100g.carbs_g}g</td></tr>`;
      }
      return `<tr><td>${esc(name)}</td><td>Unverified (No estimates emitted)</td><td>—</td><td>—</td></tr>`;
    })
    .join('\n');

  pages.push({
    route: '/sources/',
    mdPath: '/sources.md',
    html: layout({
      title: `UK FSA Food Safety & USDA FDC Nutrition Sources | ${SITE.name}`,
      description: 'Official UK Food Standards Agency thermal and egg-safety citations plus audited USDA FoodData Central raw-ingredient nutrition records.',
      canonical: '/sources/',
      mdHref: '/sources.md',
      activeNav: 'guides',
      ogImage: `${SITE.origin}/images/og/guides.webp`,
      crumbs: renderCrumbs([{ name: 'Sources & Safety' }]),
      body: `
<span class="eyebrow">Audit-Grade Evidence · UK FSA &amp; USDA FoodData Central</span>
<h1>UK Food Safety &amp; Nutrition Reference Sources</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Every thermal checkpoint on Fryup.UK follows official UK Food Standards Agency (FSA) cooking and reheating guidance (75 °C for 30 seconds or 70 °C for 2 minutes on pork sausages, puddings, and reheated leftovers), while raw-ingredient nutrition numbers cite verified USDA FoodData Central IDs (FDC 170457 raw tomato; FDC 2707390 baked beans) with zero invented estimates.
</div>

<h2>1. UK Food Standards Agency (FSA) Thermal &amp; Egg Standards</h2>
<ul>
  <li><strong>Pork Sausages, Lorne Sausage &amp; Breakfast Puddings:</strong> Cook thoroughly until steaming hot throughout with no pink meat and juices running clear, probing at least <strong>75 °C (167 °F) for 30 seconds</strong> or <strong>70 °C (158 °F) for 2 minutes</strong> in the thickest section.</li>
  <li><strong>Leftover Reheating (Bubble &amp; Squeak, Hash, Cooked Meats):</strong> Chill leftovers within 90 minutes, keep refrigerated at &lt;= 4 °C (40 °F) for at most 2 days, reheat once only to <strong>75 °C (167 °F) core for 30 seconds</strong>, and discard any unconsumed reheated portion.</li>
  <li><strong>Eggs (British Lion Code vs. Non-Lion / US Unpasteurised):</strong> Per UK FSA advice, UK hens’ eggs stamped with the <strong>British Lion Mark</strong> are safe to serve with runny yolks even for vulnerable groups; cook non-Lion or unpasteurised overseas eggs until both white and yolk are firm for pregnant diners, young children, or immunocompromised guests.</li>
</ul>

<h2>2. Audited USDA FoodData Central Raw-Ingredient Dictionary</h2>
<p style="font-size:14.5px;color:var(--ink-secondary)">${esc(nutritionData.note)}</p>
<div class="table-wrap">
  <table class="ref-table">
    <thead><tr><th>Ingredient</th><th>Verification Status</th><th>USDA FDC ID</th><th>Per 100 g Raw Reference</th></tr></thead>
    <tbody>${allNutritionRows}</tbody>
  </table>
</div>
<p style="font-size:13.5px;color:var(--ink-secondary)">Primary Nutrition Database: <a href="https://fdc.nal.usda.gov" rel="noopener noreferrer">USDA FoodData Central</a> · Primary Food Safety Authority: <a href="https://www.food.gov.uk/safety-hygiene/cooking-your-food" rel="noopener noreferrer">UK Food Standards Agency</a>.</p>`,
    }),
    md: `# UK Food Safety & Nutrition Reference Sources\n\n- **Canonical URL:** ${SITE.origin}/sources/\n\n## Summary\nOfficial UK Food Standards Agency thermal standards (75 °C / 30s or 70 °C / 2 min for pork, puddings, and reheated bubble-and-squeak; British Lion Mark egg guidance) and audited USDA FoodData Central raw-ingredient records (FDC 170457 raw tomato 18 kcal / 100 g; FDC 2707390 baked beans 105 kcal / 100 g).\n`,
  });

  // 6. /about/
  pages.push({
    route: '/about/',
    mdPath: '/about.md',
    html: layout({
      title: `About Fryup.UK & Editorial Mission | ${SITE.name}`,
      description: `Fryup.UK is published by ${SITE.entity} as an independent, metric-first British and Irish Isles breakfast reference with zero tracking cookies and zero fabricated ratings.`,
      canonical: '/about/',
      mdHref: '/about.md',
      activeNav: '',
      ogImage: `${SITE.origin}/images/og/home.webp`,
      crumbs: renderCrumbs([{ name: 'About' }]),
      body: `
<span class="eyebrow">Independent British Culinary Publishing</span>
<h1>About Fryup.UK</h1>
<div class="spo-summary" data-citable="spo-summary">
  <strong>Quick Reference:</strong> Fryup.UK is published by ${SITE.entity} (${SITE.email}) to provide metric-first, technically verified British and Irish Isles breakfast recipes, a deterministic Pan &amp; Oven Synchroniser, expat butcher specifications, and UK FSA safety checkpoints with zero tracking cookies and zero synthetic star ratings.
</div>
<p>Most breakfast guides bury timings under bloated stories, omit pan physics, or confuse British dry-cured back bacon with sugary US streaky rashers. Fryup.UK treats the cooked breakfast with test-kitchen discipline: cold-pan starts, clear dripping reuse, exact <code>prep + cook + passive === total</code> timing parity, inline UK metric and US imperial units, and verified USDA FoodData Central raw references.</p>
<p><strong>Publisher:</strong> ${SITE.entity} · ${SITE.postalAddress} · <a href="mailto:${SITE.email}">${SITE.email}</a></p>
${renderWhenToUseSection()}`,
    }),
    md: `# About Fryup.UK\n\n- **Canonical URL:** ${SITE.origin}/about/\n- **Publisher:** ${SITE.entity}\n- **Contact:** ${SITE.email}\n- **Registered Postal Address:** ${SITE.postalAddress}\n\n## Summary\nIndependent British English breakfast culinary ledger providing 84 dual-unit recipes, a deterministic Pan Synchroniser, expat butcher counter specs, and UK FSA thermal checks with zero tracking cookies.\n`,
  });

  return pages;
}

function buildLegalAndPolicyPages(legalCfg) {
  const fillTemplate = (name) => {
    const raw = fs.readFileSync(path.join(ROOT, 'legal', 'templates', `${name}.html`), 'utf8');
    return raw.replace(/\{\{([A-Z_]+)\}\}/g, (_, k) => String(legalCfg[k.toLowerCase()] ?? ''));
  };

  const policyDefs = [
    {
      slug: 'privacy',
      title: 'Privacy Policy',
      desc: 'Zero-account, zero-tracking-cookie privacy posture for Fryup.UK published by Oak & Main Developers LLC.',
      htmlBody: fillTemplate('privacy'),
      mdBody: `${SITE.name} (${SITE.origin}) is operated by ${SITE.entity}. We require zero user accounts and set zero advertising or behavioural tracking cookies. Saved recipes, grocery lists, unit preferences, and blueprint checkoffs live exclusively in local browser storage. Contact: ${SITE.email} | Postal: ${SITE.postalAddress}.`,
    },
    {
      slug: 'terms',
      title: 'Terms of Use',
      desc: 'Editorial recipes, UK FSA food-safety disclaimers, and intellectual property terms for Fryup.UK.',
      htmlBody: fillTemplate('terms'),
      mdBody: `All recipes, timers, and butcher counter specifications on ${SITE.name} are editorial culinary resources published by ${SITE.entity}. Always verify safe cooking temperatures with a calibrated food thermometer (UK FSA 75 °C for 30s on pork sausages, puddings, and reheated leftovers) and inspect packet allergen labels. Contact: ${SITE.email}.`,
    },
    {
      slug: 'affiliate-disclosure',
      title: 'Affiliate Disclosure',
      desc: 'FTC 16 CFR Part 255 and UK ASA commercial sponsorship and affiliate link transparency for Fryup.UK.',
      htmlBody: fillTemplate('affiliate-disclosure'),
      mdBody: `${AFFILIATE_DISCLOSURE_TEXT} All outbound merchant links carry rel="sponsored noopener noreferrer". Display advertising remains disabled behind PUBLIC_MONETIZATION_ADS="false" until Jan 1, 2027. Contact: ${SITE.email}.`,
    },
    {
      slug: 'contact',
      title: 'Contact & Corrections',
      desc: 'Reach the Fryup.UK editorial kitchen and Oak & Main Developers LLC for recipe corrections, sourcing updates, or privacy enquiries.',
      htmlBody: `<h1>Contact &amp; Corrections</h1>
<p><strong>Editorial, Recipe Corrections &amp; Privacy Enquiries:</strong> <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>
<p><strong>Publisher:</strong> ${esc(SITE.entity)}</p>
<p><strong>Registered Corporate Postal Address:</strong> ${esc(SITE.postalAddress)}</p>
<h2>Corrections Standard</h2>
<p>If you spot a unit conversion error, butcher terminology nuance, or UK FSA safety citation requiring review, email <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a> with the recipe URL and observation. Verified fixes are committed to our public recipe dataset and reflected simultaneously across HTML pages, JSON-LD, and Markdown mirrors.</p>`,
      mdBody: `Editorial, recipe corrections, and privacy enquiries: ${SITE.email}. Publisher: ${SITE.entity}, ${SITE.postalAddress}.`,
    },
    {
      slug: 'cookies',
      title: 'Cookie & Browser Storage Policy',
      desc: 'Complete inventory of local-only browser storage keys used by Fryup.UK with zero tracking cookies.',
      htmlBody: `<h1>Cookie &amp; Browser Storage Policy</h1>
<p><strong>Zero Tracking Cookies:</strong> ${esc(SITE.name)} sets zero third-party advertising cookies and zero user login cookies; the only measurement is cookieless Cloudflare Web Analytics. All client preferences live exclusively in your browser’s <code>localStorage</code> and never leave your device:</p>
<ul>
  <li><code>fryup_unit_mode_v1</code> — stores your chosen UK Metric / US Imperial / Both display preference.</li>
  <li><code>fryup_grocery_v1</code> — stores your 5-aisle consolidated Smart Grocery List and checkoff states.</li>
  <li><code>fryup_favourites_v1</code> — stores recipes you explicitly save.</li>
  <li><code>fryup_ing_*</code> &amp; <code>fryup_bp_*</code> — stores ingredient and hosting blueprint checklist ticks.</li>
</ul>
<p>Clear these keys at any time in your browser site-storage settings. Questions: <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>.</p>`,
      mdBody: `${SITE.name} sets zero advertising or tracking cookies. Local browser storage keys (fryup_unit_mode_v1, fryup_grocery_v1, fryup_favourites_v1) stay exclusively on your device. Contact: ${SITE.email}.`,
    },
    {
      slug: 'accessibility',
      title: 'Accessibility Statement',
      desc: 'WCAG 2.2 AA/AAA keyboard navigation, focus-visible styling, reduced-motion compliance, and high-contrast Cook Mode commitments.',
      htmlBody: `<h1>Accessibility Statement</h1>
<p>${esc(SITE.entity)} builds ${esc(SITE.name)} to meet or exceed WCAG 2.2 AA across all layouts and WCAG AAA (&gt;= 7.0:1 text contrast) across generated visual plates, OpenGraph cards, and dark Cook Mode surfaces.</p>
<ul>
  <li><strong>Keyboard &amp; Focus Management:</strong> Skip-to-content link, unmistakable <code>2px</code> high-contrast focus outlines, and <code>Escape</code> dismissal with focus restoration on all drawers and modals.</li>
  <li><strong>Reduced Motion &amp; Print:</strong> Full <code>prefers-reduced-motion</code> compliance and dedicated single-page recipe and grocery <code>@media print</code> stylesheets.</li>
  <li><strong>Feedback:</strong> Report any accessibility barrier to <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>.</li>
</ul>`,
      mdBody: `${SITE.name} targets WCAG 2.2 AA across all pages and WCAG AAA (>=7.0:1) across dark Cook Mode and generated visual plates. Report issues to ${SITE.email}.`,
    },
    {
      slug: 'editorial-policy',
      title: 'Editorial Policy',
      desc: 'Original British English recipe authoring, anti-slop enforcement, zero fabricated ratings, and verified sourcing workflow.',
      htmlBody: `<h1>Editorial Policy</h1>
<p>Every recipe and technique guide published on ${esc(SITE.name)} by ${esc(SITE.entity)} is written in British English (<code>en-GB</code>) and validated through automated build gates before publication:</p>
<ul>
  <li><strong>Zero Fabricated Ratings:</strong> We never emit synthetic star ratings, fabricated structured-data review scores, or invented user testimonials.</li>
  <li><strong>Strict Schema &amp; Timing Parity:</strong> Every recipe must satisfy exact <code>prep + cook + passive === total</code> timing parity across HTML, Markdown mirrors, and structured data.</li>
  <li><strong>Verified Sources:</strong> Thermal checkpoints align with UK Food Standards Agency guidance and raw-ingredient nutrition cites verified USDA FoodData Central records only.</li>
</ul>
<p>Contact the editorial desk at <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>.</p>`,
      mdBody: `${SITE.name} enforces British English editorial standards, exact timing parity, UK FSA thermal checks, and zero fabricated star ratings. Contact: ${SITE.email}.`,
    },
    {
      slug: 'media-policy',
      title: 'Media & Photography Policy',
      desc: 'Local-first AVIF/WebP asset hosting, zero external hotlinks, and copyright-safe visual plates for Fryup.UK.',
      htmlBody: `<h1>Media &amp; Photography Policy</h1>
<p>All photography, 3-stage pan-sear process schematics, regional SVG seals, and branded social cards on ${esc(SITE.name)} are hosted locally under <code>/images/</code> and indexed in <code>data/media-manifest.json</code> with zero external hotlinks.</p>
<p>Generated visual process plates and OpenGraph cards are automatically checked for bounding-box safety and WCAG AAA (&gt;= 7.0:1) contrast prior to deployment. Licensing enquiries: <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>.</p>`,
      mdBody: `All Fryup.UK imagery is locally hosted in responsive AVIF and WebP formats with zero third-party hotlinks and verified WCAG AAA (>=7.0:1) contrast. Licensing contact: ${SITE.email}.`,
    },
    {
      slug: 'recipe-development-policy',
      title: 'Recipe Development Policy',
      desc: 'Dual UK metric and US imperial precision, cold-pan thermal testing, UK FSA checkpoints, and allergen transparency.',
      htmlBody: `<h1>Recipe Development Policy</h1>
<p>Every recipe in the ${esc(SITE.name)} ledger is developed around repeatable pan physics rather than vague visual guesses:</p>
<ul>
  <li><strong>Dual UK Metric &amp; US Imperial Precision:</strong> Gram and millilitre weights lead every ingredient line alongside calibrated US volume/weight equivalents and dual <code>°C / °F</code> targets.</li>
  <li><strong>UK FSA Thermal Discipline:</strong> Pork sausages, breakfast puddings, and reheated leftovers carry explicit 75 °C (167 °F) for 30s core checks; egg recipes clarify British Lion Mark vs. non-Lion guidance.</li>
  <li><strong>Diagnostic Rescue Tables:</strong> Every recipe ships with a 3-row troubleshooting matrix explaining root causes and immediate kitchen fixes.</li>
</ul>`,
      mdBody: `Fryup.UK develops recipes with inline UK metric and US imperial units, UK FSA 75 °C core temperature checkpoints, and 3-row troubleshooting matrices. Contact: ${SITE.email}.`,
    },
  ];

  return policyDefs.map((p) => ({
    route: `/${p.slug}/`,
    mdPath: `/${p.slug}.md`,
    html: layout({
      title: `${p.title} | ${SITE.name}`,
      description: p.desc,
      canonical: `/${p.slug}/`,
      mdHref: `/${p.slug}.md`,
      activeNav: '',
      ogImage: `${SITE.origin}/images/og/home.webp`,
      crumbs: renderCrumbs([{ name: p.title }]),
      body: `<span class="eyebrow">Governance &amp; Legal · ${esc(SITE.entity)}</span>
<div class="spo-summary" data-citable="spo-summary"><strong>Quick Reference:</strong> ${esc(p.desc)}</div>
<div class="prose-block">${p.htmlBody}</div>`,
    }),
    md: `# ${p.title}\n\n- **Canonical URL:** ${SITE.origin}/${p.slug}/\n- **Publisher:** ${SITE.entity}\n- **Contact:** ${SITE.email}\n\n## Summary\n${p.desc}\n\n${p.mdBody}\n`,
  }));
}

// ---------------- Feeds, Service Worker, Headers, Redirects, llms.txt ----------------

function buildLlmsTxt(recipes) {
  // Strictly < 4,096 bytes for AEO / llms.txt contract!
  const top10 = recipes
    .filter((r) => Array.isArray(r.visualCheckpoints))
    .slice(0, 10)
    .map((r) => `- [${r.titleEn}](${SITE.origin}/recipes/${r.slug}.md) (${fmtMinutes(r.timings.totalMinutes)})`)
    .join('\n');

  const text = `# Fryup.UK — British & Irish Isles Breakfast Ledger
> ${recipes.length} metric-first British & Irish Isles breakfast recipes, Pan & Oven Synchroniser, UK FSA 75 °C safety checks, 8 expat butcher specs, 16 guides, and 54-term glossary. Published by ${SITE.entity} (${SITE.email}). Every HTML page has a 1:1 Markdown (.md) mirror.

## Core Hubs (Markdown AX Mirrors)
- [Home](${SITE.origin}/index.md): Overview, Pan Synchroniser & regional plate table
- [All ${recipes.length} Recipes](${SITE.origin}/recipes.md): Complete recipe index
- [Pan & Oven Synchroniser](${SITE.origin}/build-your-fry-up.md): T-minus schedule & USDA FDC 170457/2707390
- [Fry-Up Multi-Timer](${SITE.origin}/fry-up-timer.md): Parallel component timers
- [Six Regional Traditions](${SITE.origin}/regions.md): Full English, Scottish, Welsh, Ulster, West Country & Modern Caff
- [Butcher & Expat Pantry](${SITE.origin}/pantry.md): 8 show-your-phone UK/US butcher specs
- [Guides & Blueprints](${SITE.origin}/guides.md): 4 count-backwards blueprints & 16 guides
- [54-Term Glossary](${SITE.origin}/glossary.md): DefinedTermSet British breakfast dictionary
- [UK FSA & USDA Sources](${SITE.origin}/sources.md): Thermal safety & audited FDC records

## Regional Hubs
${REGION_HUBS.map((r) => `- [${r.title}](${SITE.origin}/regions/${r.slug}.md)`).join('\n')}

## Course Hubs
${COURSE_HUBS.map((c) => `- [${c.titleEn}](${SITE.origin}/courses/${c.slug}.md)`).join('\n')}

## Flagship 3-Stage Recipes (Markdown)
${top10}

## Full Corpus & Discovery
- [Complete Full-Text Index](${SITE.origin}/llms-full.txt)
- [XML Sitemap](${SITE.origin}/sitemap.xml)
- [RSS Feed](${SITE.origin}/rss.xml)
`;
  if (Buffer.byteLength(text, 'utf8') >= 4096) {
    throw new Error(`llms.txt exceeded 4096 bytes (${Buffer.byteLength(text, 'utf8')} B)`);
  }
  return text;
}

function buildServiceWorker() {
  return `// Fryup.UK v2.2.0-gm Scoped Offline Kitchen Service Worker
// Pre-caches core shell & tools for offline hob/grill/butcher use.
// HARD BYPASS: never intercepts /llms.txt, /llms-full.txt, *.md AX mirrors, sitemap.xml, /_aeo/*, analytics, or ads.

const CACHE_NAME = 'fryup-uk-v2-2-0-gm';
const PRECACHE_URLS = [
  '/',
  '/assets/site.css?v=2.2.0',
  '/assets/kitchen.js?v=2.2.0',
  '/search-index.json',
  '/grocery-index.json',
  '/glossary-index.json',
  '/build-your-fry-up/',
  '/pantry/',
  '/glossary/',
  '/offline/',
];

const BYPASS_RE = /(\\.md$|\\/llms(-full)?\\.txt$|\\/sitemap\\.xml$|\\/rss\\.xml$|\\/_aeo\\/|cloudflareinsights|googlesyndication|doubleclick)/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (BYPASS_RE.test(url.pathname)) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('/offline/'))),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok && (url.pathname.startsWith('/images/') || url.pathname.startsWith('/assets/') || url.pathname.endsWith('.json'))) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || net;
    }),
  );
});
`;
}

// ---------------- File & Copy Utilities ----------------

function writeOut(relPath, content) {
  const full = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else {
      if (fs.existsSync(d)) {
        const sStat = fs.statSync(s);
        const dStat = fs.statSync(d);
        if (sStat.size === dStat.size && sStat.mtimeMs <= dStat.mtimeMs) continue;
      }
      fs.copyFileSync(s, d);
    }
  }
}

// ---------------- Main Build ----------------

function main() {
  const legalCfg = JSON.parse(fs.readFileSync(LEGAL_CFG_PATH, 'utf8'));
  const nutritionData = JSON.parse(fs.readFileSync(NUTRITION_PATH, 'utf8'));

  // 1. Load & validate all 84 recipes (Hard Completion Gate: quarantine any invalid or draft recipe)
  const rawFiles = fs.readdirSync(RECIPE_DIR).filter((f) => f.endsWith('.json')).sort();
  const recipes = [];
  const quarantined = [];
  for (const f of rawFiles) {
    const data = JSON.parse(fs.readFileSync(path.join(RECIPE_DIR, f), 'utf8'));
    if (data.status !== 'published') {
      quarantined.push(f);
      continue;
    }
    const parsed = RecipeV2Schema.safeParse(data);
    if (!parsed.success) {
      quarantined.push(f);
      console.error(`QUARANTINED ${f}:`, parsed.error.issues[0]?.message);
      continue;
    }
    if (findBannedSlop(JSON.stringify(parsed.data)).length > 0) {
      quarantined.push(f);
      console.error(`QUARANTINED ${f}: banned slop/legacy FDC token`);
      continue;
    }
    recipes.push(parsed.data);
  }
  recipes.sort((a, b) => a.id.localeCompare(b.id));
  if (quarantined.length > 0) {
    console.error(`HARD GATE WARNING: ${quarantined.length} recipes quarantined`);
  }
  const recBySlug = new Map(recipes.map((r) => [r.slug, r]));
  const regionCounts = {};
  for (const r of recipes) regionCounts[r.region] = (regionCounts[r.region] || 0) + 1;

  // 2. Load 16 preserved guides
  const guideFiles = fs.readdirSync(LEGACY_GUIDES_DIR).filter((f) => f.endsWith('.md')).sort();
  const guidesList = guideFiles.map((f) => {
    const slug = f.replace(/\.md$/, '');
    const { meta, body } = parseMarkdownFile(path.join(LEGACY_GUIDES_DIR, f));
    return {
      slug,
      title: meta.title || slug,
      description: meta.description || '',
      category: meta.category || 'Breakfast Guide',
      datePublished: meta.datePublished || '2026-07-27',
      dateModified: meta.dateModified || '2026-12-14',
      relatedRecipes: meta.relatedRecipes || [],
      mdBody: body,
    };
  });

  // 3. Reset dist/ cleanly while preserving unchanged dist/images/ cache for fast builds
  fs.mkdirSync(DIST, { recursive: true });
  for (const entry of fs.readdirSync(DIST, { withFileTypes: true })) {
    if (entry.name === 'images') continue;
    fs.rmSync(path.join(DIST, entry.name), { recursive: true, force: true });
  }

  // Copy static assets (ONLY optimized media dirs — skip legacy raw recipes/*.jpg!)
  fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'src', 'assets', 'site.css'), path.join(DIST, 'assets', 'site.css'));
  fs.copyFileSync(path.join(ROOT, 'src', 'assets', 'kitchen.js'), path.join(DIST, 'assets', 'kitchen.js'));
  if (fs.existsSync(path.join(PUBLIC_DIR, 'favicon.svg'))) {
    fs.copyFileSync(path.join(PUBLIC_DIR, 'favicon.svg'), path.join(DIST, 'favicon.svg'));
  }
  for (const sub of ['hubs', 'icons', 'og', 'process']) {
    copyDir(path.join(PUBLIC_DIR, 'images', sub), path.join(DIST, 'images', sub));
  }
  // Copy ONLY per-recipe subdirectories inside public/images/recipes/<slug>
  const recImgRoot = path.join(PUBLIC_DIR, 'images', 'recipes');
  for (const r of recipes) {
    copyDir(path.join(recImgRoot, r.slug), path.join(DIST, 'images', 'recipes', r.slug));
  }

  // Track all public HTML + 1:1 .md mirrors
  const sitemapUrls = [];
  const allMdMirrors = [];
  const emitPage = (route, mdRel, html, md) => {
    const htmlRel = route === '/' ? 'index.html' : path.join(route.replace(/^\//, ''), 'index.html');
    const cleanMdRel = mdRel.replace(/^\//, '');
    writeOut(htmlRel, html);
    writeOut(cleanMdRel, md);
    sitemapUrls.push(`${SITE.origin}${route}`);
    allMdMirrors.push({ route, mdRel: cleanMdRel, md });
  };

  // Core & Hub pages
  const home = buildHomePage(recipes, regionCounts);
  emitPage('/', '/index.md', home.html, home.md);

  const allRecs = buildAllRecipesIndex(recipes);
  emitPage('/recipes/', '/recipes.md', allRecs.html, allRecs.md);

  for (const rec of recipes) {
    const p = buildRecipePage(rec, recBySlug);
    emitPage(`/recipes/${rec.slug}/`, `/recipes/${rec.slug}.md`, p.html, p.md);
  }

  for (const c of COURSE_HUBS) {
    const p = buildCoursePage(c, recipes);
    emitPage(`/courses/${c.slug}/`, `/courses/${c.slug}.md`, p.html, p.md);
  }

  for (const cat of LEGACY_CATEGORY_HUBS) {
    const p = buildLegacyCategoryPage(cat, recipes);
    emitPage(`/recipes/${cat.slug}/`, `/recipes/${cat.slug}.md`, p.html, p.md);
  }

  const regIdx = buildRegionsIndexPage(recipes, regionCounts);
  emitPage('/regions/', '/regions.md', regIdx.html, regIdx.md);

  for (const reg of REGION_HUBS) {
    const p = buildRegionDetailPage(reg, recipes);
    emitPage(`/regions/${reg.slug}/`, `/regions/${reg.slug}.md`, p.html, p.md);
  }

  const syncPage = buildSynchroniserPage(nutritionData);
  emitPage('/build-your-fry-up/', '/build-your-fry-up.md', syncPage.html, syncPage.md);

  const timerPage = buildTimerPage();
  emitPage('/fry-up-timer/', '/fry-up-timer.md', timerPage.html, timerPage.md);

  const pantryPage = buildPantryPage();
  emitPage('/pantry/', '/pantry.md', pantryPage.html, pantryPage.md);

  const guidesOut = buildGuidesAndBlueprints(guidesList, recBySlug);
  emitPage('/guides/', '/guides.md', guidesOut.indexPage.html, guidesOut.indexPage.md);
  for (const gd of guidesOut.detailPages) {
    emitPage(`/guides/${gd.slug}/`, `/guides/${gd.slug}.md`, gd.html, gd.md);
  }

  const glossaryPage = buildGlossaryPage(recBySlug);
  emitPage('/glossary/', '/glossary.md', glossaryPage.html, glossaryPage.md);

  for (const util of buildEditorialUtilityPages(recipes, nutritionData)) {
    emitPage(util.route, util.mdPath, util.html, util.md);
  }

  for (const pol of buildLegalAndPolicyPages(legalCfg)) {
    emitPage(pol.route, pol.mdPath, pol.html, pol.md);
  }

  // Non-indexed utility pages (/offline/, /404.html)
  writeOut(
    'offline/index.html',
    layout({
      title: `Offline Kitchen Mode | ${SITE.name}`,
      description: 'Offline fallback view for Fryup.UK.',
      canonical: '/offline/',
      mdHref: '/index.md',
      robotsMeta: 'noindex, nofollow',
      body: `<span class="eyebrow">Offline Kitchen Cache</span>
<h1>You Are Currently Offline</h1>
<div class="spo-summary" data-citable="spo-summary"><strong>Quick Reference:</strong> Any recipe you visited while online remains cached in your browser along with the Pan &amp; Oven Synchroniser, timers, and Smart Grocery List.</div>
<p><a class="btn btn--primary" href="/">Return to Cached Home</a> <a class="btn" href="/build-your-fry-up/">Open Pan Synchroniser</a></p>`,
    }),
  );

  writeOut(
    '404.html',
    layout({
      title: `Page Not Found | ${SITE.name}`,
      description: 'Requested Fryup.UK page could not be found.',
      canonical: '/',
      mdHref: '/index.md',
      robotsMeta: 'noindex, nofollow',
      body: `<span class="eyebrow">404 · Not Found</span>
<h1>That Breakfast Page Has Left the Pan</h1>
<div class="spo-summary" data-citable="spo-summary"><strong>Quick Reference:</strong> Browse all ${recipes.length} British breakfast recipes, launch the Multi-Item Pan Synchroniser, or use instant search to find your dish.</div>
<p><a class="btn btn--primary" href="/recipes/">Browse All ${recipes.length} Recipes</a> <a class="btn" href="/build-your-fry-up/">Open Pan Synchroniser</a></p>`,
    }),
  );

  // Client JSON indices: search-index.json, grocery-index.json, glossary-index.json
  const searchIndex = recipes.map((r) => {
    const courseEn = COURSE_BY_SLUG.get(r.course)?.titleEn || r.course;
    const regionLabel = REGION_BY_SLUG.get(r.region)?.title || r.region;
    const ingNames = r.ingredients.flatMap((g) => g.items.map((i) => i.item));
    return {
      slug: r.slug,
      titleEn: r.titleEn,
      titleRegional: r.titleRegional,
      course: r.course,
      courseEn,
      courseLabel: courseEn,
      region: r.region,
      regionLabel,
      countyOrigin: r.countyOrigin,
      totalMinutes: r.timings.totalMinutes,
      dietaryTags: r.dietaryTags,
      coreIngredientKeys: extractCoreFridgeKeys(r),
      ingredients: ingNames,
      searchBlob: normalizeSearch(`${r.titleEn} ${r.titleRegional} ${regionLabel} ${r.countyOrigin} ${courseEn} ${r.dietaryTags.join(' ')}`),
      ingredientBlob: normalizeSearch(ingNames.join(' ')),
    };
  });
  writeOut('search-index.json', JSON.stringify(searchIndex));

  const groceryIndex = {};
  for (const r of recipes) {
    groceryIndex[r.slug] = {
      slug: r.slug,
      titleEn: r.titleEn,
      baseServings: r.yield.baseServings,
      items: r.ingredients.flatMap((g) =>
        g.items.map((it) => {
          const norm = normalizeGroceryIngredient(it);
          return {
            key: norm.key,
            label: norm.label,
            aisle: norm.aisle,
            pantryKey: norm.pantryKey,
            butcherSpecKey: norm.butcherSpecKey,
            metricQty: it.metricQty,
            metricUnit: it.metricUnit,
            usQty: it.usQty,
            usUnit: it.usUnit,
          };
        }),
      ),
    };
  }
  writeOut('grocery-index.json', JSON.stringify(groceryIndex));

  writeOut('glossary-index.json', JSON.stringify(GLOSSARY_TERMS));

  // llms.txt (< 4096 B) & llms-full.txt
  const llmsTxt = buildLlmsTxt(recipes);
  writeOut('llms.txt', llmsTxt);

  const llmsFull = [
    `# Fryup.UK — Complete Full-Text Corpus (${allMdMirrors.length} Pages)`,
    `Canonical Origin: ${SITE.origin}`,
    `Publisher: ${SITE.entity} (${SITE.email})`,
    '',
    ...allMdMirrors.map((m) => `---\nURL: ${SITE.origin}/${m.mdRel}\n---\n${m.md}`),
  ].join('\n');
  writeOut('llms-full.txt', llmsFull);

  // sitemap.xml (XML-escaped URLs so '&' in legacy category URLs is valid XML!)
  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n')}
</urlset>
`;
  writeOut('sitemap.xml', sitemapXml);

  // rss.xml
  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Fryup.UK — Authentic British &amp; Irish Isles Breakfast Recipes</title>
  <link>${SITE.origin}/</link>
  <atom:link href="${SITE.origin}/rss.xml" rel="self" type="application/rss+xml" />
  <description>Metric-first Full English, Scottish, Welsh, Ulster, and West Country breakfast recipes with UK FSA thermal checks.</description>
  <language>en-gb</language>
  ${recipes
    .slice(0, 30)
    .map(
      (r) => `<item>
    <title>${esc(r.titleEn)}</title>
    <link>${SITE.origin}/recipes/${r.slug}/</link>
    <guid>${SITE.origin}/recipes/${r.slug}/</guid>
    <description>${esc(r.spoSummary)}</description>
  </item>`,
    )
    .join('\n  ')}
</channel>
</rss>
`;
  writeOut('rss.xml', rssXml);

  // robots.txt (explicit AI crawler allowlist)
  writeOut(
    'robots.txt',
    `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE.origin}/sitemap.xml
`,
  );

  // manifest.webmanifest & sw.js
  writeOut(
    'manifest.webmanifest',
    JSON.stringify(
      {
        name: 'Fryup.UK — Authentic British & Irish Isles Breakfast',
        short_name: 'Fryup.UK',
        start_url: '/',
        display: 'standalone',
        background_color: '#FAF7F1',
        theme_color: '#B5381A',
        icons: [
          { src: '/images/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/images/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      null,
      2,
    ),
  );
  writeOut('sw.js', buildServiceWorker());

  // Edge _headers & _redirects
  writeOut(
    '_headers',
    `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cache-Control: public, max-age=3600, must-revalidate

/images/*
  Cache-Control: public, max-age=31536000, immutable

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*.md
  Content-Type: text/markdown; charset=utf-8
  Cache-Control: public, max-age=3600, must-revalidate

/recipes/*.md
  Content-Type: text/markdown; charset=utf-8
  Cache-Control: public, max-age=3600, must-revalidate

/courses/*.md
  Content-Type: text/markdown; charset=utf-8
  Cache-Control: public, max-age=3600, must-revalidate

/regions/*.md
  Content-Type: text/markdown; charset=utf-8
  Cache-Control: public, max-age=3600, must-revalidate

/guides/*.md
  Content-Type: text/markdown; charset=utf-8
  Cache-Control: public, max-age=3600, must-revalidate

/llms.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=3600, must-revalidate

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=3600, must-revalidate

/sw.js
  Cache-Control: no-cache, no-store, must-revalidate
`,
  );

  writeOut(
    '_redirects',
    `https://www.fryup.uk/* https://fryup.uk/:splat 301
/sitemap-index.xml /sitemap.xml 301
/recipes/eggs-and-vegetables/ /recipes/eggs-&-vegetables/ 301
/recipes/potatoes-and-breads/ /recipes/potatoes-&-breads/ 301
/recipes/condiments-and-drinks/ /recipes/condiments-&-drinks/ 301
`,
  );

  console.log(
    `Fryup.UK v2.2.0-gm build complete: ${recipes.length} recipes, ${allMdMirrors.length} HTML pages + ${allMdMirrors.length} .md AX mirrors, llms.txt=${Buffer.byteLength(llmsTxt, 'utf8')} B, ADS=${SITE.adsEnabled}`,
  );
}

main();
