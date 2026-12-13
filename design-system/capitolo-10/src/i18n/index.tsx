import { createContext, useContext, type ReactNode } from 'react';
import { de, en, it, type Dizionario, type Testi } from './messaggi';

// Le lingue supportate. Aggiungerne una significa aggiungere il dizionario, la voce qui sotto
// e la sua voce nel selettore di Storybook: il compilatore segnala quello che manca.
export type Lingua = 'it' | 'en' | 'de';

export const lingue: { codice: Lingua; nome: string }[] = [
  { codice: 'it', nome: 'Italiano' },
  { codice: 'en', nome: 'English' },
  { codice: 'de', nome: 'Deutsch' },
];

const dizionari: Record<Lingua, Dizionario> = { it, en, de };

// Una chiave che non esiste nel dizionario italiano non compila.
export type Chiave = keyof Testi;

// Il nome base di un plurale: ogni chiave `base.other` produce `base`.
export type ChiavePlurale = { [K in Chiave]: K extends `${infer Base}.other` ? Base : never }[Chiave];

function sostituisci(modello: string, variabili: Record<string, string | number>): string {
  return modello.replace(/\{(\w+)\}/g, (_, nome: string) => String(variabili[nome] ?? `{${nome}}`));
}

export function creaTraduttore(lingua: Lingua) {
  const dizionario = dizionari[lingua];

  // Restituisce il testo della lingua scelta, con le variabili sostituite.
  function t(chiave: Chiave, variabili: Record<string, string | number> = {}): string {
    return sostituisci(dizionario[chiave], variabili);
  }

  // Sceglie la forma del plurale con le regole della lingua: in italiano 1 è "one", 0 e 2 sono "other".
  function plurale(base: ChiavePlurale, n: number): string {
    const categoria = new Intl.PluralRules(lingua).select(n);
    // Se la lingua non ha scritto quella forma, vale `.other`, che esiste sempre.
    const forme: Partial<Record<string, string>> = dizionario;
    const modello = forme[`${base}.${categoria}`] ?? dizionario[`${base}.other` as Chiave];
    return sostituisci(modello, { n: new Intl.NumberFormat(lingua).format(n) });
  }

  return { t, plurale, lingua };
}

export type Traduttore = ReturnType<typeof creaTraduttore>;

const Contesto = createContext<Lingua>('it');

// Tutti i componenti sotto il provider usano la stessa lingua. L'attributo `lang` sul contenitore
// dice al browser e agli screen reader quale lingua stanno leggendo.
export function LinguaProvider({ lingua, children }: { lingua: Lingua; children: ReactNode }) {
  return <Contesto.Provider value={lingua}>{children}</Contesto.Provider>;
}

export function useLingua(): Lingua {
  return useContext(Contesto);
}

export function useTraduttore(): Traduttore {
  return creaTraduttore(useLingua());
}
