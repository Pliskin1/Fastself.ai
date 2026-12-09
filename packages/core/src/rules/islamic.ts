import { fromDayNum } from '../calendar/daynum';
import { HIJRI_MONTHS } from '../calendar/format';
import { hijriDate } from '../calendar/hijriDate';
import { getIslamicPack } from '../calendar/hijriPack';
import type { DayNum, HijriDate, RamadanMonth, Settings } from '../types';

type VoluntaryRow = { m?: number; d?: readonly [number, number]; wd?: readonly number[] };

function rowMatches(r: VoluntaryRow, h: HijriDate, wd: number): boolean {
  if (r.m !== undefined && r.m !== h.m) return false;
  if (r.d !== undefined && (h.d < r.d[0] || h.d > r.d[1])) return false;
  if (r.wd !== undefined && !r.wd.includes(wd)) return false;
  return true;
}

/** Voluntary (nafila) fast suggestion for a day, or null. Rows are in the Islamic rule pack (voluntary). */
export function nafilaSuggestion(n: DayNum, h: HijriDate): string | null {
  const { exclude, suggest } = getIslamicPack().voluntary;
  const wd = fromDayNum(n).wd;
  if (exclude.some((r) => rowMatches(r, h, wd))) return null;
  const hit = suggest.find((r) => rowMatches(r, h, wd));
  return hit ? hit.name.replace('{d}', String(h.d)).replace('{month}', HIJRI_MONTHS[h.m - 1] ?? '') : null;
}

/** False on 1 Shawwal and 10-13 Dhu al-Hijja: fasting is not allowed, so a person cannot switch those days on. */
export function islamicFastAllowed(h: HijriDate): boolean {
  return !getIslamicPack().voluntary.exclude.some((r) => !r.fastAllowed && rowMatches(r, h, 0));
}

/**
 * The Ramadan that day n belongs to (calendar only: practice flags are the caller's concern), or null.
 * kazaCount counts exception days and days the person switched off (dayOverrides islamic false), each day once;
 * overrides are ignored when `practices` says Ramadan is off. exceptionDays lists exceptions only.
 */
export function ramadanMonth(
  n: DayNum,
  s: Pick<Settings, 'ramadanShift' | 'exceptions'> & Partial<Pick<Settings, 'dayOverrides' | 'practices'>>,
): RamadanMonth | null {
  const h = hijriDate(n, s.ramadanShift);
  if (h.m !== 9) return null;
  const start = n - (h.d - 1);
  const length = hijriDate(start + 29, s.ramadanShift).m === 9 ? 30 : 29;
  const exceptionDays = Object.keys(s.exceptions)
    .map(Number)
    .filter((e) => e >= start && e < start + length)
    .sort((a, b) => a - b);
  const kaza = new Set(exceptionDays);
  if (s.practices?.ramadan !== false) {
    for (const [k, o] of Object.entries(s.dayOverrides ?? {})) {
      const d = Number(k);
      if (o.islamic === false && d >= start && d < start + length) kaza.add(d);
    }
  }
  return {
    year: h.y,
    day: h.d,
    length,
    start,
    qadr: start + 25,
    bajram: start + length,
    kazaCount: kaza.size,
    exceptionDays,
  };
}

/** Days until the next 1 Ramadan; null while Ramadan is running. */
export function ramadanCountdown(n: DayNum, s: Pick<Settings, 'ramadanShift'>): { days: number; start: DayNum } | null {
  if (hijriDate(n, s.ramadanShift).m === 9) return null;
  for (let i = 1; i <= 400; i++) {
    const h = hijriDate(n + i, s.ramadanShift);
    if (h.m === 9 && h.d === 1) return { days: i, start: n + i };
  }
  return null;
}
