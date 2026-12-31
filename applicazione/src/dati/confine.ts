// Il confine con il server (passo C7). Qui, e solo qui, i dati di scambio diventano
// tipi dell'applicazione: DataIso per il giorno, IstanteIso per l'istante, StatoOrdine per lo stato.
// Un valore che non è valido fa fallire la lettura, non passa in silenzio.
import { parseDataIso, parseIstanteIso, type DataIso, type IstanteIso } from '@federicovecce/design-system';

import { STATI_ORDINE, type StatoOrdine } from './stati.ts';
export { STATI_ORDINE, type StatoOrdine };

export type OrdineDalServer = {
  id: string;
  cliente: string;
  stato: string;
  totale: number;
  scadenza: string;
  creato: string;
  dataSpedizione?: string;
};
export type Ordine = {
  id: string;
  cliente: string;
  stato: StatoOrdine;
  totale: number;
  scadenza: DataIso;
  creato: IstanteIso;
  dataSpedizione?: DataIso;
};

export function leggiOrdine(grezzo: OrdineDalServer): Ordine {
  const scadenza = parseDataIso(grezzo.scadenza);
  const creato = parseIstanteIso(grezzo.creato);
  const stato = (STATI_ORDINE as readonly string[]).includes(grezzo.stato) ? (grezzo.stato as StatoOrdine) : null;
  if (!scadenza || !creato || !stato || !Number.isFinite(grezzo.totale)) {
    throw new Error(`Ordine ${grezzo.id}: dato non valido dal server`);
  }
  const dataSpedizione = grezzo.dataSpedizione ? parseDataIso(grezzo.dataSpedizione) ?? undefined : undefined;
  return { id: grezzo.id, cliente: grezzo.cliente, stato, totale: grezzo.totale, scadenza, creato, dataSpedizione };
}
