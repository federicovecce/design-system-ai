// Server finto: dati di prova degli ordini dietro un solo punto di accesso.
// Lo scenario si sceglie con ?scenario=normale | lento | errore nell'indirizzo (per le prove).
// Il server finto non è un server vero: il passo C6 mostra solo come si gestiscono
// i tre stati di una richiesta.

export type Ordine = { id: string; cliente: string };

const ORDINI: Ordine[] = [
  { id: 'O-1001', cliente: 'Rossi' },
  { id: 'O-1002', cliente: 'Bianchi' },
  { id: 'O-1003', cliente: 'Verdi' },
];

export type Scenario = 'normale' | 'lento' | 'errore';

function scenarioIniziale(): Scenario {
  const valore = new URLSearchParams(globalThis.location?.search ?? '').get('scenario');
  return valore === 'lento' || valore === 'errore' ? valore : 'normale';
}

const scenario: Scenario = scenarioIniziale();

export function richiediOrdini(signal?: AbortSignal): Promise<Ordine[]> {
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
