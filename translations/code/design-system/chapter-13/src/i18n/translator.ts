import { de, en, es, fr, it, type Dictionary, type Messages } from './messages.ts';
import type { Region } from './formats.ts';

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

// The translator of a language. The region, if present, decides how the number inside a
// plural is written: "1.234 orders found." for someone who reads in English with the Italian format. Without a region,
// the number follows the language of the texts.
export function createTranslator(language: Language, region?: Region) {
  const dictionary = dictionaries[language];
  // The plural rules depend on the language, the writing of the number on the format.
  // They are created once per translator, not on every call.
  const pluralRules = new Intl.PluralRules(language);
  const numbers = new Intl.NumberFormat(region ?? language);

  // Returns the text of the chosen language, with the variables replaced.
  function t(key: MessageKey, variables: Record<string, string | number> = {}): string {
    return interpolate(dictionary[key], variables);
  }

  // Chooses the plural form with the rules of the language: in Italian 1 is "one", 0 and 2 are "other".
  function plural(base: PluralKey, n: number): string {
    const category = pluralRules.select(n);
    // If the language has not written that form, `.other` applies, which always exists.
    const forms: Partial<Record<string, string>> = dictionary;
    const template = forms[`${base}.${category}`] ?? dictionary[`${base}.other` as MessageKey];
    return interpolate(template, { n: numbers.format(n) });
  }

  return { t, plural, language };
}

export type Translator = ReturnType<typeof createTranslator>;
