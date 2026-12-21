import { de, en, it, type Dizionario, type Testi } from './messaggi.ts';
import type { Regione } from './formati.ts';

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

// Il traduttore di una lingua. La regione, se c'è, decide come si scrive il numero dentro un
// plurale: "1.234 orders found." per chi legge in inglese con il formato italiano. Senza regione,
// il numero segue la lingua dei testi.
export function creaTraduttore(lingua: Lingua, regione?: Regione) {
  const dizionario = dizionari[lingua];
  // Le regole del plurale dipendono dalla lingua, la scrittura del numero dal formato.
  // Si creano una volta per traduttore, non a ogni chiamata.
  const regolePlurale = new Intl.PluralRules(lingua);
  const numeri = new Intl.NumberFormat(regione ?? lingua);

  // Restituisce il testo della lingua scelta, con le variabili sostituite.
  function t(chiave: Chiave, variabili: Record<string, string | number> = {}): string {
    return sostituisci(dizionario[chiave], variabili);
  }

  // Sceglie la forma del plurale con le regole della lingua: in italiano 1 è "one", 0 e 2 sono "other".
  function plurale(base: ChiavePlurale, n: number): string {
    const categoria = regolePlurale.select(n);
    // Se la lingua non ha scritto quella forma, vale `.other`, che esiste sempre.
    const forme: Partial<Record<string, string>> = dizionario;
    const modello = forme[`${base}.${categoria}`] ?? dizionario[`${base}.other` as Chiave];
    return sostituisci(modello, { n: numeri.format(n) });
  }

  return { t, plurale, lingua };
}

export type Traduttore = ReturnType<typeof creaTraduttore>;
