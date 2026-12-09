import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  FamilyShareSchema,
  dayPlan,
  familyDayPlan,
  familyShareOf,
  parseIsoDate,
  prayerTimes,
} from '../../src/index';
import type { FamilyShare, Practices, Settings } from '../../src/index';

const day = (iso: string) => parseIsoDate(iso)!;
const RAM = day('2027-02-10'); // Ramadan day 3

const combos: Practices[] = [];
for (let i = 0; i < 16; i++) {
  combos.push({ orthodox: !!(i & 1), ramadan: !!(i & 2), nafila: !!(i & 4), ifOn: !!(i & 8) });
}

const CUSTOM = 'zlatnikovac';
const REASON = 'tajni razlog ljekar';
const full = (minor: boolean, practices: Practices): Settings => ({
  ...DEFAULT_SETTINGS,
  practices,
  ifPlan: 14,
  strictness: 'ulje',
  slavaId: 'nikola',
  allergies: ['gluten', 'susam'],
  customAvoid: [CUSTOM],
  diets: { vegetarian: true, vegan: false, halal: true },
  minor,
  city: 'ulcinj',
  prayerMethod: 'mwl',
  offsets: { fajr: 7, maghrib: -4 },
  ramadanShift: 1,
  exceptions: { [RAM]: 'zdravlje' },
  nafilaDays: { [RAM + 1]: true },
  dayOverrides: { [RAM + 2]: { islamic: false, reason: REASON } },
});

function keysOf(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => keysOf(x, out));
  else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      out.add(k);
      keysOf(x, out);
    }
  }
  return out;
}

describe('familyShareOf', () => {
  it.each(combos.map((p, i) => [i, p] as const))(
    'combination %i passes the schema and the JSON round trip',
    (_i, p) => {
      const share = familyShareOf(full(false, p), 'Mama');
      expect(FamilyShareSchema.safeParse(share).success).toBe(true);
      expect(JSON.parse(JSON.stringify(share))).toEqual(share);
      expect(share.practices.ifOn).toBe(p.ifOn);
    },
  );

  it('shares only the allowed keys and no private text', () => {
    for (const minor of [false, true]) {
      const share = familyShareOf(full(minor, { orthodox: true, ramadan: true, nafila: true, ifOn: true }), 'Tata');
      const json = JSON.stringify(share);
      expect([...keysOf(JSON.parse(json))].sort()).toEqual(
        [
          'v',
          'name',
          'practices',
          'orthodox',
          'ramadan',
          'nafila',
          'ifOn',
          'ifPlan',
          'strictness',
          'city',
          'prayerMethod',
          'ramadanShift',
        ].sort(),
      );
      expect(json).not.toContain(CUSTOM);
      expect(json).not.toContain(REASON);
    }
  });

  it('strips private keys when parsing', () => {
    const base = familyShareOf(full(false, combos[3]!), 'Sin');
    const parsed = FamilyShareSchema.parse({
      ...base,
      allergies: ['gluten'],
      exceptions: { 1: 'zdravlje' },
      dayOverrides: { 1: { reason: 'x' } },
    });
    expect(parsed).toEqual(base);
    expect(Object.keys(parsed)).not.toContain('allergies');
    expect(Object.keys(parsed)).not.toContain('exceptions');
    expect(Object.keys(parsed)).not.toContain('dayOverrides');
  });

  it('turns IF off for a minor', () => {
    const p = { orthodox: false, ramadan: false, nafila: false, ifOn: true };
    expect(familyShareOf(full(true, p), 'Ana').practices.ifOn).toBe(false);
    expect(familyShareOf(full(false, p), 'Ana').practices.ifOn).toBe(true);
  });

  it('trims the name and validates its length and characters', () => {
    const s = full(false, combos[1]!);
    expect(familyShareOf(s, '  Mama  ').name).toBe('Mama');
    expect(familyShareOf(s, 'a'.repeat(24)).name).toHaveLength(24);
    for (const bad of ['', '   ', 'a'.repeat(25), 'Ma\nma']) {
      expect(() => familyShareOf(s, bad), JSON.stringify(bad)).toThrow();
      const share = { ...familyShareOf(s, 'ok'), name: bad };
      expect(FamilyShareSchema.safeParse(share).success).toBe(false);
    }
  });

  it('rejects a version other than 1', () => {
    const share = familyShareOf(full(false, combos[1]!), 'Ok');
    expect(FamilyShareSchema.safeParse({ ...share, v: 2 }).success).toBe(false);
  });
});

describe('familyDayPlan', () => {
  const share: FamilyShare = {
    v: 1,
    name: 'Mama',
    practices: { orthodox: false, ramadan: true, nafila: false, ifOn: false },
    ifPlan: 16,
    strictness: 'voda',
    city: 'ulcinj',
    prayerMethod: 'mwl',
    ramadanShift: 0,
  };

  it('uses the Ramadan window of the share city', () => {
    const p = familyDayPlan(RAM, share);
    const t = prayerTimes(RAM, 'ulcinj', 'mwl', { fajr: 0, maghrib: 0 });
    expect(p.ramadanDay).toBeGreaterThan(0);
    expect(p.times!.fajr).toBe(t.fajr);
    expect(p.times!.maghrib).toBe(t.maghrib);
    expect(p.window).toMatchObject({ start: t.maghrib, end: t.fajr + 1440, kind: 'ramazan' });
    const q = familyDayPlan(RAM, { ...share, city: 'podgorica' });
    expect(q.times!.maghrib).not.toBe(p.times!.maghrib);
    expect(q.window!.start).not.toBe(p.window!.start);
  });

  it('ignores the member own exceptions, which are not in the share', () => {
    const own: Settings = {
      ...DEFAULT_SETTINGS,
      practices: share.practices,
      city: 'ulcinj',
      prayerMethod: 'mwl',
      exceptions: { [RAM]: 'zdravlje' },
    };
    expect(dayPlan(RAM, own).headline).toBe('exception');
    expect(dayPlan(RAM, own).kaza).toBe(true);
    const shared = familyShareOf(own, 'Mama');
    expect(familyDayPlan(RAM, shared).ramadanDay).toBeGreaterThan(0);
    expect(familyDayPlan(RAM, shared).headline).toBe('ramadan');
  });
});

describe('a share with a city this phone does not know', () => {
  it('passes the schema and gives Podgorica times', () => {
    const share = { ...familyShareOf(DEFAULT_SETTINGS, 'Mama'), city: 'kotor', prayerMethod: 'sarajevo' };
    expect(FamilyShareSchema.safeParse(share).success).toBe(true);
    const plan = familyDayPlan(RAM, {
      ...share,
      practices: { orthodox: false, ramadan: true, nafila: false, ifOn: false },
    });
    const pg = prayerTimes(RAM, 'podgorica', 'izcg');
    expect(plan.times!.fajr).toBe(pg.fajr);
    expect(plan.times!.maghrib).toBe(pg.maghrib);
  });
});
