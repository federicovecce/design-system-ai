import type { Preview } from '@storybook/react-vite';
import '../styles/app.css';
import '../tokens/tokens.css';

// Larghezze del selettore Viewport: una sotto la prima soglia e una per ogni soglia del capitolo 5
// (30, 48 e 64 rem, cioè 480, 768 e 1024 px con il carattere predefinito di 16 px).
const larghezza = (nome: string, px: number) => ({
  name: nome,
  styles: { width: `${px}px`, height: '800px' },
  type: 'other' as const,
});

// Stesso CSS dell'applicazione: ogni storia appare con i token reali.
const preview: Preview = {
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
