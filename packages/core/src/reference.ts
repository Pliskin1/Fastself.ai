import { getBundledIslamicPack, getIslamicPack, IslamicPackSchema, setActiveIslamicPack } from './calendar/hijriPack';
import type { IslamicPack } from './calendar/hijriPack';
import { monthTable } from './calendar/hijriDate';
import { FORBID } from './meals/data';
import { applyVaktijaPack } from './prayer/cities';
import { parsePrayerTable, setPrayerTable } from './prayer/table';
import { BUNDLED_VAKTIJA_PACK, VaktijaPackSchema } from './prayer/vaktijaPack';
import type { VaktijaPack } from './prayer/vaktijaPack';
import { getBundledRulePack, RulePackSchema, setActiveRulePack } from './rules/rulePack';
import type { RulePack } from './rules/rulePack';
import type { Category, FoodLevel } from './types';

/** Ids of the downloadable reference rows. */
export const REFERENCE_IDS = ['orthodox', 'islamic', 'vaktija', 'vaktija-times'] as const;
export type ReferenceId = (typeof REFERENCE_IDS)[number];

/** Downloaded packs as parsed JSON (unchecked); each is installed on its own. */
export type ReferenceData = { orthodox?: unknown; islamic?: unknown; vaktija?: unknown };

const LEVELS: readonly FoodLevel[] = ['voda', 'ulje', 'riba', 'bezmesa', 'mrsno'];

/** Compares dot-separated numeric versions; a missing part is 0. NaN when a part is not a number. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((p) => (/^\d+$/.test(p) ? Number(p) : NaN));
  const pb = b.split('.').map((p) => (/^\d+$/.test(p) ? Number(p) : NaN));
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (Number.isNaN(x) || Number.isNaN(y)) return NaN;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/** Accepted when the version is parseable and not older than the bundled one. */
function acceptable(version: string, bundled: string): boolean {
  const c = compareVersions(version, bundled);
  return !Number.isNaN(c) && c >= 0;
}

/** Refills FORBID in place (the edge bundle imports it from meals/data, so it cannot grow a setter). */
function fillForbid(pack: RulePack): void {
  const target = FORBID as unknown as Record<FoodLevel, readonly Category[]>;
  for (const lvl of LEVELS) target[lvl] = [...pack.levels[lvl].forbid] as Category[];
}

function installOrthodox(data: unknown): boolean {
  const r = RulePackSchema.safeParse(data);
  if (!r.success || !acceptable(r.data.version, getBundledRulePack().version)) return false;
  setActiveRulePack(r.data);
  fillForbid(r.data);
  return true;
}

function installIslamic(data: unknown): boolean {
  const r = IslamicPackSchema.safeParse(data);
  if (!r.success || !acceptable(r.data.version, getBundledIslamicPack().version)) return false;
  const before: IslamicPack = getIslamicPack();
  setActiveIslamicPack(r.data);
  try {
    monthTable(); // builds the month table; throws when the month starts do not fit together
  } catch {
    setActiveIslamicPack(before === getBundledIslamicPack() ? null : before);
    return false;
  }
  return true;
}

function installVaktija(data: unknown): boolean {
  const r = VaktijaPackSchema.safeParse(data);
  if (!r.success || !acceptable(r.data.version, BUNDLED_VAKTIJA_PACK.version)) return false;
  applyVaktijaPack(r.data as VaktijaPack);
  return true;
}

/**
 * Installs downloaded packs, each on its own: a pack that fails its schema or is older than the bundled one is
 * skipped. Returns the ids it installed. Never throws.
 */
export function setReferenceData(data: ReferenceData): ('orthodox' | 'islamic' | 'vaktija')[] {
  const done: ('orthodox' | 'islamic' | 'vaktija')[] = [];
  const steps = [
    ['orthodox', installOrthodox],
    ['islamic', installIslamic],
    ['vaktija', installVaktija],
  ] as const;
  for (const [id, fn] of steps) {
    if (data?.[id] === undefined) continue;
    try {
      if (fn(data[id])) done.push(id);
    } catch {
      // one bad pack never stops the others
    }
  }
  return done;
}

/** Back to the bundled packs and no table of times (for tests and the app's cache reset). */
export function resetReferenceData(): void {
  setActiveRulePack(null);
  fillForbid(getBundledRulePack());
  setActiveIslamicPack(null);
  applyVaktijaPack(BUNDLED_VAKTIJA_PACK);
  setPrayerTable(null);
}

/** True when a downloaded row passes the schema of its id and carries that id. Never throws. */
export function checkReferenceRow(id: string, data: unknown): boolean {
  try {
    switch (id) {
      case 'orthodox':
        return RulePackSchema.safeParse(data).success && (data as { id?: unknown }).id === id;
      case 'islamic':
        return IslamicPackSchema.safeParse(data).success && (data as { id?: unknown }).id === id;
      case 'vaktija':
        return VaktijaPackSchema.safeParse(data).success && (data as { id?: unknown }).id === id;
      case 'vaktija-times':
        return parsePrayerTable(data) !== null;
      default:
        return false;
    }
  } catch {
    return false;
  }
}
