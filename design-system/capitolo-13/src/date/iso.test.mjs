// Test delle date ISO: si eseguono con `npm run check:date` (node --test). Node legge il file TypeScript.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aggiungiGiorni, aggiungiMesi, comeDataIso, dataIsoDaDate, dateDaDataIso, differenzaGiorni,
  esisteData, fineMese, giorniLavorativi, inizioMese, inizioSettimana, nelIntervallo,
  parseDataIso, parseIstanteIso,
} from './iso.ts';

test('una data ISO deve esistere davvero', () => {
  assert.equal(parseDataIso('2026-12-13'), '2026-12-13');
  assert.equal(parseDataIso('2026-02-29'), null, '2026 non è bisestile');
  assert.equal(parseDataIso('2028-02-29'), '2028-02-29', '2028 sì');
  assert.equal(parseDataIso('2026-13-01'), null);
  assert.equal(parseDataIso('2026-04-31'), null);
});

test('le forme che non sono date di calendario vengono rifiutate', () => {
  for (const testo of ['13/12/2026', '12-13-2026', '2026-12-13 10:00', '2026-12-13T00:00:00Z', '2026-1-3']) {
    assert.equal(parseDataIso(testo), null, testo);
  }
  assert.throws(() => comeDataIso('13/12/2026'), RangeError);
});

test('la conversione da Date usa il giorno locale, non UTC', () => {
  // Un orario del mattino a Roma è il giorno stesso; in UTC sarebbe il giorno prima.
  assert.equal(dataIsoDaDate(new Date(2026, 11, 13, 0, 30)), '2026-12-13');
  assert.equal(dataIsoDaDate(new Date(2026, 11, 13, 23, 59)), '2026-12-13');
});

test('il ritorno da ISO a Date resta sullo stesso giorno', () => {
  const d = dateDaDataIso('2026-12-13');
  assert.equal(d.getDate(), 13);
  assert.equal(d.getMonth(), 11);
  assert.equal(dataIsoDaDate(d), '2026-12-13');
});

test('aggiungere giorni attraversa mesi e anni senza spostare il giorno', () => {
  assert.equal(aggiungiGiorni('2026-12-31', 1), '2027-01-01');
  assert.equal(aggiungiGiorni('2026-03-01', -1), '2026-02-28');
  assert.equal(aggiungiGiorni('2028-02-28', 1), '2028-02-29');
});

test('aggiungere mesi tronca al giorno che esiste', () => {
  assert.equal(aggiungiMesi('2026-01-31', 1), '2026-02-28');
  assert.equal(aggiungiMesi('2028-01-31', 1), '2028-02-29');
  assert.equal(aggiungiMesi('2026-11-15', 3), '2027-02-15');
  assert.equal(aggiungiMesi('2026-01-15', -1), '2025-12-15');
});

test('differenza in giorni, con segno', () => {
  assert.equal(differenzaGiorni('2026-12-13', '2026-12-01'), 12);
  assert.equal(differenzaGiorni('2026-03-29', '2026-03-28'), 1, 'il cambio dell\'ora non sposta il conto');
  assert.equal(differenzaGiorni('2026-12-01', '2026-12-13'), -12);
});

test('inizio e fine di settimana e di mese', () => {
  assert.equal(inizioSettimana('2026-12-13'), '2026-12-07', 'domenica 13 con settimana da lunedì');
  assert.equal(inizioSettimana('2026-12-13', 'domenica'), '2026-12-13');
  assert.equal(inizioMese('2026-12-13'), '2026-12-01');
  assert.equal(fineMese('2026-02-10'), '2026-02-28');
});

test('giorni lavorativi: fine settimana esclusi, festività passate come lista', () => {
  assert.equal(giorniLavorativi('2026-12-07', '2026-12-13'), 5, 'da lunedì a domenica');
  assert.equal(giorniLavorativi('2026-12-24', '2026-12-26', ['2026-12-25']), 1);
});

test('intervalli con estremi inclusi o esclusi', () => {
  assert.equal(nelIntervallo('2026-12-31', '2026-12-01', '2026-12-31'), true);
  assert.equal(nelIntervallo('2026-12-31', '2026-12-01', '2026-12-31', false), false);
});

test('gli istanti devono avere il fuso', () => {
  assert.equal(parseIstanteIso('2026-12-13T09:30:00Z'), '2026-12-13T09:30:00Z');
  assert.equal(parseIstanteIso('2026-12-13T09:30:00+01:00'), '2026-12-13T09:30:00+01:00');
  assert.equal(parseIstanteIso('2026-12-13T09:30'), null, 'senza fuso è un\'ora locale');
});
