// Punto di ingresso del design system: chi usa i componenti importa da qui.
export { Button, type ButtonProps, type ButtonVariant } from './ui/Button';
export { Input } from './ui/Input';
export { Checkbox, type CheckboxProps } from './ui/Checkbox';
export { Card } from './ui/Card';
export { Grid } from './ui/Grid';
export { Table, type Column } from './ui/Table';
export { ComboBox, type ComboOption } from './ui/ComboBox';
// Date: il valore nei dati è ISO (capitolo 12); il testo per la persona passa dal componente Data.
export { Data, type DataProps } from './ui/Data';
export {
  parseDataIso, comeDataIso, dataIsoDaDate, dateDaDataIso, oggi,
  parseIstanteIso, parseDataOraLocale, dateDaDataOraLocale,
  type DataIso, type IstanteIso, type DataOraLocale,
} from './date/iso';
// Fusi orari (capitolo 13): l'istante si salva in UTC, il fuso decide come si mostra.
export {
  fusoDelBrowser,
  fusoCanonico,
  fusoValido,
  fusiDisponibili,
  giornoNelFuso,
  dataEOraNelFuso,
  scostamentoDi,
  esitoOra,
  istanteDaOra,
  istanteDaOraSpostata,
  intervalloGiornoNelFuso,
  stessaOraDomani,
  prossimeOccorrenze,
  type Fuso,
  type RegolaRicorrenza,
} from './date/fusi';
// Traduzioni: la lingua è un contesto, i testi arrivano dai dizionari in src/i18n/.
export { LinguaProvider, lingue, useLingua, useTraduttore, type Chiave, type Lingua } from './i18n';
// Formati: regione, ore e valuta sono preferenze dell'utente, separate dalla lingua dei testi.
export {
  FormatoProvider,
  useFormati,
  usePreferenzeFormato,
} from './i18n';
export {
  regioni,
  preferenzeDi,
  leggiNumero,
  leggiData,
  normalizzaPerRicerca,
  type Formatori,
  type Preferenze,
  type Regione,
  type Ora,
  type FormaNomeFuso,
  type PrimoGiorno,
} from './i18n/formati';
// Componenti aggiunti nella versione 1.1.0: paginazione, segnaposto di caricamento, notifica e dialogo di conferma.
export { Paginazione, type PaginazioneProps } from './ui/Paginazione';
export { Caricamento } from './ui/Caricamento';
export { Notifica, type NotificaProps } from './ui/Notifica';
export { Dialogo, type DialogoProps } from './ui/Dialogo';
// Componente aggiunto nella versione 1.3.0: la navigazione principale in una barra laterale.
export { BarraLaterale, type BarraLateraleProps, type VoceNavigazione } from './ui/BarraLaterale';
// Componente aggiunto nella versione 1.4.0: la testata con il marchio e la sessione.
export { BarraSuperiore, type BarraSuperioreProps, type UtenteCollegato } from './ui/BarraSuperiore';
