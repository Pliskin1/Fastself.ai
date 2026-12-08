import { islamicFastAllowed } from '../rules/islamic';
import type { DayNum, DayOverride, DayOverrideChange, DayPlan, OverrideRow, Settings } from '../types';
import { dayPlan } from './dayPlan';

/** The plan of day n as the rules compute it, without the person's override. */
function computed(n: DayNum, s: Settings): DayPlan {
  return dayPlan(n, { ...s, dayOverrides: {} });
}

/**
 * The lines of the "correct this day" sheet: one row per practice that is on (Orthodox, Islamic, IF; IF never for a
 * minor). On an exception day the rows are computed from the exception plan and the UI disables them.
 */
export function overrideRows(n: DayNum, s: Settings): OverrideRow[] {
  const c = computed(n, s);
  const p = dayPlan(n, s);
  const P = s.practices;
  const rows: OverrideRow[] = [];
  if (P.orthodox) {
    rows.push({
      practice: 'orthodox',
      computedFast: c.orthFast,
      fast: p.orthFast,
      computedLevel: c.level,
      level: p.level,
      canFast: true,
      overridden: p.level !== c.level,
    });
  }
  if (P.ramadan || P.nafila) {
    const computedFast = c.ramadanDay > 0 || c.nafilaFast;
    const fast = p.ramadanDay > 0 || p.nafilaFast;
    rows.push({
      practice: 'islamic',
      computedFast,
      fast,
      canFast: islamicFastAllowed(p.hijri),
      overridden: fast !== computedFast,
    });
  }
  if (P.ifOn && !s.minor) {
    rows.push({
      practice: 'if',
      computedFast: c.ifHours > 0,
      fast: p.ifHours > 0,
      canFast: true,
      overridden: p.ifHours !== c.ifHours,
    });
  }
  return rows;
}

/**
 * A new `dayOverrides` object with `change` applied to day n (never mutates s). null removes the day. Fields that
 * equal what the rules compute, or that cannot apply (practice off, minor, feast day), are dropped; a day with no
 * orthodox, islamic or ifOn left is removed, even if it has a reason.
 */
export function withDayOverride(s: Settings, n: DayNum, change: DayOverrideChange | null): Record<DayNum, DayOverride> {
  const out: Record<DayNum, DayOverride> = { ...s.dayOverrides };
  if (change === null) {
    delete out[n];
    return out;
  }
  const c = computed(n, s);
  const P = s.practices;
  const stored = s.dayOverrides[n] ?? { reason: '' };
  const merge = <T>(next: T | null | undefined, old: T | undefined): T | undefined =>
    next === undefined ? old : next === null ? undefined : next;

  const orthodox = merge(change.orthodox, stored.orthodox);
  const islamic = merge(change.islamic, stored.islamic);
  const ifOn = merge(change.ifOn, stored.ifOn);
  const reason = (change.reason ?? stored.reason).trim().slice(0, 80);

  const next: DayOverride = { reason };
  if (orthodox !== undefined && P.orthodox && orthodox !== c.level) next.orthodox = orthodox;
  if (islamic !== undefined && (P.ramadan || P.nafila)) {
    const computedFast = c.ramadanDay > 0 || c.nafilaFast;
    if (islamic !== computedFast && !(islamic && !islamicFastAllowed(c.hijri))) next.islamic = islamic;
  }
  if (ifOn === false && P.ifOn && !s.minor && c.ifHours > 0) next.ifOn = false;

  if (next.orthodox === undefined && next.islamic === undefined && next.ifOn === undefined) delete out[n];
  else out[n] = next;
  return out;
}
