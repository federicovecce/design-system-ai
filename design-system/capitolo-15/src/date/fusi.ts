// Fusi orari: un istante si salva in UTC (capitolo 12: `IstanteIso`) e si mostra nel fuso di chi guarda
// o in quello del luogo dell'evento. Un fuso è un nome IANA, come `Europe/Rome`: non è uno scostamento.
//
// Questo file e formati.ts sono i soli che chiamano Intl per l'ora (`npm run check:formati`).
// Il testo per la persona passa da formati.ts; qui ci sono le conversioni e le regole sul tempo.
//
// Regola del file: nessuno scostamento scritto a mano, né in ore né in millisecondi. Lo scostamento si
// ricava dal fuso per l'istante richiesto, perché cambia con l'ora legale. La sola costante è la
// lunghezza di un giorno di UTC, che serve a cercare gli scostamenti attorno a un'ora locale.

import { aggiungiGiorni, esisteData, giornoDellaSettimana, istanteIso, type DataIso, type IstanteIso } from './iso.ts';

export type Fuso = string;

const GIORNO_UTC_MS = 86_400_000;

// I nomi che l'archivio IANA ha cambiato e che i motori JavaScript restituiscono ancora nella forma
// vecchia. I motori seguono gli identificatori del CLDR, che non cambiano mai: chiedendo `Europe/Kyiv`,
// Node 22.23 e Chromium 158 rispondono `Europe/Kiev` (verificato a dicembre 2026). Nei dati e nei
// selettori si usa il nome attuale. La tabella copre i nomi più visibili; un nome che manca resta
// come lo scrive il runtime, ed è comunque valido. Se un motore restituisce già il nome attuale, la
// tabella non fa nulla: non va tolta.
const nomiAttuali: Record<string, Fuso> = {
  'Europe/Kiev': 'Europe/Kyiv',
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'America/Godthab': 'America/Nuuk',
  'Africa/Asmera': 'Africa/Asmara',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Pacific/Enderbury': 'Pacific/Kanton',
  'Pacific/Ponape': 'Pacific/Pohnpei',
  'Pacific/Truk': 'Pacific/Chuuk',
  'America/Indianapolis': 'America/Indiana/Indianapolis',
  'America/Louisville': 'America/Kentucky/Louisville',
};

const nomeAttuale = (fuso: Fuso): Fuso => nomiAttuali[fuso] ?? fuso;

// Il fuso del computer o del browser, con il nome attuale. È il valore predefinito quando nessuno lo indica.
export function fusoDelBrowser(): Fuso {
  return nomeAttuale(Intl.DateTimeFormat().resolvedOptions().timeZone);
}

// Il nome con cui un fuso si salva, oppure null se il testo non è il fuso di un luogo.
// Rifiuta quello che Intl accetterebbe ma il design system no: gli scostamenti (+01:00), le sigle
// (`CET`, `EST`) e i fusi fissi `Etc/GMT+1`, che hanno il segno al contrario. Ammette `UTC`.
// Corregge maiuscole e nomi vecchi: `europe/rome` diventa `Europe/Rome`, `Asia/Calcutta` `Asia/Kolkata`.
export function fusoCanonico(testo: string): Fuso | null {
  const t = testo.trim();
  if (/^(utc|etc\/utc)$/i.test(t)) return 'UTC';
  if (!t.includes('/') || /^etc\//i.test(t)) return null;
  let risolto: string;
  try {
    risolto = new Intl.DateTimeFormat('en-US', { timeZone: t }).resolvedOptions().timeZone;
  } catch {
    return null;
  }
  return nomeAttuale(risolto);
}

// Vero se il nome è già nella forma con cui si salva: `Europe/Rome` sì, `Europa/Roma`, `europe/rome`,
// `CET` e +01:00 no. Un valore che arriva da fuori si passa prima da `fusoCanonico`.
export function fusoValido(fuso: string): boolean {
  return fusoCanonico(fuso) === fuso;
}

// L'elenco dei fusi del runtime per un selettore, con i nomi attuali e con `UTC`. Ordinato per nome.
// Il runtime non conosce le città (`Milano` non è un fuso): la ricerca per città va costruita a parte.
export function fusiDisponibili(): Fuso[] {
  const nomi = new Set(Intl.supportedValuesOf('timeZone').map(nomeAttuale));
  nomi.add('UTC');
  return [...nomi].sort();
}

type Parti = { anno: number; mese: number; giorno: number; ore: number; minuti: number; secondi: number };

// Un formattatore per fuso, creato al primo uso: crearne uno a ogni conversione costa più della
// conversione stessa, e una tabella o una ricorrenza ne chiedono centinaia.
const lettori = new Map<Fuso, Intl.DateTimeFormat>();
function lettore(fuso: Fuso): Intl.DateTimeFormat {
  let f = lettori.get(fuso);
  if (!f) {
    // La lingua `en-US` serve solo a leggere le parti numeriche: non si mostra a nessuno.
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: fuso,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    lettori.set(fuso, f);
  }
  return f;
}

// L'orologio del fuso nell'istante `t` (millisecondi). Le ore sono sempre 0–23.
function partiNelFuso(t: number, fuso: Fuso): Parti {
  const parti = lettore(fuso).formatToParts(new Date(t));
  const n = (tipo: string) => Number(parti.find((x) => x.type === tipo)?.value);
  return { anno: n('year'), mese: n('month'), giorno: n('day'), ore: n('hour'), minuti: n('minute'), secondi: n('second') };
}

// Lo scostamento dall'UTC in millisecondi, per l'istante `t`, nel fuso dato.
function scostamento(t: number, fuso: Fuso): number {
  const p = partiNelFuso(t, fuso);
  const comeUtc = Date.UTC(p.anno, p.mese - 1, p.giorno, p.ore, p.minuti, p.secondi);
  return comeUtc - Math.floor(t / 1000) * 1000;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

// Lo scostamento come si scrive, con segno e ore: per Roma è uno a dicembre e un altro a luglio.
// Vale per un istante preciso: lo stesso fuso ha scostamenti diversi in estate e in inverno.
// È arrotondato al minuto, come lo scrive RFC 3339: prima del 1900 molti fusi avevano l'ora media del
// luogo, con i secondi (Roma era +00:49:56), e qui diventa +00:50.
export function scostamentoDi(istante: IstanteIso | Date, fuso: Fuso): string {
  const t = typeof istante === 'string' ? Date.parse(istante) : istante.getTime();
  const minuti = Math.round(scostamento(t, fuso) / 60_000);
  const segno = minuti < 0 ? '-' : '+';
  const assoluti = Math.abs(minuti);
  return `${segno}${pad2(Math.floor(assoluti / 60))}:${pad2(assoluti % 60)}`;
}

// La data e l'ora (HH:mm) di un istante nel fuso indicato. È l'orologio del luogo, non di UTC.
export function dataEOraNelFuso(istante: IstanteIso | Date, fuso: Fuso): { data: DataIso; ora: string } {
  const t = typeof istante === 'string' ? Date.parse(istante) : istante.getTime();
  const p = partiNelFuso(t, fuso);
  const anno = String(p.anno).padStart(4, '0');
  return { data: `${anno}-${pad2(p.mese)}-${pad2(p.giorno)}` as DataIso, ora: `${pad2(p.ore)}:${pad2(p.minuti)}` };
}

// Il giorno di calendario di un istante nel fuso indicato. Il predefinito è il fuso del browser.
export function giornoNelFuso(istante: IstanteIso | Date, fuso: Fuso = fusoDelBrowser()): DataIso {
  return dataEOraNelFuso(istante, fuso).data;
}

// Un'ora scritta come `AAAA-MM-GGTHH:mm` (o con i secondi, `HH:mm:ss`), senza fuso: l'orologio di una
// persona o di un luogo. Il valore UTC che ne deriva non è ancora noto: lo dice il fuso, con le funzioni sotto.
function orologioComeUtc(dataOra: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(dataOra);
  if (!m) throw new RangeError(`Ora locale non valida (attesa AAAA-MM-GGTHH:mm): ${dataOra}`);
  const [anno, mese, giorno, ore, minuti] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5])];
  const secondi = Number(m[6] ?? 0);
  if (!esisteData(anno, mese, giorno) || ore > 23 || minuti > 59 || secondi > 59) {
    throw new RangeError(`Ora locale inesistente: ${dataOra}`);
  }
  const d = new Date(Date.UTC(2000, mese - 1, giorno, ore, minuti, secondi));
  d.setUTCFullYear(anno);
  return d.getTime();
}

// Gli istanti che corrispondono all'orologio dato. Di solito uno; zero se l'ora salta con l'ora
// legale; due se l'ora si ripete quando torna indietro.
function candidati(orologio: number, fuso: Fuso): number[] {
  const scostamenti = new Set([scostamento(orologio - GIORNO_UTC_MS, fuso), scostamento(orologio + GIORNO_UTC_MS, fuso)]);
  return [...scostamenti]
    .map((s) => orologio - s)
    .filter((t) => scostamento(t, fuso) === orologio - t)
    .sort((a, b) => a - b);
}

// Dice se un'ora locale è normale, inesistente (l'orologio salta) o ripetuta (l'orologio torna indietro).
// Serve al campo data e ora: un'ora inesistente va segnalata, non salvata.
export function esitoOra(dataOra: string, fuso: Fuso): 'normale' | 'inesistente' | 'ripetuta' {
  const n = candidati(orologioComeUtc(dataOra), fuso).length;
  return n === 0 ? 'inesistente' : n === 1 ? 'normale' : 'ripetuta';
}

// L'istante di un'ora locale, oppure null se l'ora non esiste nel fuso. Per un'ora ripetuta sceglie la
// prima occorrenza (`'prima'`) o la seconda (`'dopo'`): va deciso e scritto, non lasciato al caso.
export function istanteDaOra(dataOra: string, fuso: Fuso, scelta: 'prima' | 'dopo' = 'prima'): IstanteIso | null {
  const c = candidati(orologioComeUtc(dataOra), fuso);
  if (c.length === 0) return null;
  return istanteIso(new Date(scelta === 'prima' ? c[0] : c[c.length - 1]));
}

// L'orologio come istante, alla maniera dei calendari (RFC 5545): un'ora che non esiste slitta in avanti
// di quanto salta l'orologio, un'ora ripetuta vale la prima occorrenza.
function istanteSpostato(orologio: number, fuso: Fuso): number {
  const c = candidati(orologio, fuso);
  if (c.length > 0) return c[0];
  // Ora inesistente: si usa lo scostamento di prima del salto, e l'istante cade dopo il salto.
  return orologio - scostamento(orologio - GIORNO_UTC_MS, fuso);
}

// L'istante di un'ora locale come lo fa un calendario: le 02:30 del giorno di passaggio all'ora legale
// diventano le 03:30; un'ora ripetuta vale la prima occorrenza. Non restituisce mai null: è la scelta
// per le ricorrenze.
export function istanteDaOraSpostata(dataOra: string, fuso: Fuso): IstanteIso {
  return istanteIso(new Date(istanteSpostato(orologioComeUtc(dataOra), fuso)));
}

// Dove comincia e dove finisce un giorno di calendario in un fuso. L'intervallo è `da` incluso e `a`
// escluso: un filtro "ordini di oggi" diventa `creato >= da` e `creato < a` sul server.
// Un giorno che nel fuso non è esistito (Samoa ha saltato il 30 dicembre 2011) ha `da` uguale ad `a`.
export function intervalloGiornoNelFuso(dato: DataIso, fuso: Fuso): { da: IstanteIso; a: IstanteIso } {
  return {
    da: istanteDaOraSpostata(`${dato}T00:00`, fuso),
    a: istanteDaOraSpostata(`${aggiungiGiorni(dato, 1)}T00:00`, fuso),
  };
}

// Stessa ora, giorno dopo, nel fuso del luogo. Il giorno del calendario avanza; l'istante no:
// tra un giorno e l'altro con l'ora legale possono passare 23 o 25 ore. Secondi e millesimi restano.
export function stessaOraDomani(istante: IstanteIso | Date, fuso: Fuso): IstanteIso {
  const t = typeof istante === 'string' ? Date.parse(istante) : istante.getTime();
  const p = partiNelFuso(t, fuso);
  const oggiIso = `${String(p.anno).padStart(4, '0')}-${pad2(p.mese)}-${pad2(p.giorno)}` as DataIso;
  const domani = aggiungiGiorni(oggiIso, 1);
  const orologio = orologioComeUtc(`${domani}T${pad2(p.ore)}:${pad2(p.minuti)}:${pad2(p.secondi)}`);
  const millesimi = ((t % 1000) + 1000) % 1000;
  return istanteIso(new Date(istanteSpostato(orologio, fuso) + millesimi));
}

// Un appuntamento ricorrente nel luogo dove si svolge: ogni `giornoSettimana` (0 = domenica, 6 = sabato)
// alle `ora` (HH:mm) del `fuso`. L'istante UTC cambia con l'ora legale; l'orologio del luogo no.
export type RegolaRicorrenza = { giornoSettimana: number; ora: string; fuso: Fuso };

// Le prossime `quante` occorrenze a partire dal giorno `da` incluso. La regola si controlla prima del
// calcolo, così l'errore dice che cosa non va nella regola e non in un'ora costruita all'interno.
export function prossimeOccorrenze(regola: RegolaRicorrenza, da: DataIso, quante: number): IstanteIso[] {
  if (!Number.isInteger(regola.giornoSettimana) || regola.giornoSettimana < 0 || regola.giornoSettimana > 6) {
    throw new RangeError(`Giorno della settimana non valido: ${regola.giornoSettimana}`);
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(regola.ora)) {
    throw new RangeError(`Ora della regola non valida (attesa HH:mm, da 00:00 a 23:59): ${regola.ora}`);
  }
  if (!fusoValido(regola.fuso)) {
    throw new RangeError(`Fuso della regola non valido (atteso un nome IANA come Europe/Rome): ${regola.fuso}`);
  }
  if (!Number.isInteger(quante) || quante < 0) {
    throw new RangeError(`Numero di occorrenze non valido: ${quante}`);
  }
  const occorrenze: IstanteIso[] = [];
  let giorno = da;
  while (occorrenze.length < quante) {
    if (giornoDellaSettimana(giorno) === regola.giornoSettimana) {
      occorrenze.push(istanteDaOraSpostata(`${giorno}T${regola.ora}`, regola.fuso));
    }
    giorno = aggiungiGiorni(giorno, 1);
  }
  return occorrenze;
}
