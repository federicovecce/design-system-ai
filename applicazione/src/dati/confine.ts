// Il confine con il server (passo C7). Qui, e solo qui, le date di scambio diventano
// tipi dell'applicazione: DataIso per il giorno, IstanteIso per l'istante.
// Un valore che non è una data valida fa fallire la lettura, non passa in silenzio.
import { parseDataIso, parseIstanteIso, type DataIso, type IstanteIso } from '@federicovecce/design-system';

export type OrdineDalServer = { id: string; cliente: string; scadenza: string; creato: string };
export type Ordine = { id: string; cliente: string; scadenza: DataIso; creato: IstanteIso };

export function leggiOrdine(grezzo: OrdineDalServer): Ordine {
  const scadenza = parseDataIso(grezzo.scadenza);
  const creato = parseIstanteIso(grezzo.creato);
  if (!scadenza || !creato) {
    throw new Error(`Ordine ${grezzo.id}: data non valida dal server`);
  }
  return { id: grezzo.id, cliente: grezzo.cliente, scadenza, creato };
}
