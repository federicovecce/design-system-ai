// Entry point of the design system: code that uses the components imports from here.
export { Button, type ButtonProps, type ButtonVariant } from './ui/Button';
export { Input } from './ui/Input';
export { Card } from './ui/Card';
export { Grid } from './ui/Grid';
export { Table, type Column } from './ui/Table';
export { ComboBox, type ComboOption } from './ui/ComboBox';
// Translations: the language is a context, the texts come from the dictionaries in src/i18n/.
export { LanguageProvider, languages, useLanguage, useTranslator, type MessageKey, type Language } from './i18n';
// Formats: region, hours and currency are user preferences, separate from the language of the texts.
export {
  FormatProvider,
  useFormatters,
  useFormatPreferences,
} from './i18n';
export {
  regions,
  preferencesFor,
  parseNumber,
  parseDate,
  normalizeForSearch,
  type Formatters,
  type Preferences,
  type Region,
  type HourCycle,
  type FirstDay,
} from './i18n/formats';
