import { afterEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  FORBID,
  REFERENCE_IDS,
  RULE_PACK_VERSION,
  checkReferenceRow,
  closestCity,
  dayPlan,
  getCities,
  getMethods,
  hijriDate,
  isoDate,
  methodOf,
  parseIsoDate,
  resetReferenceData,
  rulePackVersion,
  setReferenceData,
} from '../../src/index';
import { compareVersions } from '../../src/reference';
import orthodox from '../../rule-packs/orthodox.v0.1.json';
import islamic from '../../rule-packs/islamic.v0.1.json';
import vaktija from '../../rule-packs/vaktija.v0.1.json';

afterEach(() => resetReferenceData());

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
/** A version one minor step above the bundled one. */
const newer = (v: string): string => {
  const p = v.split('.').map(Number);
  p[p.length - 1] = p[p.length - 1]! + 1;
  return p.join('.');
};
const day = (iso: string) => parseIsoDate(iso)!;
const settings = {
  ...DEFAULT_SETTINGS,
  practices: { ...DEFAULT_SETTINGS.practices, orthodox: true, ramadan: false, nafila: false },
};

function newOrthodox() {
  const p = clone(orthodox);
  p.version = newer(p.version);
  p.weekly.level = 'ulje'; // an ordinary Wednesday is now ulje instead of voda
  p.levels.bezmesa.forbid = ['meso', 'jaja'];
  return p;
}
function newIslamic() {
  const p = clone(islamic);
  p.version = newer(p.version);
  p.monthStarts = p.monthStarts.map((a) => ({ ...a, start: isoDate(day(a.start) + 1) }));
  return p;
}
function newVaktija() {
  const p = clone(vaktija);
  p.version = newer(p.version);
  p.cities.push({ id: 'kotor', name: 'Kotor', lat: 42.4247, lng: 18.7712, src: p.cities[0]!.src });
  return p;
}

describe('compareVersions', () => {
  it('compares numeric parts, a missing part is 0', () => {
    expect(compareVersions('0.10', '0.9')).toBe(1);
    expect(compareVersions('0.9', '0.10')).toBe(-1);
    expect(compareVersions('0.1', '0.1.0')).toBe(0);
    expect(compareVersions('1', '0.9')).toBe(1);
    expect(compareVersions('x', '0.1')).toBeNaN();
  });
});

describe('setReferenceData: newer packs', () => {
  it('installs orthodox: version, FORBID and dayPlan follow it, and reset goes back', () => {
    const wed = day('2026-09-02');
    const before = dayPlan(wed, settings).level;
    expect(before).toBe('voda');
    const bundledBezmesa = [...FORBID.bezmesa];
    expect(setReferenceData({ orthodox: newOrthodox() })).toEqual(['orthodox']);
    expect(rulePackVersion()).toBe(newer(RULE_PACK_VERSION));
    expect(FORBID.bezmesa).toEqual(['meso', 'jaja']);
    expect(dayPlan(wed, settings).level).toBe('ulje');
    resetReferenceData();
    expect(rulePackVersion()).toBe(RULE_PACK_VERSION);
    expect(FORBID.bezmesa).toEqual(bundledBezmesa);
    expect(dayPlan(wed, settings).level).toBe('voda');
  });

  it('installs vaktija: a 12th city, getCities and closestCity follow it', () => {
    const n = getCities().length;
    expect(setReferenceData({ vaktija: newVaktija() })).toEqual(['vaktija']);
    expect(getCities()).toHaveLength(n + 1);
    expect(closestCity(42.42, 18.77)).toBe('kotor');
    resetReferenceData();
    expect(getCities()).toHaveLength(n);
    expect(closestCity(42.42, 18.77)).not.toBe('kotor');
  });

  it('installs islamic: the Hijri month start follows it', () => {
    const probe = day(islamic.monthStarts[1]!.start);
    const was = hijriDate(probe);
    expect(setReferenceData({ islamic: newIslamic() })).toEqual(['islamic']);
    const now = hijriDate(probe);
    expect(now).not.toEqual(was);
    resetReferenceData();
    expect(hijriDate(probe)).toEqual(was);
  });

  it('installs all three at once', () => {
    expect(setReferenceData({ orthodox: newOrthodox(), islamic: newIslamic(), vaktija: newVaktija() })).toEqual([
      'orthodox',
      'islamic',
      'vaktija',
    ]);
  });
});

describe('setReferenceData: rejected packs', () => {
  it('skips an older pack', () => {
    const p = newOrthodox();
    p.version = '0.0.1';
    expect(setReferenceData({ orthodox: p })).toEqual([]);
    expect(rulePackVersion()).toBe(RULE_PACK_VERSION);
  });
  it('accepts an equal version (rollback to the bundled content)', () => {
    expect(setReferenceData({ orthodox: newOrthodox() })).toEqual(['orthodox']);
    expect(setReferenceData({ orthodox: clone(orthodox) })).toEqual(['orthodox']);
    expect(rulePackVersion()).toBe(RULE_PACK_VERSION);
    expect(dayPlan(day('2026-09-02'), settings).level).toBe('voda');
  });
  it('skips a broken pack and a non-object', () => {
    const p = newOrthodox() as Record<string, unknown>;
    delete p.free;
    expect(setReferenceData({ orthodox: p, islamic: 5, vaktija: null })).toEqual([]);
    expect(rulePackVersion()).toBe(RULE_PACK_VERSION);
  });
  it('skips a vaktija pack without podgorica', () => {
    const p = newVaktija();
    p.cities = p.cities.filter((c) => c.id !== 'podgorica');
    expect(setReferenceData({ vaktija: p })).toEqual([]);
    expect(getCities().some((c) => c.id === 'podgorica')).toBe(true);
    expect(getCities().some((c) => c.id === 'kotor')).toBe(false);
  });
  it('skips an islamic pack whose month starts do not fit together', () => {
    const p = newIslamic();
    p.monthStarts[1]!.start = p.monthStarts[0]!.start; // not after the first
    expect(setReferenceData({ islamic: p })).toEqual([]);
    expect(() => hijriDate(day('2026-12-01'))).not.toThrow();
  });
  it('one bad pack does not stop the others', () => {
    const bad = clone(vaktija) as Record<string, unknown>;
    bad.cities = [];
    expect(setReferenceData({ orthodox: newOrthodox(), islamic: 'x', vaktija: bad })).toEqual(['orthodox']);
    expect(rulePackVersion()).toBe(newer(RULE_PACK_VERSION));
    expect(setReferenceData({})).toEqual([]);
  });
  it('never throws on odd input', () => {
    expect(() => setReferenceData(undefined as never)).not.toThrow();
    expect(() => setReferenceData({ orthodox: { version: {} } })).not.toThrow();
  });
});

describe('method params follow the vaktija pack', () => {
  it('a changed izcg offset shows in methodOf', () => {
    const p = newVaktija();
    p.methods.find((m) => m.id === 'izcg')!.offsets.fajr += 3;
    const was = methodOf('izcg').offsets.fajr;
    setReferenceData({ vaktija: p });
    expect(methodOf('izcg').offsets.fajr).toBe(was + 3);
    expect(getMethods().length).toBeGreaterThan(0);
  });
});

describe('checkReferenceRow', () => {
  it('lists the ids', () => {
    expect([...REFERENCE_IDS]).toEqual(['orthodox', 'islamic', 'vaktija', 'vaktija-times']);
  });
  it('accepts the bundled packs under their ids', () => {
    expect(checkReferenceRow('orthodox', orthodox)).toBe(true);
    expect(checkReferenceRow('islamic', islamic)).toBe(true);
    expect(checkReferenceRow('vaktija', vaktija)).toBe(true);
  });
  it('rejects a wrong id, a broken row and an unknown id', () => {
    expect(checkReferenceRow('islamic', orthodox)).toBe(false);
    expect(checkReferenceRow('orthodox', { ...orthodox, id: 'other' })).toBe(false);
    expect(checkReferenceRow('vaktija', { ...vaktija, cities: [] })).toBe(false);
    expect(checkReferenceRow('nope', orthodox)).toBe(false);
    expect(checkReferenceRow('orthodox', null)).toBe(false);
    expect(checkReferenceRow('vaktija-times', {})).toBe(false);
  });
});
