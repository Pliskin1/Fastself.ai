import { z } from 'zod';
import { parseIsoDate } from '../calendar/daynum';
import type { DayNum } from '../types';

/** Minutes from local midnight before user offsets: fajr, sunrise, dhuhr, asr, maghrib, isha. */
export const TABLE_VALUES_PER_DAY = 6;

export type PrayerTable = {
  $comment: string;
  id: 'vaktija-times';
  version: string;
  /** Version of the vaktija pack the table was computed from. */
  vaktija: string;
  /** First day, ISO date. */
  from: string;
  days: number;
  times: Record<string, Record<string, number[]>>;
};

const Outer = z.object({
  $comment: z.string(),
  id: z.literal('vaktija-times'),
  version: z.string(),
  vaktija: z.string(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  days: z.number().int().min(1),
  times: z.record(z.string(), z.record(z.string(), z.unknown())),
});

function validArray(a: unknown, days: number): a is number[] {
  if (!Array.isArray(a) || a.length !== TABLE_VALUES_PER_DAY * days) return false;
  for (let i = 0; i < a.length; i++) {
    const v: unknown = a[i];
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 1439) return false;
    if (i % TABLE_VALUES_PER_DAY !== 0 && v <= (a[i - 1] as number)) return false;
  }
  return true;
}

/** Checks a downloaded table of times. Returns it typed, or null when anything is off. Never throws. */
export function parsePrayerTable(data: unknown): PrayerTable | null {
  try {
    const r = Outer.safeParse(data);
    if (!r.success || parseIsoDate(r.data.from) === null) return null;
    for (const methods of Object.values(r.data.times)) {
      for (const arr of Object.values(methods)) if (!validArray(arr, r.data.days)) return null;
    }
    return r.data as PrayerTable;
  } catch {
    return null;
  }
}

type Loader = () => PrayerTable | null;
let table: PrayerTable | null = null;
let fromN: DayNum = 0;
let loader: Loader | null = null;

function install(t: PrayerTable | null): void {
  table = t;
  fromN = t ? (parseIsoDate(t.from) ?? 0) : 0;
}

/** Sets the precomputed table, a loader that returns it on the first prayerTimes call, or null to clear it. */
export function setPrayerTable(t: PrayerTable | Loader | null): void {
  if (typeof t === 'function') {
    install(null);
    loader = t;
  } else {
    loader = null;
    install(t);
  }
}

/** Internal: the stored minutes (6 values) for a day, city and method, or null when the table does not cover it. */
export function tableRow(n: DayNum, city: string, method: string, vaktija: string): number[] | null {
  if (loader) {
    const l = loader;
    loader = null;
    try {
      install(l());
    } catch {
      install(null);
    }
  }
  if (!table || table.vaktija !== vaktija) return null;
  const i = n - fromN;
  if (i < 0 || i >= table.days) return null;
  const byCity = Object.hasOwn(table.times, city) ? table.times[city] : undefined;
  const arr = byCity && Object.hasOwn(byCity, method) ? byCity[method] : undefined;
  return arr ? arr.slice(i * TABLE_VALUES_PER_DAY, (i + 1) * TABLE_VALUES_PER_DAY) : null;
}
