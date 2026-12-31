// Tests of the order schema (step C10). Run them with: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orderSchema } from '../src/data/orderSchema.ts';

const valid = {
  customer: 'Bennett',
  status: 'pending',
  total: 120.5,
  dueDate: '2026-12-31',
};

function errors(data: unknown) {
  const result = orderSchema.safeParse(data);
  return result.success ? [] : result.error.issues.map((i) => ({ field: i.path.join('.'), key: i.message }));
}

test('a complete order passes', () => {
  assert.deepEqual(errors(valid), []);
});

test('an empty customer, with only spaces, does not pass', () => {
  assert.deepEqual(errors({ ...valid, customer: '   ' }), [
    { field: 'customer', key: 'form.error.customerEmpty' },
  ]);
});

test('the amount must be positive and numeric', () => {
  assert.deepEqual(errors({ ...valid, total: 0 }), [{ field: 'total', key: 'form.error.totalNotPositive' }]);
  assert.deepEqual(errors({ ...valid, total: Number.NaN }), [{ field: 'total', key: 'form.error.totalInvalid' }]);
});

test('a date that does not exist does not pass', () => {
  assert.deepEqual(errors({ ...valid, dueDate: '2026-02-30' }), [
    { field: 'dueDate', key: 'form.error.dueDateInvalid' },
  ]);
});

test('a shipped order requires the shipping date', () => {
  assert.deepEqual(errors({ ...valid, status: 'shipped' }), [
    { field: 'shippingDate', key: 'form.error.shippingDateRequired' },
  ]);
  assert.deepEqual(errors({ ...valid, status: 'shipped', shippingDate: '2026-12-20' }), []);
});

test('the shipping date is not needed for an order that is not shipped', () => {
  assert.deepEqual(errors({ ...valid, status: 'processing' }), []);
});
