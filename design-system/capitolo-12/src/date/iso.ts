// Le date nei dati: il formato ISO 8601 per il giorno di calendario, `AAAA-MM-GG`.
// Questo file non usa Intl e non conosce la lingua né il formato dell'utente: lavora solo sul testo
// e sui numeri. Per mostrare una data o leggerla come la scrive l'utente si passa da formati.ts.
//
// Perché il testo ISO: ordinando le stringhe si ottiene l'ordine cronologico, e nessun browser
// lo interpreta in modo diverso. Non dipende dal fuso: `2026-12-13` è lo stesso giorno ovunque.

// Una data ISO riconosciuta dal tipo. Una stringa qualsiasi non è una `DataIso`: per ottenerne una
// si passa da `comeDataIso` o `dataIsoDaDate`, che controllano che la data esista davvero.
export type DataIso = string & { readonly __tipo: 'DataIso' };

// Un istante: un punto nel tempo, scritto in UTC con la `Z`, per esempio `2026-12-13T09:30:00Z`.
export type IstanteIso = string & { readonly __tipo: 'IstanteIso' };

const forma = /^(\d{4})-(\d{2})-(\d{2})$/;

// Il numero di giorni di un mese. Il giorno 0 del mese successivo è l'ultimo del mese corrente.
export function giorniNelMese(anno: number, mese: number): number {
  return new Date(Date.UTC(anno, mese, 0)).getUTCDate();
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
  const anno = String(d.getFullYear()).padStart(4, '0');
  const mese = String(d.getMonth() + 1).padStart(2, '0');
  const giorno = String(d.getDate()).padStart(2, '0');
  return `${anno}-${mese}-${giorno}` as DataIso;
}

// Dal testo ISO a un Date a mezzanotte locale. Il costruttore con i numeri è locale: `new Date('2026-12-13')`
// sarebbe invece mezzanotte UTC, e a ovest di Greenwich il giorno precedente.
export function dateDaDataIso(dato: DataIso): Date {
  const [anno, mese, giorno] = dato.split('-').map(Number);
  return new Date(anno, mese - 1, giorno);
}

// Aritmetica sui giorni di calendario. Si lavora in UTC, dove non esiste l'ora legale: così
// aggiungere un giorno non può diventare 23 ore o 25 ore.
const MS_GIORNO = 86_400_000;
const comeUtc = (dato: DataIso) => {
  const [anno, mese, giorno] = dato.split('-').map(Number);
  return Date.UTC(anno, mese - 1, giorno);
};
const daUtc = (ms: number): DataIso => new Date(ms).toISOString().slice(0, 10) as DataIso;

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
  return `${String(annoNuovo).padStart(4, '0')}-${String(meseNuovo).padStart(2, '0')}-${String(giornoNuovo).padStart(2, '0')}` as DataIso;
}

// Giorni tra due date: `a - b`. Positivo se `a` è dopo `b`.
export function differenzaGiorni(a: DataIso, b: DataIso): number {
  return Math.round((comeUtc(a) - comeUtc(b)) / MS_GIORNO);
}

// Il giorno della settimana, con 0 = domenica e 6 = sabato, come in Date.getDay().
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
  return `${dato.slice(0, 8)}${String(giorniNelMese(anno, mese)).padStart(2, '0')}` as DataIso;
}

// Giorni lavorativi (lunedì–venerdì) tra due date, estremi inclusi. Non conosce le festività:
// quelle vanno passate come lista, perché cambiano per paese e per azienda.
export function giorniLavorativi(da: DataIso, a: DataIso, festivita: readonly DataIso[] = []): number {
  const fine = differenzaGiorni(a, da);
  let conteggio = 0;
  for (let i = 0; i <= fine; i++) {
    const giorno = aggiungiGiorni(da, i);
    const weekend = giornoDellaSettimana(giorno) === 0 || giornoDellaSettimana(giorno) === 6;
    if (!weekend && !festivita.includes(giorno)) conteggio++;
  }
  return conteggio;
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

// Un istante ISO in UTC. Il `toISOString()` di Date produce sempre questa forma.
export function istanteIso(d: Date): IstanteIso {
  return d.toISOString() as IstanteIso;
}

// Vero se il testo è un istante ISO con la `Z` o con lo scostamento (`+01:00`). Un istante senza
// fuso non lo accettiamo: è un'ora locale, e va tenuta con il suo tipo, vedi il capitolo 12.
const formaIstante = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
export function parseIstanteIso(testo: string): IstanteIso | null {
  if (!formaIstante.test(testo)) return null;
  return Number.isNaN(Date.parse(testo)) ? null : (testo as IstanteIso);
}
