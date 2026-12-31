import { leggiOrdine, type Ordine } from './confine';
import { richiediOrdini } from './server';

// Le pagine usano le azioni da qui, non da server.ts: il confine dei dati sta in questo file.
export { eliminaOrdini, salvaOrdine, segnaSpediti, type DatiOrdine } from './server';

// Richiesta degli ordini già letti al confine: la pagina riceve solo tipi dell'applicazione.
export async function richiediOrdiniTipizzati(signal?: AbortSignal): Promise<Ordine[]> {
  const grezzi = await richiediOrdini(signal);
  return grezzi.map(leggiOrdine);
}
