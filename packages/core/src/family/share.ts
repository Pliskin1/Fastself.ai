import { z } from 'zod';
import { dayPlan } from '../plan/dayPlan';
import { VaktijaIdSchema } from '../prayer/vaktijaPack';
import { DEFAULT_SETTINGS, SettingsSchema } from '../settings';
import type { DayNum, DayPlan, FamilyShare, Settings } from '../types';

const S = SettingsSchema.shape;

/** Shape of the shared payload (stored as jsonb). Unknown keys are stripped, like SettingsSchema. */
export const FamilyShareSchema = z.object({
  v: z.literal(1),
  name: z
    .string()
    .trim()
    .min(1)
    .max(24)
    .regex(/^[^\u0000-\u001f\u007f-\u009f]+$/),
  practices: S.practices,
  ifPlan: S.ifPlan,
  strictness: S.strictness,
  city: VaktijaIdSchema,
  prayerMethod: VaktijaIdSchema,
  ramadanShift: S.ramadanShift,
});

// Compile-time check: the schema output and FamilyShare are assignable both ways.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
export const _familyShareTypeCheck: Same<z.infer<typeof FamilyShareSchema>, FamilyShare> = true;

/**
 * Picks the shareable fields of the settings. Throws on an invalid name; the UI validates the name first.
 * The IF practice is the effective one: off for a minor, because `minor` itself is never shared.
 */
export function familyShareOf(settings: Settings, name: string): FamilyShare {
  const p = settings.practices;
  return FamilyShareSchema.parse({
    v: 1,
    name,
    practices: {
      orthodox: p.orthodox,
      ramadan: p.ramadan,
      nafila: p.nafila,
      ifOn: p.ifOn && !settings.minor,
    },
    ifPlan: settings.ifPlan,
    strictness: settings.strictness,
    city: settings.city,
    prayerMethod: settings.prayerMethod,
    ramadanShift: settings.ramadanShift,
  });
}

/**
 * The plan of a day by the family member's practices only, not by his single-day choices
 * (exceptions, day overrides and picked voluntary days are not in a share).
 */
export function familyDayPlan(n: DayNum, share: FamilyShare): DayPlan {
  return dayPlan(n, {
    ...DEFAULT_SETTINGS,
    practices: { ...share.practices },
    ifPlan: share.ifPlan,
    strictness: share.strictness,
    city: share.city,
    prayerMethod: share.prayerMethod,
    ramadanShift: share.ramadanShift,
  });
}
