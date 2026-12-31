import { utcDateFromLocalDateTime, daysBetween, type LocalDateTime } from '../date/iso.ts';
import { dayInTimeZone } from '../date/timezones.ts';

// Data formats: numbers, amounts, percentages, dates, times and relative time.
// The language (messages.ts) decides the texts; the format (this file) decides how data is written.
// This is the only file of the design system that calls Intl to format or read data, together
// with `src/date/timezones.ts` for time zone conversions (chapter 13). `npm run check:formats` reports any other use.
//
// All code that reads or writes a number, a date or a time goes through here. Values are saved
// in neutral form (numbers with a decimal point, ISO dates): the format only serves to show and read them.

// The supported regions. Each region has a complete format: separators, hours, currency, first day.
// Adding one means adding the entry below and its entry in the Storybook selector.
export type Region = 'it-IT' | 'en-GB' | 'en-US' | 'de-DE' | 'es-ES' | 'fr-FR';

export const regions: { code: Region; name: string }[] = [
  { code: 'en-US', name: 'United States (en-US)' },
  { code: 'en-GB', name: 'United Kingdom (en-GB)' },
  { code: 'it-IT', name: 'Italy (it-IT)' },
  { code: 'de-DE', name: 'Germany (de-DE)' },
  { code: 'es-ES', name: 'Spain (es-ES)' },
  { code: 'fr-FR', name: 'France (fr-FR)' },
];

export type HourCycle = '12' | '24';
export type FirstDay = 'monday' | 'sunday';

// The forms of a time zone name next to a time (see timeZoneName).
export type TimeZoneNameStyle = 'short' | 'generic' | 'long' | 'offset';

// The user's format preferences. They are independent of the language of the texts.
// `timeZone` is optional: if missing, times are shown in the browser's time zone (chapter 13).
export type Preferences = {
  region: Region;
  hourCycle: HourCycle;
  currency: string;
  firstDay: FirstDay;
  timeZone?: string;
};

// The defaults of a region: the user changes them only if they want them different.
export function preferencesFor(region: Region): Preferences {
  switch (region) {
    case 'en-US':
      return { region, hourCycle: '12', currency: 'USD', firstDay: 'sunday' };
    case 'en-GB':
      return { region, hourCycle: '24', currency: 'GBP', firstDay: 'monday' };
    case 'de-DE':
      return { region, hourCycle: '24', currency: 'EUR', firstDay: 'monday' };
    case 'it-IT':
      return { region, hourCycle: '24', currency: 'EUR', firstDay: 'monday' };
    case 'es-ES':
      return { region, hourCycle: '24', currency: 'EUR', firstDay: 'monday' };
    case 'fr-FR':
      return { region, hourCycle: '24', currency: 'EUR', firstDay: 'monday' };
  }
}

// The formatters of a set of preferences. They are created only once (see useFormatters) and
// reused in every table row: creating an Intl.NumberFormat for every cell costs more than necessary.
export function createFormatters(p: Preferences) {
  // The hour: `h23` for 24 hours, `h12` for 12. With `hourCycle` Intl respects the choice
  // even if the region would have another one.
  const hourCycle = p.hourCycle === '24' ? 'h23' : 'h12';

  // The first day of the week, as an Intl number: 1 = Monday, 7 = Sunday.
  const firstDay = p.firstDay === 'sunday' ? 7 : 1;

  const numbers = new Intl.NumberFormat(p.region);
  const compacts = new Intl.NumberFormat(p.region, { notation: 'compact', maximumFractionDigits: 1 });
  const percents = new Intl.NumberFormat(p.region, { style: 'percent', maximumFractionDigits: 1 });
  const days = new Intl.RelativeTimeFormat(p.region, { numeric: 'auto' });
  // Sorting needs every difference, accents and capitals included: with sensitivity 'base'
  // "perche" and "perché" would be equal, and their order would depend on the order of the data.
  // Search, which must ignore them, goes through normalizeForSearch.
  const collator = new Intl.Collator(p.region, { numeric: true });

  const styles = { short: 'short', medium: 'medium', long: 'long' } as const;

  // The formatters that depend on an argument (the decimals, the currency, the date style) are
  // created on first use and kept in memory: a table of a thousand rows in dollars creates one.
  function memo<T>(create: (key: string) => T): (key: string) => T {
    const cache = new Map<string, T>();
    return (key) => {
      let value = cache.get(key);
      if (value === undefined) {
        value = create(key);
        cache.set(key, value);
      }
      return value;
    };
  }
  const numbersWithDecimals = memo(
    (decimals) =>
      new Intl.NumberFormat(p.region, {
        minimumFractionDigits: Number(decimals),
        maximumFractionDigits: Number(decimals),
      }),
  );
  const currencies = memo((currency) => new Intl.NumberFormat(p.region, { style: 'currency', currency }));
  // The key of date and time formatters includes the time zone ("medium|America/New_York"):
  // the same date in two time zones needs two formatters. The empty time zone is the browser's.
  const fromKey = (key: string) => {
    const [option, zone] = key.split('|');
    return { option, timeZone: zone || undefined };
  };
  const dates = memo((key) => {
    const { option, timeZone } = fromKey(key);
    return new Intl.DateTimeFormat(p.region, { dateStyle: styles[option as keyof typeof styles], timeZone });
  });
  // In 24-hour time the hour has two digits (09:05); in 12-hour time it does not (9:05 PM), as written where they are used.
  const times = memo((key) => {
    const { option: seconds, timeZone } = fromKey(key);
    return new Intl.DateTimeFormat(p.region, {
      hour: p.hourCycle === '24' ? '2-digit' : 'numeric',
      minute: '2-digit',
      second: seconds === 'yes' ? '2-digit' : undefined,
      hourCycle,
      timeZone,
    });
  });
  const ranges = new Intl.DateTimeFormat(p.region, { dateStyle: 'medium' });
  // The date in the form that parseDate can read: numbers, four-digit year (13/12/2026).
  const numericDates = new Intl.DateTimeFormat(p.region, { day: '2-digit', month: '2-digit', year: 'numeric' });
  // Date and time in a single formatter: the order of the parts and the punctuation between date and time
  // change with the region ("13 dic 2026, 10:30", "December 13, 2026 at 10:30 AM").
  const dateTimes = memo((key) => {
    const { option, timeZone } = fromKey(key);
    return new Intl.DateTimeFormat(p.region, {
      dateStyle: styles[option as keyof typeof styles],
      timeStyle: 'short',
      hourCycle,
      timeZone,
    });
  });
  const timeZoneNameStyles = { short: 'short', generic: 'shortGeneric', long: 'long', offset: 'shortOffset' } as const;
  const timeZoneNames = memo((key) => {
    const { option, timeZone } = fromKey(key);
    return new Intl.DateTimeFormat(p.region, {
      timeZoneName: timeZoneNameStyles[option as TimeZoneNameStyle],
      timeZone,
    });
  });

  // The number with the given decimals. Without decimals, Intl chooses those of the region.
  function number(n: number, decimals?: number): string {
    if (decimals === undefined) return numbers.format(n);
    return numbersWithDecimals(String(decimals)).format(n);
  }

  // The amount: the currency belongs to the data (passed per row or default), the format to the user.
  // 1120 with EUR becomes "1120,00 €" for it-IT and "€1,120.00" for en-GB. The decimals are those
  // of the currency, not always two: 1500 JPY has no decimals, 1500 KWD has three.
  function amount(n: number, currency: string = p.currency): string {
    return currencies(currency).format(n);
  }

  // A fraction becomes a percentage: 0.125 becomes 12.5%. As in Intl, the value is a fraction.
  function percent(fraction: number): string {
    return percents.format(fraction);
  }

  // The short notations for large figures: 1,2 mln in Italian, 1.2M in English.
  function compact(n: number): string {
    return compacts.format(n);
  }

  // The date: `short` is 13/12/26, `medium` is 13 dic 2026, `long` is 13 dicembre 2026 (for it-IT).
  // The time zone (optional) is that of the event's location; without it, the preferences' one applies,
  // and without a preference the browser's. A day (IsoDate) is shown in the browser's time zone,
  // because dateFromIsoDate builds its midnight there: the DateText component passes browserTimeZone().
  function date(d: Date, style: keyof typeof styles = 'medium', timeZone: string | undefined = p.timeZone): string {
    return dates(`${style}|${timeZone ?? ''}`).format(d);
  }

  // The time, without the date. Seconds only if needed (a log, a deadline).
  function time(d: Date, withSeconds = false, timeZone: string | undefined = p.timeZone): string {
    return times(`${withSeconds ? 'yes' : 'no'}|${timeZone ?? ''}`).format(d);
  }

  // The date with the time, for an instant (the creation of an order) or a local date and time.
  // date() and time() are not concatenated: the region decides how they are joined.
  function dateTime(d: Date, style: keyof typeof styles = 'medium', timeZone: string | undefined = p.timeZone): string {
    return dateTimes(`${style}|${timeZone ?? ''}`).format(d);
  }

  // The local date and time (a shop opening) as written, in any time zone. The Date is
  // built in UTC and shown in UTC, where daylight saving time does not exist: in the browser's time zone 02:30
  // on the day the clock jumps forward does not exist, and would become 03:30.
  function localDateTime(value: LocalDateTime, style: keyof typeof styles = 'medium'): string {
    return dateTimes(`${style}|UTC`).format(utcDateFromLocalDateTime(value));
  }

  // The date for a text field: the example in the hint text and in the error message, or the
  // initial value of the field. It is the form that parseDate reads back; the short style is not, because it has
  // a two-digit year. It stays in the browser's time zone, like parseDate.
  function dateForInput(d: Date): string {
    return numericDates.format(d);
  }

  // The name of the time zone next to the time, to say where a time from another place comes from. The forms:
  // - `short` (default): "CET", "EST", or "GMT-5" where the region has no abbreviation. Abbreviations are
  //   ambiguous (CST is American Central Time, Cuba's time and China's time) and a screen
  //   reader reads them letter by letter;
  // - `generic`: "Ora Chicago", "CT", without saying whether it is daylight saving or standard time;
  // - `long`: "Ora standard centrale USA", the clearest to read and to hear;
  // - `offset`: "GMT-6", without a name, useful next to another time.
  // Intl does not combine the time zone name with dateStyle and timeStyle in the same formatter: that is why the
  // name is requested separately, and the DateText component adds it after the date and time.
  function timeZoneName(d: Date, timeZone: string | undefined = p.timeZone, style: TimeZoneNameStyle = 'short'): string {
    return timeZoneNames(`${style}|${timeZone ?? ''}`)
      .formatToParts(d)
      .find((x) => x.type === 'timeZoneName')?.value ?? '';
  }

  // A date range in compact form: "03–05 dic 2026" instead of two complete dates.
  function range(from: Date, to: Date): string {
    return ranges.formatRange(from, to);
  }

  // Relative time for nearby dates: "ieri", "domani", "dopodomani", "tra 3 giorni". From seven
  // days on, the complete date is clearer, and the function returns it.
  // "Today" and "yesterday" are days of the chosen time zone: at midnight in Rome they are not those of New York.
  function relativeTime(d: Date, reference: Date = new Date()): string {
    const difference = daysBetween(dayInTimeZone(d, p.timeZone), dayInTimeZone(reference, p.timeZone));
    if (Math.abs(difference) > 6) return date(d, 'medium');
    return days.format(difference, 'day');
  }

  // Text comparison for sorting: it respects the region and puts "10" after "9". Letters count
  // before accents and capitals, as in a dictionary: "è" sits next to "e", and with equal
  // letters the word without an accent comes first.
  function compare(a: unknown, b: unknown): number {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
    return collator.compare(String(a), String(b));
  }

  return {
    preferences: p,
    firstDay,
    number,
    amount,
    percent,
    compact,
    date,
    time,
    timeZoneName,
    dateTime,
    localDateTime,
    dateForInput,
    range,
    relativeTime,
    compare,
    parseNumber: (text: string) => parseNumber(text, p.region),
    parseDate: (text: string) => parseDate(text, p.region),
  };
}

export type Formatters = ReturnType<typeof createFormatters>;

// The separators of a region, derived from Intl: they are not written by hand.
export function separatorsFor(region: Region): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(region).formatToParts(-1234567.5);
  return {
    group: parts.find((x) => x.type === 'group')?.value ?? '',
    decimal: parts.find((x) => x.type === 'decimal')?.value ?? '.',
  };
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const spaces = /[\s  ]/g;
// The typographic minus sign (U+2212), which Intl writes for example in Swedish and Norwegian.
const typographicMinus = /−/g;
// Currency symbols (€, $, £…): the text of an amount field may contain them, and the value does not.
const currencySymbols = /\p{Sc}/gu;

// Reads a number typed by the user, according to the separators of their region.
// "1.234,5" is 1234.5 in it-IT, but "1,234.5" in en-US; "1.234,5" in en-US is not a valid number
// and returns null. A thousands group must have exactly three digits: "1.5" in it-IT is not
// one and a half, and must be reported. It returns null if the text is not a number in that region.
// The currency symbol and the typographic minus are allowed, for text pasted from a
// spreadsheet. The field round trip (type, leave, read back) holds for the number without currency:
// the field gets number(), not amount(), and the currency is shown next to the field. With a code
// like "USD" or "CHF" the text of amount() cannot be read back. Beware: "1.234" is 1234 in it-IT and 1.234 in en-US, and both
// readings are valid. The function cannot notice: the interface shows the value read.
export function parseNumber(text: string, region: Region): number | null {
  const { group: rawGroup, decimal } = separatorsFor(region);
  // Spaces (including the thin or non-breaking one) are always allowed as group separators.
  const group = rawGroup.replace(spaces, '');
  const t = text.replace(currencySymbols, '').replace(typographicMinus, '-').replace(spaces, '');
  const integerPart = group ? `(?:\\d{1,3}(?:${escape(group)}\\d{3})+|\\d+)` : '\\d+';
  const pattern = new RegExp(`^-?${integerPart}(?:${escape(decimal)}\\d+)?$`);
  if (!pattern.test(t)) return null;
  const normalized = (group ? t.split(group).join('') : t).replace(decimal, '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

// Reads a date typed as dd/mm/yyyy (or mm/dd/yyyy in en-US), with a dot, slash or hyphen.
// The order of day, month and year comes from Intl. It returns null if the date does not exist:
// 31/02/2026 is wrong, and does not become March 3.
export function parseDate(text: string, region: Region): Date | null {
  const parts: string[] = new Intl.DateTimeFormat(region, { day: '2-digit', month: '2-digit', year: 'numeric' })
    .formatToParts(new Date(2026, 11, 25))
    .filter((x) => x.type === 'day' || x.type === 'month' || x.type === 'year')
    .map((x) => x.type);
  const m = /^(\d{1,2})[./\- ](\d{1,2})[./\- ](\d{4})$/.exec(text.trim());
  if (!m) return null;
  const at = (type: string) => m[parts.indexOf(type) + 1];
  const day = Number(at('day'));
  const month = Number(at('month'));
  const year = Number(at('year'));
  const d = new Date(year, month - 1, day);
  const valid = d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
  return valid ? d : null;
}

// For searching: ignores capitals and accents, so "perche" finds "perché" and "Muller" finds "Müller".
// It does not transliterate: "Mueller", the German spelling without umlaut, does not find "Müller".
export function normalizeForSearch(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}
