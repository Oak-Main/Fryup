import {
  FDC_ATTRIBUTION,
  formatPer100gLine,
  nutritionForPlateComponent,
} from './nutrition';

export interface PlateComponentSpec {
  id: string;
  name: string;
  category: string;
  defaultQty: number;
  unit: string;
  prepTime: number;
  cookTime: number;
  recipeSlug: string;
}

export interface ScheduledIngredientItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  cookTimeMinutes: number;
  recipeUrl: string;
  nutritionPer100g: {
    fdcId: number | null;
    fdcName: string | null;
    dataType: string | null;
    summary: string;
    per100g: Record<string, number>;
  } | null;
}

export interface ScheduleStepItem {
  tMinusMinutes: number;
  cookTimeMinutes: number;
  componentId: string;
  name: string;
  action: string;
}

export interface FryupSchedulePayload {
  tool: 'build_synchronized_british_fryup_schedule';
  origin: 'https://fryup.uk';
  diners: number;
  totalActiveCookingMinutes: number;
  warmingOvenTempC: number;
  ukFsaPorkCoreSafety: string;
  ingredients: ScheduledIngredientItem[];
  schedule: ScheduleStepItem[];
  serveCue: string;
  sources: {
    nutrition: string;
    foodSafety: string;
  };
}

export const UK_FSA_PORK_CORE_SAFETY =
  '70°C for 2 minutes or 75°C instantaneous core check with juices running clear';

export const UK_FSA_SAFETY_URL =
  'https://www.food.gov.uk/safety-hygiene/cooking-your-food';

export function buildSynchronizedFryupSchedule(
  dinersInput: number,
  selectedIds: ReadonlySet<string> | Record<string, boolean>,
  components: readonly PlateComponentSpec[],
): FryupSchedulePayload {
  const diners = Number.isFinite(dinersInput)
    ? Math.max(1, Math.min(12, Math.round(dinersInput)))
    : 2;

  const isSelected = (id: string): boolean => {
    if (selectedIds instanceof Set) return selectedIds.has(id);
    return Boolean((selectedIds as Record<string, boolean>)[id]);
  };

  const active = components.filter((c) => isSelected(c.id));
  const maxCookTime = Math.max(...active.map((c) => c.cookTime), 0);

  const ingredients: ScheduledIngredientItem[] = active.map((comp) => {
    const match = nutritionForPlateComponent(comp.id);
    const summary = match ? formatPer100gLine(match.entry) : '';
    return {
      id: comp.id,
      name: comp.name,
      quantity: comp.defaultQty * diners,
      unit: comp.unit,
      cookTimeMinutes: comp.cookTime,
      recipeUrl: `https://fryup.uk/recipes/${comp.recipeSlug}/`,
      nutritionPer100g:
        match && summary
          ? {
              fdcId: match.entry.fdcId ?? null,
              fdcName: match.entry.fdcName ?? null,
              dataType: match.entry.dataType ?? null,
              summary,
              per100g: { ...(match.entry.per100g ?? {}) },
            }
          : null,
    };
  });

  const sorted = [...active].sort((a, b) => b.cookTime - a.cookTime);
  const schedule: ScheduleStepItem[] = sorted.map((comp) => {
    const offset = maxCookTime - comp.cookTime;
    const tMinus = maxCookTime - offset;
    return {
      tMinusMinutes: tMinus,
      cookTimeMinutes: comp.cookTime,
      componentId: comp.id,
      name: comp.name,
      action:
        offset === 0
          ? 'Start first in medium cast-iron skillet.'
          : `Add to pan at T-${tMinus} minutes.`,
    };
  });

  return {
    tool: 'build_synchronized_british_fryup_schedule',
    origin: 'https://fryup.uk',
    diners,
    totalActiveCookingMinutes: maxCookTime,
    warmingOvenTempC: 100,
    ukFsaPorkCoreSafety: UK_FSA_PORK_CORE_SAFETY,
    ingredients,
    schedule,
    serveCue: 'T-0 Mins: SERVE IMMEDIATELY!',
    sources: {
      nutrition: FDC_ATTRIBUTION.url,
      foodSafety: UK_FSA_SAFETY_URL,
    },
  };
}
