// Recipe JSON-LD builder shared by scripts/build.mjs and the CI unit test (tests/unit/recipe-jsonld.test.mjs).
// Every field maps from data the recipe already holds in src/data/recipes/<slug>.json; nothing is estimated or invented.

import { formatIsoDuration } from '../../src/schemas/recipe.ts';
import { EGG_SAFETY_RULE } from '../../src/data/guides.ts';
import { COURSE_BY_SLUG, REGION_BY_SLUG, SITE, fmtDualIngredient } from './templates.mjs';

export function buildRecipeIngredientLines(rec) {
  return rec.ingredients.flatMap((g) =>
    g.items.map((it) => `${fmtDualIngredient(it)} ${it.item}${it.prepNote ? `, ${it.prepNote}` : ''}`),
  );
}

export function buildRecipeJsonLd(rec) {
  const courseMeta = COURSE_BY_SLUG.get(rec.course);
  const regionMeta = REGION_BY_SLUG.get(rec.region);
  const url = `${SITE.origin}/recipes/${rec.slug}/`;

  // Strict JSON-LD Timing Parity: prepTime includes passiveMinutes so prep + cook === total to the exact minute!
  // Zero fabricated AggregateRating, ratingValue, reviewCount, or estimated per-plate nutrition.
  const jsonLdPrepMinutes = rec.timings.prepMinutes + rec.timings.passiveMinutes;
  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: rec.titleEn,
    alternateName: rec.titleRegional,
    description: rec.spoSummary,
    inLanguage: 'en-GB',
    // 16x9 hero, 4x3 card and 1x1 square plates are the three aspect ratios Google's Recipe guidance asks for.
    image: [
      `${SITE.origin}${rec.media.hero16x9Webp}`,
      `${SITE.origin}${rec.media.card4x3Webp}`,
      `${SITE.origin}${rec.media.square1x1}`,
    ],
    author: { '@type': 'Organization', name: `${SITE.name} — ${SITE.entity}`, url: SITE.origin },
    publisher: { '@type': 'Organization', name: SITE.entity, url: SITE.origin },
    datePublished: rec.datePublished,
    dateModified: rec.dateModified,
    recipeCuisine: 'British',
    recipeCategory: courseMeta.titleEn,
    keywords: `${rec.titleEn}, ${rec.titleRegional}, ${regionMeta.title}, ${rec.countyOrigin}, British breakfast, fry-up`,
    recipeYield: `${rec.yield.baseServings} ${rec.yield.unitLabel}`,
    prepTime: formatIsoDuration(jsonLdPrepMinutes),
    cookTime: formatIsoDuration(rec.timings.cookMinutes),
    totalTime: formatIsoDuration(rec.timings.totalMinutes),
    recipeIngredient: buildRecipeIngredientLines(rec),
    recipeInstructions: rec.steps.map((s) => ({
      '@type': 'HowToStep',
      position: s.stepNumber,
      name: s.phaseTitle,
      text: `${s.instruction} Visual/sensory cue: ${s.sensoryCue}${s.stepNumber === 1 && rec.fsaSafety.coreTempRule.includes(EGG_SAFETY_RULE) ? ` Egg safety: ${EGG_SAFETY_RULE}` : ''}`,
      url: `${url}#step-${s.stepNumber}`,
    })),
    mainEntityOfPage: url,
  };
}
