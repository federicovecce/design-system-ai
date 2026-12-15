// Prove dell'eliminazione degli ordini (passo C11). Si eseguono con: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { richiediOrdini, eliminaOrdini } from '../src/dati/server.ts';

test('eliminare cancella solo gli ordini indicati', async () => {
  const prima = (await richiediOrdini()).map((o) => o.id);
  await eliminaOrdini(['O-1001', 'O-1005']);
  const dopo = (await richiediOrdini()).map((o) => o.id);
  assert.deepEqual(dopo, prima.filter((id) => id !== 'O-1001' && id !== 'O-1005'));
});

test('eliminare un id inesistente non cambia nulla', async () => {
  const prima = (await richiediOrdini()).map((o) => o.id);
  await eliminaOrdini(['O-9999']);
  assert.deepEqual((await richiediOrdini()).map((o) => o.id), prima);
});
