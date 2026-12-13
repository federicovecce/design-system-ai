import { differenzaGiorni } from '../date/iso.ts';
import { giornoNelFuso } from '../date/fusi.ts';

// Formati dei dati: numeri, importi, percentuali, date, ore e tempo relativo.
// La lingua (messaggi.ts) decide i testi; il formato (questo file) decide come si scrivono i dati.
// Questo è il solo file del design system che chiama Intl per formattare o leggere i dati, insieme
// a `src/date/fusi.ts` per le conversioni di fuso (capitolo 13). `npm run check:formati` segnala ogni altro uso.
//
// Tutto il codice che legge o scrive un numero, una data o un'ora passa da qui. I valori si salvano
// in forma neutra (numeri con il punto, date ISO): il formato serve solo a mostrarli e a leggerli.

// Le regioni supportate. Ogni regione ha un formato completo: separatori, ore, valuta, primo giorno.
// Aggiungerne una significa aggiungere la voce qui sotto e la sua voce nel selettore di Storybook.
export type Regione = 'it-IT' | 'en-GB' | 'en-US' | 'de-DE';

export const regioni: { codice: Regione; nome: string }[] = [
  { codice: 'it-IT', nome: 'Italia (it-IT)' },
  { codice: 'en-GB', nome: 'Regno Unito (en-GB)' },
  { codice: 'en-US', nome: 'Stati Uniti (en-US)' },
  { codice: 'de-DE', nome: 'Germania (de-DE)' },
];

export type Ora = '12' | '24';
export type PrimoGiorno = 'lunedi' | 'domenica';

// Le preferenze dell'utente sui formati. Sono indipendenti dalla lingua dei testi.
// `fuso` è facoltativo: se manca, le ore si mostrano nel fuso del browser (capitolo 13).
export type Preferenze = {
  regione: Regione;
  ora: Ora;
  valuta: string;
  primoGiorno: PrimoGiorno;
  fuso?: string;
};

// I valori predefiniti di una regione: l'utente li cambia solo se li vuole diversi.
export function preferenzeDi(regione: Regione): Preferenze {
  switch (regione) {
    case 'en-US':
      return { regione, ora: '12', valuta: 'USD', primoGiorno: 'domenica' };
    case 'en-GB':
      return { regione, ora: '24', valuta: 'GBP', primoGiorno: 'lunedi' };
    case 'de-DE':
      return { regione, ora: '24', valuta: 'EUR', primoGiorno: 'lunedi' };
    case 'it-IT':
      return { regione, ora: '24', valuta: 'EUR', primoGiorno: 'lunedi' };
  }
}

// I formattatori di un insieme di preferenze. Si creano una volta sola (vedi useFormati) e si
// riusano in ogni riga di tabella: creare un Intl.NumberFormat a ogni cella costa più del necessario.
export function creaFormatori(p: Preferenze) {
  // L'ora: `h23` per le 24 ore, `h12` per le 12. Con `hourCycle` Intl rispetta la scelta
  // anche se la regione ne avrebbe un'altra.
  const cicloOre = p.ora === '24' ? 'h23' : 'h12';

  // Il primo giorno della settimana, come numero di Intl: 1 = lunedì, 7 = domenica.
  const primo = p.primoGiorno === 'domenica' ? 7 : 1;

  const numeri = new Intl.NumberFormat(p.regione);
  const compatti = new Intl.NumberFormat(p.regione, { notation: 'compact', maximumFractionDigits: 1 });
  const percentuali = new Intl.NumberFormat(p.regione, { style: 'percent', maximumFractionDigits: 1 });
  const giorni = new Intl.RelativeTimeFormat(p.regione, { numeric: 'auto' });
  const collatore = new Intl.Collator(p.regione, { numeric: true, sensitivity: 'base' });

  const stili = { corto: 'short', medio: 'medium', esteso: 'long' } as const;

  // Il numero con i decimali indicati. Senza decimali, Intl sceglie quelli della regione.
  function numero(n: number, decimali?: number): string {
    if (decimali === undefined) return numeri.format(n);
    return new Intl.NumberFormat(p.regione, {
      minimumFractionDigits: decimali,
      maximumFractionDigits: decimali,
    }).format(n);
  }

  // L'importo: la valuta è del dato (passata per riga o predefinita), il formato è dell'utente.
  // 1120 con EUR diventa "1.120,00 €" per it-IT e "€1,120.00" per en-GB.
  function importo(n: number, valuta: string = p.valuta): string {
    return new Intl.NumberFormat(p.regione, { style: 'currency', currency: valuta }).format(n);
  }

  // Una frazione diventa una percentuale: 0,125 diventa 12,5 %. Come in Intl, il valore è una frazione.
  function percentuale(frazione: number): string {
    return percentuali.format(frazione);
  }

  // Le notazioni brevi per le cifre grandi: 1,2 mln in italiano, 1.2M in inglese.
  function compatto(n: number): string {
    return compatti.format(n);
  }

  // La data: `corto` è 13/12/26, `medio` è 13 dic 2026, `esteso` è 13 dicembre 2026 (per it-IT).
  // Il fuso (facoltativo) è quello del luogo dell'evento; senza fuso vale quello del browser.
  function data(d: Date, stile: keyof typeof stili = 'medio', fuso: string | undefined = p.fuso): string {
    return new Intl.DateTimeFormat(p.regione, { dateStyle: stili[stile], timeZone: fuso }).format(d);
  }

  // L'ora, senza data. I secondi solo se servono (un log, una scadenza).
  function ora(d: Date, conSecondi = false, fuso: string | undefined = p.fuso): string {
    return new Intl.DateTimeFormat(p.regione, {
      hour: '2-digit',
      minute: '2-digit',
      second: conSecondi ? '2-digit' : undefined,
      hourCycle: cicloOre,
      timeZone: fuso,
    }).format(d);
  }

  // Il nome breve del fuso accanto all'ora: "CET", "EST" o "GMT+1" a seconda della regione.
  // Serve dove l'ora è di un altro luogo e va detto da dove viene.
  function nomeFuso(d: Date, fuso: string | undefined = p.fuso): string {
    return new Intl.DateTimeFormat(p.regione, { timeZoneName: 'short', timeZone: fuso })
      .formatToParts(d)
      .find((x) => x.type === 'timeZoneName')?.value ?? '';
  }

  // Un intervallo di date in forma compatta: "3–5 dic 2026" invece di due date complete.
  function intervallo(da: Date, a: Date): string {
    return new Intl.DateTimeFormat(p.regione, { dateStyle: 'medium' }).formatRange(da, a);
  }

  // Il tempo relativo per le date vicine: "ieri", "domani", "tra 3 giorni". Oltre una settimana
  // la data completa è più chiara, e la funzione la restituisce.
  // "Oggi" e "ieri" sono giorni del fuso scelto: a mezzanotte di Roma non sono quelli di New York.
  function tempoRelativo(d: Date, riferimento: Date = new Date()): string {
    const differenza = differenzaGiorni(giornoNelFuso(d, p.fuso), giornoNelFuso(riferimento, p.fuso));
    if (Math.abs(differenza) > 6) return data(d, 'medio');
    return giorni.format(differenza, 'day');
  }

  // Confronto di testi per ordinare: rispetta la regione e tratta "10" dopo "9". Ignora maiuscole
  // e accenti al primo livello, come fa un vocabolario.
  function confronta(a: unknown, b: unknown): number {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
    return collatore.compare(String(a), String(b));
  }

  return {
    preferenze: p,
    primo,
    numero,
    importo,
    percentuale,
    compatto,
    data,
    ora,
    nomeFuso,
    intervallo,
    tempoRelativo,
    confronta,
    leggiNumero: (testo: string) => leggiNumero(testo, p.regione),
    leggiData: (testo: string) => leggiData(testo, p.regione),
  };
}

export type Formatori = ReturnType<typeof creaFormatori>;

// I separatori di una regione, ricavati da Intl: non si scrivono a mano.
export function separatoriDi(regione: Regione): { gruppo: string; decimale: string } {
  const parti = new Intl.NumberFormat(regione).formatToParts(-1234567.5);
  return {
    gruppo: parti.find((x) => x.type === 'group')?.value ?? '',
    decimale: parti.find((x) => x.type === 'decimal')?.value ?? '.',
  };
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const spazi = /[\s  ]/g;

// Legge un numero digitato dall'utente, secondo i separatori della sua regione.
// "1.234,5" è 1234.5 in it-IT, ma "1,234.5" in en-US; "1.234,5" in en-US non è un numero valido
// e restituisce null. Un gruppo di migliaia deve avere esattamente tre cifre: "1.5" in it-IT non
// è 1,5, e va segnalato. Restituisce null se il testo non è un numero in quella regione.
export function leggiNumero(testo: string, regione: Regione): number | null {
  const { gruppo: gruppoGrezzo, decimale } = separatoriDi(regione);
  // Gli spazi (anche quello sottile o non separabile) sono sempre ammessi come separatori di gruppo.
  const gruppo = gruppoGrezzo.replace(spazi, '');
  const t = testo.trim().replace(spazi, '');
  const parteIntera = gruppo ? `(?:\\d{1,3}(?:${escape(gruppo)}\\d{3})+|\\d+)` : '\\d+';
  const forma = new RegExp(`^-?${parteIntera}(?:${escape(decimale)}\\d+)?$`);
  if (!forma.test(t)) return null;
  const normale = (gruppo ? t.split(gruppo).join('') : t).replace(decimale, '.');
  const n = Number(normale);
  return Number.isFinite(n) ? n : null;
}

// Legge una data digitata come gg/mm/aaaa (o mm/gg/aaaa in en-US), con punto, barra o trattino.
// L'ordine di giorno, mese e anno viene da Intl. Restituisce null se la data non esiste:
// 31/02/2026 è sbagliata, e non diventa 3 marzo.
export function leggiData(testo: string, regione: Regione): Date | null {
  const parti: string[] = new Intl.DateTimeFormat(regione, { day: '2-digit', month: '2-digit', year: 'numeric' })
    .formatToParts(new Date(2026, 11, 25))
    .filter((x) => x.type === 'day' || x.type === 'month' || x.type === 'year')
    .map((x) => x.type);
  const m = /^(\d{1,2})[./\- ](\d{1,2})[./\- ](\d{4})$/.exec(testo.trim());
  if (!m) return null;
  const posto = (tipo: string) => m[parti.indexOf(tipo) + 1];
  const giorno = Number(posto('day'));
  const mese = Number(posto('month'));
  const anno = Number(posto('year'));
  const d = new Date(anno, mese - 1, giorno);
  const valida = d.getFullYear() === anno && d.getMonth() === mese - 1 && d.getDate() === giorno;
  return valida ? d : null;
}

// Per cercare: ignora maiuscole e accenti, così "perche" trova "perché" e "Mueller" trova "Müller".
export function normalizzaPerRicerca(testo: string): string {
  return testo.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}
