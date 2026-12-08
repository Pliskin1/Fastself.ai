// Stand-in for A's T43 core contract (docs/team/DANILO-UPDATED.md, "day override"). After A's merge:
// re-export overrideRows, withDayOverride and the types from @fastself/core, make planOverridden return
// plan.overridden, storedReason read settings.dayOverrides and overridePatch return { dayOverrides }.
// Until then core ignores overrides and the settings repo does not save them: they live until the app restarts.
import { dayPlan, type DayNum, type DayPlan, type FoodLevel, type Settings } from '@fastself/core';
import type { AppSettings } from '@/db/types';

export type DayOverride = { orthodox?: FoodLevel; islamic?: boolean; ifOn?: false; reason: string };
export type DayOverrides = Record<DayNum, DayOverride>;
export type OverridePractice = 'orthodox' | 'islamic' | 'if';

export interface OverrideRow {
  practice: OverridePractice;
  computedFast: boolean;
  fast: boolean;
  computedLevel?: FoodLevel;
  level?: FoodLevel;
  canFast: boolean;
  overridden: boolean;
}

export interface OverrideChange {
  orthodox?: FoodLevel | null;
  islamic?: boolean | null;
  ifOn?: boolean | null;
  reason?: string;
}

const stored = (s: Settings): DayOverrides => (s as Settings & { dayOverrides?: DayOverrides }).dayOverrides ?? {};

export function overrideRows(n: DayNum, s: Settings): OverrideRow[] {
  const plan = dayPlan(n, { ...s, exceptions: {} });
  const own = stored(s)[n];
  const p = s.practices;
  const rows: OverrideRow[] = [];
  if (p.orthodox) {
    const level = own?.orthodox ?? plan.ruleLevel;
    rows.push({
      practice: 'orthodox',
      computedFast: plan.ruleLevel !== 'mrsno',
      fast: level !== 'mrsno',
      computedLevel: plan.ruleLevel,
      level,
      canFast: true,
      overridden: own?.orthodox !== undefined,
    });
  }
  if (p.ramadan || p.nafila) {
    const computed = plan.ramadanDay > 0 || plan.nafilaFast;
    rows.push({
      practice: 'islamic',
      computedFast: computed,
      fast: own?.islamic ?? computed,
      canFast: true,
      overridden: own?.islamic !== undefined,
    });
  }
  if (p.ifOn && !s.minor) {
    rows.push({
      practice: 'if',
      computedFast: true,
      fast: own?.ifOn !== false,
      canFast: true,
      overridden: own?.ifOn === false,
    });
  }
  return rows;
}

export function withDayOverride(s: Settings, n: DayNum, change: OverrideChange | null): DayOverrides {
  const next = { ...stored(s) };
  delete next[n];
  if (!change) return next;
  const entry: DayOverride = { reason: (change.reason ?? '').trim() };
  for (const row of overrideRows(n, s)) {
    if (row.practice === 'orthodox') {
      if (change.orthodox && change.orthodox !== row.computedLevel) entry.orthodox = change.orthodox;
    } else if (row.practice === 'islamic') {
      if (typeof change.islamic === 'boolean' && change.islamic !== row.computedFast) entry.islamic = change.islamic;
    } else if (change.ifOn === false) {
      entry.ifOn = false;
    }
  }
  if (Object.keys(entry).length > 1) next[n] = entry;
  return next;
}

export const planOverridden = (plan: DayPlan, s: Settings): boolean =>
  !plan.exception && stored(s)[plan.n] !== undefined;

export const storedReason = (s: Settings, n: DayNum): string => stored(s)[n]?.reason ?? '';

export const overridePatch = (dayOverrides: DayOverrides): Partial<AppSettings> =>
  ({ dayOverrides }) as Partial<AppSettings>;
