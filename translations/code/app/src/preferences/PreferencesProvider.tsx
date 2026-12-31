// The user's preferences (language, format, clock, time zone, theme) and the providers that apply them.
// The language of the texts and the format are two separate choices: changing one does not change the other
// (rule 17). The theme is an attribute of the document that the CSS reads (rule 13).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  FormatProvider,
  LanguageProvider,
  availableTimeZones,
  browserTimeZone,
  languages,
  regions,
  type Language,
  type HourCycle,
  type Region,
} from '@federicovecce/design-system';
import { readChoice, type Allowed, type Choice } from './storage';

// The same key, and the same JSON, are read by the script in index.html, which writes data-theme
// before React starts (step C12): if you change the key or the theme values, change them there too.
const STORAGE_KEY = 'orders.preferences';

const ALLOWED: Allowed = {
  language: languages.map((l) => l.code),
  region: regions.map((r) => r.code),
  hourCycle: ['12', '24'],
  timeZone: availableTimeZones(),
  theme: ['light', 'dark'],
};

// Without a saved choice the theme follows the system preference, like the script in index.html.
function systemTheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const DEFAULTS: Choice = {
  language: 'en',
  region: 'en-US',
  hourCycle: '12',
  timeZone: browserTimeZone(),
  theme: systemTheme(),
};

// The browser can block local storage (private mode, full storage): in that case
// the choice lasts only for this visit.
function readStorage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStorage(text: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, text);
  } catch {
    // Nothing saved: the choice stays active for this visit.
  }
}

type PreferencesValue = {
  choice: Choice;
  update: (partial: Partial<Choice>) => void;
};

const Context = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<Choice>(() => readChoice(readStorage(), DEFAULTS, ALLOWED));

  useEffect(() => {
    writeStorage(JSON.stringify(choice));
    document.documentElement.dataset.theme = choice.theme;
    // The language of the page follows that of the texts: the screen reader chooses the pronunciation from here
    // (WCAG 3.1.1). index.html starts with lang="en", the default language.
    document.documentElement.lang = choice.language;
  }, [choice]);

  const update = useCallback((partial: Partial<Choice>) => {
    setChoice((before) => ({ ...before, ...partial }));
  }, []);

  const value = useMemo(() => ({ choice, update }), [choice, update]);

  // The values are already checked by readChoice and by the fields of the page, which is why the cast
  // to the package types is safe.
  return (
    <Context.Provider value={value}>
      <LanguageProvider language={choice.language as Language}>
        <FormatProvider region={choice.region as Region} hourCycle={choice.hourCycle as HourCycle} timeZone={choice.timeZone}>
          {children}
        </FormatProvider>
      </LanguageProvider>
    </Context.Provider>
  );
}

export function usePreferences(): PreferencesValue {
  const value = useContext(Context);
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider');
  return value;
}
