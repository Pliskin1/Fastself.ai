// Public type contract of @fastself/core. Types only: no runtime code in this file.
// Spec: docs/DOMAIN.md. Dates are calendar dates in Europe/Podgorica.

// ---- Calendar ----
/** Days since 1970-01-01 of the Podgorica calendar date. */
export type DayNum = number;
/** wd: 0 = Sunday ... 6 = Saturday. m: 1..12. */
export interface LocalDate {
  y: number;
  m: number;
  d: number;
  wd: number;
}
export interface HijriDate {
  y: number;
  m: number;
  d: number;
}

// ---- Food and settings enums ----
/** Strict to free: voda > ulje > riba > bezmesa > mrsno. */
export type FoodLevel = 'voda' | 'ulje' | 'riba' | 'bezmesa' | 'mrsno';
/** "Mjera posta": the strictest level the user keeps. */
export type Strictness = 'voda' | 'ulje' | 'riba';
export interface Practices {
  orthodox: boolean;
  ramadan: boolean;
  nafila: boolean;
  ifOn: boolean;
}
export type IfPlan = 12 | 14 | 16;
export type ExceptionReason = 'zdravlje' | 'putovanje' | 'drugo';
export type PrayerMethod = 'izcg' | 'mwl' | 'turkey' | 'ummalqura';
export type AllergenId =
  | 'gluten'
  | 'mlijecno'
  | 'jaja'
  | 'riba'
  | 'rakovi'
  | 'mekusci'
  | 'kikiriki'
  | 'orasasto'
  | 'soja'
  | 'susam'
  | 'celer'
  | 'senf'
  | 'sulfiti'
  | 'lupina';
/** Stored value of Settings.city (SQLite and Postgres). Frozen. */
export type CityId =
  | 'podgorica'
  | 'niksic'
  | 'bar'
  | 'ulcinj'
  | 'bijelo-polje'
  | 'rozaje'
  | 'pljevlja'
  | 'berane'
  | 'plav'
  | 'herceg-novi'
  | 'cetinje';

export interface Settings {
  practices: Practices;
  ifPlan: IfPlan;
  strictness: Strictness;
  slavaId: SlavaId | null;
  allergies: AllergenId[];
  customAvoid: string[];
  diets: { vegetarian: boolean; vegan: boolean; halal: boolean };
  minor: boolean;
  city: CityId;
  prayerMethod: PrayerMethod;
  /** Minutes, user adjustable, added on top of the method offsets. */
  offsets: { fajr: number; maghrib: number };
  /** Shifts the Hijri calendar by days. */
  ramadanShift: -1 | 0 | 1;
  /** Local only, never leaves the device. */
  exceptions: Record<DayNum, ExceptionReason>;
  /** User chose to fast a suggested voluntary day. */
  nafilaDays: Record<DayNum, true>;
  /** Local only, never synced (D-35): the person's corrections of single days. */
  dayOverrides: Record<DayNum, DayOverride>;
}

/**
 * What another family member sees of a person (US-FS-09, D-36): a name and the practices that decide a day.
 * `practices.ifOn` is the effective value (off for a minor). Never shared: allergies, diets, custom avoid words,
 * safety answers (minor), exceptions, day overrides, picked voluntary days (nafilaDays), slava, minute offsets, account.
 */
export interface FamilyShare {
  v: 1;
  /** One line, trimmed, 1 to 24 characters. */
  name: string;
  practices: Practices;
  ifPlan: IfPlan;
  strictness: Strictness;
  city: CityId;
  prayerMethod: PrayerMethod;
  ramadanShift: -1 | 0 | 1;
}

/** A person's correction of one day (D-35). Local only, never synced. */
export interface DayOverride {
  orthodox?: FoodLevel;
  islamic?: boolean;
  ifOn?: false;
  /** At most 80 characters, may be empty. */
  reason: string;
}
/** A change to one day's override: undefined keeps the stored value, null removes it, a value sets it. */
export interface DayOverrideChange {
  orthodox?: FoodLevel | null;
  islamic?: boolean | null;
  ifOn?: boolean | null;
  reason?: string;
}
export type OverridePractice = 'orthodox' | 'islamic' | 'if';
/** One line of the "correct this day" sheet. */
export interface OverrideRow {
  practice: OverridePractice;
  computedFast: boolean;
  fast: boolean;
  computedLevel?: FoodLevel;
  level?: FoodLevel;
  /** False when the day cannot be switched to a fast (for example 1 Shawwal). */
  canFast: boolean;
  overridden: boolean;
}

// ---- Meals ----
export type Category =
  | 'povrce'
  | 'voce'
  | 'mahunarke'
  | 'zitarice'
  | 'orasasto'
  | 'ulje'
  | 'riba'
  | 'mlijecno'
  | 'jaja'
  | 'meso'
  | 'vino'
  | 'gluten'
  | 'susam'
  | 'celer'
  | 'med'
  | 'rakovi'
  | 'mekusci'
  | 'kikiriki'
  | 'soja'
  | 'senf'
  | 'sulfiti'
  | 'lupina'
  | 'svinjetina'
  | 'alkohol';
export type MealId = 'dorucak' | 'rucak' | 'vecera' | 'sehur' | 'iftar';
export interface Recipe {
  id: string;
  title: string;
  timeMin: number;
  meals: MealId[];
  cats: Category[];
  ingredients: string[];
  steps: string[];
}
export type ForbiddenSource = 'pravilo' | 'dijeta' | 'alergija';
export type ForbiddenMap = Partial<Record<Category, { src: ForbiddenSource; label: string }>>;

// ---- Slava ----
export type SlavaId =
  | 'nikola'
  | 'jovan'
  | 'djurdjevdan'
  | 'vasilije'
  | 'arandjel'
  | 'mitrovdan'
  | 'lucindan'
  | 'petrovdan'
  | 'ilindan'
  | 'stefan';
export interface NextSlava {
  id: SlavaId;
  name: string;
  /** Day of the next occurrence (on or after today). */
  n: DayNum;
  daysUntil: number;
  plan: DayPlan;
  /** True when the slava falls on a fast day. */
  posna: boolean;
  level: FoodLevel;
  /** True for voda and ulje: show the "ask your priest about fish" line. */
  askPriest: boolean;
}

// ---- Orthodox ----
export interface Reason {
  label: string;
  sub: string;
  level: FoodLevel | 'vrijeme' | 'filter' | 'slava';
}
/** index: 1-based day inside the period; length: days in the period this year. */
export interface Period {
  id: string;
  name: string;
  index: number;
  length: number;
}
export interface OrthodoxResult {
  level: FoodLevel;
  reasons: Reason[];
  period: Period | null;
}

// ---- Islamic ----
export interface RamadanMonth {
  year: number;
  /** 1-based day of Ramadan for the queried day. */
  day: number;
  length: 29 | 30;
  /** First day of Ramadan. */
  start: DayNum;
  /** Evening of day 26 (night before the 27th). */
  qadr: DayNum;
  /** 1 Shawwal. */
  bajram: DayNum;
  /** Exception days plus Ramadan days the person switched off (to be made up), each day once. */
  kazaCount: number;
  /** Exception days only (override days are not listed here). */
  exceptionDays: DayNum[];
}

// ---- Prayer and windows ----
/** Integer minutes from local midnight. */
export interface PrayerTimes {
  fajr: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}
/** Minutes from local midnight of the plan day; end may exceed 1440. */
export interface EatWindow {
  start: number;
  end: number;
  kind: 'ramazan' | 'nafila' | 'if';
  /** True when the IF plan caps a Ramadan or nafila window. */
  ifInside: boolean;
}

// ---- Day plan ----
export type Headline = 'orthodox' | 'ramadan' | 'nafila' | 'free' | 'if' | 'none' | 'exception';
export interface DayPlan {
  n: DayNum;
  date: LocalDate;
  /** Level shown to the user: the person's own override if any, mrsno on an exception day. */
  level: FoodLevel;
  /** Level the Orthodox rule gives, ignoring exceptions and overrides. */
  ruleLevel: FoodLevel;
  orthodox: OrthodoxResult | null;
  /** True when the shown level is not mrsno (the rule, or the person's override). */
  orthFast: boolean;
  hijri: HijriDate;
  /** 0 when not Ramadan (or Ramadan practice is off). */
  ramadanDay: number;
  ramadan: RamadanMonth | null;
  /** Suggested voluntary fast, for example "Ašura". */
  nafila: string | null;
  nafilaFast: boolean;
  times: PrayerTimes | null;
  window: EatWindow | null;
  /** 0 when IF is off or the user is a minor. */
  ifHours: 0 | IfPlan;
  headline: Headline;
  title: string;
  sub: string;
  exception: ExceptionReason | null;
  /** Exception day inside Ramadan, or a Ramadan day the person switched off: counts toward kaza. */
  kaza: boolean;
  /** True when the person's override of this day changes the plan (level, Ramadan, nafila or IF). */
  overridden: boolean;
}
/** Each day counts once: its level if orthFast, else ramadan, else free. Exception days count as free. nafila is separate. */
export interface RangeStats {
  days: number;
  voda: number;
  ulje: number;
  riba: number;
  bezmesa: number;
  ramadan: number;
  free: number;
  nafila: number;
}

// ---- Sky ----
export interface MoonPhase {
  phase: number;
  illumination: number;
  name: string;
}
/** CSS rgb() strings: top, mid, bottom. */
export type SkyColors = readonly [string, string, string];
export interface SunPosition {
  alt: number;
  morning: boolean;
}

// ---- Notifications ----
export interface Reminders {
  evening: boolean;
  ramadan: boolean;
  window: boolean;
  ifEnd: boolean;
}
export type ReminderKind = 'eve' | 'nafila' | 'sehur' | 'iftar' | 'windowOpen' | 'windowClose';
export interface PlannedNotification {
  /** `plan:<kind>:<n>` */
  id: string;
  /** Epoch ms when it fires. */
  at: number;
  kind: ReminderKind;
  /** Podgorica day it fires on. */
  n: DayNum;
  /** Values for the copy template of this kind. */
  params: Record<string, string>;
}
