// Test delle date ISO: si eseguono con `npm run check:date` (node --test). Node legge il file TypeScript.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aggiungiGiorni, aggiungiGiorniLavorativi, aggiungiMesi, anniCompiuti, comeDataIso, dataIsoDaDate,
  dateDaDataIso, dateDaDataOraLocale, dateUtcDaDataOraLocale, differenzaGiorni, fineMese, giorniLavorativi, inizioMese,
  inizioSettimana, nelIntervallo, oggi, parseDataIso, parseDataOraLocale, parseIstanteIso, settimanaIso,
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

test('settimana ISO: l\'anno della settimana non è sempre l\'anno della data', () => {
  assert.deepEqual(settimanaIso('2026-12-14'), { anno: 2026, settimana: 51 });
  assert.deepEqual(settimanaIso('2027-01-01'), { anno: 2026, settimana: 53 }, 'venerdì 1 gennaio');
  assert.deepEqual(settimanaIso('2029-12-31'), { anno: 2030, settimana: 1 }, 'lunedì 31 dicembre');
});

test('anni compiuti, anche per chi è nato il 29 febbraio', () => {
  assert.equal(anniCompiuti('2000-12-14', '2026-12-13'), 25);
  assert.equal(anniCompiuti('2000-12-14', '2026-12-14'), 26);
  assert.equal(anniCompiuti('2028-02-29', '2029-02-28'), 0);
  assert.equal(anniCompiuti('2028-02-29', '2029-03-01'), 1);
});

test('giorni lavorativi dopo una data: il giorno di partenza non conta', () => {
  assert.equal(aggiungiGiorniLavorativi('2026-12-11', 3), '2026-12-16', 'da venerdì a mercoledì');
  assert.equal(aggiungiGiorniLavorativi('2026-12-23', 2, ['2026-12-25']), '2026-12-28', 'Natale e Santo Stefano');
  assert.equal(aggiungiGiorniLavorativi('2026-12-14', -1), '2026-12-11', 'all\'indietro');
  assert.equal(aggiungiGiorniLavorativi('2026-12-10', 1, [], [5, 6]), '2026-12-13', 'fine settimana venerdì e sabato');
  assert.equal(giorniLavorativi('2026-12-13', '2026-12-07'), 0, 'intervallo al contrario');
});

test('gli istanti devono esistere davvero, non solo avere la forma giusta', () => {
  for (const testo of ['2026-02-30T10:00:00Z', '2026-12-13T24:00:00Z', '2026-12-13T09:60:00Z', '2026-12-13T09:30:00+25:00', '2026-12-13']) {
    assert.equal(parseIstanteIso(testo), null, testo);
  }
  assert.equal(parseIstanteIso('2026-12-13T09:30:00.123Z'), '2026-12-13T09:30:00.123Z');
});

test('data e ora locali: senza fuso, e con un\'ora che esiste', () => {
  assert.equal(parseDataOraLocale('2026-12-14T09:00'), '2026-12-14T09:00');
  assert.equal(parseDataOraLocale('2026-12-14T09:00Z'), null, 'con la Z è un istante');
  assert.equal(parseDataOraLocale('2026-12-14T25:00'), null);
  const d = dateDaDataOraLocale('2026-12-14T09:00');
  assert.equal(d.getHours(), 9);
  assert.equal(dataIsoDaDate(d), '2026-12-14');
  // In UTC le cifre restano quelle scritte, anche per un'ora che in Italia non esiste.
  const salto = dateUtcDaDataOraLocale('2026-03-29T02:30');
  assert.deepEqual([salto.getUTCDate(), salto.getUTCHours(), salto.getUTCMinutes()], [29, 2, 30]);
  assert.equal(dateUtcDaDataOraLocale('0050-06-15T09:00').getUTCFullYear(), 50);
});

test('oggi usa l\'orologio che riceve', () => {
  assert.equal(oggi(() => new Date(2026, 11, 13, 23, 59)), '2026-12-13');
});

test('gli anni da 0 a 99 non diventano 1900 e qualcosa', () => {
  assert.equal(aggiungiGiorni('0050-01-01', 1), '0050-01-02');
  assert.equal(parseDataIso('0100-02-29'), null, 'il 100 non è bisestile');
  assert.equal(dataIsoDaDate(dateDaDataIso('0050-06-15')), '0050-06-15');
});

// Esegue una funzione con il fuso del processo cambiato, e poi lo ripristina. In Node assegnare
// process.env.TZ cambia il fuso di Date subito, su ogni sistema operativo.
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

test('JSON.stringify di un Date scrive un istante UTC, non il giorno', () => {
  // Il motivo per cui nei dati va la DataIso e non il Date: a Roma la mezzanotte del 13 è il 12 in UTC.
  conFuso('Europe/Rome', () => {
    assert.equal(JSON.stringify(new Date(2026, 11, 13)), '"2026-12-12T23:00:00.000Z"');
    assert.equal(JSON.stringify(dataIsoDaDate(new Date(2026, 11, 13))), '"2026-12-13"');
  });
});

// Le conversioni vanno provate in più fusi: in Italia molti errori non si vedono.
const fusi = ['Europe/Rome', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Asia/Kolkata', 'America/Sao_Paulo'];
test('andata e ritorno tra DataIso e Date restano sullo stesso giorno in ogni fuso', () => {
  for (const fuso of fusi) {
    conFuso(fuso, () => {
      // Il 4 novembre 2018 a San Paolo l'ora cambiava a mezzanotte: quel giorno cominciava all'una.
      for (const dato of ['2026-01-01', '2026-03-29', '2026-10-25', '2026-12-31', '2028-02-29', '2018-11-04']) {
        assert.equal(dataIsoDaDate(dateDaDataIso(dato)), dato, `${fuso} ${dato}`);
      }
      assert.equal(aggiungiGiorni('2026-03-28', 1), '2026-03-29', fuso);
    });
  }
});
