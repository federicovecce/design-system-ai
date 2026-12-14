// Test dei fusi orari: si eseguono con `npm run check:fusi` (node --test). Node legge il file TypeScript.
// Le date usate sono quelle dell'ora legale 2026 in Europa: 29 marzo (salto) e 25 ottobre (ripetizione).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dataEOraNelFuso, esitoOra, fusiDisponibili, fusoCanonico, fusoDelBrowser, fusoValido, giornoNelFuso,
  intervalloGiornoNelFuso, istanteDaOra, istanteDaOraSpostata, prossimeOccorrenze, scostamentoDi, stessaOraDomani,
} from './fusi.ts';

test('lo stesso istante, tre orologi: Milano, Londra, New York', () => {
  const istante = '2026-12-13T08:00:00Z';
  assert.deepEqual(dataEOraNelFuso(istante, 'Europe/Rome'), { data: '2026-12-13', ora: '09:00' });
  assert.deepEqual(dataEOraNelFuso(istante, 'Europe/London'), { data: '2026-12-13', ora: '08:00' });
  assert.deepEqual(dataEOraNelFuso(istante, 'America/New_York'), { data: '2026-12-13', ora: '03:00' });
});

test('lo scostamento dipende dall\'istante, non solo dal fuso', () => {
  assert.equal(scostamentoDi('2026-12-13T08:00:00Z', 'Europe/Rome'), '+01:00');
  assert.equal(scostamentoDi('2026-07-13T08:00:00Z', 'Europe/Rome'), '+02:00');
  assert.equal(scostamentoDi('2026-12-13T08:00:00Z', 'America/New_York'), '-05:00');
});

test('i nomi di fuso: quelli IANA sì, quelli inventati no', () => {
  assert.equal(fusoValido('Europe/Rome'), true);
  assert.equal(fusoValido('UTC'), true);
  assert.equal(fusoValido('Europa/Roma'), false);
});

test('scostamenti, sigle e fusi fissi non sono fusi di un luogo, anche se Intl li accetta', () => {
  for (const testo of ['+01:00', 'CET', 'EST', 'GMT', 'Etc/GMT+1', 'Etc/GMT-1', '']) {
    assert.equal(fusoCanonico(testo), null, testo);
    assert.equal(fusoValido(testo), false, testo);
  }
});

test('il nome si salva in una forma sola: maiuscole corrette e nome attuale', () => {
  assert.equal(fusoCanonico('europe/rome'), 'Europe/Rome');
  assert.equal(fusoValido('europe/rome'), false, 'valido solo nella forma canonica');
  // Il runtime risponde con i nomi vecchi del CLDR; nei dati va quello attuale dell'archivio IANA.
  assert.equal(fusoCanonico('Europe/Kiev'), 'Europe/Kyiv');
  assert.equal(fusoCanonico('Europe/Kyiv'), 'Europe/Kyiv');
  assert.equal(fusoCanonico('Asia/Calcutta'), 'Asia/Kolkata');
  assert.equal(fusoCanonico('US/Eastern'), 'America/New_York');
  assert.equal(fusoCanonico('Etc/UTC'), 'UTC');
  assert.equal(fusoValido('Europe/Kyiv'), true);
});

test("l'elenco per il selettore ha i nomi attuali e UTC", () => {
  const elenco = fusiDisponibili();
  assert.ok(elenco.includes('UTC'));
  assert.ok(elenco.includes('Europe/Kyiv') && !elenco.includes('Europe/Kiev'));
  assert.ok(elenco.includes('Asia/Kolkata') && !elenco.includes('Asia/Calcutta'));
  assert.deepEqual(elenco, [...elenco].sort());
  assert.equal(new Set(elenco).size, elenco.length);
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
  assert.equal(dataEOraNelFuso(dopo, 'Europe/Rome').ora, '09:00');
});

test('ricorrenza: un\'ora che non esiste il giorno del salto slitta in avanti', () => {
  const [domenica] = prossimeOccorrenze({ giornoSettimana: 0, ora: '02:30', fuso: 'Europe/Rome' }, '2026-03-29', 1);
  assert.equal(domenica, '2026-03-29T01:30:00.000Z');
});

test('una regola non valida viene rifiutata prima del calcolo, con un messaggio sulla regola', () => {
  const regola = { giornoSettimana: 1, ora: '09:00', fuso: 'Europe/Rome' };
  assert.throws(() => prossimeOccorrenze({ ...regola, giornoSettimana: 7 }, '2026-03-23', 1), /Giorno della settimana/);
  assert.throws(() => prossimeOccorrenze({ ...regola, ora: '9:00' }, '2026-03-23', 1), /Ora della regola/);
  assert.throws(() => prossimeOccorrenze({ ...regola, ora: '24:00' }, '2026-03-23', 1), /Ora della regola/);
  assert.throws(() => prossimeOccorrenze({ ...regola, fuso: 'Europa/Roma' }, '2026-03-23', 1), /Fuso della regola/);
  assert.throws(() => prossimeOccorrenze({ ...regola, fuso: '+01:00' }, '2026-03-23', 1), /Fuso della regola/);
  assert.throws(() => prossimeOccorrenze(regola, '2026-03-23', -1), /Numero di occorrenze/);
  assert.deepEqual(prossimeOccorrenze(regola, '2026-03-23', 0), []);
});

test('un\'ora non valida viene rifiutata, non corretta', () => {
  assert.throws(() => esitoOra('2026-02-29T10:00', 'Europe/Rome'), RangeError);
  assert.throws(() => esitoOra('2026-12-13T25:00', 'Europe/Rome'), RangeError);
});

test('"domani alla stessa ora" conserva secondi e millesimi', () => {
  assert.equal(stessaOraDomani('2026-12-13T08:00:45.250Z', 'Europe/Rome'), '2026-12-14T08:00:45.250Z');
  assert.equal(stessaOraDomani('2026-03-28T08:00:45Z', 'Europe/Rome'), '2026-03-29T07:00:45.000Z');
});

// Fusi che non seguono lo schema "ora intera, cambio a marzo e a ottobre". Sono quelli dove un calcolo
// scritto pensando all'Italia si rompe.
test('scostamenti di mezz\'ora e di tre quarti d\'ora', () => {
  assert.equal(scostamentoDi('2026-12-13T08:00:00Z', 'Asia/Kolkata'), '+05:30');
  assert.equal(scostamentoDi('2026-12-13T08:00:00Z', 'Asia/Kathmandu'), '+05:45');
  assert.deepEqual(dataEOraNelFuso('2026-12-13T08:00:00Z', 'Asia/Kathmandu'), { data: '2026-12-13', ora: '13:45' });
});

test("Lord Howe: l'ora legale sposta l'orologio di mezz'ora", () => {
  assert.equal(scostamentoDi('2026-07-13T00:00:00Z', 'Australia/Lord_Howe'), '+10:30');
  assert.equal(scostamentoDi('2026-12-13T00:00:00Z', 'Australia/Lord_Howe'), '+11:00');
  // Il 4 ottobre 2026 l'orologio salta dalle 02:00 alle 02:30: le 02:15 non esistono.
  assert.equal(esitoOra('2026-10-04T02:15', 'Australia/Lord_Howe'), 'inesistente');
  assert.equal(esitoOra('2026-10-04T02:45', 'Australia/Lord_Howe'), 'normale');
});

test("emisfero sud: a Sydney l'ora legale è d'inverno per noi", () => {
  assert.equal(scostamentoDi('2026-12-13T00:00:00Z', 'Australia/Sydney'), '+11:00');
  assert.equal(scostamentoDi('2026-07-13T00:00:00Z', 'Australia/Sydney'), '+10:00');
  // Il 5 aprile 2026 l'orologio torna indietro: le 02:30 si ripetono.
  assert.equal(esitoOra('2026-04-05T02:30', 'Australia/Sydney'), 'ripetuta');
});

test('il cambio a mezzanotte: il giorno comincia all\'01:00', () => {
  // San Paolo, 4 novembre 2018: l'orologio passava dalle 00:00 all'01:00. Le 00:30 non esistevano,
  // e il giorno cominciava alle 01:00 locali (03:00 UTC).
  assert.equal(esitoOra('2018-11-04T00:30', 'America/Sao_Paulo'), 'inesistente');
  assert.deepEqual(intervalloGiornoNelFuso('2018-11-04', 'America/Sao_Paulo'), {
    da: '2018-11-04T03:00:00.000Z',
    a: '2018-11-05T02:00:00.000Z',
  });
});

test('Samoa ha saltato un giorno intero: il 30 dicembre 2011 non esiste', () => {
  assert.equal(esitoOra('2011-12-30T12:00', 'Pacific/Apia'), 'inesistente');
  const { da, a } = intervalloGiornoNelFuso('2011-12-30', 'Pacific/Apia');
  assert.equal(da, a, 'un giorno di durata zero: nessun ordine può cadere lì');
});

test("Marocco: l'ora cambia durante il Ramadan, non a marzo e a ottobre", () => {
  // Nel 2026 il Ramadan cade tra febbraio e marzo: il Marocco passa da +01:00 a +00:00 e poi torna.
  assert.equal(scostamentoDi('2026-03-01T12:00:00Z', 'Africa/Casablanca'), '+00:00');
  assert.equal(scostamentoDi('2026-05-01T12:00:00Z', 'Africa/Casablanca'), '+01:00');
});

test("prima del 1900 l'ora era quella media del luogo: lo scostamento è arrotondato al minuto", () => {
  // Roma usava +00:49:56; RFC 3339 non ha i secondi nello scostamento.
  assert.equal(scostamentoDi(new Date(Date.UTC(1890, 0, 1)), 'Europe/Rome'), '+00:50');
});

// I risultati non devono dipendere dal fuso della macchina che esegue i test: si ripetono in più fusi.
function conFuso(fuso, prova) {
  const originale = process.env.TZ;
  process.env.TZ = fuso;
  try {
    prova();
  } finally {
    if (originale === undefined) delete process.env.TZ;
    else process.env.TZ = originale;
  }
}

test('le conversioni danno lo stesso risultato in qualunque fuso della macchina', () => {
  for (const macchina of ['Europe/Rome', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Asia/Kolkata', 'UTC']) {
    conFuso(macchina, () => {
      assert.equal(fusoDelBrowser(), macchina === 'UTC' ? 'UTC' : macchina, 'il fuso della macchina è cambiato');
      assert.equal(istanteDaOra('2026-10-25T02:30', 'Europe/Rome', 'dopo'), '2026-10-25T01:30:00.000Z', macchina);
      assert.equal(stessaOraDomani('2026-03-28T08:00:00Z', 'Europe/Rome'), '2026-03-29T07:00:00.000Z', macchina);
      assert.equal(giornoNelFuso('2026-12-12T23:30:00Z', 'Europe/Rome'), '2026-12-13', macchina);
      assert.deepEqual(intervalloGiornoNelFuso('2026-03-29', 'Europe/Rome'), {
        da: '2026-03-28T23:00:00.000Z',
        a: '2026-03-29T22:00:00.000Z',
      }, macchina);
    });
  }
});
