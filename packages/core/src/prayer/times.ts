import { Coordinates, PrayerTimes as AdhanTimes } from 'adhan';
import { fromDayNum } from '../calendar/daynum';
import { localFromEpoch } from '../calendar/tz';
import type { CityId, DayNum, PrayerMethod, PrayerTimes } from '../types';
import { cityOf } from './cities';
import { methodParams } from './methods';
import { tableRow } from './table';
import { getVaktijaPack } from './vaktijaPack';

/** Internal (not in the index): times computed with adhan, before user offsets. Step 4 builds the table with it. */
export function computePrayerTimes(n: DayNum, city: CityId, method: PrayerMethod): PrayerTimes {
  const c = cityOf(city);
  const { y, m, d } = fromDayNum(n);
  // adhan reads the day from host-local getters, so pass a Date built from local parts.
  const t = new AdhanTimes(new Coordinates(c.lat, c.lng), new Date(y, m - 1, d), methodParams(method));
  const mins = (date: Date): number => {
    const l = localFromEpoch(date.getTime());
    return (l.n - n) * 1440 + l.minutes;
  };
  return {
    fajr: mins(t.fajr),
    sunrise: mins(t.sunrise),
    dhuhr: mins(t.dhuhr),
    asr: mins(t.asr),
    maghrib: mins(t.maghrib),
    isha: mins(t.isha),
  };
}

/**
 * Prayer times in integer minutes from Podgorica local midnight of day n. Read from the precomputed table when it
 * covers the day, city and method and was built from the active vaktija pack; otherwise computed. User offsets are
 * added last.
 */
export function prayerTimes(
  n: DayNum,
  city: CityId,
  method: PrayerMethod,
  offsets: { fajr: number; maghrib: number } = { fajr: 0, maghrib: 0 },
): PrayerTimes {
  const row = tableRow(n, city, method, getVaktijaPack().version);
  const c = row ? null : computePrayerTimes(n, city, method);
  const [fajr, sunrise, dhuhr, asr, maghrib, isha] = row ?? [
    c!.fajr,
    c!.sunrise,
    c!.dhuhr,
    c!.asr,
    c!.maghrib,
    c!.isha,
  ];
  return {
    fajr: fajr! + offsets.fajr,
    sunrise: sunrise!,
    dhuhr: dhuhr!,
    asr: asr!,
    maghrib: maghrib! + offsets.maghrib,
    isha: isha!,
  };
}
