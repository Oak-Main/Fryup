// Strict Zod Recipe Schema, Deterministic Timing Parity Math, UK FSA Safety Enforcement
// & Build-Enforced Anti-Slop Ban List for Fryup.UK (v2.2.0-gm).

import { z } from 'zod';

export const BANNED_SLOP_PATTERNS = [
  /\bdelve\b/i,
  /\bculinary journey\b/i,
  /\bsymphony of flavo(?:u)?rs\b/i,
  /\btantalize\b/i,
  /\btantalise\b/i,
  /\btaste buds\b/i,
  /\bmouthwatering\b/i,
  /\belevate your\b/i,
  /\bbursting with flavo(?:u)?r\b/i,
  /\bnestled\b/i,
  /\btestament to\b/i,
  /\bgame-changer\b/i,
  /\blook no further\b/i,
  /\btapestry of\b/i,
  /\bembark on\b/i,
  /\bcrowd-pleaser\b/i,
  /\bheavenly\b/i,
  /\bto die for\b/i,
  /\bsecret weapon\b/i,
  /\bexplosion of flavo(?:u)?r\b/i,
  /\bCore Component Item\b/i,
  /\b170368\b/,
  /\b2508470\b/,
];

export function findBannedSlop(text) {
  const hits = [];
  for (const rx of BANNED_SLOP_PATTERNS) {
    if (rx.test(text)) hits.push(rx.source);
  }
  return hits;
}

export function wordCount(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function formatIsoDuration(totalMinutes) {
  const m = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  if (hrs > 0 && rem > 0) return `PT${hrs}H${rem}M`;
  if (hrs > 0) return `PT${hrs}H`;
  return `PT${rem}M`;
}

export const COURSE_SLUGS = [
  'sausages-bacon-and-puddings',
  'eggs-and-dairy',
  'griddle-breads-farls-and-scones',
  'potatoes-hash-and-bubble-and-squeak',
  'beans-tomatoes-mushrooms-and-sauces',
  'complete-regional-plates-and-brews',
];

export const LEGACY_CATEGORY_SLUGS = [
  'full-plates',
  'proteins',
  'eggs-&-vegetables',
  'potatoes-&-breads',
  'modern-fry-ups',
  'condiments-&-drinks',
];

export const REGION_SLUGS = [
  'full-english',
  'full-scottish',
  'full-welsh',
  'ulster-fry',
  'west-country-and-cornish',
  'vegetarian-vegan-and-modern-caff',
];

export const IngredientItemSchema = z.object({
  metricQty: z.number().positive(),
  metricUnit: z.string().min(1),
  usQty: z.number().positive(),
  usUnit: z.string().min(1),
  item: z.string().min(2),
  prepNote: z.string().optional().default(''),
  pantryKey: z.string().optional().default(''),
  scalable: z.boolean().optional().default(true),
});

export const IngredientGroupSchema = z.object({
  group: z.string().optional().default(''),
  items: z.array(IngredientItemSchema).min(1),
});

export const StepSchema = z.object({
  stepNumber: z.number().int().positive(),
  phaseTitle: z.string().min(2),
  instruction: z.string().min(18),
  timerMinutes: z.number().positive().optional(),
  sensoryCue: z.string().min(10),
});

export const TemperatureSchema = z.object({
  label: z.string().min(2),
  celsius: z.number(),
  fanCelsius: z.number().optional(),
  fahrenheit: z.number(),
  note: z.string().optional().default(''),
});

export const TroubleshootingRowSchema = z.object({
  symptom: z.string().min(6),
  rootCause: z.string().min(10),
  immediateFix: z.string().min(12),
});

export const VisualCheckpointSchema = z.object({
  stageNumber: z.number().int().min(1).max(3),
  stageLabel: z.string().min(4).max(52),
  tempC: z.number(),
  tempF: z.number(),
  textureCue: z.string().min(16).max(160),
  imageAvif: z.string().startsWith('/images/process/'),
  imageWebp: z.string().startsWith('/images/process/'),
  alt: z.string().min(16),
});

export const PlateSystemSchema = z.object({
  anchorRole: z.string().min(12),
  starchSlug: z.string().min(2),
  starchNote: z.string().min(12),
  acidVegSlug: z.string().min(2),
  acidVegNote: z.string().min(12),
  brewSauceSlug: z.string().min(2),
  brewSauceNote: z.string().min(12),
  combinedPrepOrder: z.array(z.string().min(12)).min(3).max(6),
});

export const FsaSafetySchema = z.object({
  requiresPorkCoreTemp: z.boolean(),
  requiresEggGuidance: z.boolean(),
  requiresReheatRule: z.boolean().optional().default(false),
  coreTempRule: z.string().min(14),
  storageAndReheatRule: z.string().min(18),
});

export const RecipeV2Schema = z
  .object({
    id: z.string().regex(/^\d{3}$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    status: z.enum(['published', 'draft']),
    titleEn: z.string().min(3),
    titleRegional: z.string().min(2),
    pronunciationEn: z.string().min(3),
    speechLang: z.literal('en-GB'),
    etymologyNote: z
      .string()
      .min(24)
      .refine((v) => wordCount(v) >= 10 && wordCount(v) <= 36, 'etymologyNote must be 10-36 words'),
    spoSummary: z.string().min(65).max(560),
    headnote: z
      .string()
      .refine((v) => wordCount(v) >= 85 && wordCount(v) <= 150, 'headnote must be ~90-140 words (85-150 bounds)'),
    course: z.enum(COURSE_SLUGS),
    legacyCategory: z.enum(LEGACY_CATEGORY_SLUGS),
    region: z.enum(REGION_SLUGS),
    countyOrigin: z.string().min(3),
    difficulty: z.enum(['Easy', 'Moderate', 'Involved']),
    dietaryTags: z.array(z.string()).default([]),
    allergens: z.array(z.string()).default([]),
    timings: z.object({
      prepMinutes: z.number().int().min(0),
      cookMinutes: z.number().int().min(0),
      passiveMinutes: z.number().int().min(0).default(0),
      totalMinutes: z.number().int().positive(),
    }),
    temperatures: z.array(TemperatureSchema).min(1),
    yield: z.object({
      baseServings: z.number().positive(),
      unitLabel: z.string().min(2),
      portionSizeMetric: z.string().min(2),
      portionSizeUs: z.string().min(2),
      scaleMultipliers: z.tuple([z.literal(0.5), z.literal(1), z.literal(2), z.literal(3)]),
    }),
    ingredients: z.array(IngredientGroupSchema).min(1),
    steps: z.array(StepSchema).min(2),
    troubleshooting: z.array(TroubleshootingRowSchema).min(3).max(5),
    chefTips: z.array(z.string().min(20)).min(2).max(5),
    fsaSafety: FsaSafetySchema,
    plateSystem: PlateSystemSchema.optional(),
    butcherSpecKey: z.string().optional(),
    visualCheckpoints: z.array(VisualCheckpointSchema).length(3).optional(),
    pairedRecipeSlugs: z.array(z.string()).min(2).max(4),
    substitutionLimits: z.object({
      validExpatSubs: z.string().min(20),
      structuralBreakers: z.string().min(20),
    }),
    media: z.object({
      hero16x9: z.string().startsWith('/images/recipes/'),
      hero16x9Webp: z.string().startsWith('/images/recipes/'),
      card4x3: z.string().startsWith('/images/recipes/'),
      card4x3Webp: z.string().startsWith('/images/recipes/'),
      square1x1: z.string().startsWith('/images/recipes/'),
      ogCard: z.string().startsWith('/images/og/'),
      width: z.literal(1200),
      height: z.literal(675),
      alt: z.string().min(18),
      license: z.string().min(3),
      creator: z.string().min(2),
      sourceUrl: z.string().min(1),
      attributionRequired: z.boolean(),
      attributionText: z.string().optional().default(''),
    }),
    datePublished: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    dateModified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .superRefine((rec, ctx) => {
    // No reviewed free-from evidence is stored in this schema. Silence is not evidence.
    if (rec.dietaryTags.some((tag) => /(?:gluten|wheat|milk|dairy|egg|nut|soya?)[\s-]*free\b/i.test(tag))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['dietaryTags'], message: 'Unsupported free-from badge' });
    }
    const items = rec.ingredients.flatMap((g) => g.items.map((i) => i.item)).join(' ');
    if (rec.dietaryTags.includes('Vegetarian') && (rec.allergens.includes('Fish') || /\bbacon\b/i.test(items))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['dietaryTags'], message: 'Check meat and fish options before tagging as vegetarian' });
    }
    if ((/\b(?:soya?|tofu|tamari)\b/i.test(items) && !rec.allergens.includes('Soya')) ||
        (/\bcelery\b/i.test(items) && !rec.allergens.includes('Celery'))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['allergens'], message: 'Declare soya and celery when listed' });
    }
    const sum = rec.timings.prepMinutes + rec.timings.cookMinutes + rec.timings.passiveMinutes;
    if (sum !== rec.timings.totalMinutes) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['timings', 'totalMinutes'],
        message: `Timing parity violation: prep(${rec.timings.prepMinutes}) + cook(${rec.timings.cookMinutes}) + passive(${rec.timings.passiveMinutes}) = ${sum} !== total(${rec.timings.totalMinutes})`,
      });
    }
    if (rec.fsaSafety.requiresPorkCoreTemp && !/75\s*°C/.test(rec.fsaSafety.coreTempRule)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fsaSafety', 'coreTempRule'],
        message: 'Pork/pudding recipe must explicitly state UK FSA 75 °C (167 °F) core temperature rule',
      });
    }
  });
