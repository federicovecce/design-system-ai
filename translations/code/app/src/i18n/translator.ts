// A single translator for the application: it accepts the keys of the package and those
// of the application dictionary (app-en/it/de/es/fr.json). An application key
// takes precedence; check-texts.mjs reports collisions with the package.
import { useLanguage, useTranslator, type Language, type MessageKey as PackageMessageKey } from '@federicovecce/design-system';
import en from './app-en.json';
import it from './app-it.json';
import de from './app-de.json';
import es from './app-es.json';
import fr from './app-fr.json';

// The keys are decided by English, the source language.
const dictionaries: Record<Language, Record<string, string>> = { en, it, de, es, fr };
export type AppMessageKey = keyof typeof en;
export type MessageKey = PackageMessageKey | AppMessageKey;

export function useAppTranslator() {
  const language = useLanguage();
  const pkg = useTranslator();
  const app = dictionaries[language];

  function t(key: MessageKey, variables?: Record<string, string | number>): string {
    if (key in app) {
      const text = app[key];
      if (!variables) return text;
      return text.replace(/\{(\w+)\}/g, (_, name: string) => String(variables[name] ?? `{${name}}`));
    }
    return pkg.t(key as PackageMessageKey, variables);
  }

  return { t, language };
}
