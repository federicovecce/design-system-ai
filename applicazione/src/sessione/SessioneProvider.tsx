// La sessione dell'utente. Il prototipo non ha un server di autenticazione (fuori dal perimetro
// dell'appendice C): accedere significa scrivere un nome, che si ricorda nel browser.
// Con un server vero, accedi ed esci chiameranno il server; le pagine non cambiano.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { UtenteCollegato } from '@federicovecce/design-system';

const CHIAVE_MEMORIA = 'ordini.sessione';

// Il browser può bloccare la memoria locale: in quel caso la sessione vale solo per questa visita.
function leggiUtente(): UtenteCollegato | null {
  try {
    const grezzo = JSON.parse(window.localStorage.getItem(CHIAVE_MEMORIA) ?? 'null') as unknown;
    if (grezzo && typeof grezzo === 'object' && typeof (grezzo as { nome?: unknown }).nome === 'string') {
      const nome = (grezzo as { nome: string }).nome.trim();
      return nome ? { nome } : null;
    }
  } catch {
    // Un valore rotto vale come nessuna sessione.
  }
  return null;
}

function scriviUtente(utente: UtenteCollegato | null) {
  try {
    if (utente) window.localStorage.setItem(CHIAVE_MEMORIA, JSON.stringify(utente));
    else window.localStorage.removeItem(CHIAVE_MEMORIA);
  } catch {
    // Nessun salvataggio: la sessione resta per questa visita.
  }
}

type ValoreSessione = {
  utente: UtenteCollegato | null;
  accedi: (nome: string) => void;
  esci: () => void;
};

const Contesto = createContext<ValoreSessione | null>(null);

export function SessioneProvider({ children }: { children: ReactNode }) {
  const [utente, setUtente] = useState<UtenteCollegato | null>(leggiUtente);

  const accedi = useCallback((nome: string) => {
    const nuovo = { nome: nome.trim() };
    scriviUtente(nuovo);
    setUtente(nuovo);
  }, []);

  const esci = useCallback(() => {
    scriviUtente(null);
    setUtente(null);
  }, []);

  const valore = useMemo(() => ({ utente, accedi, esci }), [utente, accedi, esci]);
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>;
}

export function useSessione(): ValoreSessione {
  const valore = useContext(Contesto);
  if (!valore) throw new Error('useSessione va usato dentro SessioneProvider');
  return valore;
}
