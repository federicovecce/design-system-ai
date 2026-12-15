// Prove del confine con il server (passo C7). Si eseguono con: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDataIso, dateDaDataIso, dataIsoDaDate } from '@federicovecce/design-system';
import { leggiOrdine } from '../src/dati/confine.ts';

test('un giorno letto e riscritto non cambia, neanche al cambio d\'anno', () => {
  for (const giorno of ['2026-12-31', '2027-01-01', '2026-03-29']) {
    const letto = parseDataIso(giorno);
    assert.ok(letto, giorno);
    // Passare per un Date e tornare non deve spostare il giorno.
    assert.equal(dataIsoDaDate(dateDaDataIso(letto)), giorno);
  }
});

test('la lettura dell\'ordine conserva il giorno e l\'istante del server', () => {
  const ordine = leggiOrdine({ id: 'O-1', cliente: 'X', stato: 'spedito', totale: 1, scadenza: '2026-12-31', creato: '2026-12-14T23:15:00Z' });
  assert.equal(ordine.scadenza, '2026-12-31');
  assert.equal(ordine.creato, '2026-12-14T23:15:00Z');
});

test('una data non valida dal server fa fallire la lettura', () => {
  assert.throws(() =>
    leggiOrdine({ id: 'O-2', cliente: 'Y', stato: 'spedito', totale: 1, scadenza: '31/12/2026', creato: '2026-12-14T09:30:00Z' }),
  );
  assert.throws(() =>
    leggiOrdine({ id: 'O-3', cliente: 'Z', stato: 'spedito', totale: 1, scadenza: '2026-12-31', creato: '14 dic 2026' }),
  );
});
