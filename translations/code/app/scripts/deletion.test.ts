// Tests of the deletion of orders (step C11). Run them with: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchOrders, deleteOrders } from '../src/data/server.ts';

test('deleting removes only the given orders', async () => {
  const before = (await fetchOrders()).map((o) => o.id);
  await deleteOrders(['O-1001', 'O-1005']);
  const after = (await fetchOrders()).map((o) => o.id);
  assert.deepEqual(after, before.filter((id) => id !== 'O-1001' && id !== 'O-1005'));
});

test('deleting a nonexistent id changes nothing', async () => {
  const before = (await fetchOrders()).map((o) => o.id);
  await deleteOrders(['O-9999']);
  assert.deepEqual((await fetchOrders()).map((o) => o.id), before);
});
