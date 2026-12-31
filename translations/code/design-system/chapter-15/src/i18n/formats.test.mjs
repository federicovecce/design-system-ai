// Tests for formats: run them with `npm run check:formats` (node --test). Node reads the TypeScript
// file directly, as check.mjs does with the dictionaries.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFormatters, parseDate, parseNumber, normalizeForSearch, preferencesFor } from './formats.ts';
import { createTranslator } from './translator.ts';

// Intl separates the currency symbol with a non-breaking space: we compare it as a normal space.
const sp = (text) => text.replace(/\s/g, ' ');

const it = createFormatters(preferencesFor('it-IT'));
const us = createFormatters(preferencesFor('en-US'));
const gb = createFormatters(preferencesFor('en-GB'));
const es = createFormatters(preferencesFor('es-ES'));
const fr = createFormatters(preferencesFor('fr-FR'));

test('numbers and amounts follow the region, not the language of the texts', () => {
  assert.equal(it.number(1234567.891, 2), '1.234.567,89');
  assert.equal(us.number(1234567.891, 2), '1,234,567.89');
  assert.equal(sp(it.amount(1120)), '1120,00 €', 'in Italian thousands separators appear from 10.000');
  assert.equal(sp(it.amount(12500)), '12.500,00 €');
  assert.equal(sp(gb.amount(1120, 'GBP')), '£1,120.00');
  assert.equal(sp(us.amount(38.5)), '$38.50');
  assert.equal(sp(it.amount(1500, 'JPY')), '1500 JPY', 'the yen has no decimals');
  assert.equal(sp(it.amount(38.5, 'USD')), '38,50 USD', 'in Italian the dollar is written with the code');
  assert.equal(sp(es.amount(1120)), '1120,00 €', 'in Spanish too, thousands separators appear from 10.000');
  assert.equal(sp(es.amount(12500)), '12.500,00 €');
  assert.equal(sp(fr.amount(1120)), '1 120,00 €', 'in French the group separator is a narrow space');
  assert.equal(fr.number(1234567.891, 2), '1 234 567,89');
});

test('percentages and compact notation', () => {
  assert.equal(it.percent(0.125), '12,5%');
  assert.equal(us.percent(0.125), '12.5%');
  assert.equal(us.compact(1200000), '1.2M');
});

test('times: 24 or 12 hours from the preferences, independent of the region', () => {
  const d = new Date(2026, 11, 13, 17, 5);
  assert.equal(it.time(d), '17:05');
  assert.equal(us.time(d), '5:05 PM', 'in 12-hour time the hour has no leading zero');
  assert.equal(it.time(new Date(2026, 11, 13, 9, 5)), '09:05', 'in 24-hour time it does');
  const us24 = createFormatters({ ...preferencesFor('en-US'), hourCycle: '24' });
  assert.equal(us24.time(d), '17:05');
});

test('date and time in a single formatter: the region decides how they are joined', () => {
  const d = new Date(2026, 11, 13, 10, 30);
  assert.equal(sp(it.dateTime(d)), '13 dic 2026, 10:30');
  assert.equal(sp(us.dateTime(d)), 'Dec 13, 2026, 10:30 AM', 'with the comma, which date() + time() did not add');
  assert.equal(sp(us.dateTime(d, 'long')), 'December 13, 2026 at 10:30 AM');
});

test('the local date and time stay as written, even in the daylight saving jump', () => {
  // On March 29, 2026 in Italy and on March 8 in the United States 02:30 does not exist: in the
  // browser's time zone it would become 03:30.
  assert.equal(sp(it.localDateTime('2026-03-29T02:30')), '29 mar 2026, 02:30');
  assert.equal(sp(us.localDateTime('2026-03-08T02:30')), 'Mar 8, 2026, 2:30 AM');
});

test('the date for a field is read back with parseDate', () => {
  const d = new Date(2026, 11, 13);
  assert.equal(it.dateForInput(d), '13/12/2026');
  assert.equal(us.dateForInput(d), '12/13/2026');
  assert.equal(createFormatters(preferencesFor('de-DE')).dateForInput(d), '13.12.2026');
  assert.equal(es.dateForInput(d), '13/12/2026');
  assert.equal(fr.dateForInput(d), '13/12/2026');
  for (const [f, region] of [[it, 'it-IT'], [us, 'en-US'], [es, 'es-ES'], [fr, 'fr-FR']]) {
    assert.equal(parseDate(f.dateForInput(d), region)?.getTime(), d.getTime(), region);
  }
  assert.equal(parseDate(it.date(d, 'short'), 'it-IT'), null, 'the short style has a two-digit year');
});

test('dates in the three styles, with the month written in full or abbreviated', () => {
  const d = new Date(2026, 11, 13);
  assert.equal(it.date(d, 'short'), '13/12/26');
  assert.match(it.date(d, 'long'), /13 dicembre 2026/);
  assert.equal(us.date(d, 'short'), '12/13/26');
});

test('relative time for nearby dates, complete date beyond a week', () => {
  const today = new Date(2026, 11, 13, 17);
  assert.equal(it.relativeTime(new Date(2026, 11, 12, 9), today), 'ieri');
  assert.equal(us.relativeTime(new Date(2026, 11, 14, 9), today), 'tomorrow');
  assert.equal(it.relativeTime(new Date(2026, 11, 1), today), '1 dic 2026');
});

test('parseNumber: the separator depends on the user\'s region', () => {
  assert.equal(parseNumber('1.234,5', 'it-IT'), 1234.5);
  assert.equal(parseNumber('1,234.5', 'en-US'), 1234.5);
  assert.equal(parseNumber('1,234.5', 'it-IT'), null);
  assert.equal(parseNumber('1.234,5', 'en-US'), null);
  assert.equal(parseNumber('-12,5', 'it-IT'), -12.5);
  assert.equal(parseNumber('1234', 'it-IT'), 1234);
  assert.equal(parseNumber('1.5', 'it-IT'), null, 'a thousands group has three digits');
  assert.equal(parseNumber(' 1 234 ', 'it-IT'), 1234, 'spaces are allowed');
  assert.equal(parseNumber('abc', 'it-IT'), null);
  assert.equal(parseNumber('1.234,50 €', 'it-IT'), 1234.5, 'the text written by amount() is read back');
  assert.equal(parseNumber('−12,5', 'it-IT'), -12.5, 'the typographic minus counts as a minus');
  assert.equal(parseNumber('1.234', 'en-US'), 1.234, 'the same text, another number: it must be shown');
  assert.equal(parseNumber('1234,5', 'es-ES'), 1234.5, 'Spanish does not group four-digit numbers');
  assert.equal(parseNumber('12.345,5', 'es-ES'), 12345.5);
  assert.equal(parseNumber('1,234.5', 'es-ES'), null);
  assert.equal(parseNumber('1 234,5', 'fr-FR'), 1234.5, 'French groups with a narrow no-break space');
  assert.equal(parseNumber('1 234,5', 'fr-FR'), 1234.5, 'a normal space works too');
  assert.equal(parseNumber(fr.amount(1120), 'fr-FR'), 1120, 'the text written by amount() is read back');
  assert.equal(parseNumber('1.234,5', 'fr-FR'), null);
});

test('parseDate: the order of day and month comes from the region, and impossible dates are rejected', () => {
  assert.deepEqual(parseDate('03/04/2026', 'it-IT'), new Date(2026, 3, 3));
  assert.deepEqual(parseDate('03/04/2026', 'en-US'), new Date(2026, 2, 4));
  assert.equal(parseDate('31/02/2026', 'it-IT'), null);
  assert.equal(parseDate('13-12-2026', 'it-IT')?.getDate(), 13);
  assert.equal(parseDate('ieri', 'it-IT'), null);
  assert.deepEqual(parseDate('03/04/2026', 'es-ES'), new Date(2026, 3, 3));
  assert.deepEqual(parseDate('03/04/2026', 'fr-FR'), new Date(2026, 3, 3));
  assert.equal(parseDate('31/02/2026', 'fr-FR'), null);
});

test('normalizeForSearch ignores capitals and accents', () => {
  assert.equal(normalizeForSearch('Perché'), normalizeForSearch('perche'));
  assert.equal(normalizeForSearch('Müller'), 'muller');
  assert.notEqual(normalizeForSearch('Mueller'), normalizeForSearch('Müller'), 'does not transliterate');
});

test('compare sorts numbers and dates by value and text as the region does', () => {
  assert.ok(it.compare('999', '1100') < 0, 'numeric: 999 before 1100');
  assert.ok(it.compare(new Date(2026, 0, 2), new Date(2026, 0, 1)) > 0);
  assert.ok(it.compare('è', 'f') < 0, 'è sorts with e, not after z');
});

test('the order of texts does not depend on the order of the data', () => {
  const expected = ['perche', 'Perche', 'perché', 'pèrche'];
  for (const start of [['pèrche', 'perché', 'Perche', 'perche'], ['Perche', 'perche', 'pèrche', 'perché']]) {
    assert.deepEqual([...start].sort(it.compare), expected);
  }
});

// Chapter 13: the time zone is a preference like the region, and a time from another place is shown with its own.
test('the same instant in the preferences\' time zone or in the given one', () => {
  const instant = new Date('2026-12-13T08:00:00Z');
  const ny = createFormatters({ ...preferencesFor('it-IT'), timeZone: 'America/New_York' });
  assert.equal(ny.dateTime(instant, 'short'), '13/12/26, 03:00');
  assert.equal(ny.dateTime(instant, 'short', 'Europe/Rome'), '13/12/26, 09:00');
  assert.equal(ny.time(instant), '03:00');
  // The same style in two time zones: two different formatters, not the same one reused.
  assert.equal(it.dateTime(instant, 'short', 'Asia/Tokyo'), '13/12/26, 17:00');
  assert.equal(it.dateTime(instant, 'short', 'America/Los_Angeles'), '13/12/26, 00:00');
});

test('the time zone name in four forms', () => {
  const instant = new Date('2026-12-13T08:00:00Z');
  assert.equal(us.timeZoneName(instant, 'America/Chicago'), 'CST');
  assert.equal(us.timeZoneName(instant, 'America/Chicago', 'generic'), 'CT');
  assert.equal(us.timeZoneName(instant, 'America/Chicago', 'long'), 'Central Standard Time');
  assert.equal(us.timeZoneName(instant, 'America/Chicago', 'offset'), 'GMT-6');
  // In Italian Intl has no abbreviation for Chicago: the short form is the offset.
  assert.equal(it.timeZoneName(instant, 'America/Chicago'), 'GMT-6');
  assert.equal(it.timeZoneName(instant, 'Europe/Rome'), 'CET');
  assert.equal(it.timeZoneName(instant, 'America/Chicago', 'long'), 'Ora standard centrale USA');
});

test('a calendar day is not shown in the preferences\' time zone', () => {
  // dateFromIsoDate builds midnight in the computer's time zone: shown in a time zone to the west it becomes
  // the previous day. That is why the DateText component passes browserTimeZone() for days.
  const original = process.env.TZ;
  process.env.TZ = 'Europe/Rome';
  try {
    const midnight = new Date(2026, 11, 13);
    const ny = createFormatters({ ...preferencesFor('it-IT'), timeZone: 'America/New_York' });
    assert.equal(ny.date(midnight, 'medium'), '12 dic 2026', 'the trap');
    assert.equal(ny.date(midnight, 'medium', 'Europe/Rome'), '13 dic 2026', 'the right day');
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});

// Chapters 10 and 11: the language decides the plural form, the format decides how the number is written.
test('the number inside a plural follows the format, not the language of the texts', () => {
  // In Italian the thousands separator appears from 10.000: that is why the number is 12345.
  assert.equal(createTranslator('en', 'it-IT').plural('list.results', 12345), '12.345 orders found.');
  assert.equal(createTranslator('en').plural('list.results', 12345), '12,345 orders found.', 'without a format it follows the language');
  assert.equal(createTranslator('it', 'en-US').plural('list.results', 1), '1 ordine trovato.', 'the form stays that of the language');
});
