// Server finto: dati di prova degli ordini dietro un solo punto di accesso.
// Lo scenario si sceglie con ?scenario=normale | lento | errore | errore-azioni nell'indirizzo
// (per le prove), e vale fino al prossimo caricamento della pagina:
// - errore: falliscono la lettura e le azioni;
// - errore-azioni: la lettura riesce, le azioni (salvare, segnare come spediti, eliminare) falliscono.
// Il server finto non è un server vero. Parla il formato di scambio: le date arrivano
// come testo ISO (AAAA-MM-GG per il giorno, RFC 3339 per l'istante). La conversione
// ai tipi dell'applicazione avviene solo in src/dati/confine.ts.

export type OrdineDalServer = {
  id: string;
  cliente: string;
  stato: string;
  totale: number;
  scadenza: string;
  creato: string;
  dataSpedizione?: string;
};

// Dodici ordini, così la paginazione (cinque per pagina) ha più di una pagina.
const ORDINI: OrdineDalServer[] = [
  { id: 'O-1001', cliente: 'Rossi', stato: 'da_confermare', totale: 120.5, scadenza: '2026-12-31', creato: '2026-12-14T09:30:00Z' },
  { id: 'O-1002', cliente: 'Bianchi', stato: 'in_preparazione', totale: 89, scadenza: '2027-01-01', creato: '2026-12-14T23:15:00Z' },
  { id: 'O-1003', cliente: 'Verdi', stato: 'spedito', totale: 240.75, scadenza: '2026-12-15', creato: '2026-12-15T06:00:00Z' },
  { id: 'O-1004', cliente: 'Neri', stato: 'da_confermare', totale: 15, scadenza: '2027-01-08', creato: '2026-12-10T10:00:00Z' },
  { id: 'O-1005', cliente: 'Gallo', stato: 'in_preparazione', totale: 310, scadenza: '2026-12-20', creato: '2026-12-11T12:00:00Z' },
  { id: 'O-1006', cliente: 'Ferrari', stato: 'spedito', totale: 64.9, scadenza: '2026-12-18', creato: '2026-12-09T08:45:00Z' },
  { id: 'O-1007', cliente: 'Conti', stato: 'da_confermare', totale: 42, scadenza: '2027-01-10', creato: '2026-12-12T16:20:00Z' },
  { id: 'O-1008', cliente: 'Marino', stato: 'spedito', totale: 175.2, scadenza: '2026-12-22', creato: '2026-12-08T11:05:00Z' },
  { id: 'O-1009', cliente: 'Greco', stato: 'in_preparazione', totale: 28.4, scadenza: '2027-01-05', creato: '2026-12-13T07:30:00Z' },
  { id: 'O-1010', cliente: 'Bruno', stato: 'da_confermare', totale: 510, scadenza: '2026-12-29', creato: '2026-12-14T18:00:00Z' },
  { id: 'O-1011', cliente: 'Costa', stato: 'spedito', totale: 77.8, scadenza: '2026-12-24', creato: '2026-12-07T14:10:00Z' },
  { id: 'O-1012', cliente: 'Esposito', stato: 'in_preparazione', totale: 133, scadenza: '2027-01-15', creato: '2026-12-15T09:00:00Z' },
];

export type Scenario = 'normale' | 'lento' | 'errore' | 'errore-azioni';

function scenarioIniziale(): Scenario {
  const valore = new URLSearchParams(globalThis.location?.search ?? '').get('scenario');
  return valore === 'lento' || valore === 'errore' || valore === 'errore-azioni' ? valore : 'normale';
}

const scenario: Scenario = scenarioIniziale();
const azioniFalliscono = scenario === 'errore' || scenario === 'errore-azioni';

export function richiediOrdini(signal?: AbortSignal): Promise<OrdineDalServer[]> {
  return new Promise((resolve, reject) => {
    const ritardo = scenario === 'lento' ? 1500 : 300;
    const timer = setTimeout(() => {
      if (scenario === 'errore') reject(new Error('Server finto: richiesta fallita'));
      else resolve(ORDINI.map((o) => ({ ...o })));
    }, ritardo);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Richiesta annullata', 'AbortError'));
    });
  });
}

// Segna come spediti gli ordini indicati. Modifica i dati finti in memoria.
// Negli scenari d'errore l'azione fallisce e nessuno stato cambia.
export function segnaSpediti(ids: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (azioniFalliscono) {
        reject(new Error('Server finto: aggiornamento fallito'));
        return;
      }
      for (const o of ORDINI) if (ids.includes(o.id)) o.stato = 'spedito';
      resolve();
    }, 300);
  });
}

// Salva un ordine: crea (id null) o aggiorna. Negli scenari d'errore il salvataggio fallisce,
// così si prova che il form resta aperto con i dati inseriti.
export type DatiOrdine = Omit<OrdineDalServer, 'id' | 'creato'>;

export function salvaOrdine(id: string | null, dati: DatiOrdine): Promise<OrdineDalServer> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (azioniFalliscono) {
        reject(new Error('Server finto: salvataggio fallito'));
        return;
      }
      if (id === null) {
        const numero = Math.max(...ORDINI.map((o) => Number(o.id.slice(2)))) + 1;
        const nuovo: OrdineDalServer = { ...dati, id: `O-${numero}`, creato: new Date().toISOString() };
        ORDINI.push(nuovo);
        resolve({ ...nuovo });
        return;
      }
      const esistente = ORDINI.find((o) => o.id === id);
      if (!esistente) {
        reject(new Error('Server finto: ordine inesistente'));
        return;
      }
      Object.assign(esistente, dati);
      resolve({ ...esistente });
    }, 500);
  });
}

// Elimina gli ordini indicati. Negli scenari d'errore l'eliminazione fallisce e nulla viene cancellato.
export function eliminaOrdini(ids: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (azioniFalliscono) {
        reject(new Error('Server finto: eliminazione fallita'));
        return;
      }
      for (let i = ORDINI.length - 1; i >= 0; i--) if (ids.includes(ORDINI[i].id)) ORDINI.splice(i, 1);
      resolve();
    }, 300);
  });
}
