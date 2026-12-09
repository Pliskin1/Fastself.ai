import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseIsoDate, parsePrayerTable, prayerTimes, resetReferenceData, setPrayerTable } from '../../src/index';
import type { PrayerTable } from '../../src/index';
import { computePrayerTimes } from '../../src/prayer/times';
import { getVaktijaPack } from '../../src/prayer/vaktijaPack';
import { setReferenceData } from '../../src/index';
import vaktija from '../../rule-packs/vaktija.v0.1.json';

afterEach(() => resetReferenceData());

const D0 = parseIsoDate('2026-12-01')!;
const base = [300, 400, 700, 800, 900, 1000];

function makeTable(over: Partial<PrayerTable> = {}): PrayerTable {
  const days = 3;
  const arr: number[] = [];
  for (let i = 0; i < days; i++) arr.push(...base.map((v) => v + i));
  return {
    $comment: 't',
    id: 'vaktija-times',
    version: '1',
    vaktija: getVaktijaPack().version,
    from: '2026-12-01',
    days,
    times: { podgorica: { izcg: arr } },
    ...over,
  };
}

describe('parsePrayerTable', () => {
  it('accepts a good table', () => {
    expect(parsePrayerTable(makeTable())).not.toBeNull();
  });
  it.each<[string, (t: Record<string, unknown>) => void]>([
    ['wrong id', (t) => (t.id = 'x')],
    ['missing field', (t) => delete t.vaktija],
    ['bad from', (t) => (t.from = '2026-13-45x')],
    ['zero days', (t) => (t.days = 0)],
    ['wrong length', (t) => (t.times = { podgorica: { izcg: [1, 2, 3] } })],
    ['not an array', (t) => (t.times = { podgorica: { izcg: 'x' } })],
    ['out of range', (t) => (t.times = { podgorica: { izcg: [1, 2, 3, 4, 5, 1440, ...Array(12).fill(0)] } })],
    ['fraction', (t) => (t.times = { podgorica: { izcg: [1, 2, 3, 4, 5, 6.5, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6] } })],
    [
      'not ascending in a day',
      (t) => (t.times = { podgorica: { izcg: [5, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6] } }),
    ],
  ])('rejects %s', (_n, mut) => {
    const t = makeTable() as unknown as Record<string, unknown>;
    mut(t);
    expect(parsePrayerTable(t)).toBeNull();
  });
  it('allows a new day to start lower than the previous day ended', () => {
    const t = makeTable();
    t.times = { podgorica: { izcg: [...base, ...base.map((v) => v - 100), ...base] } };
    expect(parsePrayerTable(t)).not.toBeNull();
  });
  it('never throws', () => {
    expect(parsePrayerTable(null)).toBeNull();
    expect(parsePrayerTable(undefined)).toBeNull();
    expect(parsePrayerTable('x')).toBeNull();
  });
});

describe('prayerTimes with a table', () => {
  it('uses a changed cell', () => {
    setPrayerTable(makeTable());
    expect(prayerTimes(D0, 'podgorica', 'izcg')).toEqual({
      fajr: 300,
      sunrise: 400,
      dhuhr: 700,
      asr: 800,
      maghrib: 900,
      isha: 1000,
    });
    expect(prayerTimes(D0 + 2, 'podgorica', 'izcg').fajr).toBe(302);
  });
  it('computes outside the days, for a missing city or method, and for another vaktija version', () => {
    const calc = (n: number, c: string, m: string) => computePrayerTimes(n, c, m);
    setPrayerTable(makeTable());
    expect(prayerTimes(D0 - 1, 'podgorica', 'izcg')).toEqual(calc(D0 - 1, 'podgorica', 'izcg'));
    expect(prayerTimes(D0 + 3, 'podgorica', 'izcg')).toEqual(calc(D0 + 3, 'podgorica', 'izcg'));
    expect(prayerTimes(D0, 'nikšić', 'izcg')).toEqual(calc(D0, 'nikšić', 'izcg'));
    expect(prayerTimes(D0, 'podgorica', 'mwl')).toEqual(calc(D0, 'podgorica', 'mwl'));
    setPrayerTable(makeTable({ vaktija: 'other' }));
    expect(prayerTimes(D0, 'podgorica', 'izcg')).toEqual(calc(D0, 'podgorica', 'izcg'));
  });
  it('stops using the table when the active vaktija pack changes', () => {
    setPrayerTable(makeTable());
    expect(prayerTimes(D0, 'podgorica', 'izcg').fajr).toBe(300);
    const p = JSON.parse(JSON.stringify(vaktija));
    p.version = '9.9';
    setReferenceData({ vaktija: p });
    expect(prayerTimes(D0, 'podgorica', 'izcg')).toEqual(computePrayerTimes(D0, 'podgorica', 'izcg'));
  });
  it('adds user offsets last on both paths', () => {
    const off = { fajr: 5, maghrib: -7 };
    setPrayerTable(makeTable());
    const a = prayerTimes(D0, 'podgorica', 'izcg', off);
    expect(a.fajr).toBe(305);
    expect(a.maghrib).toBe(893);
    expect(a.isha).toBe(1000);
    const c = computePrayerTimes(D0 - 1, 'podgorica', 'izcg');
    const b = prayerTimes(D0 - 1, 'podgorica', 'izcg', off);
    expect(b.fajr).toBe(c.fajr + 5);
    expect(b.maghrib).toBe(c.maghrib - 7);
    expect(b.sunrise).toBe(c.sunrise);
  });
  it('computed values equal the 1.0 behaviour without a table', () => {
    const t = prayerTimes(D0, 'podgorica', 'mwl');
    expect(t).toEqual(computePrayerTimes(D0, 'podgorica', 'mwl'));
  });
});

describe('setPrayerTable loader', () => {
  it('runs once and only on first use', () => {
    const loader = vi.fn(() => makeTable());
    setPrayerTable(loader);
    expect(loader).not.toHaveBeenCalled();
    expect(prayerTimes(D0, 'podgorica', 'izcg').fajr).toBe(300);
    prayerTimes(D0 + 1, 'podgorica', 'izcg');
    expect(loader).toHaveBeenCalledTimes(1);
  });
  it('a throwing or null loader gives computed times, and is not called again', () => {
    const bad = vi.fn((): PrayerTable | null => {
      throw new Error('boom');
    });
    setPrayerTable(bad);
    expect(prayerTimes(D0, 'podgorica', 'izcg')).toEqual(computePrayerTimes(D0, 'podgorica', 'izcg'));
    prayerTimes(D0, 'podgorica', 'izcg');
    expect(bad).toHaveBeenCalledTimes(1);
    const nul = vi.fn((): PrayerTable | null => null);
    setPrayerTable(nul);
    expect(prayerTimes(D0, 'podgorica', 'izcg')).toEqual(computePrayerTimes(D0, 'podgorica', 'izcg'));
    expect(nul).toHaveBeenCalledTimes(1);
  });
  it('null clears the table and a pending loader', () => {
    const loader = vi.fn(() => makeTable());
    setPrayerTable(loader);
    setPrayerTable(null);
    prayerTimes(D0, 'podgorica', 'izcg');
    expect(loader).not.toHaveBeenCalled();
  });
});
