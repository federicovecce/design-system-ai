// Tests of the list filters (step C9). Run them with: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFilters, writeFilters, applyFilters, pageOf } from '../src/data/filters.ts';
import { parseOrder } from '../src/data/boundary.ts';

const orders = [
  { id: 'O-1001', customer: 'Bennett', status: 'pending', total: 1, dueDate: '2026-12-31', createdAt: '2026-12-14T09:30:00Z' },
  { id: 'O-1002', customer: 'Harper', status: 'shipped', total: 2, dueDate: '2027-01-01', createdAt: '2026-12-14T09:30:00Z' },
  { id: 'O-1003', customer: 'Müller', status: 'processing', total: 3, dueDate: '2027-01-02', createdAt: '2026-12-14T09:30:00Z' },
].map(parseOrder);

test('the address is read and written in a stable form', () => {
  const f = readFilters(new URLSearchParams('q=ben&status=shipped,shipped,invented&page=2'));
  assert.deepEqual(f, { q: 'ben', statuses: ['shipped'], page: 2 });
  assert.equal(writeFilters(f).toString(), 'q=ben&status=shipped&page=2');
  assert.equal(writeFilters(readFilters(new URLSearchParams())).toString(), '');
});

test('an invalid page goes back to the first one', () => {
  assert.equal(readFilters(new URLSearchParams('page=0')).page, 1);
  assert.equal(readFilters(new URLSearchParams('page=abc')).page, 1);
});

test('the search ignores case and accents', () => {
  const found = applyFilters(orders, readFilters(new URLSearchParams('q=MULLER')));
  assert.deepEqual(found.map((o) => o.id), ['O-1003']);
});

test('the search also finds the order number', () => {
  assert.deepEqual(applyFilters(orders, readFilters(new URLSearchParams('q=1002'))).map((o) => o.id), ['O-1002']);
});

test('the status filter keeps only the chosen statuses', () => {
  const f = readFilters(new URLSearchParams('status=pending,shipped'));
  assert.deepEqual(applyFilters(orders, f).map((o) => o.id), ['O-1001', 'O-1002']);
});

test('a page beyond the last one shows the last page', () => {
  const p = pageOf(orders, 9, 2);
  assert.equal(p.page, 2);
  assert.equal(p.totalPages, 2);
  assert.deepEqual(p.items.map((o) => o.id), ['O-1003']);
});
