// Prove delle preferenze (passo C12). Si eseguono con: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leggiScelta, type Scelta } from '../src/preferenze/salvataggio.ts';

const predefinita: Scelta = { lingua: 'it', regione: 'it-IT', ora: '24', fuso: 'Europe/Rome', tema: 'light' };
const ammesse = {
  lingua: ['it', 'en', 'de'],
  regione: ['it-IT', 'en-GB', 'en-US', 'de-DE'],
  ora: ['12', '24'],
  fuso: ['Europe/Rome', 'Europe/Kyiv', 'America/New_York'],
  tema: ['light', 'dark'],
};

test('senza preferenze salvate si usa la scelta predefinita', () => {
  assert.deepEqual(leggiScelta(null, predefinita, ammesse), predefinita);
});

test('un testo rotto torna alla scelta predefinita', () => {
  assert.deepEqual(leggiScelta('{non è json', predefinita, ammesse), predefinita);
  assert.deepEqual(leggiScelta('"solo testo"', predefinita, ammesse), predefinita);
});

test('un valore non ammesso non blocca gli altri', () => {
  const letta = leggiScelta(JSON.stringify({ lingua: 'xx', ora: '12', tema: 'blu' }), predefinita, ammesse);
  assert.equal(letta.lingua, 'it');
  assert.equal(letta.tema, 'light');
  assert.equal(letta.ora, '12');
});

test('lingua e formato si salvano separatamente', () => {
  const letta = leggiScelta(JSON.stringify({ lingua: 'en' }), predefinita, ammesse);
  assert.equal(letta.lingua, 'en');
  assert.equal(letta.regione, 'it-IT');
});

test('il tema scuro si legge come valore ammesso', () => {
  assert.equal(leggiScelta(JSON.stringify({ tema: 'dark' }), predefinita, ammesse).tema, 'dark');
});
