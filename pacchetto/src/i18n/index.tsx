import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { de, en, it, type Dizionario, type Testi } from './messaggi';
import { creaFormatori, preferenzeDi, type Formatori, type Preferenze, type Regione } from './formati';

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

// Le preferenze di formato (regione, ore, valuta, primo giorno) sono un contesto a parte: la lingua
// non le decide. Un utente può leggere i testi in inglese e vedere date e importi di Milano.
const ContestoFormato = createContext<Preferenze>(preferenzeDi('it-IT'));

// Le preferenze mancanti vengono dai valori predefiniti della regione. Il provider crea i
// formattatori una volta per cambio di preferenze, non a ogni riga.
// Il fuso (facoltativo) è quello in cui si mostrano le ore: senza, vale il fuso del browser.
export function FormatoProvider({
  regione,
  ora,
  valuta,
  primoGiorno,
  fuso,
  children,
}: {
  regione: Regione;
  ora?: Preferenze['ora'];
  valuta?: string;
  primoGiorno?: Preferenze['primoGiorno'];
  fuso?: string;
  children: ReactNode;
}) {
  const valore = useMemo(
    () => ({
      ...preferenzeDi(regione),
      ...(ora && { ora }),
      ...(valuta && { valuta }),
      ...(primoGiorno && { primoGiorno }),
      ...(fuso && { fuso }),
    }),
    [regione, ora, valuta, primoGiorno, fuso],
  );
  return <ContestoFormato.Provider value={valore}>{children}</ContestoFormato.Provider>;
}

export function usePreferenzeFormato(): Preferenze {
  return useContext(ContestoFormato);
}

// I formattatori delle preferenze correnti: numeri, importi, date, ore e confronto per ordinare.
export function useFormati(): Formatori {
  const preferenze = useContext(ContestoFormato);
  return useMemo(() => creaFormatori(preferenze), [preferenze]);
}
