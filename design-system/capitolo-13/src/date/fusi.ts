// Fusi orari: un istante si salva in UTC (capitolo 12: `IstanteIso`) e si mostra nel fuso di chi guarda
// o in quello del luogo dell'evento. Un fuso è un nome IANA, come `Europe/Rome`: non è uno scostamento.
//
// Questo file e formati.ts sono i soli che chiamano Intl per l'ora (`npm run check:formati`).
// Il testo per la persona passa da formati.ts; qui ci sono le conversioni e le regole sul tempo.
//
// Regola del file: nessuno scostamento scritto a mano, né in ore né in millisecondi. Lo scostamento si
// ricava dal fuso per l'istante richiesto, perché cambia con l'ora legale.

import { aggiungiGiorni, esisteData, giornoDellaSettimana, istanteIso, type DataIso, type IstanteIso } from './iso.ts';

export type Fuso = string;

const GIORNO_MS = 86_400_000;

// Il fuso del computer o del browser. È il valore predefinito quando nessuno lo indica.
export function fusoDelBrowser(): Fuso {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

// Vero se il nome è un fuso IANA che il runtime conosce. `Europa/Roma` non lo è: va `Europe/Rome`.
export function fusoValido(fuso: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: fuso });
    return true;
  } catch {
    return false;
  }
}

// L'elenco dei fusi del runtime, per un selettore. Ordinato per nome.
export function fusiDisponibili(): string[] {
  return Intl.supportedValuesOf('timeZone');
}

type Parti = { anno: number; mese: number; giorno: number; ore: number; minuti: number; secondi: number };

// L'orologio del fuso nell'istante `t` (millisecondi). Le ore sono sempre 0–23.
// La lingua `en-US` serve solo a leggere le parti numeriche: non si mostra a nessuno.
function partiNelFuso(t: number, fuso: Fuso): Parti {
  const parti = new Intl.DateTimeFormat('en-US', {
    timeZone: fuso,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(t));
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
export function scostamentoDi(istante: IstanteIso | Date, fuso: Fuso): string {
  const t = typeof istante === 'string' ? Date.parse(istante) : istante.getTime();
  const minuti = Math.round(scostamento(t, fuso) / 60_000);
  const segno = minuti < 0 ? '-' : '+';
  const assoluti = Math.abs(minuti);
  return `${segno}${pad2(Math.floor(assoluti / 60))}:${pad2(assoluti % 60)}`;
}

// La data e l'ora (HH:mm) di un istante nel fuso indicato. È l'orologio del luogo, non di UTC.
export function dataENellFuso(istante: IstanteIso | Date, fuso: Fuso): { data: DataIso; ora: string } {
  const t = typeof istante === 'string' ? Date.parse(istante) : istante.getTime();
  const p = partiNelFuso(t, fuso);
  const anno = String(p.anno).padStart(4, '0');
  return { data: `${anno}-${pad2(p.mese)}-${pad2(p.giorno)}` as DataIso, ora: `${pad2(p.ore)}:${pad2(p.minuti)}` };
}

// Il giorno di calendario di un istante nel fuso indicato. Il predefinito è il fuso del browser.
export function giornoNelFuso(istante: IstanteIso | Date, fuso: Fuso = fusoDelBrowser()): DataIso {
  return dataENellFuso(istante, fuso).data;
}

// Un'ora scritta come `AAAA-MM-GGTHH:mm`, senza fuso: l'orologio di una persona o di un luogo.
// Il valore UTC che ne deriva non è ancora noto: lo dice il fuso, con le funzioni sotto.
function orologioComeUtc(dataOra: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(dataOra);
  if (!m) throw new RangeError(`Ora locale non valida (attesa AAAA-MM-GGTHH:mm): ${dataOra}`);
  const [anno, mese, giorno, ore, minuti] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5])];
  if (!esisteData(anno, mese, giorno) || ore > 23 || minuti > 59) throw new RangeError(`Ora locale inesistente: ${dataOra}`);
  return Date.UTC(anno, mese - 1, giorno, ore, minuti);
}

// Gli istanti che corrispondono all'orologio dato. Di solito uno; zero se l'ora salta con l'ora
// legale; due se l'ora si ripete quando torna indietro.
function candidati(orologio: number, fuso: Fuso): number[] {
  const scostamenti = new Set([scostamento(orologio - GIORNO_MS, fuso), scostamento(orologio + GIORNO_MS, fuso)]);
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

// L'istante di un'ora locale come lo fa un calendario (RFC 5545): un'ora che non esiste slitta in avanti
// di quanto salta l'orologio, quindi le 02:30 del giorno di passaggio all'ora legale diventano le 03:30;
// un'ora ripetuta vale la prima occorrenza. Non restituisce mai null: è la scelta per le ricorrenze.
export function istanteDaOraSpostata(dataOra: string, fuso: Fuso): IstanteIso {
  const orologio = orologioComeUtc(dataOra);
  const c = candidati(orologio, fuso);
  if (c.length > 0) return istanteIso(new Date(c[0]));
  // Ora inesistente: si usa lo scostamento di prima del salto, e l'istante cade dopo il salto.
  return istanteIso(new Date(orologio - scostamento(orologio - GIORNO_MS, fuso)));
}

// Dove comincia e dove finisce un giorno di calendario in un fuso. L'intervallo è `da` incluso e `a`
// escluso: un filtro "ordini di oggi" diventa `creato >= da` e `creato < a` sul server.
export function intervalloGiornoNelFuso(dato: DataIso, fuso: Fuso): { da: IstanteIso; a: IstanteIso } {
  return {
    da: istanteDaOraSpostata(`${dato}T00:00`, fuso),
    a: istanteDaOraSpostata(`${aggiungiGiorni(dato, 1)}T00:00`, fuso),
  };
}

// Stessa ora, giorno dopo, nel fuso del luogo. Il giorno del calendario avanza; l'istante no:
// tra un giorno e l'altro con l'ora legale può passare 23 o 25 ore.
export function stessaOraDomani(istante: IstanteIso | Date, fuso: Fuso): IstanteIso {
  const { data, ora } = dataENellFuso(istante, fuso);
  return istanteDaOraSpostata(`${aggiungiGiorni(data, 1)}T${ora}`, fuso);
}

// Un appuntamento ricorrente nel luogo dove si svolge: ogni `giornoSettimana` (0 = domenica, 6 = sabato)
// alle `ora` (HH:mm) del `fuso`. L'istante UTC cambia con l'ora legale; l'orologio del luogo no.
export type RegolaRicorrenza = { giornoSettimana: number; ora: string; fuso: Fuso };

export function prossimeOccorrenze(regola: RegolaRicorrenza, da: DataIso, quante: number): IstanteIso[] {
  if (!Number.isInteger(regola.giornoSettimana) || regola.giornoSettimana < 0 || regola.giornoSettimana > 6) {
    throw new RangeError(`Giorno della settimana non valido: ${regola.giornoSettimana}`);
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
