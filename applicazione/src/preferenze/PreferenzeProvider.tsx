// Le preferenze dell'utente (lingua, formato, orologio, fuso, tema) e i provider che le applicano.
// La lingua dei testi e il formato sono due scelte separate: cambiarne una non cambia l'altra
// (regola 17). Il tema è un attributo del documento che il CSS legge (regola 13).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  FormatoProvider,
  LinguaProvider,
  fusiDisponibili,
  fusoDelBrowser,
  lingue,
  regioni,
  type Lingua,
  type Ora,
  type Regione,
} from '@federicovecce/design-system';
import { leggiScelta, type Ammesse, type Scelta } from './salvataggio';

// La stessa chiave, e lo stesso JSON, li legge lo script in index.html, che scrive data-theme
// prima che parta React (passo C12): se cambi la chiave o i valori del tema, cambiali anche lì.
const CHIAVE_MEMORIA = 'ordini.preferenze';

const AMMESSE: Ammesse = {
  lingua: lingue.map((l) => l.codice),
  regione: regioni.map((r) => r.codice),
  ora: ['12', '24'],
  fuso: fusiDisponibili(),
  tema: ['light', 'dark'],
};

// Senza una scelta salvata il tema segue la preferenza del sistema, come lo script di index.html.
function temaDelSistema(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const PREDEFINITA: Scelta = {
  lingua: 'it',
  regione: 'it-IT',
  ora: '24',
  fuso: fusoDelBrowser(),
  tema: temaDelSistema(),
};

// Il browser può bloccare la memoria locale (modalità privata, spazio pieno): in quel caso
// la scelta vale solo per questa visita.
function leggiMemoria(): string | null {
  try {
    return window.localStorage.getItem(CHIAVE_MEMORIA);
  } catch {
    return null;
  }
}

function scriviMemoria(testo: string): void {
  try {
    window.localStorage.setItem(CHIAVE_MEMORIA, testo);
  } catch {
    // Nessun salvataggio: la scelta resta attiva per questa visita.
  }
}

type ValorePreferenze = {
  scelta: Scelta;
  imposta: (parziale: Partial<Scelta>) => void;
};

const Contesto = createContext<ValorePreferenze | null>(null);

export function PreferenzeProvider({ children }: { children: ReactNode }) {
  const [scelta, setScelta] = useState<Scelta>(() => leggiScelta(leggiMemoria(), PREDEFINITA, AMMESSE));

  useEffect(() => {
    scriviMemoria(JSON.stringify(scelta));
    document.documentElement.dataset.theme = scelta.tema;
    // La lingua della pagina segue quella dei testi: il lettore di schermo sceglie la pronuncia da qui
    // (WCAG 3.1.1). index.html parte con lang="it", la lingua predefinita.
    document.documentElement.lang = scelta.lingua;
  }, [scelta]);

  const imposta = useCallback((parziale: Partial<Scelta>) => {
    setScelta((prima) => ({ ...prima, ...parziale }));
  }, []);

  const valore = useMemo(() => ({ scelta, imposta }), [scelta, imposta]);

  // I valori sono già controllati da leggiScelta e dai campi della pagina, per questo il cast
  // ai tipi del pacchetto è sicuro.
  return (
    <Contesto.Provider value={valore}>
      <LinguaProvider lingua={scelta.lingua as Lingua}>
        <FormatoProvider regione={scelta.regione as Regione} ora={scelta.ora as Ora} fuso={scelta.fuso}>
          {children}
        </FormatoProvider>
      </LinguaProvider>
    </Contesto.Provider>
  );
}

export function usePreferenze(): ValorePreferenze {
  const valore = useContext(Contesto);
  if (!valore) throw new Error('usePreferenze va usato dentro PreferenzeProvider');
  return valore;
}
