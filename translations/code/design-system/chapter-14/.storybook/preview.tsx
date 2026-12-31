import type { Decorator, Preview } from '@storybook/react-vite';
import '../styles/app.css';
import '../tokens/tokens.css';
import { FormatProvider, LanguageProvider, languages, regions, type Language, type Region } from '../src';

// Time zones for the Storybook toolbar. The empty value is the browser's time zone (the default choice).
const demoTimeZones = [
  { code: '', name: 'Browser time zone' },
  { code: 'Europe/Rome', name: 'Milan (Europe/Rome)' },
  { code: 'Europe/London', name: 'London (Europe/London)' },
  { code: 'America/New_York', name: 'New York (America/New_York)' },
];

// Widths of the Viewport selector: one below the first breakpoint and one for each breakpoint of chapter 5
// (30, 48 and 64 rem, that is 480, 768 and 1024 px with the default font size of 16 px).
const width = (name: string, px: number) => ({
  name,
  styles: { width: `${px}px`, height: '800px' },
  type: 'other' as const,
});

// The toolbar selector chooses theme and brand for all stories. A story can fix them
// with parameters: { theme: 'dark' } or parameters: { brand: 'brand-2' }, and it wins over the toolbar.
// The names of the themes (light, dark) and of the brands are those of the theme in tokens.json; the light
// theme is the default, so it has no data-theme attribute.
const themeDecorator: Decorator = (Story, context) => {
  const theme = context.parameters.theme ?? context.globals.theme;
  const brand = context.parameters.brand ?? context.globals.brand;
  return (
    // The container carries the attributes: the theme variables apply to everything inside it.
    <div
      data-theme={theme === 'dark' ? 'dark' : undefined}
      data-brand={brand === 'brand-2' ? 'brand-2' : undefined}
      className="bg-surface-default text-text-default p-md"
    >
      <Story />
    </div>
  );
};

// The language chosen in the toolbar reaches the components through LanguageProvider; the format and the
// time zone, chosen separately, through FormatProvider. They are three separate choices, as in the application.
const languageDecorator: Decorator = (Story, context) => {
  // The value can also come from the address (?globals=language:de): if it is not a supported
  // language, for example because of a typo, English applies.
  const chosen = languages.find((l) => l.code === context.globals.language);
  const language: Language = chosen ? chosen.code : 'en';
  // The format follows the same logic: an unsupported value falls back to the United States format.
  const format = regions.find((r) => r.code === context.globals.format);
  const region: Region = format ? format.code : 'en-US';
  // The lang attribute on the container: the browser and the screen reader know the language of the text.
  return (
    <LanguageProvider language={language}>
      <FormatProvider region={region} timeZone={context.globals.timeZone || undefined}>
        <div lang={language}>
          <Story />
        </div>
      </FormatProvider>
    </LanguageProvider>
  );
};

// Same CSS as the application: every story appears with the real tokens.
const preview: Preview = {
  // Five selectors in the toolbar: the value reaches every story in context.globals.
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
    // The time zone decides which clock times are shown in: it is separate from the language and the format.
    timeZone: {
      description: 'Time zone in which times are shown',
      toolbar: {
        title: 'Time zone',
        icon: 'clock',
        dynamicTitle: true,
        items: demoTimeZones.map((z) => ({ value: z.code, title: z.name })),
      },
    },
    // The format is separate from the language: region, hours and separators for numbers and dates.
    format: {
      description: 'Format of numbers, dates and times',
      toolbar: {
        title: 'Format',
        icon: 'ruler',
        dynamicTitle: true,
        items: regions.map((r) => ({ value: r.code, title: r.name })),
      },
    },
    theme: {
      description: 'Design system theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
    brand: {
      description: 'Product brand',
      toolbar: {
        title: 'Brand',
        icon: 'component',
        dynamicTitle: true,
        items: [
          { value: 'default', title: 'Default' },
          { value: 'brand-2', title: 'Brand 2' },
        ],
      },
    },
  },
  // The first decorator is closest to the story: language, format and time zone inside, theme and brand outside.
  // The starting values of the selectors. Since Storybook 11 they live here, not in defaultValue inside
  // globalTypes, which was removed.
  initialGlobals: {
    language: 'en',
    timeZone: '',
    format: 'en-US',
    theme: 'light',
    brand: 'default',
  },
  decorators: [languageDecorator, themeDecorator],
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
