import { describe, expect, it } from 'vitest';
import {
  FORBID,
  ISLAMIC_PACK_VERSION,
  RULE_PACK_VERSION,
  hijriDate,
  islamicFastAllowed,
  nafilaSuggestion,
  parseIsoDate,
} from '../../src/index';
import { RulePackSchema } from '../../src/rules/rulePack';
import { IslamicPackSchema } from '../../src/calendar/hijriPack';
import orthodox from '../../rule-packs/orthodox.v0.1.json';
import islamic from '../../rule-packs/islamic.v0.1.json';

const day = (iso: string) => parseIsoDate(iso)!;
const naf = (iso: string) => nafilaSuggestion(day(iso), hijriDate(day(iso), 0));
const allowed = (iso: string) => islamicFastAllowed(hijriDate(day(iso), 0));
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const dates = (m: string, from: number, to: number) => range(from, to).map((d) => `${m}-${String(d).padStart(2, '0')}`);

describe('FORBID levels table', () => {
  const rows = {
    voda: ['meso', 'mlijecno', 'jaja', 'riba', 'ulje', 'vino', 'rakovi', 'mekusci'],
    ulje: ['meso', 'mlijecno', 'jaja', 'riba'],
    riba: ['meso', 'mlijecno', 'jaja'],
    bezmesa: ['meso'],
    mrsno: [],
  } as const;
  for (const [level, row] of Object.entries(rows)) {
    it(`${level} forbids ${row.join(', ') || 'nothing'} in order`, () => {
      expect([...FORBID[level as keyof typeof rows]]).toEqual(row);
      expect(orthodox.levels[level as keyof typeof rows].forbid).toEqual(row);
    });
  }
  it('pack versions', () => {
    expect(RULE_PACK_VERSION).toBe('0.3');
    expect(ISLAMIC_PACK_VERSION).toBe('0.2');
  });
});

describe('voluntary rows', () => {
  it('Ramazan: no suggestion, fast allowed', () => {
    expect(naf('2027-02-15')).toBeNull();
    expect(allowed('2027-02-15')).toBe(true);
  });
  it('Ramazanski bajram: none and not allowed', () => {
    expect(naf('2027-03-09')).toBeNull();
    expect(allowed('2027-03-09')).toBe(false);
  });
  it('Kurban-bajram and tesrik days: none and not allowed', () => {
    for (const iso of dates('2027-05', 16, 19)) {
      expect(naf(iso)).toBeNull();
      expect(allowed(iso)).toBe(false);
    }
  });
  it('Arefat', () => expect(naf('2027-05-15')).toBe('Dan Arefata'));
  it('Ašura 9 and 10 Muharrem', () => {
    expect(naf('2027-06-14')).toBe('Ašura');
    expect(naf('2027-06-15')).toBe('Ašura');
  });
  it('Šest dana ševvala', () => {
    for (const iso of dates('2027-03', 10, 15)) expect(naf(iso)).toBe('Šest dana ševvala');
  });
  it('Bijeli dani names the day and month', () => {
    expect(naf('2026-12-22')).toBe('Bijeli dani, 13. redžeb');
  });
  it('Monday and Thursday', () => {
    expect(naf('2026-12-14')).toBe('Ponedjeljak, sunnet post');
    expect(naf('2026-12-17')).toBe('Četvrtak, sunnet post');
    expect(naf('2026-12-15')).toBeNull();
  });
  it('exclude wins over suggest', () => {
    expect(naf('2027-05-19')).toBeNull();
    expect(naf('2027-02-08')).toBeNull();
  });
});

type LevelDraft = { forbid: string[] };
type OrthodoxDraft = { levels: { voda: LevelDraft; mrsno?: LevelDraft } };
type RowDraft = { m?: number; d?: number[]; wd?: number[] };
type IslamicDraft = { voluntary: { exclude: RowDraft[]; suggest: RowDraft[] } };
const orthodoxDraft = () => structuredClone(orthodox) as unknown as OrthodoxDraft;
const islamicDraft = () => structuredClone(islamic) as unknown as IslamicDraft;

describe('schemas', () => {
  it('reject an unknown category and a missing level', () => {
    const bad = orthodoxDraft();
    bad.levels.voda.forbid.push('kamen');
    expect(RulePackSchema.safeParse(bad).success).toBe(false);
    const missing = orthodoxDraft();
    delete missing.levels.mrsno;
    expect(RulePackSchema.safeParse(missing).success).toBe(false);
    expect(RulePackSchema.safeParse(orthodox).success).toBe(true);
  });
  it('reject d outside 1 to 30, m outside 1 to 12 and wd on exclude', () => {
    const d = islamicDraft();
    d.voluntary.suggest[0]!.d = [0, 31];
    expect(IslamicPackSchema.safeParse(d).success).toBe(false);
    const m = islamicDraft();
    m.voluntary.exclude[0]!.m = 13;
    expect(IslamicPackSchema.safeParse(m).success).toBe(false);
    const wd = islamicDraft();
    wd.voluntary.exclude[0]!.wd = [1];
    expect(IslamicPackSchema.safeParse(wd).success).toBe(false);
    expect(IslamicPackSchema.safeParse(islamic).success).toBe(true);
  });
});
