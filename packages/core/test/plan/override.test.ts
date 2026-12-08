import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  dayPlan,
  forbiddenFor,
  hijriDate,
  islamicFastAllowed,
  overrideRows,
  parseIsoDate,
  parseSettings,
  planNotifications,
  rangeStats,
  ramadanMonth,
  epochFromLocal,
  withDayOverride,
} from '../../src/index';
import type { DayNum, DayOverride, Settings } from '../../src/index';

const day = (iso: string) => parseIsoDate(iso)!;
const mk = (p: Partial<Settings['practices']>, rest: Partial<Settings> = {}): Settings => ({
  ...DEFAULT_SETTINGS,
  prayerMethod: 'mwl',
  ...rest,
  practices: { ...DEFAULT_SETTINGS.practices, ...p },
});
const ov = (n: DayNum, o: Partial<DayOverride>): Record<DayNum, DayOverride> => ({ [n]: { reason: '', ...o } });

const WED = day('2026-12-02'); // Bozicni post, voda
const ORD = day('2026-09-01'); // ordinary Tuesday
const RAM = day('2027-02-10'); // Ramadan day 3
const BAJRAM = day('2027-03-09'); // 1 Shawwal
const MON = day('2026-12-07'); // Monday: sunnet suggestion
const TUE = day('2026-12-08'); // Tuesday, no suggestion

function findHijri(m: number, d: number, from: DayNum): DayNum {
  for (let n = from; n < from + 400; n++) {
    const h = hijriDate(n, 0);
    if (h.m === m && h.d === d) return n;
  }
  throw new Error('not found');
}

describe('Orthodox override', () => {
  it('voda to ulje allows oil, mrsno to voda forbids it', () => {
    const s = mk({ orthodox: true }, { dayOverrides: ov(WED, { orthodox: 'ulje' }) });
    const p = dayPlan(WED, s);
    expect(p.level).toBe('ulje');
    expect(p.ruleLevel).toBe('voda');
    expect(p.orthFast).toBe(true);
    expect(p.overridden).toBe(true);
    expect(p.title).toBe('Post na ulju');
    expect(forbiddenFor(p, s).ulje).toBeUndefined();
    const s2 = mk({ orthodox: true }, { dayOverrides: ov(ORD, { orthodox: 'voda' }) });
    const q = dayPlan(ORD, s2);
    expect(q.level).toBe('voda');
    expect(q.orthFast).toBe(true);
    expect(q.headline).toBe('orthodox');
    expect(forbiddenFor(q, s2).ulje).toBeDefined();
  });
  it('a fast day switched to mrsno is a free day that keeps the rule visible', () => {
    const s = mk({ orthodox: true }, { dayOverrides: ov(WED, { orthodox: 'mrsno' }) });
    const p = dayPlan(WED, s);
    expect(p.orthFast).toBe(false);
    expect(p.headline).toBe('none');
    expect(p.title).toBe('Danas ne postiš');
    expect(p.sub).toBe('Božićni post, 5. dan od 40');
    expect(p.overridden).toBe(true);
    expect(rangeStats(WED, 1, s).free).toBe(1);
    expect(rangeStats(WED, 1, mk({ orthodox: true })).voda).toBe(1);
  });
  it('an override equal to the rule gives overridden false', () => {
    const s = mk({ orthodox: true }, { dayOverrides: ov(ORD, { orthodox: 'mrsno' }) });
    expect(dayPlan(ORD, s).overridden).toBe(false);
  });
  it('is ignored when the practice is off', () => {
    const s = mk({}, { dayOverrides: ov(WED, { orthodox: 'mrsno' }) });
    expect(dayPlan(WED, s).overridden).toBe(false);
    expect(dayPlan(WED, s)).toEqual(dayPlan(WED, mk({})));
  });
  it('does not touch the next day', () => {
    const s = mk({ orthodox: true }, { dayOverrides: ov(WED, { orthodox: 'mrsno' }) });
    expect(dayPlan(WED + 1, s)).toEqual(dayPlan(WED + 1, mk({ orthodox: true })));
  });
});

describe('Ramadan override', () => {
  const base = mk({ ramadan: true });
  const off = mk({ ramadan: true }, { dayOverrides: ov(RAM, { islamic: false }) });
  it('a day switched off has no Ramadan window and counts as kaza', () => {
    const p = dayPlan(RAM, off);
    expect(p.ramadanDay).toBe(0);
    expect(p.window).toBeNull();
    expect(p.kaza).toBe(true);
    expect(p.overridden).toBe(true);
    expect(p.headline).toBe('none');
    expect(p.title).toBe('Danas ne postiš');
    expect(p.sub).toBe('3. ramazan, dan za naknadu');
    expect(p.ramadan!.kazaCount).toBe(ramadanMonth(RAM, base)!.kazaCount + 1);
    expect(p.ramadan!.exceptionDays).toEqual([]);
    expect(rangeStats(RAM, 1, off).free).toBe(1);
    expect(rangeStats(RAM, 1, base).ramadan).toBe(1);
  });
  it('plans no sehur or iftar for it', () => {
    const now = epochFromLocal(RAM - 1, 0);
    const r = { evening: true, ramadan: true, window: true, ifEnd: true };
    const kinds = (s: Settings) =>
      planNotifications(RAM - 1, s, now, r)
        .filter((x) => x.n === RAM)
        .map((x) => x.kind);
    expect(kinds(base)).toEqual(expect.arrayContaining(['sehur', 'iftar']));
    expect(kinds(off)).not.toContain('sehur');
    expect(kinds(off)).not.toContain('iftar');
  });
  it('a day that is also an exception counts once, and the exception path wins', () => {
    const s = mk({ ramadan: true }, { exceptions: { [RAM]: 'zdravlje' }, dayOverrides: ov(RAM, { islamic: false }) });
    const p = dayPlan(RAM, s);
    expect(p.headline).toBe('exception');
    expect(p.overridden).toBe(false);
    expect(p.ramadan!.kazaCount).toBe(1);
    expect(ramadanMonth(RAM, s)!.kazaCount).toBe(1);
  });
  it('an override outside this Ramadan or with Ramadan off is not counted', () => {
    const s = mk({ ramadan: true }, { dayOverrides: ov(RAM - 30, { islamic: false }) });
    expect(ramadanMonth(RAM, s)!.kazaCount).toBe(0);
    expect(ramadanMonth(RAM, { ...off, practices: { ...off.practices, ramadan: false } })!.kazaCount).toBe(0);
  });
  it('Orthodox and Ramadan together: the kaza note is appended', () => {
    const s = mk({ ramadan: true, orthodox: true }, { dayOverrides: ov(RAM, { islamic: false }) });
    const p = dayPlan(RAM, s);
    expect(p.orthFast).toBe(true); // 2027-02-10 is a Wednesday
    expect(p.headline).toBe('orthodox');
    expect(p.sub).toBe('Običan dan, 3. ramazan za naknadu'.replace('Običan dan', p.orthodox!.reasons[0]!.label));
  });
  it('IF switched off inside Ramadan keeps the Ramadan window', () => {
    const c = dayPlan(RAM, mk({ ramadan: true, ifOn: true }));
    const p = dayPlan(RAM, mk({ ramadan: true, ifOn: true }, { dayOverrides: ov(RAM, { ifOn: false }) }));
    expect(p.ifHours).toBe(0);
    expect(p.window!.kind).toBe('ramazan');
    expect(p.window!.start).toBe(c.window!.start);
    expect(p.window!.end).toBeGreaterThanOrEqual(c.window!.end);
    expect(p.overridden).toBe(true);
  });
  it('Ramadan off and IF on: the IF window and a kaza note', () => {
    const s = mk({ ramadan: true, ifOn: true }, { dayOverrides: ov(RAM, { islamic: false }) });
    const p = dayPlan(RAM, s);
    expect(p.headline).toBe('if');
    expect(p.window!.kind).toBe('if');
    expect(p.sub.endsWith(', 3. ramazan za naknadu')).toBe(true);
  });
});

describe('Voluntary fast override', () => {
  it('switching on outside Ramadan gives the own fajr and maghrib window', () => {
    const s = mk({ nafila: true }, { dayOverrides: ov(TUE, { islamic: true }) });
    const p = dayPlan(TUE, s);
    expect(p.nafilaFast).toBe(true);
    expect(p.window!.kind).toBe('nafila');
    expect(p.window!.start).toBe(p.times!.maghrib);
    expect(p.window!.end).toBe(p.times!.fajr + 1440);
    expect(p.headline).toBe('nafila');
    expect(p.title).toBe('Dobrovoljni post');
    expect(p.sub).toBe('Post od zore do akšama');
    expect(p.overridden).toBe(true);
  });
  it('switching on a suggested day keeps the suggestion label', () => {
    const p = dayPlan(MON, mk({ nafila: true }, { dayOverrides: ov(MON, { islamic: true }) }));
    expect(p.sub).toBe('Ponedjeljak, sunnet post');
  });
  it('works with only the Ramadan practice on', () => {
    const p = dayPlan(TUE, mk({ ramadan: true }, { dayOverrides: ov(TUE, { islamic: true }) }));
    expect(p.nafilaFast).toBe(true);
  });
  it('a picked day switched off is no longer offered', () => {
    const s = mk({ nafila: true }, { nafilaDays: { [MON]: true }, dayOverrides: ov(MON, { islamic: false }) });
    const p = dayPlan(MON, s);
    expect(p.nafilaFast).toBe(false);
    expect(p.nafila).toBeNull();
    expect(p.title).toBe('Danas ne postiš');
    expect(p.sub).toBe('Ponedjeljak, sunnet post');
    expect(p.overridden).toBe(true);
  });
  it('1 Shawwal and 10-13 Dhu al-Hijja cannot be switched on', () => {
    const s = mk({ ramadan: true, nafila: true }, { dayOverrides: ov(BAJRAM, { islamic: true }) });
    expect(dayPlan(BAJRAM, s).nafilaFast).toBe(false);
    expect(dayPlan(BAJRAM, s).overridden).toBe(false);
    expect(overrideRows(BAJRAM, s).find((r) => r.practice === 'islamic')!.canFast).toBe(false);
    expect(withDayOverride(s, BAJRAM, { islamic: true })[BAJRAM]).toBeUndefined();
    const eid = findHijri(12, 10, day('2026-05-01'));
    expect(islamicFastAllowed(hijriDate(eid, 0))).toBe(false);
    expect(islamicFastAllowed(hijriDate(eid - 2, 0))).toBe(true);
    expect(withDayOverride(s, eid, { islamic: true })[eid]).toBeUndefined();
  });
});

describe('IF override', () => {
  it('switched off removes the window and the plan stays otherwise', () => {
    const s = mk({ ifOn: true }, { dayOverrides: ov(TUE, { ifOn: false }) });
    const p = dayPlan(TUE, s);
    expect(p.ifHours).toBe(0);
    expect(p.window).toBeNull();
    expect(p.overridden).toBe(true);
    expect(p.headline).toBe('none');
  });
  it('a minor gets no IF row and nothing stored', () => {
    const s = mk({ ifOn: true, orthodox: true }, { minor: true });
    expect(overrideRows(TUE, s).map((r) => r.practice)).toEqual(['orthodox']);
    expect(withDayOverride(s, TUE, { ifOn: false })[TUE]).toBeUndefined();
    expect(dayPlan(TUE, { ...s, dayOverrides: ov(TUE, { ifOn: false }) }).overridden).toBe(false);
  });
});

describe('exceptions, reason and stale overrides', () => {
  it('an exception day ignores overrides', () => {
    const s = mk(
      { orthodox: true, ifOn: true },
      { exceptions: { [WED]: 'drugo' }, dayOverrides: ov(WED, { orthodox: 'voda', ifOn: false }) },
    );
    const p = dayPlan(WED, s);
    expect(p.headline).toBe('exception');
    expect(p.overridden).toBe(false);
    expect(p.level).toBe('mrsno');
  });
  it('the reason is in neither title nor sub', () => {
    const s = mk({ orthodox: true }, { dayOverrides: { [WED]: { orthodox: 'mrsno', reason: 'tajna-rijec' } } });
    const p = dayPlan(WED, s);
    expect(p.title + p.sub).not.toContain('tajna-rijec');
  });
  it('a stale override gives overridden false', () => {
    const s = mk({ orthodox: true }, { dayOverrides: ov(WED, { orthodox: 'voda' }) });
    expect(dayPlan(WED, s).overridden).toBe(false);
    expect(dayPlan(WED, s)).toEqual(dayPlan(WED, mk({ orthodox: true })));
  });
});

describe('overrideRows', () => {
  it('one row per practice that is on, in order', () => {
    const s = mk({ orthodox: true, nafila: true, ifOn: true });
    expect(overrideRows(WED, s).map((r) => r.practice)).toEqual(['orthodox', 'islamic', 'if']);
    expect(overrideRows(WED, mk({}))).toEqual([]);
  });
  it('reports computed and effective values', () => {
    const s = mk({ orthodox: true, ramadan: true }, { dayOverrides: ov(RAM, { islamic: false, orthodox: 'mrsno' }) });
    const rows = overrideRows(RAM, s);
    const isl = rows.find((r) => r.practice === 'islamic')!;
    expect(isl).toMatchObject({ computedFast: true, fast: false, canFast: true, overridden: true });
    const orth = rows.find((r) => r.practice === 'orthodox')!;
    expect(orth.computedLevel).toBe(dayPlan(RAM, mk({ orthodox: true, ramadan: true })).level);
    expect(orth.level).toBe('mrsno');
  });
  it('returns rows on an exception day', () => {
    const s = mk({ orthodox: true }, { exceptions: { [WED]: 'drugo' } });
    expect(overrideRows(WED, s)).toHaveLength(1);
  });
});

describe('withDayOverride', () => {
  const s = mk({ orthodox: true, ifOn: true });
  it('drops a value equal to the computed one and removes an empty day', () => {
    expect(withDayOverride(s, WED, { orthodox: 'voda' })).toEqual({});
  });
  it('stores a different value with a trimmed, cut reason', () => {
    const out = withDayOverride(s, WED, { orthodox: 'ulje', reason: `  ${'x'.repeat(100)}  ` });
    expect(out[WED]!.orthodox).toBe('ulje');
    expect(out[WED]!.reason).toHaveLength(80);
  });
  it('null resets a field, undefined keeps it, and the day goes with its last field', () => {
    const a = withDayOverride(s, WED, { orthodox: 'ulje', ifOn: false, reason: 'r' });
    expect(a[WED]).toEqual({ orthodox: 'ulje', ifOn: false, reason: 'r' });
    const keep = withDayOverride({ ...s, dayOverrides: a }, WED, { reason: 'q' });
    expect(keep[WED]).toEqual({ orthodox: 'ulje', ifOn: false, reason: 'q' });
    const b = withDayOverride({ ...s, dayOverrides: a }, WED, { orthodox: null });
    expect(b[WED]).toEqual({ ifOn: false, reason: 'r' });
    const c = withDayOverride({ ...s, dayOverrides: b }, WED, { ifOn: null });
    expect(c).toEqual({});
  });
  it('ifOn true is never stored; null on the whole change resets the day', () => {
    expect(withDayOverride(s, WED, { ifOn: true })).toEqual({});
    const a = ov(WED, { orthodox: 'ulje' });
    expect(withDayOverride({ ...s, dayOverrides: a }, WED, null)).toEqual({});
  });
  it('ignores a practice that is off, and keeps other days and does not mutate', () => {
    const base = mk({}, { dayOverrides: ov(ORD, { orthodox: 'voda' }) });
    const out = withDayOverride(base, WED, { orthodox: 'ulje', islamic: true, ifOn: false });
    expect(out).toEqual(ov(ORD, { orthodox: 'voda' }));
    expect(out).not.toBe(base.dayOverrides);
    expect(base.dayOverrides).toEqual(ov(ORD, { orthodox: 'voda' }));
  });
  it('islamic equal to the computed fast is dropped', () => {
    const r = mk({ ramadan: true });
    expect(withDayOverride(r, RAM, { islamic: true })).toEqual({});
    expect(withDayOverride(r, RAM, { islamic: false })[RAM]!.islamic).toBe(false);
  });
});

describe('schema and properties', () => {
  it('parseSettings defaults dayOverrides and validates days', () => {
    expect(parseSettings({}).dayOverrides).toEqual({});
    expect(parseSettings({ dayOverrides: { '5': { orthodox: 'ulje', reason: '' } } }).dayOverrides[5]).toEqual({
      orthodox: 'ulje',
      reason: '',
    });
    expect(() => parseSettings({ dayOverrides: { '5': { ifOn: true, reason: '' } } })).toThrow();
    expect(() => parseSettings({ dayOverrides: { '5': { reason: 'x'.repeat(81) } } })).toThrow();
  });
  it('an override never changes prayer times, and none leaves the plan identical', () => {
    const levels = ['voda', 'ulje', 'riba', 'bezmesa', 'mrsno'] as const;
    fc.assert(
      fc.property(
        fc.integer({ min: day('2026-11-01'), max: day('2027-04-01') }),
        fc.constantFrom(...levels),
        fc.option(fc.boolean(), { nil: undefined }),
        (n, lvl, isl) => {
          const base = mk({ orthodox: true, ramadan: true, nafila: true, ifOn: true });
          const s = { ...base, dayOverrides: ov(n, { orthodox: lvl, ...(isl === undefined ? {} : { islamic: isl }) }) };
          expect(dayPlan(n, s).times).toEqual(dayPlan(n, base).times);
          expect(dayPlan(n, { ...base, dayOverrides: {} })).toEqual(dayPlan(n, base));
          const stored = withDayOverride(base, n, { orthodox: lvl })[n];
          if (stored) expect(dayPlan(n, { ...base, dayOverrides: { [n]: stored } }).overridden).toBe(true);
        },
      ),
    );
  });
});
