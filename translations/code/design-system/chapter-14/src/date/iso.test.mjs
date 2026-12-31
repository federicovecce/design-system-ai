// Tests for ISO dates: run them with `npm run check:dates` (node --test). Node reads the TypeScript file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, addBusinessDays, addMonths, ageInYears, asIsoDate, isoDateFromDate,
  dateFromIsoDate, dateFromLocalDateTime, utcDateFromLocalDateTime, daysBetween, endOfMonth, businessDaysBetween, startOfMonth,
  startOfWeek, isInRange, today, parseIsoDate, parseLocalDateTime, parseIsoInstant, isoWeek,
} from './iso.ts';

test('an ISO date must really exist', () => {
  assert.equal(parseIsoDate('2026-12-13'), '2026-12-13');
  assert.equal(parseIsoDate('2026-02-29'), null, '2026 is not a leap year');
  assert.equal(parseIsoDate('2028-02-29'), '2028-02-29', '2028 is');
  assert.equal(parseIsoDate('2026-13-01'), null);
  assert.equal(parseIsoDate('2026-04-31'), null);
});

test('forms that are not calendar dates are rejected', () => {
  for (const text of ['13/12/2026', '12-13-2026', '2026-12-13 10:00', '2026-12-13T00:00:00Z', '2026-1-3']) {
    assert.equal(parseIsoDate(text), null, text);
  }
  assert.throws(() => asIsoDate('13/12/2026'), RangeError);
});

test('the conversion from Date uses the local day, not UTC', () => {
  // A morning time in Rome is the same day; in UTC it would be the previous day.
  assert.equal(isoDateFromDate(new Date(2026, 11, 13, 0, 30)), '2026-12-13');
  assert.equal(isoDateFromDate(new Date(2026, 11, 13, 23, 59)), '2026-12-13');
});

test('the way back from ISO to Date stays on the same day', () => {
  const d = dateFromIsoDate('2026-12-13');
  assert.equal(d.getDate(), 13);
  assert.equal(d.getMonth(), 11);
  assert.equal(isoDateFromDate(d), '2026-12-13');
});

test('adding days crosses months and years without shifting the day', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});

test('adding months truncates to the day that exists', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2026-11-15', 3), '2027-02-15');
  assert.equal(addMonths('2026-01-15', -1), '2025-12-15');
});

test('difference in days, with sign', () => {
  assert.equal(daysBetween('2026-12-13', '2026-12-01'), 12);
  assert.equal(daysBetween('2026-03-29', '2026-03-28'), 1, 'the clock change does not shift the count');
  assert.equal(daysBetween('2026-12-01', '2026-12-13'), -12);
});

test('start and end of week and of month', () => {
  assert.equal(startOfWeek('2026-12-13'), '2026-12-07', 'Sunday the 13th with the week starting on Monday');
  assert.equal(startOfWeek('2026-12-13', 'sunday'), '2026-12-13');
  assert.equal(startOfMonth('2026-12-13'), '2026-12-01');
  assert.equal(endOfMonth('2026-02-10'), '2026-02-28');
});

test('business days: weekends excluded, holidays passed as a list', () => {
  assert.equal(businessDaysBetween('2026-12-07', '2026-12-13'), 5, 'from Monday to Sunday');
  assert.equal(businessDaysBetween('2026-12-24', '2026-12-26', ['2026-12-25']), 1);
});

test('ranges with ends included or excluded', () => {
  assert.equal(isInRange('2026-12-31', '2026-12-01', '2026-12-31'), true);
  assert.equal(isInRange('2026-12-31', '2026-12-01', '2026-12-31', false), false);
});

test('instants must have the time zone', () => {
  assert.equal(parseIsoInstant('2026-12-13T09:30:00Z'), '2026-12-13T09:30:00Z');
  assert.equal(parseIsoInstant('2026-12-13T09:30:00+01:00'), '2026-12-13T09:30:00+01:00');
  assert.equal(parseIsoInstant('2026-12-13T09:30'), null, 'without a time zone it is a local time');
});

test('ISO week: the year of the week is not always the year of the date', () => {
  assert.deepEqual(isoWeek('2026-12-14'), { year: 2026, week: 51 });
  assert.deepEqual(isoWeek('2027-01-01'), { year: 2026, week: 53 }, 'Friday, January 1');
  assert.deepEqual(isoWeek('2029-12-31'), { year: 2030, week: 1 }, 'Monday, December 31');
});

test('age in years, also for someone born on February 29', () => {
  assert.equal(ageInYears('2000-12-14', '2026-12-13'), 25);
  assert.equal(ageInYears('2000-12-14', '2026-12-14'), 26);
  assert.equal(ageInYears('2028-02-29', '2029-02-28'), 0);
  assert.equal(ageInYears('2028-02-29', '2029-03-01'), 1);
});

test('business days after a date: the starting day does not count', () => {
  assert.equal(addBusinessDays('2026-12-11', 3), '2026-12-16', 'from Friday to Wednesday');
  assert.equal(addBusinessDays('2026-12-23', 2, ['2026-12-25']), '2026-12-28', 'Christmas and St. Stephen\'s Day');
  assert.equal(addBusinessDays('2026-12-14', -1), '2026-12-11', 'backward');
  assert.equal(addBusinessDays('2026-12-10', 1, [], [5, 6]), '2026-12-13', 'weekend on Friday and Saturday');
  assert.equal(businessDaysBetween('2026-12-13', '2026-12-07'), 0, 'reversed range');
});

test('instants must really exist, not just have the right form', () => {
  for (const text of ['2026-02-30T10:00:00Z', '2026-12-13T24:00:00Z', '2026-12-13T09:60:00Z', '2026-12-13T09:30:00+25:00', '2026-12-13']) {
    assert.equal(parseIsoInstant(text), null, text);
  }
  assert.equal(parseIsoInstant('2026-12-13T09:30:00.123Z'), '2026-12-13T09:30:00.123Z');
});

test('local date and time: without a time zone, and with a time that exists', () => {
  assert.equal(parseLocalDateTime('2026-12-14T09:00'), '2026-12-14T09:00');
  assert.equal(parseLocalDateTime('2026-12-14T09:00Z'), null, 'with the Z it is an instant');
  assert.equal(parseLocalDateTime('2026-12-14T25:00'), null);
  const d = dateFromLocalDateTime('2026-12-14T09:00');
  assert.equal(d.getHours(), 9);
  assert.equal(isoDateFromDate(d), '2026-12-14');
  // In UTC the digits stay as written, even for a time that does not exist in Italy.
  const jump = utcDateFromLocalDateTime('2026-03-29T02:30');
  assert.deepEqual([jump.getUTCDate(), jump.getUTCHours(), jump.getUTCMinutes()], [29, 2, 30]);
  assert.equal(utcDateFromLocalDateTime('0050-06-15T09:00').getUTCFullYear(), 50);
});

test('today uses the clock it receives', () => {
  assert.equal(today(() => new Date(2026, 11, 13, 23, 59)), '2026-12-13');
});

test('the years 0 to 99 do not become 1900-something', () => {
  assert.equal(addDays('0050-01-01', 1), '0050-01-02');
  assert.equal(parseIsoDate('0100-02-29'), null, 'the year 100 is not a leap year');
  assert.equal(isoDateFromDate(dateFromIsoDate('0050-06-15')), '0050-06-15');
});

// Runs a function with the process time zone changed, and then restores it. In Node, assigning
// process.env.TZ changes the time zone of Date immediately, on every operating system.
function withTimeZone(timeZone, run) {
  const original = process.env.TZ;
  process.env.TZ = timeZone;
  try {
    run();
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
}

test('JSON.stringify of a Date writes a UTC instant, not the day', () => {
  // The reason why data holds the IsoDate and not the Date: in Rome, midnight on the 13th is the 12th in UTC.
  withTimeZone('Europe/Rome', () => {
    assert.equal(JSON.stringify(new Date(2026, 11, 13)), '"2026-12-12T23:00:00.000Z"');
    assert.equal(JSON.stringify(isoDateFromDate(new Date(2026, 11, 13))), '"2026-12-13"');
  });
});

// Conversions must be tested in several time zones: in Italy many errors do not show.
const timeZones = ['Europe/Rome', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Asia/Kolkata', 'America/Sao_Paulo'];
test('the round trip between IsoDate and Date stays on the same day in every time zone', () => {
  for (const timeZone of timeZones) {
    withTimeZone(timeZone, () => {
      // On November 4, 2018 in São Paulo the clock changed at midnight: that day started at one o'clock.
      for (const date of ['2026-01-01', '2026-03-29', '2026-10-25', '2026-12-31', '2028-02-29', '2018-11-04']) {
        assert.equal(isoDateFromDate(dateFromIsoDate(date)), date, `${timeZone} ${date}`);
      }
      assert.equal(addDays('2026-03-28', 1), '2026-03-29', timeZone);
    });
  }
});
