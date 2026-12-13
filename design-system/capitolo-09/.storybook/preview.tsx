import type { Preview } from '@storybook/react-vite';
import '../styles/app.css';
import '../tokens/tokens.css';

// Stesso CSS dell'applicazione: ogni storia appare con i token reali.
const preview: Preview = {
  parameters: {
    controls: { matchers: { date: /Date$/i } },
  },
};

export default preview;
