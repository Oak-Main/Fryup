import { describe, expect, it } from 'vitest';
import { AVAILABLE_COMPONENTS } from '../../src/components/tools/PlateBuilder';
import {
  buildSynchronizedFryupSchedule,
  UK_FSA_PORK_CORE_SAFETY,
} from '../../src/lib/plate-schedule';

describe('buildSynchronizedFryupSchedule', () => {
  it('computes a deterministic T-18 to T-0 schedule with verified FDC 170457 tomato nutrition', () => {
    const result = buildSynchronizedFryupSchedule(
      2,
      new Set([
        'sausage',
        'hashbrown',
        'bacon',
        'blackpudding',
        'mushrooms',
        'beans',
        'tomato',
        'friedbread',
        'egg',
      ]),
      AVAILABLE_COMPONENTS,
    );

    expect(result.tool).toBe('build_synchronized_british_fryup_schedule');
    expect(result.diners).toBe(2);
    expect(result.totalActiveCookingMinutes).toBe(18);
    expect(result.warmingOvenTempC).toBe(100);
    expect(result.ukFsaPorkCoreSafety).toBe(UK_FSA_PORK_CORE_SAFETY);
    expect(result.schedule[0]).toMatchObject({
      tMinusMinutes: 18,
      componentId: 'sausage',
    });
    expect(result.schedule[result.schedule.length - 1]).toMatchObject({
      tMinusMinutes: 3,
      componentId: 'egg',
    });

    const tomato = result.ingredients.find((item) => item.id === 'tomato');
    expect(tomato?.nutritionPer100g?.fdcId).toBe(170457);
    expect(tomato?.nutritionPer100g?.per100g.kcal).toBe(18);

    const beans = result.ingredients.find((item) => item.id === 'beans');
    expect(beans?.nutritionPer100g?.fdcId).toBe(2707390);
    expect(beans?.nutritionPer100g?.per100g.kcal).toBe(105);

    const hashbrown = result.ingredients.find((item) => item.id === 'hashbrown');
    expect(hashbrown?.nutritionPer100g).toBeNull();
  });
});
