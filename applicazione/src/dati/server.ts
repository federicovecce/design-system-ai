// Server finto: dati di prova degli ordini dietro un solo punto di accesso.
// Lo scenario si sceglie con ?scenario=normale | lento | errore nell'indirizzo (per le prove).
// Il server finto non è un server vero. Parla il formato di scambio: le date arrivano
// come testo ISO (AAAA-MM-GG per il giorno, RFC 3339 per l'istante). La conversione
// ai tipi dell'applicazione avviene solo in src/dati/confine.ts.

export type OrdineDalServer = { id: string; cliente: string; scadenza: string; creato: string };

const ORDINI: OrdineDalServer[] = [
  { id: 'O-1001', cliente: 'Rossi', scadenza: '2026-12-31', creato: '2026-12-14T09:30:00Z' },
  { id: 'O-1002', cliente: 'Bianchi', scadenza: '2027-01-01', creato: '2026-12-14T23:15:00Z' },
  { id: 'O-1003', cliente: 'Verdi', scadenza: '2026-12-15', creato: '2026-12-15T06:00:00Z' },
];

export type Scenario = 'normale' | 'lento' | 'errore';

function scenarioIniziale(): Scenario {
  const valore = new URLSearchParams(globalThis.location?.search ?? '').get('scenario');
  return valore === 'lento' || valore === 'errore' ? valore : 'normale';
}

const scenario: Scenario = scenarioIniziale();

export function richiediOrdini(signal?: AbortSignal): Promise<OrdineDalServer[]> {
  return new Promise((resolve, reject) => {
    const ritardo = scenario === 'lento' ? 1500 : 300;
    const timer = setTimeout(() => {
      if (scenario === 'errore') reject(new Error('Server finto: richiesta fallita'));
      else resolve(ORDINI);
    }, ritardo);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Richiesta annullata', 'AbortError'));
    });
  });
}
