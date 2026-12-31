import { createContext, useContext, type ReactNode } from 'react';
import { de, en, es, fr, it, type Dictionary, type Messages } from './messages';

// The supported languages. Adding one means adding the dictionary, the entry below
// and its entry in the Storybook selector: the compiler reports what is missing.
export type Language = 'en' | 'it' | 'de' | 'es' | 'fr';

export const languages: { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'it', name: 'Italiano' },
  { code: 'de', name: 'Deutsch' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
];

const dictionaries: Record<Language, Dictionary> = { en, it, de, es, fr };

// A key that does not exist in the English dictionary does not compile.
export type MessageKey = keyof Messages;

// The base name of a plural: every `base.other` key produces `base`.
export type PluralKey = { [K in MessageKey]: K extends `${infer Base}.other` ? Base : never }[MessageKey];

function interpolate(template: string, variables: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(variables[name] ?? `{${name}}`));
}

export function createTranslator(language: Language) {
  const dictionary = dictionaries[language];

  // Returns the text of the chosen language, with the variables replaced.
  function t(key: MessageKey, variables: Record<string, string | number> = {}): string {
    return interpolate(dictionary[key], variables);
  }

  // Chooses the plural form with the rules of the language: in Italian 1 is "one", 0 and 2 are "other".
  function plural(base: PluralKey, n: number): string {
    const category = new Intl.PluralRules(language).select(n);
    // If the language has not written that form, `.other` applies, which always exists.
    const forms: Partial<Record<string, string>> = dictionary;
    const template = forms[`${base}.${category}`] ?? dictionary[`${base}.other` as MessageKey];
    return interpolate(template, { n: new Intl.NumberFormat(language).format(n) });
  }

  return { t, plural, language };
}

export type Translator = ReturnType<typeof createTranslator>;

const LanguageContext = createContext<Language>('en');

// All the components under the provider use the same language. The `lang` attribute on the container
// tells the browser and screen readers which language they are reading.
export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): Language {
  return useContext(LanguageContext);
}

export function useTranslator(): Translator {
  return createTranslator(useLanguage());
}
