// Punto di ingresso del design system: chi usa i componenti importa da qui.
export { Button, type ButtonProps, type ButtonVariant } from './ui/Button';
export { Input } from './ui/Input';
export { Checkbox, type CheckboxProps } from './ui/Checkbox';
export { Card } from './ui/Card';
export { Grid } from './ui/Grid';
export { Table, type Column } from './ui/Table';
export { ComboBox, type ComboOption } from './ui/ComboBox';
// Traduzioni: la lingua è un contesto, i testi arrivano dai dizionari in src/i18n/.
export { LinguaProvider, lingue, useLingua, useTraduttore, type Chiave, type Lingua } from './i18n';
