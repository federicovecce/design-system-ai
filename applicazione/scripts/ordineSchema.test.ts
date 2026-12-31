// Prove dello schema dell'ordine (passo C10). Si eseguono con: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schemaOrdine } from '../src/dati/ordineSchema.ts';

const valida = {
  cliente: 'Rossi',
  stato: 'da_confermare',
  totale: 120.5,
  scadenza: '2026-12-31',
};

function errori(dati: unknown) {
  const esito = schemaOrdine.safeParse(dati);
  return esito.success ? [] : esito.error.issues.map((i) => ({ campo: i.path.join('.'), chiave: i.message }));
}

test('un ordine completo passa', () => {
  assert.deepEqual(errori(valida), []);
});

test('il cliente vuoto, con soli spazi, non passa', () => {
  assert.deepEqual(errori({ ...valida, cliente: '   ' }), [
    { campo: 'cliente', chiave: 'form.errore.clienteVuoto' },
  ]);
});

test('l\'importo deve essere positivo e numerico', () => {
  assert.deepEqual(errori({ ...valida, totale: 0 }), [{ campo: 'totale', chiave: 'form.errore.totaleNonPositivo' }]);
  assert.deepEqual(errori({ ...valida, totale: Number.NaN }), [{ campo: 'totale', chiave: 'form.errore.totaleNonValido' }]);
});

test('una data che non esiste non passa', () => {
  assert.deepEqual(errori({ ...valida, scadenza: '2026-02-30' }), [
    { campo: 'scadenza', chiave: 'form.errore.scadenzaNonValida' },
  ]);
});

test('un ordine spedito richiede la data di spedizione', () => {
  assert.deepEqual(errori({ ...valida, stato: 'spedito' }), [
    { campo: 'dataSpedizione', chiave: 'form.errore.dataSpedizioneObbligatoria' },
  ]);
  assert.deepEqual(errori({ ...valida, stato: 'spedito', dataSpedizione: '2026-12-20' }), []);
});

test('la data di spedizione non serve per un ordine non spedito', () => {
  assert.deepEqual(errori({ ...valida, stato: 'in_preparazione' }), []);
});
