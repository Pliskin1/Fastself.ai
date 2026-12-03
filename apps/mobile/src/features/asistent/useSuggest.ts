import type { DayPlan, MealId, Recipe, Settings } from '@fastself/core';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { haptics } from '@/components';
import { consents } from '@/db/repo';
import { suggestMeals, type ApiError } from '@/lib/api';
import { buildSuggestInput, checkRecipes } from './model';

export type SuggestState =
  | { phase: 'input' }
  | { phase: 'loading' }
  | { phase: 'done'; recipes: Recipe[]; rejected: number }
  | { phase: 'error'; error: ApiError };

type Args = { plan: DayPlan; settings: Settings; meal: MealId; ingredients: readonly string[] };

/**
 * The AI flow. The call happens only when the AI consent flag is on: without it the consent sheet opens, and the call
 * runs once when the user comes back with the consent given. Every recipe is checked on the device before it is kept.
 */
export function useSuggest(args: Args): { state: SuggestState; generate: () => void; reset: () => void } {
  const [state, setState] = useState<SuggestState>({ phase: 'input' });
  const latest = useRef(args);
  const pending = useRef(false);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    latest.current = args;
  });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState({ phase: 'loading' });
    const { plan, settings, meal, ingredients } = latest.current;
    try {
      const result = await suggestMeals(buildSuggestInput(plan, settings, meal, ingredients));
      if (!mounted.current) return;
      if (!result.ok) {
        setState({ phase: 'error', error: result.error });
        return;
      }
      // `fallback` means the recipes are our built-ins, not an AI answer: never show them as one.
      const { fallback } = result.data;
      if (fallback && result.data.rejected.length === 0) {
        setState({ phase: 'error', error: 'server' });
        return;
      }
      const { passed, rejected } = checkRecipes(fallback ? [] : result.data.recipes, plan, settings);
      haptics.success();
      setState({ phase: 'done', recipes: passed, rejected: rejected + result.data.rejected.length });
    } finally {
      busy.current = false;
    }
  }, []);

  const generate = useCallback(() => {
    if (busy.current) return;
    if (!consents.get('ai')) {
      pending.current = true;
      router.push('/(sheets)/ai-pristanak' as Href);
      return;
    }
    void run();
  }, [run]);

  // Back from the consent sheet: run once if the consent is on now.
  useFocusEffect(
    useCallback(() => {
      if (!pending.current) return;
      pending.current = false;
      if (consents.get('ai')) void run();
    }, [run]),
  );

  const reset = useCallback(() => setState({ phase: 'input' }), []);
  return { state, generate, reset };
}
