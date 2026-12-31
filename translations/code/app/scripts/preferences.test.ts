// Tests of the preferences (step C12). Run them with: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readChoice, type Choice } from '../src/preferences/storage.ts';

const defaults: Choice = { language: 'en', region: 'en-US', hourCycle: '12', timeZone: 'America/New_York', theme: 'light' };
const allowed = {
  language: ['en', 'it', 'de', 'es', 'fr'],
  region: ['en-US', 'en-GB', 'it-IT', 'de-DE', 'es-ES', 'fr-FR'],
  hourCycle: ['12', '24'],
  timeZone: ['Europe/Rome', 'Europe/Kyiv', 'America/New_York'],
  theme: ['light', 'dark'],
};

test('without saved preferences the default choice is used', () => {
  assert.deepEqual(readChoice(null, defaults, allowed), defaults);
});

test('a broken text goes back to the default choice', () => {
  assert.deepEqual(readChoice('{not json', defaults, allowed), defaults);
  assert.deepEqual(readChoice('"just text"', defaults, allowed), defaults);
});

test('a value that is not allowed does not block the others', () => {
  const read = readChoice(JSON.stringify({ language: 'xx', hourCycle: '24', theme: 'blue' }), defaults, allowed);
  assert.equal(read.language, 'en');
  assert.equal(read.theme, 'light');
  assert.equal(read.hourCycle, '24');
});

test('language and format are saved separately', () => {
  const read = readChoice(JSON.stringify({ language: 'it' }), defaults, allowed);
  assert.equal(read.language, 'it');
  assert.equal(read.region, 'en-US');
});

test('the dark theme is read as an allowed value', () => {
  assert.equal(readChoice(JSON.stringify({ theme: 'dark' }), defaults, allowed).theme, 'dark');
});
