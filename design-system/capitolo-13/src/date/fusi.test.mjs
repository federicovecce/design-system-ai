// Test dei fusi orari: si eseguono con `npm run check:fusi` (node --test). Node legge il file TypeScript.
// Le date usate sono quelle dell'ora legale 2026 in Europa: 29 marzo (salto) e 25 ottobre (ripetizione).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dataENellFuso, esitoOra, fusoValido, giornoNelFuso, intervalloGiornoNelFuso, istanteDaOra,
  istanteDaOraSpostata, prossimeOccorrenze, scostamentoDi, stessaOraDomani,
} from './fusi.ts';

test('lo stesso istante, tre orologi: Milano, Londra, New York', () => {
  const istante = '2026-12-13T08:00:00Z';
  assert.deepEqual(dataENellFuso(istante, 'Europe/Rome'), { data: '2026-12-13', ora: '09:00' });
  assert.deepEqual(dataENellFuso(istante, 'Europe/London'), { data: '2026-12-13', ora: '08:00' });
  assert.deepEqual(dataENellFuso(istante, 'America/New_York'), { data: '2026-12-13', ora: '03:00' });
});

test('lo scostamento dipende dall\'istante, non solo dal fuso', () => {
  assert.equal(scostamentoDi('2026-12-13T08:00:00Z', 'Europe/Rome'), '+01:00');
  assert.equal(scostamentoDi('2026-07-13T08:00:00Z', 'Europe/Rome'), '+02:00');
  assert.equal(scostamentoDi('2026-12-13T08:00:00Z', 'America/New_York'), '-05:00');
});

test('i nomi di fuso: quelli IANA sì, quelli inventati no', () => {
  assert.equal(fusoValido('Europe/Rome'), true);
  assert.equal(fusoValido('Europa/Roma'), false);
});

test('il giorno di un istante dipende dal fuso', () => {
  // 23:30 UTC del 12 dicembre è già il 13 a Milano, ancora il 12 a New York.
  assert.equal(giornoNelFuso('2026-12-12T23:30:00Z', 'Europe/Rome'), '2026-12-13');
  assert.equal(giornoNelFuso('2026-12-12T23:30:00Z', 'America/New_York'), '2026-12-12');
});

test('ora legale: 02:30 del 29 marzo a Roma non esiste', () => {
  assert.equal(esitoOra('2026-03-29T02:30', 'Europe/Rome'), 'inesistente');
  assert.equal(istanteDaOra('2026-03-29T02:30', 'Europe/Rome'), null);
  // Il calendario la sposta avanti: 02:30 diventa 03:30 CEST, cioè 01:30 UTC.
  assert.equal(istanteDaOraSpostata('2026-03-29T02:30', 'Europe/Rome'), '2026-03-29T01:30:00.000Z');
});

test('ora legale: 02:30 del 25 ottobre a Roma si ripete', () => {
  assert.equal(esitoOra('2026-10-25T02:30', 'Europe/Rome'), 'ripetuta');
  assert.equal(istanteDaOra('2026-10-25T02:30', 'Europe/Rome', 'prima'), '2026-10-25T00:30:00.000Z');
  assert.equal(istanteDaOra('2026-10-25T02:30', 'Europe/Rome', 'dopo'), '2026-10-25T01:30:00.000Z');
});

test('un\'ora normale ha un solo istante', () => {
  assert.equal(esitoOra('2026-12-13T09:00', 'Europe/Rome'), 'normale');
  assert.equal(istanteDaOra('2026-12-13T09:00', 'Europe/Rome'), '2026-12-13T08:00:00.000Z');
});

test('i giorni del cambio d\'ora durano 23 e 25 ore', () => {
  const inizio = (d) => intervalloGiornoNelFuso(d, 'Europe/Rome');
  const ore = (d) => (Date.parse(inizio(d).a) - Date.parse(inizio(d).da)) / 3_600_000;
  assert.equal(ore('2026-03-29'), 23);
  assert.equal(ore('2026-10-25'), 25);
  assert.equal(ore('2026-12-13'), 24);
});

test('"domani alla stessa ora" non è sempre "tra 24 ore"', () => {
  // Sabato 28 marzo alle 09:00 a Roma (08:00 UTC). Domani alla stessa ora sono le 09:00 CEST (07:00 UTC).
  const adesso = '2026-03-28T08:00:00Z';
  assert.equal(stessaOraDomani(adesso, 'Europe/Rome'), '2026-03-29T07:00:00.000Z');
  // Ventiquattro ore dopo sarebbero le 10:00 CEST: l'orologio del luogo non è lo stesso.
  assert.equal(Date.parse(stessaOraDomani(adesso, 'Europe/Rome')) - Date.parse(adesso), 23 * 3_600_000);
});

test('ricorrenza: ogni lunedì alle 09:00 a Roma resta alle 09:00 locali', () => {
  const regola = { giornoSettimana: 1, ora: '09:00', fuso: 'Europe/Rome' };
  const [prima, dopo] = prossimeOccorrenze(regola, '2026-03-23', 2);
  assert.equal(prima, '2026-03-23T08:00:00.000Z', 'lunedì 23 marzo: ancora ora solare');
  assert.equal(dopo, '2026-03-30T07:00:00.000Z', 'lunedì 30 marzo: ora legale, in UTC cambia');
  assert.equal(dataENellFuso(dopo, 'Europe/Rome').ora, '09:00');
});

test('ricorrenza: un\'ora che non esiste il giorno del salto slitta in avanti', () => {
  const [domenica] = prossimeOccorrenze({ giornoSettimana: 0, ora: '02:30', fuso: 'Europe/Rome' }, '2026-03-29', 1);
  assert.equal(domenica, '2026-03-29T01:30:00.000Z');
});

test('un giorno della settimana non valido non entra nel ciclo', () => {
  assert.throws(() => prossimeOccorrenze({ giornoSettimana: 7, ora: '09:00', fuso: 'Europe/Rome' }, '2026-03-23', 1), RangeError);
});

test('un\'ora non valida viene rifiutata, non corretta', () => {
  assert.throws(() => esitoOra('2026-02-29T10:00', 'Europe/Rome'), RangeError);
  assert.throws(() => esitoOra('2026-12-13T25:00', 'Europe/Rome'), RangeError);
});
