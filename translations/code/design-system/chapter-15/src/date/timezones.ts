// Time zones: an instant is saved in UTC (chapter 12: `IsoInstant`) and shown in the time zone of the viewer
// or in that of the event's location. A time zone is an IANA name, like `Europe/Rome`: it is not an offset.
//
// This file and formats.ts are the only ones that call Intl for the time (`npm run check:formats`).
// Text for the person goes through formats.ts; here are the conversions and the rules about time.
//
// File rule: no offset written by hand, neither in hours nor in milliseconds. The offset is
// derived from the time zone for the requested instant, because it changes with daylight saving time. The only
// constant is the length of a UTC day, which is used to search for the offsets around a local time.

import { addDays, isValidDate, dayOfWeek, isoInstant, type IsoDate, type IsoInstant } from './iso.ts';

export type TimeZone = string;

const UTC_DAY_MS = 86_400_000;

// The names that the IANA database has changed and that JavaScript engines still return in the old
// form. The engines follow the CLDR identifiers, which never change: asking for `Europe/Kyiv`,
// Node 22.23 and Chromium 158 answer `Europe/Kiev` (verified in December 2026). In data and in
// pickers the current name is used. The table covers the most visible names; a missing name stays
// as the runtime writes it, and is still valid. If an engine already returns the current name, the
// table does nothing: do not remove it.
const currentNames: Record<string, TimeZone> = {
  'Europe/Kiev': 'Europe/Kyiv',
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'America/Godthab': 'America/Nuuk',
  'Africa/Asmera': 'Africa/Asmara',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Pacific/Enderbury': 'Pacific/Kanton',
  'Pacific/Ponape': 'Pacific/Pohnpei',
  'Pacific/Truk': 'Pacific/Chuuk',
  'America/Indianapolis': 'America/Indiana/Indianapolis',
  'America/Louisville': 'America/Kentucky/Louisville',
};

const currentName = (timeZone: TimeZone): TimeZone => currentNames[timeZone] ?? timeZone;

// The time zone of the computer or browser, with the current name. It is the default when nobody specifies one.
export function browserTimeZone(): TimeZone {
  return currentName(Intl.DateTimeFormat().resolvedOptions().timeZone);
}

// The name under which a time zone is saved, or null if the text is not the time zone of a place.
// It rejects what Intl would accept but the design system does not: offsets (+01:00), abbreviations
// (`CET`, `EST`) and the fixed zones `Etc/GMT+1`, which have the sign reversed. It allows `UTC`.
// It fixes capitalization and old names: `europe/rome` becomes `Europe/Rome`, `Asia/Calcutta` `Asia/Kolkata`.
export function canonicalTimeZone(text: string): TimeZone | null {
  const t = text.trim();
  if (/^(utc|etc\/utc)$/i.test(t)) return 'UTC';
  if (!t.includes('/') || /^etc\//i.test(t)) return null;
  let resolved: string;
  try {
    resolved = new Intl.DateTimeFormat('en-US', { timeZone: t }).resolvedOptions().timeZone;
  } catch {
    return null;
  }
  return currentName(resolved);
}

// True if the name is already in the form in which it is saved: `Europe/Rome` yes, `Europa/Roma`, `europe/rome`,
// `CET` and +01:00 no. A value that comes from outside goes through `canonicalTimeZone` first.
export function isValidTimeZone(timeZone: string): boolean {
  return canonicalTimeZone(timeZone) === timeZone;
}

// The runtime's list of time zones for a picker, with the current names and with `UTC`. Sorted by name.
// The runtime does not know cities (`Milano` is not a time zone): search by city must be built separately.
export function availableTimeZones(): TimeZone[] {
  const names = new Set(Intl.supportedValuesOf('timeZone').map(currentName));
  names.add('UTC');
  return [...names].sort();
}

type Parts = { year: number; month: number; day: number; hours: number; minutes: number; seconds: number };

// One formatter per time zone, created on first use: creating one for every conversion costs more than
// the conversion itself, and a table or a recurrence asks for hundreds of them.
const partReaders = new Map<TimeZone, Intl.DateTimeFormat>();
function partReader(timeZone: TimeZone): Intl.DateTimeFormat {
  let f = partReaders.get(timeZone);
  if (!f) {
    // The `en-US` language is only used to read the numeric parts: it is not shown to anyone.
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    partReaders.set(timeZone, f);
  }
  return f;
}

// The clock of the time zone at instant `t` (milliseconds). Hours are always 0–23.
function partsInTimeZone(t: number, timeZone: TimeZone): Parts {
  const parts = partReader(timeZone).formatToParts(new Date(t));
  const n = (type: string) => Number(parts.find((x) => x.type === type)?.value);
  return { year: n('year'), month: n('month'), day: n('day'), hours: n('hour'), minutes: n('minute'), seconds: n('second') };
}

// The offset from UTC in milliseconds, for instant `t`, in the given time zone.
function offsetMs(t: number, timeZone: TimeZone): number {
  const p = partsInTimeZone(t, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hours, p.minutes, p.seconds);
  return asUtc - Math.floor(t / 1000) * 1000;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

// The offset as it is written, with sign and hours: for Rome it is one in December and another in July.
// It holds for a precise instant: the same time zone has different offsets in summer and in winter.
// It is rounded to the minute, as RFC 3339 writes it: before 1900 many time zones used the local mean
// time, with seconds (Rome was +00:49:56), and here it becomes +00:50.
export function offsetOf(instant: IsoInstant | Date, timeZone: TimeZone): string {
  const t = typeof instant === 'string' ? Date.parse(instant) : instant.getTime();
  const minutes = Math.round(offsetMs(t, timeZone) / 60_000);
  const sign = minutes < 0 ? '-' : '+';
  const absolute = Math.abs(minutes);
  return `${sign}${pad2(Math.floor(absolute / 60))}:${pad2(absolute % 60)}`;
}

// The date and time (HH:mm) of an instant in the given time zone. It is the clock of the place, not of UTC.
export function dateAndTimeInTimeZone(instant: IsoInstant | Date, timeZone: TimeZone): { date: IsoDate; time: string } {
  const t = typeof instant === 'string' ? Date.parse(instant) : instant.getTime();
  const p = partsInTimeZone(t, timeZone);
  const year = String(p.year).padStart(4, '0');
  return { date: `${year}-${pad2(p.month)}-${pad2(p.day)}` as IsoDate, time: `${pad2(p.hours)}:${pad2(p.minutes)}` };
}

// The calendar day of an instant in the given time zone. The default is the browser's time zone.
export function dayInTimeZone(instant: IsoInstant | Date, timeZone: TimeZone = browserTimeZone()): IsoDate {
  return dateAndTimeInTimeZone(instant, timeZone).date;
}

// A time written as `YYYY-MM-DDTHH:mm` (or with seconds, `HH:mm:ss`), without a time zone: the clock of a
// person or a place. The UTC value that derives from it is not yet known: the time zone says it, with the functions below.
function clockAsUtc(localTime: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(localTime);
  if (!m) throw new RangeError(`Invalid local time (expected YYYY-MM-DDTHH:mm): ${localTime}`);
  const [year, month, day, hours, minutes] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5])];
  const seconds = Number(m[6] ?? 0);
  if (!isValidDate(year, month, day) || hours > 23 || minutes > 59 || seconds > 59) {
    throw new RangeError(`Nonexistent local time: ${localTime}`);
  }
  const d = new Date(Date.UTC(2000, month - 1, day, hours, minutes, seconds));
  d.setUTCFullYear(year);
  return d.getTime();
}

// The instants that correspond to the given clock. Usually one; zero if the hour is skipped by daylight
// saving time; two if the hour repeats when the clock goes back.
function candidates(clock: number, timeZone: TimeZone): number[] {
  const offsets = new Set([offsetMs(clock - UTC_DAY_MS, timeZone), offsetMs(clock + UTC_DAY_MS, timeZone)]);
  return [...offsets]
    .map((s) => clock - s)
    .filter((t) => offsetMs(t, timeZone) === clock - t)
    .sort((a, b) => a - b);
}

// Tells whether a local time is normal, nonexistent (the clock jumps) or repeated (the clock goes back).
// It is used by the date and time field: a nonexistent time must be reported, not saved.
export function localTimeStatus(localTime: string, timeZone: TimeZone): 'normal' | 'nonexistent' | 'repeated' {
  const n = candidates(clockAsUtc(localTime), timeZone).length;
  return n === 0 ? 'nonexistent' : n === 1 ? 'normal' : 'repeated';
}

// The instant of a local time, or null if the time does not exist in the time zone. For a repeated time it picks the
// first occurrence (`'earlier'`) or the second (`'later'`): this must be decided and written, not left to chance.
export function instantFromLocalTime(localTime: string, timeZone: TimeZone, choice: 'earlier' | 'later' = 'earlier'): IsoInstant | null {
  const c = candidates(clockAsUtc(localTime), timeZone);
  if (c.length === 0) return null;
  return isoInstant(new Date(choice === 'earlier' ? c[0] : c[c.length - 1]));
}

// The clock as an instant, the way calendars do it (RFC 5545): a time that does not exist slides forward
// by as much as the clock jumps, a repeated time takes the first occurrence.
function shiftedInstant(clock: number, timeZone: TimeZone): number {
  const c = candidates(clock, timeZone);
  if (c.length > 0) return c[0];
  // Nonexistent time: use the offset from before the jump, and the instant falls after the jump.
  return clock - offsetMs(clock - UTC_DAY_MS, timeZone);
}

// The instant of a local time as a calendar computes it: 02:30 on the day daylight saving time starts
// becomes 03:30; a repeated time takes the first occurrence. It never returns null: it is the choice
// for recurrences.
export function instantFromShiftedLocalTime(localTime: string, timeZone: TimeZone): IsoInstant {
  return isoInstant(new Date(shiftedInstant(clockAsUtc(localTime), timeZone)));
}

// Where a calendar day starts and where it ends in a time zone. The range is `from` included and `to`
// excluded: a filter "today's orders" becomes `created >= from` and `created < to` on the server.
// A day that never existed in the time zone (Samoa skipped December 30, 2011) has `from` equal to `to`.
export function dayRangeInTimeZone(date: IsoDate, timeZone: TimeZone): { from: IsoInstant; to: IsoInstant } {
  return {
    from: instantFromShiftedLocalTime(`${date}T00:00`, timeZone),
    to: instantFromShiftedLocalTime(`${addDays(date, 1)}T00:00`, timeZone),
  };
}

// Same time, next day, in the time zone of the place. The calendar day moves forward; the instant does not:
// between one day and the next, with daylight saving time, 23 or 25 hours can pass. Seconds and milliseconds are kept.
export function sameTimeTomorrow(instant: IsoInstant | Date, timeZone: TimeZone): IsoInstant {
  const t = typeof instant === 'string' ? Date.parse(instant) : instant.getTime();
  const p = partsInTimeZone(t, timeZone);
  const todayIso = `${String(p.year).padStart(4, '0')}-${pad2(p.month)}-${pad2(p.day)}` as IsoDate;
  const tomorrow = addDays(todayIso, 1);
  const clock = clockAsUtc(`${tomorrow}T${pad2(p.hours)}:${pad2(p.minutes)}:${pad2(p.seconds)}`);
  const millis = ((t % 1000) + 1000) % 1000;
  return isoInstant(new Date(shiftedInstant(clock, timeZone) + millis));
}

// A recurring appointment in the place where it happens: every `weekday` (0 = Sunday, 6 = Saturday)
// at `time` (HH:mm) in `timeZone`. The UTC instant changes with daylight saving time; the clock of the place does not.
export type RecurrenceRule = { weekday: number; time: string; timeZone: TimeZone };

// The next `count` occurrences starting from the day `from`, included. The rule is checked before the
// computation, so the error says what is wrong with the rule and not with a time built internally.
export function nextOccurrences(rule: RecurrenceRule, from: IsoDate, count: number): IsoInstant[] {
  if (!Number.isInteger(rule.weekday) || rule.weekday < 0 || rule.weekday > 6) {
    throw new RangeError(`Invalid day of the week: ${rule.weekday}`);
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(rule.time)) {
    throw new RangeError(`Invalid time in the rule (expected HH:mm, from 00:00 to 23:59): ${rule.time}`);
  }
  if (!isValidTimeZone(rule.timeZone)) {
    throw new RangeError(`Invalid time zone in the rule (expected an IANA name such as Europe/Rome): ${rule.timeZone}`);
  }
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`Invalid number of occurrences: ${count}`);
  }
  const occurrences: IsoInstant[] = [];
  let day = from;
  while (occurrences.length < count) {
    if (dayOfWeek(day) === rule.weekday) {
      occurrences.push(instantFromShiftedLocalTime(`${day}T${rule.time}`, rule.timeZone));
    }
    day = addDays(day, 1);
  }
  return occurrences;
}
