import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { creaFormatori, preferenzeDi, type Formatori, type Preferenze, type Regione } from './formati';
import { creaTraduttore, type Lingua, type Traduttore } from './traduttore';

export { creaTraduttore, lingue, type Chiave, type ChiavePlurale, type Lingua, type Traduttore } from './traduttore';

const Contesto = createContext<Lingua>('it');

// Tutti i componenti sotto il provider usano la stessa lingua. L'attributo `lang` sul contenitore
// dice al browser e agli screen reader quale lingua stanno leggendo.
export function LinguaProvider({ lingua, children }: { lingua: Lingua; children: ReactNode }) {
  return <Contesto.Provider value={lingua}>{children}</Contesto.Provider>;
}

export function useLingua(): Lingua {
  return useContext(Contesto);
}

// Il traduttore legge anche il formato, se c'è un FormatoProvider: il numero dentro un plurale si
// scrive con la regione dell'utente, come ogni altro numero. Senza provider segue la lingua.
export function useTraduttore(): Traduttore {
  const lingua = useLingua();
  const regione = useContext(ContestoRegione);
  return useMemo(() => creaTraduttore(lingua, regione ?? undefined), [lingua, regione]);
}

// Le preferenze di formato (regione, ore, valuta, primo giorno) sono un contesto a parte: la lingua
// non le decide. Un utente può leggere i testi in inglese e vedere date e importi di Milano.
const ContestoFormato = createContext<Preferenze>(preferenzeDi('it-IT'));
// La regione del FormatoProvider, oppure null se non c'è un provider: serve al traduttore per
// distinguere "nessun formato scelto" dal valore predefinito.
const ContestoRegione = createContext<Regione | null>(null);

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
  return (
    <ContestoFormato.Provider value={valore}>
      <ContestoRegione.Provider value={valore.regione}>{children}</ContestoRegione.Provider>
    </ContestoFormato.Provider>
  );
}

export function usePreferenzeFormato(): Preferenze {
  return useContext(ContestoFormato);
}

// I formattatori delle preferenze correnti: numeri, importi, date, ore e confronto per ordinare.
export function useFormati(): Formatori {
  const preferenze = useContext(ContestoFormato);
  return useMemo(() => creaFormatori(preferenze), [preferenze]);
}
