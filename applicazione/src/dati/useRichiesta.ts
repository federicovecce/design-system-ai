import { useEffect, useReducer, useState } from 'react';
import { riduci, type Stato } from './richiesta';

// Esegue la richiesta a ogni caricamento e a ogni nuovo tentativo.
// Una risposta arrivata dopo che la pagina ha cambiato richiesta viene ignorata.
export function useRichiesta<T>(richiedi: (signal: AbortSignal) => Promise<T>) {
  const [stato, invia] = useReducer(riduci<T>, { stato: 'in_corso' } as Stato<T>);
  const [tentativo, setTentativo] = useState(0);

  useEffect(() => {
    const controllo = new AbortController();
    invia({ tipo: 'avvia' });
    richiedi(controllo.signal).then(
      (dati) => {
        if (!controllo.signal.aborted) invia({ tipo: 'riuscita', dati });
      },
      () => {
        if (!controllo.signal.aborted) invia({ tipo: 'fallita' });
      },
    );
    return () => controllo.abort();
  }, [richiedi, tentativo]);

  return { stato, riprova: () => setTentativo((n) => n + 1) };
}
