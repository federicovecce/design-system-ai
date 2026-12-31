// Tests of the boundary with the server (step C7). Run them with: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseIsoDate, dateFromIsoDate, isoDateFromDate } from '@federicovecce/design-system';
import { parseOrder } from '../src/data/boundary.ts';

test('a day parsed and written again does not change, not even at the turn of the year', () => {
  for (const day of ['2026-12-31', '2027-01-01', '2026-03-29']) {
    const parsed = parseIsoDate(day);
    assert.ok(parsed, day);
    // Going through a Date and back must not shift the day.
    assert.equal(isoDateFromDate(dateFromIsoDate(parsed)), day);
  }
});

test('parsing the order keeps the day and the instant of the server', () => {
  const order = parseOrder({ id: 'O-1', customer: 'X', status: 'shipped', total: 1, dueDate: '2026-12-31', createdAt: '2026-12-14T23:15:00Z' });
  assert.equal(order.dueDate, '2026-12-31');
  assert.equal(order.createdAt, '2026-12-14T23:15:00Z');
});

test('an invalid date from the server makes the parsing fail', () => {
  assert.throws(() =>
    parseOrder({ id: 'O-2', customer: 'Y', status: 'shipped', total: 1, dueDate: '12/31/2026', createdAt: '2026-12-14T09:30:00Z' }),
  );
  assert.throws(() =>
    parseOrder({ id: 'O-3', customer: 'Z', status: 'shipped', total: 1, dueDate: '2026-12-31', createdAt: 'Dec 14, 2026' }),
  );
});
