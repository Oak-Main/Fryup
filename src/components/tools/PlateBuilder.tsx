import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FDC_ATTRIBUTION,
  formatPer100gLine,
  nutritionForPlateComponent,
} from '../../lib/nutrition';
import {
  buildSynchronizedFryupSchedule,
  type PlateComponentSpec,
} from '../../lib/plate-schedule';
import type { WebMCPSubmitEvent } from '../../types/webmcp';

export const AVAILABLE_COMPONENTS: PlateComponentSpec[] = [
  { id: 'sausage', name: 'Cumberland Sausages', category: 'Protein', defaultQty: 2, unit: 'links', prepTime: 2, cookTime: 18, recipeSlug: 'cumberland-sausage-fry-up' },
  { id: 'bacon', name: 'Smoked Back Bacon', category: 'Protein', defaultQty: 2, unit: 'rashers', prepTime: 1, cookTime: 6, recipeSlug: 'pan-fried-british-back-bacon' },
  { id: 'blackpudding', name: 'Bury Black Pudding', category: 'Protein', defaultQty: 1, unit: 'slices', prepTime: 2, cookTime: 6, recipeSlug: 'proper-pan-fried-black-pudding' },
  { id: 'egg', name: 'Crispy Fried Eggs', category: 'Eggs', defaultQty: 1, unit: 'items', prepTime: 1, cookTime: 3, recipeSlug: 'crispy-edged-fried-eggs' },
  { id: 'beans', name: 'British Baked Beans', category: 'Sides', defaultQty: 100, unit: 'g', prepTime: 1, cookTime: 5, recipeSlug: 'homemade-british-style-baked-beans' },
  { id: 'mushrooms', name: 'Buttered Mushrooms', category: 'Sides', defaultQty: 75, unit: 'g', prepTime: 3, cookTime: 6, recipeSlug: 'buttered-button-mushrooms' },
  { id: 'tomato', name: 'Grilled Tomato Halves', category: 'Sides', defaultQty: 2, unit: 'halves', prepTime: 2, cookTime: 5, recipeSlug: 'grilled-breakfast-tomatoes' },
  { id: 'hashbrown', name: 'Homemade Hash Browns', category: 'Carbs', defaultQty: 2, unit: 'patties', prepTime: 10, cookTime: 12, recipeSlug: 'homemade-hash-browns' },
  { id: 'friedbread', name: 'Traditional Fried Bread', category: 'Carbs', defaultQty: 1, unit: 'slices', prepTime: 1, cookTime: 4, recipeSlug: 'traditional-fried-bread' },
  { id: 'toast', name: 'Toasted Farmhouse Bread', category: 'Carbs', defaultQty: 1, unit: 'slices', prepTime: 1, cookTime: 3, recipeSlug: 'toasted-farmhouse-bread-with-butter' }
];

interface PlateBuilderProps {
  headingTag?: 'h1' | 'h2';
}

export default function PlateBuilder({ headingTag = 'h2' }: PlateBuilderProps) {
  const [diners, setDiners] = useState(2);
  const [selectedItems, setSelectedItems] = useState<{ [id: string]: boolean }>({
    sausage: true,
    bacon: true,
    blackpudding: true,
    egg: true,
    beans: true,
    mushrooms: true,
    tomato: true,
    friedbread: true,
  });
  const [statusMessage, setStatusMessage] = useState<string>('');
  const formRef = useRef<HTMLFormElement | null>(null);

  const toggleItem = (id: string) => {
    setSelectedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeComponents = useMemo(
    () => AVAILABLE_COMPONENTS.filter((c) => selectedItems[c.id]),
    [selectedItems],
  );
  const maxCookTime = Math.max(...activeComponents.map((c) => c.cookTime), 0);
  const sortedSchedule = useMemo(
    () => [...activeComponents].sort((a, b) => b.cookTime - a.cookTime),
    [activeComponents],
  );

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const handleNativeSubmit = (event: Event) => {
      event.preventDefault();
      const submitEvent = event as WebMCPSubmitEvent;
      const formData = new FormData(form);
      const rawDiners = Number(formData.get('diners'));
      const resolvedDiners =
        Number.isFinite(rawDiners) && rawDiners >= 1 ? Math.min(12, Math.round(rawDiners)) : diners;

      const checkedComponents = formData.getAll('components').map(String);
      const nextSelected: Record<string, boolean> = {};
      for (const comp of AVAILABLE_COMPONENTS) {
        nextSelected[comp.id] = checkedComponents.includes(comp.id);
      }

      if (resolvedDiners !== diners) {
        setDiners(resolvedDiners);
      }
      setSelectedItems(nextSelected);

      const payload = buildSynchronizedFryupSchedule(
        resolvedDiners,
        nextSelected,
        AVAILABLE_COMPONENTS,
      );
      setStatusMessage(
        `Synchronized schedule updated for ${payload.diners} ${payload.diners === 1 ? 'diner' : 'diners'} (${payload.totalActiveCookingMinutes} min total window, ${payload.ingredients.length} components).`,
      );

      if (submitEvent.agentInvoked && typeof submitEvent.respondWith === 'function') {
        submitEvent.respondWith(Promise.resolve(payload));
      }
    };

    form.addEventListener('submit', handleNativeSubmit);
    return () => form.removeEventListener('submit', handleNativeSubmit);
  }, [diners]);

  const Heading = headingTag;

  return (
    <div className="bg-white text-stone-900 p-6 sm:p-8 rounded-xl shadow-2xl border border-stone-200 my-8">
      <div className="border-b border-stone-200 pb-6 mb-8">
        <span className="text-xs uppercase font-semibold text-amber-600 tracking-widest block mb-1">INTERACTIVE CULINARY TOOL</span>
        <Heading className="text-3xl font-serif font-bold text-stone-900">Build Your Custom Fry-Up &amp; Timing Schedule</Heading>
        <p className="text-sm text-stone-600 mt-2">
          Select your plate components, set the number of diners, and get an exact synchronized cooking schedule so everything lands hot at the exact same moment.
        </p>
      </div>

      <form
        ref={formRef}
        toolname="build_synchronized_british_fryup_schedule"
        tooldescription="Calculate a T-minus synchronized British Full English breakfast cook schedule (up to T-18 min), UK metric ingredient quantities, 100°C warming-oven staging, UK FSA pork core safety guidance, and verified USDA FoodData Central raw-ingredient nutrition reference."
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Component Selection Column */}
        <div className="space-y-6">
          <div>
            <label htmlFor="fryup-diners-input" className="block text-xs font-semibold uppercase text-amber-600 mb-2">
              1. Number of Diners
            </label>
            <input
              id="fryup-diners-input"
              type="number"
              name="diners"
              min={1}
              max={12}
              value={diners}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 12) {
                  setDiners(Math.round(parsed));
                }
              }}
              className="sr-only"
              toolparamdescription="Number of diners (integer from 1 to 12) used to scale UK metric ingredient quantities."
            />
            <div className="flex flex-wrap items-center gap-3">
              {[1, 2, 4, 6, 8].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setDiners(num)}
                  aria-pressed={diners === num}
                  className={`px-4 py-2 rounded font-bold text-sm transition ${
                    diners === num ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {num} {num === 1 ? 'Diner' : 'Diners'}
                </button>
              ))}
            </div>
          </div>

          <fieldset>
            <legend className="block text-xs font-semibold uppercase text-amber-600 mb-2">2. Choose Plate Items</legend>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
              {AVAILABLE_COMPONENTS.map((item) => {
                const checked = Boolean(selectedItems[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition cursor-pointer ${
                      checked
                        ? 'bg-amber-50 border-amber-500 text-amber-900'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="components"
                      value={item.id}
                      checked={checked}
                      onChange={() => toggleItem(item.id)}
                      className="sr-only"
                      toolparamdescription={`Include ${item.name} (${item.cookTime} min cook window, ${item.defaultQty} ${item.unit} per diner).`}
                    />
                    <span className="font-semibold text-sm">{item.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-stone-100 border border-stone-200">
                      {item.cookTime} mins
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Plate Preview & Ingredients */}
        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold uppercase text-amber-600 mb-3">
              3. Consolidated Ingredient List ({diners} {diners === 1 ? 'Diner' : 'Diners'})
            </h3>
            <div className="bg-stone-50 p-4 rounded-lg border border-stone-200 space-y-2 text-sm text-stone-700">
              {activeComponents.map((comp) => {
                const nutrition = nutritionForPlateComponent(comp.id);
                const values = nutrition ? formatPer100gLine(nutrition.entry) : '';
                return (
                  <div key={comp.id} className="border-b border-stone-200 pb-1">
                    <div className="flex justify-between">
                      <span>{comp.name}</span>
                      <span className="font-mono text-amber-600 font-bold">{comp.defaultQty * diners} {comp.unit}</span>
                    </div>
                    {values && (
                      <div className="text-xs text-stone-500 font-mono">
                        {values}
                        {nutrition?.entry.dataType && (
                          <span className="text-stone-400"> · FDC {nutrition.entry.fdcId} ({nutrition.entry.dataType})</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {activeComponents.length === 0 && <p className="text-stone-500 italic">No items selected.</p>}
            </div>
            <p className="mt-3 text-xs text-stone-500">
              Where shown, values are per-100 g reference figures for the raw ingredient, matched to{' '}
              <a href={FDC_ATTRIBUTION.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-700">
                {FDC_ATTRIBUTION.text}
              </a>
              , not a per-serving analysis of your plate. Components without values are not yet verified against
              FoodData Central, so no numbers are shown rather than estimates.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase text-amber-600 mb-2">Equipment Needed</h3>
            <ul className="text-xs text-stone-600 list-disc list-inside space-y-1">
              <li>Heavy 30cm Cast Iron Skillet or Frying Pan</li>
              <li>Small Saucepan for Baked Beans</li>
              <li>Warming Baking Tray (Oven set to 100°C)</li>
              <li>Tongs &amp; Slotted Spatula</li>
            </ul>
          </div>
        </div>

        {/* Synchronized Timeline */}
        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold uppercase text-amber-600 mb-3">4. Synchronized Cook Schedule</h3>
            <div className="bg-stone-50 p-4 rounded-lg border border-stone-200 space-y-4">
              <p className="text-xs text-stone-600">
                Total Active Cooking Window: <strong className="text-amber-600">{maxCookTime} Minutes</strong>
              </p>

              <div className="space-y-3 relative border-l-2 border-amber-300 pl-4 text-xs">
                {sortedSchedule.map((comp) => {
                  const offset = maxCookTime - comp.cookTime;
                  return (
                    <div key={comp.id} className="space-y-1">
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-amber-600 font-bold">T-{maxCookTime - offset} Mins</span>
                        <span className="text-stone-600">{comp.cookTime} min cook</span>
                      </div>
                      <p className="text-stone-800 font-semibold">{comp.name}</p>
                      <p className="text-stone-600 text-[11px]">
                        {offset === 0 ? 'Start first in medium skillet.' : `Add to pan at T-${maxCookTime - offset} minutes.`}
                      </p>
                    </div>
                  );
                })}
                <div className="pt-2 border-t border-stone-200">
                  <span className="text-amber-600 font-mono font-bold">T-0 Mins: SERVE IMMEDIATELY!</span>
                </div>
              </div>
              {statusMessage && (
                <p role="status" className="text-[11px] font-mono text-stone-600 pt-2 border-t border-stone-200">
                  {statusMessage}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-100 font-bold text-xs uppercase tracking-wider rounded-lg transition text-center block"
            >
              Update Synchronized Schedule
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-lg transition text-center block"
            >
              Print This Plate Schedule
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
