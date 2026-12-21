// Le date nei dati: il formato ISO 8601 per il giorno di calendario, `AAAA-MM-GG`.
// Questo file non usa Intl e non conosce la lingua né il formato dell'utente: lavora solo sul testo
// e sui numeri. Per mostrare una data o leggerla come la scrive l'utente si passa da formati.ts.
//
// Perché il testo ISO: ordinando le stringhe si ottiene l'ordine cronologico, e nessun browser
// lo interpreta in modo diverso. Non dipende dal fuso: `2026-12-13` è lo stesso giorno ovunque.

// Una data ISO riconosciuta dal tipo. Una stringa qualsiasi non è una `DataIso`: per ottenerne una
// si passa da `comeDataIso` o `dataIsoDaDate`, che controllano che la data esista davvero.
export type DataIso = string & { readonly __tipo: 'DataIso' };

// Un istante: un punto nel tempo, con il fuso. In UTC con la `Z` (`2026-12-13T09:30:00Z`) o con lo
// scostamento (`2026-12-13T10:30:00+01:00`): le due scritture indicano lo stesso istante.
export type IstanteIso = string & { readonly __tipo: 'IstanteIso' };

// Una data e ora locali: l'ora di un luogo, senza fuso, per esempio `2026-12-13T09:00`.
// L'apertura di un negozio alle 9 è alle 9 del negozio, chiunque la guardi e da qualunque fuso.
export type DataOraLocale = string & { readonly __tipo: 'DataOraLocale' };

const forma = /^(\d{4})-(\d{2})-(\d{2})$/;

// I millisecondi UTC della mezzanotte di un giorno. Non usa Date.UTC(anno, …) da solo: per gli anni
// da 0 a 99 Date.UTC aggiunge 1900, e l'anno 50 diventerebbe il 1950.
function msUtc(anno: number, mese: number, giorno: number): number {
  const d = new Date(0);
  d.setUTCFullYear(anno, mese - 1, giorno);
  return d.getTime();
}

const due = (n: number) => String(n).padStart(2, '0');

// Il testo ISO di un giorno, dai suoi numeri.
function testoIso(anno: number, mese: number, giorno: number): DataIso {
  return `${String(anno).padStart(4, '0')}-${due(mese)}-${due(giorno)}` as DataIso;
}

// Il numero di giorni di un mese. Il giorno 0 del mese successivo è l'ultimo del mese corrente.
export function giorniNelMese(anno: number, mese: number): number {
  return new Date(msUtc(anno, mese + 1, 0)).getUTCDate();
}

// Vero se anno, mese e giorno formano una data che esiste: 2026-02-29 no, 2028-02-29 sì.
export function esisteData(anno: number, mese: number, giorno: number): boolean {
  return mese >= 1 && mese <= 12 && giorno >= 1 && giorno <= giorniNelMese(anno, mese);
}

// Se il testo è una data ISO valida la restituisce come `DataIso`; altrimenti restituisce null.
// Non accetta `2026-12-13 10:00`, `13/12/2026` o `2026-12-13T00:00:00Z`: quelle non sono date di calendario.
export function parseDataIso(testo: string): DataIso | null {
  const m = forma.exec(testo);
  if (!m) return null;
  const [anno, mese, giorno] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return esisteData(anno, mese, giorno) ? (testo as DataIso) : null;
}

// Come `parseDataIso`, ma lancia un errore: da usare sui dati che arrivano già dichiarati come date.
export function comeDataIso(testo: string): DataIso {
  const dato = parseDataIso(testo);
  if (!dato) throw new RangeError(`Data ISO non valida: ${testo}`);
  return dato;
}

// Dalla data di Date al testo ISO, usando il giorno del calendario locale del computer.
// Non usa toISOString(): quello converte in UTC e, a ovest di Greenwich o nelle ore del mattino
// in Italia, restituisce il giorno prima.
export function dataIsoDaDate(d: Date): DataIso {
  return testoIso(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

// Il giorno di oggi, nel calendario locale. L'orologio è un parametro: nei test e nelle storie si
// passa un orologio fisso, così il risultato non cambia con il giorno in cui si esegue il codice.
// "Oggi" dipende dal fuso: alle 23:30 di Roma è già domani a Tokyo (capitolo 13).
export function oggi(orologio: () => Date = () => new Date()): DataIso {
  return dataIsoDaDate(orologio());
}

// Dal testo ISO a un Date a mezzanotte locale. Il costruttore con i numeri è locale: `new Date('2026-12-13')`
// sarebbe invece mezzanotte UTC, e a ovest di Greenwich il giorno precedente.
export function dateDaDataIso(dato: DataIso): Date {
  const [anno, mese, giorno] = dato.split('-').map(Number);
  const d = new Date(0, 0, 1);
  d.setFullYear(anno, mese - 1, giorno);
  return d;
}

// Aritmetica sui giorni di calendario. Si lavora in UTC, dove non esiste l'ora legale: così
// aggiungere un giorno non può diventare 23 ore o 25 ore.
const MS_GIORNO = 86_400_000;
const comeUtc = (dato: DataIso) => {
  const [anno, mese, giorno] = dato.split('-').map(Number);
  return msUtc(anno, mese, giorno);
};
const daUtc = (ms: number): DataIso => {
  const d = new Date(ms);
  return testoIso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

// Aggiunge (o toglie, con n negativo) giorni di calendario.
export function aggiungiGiorni(dato: DataIso, n: number): DataIso {
  return daUtc(comeUtc(dato) + n * MS_GIORNO);
}

// Aggiunge mesi. Se il giorno non esiste nel mese di arrivo, usa l'ultimo giorno di quel mese:
// 31 gennaio più un mese è 28 febbraio (o 29 negli anni bisestili), non 3 marzo.
export function aggiungiMesi(dato: DataIso, n: number): DataIso {
  const [anno, mese, giorno] = dato.split('-').map(Number);
  const totale = anno * 12 + (mese - 1) + n;
  const annoNuovo = Math.floor(totale / 12);
  const meseNuovo = (totale % 12) + 1;
  const giornoNuovo = Math.min(giorno, giorniNelMese(annoNuovo, meseNuovo));
  return testoIso(annoNuovo, meseNuovo, giornoNuovo);
}

// Giorni tra due date: `a - b`. Positivo se `a` è dopo `b`.
export function differenzaGiorni(a: DataIso, b: DataIso): number {
  return Math.round((comeUtc(a) - comeUtc(b)) / MS_GIORNO);
}

// Il giorno della settimana, con 0 = domenica e 6 = sabato, come in Date.getDay().
// Intl e la preferenza primoGiorno di formati.ts contano invece come ISO 8601, da 1 = lunedì a
// 7 = domenica. Da Intl a qui: n % 7; da qui a Intl: n === 0 ? 7 : n.
export function giornoDellaSettimana(dato: DataIso): number {
  return new Date(comeUtc(dato)).getUTCDay();
}

// Il primo giorno della settimana che contiene la data. Il primo giorno è una scelta dell'utente
// (vedi formati.ts), non della lingua.
export function inizioSettimana(dato: DataIso, primo: 'lunedi' | 'domenica' = 'lunedi'): DataIso {
  const dal = giornoDellaSettimana(dato);
  const indietro = primo === 'lunedi' ? (dal + 6) % 7 : dal;
  return aggiungiGiorni(dato, -indietro);
}

export function inizioMese(dato: DataIso): DataIso {
  return `${dato.slice(0, 8)}01` as DataIso;
}

export function fineMese(dato: DataIso): DataIso {
  const [anno, mese] = dato.split('-').map(Number);
  return testoIso(anno, mese, giorniNelMese(anno, mese));
}

// La settimana ISO 8601: le settimane iniziano di lunedì, e la settimana 1 è quella che contiene il
// primo giovedì dell'anno. Per questo l'anno della settimana non è sempre l'anno della data:
// il 31 dicembre 2029 è nella settimana 1 del 2030, e il 1 gennaio 2027 nella settimana 53 del 2026.
export function settimanaIso(dato: DataIso): { anno: number; settimana: number } {
  const giovedi = aggiungiGiorni(dato, 4 - ((giornoDellaSettimana(dato) + 6) % 7 + 1));
  const anno = Number(giovedi.slice(0, 4));
  const settimana = Math.floor(differenzaGiorni(giovedi, testoIso(anno, 1, 1)) / 7) + 1;
  return { anno, settimana };
}

// Gli anni compiuti alla data `al`. Con questa funzione chi è nato il 29 febbraio compie gli anni
// il 1 marzo negli anni non bisestili. Alcuni ordinamenti usano il 28 febbraio: se il caso conta
// (un'età minima per legge), la regola va decisa con chi conosce le norme del paese.
export function anniCompiuti(nascita: DataIso, al: DataIso): number {
  const [an, mn, gn] = nascita.split('-').map(Number);
  const [aa, ma, ga] = al.split('-').map(Number);
  const prima = ma < mn || (ma === mn && ga < gn);
  return aa - an - (prima ? 1 : 0);
}

// I giorni di fine settimana, come in Date.getDay() (0 = domenica, 6 = sabato). Sabato e domenica
// valgono per le regioni del repository, e sono scritti qui a mano; in Egitto o in Arabia Saudita
// sono venerdì e sabato. Intl li dà con getWeekInfo().weekend di un Locale, la forma
// standard; Node 22 ha solo la vecchia proprietà weekInfo. I numeri di Intl vanno da 1 = lunedì a
// 7 = domenica: si convertono con n % 7.
export type FineSettimana = readonly number[];
const sabatoEDomenica: FineSettimana = [6, 0];

function lavorativo(dato: DataIso, festivita: readonly DataIso[], fineSettimana: FineSettimana): boolean {
  return !fineSettimana.includes(giornoDellaSettimana(dato)) && !festivita.includes(dato);
}

// Giorni lavorativi tra due date, estremi inclusi: da lunedì 7 a domenica 13 sono 5. Se `a` viene
// prima di `da` il risultato è 0. Non conosce le festività: quelle vanno passate come lista, perché
// cambiano per paese, per regione e per azienda.
export function giorniLavorativi(
  da: DataIso,
  a: DataIso,
  festivita: readonly DataIso[] = [],
  fineSettimana: FineSettimana = sabatoEDomenica,
): number {
  const fine = differenzaGiorni(a, da);
  let conteggio = 0;
  for (let i = 0; i <= fine; i++) {
    if (lavorativo(aggiungiGiorni(da, i), festivita, fineSettimana)) conteggio++;
  }
  return conteggio;
}

// La data che cade `n` giorni lavorativi dopo `dato` (prima, con n negativo). Il giorno di partenza
// non conta: "tre giorni lavorativi dopo venerdì 11 dicembre" è mercoledì 16.
export function aggiungiGiorniLavorativi(
  dato: DataIso,
  n: number,
  festivita: readonly DataIso[] = [],
  fineSettimana: FineSettimana = sabatoEDomenica,
): DataIso {
  if (fineSettimana.length >= 7) throw new RangeError('Nessun giorno lavorativo nella settimana');
  const passo = n < 0 ? -1 : 1;
  let giorno = dato;
  for (let mancano = Math.abs(n); mancano > 0; ) {
    giorno = aggiungiGiorni(giorno, passo);
    if (lavorativo(giorno, festivita, fineSettimana)) mancano--;
  }
  return giorno;
}

// Confronto per ordinare: negativo, zero o positivo. Le date ISO si confrontano anche come testo,
// ma questa funzione rende esplicito l'intento e non dipende dalla forma della stringa.
export function confrontaDataIso(a: DataIso, b: DataIso): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

// Vero se `d` sta tra `inizio` e `fine`. Per default gli estremi sono inclusi, come in un filtro
// "dal 1 al 31 dicembre": l'ultimo giorno resta dentro.
export function nelIntervallo(d: DataIso, inizio: DataIso, fine: DataIso, estremiInclusi = true): boolean {
  if (estremiInclusi) return d >= inizio && d <= fine;
  return d > inizio && d < fine;
}

// Un istante ISO in UTC. Il `toISOString()` di Date produce sempre questa forma: va bene per un
// istante, non per un giorno di calendario.
export function istanteIso(d: Date): IstanteIso {
  return d.toISOString() as IstanteIso;
}

// L'ora di una data e ora: ore 00–23, minuti 00–59, secondi 00–59 e i decimali facoltativi.
// I secondi intercalari (`23:59:60`) non sono accettati: JavaScript non li rappresenta.
const formaOra = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?$/;
function oraValida(testo: string): boolean {
  const m = formaOra.exec(testo);
  return !!m && Number(m[1]) <= 23 && Number(m[2]) <= 59 && (m[3] === undefined || Number(m[3]) <= 59);
}

// Vero se il testo è un istante RFC 3339 con la `Z` o con lo scostamento (`+01:00`), e se ogni parte
// esiste. Non basta Date.parse: V8 accetta `2026-02-30T10:00:00Z` e lo sposta al 2 marzo, e accetta
// `T24:00`. Un istante senza fuso non lo accettiamo: è una data e ora locali, con il suo tipo.
// Tre scostamenti da RFC 3339, voluti: i secondi sono facoltativi (`T09:00Z` passa, RFC li
// richiede); il secondo intercalare `:60` non passa (RFC lo ammette, Date non lo rappresenta);
// `-00:00` passa ed è trattato come UTC, senza il significato "fuso del luogo sconosciuto".
const formaIstante = /^(\d{4}-\d{2}-\d{2})[Tt]([^Zz+-]+)([Zz]|[+-](\d{2}):(\d{2}))$/;
export function parseIstanteIso(testo: string): IstanteIso | null {
  const m = formaIstante.exec(testo);
  if (!m || !parseDataIso(m[1]) || !oraValida(m[2])) return null;
  if (m[4] !== undefined && (Number(m[4]) > 23 || Number(m[5]) > 59)) return null;
  return testo as IstanteIso;
}

// Vero se il testo è una data e ora locali, senza fuso: `2026-12-13T09:00` o `2026-12-13T09:00:00`.
export function parseDataOraLocale(testo: string): DataOraLocale | null {
  const [giorno, ora, resto] = testo.split('T');
  if (resto !== undefined || ora === undefined || !parseDataIso(giorno) || !oraValida(ora)) return null;
  return testo as DataOraLocale;
}

// Dalla data e ora locali a un Date, nel fuso del computer che esegue il codice. Un'ora che in quel
// fuso non esiste, nel salto dell'ora legale, si sposta in avanti: le 02:30 diventano le 03:30. Per
// mostrarla com'è scritta si usa dataOraLocale di formati.ts. Per mostrarla "all'ora del negozio" a chi
// sta altrove serve il fuso del negozio (capitolo 13).
export function dateDaDataOraLocale(valore: DataOraLocale): Date {
  const [giorno, ora] = valore.split('T');
  const d = dateDaDataIso(giorno as DataIso);
  const [h, min, s = '0'] = ora.split(':');
  d.setHours(Number(h), Number(min), Math.floor(Number(s)));
  return d;
}

// La data e ora locali come un Date in UTC con le stesse cifre. Non è l'istante dell'evento: serve
// solo a mostrarla in UTC, dove l'ora legale non esiste e ogni ora del calendario c'è.
export function dateUtcDaDataOraLocale(valore: DataOraLocale): Date {
  const [giorno, ora] = valore.split('T');
  const [anno, mese, g] = giorno.split('-').map(Number);
  const [h, min, s = '0'] = ora.split(':');
  const d = new Date(msUtc(anno, mese, g));
  d.setUTCHours(Number(h), Number(min), Math.floor(Number(s)));
  return d;
}
