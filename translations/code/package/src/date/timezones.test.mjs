// Tests for time zones: run them with `npm run check:timezones` (node --test). Node reads the TypeScript file.
// The dates used are those of daylight saving time 2026 in Europe: March 29 (jump) and October 25 (repetition).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dateAndTimeInTimeZone, localTimeStatus, availableTimeZones, canonicalTimeZone, browserTimeZone, isValidTimeZone, dayInTimeZone,
  dayRangeInTimeZone, instantFromLocalTime, instantFromShiftedLocalTime, nextOccurrences, offsetOf, sameTimeTomorrow,
} from './timezones.ts';

test('the same instant, three clocks: Milan, London, New York', () => {
  const instant = '2026-12-13T08:00:00Z';
  assert.deepEqual(dateAndTimeInTimeZone(instant, 'Europe/Rome'), { date: '2026-12-13', time: '09:00' });
  assert.deepEqual(dateAndTimeInTimeZone(instant, 'Europe/London'), { date: '2026-12-13', time: '08:00' });
  assert.deepEqual(dateAndTimeInTimeZone(instant, 'America/New_York'), { date: '2026-12-13', time: '03:00' });
});

test('the offset depends on the instant, not only on the time zone', () => {
  assert.equal(offsetOf('2026-12-13T08:00:00Z', 'Europe/Rome'), '+01:00');
  assert.equal(offsetOf('2026-07-13T08:00:00Z', 'Europe/Rome'), '+02:00');
  assert.equal(offsetOf('2026-12-13T08:00:00Z', 'America/New_York'), '-05:00');
});

test('time zone names: IANA ones yes, made-up ones no', () => {
  assert.equal(isValidTimeZone('Europe/Rome'), true);
  assert.equal(isValidTimeZone('UTC'), true);
  assert.equal(isValidTimeZone('Europa/Roma'), false);
});

test('offsets, abbreviations and fixed zones are not time zones of a place, even if Intl accepts them', () => {
  for (const text of ['+01:00', 'CET', 'EST', 'GMT', 'Etc/GMT+1', 'Etc/GMT-1', '']) {
    assert.equal(canonicalTimeZone(text), null, text);
    assert.equal(isValidTimeZone(text), false, text);
  }
});

test('the name is saved in a single form: fixed capitalization and current name', () => {
  assert.equal(canonicalTimeZone('europe/rome'), 'Europe/Rome');
  assert.equal(isValidTimeZone('europe/rome'), false, 'valid only in the canonical form');
  // The runtime answers with the old CLDR names; data must hold the current name from the IANA database.
  assert.equal(canonicalTimeZone('Europe/Kiev'), 'Europe/Kyiv');
  assert.equal(canonicalTimeZone('Europe/Kyiv'), 'Europe/Kyiv');
  assert.equal(canonicalTimeZone('Asia/Calcutta'), 'Asia/Kolkata');
  assert.equal(canonicalTimeZone('US/Eastern'), 'America/New_York');
  assert.equal(canonicalTimeZone('Etc/UTC'), 'UTC');
  assert.equal(isValidTimeZone('Europe/Kyiv'), true);
});

test('the list for the picker has the current names and UTC', () => {
  const list = availableTimeZones();
  assert.ok(list.includes('UTC'));
  assert.ok(list.includes('Europe/Kyiv') && !list.includes('Europe/Kiev'));
  assert.ok(list.includes('Asia/Kolkata') && !list.includes('Asia/Calcutta'));
  assert.deepEqual(list, [...list].sort());
  assert.equal(new Set(list).size, list.length);
});

test('the day of an instant depends on the time zone', () => {
  // 23:30 UTC on December 12 is already the 13th in Milan, still the 12th in New York.
  assert.equal(dayInTimeZone('2026-12-12T23:30:00Z', 'Europe/Rome'), '2026-12-13');
  assert.equal(dayInTimeZone('2026-12-12T23:30:00Z', 'America/New_York'), '2026-12-12');
});

test('daylight saving time: 02:30 on March 29 in Rome does not exist', () => {
  assert.equal(localTimeStatus('2026-03-29T02:30', 'Europe/Rome'), 'nonexistent');
  assert.equal(instantFromLocalTime('2026-03-29T02:30', 'Europe/Rome'), null);
  // The calendar moves it forward: 02:30 becomes 03:30 CEST, that is 01:30 UTC.
  assert.equal(instantFromShiftedLocalTime('2026-03-29T02:30', 'Europe/Rome'), '2026-03-29T01:30:00.000Z');
});

test('daylight saving time: 02:30 on October 25 in Rome repeats', () => {
  assert.equal(localTimeStatus('2026-10-25T02:30', 'Europe/Rome'), 'repeated');
  assert.equal(instantFromLocalTime('2026-10-25T02:30', 'Europe/Rome', 'earlier'), '2026-10-25T00:30:00.000Z');
  assert.equal(instantFromLocalTime('2026-10-25T02:30', 'Europe/Rome', 'later'), '2026-10-25T01:30:00.000Z');
});

test('a normal time has a single instant', () => {
  assert.equal(localTimeStatus('2026-12-13T09:00', 'Europe/Rome'), 'normal');
  assert.equal(instantFromLocalTime('2026-12-13T09:00', 'Europe/Rome'), '2026-12-13T08:00:00.000Z');
});

test('the days of the clock change last 23 and 25 hours', () => {
  const start = (d) => dayRangeInTimeZone(d, 'Europe/Rome');
  const hours = (d) => (Date.parse(start(d).to) - Date.parse(start(d).from)) / 3_600_000;
  assert.equal(hours('2026-03-29'), 23);
  assert.equal(hours('2026-10-25'), 25);
  assert.equal(hours('2026-12-13'), 24);
});

test('"tomorrow at the same time" is not always "in 24 hours"', () => {
  // Saturday, March 28 at 09:00 in Rome (08:00 UTC). Tomorrow at the same time is 09:00 CEST (07:00 UTC).
  const now = '2026-03-28T08:00:00Z';
  assert.equal(sameTimeTomorrow(now, 'Europe/Rome'), '2026-03-29T07:00:00.000Z');
  // Twenty-four hours later would be 10:00 CEST: the clock of the place is not the same.
  assert.equal(Date.parse(sameTimeTomorrow(now, 'Europe/Rome')) - Date.parse(now), 23 * 3_600_000);
});

test('recurrence: every Monday at 09:00 in Rome stays at 09:00 local time', () => {
  const rule = { weekday: 1, time: '09:00', timeZone: 'Europe/Rome' };
  const [first, second] = nextOccurrences(rule, '2026-03-23', 2);
  assert.equal(first, '2026-03-23T08:00:00.000Z', 'Monday, March 23: still standard time');
  assert.equal(second, '2026-03-30T07:00:00.000Z', 'Monday, March 30: daylight saving time, in UTC it changes');
  assert.equal(dateAndTimeInTimeZone(second, 'Europe/Rome').time, '09:00');
});

test('recurrence: a time that does not exist on the day of the jump slides forward', () => {
  const [sunday] = nextOccurrences({ weekday: 0, time: '02:30', timeZone: 'Europe/Rome' }, '2026-03-29', 1);
  assert.equal(sunday, '2026-03-29T01:30:00.000Z');
});

test('an invalid rule is rejected before the computation, with a message about the rule', () => {
  const rule = { weekday: 1, time: '09:00', timeZone: 'Europe/Rome' };
  assert.throws(() => nextOccurrences({ ...rule, weekday: 7 }, '2026-03-23', 1), /day of the week/);
  assert.throws(() => nextOccurrences({ ...rule, time: '9:00' }, '2026-03-23', 1), /time in the rule/);
  assert.throws(() => nextOccurrences({ ...rule, time: '24:00' }, '2026-03-23', 1), /time in the rule/);
  assert.throws(() => nextOccurrences({ ...rule, timeZone: 'Europa/Roma' }, '2026-03-23', 1), /time zone in the rule/);
  assert.throws(() => nextOccurrences({ ...rule, timeZone: '+01:00' }, '2026-03-23', 1), /time zone in the rule/);
  assert.throws(() => nextOccurrences(rule, '2026-03-23', -1), /number of occurrences/);
  assert.deepEqual(nextOccurrences(rule, '2026-03-23', 0), []);
});

test('an invalid time is rejected, not corrected', () => {
  assert.throws(() => localTimeStatus('2026-02-29T10:00', 'Europe/Rome'), RangeError);
  assert.throws(() => localTimeStatus('2026-12-13T25:00', 'Europe/Rome'), RangeError);
});

test('"tomorrow at the same time" keeps seconds and milliseconds', () => {
  assert.equal(sameTimeTomorrow('2026-12-13T08:00:45.250Z', 'Europe/Rome'), '2026-12-14T08:00:45.250Z');
  assert.equal(sameTimeTomorrow('2026-03-28T08:00:45Z', 'Europe/Rome'), '2026-03-29T07:00:45.000Z');
});

// Time zones that do not follow the pattern "whole hour, change in March and in October". They are the ones where a
// computation written with Italy in mind breaks.
test('offsets of half an hour and of three quarters of an hour', () => {
  assert.equal(offsetOf('2026-12-13T08:00:00Z', 'Asia/Kolkata'), '+05:30');
  assert.equal(offsetOf('2026-12-13T08:00:00Z', 'Asia/Kathmandu'), '+05:45');
  assert.deepEqual(dateAndTimeInTimeZone('2026-12-13T08:00:00Z', 'Asia/Kathmandu'), { date: '2026-12-13', time: '13:45' });
});

test('Lord Howe: daylight saving time moves the clock by half an hour', () => {
  assert.equal(offsetOf('2026-07-13T00:00:00Z', 'Australia/Lord_Howe'), '+10:30');
  assert.equal(offsetOf('2026-12-13T00:00:00Z', 'Australia/Lord_Howe'), '+11:00');
  // On October 4, 2026 the clock jumps from 02:00 to 02:30: 02:15 does not exist.
  assert.equal(localTimeStatus('2026-10-04T02:15', 'Australia/Lord_Howe'), 'nonexistent');
  assert.equal(localTimeStatus('2026-10-04T02:45', 'Australia/Lord_Howe'), 'normal');
});

test('southern hemisphere: in Sydney daylight saving time is in our winter', () => {
  assert.equal(offsetOf('2026-12-13T00:00:00Z', 'Australia/Sydney'), '+11:00');
  assert.equal(offsetOf('2026-07-13T00:00:00Z', 'Australia/Sydney'), '+10:00');
  // On April 5, 2026 the clock goes back: 02:30 repeats.
  assert.equal(localTimeStatus('2026-04-05T02:30', 'Australia/Sydney'), 'repeated');
});

test('the change at midnight: the day starts at 01:00', () => {
  // São Paulo, November 4, 2018: the clock went from 00:00 to 01:00. 00:30 did not exist,
  // and the day started at 01:00 local time (03:00 UTC).
  assert.equal(localTimeStatus('2018-11-04T00:30', 'America/Sao_Paulo'), 'nonexistent');
  assert.deepEqual(dayRangeInTimeZone('2018-11-04', 'America/Sao_Paulo'), {
    from: '2018-11-04T03:00:00.000Z',
    to: '2018-11-05T02:00:00.000Z',
  });
});

test('Samoa skipped a whole day: December 30, 2011 does not exist', () => {
  assert.equal(localTimeStatus('2011-12-30T12:00', 'Pacific/Apia'), 'nonexistent');
  const { from, to } = dayRangeInTimeZone('2011-12-30', 'Pacific/Apia');
  assert.equal(from, to, 'a day of zero length: no order can fall there');
});

test('Morocco: the time changes during Ramadan, not in March and October', () => {
  // In 2026 Ramadan falls between February and March: Morocco goes from +01:00 to +00:00 and then back.
  assert.equal(offsetOf('2026-03-01T12:00:00Z', 'Africa/Casablanca'), '+00:00');
  assert.equal(offsetOf('2026-05-01T12:00:00Z', 'Africa/Casablanca'), '+01:00');
});

test('before 1900 time was the local mean time: the offset is rounded to the minute', () => {
  // Rome used +00:49:56; RFC 3339 has no seconds in the offset.
  assert.equal(offsetOf(new Date(Date.UTC(1890, 0, 1)), 'Europe/Rome'), '+00:50');
});

// The results must not depend on the time zone of the machine running the tests: they are repeated in several time zones.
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

test('conversions give the same result in any machine time zone', () => {
  for (const machine of ['Europe/Rome', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Asia/Kolkata', 'UTC']) {
    withTimeZone(machine, () => {
      assert.equal(browserTimeZone(), machine === 'UTC' ? 'UTC' : machine, 'the machine time zone has changed');
      assert.equal(instantFromLocalTime('2026-10-25T02:30', 'Europe/Rome', 'later'), '2026-10-25T01:30:00.000Z', machine);
      assert.equal(sameTimeTomorrow('2026-03-28T08:00:00Z', 'Europe/Rome'), '2026-03-29T07:00:00.000Z', machine);
      assert.equal(dayInTimeZone('2026-12-12T23:30:00Z', 'Europe/Rome'), '2026-12-13', machine);
      assert.deepEqual(dayRangeInTimeZone('2026-03-29', 'Europe/Rome'), {
        from: '2026-03-28T23:00:00.000Z',
        to: '2026-03-29T22:00:00.000Z',
      }, machine);
    });
  }
});
