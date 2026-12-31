// Test dei formati: si eseguono con `npm run check:formati` (node --test). Node legge direttamente
// il file TypeScript, come fa controlla.mjs con i dizionari.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creaFormatori, leggiData, leggiNumero, normalizzaPerRicerca, preferenzeDi } from './formati.ts';
import { creaTraduttore } from './traduttore.ts';

// Intl separa il simbolo della valuta con uno spazio non separabile: lo confrontiamo come spazio normale.
const sp = (testo) => testo.replace(/\s/g, ' ');

const it = creaFormatori(preferenzeDi('it-IT'));
const us = creaFormatori(preferenzeDi('en-US'));
const gb = creaFormatori(preferenzeDi('en-GB'));

test('numeri e importi seguono la regione, non la lingua dei testi', () => {
  assert.equal(it.numero(1234567.891, 2), '1.234.567,89');
  assert.equal(us.numero(1234567.891, 2), '1,234,567.89');
  assert.equal(sp(it.importo(1120)), '1120,00 €', 'in italiano le migliaia compaiono da 10.000');
  assert.equal(sp(it.importo(12500)), '12.500,00 €');
  assert.equal(sp(gb.importo(1120, 'GBP')), '£1,120.00');
  assert.equal(sp(us.importo(38.5)), '$38.50');
  assert.equal(sp(it.importo(1500, 'JPY')), '1500 JPY', 'lo yen non ha decimali');
  assert.equal(sp(it.importo(38.5, 'USD')), '38,50 USD', 'in italiano il dollaro si scrive con il codice');
});

test('percentuali e notazione compatta', () => {
  assert.equal(it.percentuale(0.125), '12,5%');
  assert.equal(us.percentuale(0.125), '12.5%');
  assert.equal(us.compatto(1200000), '1.2M');
});

test('ore: 24 o 12 ore dalle preferenze, indipendenti dalla regione', () => {
  const d = new Date(2026, 11, 13, 17, 5);
  assert.equal(it.ora(d), '17:05');
  assert.equal(us.ora(d), '5:05 PM', 'nelle 12 ore l\'ora non ha lo zero davanti');
  assert.equal(it.ora(new Date(2026, 11, 13, 9, 5)), '09:05', 'nelle 24 ore sì');
  const usore24 = creaFormatori({ ...preferenzeDi('en-US'), ora: '24' });
  assert.equal(usore24.ora(d), '17:05');
});

test('data e ora in un formattatore solo: la regione decide come si uniscono', () => {
  const d = new Date(2026, 11, 13, 10, 30);
  assert.equal(sp(it.dataOra(d)), '13 dic 2026, 10:30');
  assert.equal(sp(us.dataOra(d)), 'Dec 13, 2026, 10:30 AM', 'con la virgola, che data() + ora() non metteva');
  assert.equal(sp(us.dataOra(d, 'esteso')), 'December 13, 2026 at 10:30 AM');
});

test('la data e ora locali restano come sono scritte, anche nel salto dell\'ora legale', () => {
  // Il 29 marzo 2026 in Italia e l'8 marzo negli Stati Uniti le 02:30 non esistono: nel fuso del
  // browser diventerebbero le 03:30.
  assert.equal(sp(it.dataOraLocale('2026-03-29T02:30')), '29 mar 2026, 02:30');
  assert.equal(sp(us.dataOraLocale('2026-03-08T02:30')), 'Mar 8, 2026, 2:30 AM');
});

test('la data per un campo si rilegge con leggiData', () => {
  const d = new Date(2026, 11, 13);
  assert.equal(it.dataPerCampo(d), '13/12/2026');
  assert.equal(us.dataPerCampo(d), '12/13/2026');
  assert.equal(creaFormatori(preferenzeDi('de-DE')).dataPerCampo(d), '13.12.2026');
  for (const [f, regione] of [[it, 'it-IT'], [us, 'en-US']]) {
    assert.equal(leggiData(f.dataPerCampo(d), regione)?.getTime(), d.getTime(), regione);
  }
  assert.equal(leggiData(it.data(d, 'corto'), 'it-IT'), null, 'lo stile corto ha l\'anno a due cifre');
});

test('date nei tre stili, con il mese scritto per esteso o in breve', () => {
  const d = new Date(2026, 11, 13);
  assert.equal(it.data(d, 'corto'), '13/12/26');
  assert.match(it.data(d, 'esteso'), /13 dicembre 2026/);
  assert.equal(us.data(d, 'corto'), '12/13/26');
});

test('tempo relativo per le date vicine, data completa oltre una settimana', () => {
  const oggi = new Date(2026, 11, 13, 17);
  assert.equal(it.tempoRelativo(new Date(2026, 11, 12, 9), oggi), 'ieri');
  assert.equal(us.tempoRelativo(new Date(2026, 11, 14, 9), oggi), 'tomorrow');
  assert.equal(it.tempoRelativo(new Date(2026, 11, 1), oggi), '1 dic 2026');
});

test('leggiNumero: il separatore dipende dalla regione dell\'utente', () => {
  assert.equal(leggiNumero('1.234,5', 'it-IT'), 1234.5);
  assert.equal(leggiNumero('1,234.5', 'en-US'), 1234.5);
  assert.equal(leggiNumero('1,234.5', 'it-IT'), null);
  assert.equal(leggiNumero('1.234,5', 'en-US'), null);
  assert.equal(leggiNumero('-12,5', 'it-IT'), -12.5);
  assert.equal(leggiNumero('1234', 'it-IT'), 1234);
  assert.equal(leggiNumero('1.5', 'it-IT'), null, 'un gruppo di migliaia ha tre cifre');
  assert.equal(leggiNumero(' 1 234 ', 'it-IT'), 1234, 'gli spazi sono ammessi');
  assert.equal(leggiNumero('abc', 'it-IT'), null);
  assert.equal(leggiNumero('1.234,50 €', 'it-IT'), 1234.5, 'il testo scritto da importo() si rilegge');
  assert.equal(leggiNumero('\u221212,5', 'it-IT'), -12.5, 'il meno tipografico vale come meno');
  assert.equal(leggiNumero('1.234', 'en-US'), 1.234, 'lo stesso testo, un altro numero: va mostrato');
});

test('leggiData: l\'ordine di giorno e mese viene dalla regione, e le date impossibili sono rifiutate', () => {
  assert.deepEqual(leggiData('03/04/2026', 'it-IT'), new Date(2026, 3, 3));
  assert.deepEqual(leggiData('03/04/2026', 'en-US'), new Date(2026, 2, 4));
  assert.equal(leggiData('31/02/2026', 'it-IT'), null);
  assert.equal(leggiData('13-12-2026', 'it-IT')?.getDate(), 13);
  assert.equal(leggiData('ieri', 'it-IT'), null);
});

test('normalizzaPerRicerca ignora maiuscole e accenti', () => {
  assert.equal(normalizzaPerRicerca('Perché'), normalizzaPerRicerca('perche'));
  assert.equal(normalizzaPerRicerca('Müller'), 'muller');
  assert.notEqual(normalizzaPerRicerca('Mueller'), normalizzaPerRicerca('Müller'), 'non traslittera');
});

test('confronta ordina numeri e date per valore e il testo come la regione', () => {
  assert.ok(it.confronta('999', '1100') < 0, 'numeric: 999 prima di 1100');
  assert.ok(it.confronta(new Date(2026, 0, 2), new Date(2026, 0, 1)) > 0);
  assert.ok(it.confronta('è', 'f') < 0, 'la è si ordina con la e, non dopo la z');
});

test("l'ordine dei testi non dipende dall'ordine dei dati", () => {
  const atteso = ['perche', 'Perche', 'perché', 'pèrche'];
  for (const partenza of [['pèrche', 'perché', 'Perche', 'perche'], ['Perche', 'perche', 'pèrche', 'perché']]) {
    assert.deepEqual([...partenza].sort(it.confronta), atteso);
  }
});

// Capitolo 13: il fuso è una preferenza come la regione, e un'ora di un altro luogo si mostra con il suo.
test('lo stesso istante nel fuso delle preferenze o in quello indicato', () => {
  const istante = new Date('2026-12-13T08:00:00Z');
  const ny = creaFormatori({ ...preferenzeDi('it-IT'), fuso: 'America/New_York' });
  assert.equal(ny.dataOra(istante, 'corto'), '13/12/26, 03:00');
  assert.equal(ny.dataOra(istante, 'corto', 'Europe/Rome'), '13/12/26, 09:00');
  assert.equal(ny.ora(istante), '03:00');
  // Lo stesso stile in due fusi: due formattatori diversi, non lo stesso riusato.
  assert.equal(it.dataOra(istante, 'corto', 'Asia/Tokyo'), '13/12/26, 17:00');
  assert.equal(it.dataOra(istante, 'corto', 'America/Los_Angeles'), '13/12/26, 00:00');
});

test('il nome del fuso in quattro forme', () => {
  const istante = new Date('2026-12-13T08:00:00Z');
  assert.equal(us.nomeFuso(istante, 'America/Chicago'), 'CST');
  assert.equal(us.nomeFuso(istante, 'America/Chicago', 'generico'), 'CT');
  assert.equal(us.nomeFuso(istante, 'America/Chicago', 'lungo'), 'Central Standard Time');
  assert.equal(us.nomeFuso(istante, 'America/Chicago', 'scostamento'), 'GMT-6');
  // In italiano Intl non ha una sigla per Chicago: la forma breve è lo scostamento.
  assert.equal(it.nomeFuso(istante, 'America/Chicago'), 'GMT-6');
  assert.equal(it.nomeFuso(istante, 'Europe/Rome'), 'CET');
  assert.equal(it.nomeFuso(istante, 'America/Chicago', 'lungo'), 'Ora standard centrale USA');
});

test('un giorno di calendario non si mostra nel fuso delle preferenze', () => {
  // dateDaDataIso costruisce la mezzanotte nel fuso del computer: mostrata in un fuso a ovest diventa
  // il giorno prima. Per questo il componente Data passa fusoDelBrowser() per i giorni.
  const originale = process.env.TZ;
  process.env.TZ = 'Europe/Rome';
  try {
    const mezzanotte = new Date(2026, 11, 13);
    const ny = creaFormatori({ ...preferenzeDi('it-IT'), fuso: 'America/New_York' });
    assert.equal(ny.data(mezzanotte, 'medio'), '12 dic 2026', 'la trappola');
    assert.equal(ny.data(mezzanotte, 'medio', 'Europe/Rome'), '13 dic 2026', 'il giorno giusto');
  } finally {
    if (originale === undefined) delete process.env.TZ;
    else process.env.TZ = originale;
  }
});

// Capitolo 10 e 11: la lingua decide la forma del plurale, il formato decide come si scrive il numero.
test('il numero dentro un plurale segue il formato, non la lingua dei testi', () => {
  // In italiano il separatore delle migliaia compare da 10.000: per questo il numero è 12345.
  assert.equal(creaTraduttore('en', 'it-IT').plurale('elenco.risultati', 12345), '12.345 orders found.');
  assert.equal(creaTraduttore('en').plurale('elenco.risultati', 12345), '12,345 orders found.', 'senza formato segue la lingua');
  assert.equal(creaTraduttore('it', 'en-US').plurale('elenco.risultati', 1), '1 ordine trovato.', 'la forma resta quella della lingua');
});
