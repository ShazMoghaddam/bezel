/**
 * Special days for the calendar tiles, worked out for any year: no data to update
 * and nothing to download. Regions: `uk` and `us`.
 *
 * UK bank holidays are the usual England and Wales dates. When one falls on a
 * weekend the day itself is marked, not the weekday off given in its place.
 */
import { daysInMonth } from './calendar.js';

/** Easter Sunday as [month, day], month 0-based (the Gregorian computus). */
export function easter(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return [Math.floor(n / 31) - 1, (n % 31) + 1];
}

/** The nth weekday of a month (0 is Sunday); n = -1 for the last. */
const nth = (n, weekday, month) => (year) => {
  if (n > 0) return [month, 1 + ((weekday - new Date(Date.UTC(year, month, 1)).getUTCDay() + 7) % 7) + (n - 1) * 7];
  const last = daysInMonth(year, month);
  return [month, last - ((new Date(Date.UTC(year, month, last)).getUTCDay() - weekday + 7) % 7)];
};
const on = (month, day) => () => [month, day];
const fromEaster = (days) => (year) => {
  const [m, d] = easter(year);
  const date = new Date(Date.UTC(year, m, d + days));
  return [date.getUTCMonth(), date.getUTCDate()];
};

const SHARED = [
  ["New Year's Day", on(0, 1)],
  ["Valentine's Day", on(1, 14)],
  ["St Patrick's Day", on(2, 17)],
  ['Good Friday', fromEaster(-2)],
  ['Easter Sunday', fromEaster(0)],
  ["Father's Day", nth(3, 0, 5)],
  ['Halloween', on(9, 31)],
  ['Christmas Eve', on(11, 24)],
  ['Christmas Day', on(11, 25)],
  ["New Year's Eve", on(11, 31)],
];

const DAYS = {
  uk: [
    ...SHARED,
    ["Mother's Day", fromEaster(-21)],
    ['Easter Monday', fromEaster(1)],
    ['Early May bank holiday', nth(1, 1, 4)],
    ['Spring bank holiday', nth(-1, 1, 4)],
    ['Summer bank holiday', nth(-1, 1, 7)],
    ['Bonfire Night', on(10, 5)],
    ['Remembrance Sunday', nth(2, 0, 10)],
    ['Boxing Day', on(11, 26)],
  ],
  us: [
    ...SHARED,
    ['Martin Luther King Jr. Day', nth(3, 1, 0)],
    ["Presidents' Day", nth(3, 1, 1)],
    ["Mother's Day", nth(2, 0, 4)],
    ['Memorial Day', nth(-1, 1, 4)],
    ['Juneteenth', on(5, 19)],
    ['Independence Day', on(6, 4)],
    ['Labor Day', nth(1, 1, 8)],
    ["Columbus Day and Indigenous Peoples' Day", nth(2, 1, 9)],
    ["Veterans Day", on(10, 11)],
    ['Thanksgiving', nth(4, 4, 10)],
  ],
};
export const REGIONS = { uk: 'United Kingdom', us: 'United States' };

/** The regions named in a `special-days` attribute, such as "uk" or "uk us". */
export function parseRegions(value) {
  const asked = String(value ?? '').toLowerCase().split(/[\s,]+/);
  return Object.keys(REGIONS).filter((r) => asked.includes(r));
}

/** A month's special days: Map of day number to [{ name, regions }]. */
export function specialDays(year, month, regions) {
  const out = new Map();
  for (const region of regions) {
    for (const [name, rule] of DAYS[region]) {
      const [m, d] = rule(year);
      if (m !== month) continue;
      const list = out.get(d) ?? out.set(d, []).get(d);
      const same = list.find((x) => x.name === name);
      if (same) same.regions.push(region);
      else list.push({ name, regions: [region] });
    }
  }
  return out;
}
