import type { Preview } from '@storybook/react-vite';
import '../styles/app.css';
import '../tokens/tokens.css';

// Widths of the Viewport selector: one below the first breakpoint and one for each breakpoint of chapter 5
// (30, 48 and 64 rem, that is 480, 768 and 1024 px with the default font size of 16 px).
const width = (name: string, px: number) => ({
  name,
  styles: { width: `${px}px`, height: '800px' },
  type: 'other' as const,
});

// Same CSS as the application: every story appears with the real tokens.
const preview: Preview = {
  parameters: {
    controls: { matchers: { date: /Date$/i } },
    viewport: {
      options: {
        narrow: width('Narrow (360 px, below sm)', 360),
        sm: width('sm (30 rem)', 480),
        md: width('md (48 rem)', 768),
        lg: width('lg (64 rem)', 1024),
      },
    },
  },
};

export default preview;
