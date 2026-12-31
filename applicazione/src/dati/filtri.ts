// Filtri, pagina e ordine della lista. Sono nell'indirizzo, così una lista si condivide
// (?q=…&stato=…&pagina=…). Sono funzioni pure: le prove sono in scripts/filtri.test.ts.
import { normalizzaPerRicerca } from '@federicovecce/design-system';
import { STATI_ORDINE, type StatoOrdine } from './stati.ts';
import type { Ordine } from './confine.ts';

export const DIMENSIONE_PAGINA = 5;

export type Filtri = { q: string; stati: StatoOrdine[]; pagina: number };

// Legge l'indirizzo. Valori sconosciuti (uno stato inventato, una pagina 0) si ignorano.
export function leggiFiltri(params: URLSearchParams): Filtri {
  const q = params.get('q') ?? '';
  const stati = (params.get('stato') ?? '')
    .split(',')
    .filter((s): s is StatoOrdine => (STATI_ORDINE as readonly string[]).includes(s));
  const pagina = Number(params.get('pagina'));
  return {
    q,
    stati: [...new Set(stati)],
    pagina: Number.isInteger(pagina) && pagina >= 1 ? pagina : 1,
  };
}

// Scrive l'indirizzo. La pagina 1 e i filtri vuoti non compaiono.
export function scriviFiltri(filtri: Filtri): URLSearchParams {
  const params = new URLSearchParams();
  if (filtri.q) params.set('q', filtri.q);
  if (filtri.stati.length > 0) params.set('stato', filtri.stati.join(','));
  if (filtri.pagina > 1) params.set('pagina', String(filtri.pagina));
  return params;
}

// La ricerca ignora maiuscole e accenti, e cerca nel cliente e nel numero d'ordine.
export function applicaFiltri(ordini: Ordine[], filtri: Filtri): Ordine[] {
  const q = normalizzaPerRicerca(filtri.q.trim());
  return ordini.filter((o) => {
    const corrispondeTesto =
      q === '' || normalizzaPerRicerca(o.cliente).includes(q) || normalizzaPerRicerca(o.id).includes(q);
    const corrispondeStato = filtri.stati.length === 0 || filtri.stati.includes(o.stato);
    return corrispondeTesto && corrispondeStato;
  });
}

// Una pagina dell'elenco. Se la pagina chiesta non esiste, si va all'ultima.
export function paginaDi<T>(voci: T[], pagina: number, dimensione = DIMENSIONE_PAGINA) {
  const pagineTotali = Math.max(1, Math.ceil(voci.length / dimensione));
  const attuale = Math.min(Math.max(1, pagina), pagineTotali);
  const inizio = (attuale - 1) * dimensione;
  return { voci: voci.slice(inizio, inizio + dimensione), pagina: attuale, pagineTotali };
}
