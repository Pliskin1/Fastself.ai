import { router, type Href } from 'expo-router';
import { getSettings, updateSettings } from '@/store/settings';
import { nextStep, type Step } from './flow';

export function goNext(step: Step): void {
  const next = nextStep(step);
  if (next) router.push(`/(onboarding)/${next}` as Href);
}

/** Ends onboarding with or without an account and opens Danas. Until the safety step is passed, opens that instead. */
export function finishOnboarding(): void {
  if (getSettings().safetyAcceptedAt === null) {
    router.push('/(onboarding)/sigurnost?from=nalog' as Href);
    return;
  }
  updateSettings({ onboarded: true });
  router.replace('/(tabs)/danas' as Href);
}
