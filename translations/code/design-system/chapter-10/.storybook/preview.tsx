import type { Preview } from '@storybook/react-vite';
import '../styles/app.css';
import '../tokens/tokens.css';
import { LanguageProvider, languages, type Language } from '../src';

// Widths of the Viewport selector: one below the first breakpoint and one for each breakpoint of chapter 5
// (30, 48 and 64 rem, that is 480, 768 and 1024 px with the default font size of 16 px).
const width = (name: string, px: number) => ({
  name,
  styles: { width: `${px}px`, height: '800px' },
  type: 'other' as const,
});

// Same CSS as the application: every story appears with the real tokens.
const preview: Preview = {
  // Language selector in the toolbar: the value reaches every story in context.globals.
  globalTypes: {
    language: {
      description: 'Language of the texts',
      toolbar: {
        title: 'Language',
        icon: 'globe',
        dynamicTitle: true,
        items: languages.map((l) => ({ value: l.code, title: l.name })),
      },
    },
  },
  // The starting values of the selectors. Since Storybook 11 they live here, not in defaultValue inside
  // globalTypes, which was removed.
  initialGlobals: {
    language: 'en',
  },
  decorators: [
    (Story, context) => {
      // The value can also come from the address (?globals=language:de): if it is not a supported
      // language, for example because of a typo, English applies.
      const chosen = languages.find((l) => l.code === context.globals.language);
      const language: Language = chosen ? chosen.code : 'en';
      // The lang attribute on the container: the browser and the screen reader know the language of the text.
      return (
        <LanguageProvider language={language}>
          <div lang={language}>
            <Story />
          </div>
        </LanguageProvider>
      );
    },
  ],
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
