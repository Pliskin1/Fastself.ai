import type { CityId } from '../types';
import { getVaktijaPack, setActiveVaktijaPack } from './vaktijaPack';
import type { VaktijaPack } from './vaktijaPack';

export interface City {
  name: string;
  lat: number;
  lng: number;
}

const cities: Record<string, City> = {};

/** The cities of the active vaktija pack, keyed by id, in pack order. Refilled in place when the pack changes. */
export const CITIES: Readonly<Record<string, City>> = cities;

function fillCities(pack: VaktijaPack): void {
  for (const k of Object.keys(cities)) delete cities[k];
  for (const c of pack.cities) cities[c.id] = { name: c.name, lat: c.lat, lng: c.lng };
}

/** Internal (not exported from the index): activates a validated pack and refills CITIES. */
export function applyVaktijaPack(pack: VaktijaPack): void {
  setActiveVaktijaPack(pack);
  fillCities(pack);
}

fillCities(getVaktijaPack());

/** The cities of the active pack in pack order. */
export function getCities(): { id: CityId; name: string; lat: number; lng: number }[] {
  return getVaktijaPack().cities.map(({ id, name, lat, lng }) => ({ id, name, lat, lng }));
}

/** A city by id; an unknown id gives Podgorica. */
export function cityOf(id: CityId): City {
  const c = Object.hasOwn(cities, id) ? cities[id] : undefined;
  return c ?? cities['podgorica'] ?? { name: 'Podgorica', lat: 42.4304, lng: 19.2594 };
}

const RAD = Math.PI / 180;

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * RAD;
  const dLng = (lng2 - lng1) * RAD;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** The supported city closest to a coordinate. */
export function closestCity(lat: number, lng: number): CityId {
  let best: CityId = 'podgorica';
  let bestD = Infinity;
  for (const c of getCities()) {
    const d = distanceKm(lat, lng, c.lat, c.lng);
    if (d < bestD) {
      bestD = d;
      best = c.id;
    }
  }
  return best;
}
