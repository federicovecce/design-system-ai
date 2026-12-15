// Un solo traduttore per l'applicazione: accetta le chiavi del pacchetto e quelle
// del dizionario dell'applicazione (app-it/en/de.json). Una chiave dell'applicazione
// ha la precedenza; controlla-testi.mjs segnala le collisioni con il pacchetto.
import { useLingua, useTraduttore, type Chiave as ChiavePacchetto } from '@federicovecce/design-system';
import it from './app-it.json';
import en from './app-en.json';
import de from './app-de.json';

const dizionari = { it, en, de } as const;
export type ChiaveApp = keyof typeof it;
export type Chiave = ChiavePacchetto | ChiaveApp;

export function useTraduttoreApp() {
  const lingua = useLingua();
  const pacchetto = useTraduttore();
  const app = dizionari[lingua] as Record<string, string>;

  function t(chiave: Chiave, variabili?: Record<string, string | number>): string {
    if (chiave in app) {
      const testo = app[chiave];
      if (!variabili) return testo;
      return testo.replace(/\{(\w+)\}/g, (_, nome: string) => String(variabili[nome] ?? `{${nome}}`));
    }
    return pacchetto.t(chiave as ChiavePacchetto, variabili);
  }

  return { t, lingua };
}
