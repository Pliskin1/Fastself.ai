import { CalculationMethod, Madhab } from 'adhan';
import type { CalculationParameters } from 'adhan';
import type { PrayerMethod } from '../types';
import { BUNDLED_VAKTIJA_PACK, getVaktijaPack } from './vaktijaPack';
import type { VaktijaMethod } from './vaktijaPack';

export type MinuteOffsets = {
  fajr: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
};

/**
 * Minute offsets of the "izcg" method (D-13), from the bundled vaktija pack. Calibrated 2026-11-23 against the
 * official IZ CG vaktija for Podgorica, November 2026 (docs/reference/sources/monteislam-vaktija-podgorica-2026-11-23.md):
 * all 30 days x 6 times match within 1 minute. Sunrise -8 and maghrib +8 are IZ CG's safety minutes.
 */
export const IZCG_OFFSETS: Readonly<MinuteOffsets> = {
  ...(BUNDLED_VAKTIJA_PACK.methods.find((m) => m.id === 'izcg')?.offsets as MinuteOffsets),
};

/** The methods of the active pack in pack order. */
export function getMethods(): { id: PrayerMethod; name: string }[] {
  return getVaktijaPack().methods.map(({ id, name }) => ({ id, name }));
}

/** A method of the active pack by id; an unknown id gives izcg. */
export function methodOf(id: PrayerMethod): VaktijaMethod {
  const { methods } = getVaktijaPack();
  return methods.find((m) => m.id === id) ?? methods.find((m) => m.id === 'izcg') ?? methods[0]!;
}

/** adhan parameters for a method (Shafi asr). An unknown id uses izcg. */
export function methodParams(id: PrayerMethod): CalculationParameters {
  const m = methodOf(id);
  const p = CalculationMethod[m.base]();
  p.fajrAngle = m.angles.fajr;
  p.ishaAngle = m.angles.isha ?? 0;
  p.ishaInterval = m.angles.ishaInterval ?? 0;
  p.methodAdjustments = { ...m.offsets };
  p.madhab = Madhab.Shafi;
  return p;
}
