import { CalculationMethod, Coordinates, Madhab, PrayerTimes as AdhanTimes } from 'adhan';
import type { CalculationParameters } from 'adhan';
import { describe, expect, it } from 'vitest';
import { fromDayNum, localFromEpoch, parseIsoDate, prayerTimes } from '../../src/index';

// Frozen copy of the pre-pack (1.0.0) cities and method switch. Do not edit: it guards the vaktija pack.
const FROZEN_CITIES = {
  podgorica: { lat: 42.4304, lng: 19.2594 },
  niksic: { lat: 42.7731, lng: 18.9445 },
  bar: { lat: 42.0931, lng: 19.1003 },
  ulcinj: { lat: 41.9294, lng: 19.2244 },
  'bijelo-polje': { lat: 43.0383, lng: 19.7476 },
  rozaje: { lat: 42.8333, lng: 20.1667 },
  pljevlja: { lat: 43.3567, lng: 19.3584 },
  berane: { lat: 42.8425, lng: 19.8733 },
  plav: { lat: 42.5969, lng: 19.945 },
  'herceg-novi': { lat: 42.4531, lng: 18.5375 },
  cetinje: { lat: 42.3931, lng: 18.9116 },
} as const;

function frozenParams(method: string): CalculationParameters {
  let p: CalculationParameters;
  switch (method) {
    case 'turkey':
      p = CalculationMethod.Turkey();
      break;
    case 'ummalqura':
      p = CalculationMethod.UmmAlQura();
      break;
    case 'izcg':
      p = CalculationMethod.Other();
      p.fajrAngle = 19.5;
      p.ishaAngle = 17.5;
      p.methodAdjustments = { fajr: 1, sunrise: -8, dhuhr: 1, asr: 1, maghrib: 8, isha: 2 };
      break;
    default:
      p = CalculationMethod.MuslimWorldLeague();
      p.methodAdjustments = { ...p.methodAdjustments, dhuhr: 0 };
      break;
  }
  p.madhab = Madhab.Shafi;
  return p;
}

function frozenTimes(n: number, lat: number, lng: number, method: string) {
  const { y, m, d } = fromDayNum(n);
  const t = new AdhanTimes(new Coordinates(lat, lng), new Date(y, m - 1, d), frozenParams(method));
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

const FROM = parseIsoDate('2026-12-01')!;
const TO = parseIsoDate('2027-12-31')!;
const METHODS = ['izcg', 'mwl', 'turkey', 'ummalqura'] as const;

describe('vaktija golden: pack times equal the frozen 1.0.0 code, 11 cities x 4 methods x 396 days', () => {
  for (const [city, c] of Object.entries(FROZEN_CITIES)) {
    for (const method of METHODS) {
      it(`${city} ${method}`, () => {
        for (let n = FROM; n <= TO; n++) {
          expect(prayerTimes(n, city, method), `${city} ${method} day ${n}`).toEqual(
            frozenTimes(n, c.lat, c.lng, method),
          );
        }
      });
    }
  }
});
