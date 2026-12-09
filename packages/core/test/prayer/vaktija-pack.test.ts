import { describe, expect, it } from 'vitest';
import {
  CITIES,
  IZCG_OFFSETS,
  SettingsSchema,
  VaktijaIdSchema,
  VaktijaPackSchema,
  cityOf,
  getCities,
  getMethods,
  getVaktijaPack,
  methodOf,
  parseIsoDate,
  parseSettings,
  prayerTimes,
  rulePackVersion,
  RULE_PACK_VERSION,
} from '../../src/index';
import raw from '../../rule-packs/vaktija.v0.1.json';

const day = parseIsoDate('2026-12-02')!;
type Loose = {
  cities: { id: string; lat: number; lng: number; src: string }[];
  methods: { id: string; base: string; angles: Record<string, number>; offsets: Record<string, number> }[];
};
const clone = () => JSON.parse(JSON.stringify(raw)) as Loose;
/** Row i of a pack array; the tests only use rows the bundled pack has. */
function at<T>(rows: T[], i: number): T {
  const row = rows[i];
  if (row === undefined) throw new Error(`no row ${i}`);
  return row;
}

describe('vaktija pack content', () => {
  it('getCities: 11 cities in the 1.0.0 order', () => {
    expect(getCities().map((c) => c.id)).toEqual([
      'podgorica',
      'niksic',
      'bar',
      'ulcinj',
      'bijelo-polje',
      'rozaje',
      'pljevlja',
      'berane',
      'plav',
      'herceg-novi',
      'cetinje',
    ]);
    expect(getCities()[0]).toEqual({ id: 'podgorica', name: 'Podgorica', lat: 42.4304, lng: 19.2594 });
    expect(getCities()[4]!.name).toBe('Bijelo Polje');
    expect(Object.keys(CITIES)).toEqual(getCities().map((c) => c.id));
  });
  it('getMethods: the four methods with the labels the app shows', () => {
    expect(getMethods()).toEqual([
      { id: 'izcg', name: 'Islamska zajednica u Crnoj Gori' },
      { id: 'mwl', name: 'Muslim World League' },
      { id: 'turkey', name: 'Diyanet (Turska)' },
      { id: 'ummalqura', name: 'Umm al-Qura' },
    ]);
  });
  it('IZCG_OFFSETS comes from the pack', () => {
    expect(IZCG_OFFSETS).toEqual({ fajr: 1, sunrise: -8, dhuhr: 1, asr: 1, maghrib: 8, isha: 2 });
    expect(getVaktijaPack().version).toBe('0.1');
  });
  it('rulePackVersion returns the bundled orthodox version', () => {
    expect(rulePackVersion()).toBe(RULE_PACK_VERSION);
  });
});

describe('fallbacks', () => {
  it('cityOf and methodOf resolve unknown ids to podgorica and izcg', () => {
    expect(cityOf('atlantida')).toEqual(cityOf('podgorica'));
    expect(cityOf('constructor')).toEqual(cityOf('podgorica'));
    expect(cityOf('__proto__')).toEqual(cityOf('podgorica'));
    expect(cityOf('cetinje').name).toBe('Cetinje');
    expect(methodOf('nope').id).toBe('izcg');
    expect(methodOf('constructor').id).toBe('izcg');
    expect(methodOf('turkey').id).toBe('turkey');
  });
  it('prayerTimes never throws on unknown ids and equals Podgorica / izcg', () => {
    expect(prayerTimes(day, 'atlantida', 'mwl')).toEqual(prayerTimes(day, 'podgorica', 'mwl'));
    expect(prayerTimes(day, 'podgorica', 'nope')).toEqual(prayerTimes(day, 'podgorica', 'izcg'));
    expect(() => prayerTimes(day, 'toString', 'hasOwnProperty')).not.toThrow();
  });
});

describe('settings against the active pack', () => {
  it('keeps known ids and throws on unknown ones', () => {
    const s = parseSettings({ city: 'cetinje', prayerMethod: 'turkey' });
    expect(s.city).toBe('cetinje');
    expect(s.prayerMethod).toBe('turkey');
    expect(() => parseSettings({ city: 'atlantida' })).toThrow();
    expect(() => parseSettings({ prayerMethod: 'nope' })).toThrow();
  });
  it('the per-key schema rejects unknown ids (app sanitize falls back)', () => {
    expect(SettingsSchema.shape.city.safeParse('atlantida').success).toBe(false);
    expect(SettingsSchema.shape.city.safeParse('constructor').success).toBe(false);
    expect(SettingsSchema.shape.prayerMethod.safeParse('nope').success).toBe(false);
    expect(SettingsSchema.shape.city.safeParse('bar').success).toBe(true);
  });
});

describe('VaktijaPackSchema', () => {
  it('accepts the bundled pack', () => {
    expect(VaktijaPackSchema.safeParse(raw).success).toBe(true);
  });
  it('rejects a pack without podgorica or izcg', () => {
    const a = clone();
    a.cities = a.cities.filter((c) => c.id !== 'podgorica');
    expect(VaktijaPackSchema.safeParse(a).success).toBe(false);
    const b = clone();
    b.methods = b.methods.filter((m) => m.id !== 'izcg');
    expect(VaktijaPackSchema.safeParse(b).success).toBe(false);
  });
  it('rejects duplicate ids, bad ids and unknown sources', () => {
    const a = clone();
    a.cities.push({ ...at(a.cities, 1) });
    expect(VaktijaPackSchema.safeParse(a).success).toBe(false);
    const b = clone();
    b.methods.push({ ...at(b.methods, 1) });
    expect(VaktijaPackSchema.safeParse(b).success).toBe(false);
    const c = clone();
    at(c.cities, 1).id = 'Nikšić';
    expect(VaktijaPackSchema.safeParse(c).success).toBe(false);
    const d = clone();
    at(d.cities, 1).src = 'nowhere';
    expect(VaktijaPackSchema.safeParse(d).success).toBe(false);
  });
  it('rejects a bad lat or lng', () => {
    const a = clone();
    at(a.cities, 1).lat = 91;
    expect(VaktijaPackSchema.safeParse(a).success).toBe(false);
    const b = clone();
    at(b.cities, 1).lng = -181;
    expect(VaktijaPackSchema.safeParse(b).success).toBe(false);
  });
  it('rejects bad offsets, bases and angles', () => {
    const a = clone();
    at(a.methods, 0).offsets.fajr = 1.5;
    expect(VaktijaPackSchema.safeParse(a).success).toBe(false);
    const b = clone();
    delete at(b.methods, 0).offsets.asr;
    expect(VaktijaPackSchema.safeParse(b).success).toBe(false);
    const c = clone();
    at(c.methods, 0).base = 'Nope';
    expect(VaktijaPackSchema.safeParse(c).success).toBe(false);
    const d = clone();
    at(d.methods, 0).angles.fajr = 0;
    expect(VaktijaPackSchema.safeParse(d).success).toBe(false);
    const e = clone();
    at(e.methods, 0).angles.ishaInterval = 90; // both isha and ishaInterval
    expect(VaktijaPackSchema.safeParse(e).success).toBe(false);
    const f = clone();
    delete at(f.methods, 0).angles.isha; // neither
    expect(VaktijaPackSchema.safeParse(f).success).toBe(false);
  });
  it('the plain id schema is regex only', () => {
    expect(VaktijaIdSchema.safeParse('kotor').success).toBe(true);
    expect(VaktijaIdSchema.safeParse('constructor').success).toBe(true);
    expect(VaktijaIdSchema.safeParse('-kotor').success).toBe(false);
    expect(VaktijaIdSchema.safeParse('Kotor').success).toBe(false);
    expect(VaktijaIdSchema.safeParse('a'.repeat(41)).success).toBe(false);
  });
});
