// Dates in data: the ISO 8601 format for the calendar day, `YYYY-MM-DD`.
// This file does not use Intl and knows neither the user's language nor their format: it works only on
// text and numbers. To show a date, or to read it as the user writes it, go through formats.ts.
//
// Why ISO text: sorting the strings gives chronological order, and no browser interprets it
// differently. It does not depend on the time zone: `2026-12-13` is the same day everywhere.

// An ISO date recognized by the type. An arbitrary string is not an `IsoDate`: to get one, go
// through `asIsoDate` or `isoDateFromDate`, which check that the date really exists.
export type IsoDate = string & { readonly __brand: 'IsoDate' };

// An instant: a point in time, with the time zone. In UTC with the `Z` (`2026-12-13T09:30:00Z`) or with
// the offset (`2026-12-13T10:30:00+01:00`): the two forms denote the same instant.
export type IsoInstant = string & { readonly __brand: 'IsoInstant' };

// A local date and time: the time of a place, without a time zone, for example `2026-12-13T09:00`.
// A shop opening at 9 opens at 9 shop time, whoever looks at it and from whatever time zone.
export type LocalDateTime = string & { readonly __brand: 'LocalDateTime' };

const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

// The UTC milliseconds of a day's midnight. It does not use Date.UTC(year, …) alone: for the years
// 0 to 99 Date.UTC adds 1900, and the year 50 would become 1950.
function utcMs(year: number, month: number, day: number): number {
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day);
  return d.getTime();
}

const twoDigits = (n: number) => String(n).padStart(2, '0');

// The ISO text of a day, from its numbers.
function isoText(year: number, month: number, day: number): IsoDate {
  return `${String(year).padStart(4, '0')}-${twoDigits(month)}-${twoDigits(day)}` as IsoDate;
}

// The number of days in a month. Day 0 of the next month is the last day of the current month.
export function daysInMonth(year: number, month: number): number {
  return new Date(utcMs(year, month + 1, 0)).getUTCDate();
}

// True if year, month and day form a date that exists: 2026-02-29 no, 2028-02-29 yes.
export function isValidDate(year: number, month: number, day: number): boolean {
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

// If the text is a valid ISO date it returns it as an `IsoDate`; otherwise it returns null.
// It does not accept `2026-12-13 10:00`, `13/12/2026` or `2026-12-13T00:00:00Z`: those are not calendar dates.
export function parseIsoDate(text: string): IsoDate | null {
  const m = datePattern.exec(text);
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return isValidDate(year, month, day) ? (text as IsoDate) : null;
}

// Like `parseIsoDate`, but it throws an error: for data that arrives already declared as dates.
export function asIsoDate(text: string): IsoDate {
  const date = parseIsoDate(text);
  if (!date) throw new RangeError(`Invalid ISO date: ${text}`);
  return date;
}

// From a Date to the ISO text, using the day of the computer's local calendar.
// It does not use toISOString(): that converts to UTC and, west of Greenwich or in the morning hours
// in Italy, returns the previous day.
export function isoDateFromDate(d: Date): IsoDate {
  return isoText(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

// Today's date, in the local calendar. The clock is a parameter: in tests and stories you pass
// a fixed clock, so the result does not change with the day the code runs.
// "Today" depends on the time zone: at 23:30 in Rome it is already tomorrow in Tokyo (chapter 13).
export function today(clock: () => Date = () => new Date()): IsoDate {
  return isoDateFromDate(clock());
}

// From the ISO text to a Date at local midnight. The constructor with numbers is local: `new Date('2026-12-13')`
// would instead be UTC midnight, and west of Greenwich the previous day.
export function dateFromIsoDate(date: IsoDate): Date {
  const [year, month, day] = date.split('-').map(Number);
  const d = new Date(0, 0, 1);
  d.setFullYear(year, month - 1, day);
  return d;
}

// Arithmetic on calendar days. It works in UTC, where daylight saving time does not exist: so
// adding a day cannot become 23 or 25 hours.
const DAY_MS = 86_400_000;
const toUtc = (date: IsoDate) => {
  const [year, month, day] = date.split('-').map(Number);
  return utcMs(year, month, day);
};
const fromUtc = (ms: number): IsoDate => {
  const d = new Date(ms);
  return isoText(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

// Adds (or subtracts, with a negative n) calendar days.
export function addDays(date: IsoDate, n: number): IsoDate {
  return fromUtc(toUtc(date) + n * DAY_MS);
}

// Adds months. If the day does not exist in the target month, it uses the last day of that month:
// January 31 plus one month is February 28 (or 29 in leap years), not March 3.
export function addMonths(date: IsoDate, n: number): IsoDate {
  const [year, month, day] = date.split('-').map(Number);
  const total = year * 12 + (month - 1) + n;
  const newYear = Math.floor(total / 12);
  const newMonth = (total % 12) + 1;
  const newDay = Math.min(day, daysInMonth(newYear, newMonth));
  return isoText(newYear, newMonth, newDay);
}

// Days between two dates: `a - b`. Positive if `a` is after `b`.
export function daysBetween(a: IsoDate, b: IsoDate): number {
  return Math.round((toUtc(a) - toUtc(b)) / DAY_MS);
}

// The day of the week, with 0 = Sunday and 6 = Saturday, as in Date.getDay().
// Intl and the firstDay preference of formats.ts count instead as ISO 8601 does, from 1 = Monday to
// 7 = Sunday. From Intl to here: n % 7; from here to Intl: n === 0 ? 7 : n.
export function dayOfWeek(date: IsoDate): number {
  return new Date(toUtc(date)).getUTCDay();
}

// The first day of the week that contains the date. The first day is the user's choice
// (see formats.ts), not the language's.
export function startOfWeek(date: IsoDate, firstDay: 'monday' | 'sunday' = 'monday'): IsoDate {
  const weekday = dayOfWeek(date);
  const back = firstDay === 'monday' ? (weekday + 6) % 7 : weekday;
  return addDays(date, -back);
}

export function startOfMonth(date: IsoDate): IsoDate {
  return `${date.slice(0, 8)}01` as IsoDate;
}

export function endOfMonth(date: IsoDate): IsoDate {
  const [year, month] = date.split('-').map(Number);
  return isoText(year, month, daysInMonth(year, month));
}

// The ISO 8601 week: weeks start on Monday, and week 1 is the one that contains the first
// Thursday of the year. That is why the year of the week is not always the year of the date:
// December 31, 2029 is in week 1 of 2030, and January 1, 2027 in week 53 of 2026.
export function isoWeek(date: IsoDate): { year: number; week: number } {
  const thursday = addDays(date, 4 - ((dayOfWeek(date) + 6) % 7 + 1));
  const year = Number(thursday.slice(0, 4));
  const week = Math.floor(daysBetween(thursday, isoText(year, 1, 1)) / 7) + 1;
  return { year, week };
}

// The age in completed years on the date `on`. With this function, someone born on February 29 has
// their birthday on March 1 in non-leap years. Some legal systems use February 28: if the case matters
// (a legal minimum age), the rule must be decided with someone who knows the country's laws.
export function ageInYears(birth: IsoDate, on: IsoDate): number {
  const [by, bm, bd] = birth.split('-').map(Number);
  const [oy, om, od] = on.split('-').map(Number);
  const beforeBirthday = om < bm || (om === bm && od < bd);
  return oy - by - (beforeBirthday ? 1 : 0);
}

// The weekend days, as in Date.getDay() (0 = Sunday, 6 = Saturday). Saturday and Sunday
// apply to the repository's regions, and are written here by hand; in Egypt or Saudi Arabia
// they are Friday and Saturday. Intl gives them with getWeekInfo().weekend of a Locale, the standard
// form; Node 22 has only the old weekInfo property. Intl's numbers go from 1 = Monday to
// 7 = Sunday: convert them with n % 7.
export type Weekend = readonly number[];
const saturdayAndSunday: Weekend = [6, 0];

function isBusinessDay(date: IsoDate, holidays: readonly IsoDate[], weekend: Weekend): boolean {
  return !weekend.includes(dayOfWeek(date)) && !holidays.includes(date);
}

// Business days between two dates, both ends included: from Monday the 7th to Sunday the 13th there are 5. If `to`
// comes before `from` the result is 0. It does not know the holidays: they must be passed as a list, because
// they change by country, by region and by company.
export function businessDaysBetween(
  from: IsoDate,
  to: IsoDate,
  holidays: readonly IsoDate[] = [],
  weekend: Weekend = saturdayAndSunday,
): number {
  const end = daysBetween(to, from);
  let count = 0;
  for (let i = 0; i <= end; i++) {
    if (isBusinessDay(addDays(from, i), holidays, weekend)) count++;
  }
  return count;
}

// The date that falls `n` business days after `date` (before, with a negative n). The starting day
// does not count: "three business days after Friday, December 11" is Wednesday the 16th.
export function addBusinessDays(
  date: IsoDate,
  n: number,
  holidays: readonly IsoDate[] = [],
  weekend: Weekend = saturdayAndSunday,
): IsoDate {
  if (weekend.length >= 7) throw new RangeError('No business days in the week');
  const step = n < 0 ? -1 : 1;
  let day = date;
  for (let remaining = Math.abs(n); remaining > 0; ) {
    day = addDays(day, step);
    if (isBusinessDay(day, holidays, weekend)) remaining--;
  }
  return day;
}

// Comparison for sorting: negative, zero or positive. ISO dates can also be compared as text,
// but this function makes the intent explicit and does not depend on the form of the string.
export function compareIsoDates(a: IsoDate, b: IsoDate): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

// True if `d` is between `start` and `end`. By default both ends are included, as in a filter
// "from December 1 to 31": the last day stays inside.
export function isInRange(d: IsoDate, start: IsoDate, end: IsoDate, inclusive = true): boolean {
  if (inclusive) return d >= start && d <= end;
  return d > start && d < end;
}

// An ISO instant in UTC. Date's `toISOString()` always produces this form: it is fine for an
// instant, not for a calendar day.
export function isoInstant(d: Date): IsoInstant {
  return d.toISOString() as IsoInstant;
}

// The time of a date and time: hours 00–23, minutes 00–59, seconds 00–59 and optional decimals.
// Leap seconds (`23:59:60`) are not accepted: JavaScript does not represent them.
const timePattern = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?$/;
function isValidTime(text: string): boolean {
  const m = timePattern.exec(text);
  return !!m && Number(m[1]) <= 23 && Number(m[2]) <= 59 && (m[3] === undefined || Number(m[3]) <= 59);
}

// True if the text is an RFC 3339 instant with the `Z` or with the offset (`+01:00`), and if every part
// exists. Date.parse is not enough: V8 accepts `2026-02-30T10:00:00Z` and moves it to March 2, and accepts
// `T24:00`. We do not accept an instant without a time zone: it is a local date and time, with its own type.
// Three deliberate departures from RFC 3339: seconds are optional (`T09:00Z` passes, the RFC
// requires them); the leap second `:60` does not pass (the RFC allows it, Date does not represent it);
// `-00:00` passes and is treated as UTC, without the meaning "local time zone unknown".
const instantPattern = /^(\d{4}-\d{2}-\d{2})[Tt]([^Zz+-]+)([Zz]|[+-](\d{2}):(\d{2}))$/;
export function parseIsoInstant(text: string): IsoInstant | null {
  const m = instantPattern.exec(text);
  if (!m || !parseIsoDate(m[1]) || !isValidTime(m[2])) return null;
  if (m[4] !== undefined && (Number(m[4]) > 23 || Number(m[5]) > 59)) return null;
  return text as IsoInstant;
}

// True if the text is a local date and time, without a time zone: `2026-12-13T09:00` or `2026-12-13T09:00:00`.
export function parseLocalDateTime(text: string): LocalDateTime | null {
  const [day, time, rest] = text.split('T');
  if (rest !== undefined || time === undefined || !parseIsoDate(day) || !isValidTime(time)) return null;
  return text as LocalDateTime;
}

// From the local date and time to a Date, in the time zone of the computer running the code. A time that
// does not exist in that time zone, in the daylight saving jump, moves forward: 02:30 becomes 03:30. To
// show it as written, use localDateTime from formats.ts. To show it "in shop time" to someone
// elsewhere, you need the shop's time zone (chapter 13).
export function dateFromLocalDateTime(value: LocalDateTime): Date {
  const [day, time] = value.split('T');
  const d = dateFromIsoDate(day as IsoDate);
  const [h, min, s = '0'] = time.split(':');
  d.setHours(Number(h), Number(min), Math.floor(Number(s)));
  return d;
}

// The local date and time as a Date in UTC with the same digits. It is not the instant of the event: it only
// serves to show it in UTC, where daylight saving time does not exist and every calendar hour is there.
export function utcDateFromLocalDateTime(value: LocalDateTime): Date {
  const [day, time] = value.split('T');
  const [year, month, dayNumber] = day.split('-').map(Number);
  const [h, min, s = '0'] = time.split(':');
  const d = new Date(utcMs(year, month, dayNumber));
  d.setUTCHours(Number(h), Number(min), Math.floor(Number(s)));
  return d;
}
