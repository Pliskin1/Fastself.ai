import {
  CATEGORY_LABEL,
  ALLERGENS,
  RECIPES,
  forbiddenFor,
  validateRecipe,
  type Category,
  type DayPlan,
  type MealId,
  type Recipe,
  type Settings,
} from '@fastself/core';
import { t } from '@/copy/sr';
import { API_LOCALE, type SuggestInput } from '@/lib/api';

export type Source = 'ours' | 'ai';

export const PANTRY = [
  'krompir',
  'pasulj',
  'crniLuk',
  'sargarepa',
  'kupus',
  'pirinac',
  'pecurke',
  'paradajz',
  'orasi',
  'jabuka',
] as const;

/** Sehur and iftar on a Ramadan day, else three meals. Same rule as the Plan tab's meals. */
export function mealOptions(plan: DayPlan): MealId[] {
  return plan.ramadanDay > 0 && !plan.exception ? ['sehur', 'iftar'] : ['dorucak', 'rucak', 'vecera'];
}

export const defaultMeal = (options: readonly MealId[]): MealId => (options.includes('iftar') ? 'iftar' : 'rucak');

/** The categories the day, the diets and the allergies rule out. Straight from core. */
export const forbiddenList = (plan: DayPlan, settings: Settings): Category[] =>
  Object.keys(forbiddenFor(plan, settings)) as Category[];

/** Why a recipe does not pass is a core answer: an empty list means it passes. */
export const passes = (recipe: Recipe, plan: DayPlan, settings: Settings): boolean =>
  validateRecipe(recipe, forbiddenFor(plan, settings), settings.customAvoid).length === 0;

/** Built-in recipes for the meal that pass today. Always re-checked, never trusted. */
export function ownRecipes(plan: DayPlan, settings: Settings, meal: MealId): Recipe[] {
  return RECIPES.filter((recipe) => recipe.meals.includes(meal) && passes(recipe, plan, settings));
}

/** Splits a list into the recipes that pass on this device and a count of those that did not. */
export function checkRecipes(
  recipes: readonly Recipe[],
  plan: DayPlan,
  settings: Settings,
): { passed: Recipe[]; rejected: number } {
  const passed = recipes.filter((recipe) => passes(recipe, plan, settings));
  return { passed, rejected: recipes.length - passed.length };
}

/** Pantry chips that the day does not rule out, so "voda" never offers oil or fish. */
export function pantryOptions(plan: DayPlan, settings: Settings): { id: (typeof PANTRY)[number]; name: string }[] {
  return PANTRY.map((id) => ({ id, name: t(`asistent.pantry.${id}`) })).filter(({ name }) =>
    passes(
      { id: name, title: name, timeMin: 1, meals: [], cats: [], ingredients: [name], steps: [name] },
      plan,
      settings,
    ),
  );
}

/** Exactly what leaves the phone (API.md §1, minus the id and rule pack that api.ts adds). */
export function buildSuggestInput(
  plan: DayPlan,
  settings: Settings,
  meal: MealId,
  ingredients: readonly string[],
): SuggestInput {
  return {
    forbidden: forbiddenList(plan, settings),
    avoid: [...settings.customAvoid],
    meal,
    ingredients: [...ingredients],
  };
}

/** The payload shown in the disclosure: the same object the call is built from, plus the locale. */
export const payloadJson = (input: SuggestInput): string => JSON.stringify({ ...input, locale: API_LOCALE }, null, 2);

export function contextTitle(plan: DayPlan): string {
  return t('asistent.context', { title: plan.exception ? t('asistent.context.free') : plan.title.toLowerCase() });
}

export function contextLine(plan: DayPlan, settings: Settings): string {
  const map = forbiddenFor(plan, settings);
  const rule = (Object.keys(map) as Category[]).filter((c) => map[c]?.src !== 'alergija').map((c) => CATEGORY_LABEL[c]);
  const allergies = [
    ...settings.allergies.map((id) => (ALLERGENS.find((a) => a.id === id)?.name ?? id).toLowerCase()),
    ...settings.customAvoid,
  ];
  if (rule.length === 0 && allergies.length === 0) return t('asistent.context.noLimits');
  return t('asistent.context.line', {
    forbidden: rule.length > 0 ? rule.join(', ') : t('asistent.context.noAllergies').toLowerCase(),
    allergies: allergies.length > 0 ? allergies.join(', ') : t('asistent.context.noAllergies').toLowerCase(),
  });
}

/** "Provjereno: post na vodi i alergije": how a recipe fits the day's rule. */
export function fitText(plan: DayPlan, settings: Settings): string {
  const rule = plan.orthFast && !plan.exception ? plan.title.toLowerCase() : t('asistent.verified.rules');
  const lists = settings.allergies.length + settings.customAvoid.length > 0 ? t('asistent.verified.allergies') : '';
  return t('asistent.verified', { what: `${rule}${lists}` });
}
