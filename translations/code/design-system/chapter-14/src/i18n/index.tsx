import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFormatters, preferencesFor, type Formatters, type Preferences, type Region } from './formats';
import { createTranslator, type Language, type Translator } from './translator';

export { createTranslator, languages, type MessageKey, type PluralKey, type Language, type Translator } from './translator';

const LanguageContext = createContext<Language>('en');

// All the components under the provider use the same language. The `lang` attribute on the container
// tells the browser and screen readers which language they are reading.
export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): Language {
  return useContext(LanguageContext);
}

// The translator also reads the format, if there is a FormatProvider: the number inside a plural is
// written with the user's region, like every other number. Without a provider it follows the language.
export function useTranslator(): Translator {
  const language = useLanguage();
  const region = useContext(RegionContext);
  return useMemo(() => createTranslator(language, region ?? undefined), [language, region]);
}

// The format preferences (region, hours, currency, first day) are a separate context: the language
// does not decide them. A user can read the texts in English and see dates and amounts from Milan.
const FormatContext = createContext<Preferences>(preferencesFor('en-US'));
// The region of the FormatProvider, or null if there is no provider: the translator needs it to
// tell "no format chosen" apart from the default value.
const RegionContext = createContext<Region | null>(null);

// Missing preferences come from the region's defaults. The provider creates the
// formatters once per change of preferences, not for every row.
// The time zone (optional) is the one in which times are shown: without it, the browser's time zone applies.
export function FormatProvider({
  region,
  hourCycle,
  currency,
  firstDay,
  timeZone,
  children,
}: {
  region: Region;
  hourCycle?: Preferences['hourCycle'];
  currency?: string;
  firstDay?: Preferences['firstDay'];
  timeZone?: string;
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({
      ...preferencesFor(region),
      ...(hourCycle && { hourCycle }),
      ...(currency && { currency }),
      ...(firstDay && { firstDay }),
      ...(timeZone && { timeZone }),
    }),
    [region, hourCycle, currency, firstDay, timeZone],
  );
  return (
    <FormatContext.Provider value={value}>
      <RegionContext.Provider value={value.region}>{children}</RegionContext.Provider>
    </FormatContext.Provider>
  );
}

export function useFormatPreferences(): Preferences {
  return useContext(FormatContext);
}

// The formatters of the current preferences: numbers, amounts, dates, times and comparison for sorting.
export function useFormatters(): Formatters {
  const preferences = useContext(FormatContext);
  return useMemo(() => createFormatters(preferences), [preferences]);
}
