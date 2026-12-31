import type { Preview } from '@storybook/react-vite';
import '../styles/app.css';
import '../tokens/tokens.css';
import { FormatoProvider, LinguaProvider, lingue, regioni, type Lingua, type Regione } from '../src';

// Larghezze del selettore Viewport: una sotto la prima soglia e una per ogni soglia del capitolo 5
// (30, 48 e 64 rem, cioè 480, 768 e 1024 px con il carattere predefinito di 16 px).
const larghezza = (nome: string, px: number) => ({
  name: nome,
  styles: { width: `${px}px`, height: '800px' },
  type: 'other' as const,
});

// Stesso CSS dell'applicazione: ogni storia appare con i token reali.
const preview: Preview = {
  // Selettore di lingua nella barra degli strumenti: il valore arriva a ogni storia in context.globals.
  globalTypes: {
    lingua: {
      description: 'Lingua dei testi',
      toolbar: {
        title: 'Lingua',
        icon: 'globe',
        dynamicTitle: true,
        items: lingue.map((l) => ({ value: l.codice, title: l.nome })),
      },
    },
    // Il formato è separato dalla lingua: regione, ore e separatori per i numeri e le date.
    formato: {
      description: 'Formato di numeri, date e ore',
      toolbar: {
        title: 'Formato',
        icon: 'ruler',
        dynamicTitle: true,
        items: regioni.map((r) => ({ value: r.codice, title: r.nome })),
      },
    },
  },
  // I valori di partenza dei selettori. Da Storybook 11 stanno qui, non in defaultValue dentro
  // globalTypes, che è stato rimosso.
  initialGlobals: {
    lingua: 'it',
    formato: 'it-IT',
  },
  decorators: [
    (Storia, contesto) => {
      // Il valore può arrivare anche dall'indirizzo (?globals=lingua:de): se non è una lingua
      // prevista, per esempio per un errore di battitura, vale l'italiano.
      const scelta = lingue.find((l) => l.codice === contesto.globals.lingua);
      const lingua: Lingua = scelta ? scelta.codice : 'it';
      // L'attributo lang sul contenitore: il browser e lo screen reader sanno in che lingua è il testo.
      // Il formato viene dalla stessa logica: un valore non previsto vale l'italiano.
      const formato = regioni.find((r) => r.codice === contesto.globals.formato);
      const regione: Regione = formato ? formato.codice : 'it-IT';
      return (
        <LinguaProvider lingua={lingua}>
          <FormatoProvider regione={regione}>
            <div lang={lingua}>
              <Storia />
            </div>
          </FormatoProvider>
        </LinguaProvider>
      );
    },
  ],
  parameters: {
    controls: { matchers: { date: /Date$/i } },
    viewport: {
      options: {
        stretta: larghezza('Stretta (360 px, sotto sm)', 360),
        sm: larghezza('sm (30 rem)', 480),
        md: larghezza('md (48 rem)', 768),
        lg: larghezza('lg (64 rem)', 1024),
      },
    },
  },
};

export default preview;
