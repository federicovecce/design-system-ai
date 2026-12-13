import type { Decorator, Preview } from '@storybook/react-vite';
import '../styles/app.css';
import '../tokens/tokens.css';

// Larghezze del selettore Viewport: una sotto la prima soglia e una per ogni soglia del capitolo 5
// (30, 48 e 64 rem, cioè 480, 768 e 1024 px con il carattere predefinito di 16 px).
const larghezza = (nome: string, px: number) => ({
  name: nome,
  styles: { width: `${px}px`, height: '800px' },
  type: 'other' as const,
});

// Il selettore della barra sceglie tema e marchio per tutte le storie. Una storia può fissarli
// con parameters: { tema: 'scuro' } o parameters: { marchio: 'marchio-2' }, e vince sulla barra.
// I nomi dei temi (chiaro, scuro) e dei marchi sono quelli del tema in tokens.json; il tema
// chiaro è il predefinito, quindi non ha un attributo data-theme.
const decoratoreTema: Decorator = (Story, context) => {
  const tema = context.parameters.tema ?? context.globals.tema;
  const marchio = context.parameters.marchio ?? context.globals.marchio;
  return (
    // Il contenitore porta gli attributi: le variabili del tema valgono per tutto ciò che sta dentro.
    <div
      data-theme={tema === 'scuro' ? 'dark' : undefined}
      data-brand={marchio === 'marchio-2' ? 'marchio-2' : undefined}
      className="bg-surface-default text-text-default p-md"
    >
      <Story />
    </div>
  );
};

// Stesso CSS dell'applicazione: ogni storia appare con i token reali.
const preview: Preview = {
  globalTypes: {
    tema: {
      description: 'Tema del design system',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'chiaro', title: 'Chiaro' },
          { value: 'scuro', title: 'Scuro' },
        ],
      },
    },
    marchio: {
      description: 'Marchio del prodotto',
      toolbar: {
        title: 'Marchio',
        icon: 'component',
        dynamicTitle: true,
        items: [
          { value: 'predefinito', title: 'Predefinito' },
          { value: 'marchio-2', title: 'Marchio 2' },
        ],
      },
    },
  },
  initialGlobals: { tema: 'chiaro', marchio: 'predefinito' },
  decorators: [decoratoreTema],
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
