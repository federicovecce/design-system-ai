import type { Meta, StoryObj } from '@storybook/react-vite';
import { Data } from './Data';
import { comeDataIso, parseDataOraLocale, parseIstanteIso, type DataOraLocale, type IstanteIso } from '../date/iso';

const scadenza = comeDataIso('2026-12-13');
const sanSilvestro = comeDataIso('2026-12-31');
const ordine = parseIstanteIso('2026-12-13T09:30:00Z') as IstanteIso;
const apertura = parseDataOraLocale('2026-12-14T09:00') as DataOraLocale;

// Date fisse, mai "oggi": la storia deve dare lo stesso risultato ogni giorno. Solo la storia
// Istante cambia ancora con il fuso di chi la apre: è il comportamento voluto (capitolo 13).
const meta = {
  title: 'Componenti/Data',
  component: Data,
  args: { tipo: 'giorno', valore: scadenza, stile: 'medio' },
  argTypes: {
    tipo: { control: 'inline-radio', options: ['giorno', 'istante', 'locale'] },
    stile: { control: 'inline-radio', options: ['corto', 'medio', 'esteso'] },
  },
} satisfies Meta<typeof Data>;

export default meta;
type Story = StoryObj<typeof meta>;

// Un giorno di calendario: la scadenza di una fattura.
export const Giorno: Story = {};

export const GiornoEsteso: Story = { args: { stile: 'esteso' } };

// Un istante: l'ordine è stato creato alle 9:30 UTC. Il testo cambia con il fuso scelto nella barra
// (il predefinito è quello del browser).
export const Istante: Story = {
  args: { tipo: 'istante', valore: ordine, stile: 'corto' },
};

// Lo stesso istante nel fuso del luogo dell'evento: a New York sono le 4:30, e il nome del fuso dice da dove.
export const IstanteNelFusoDiNewYork: Story = {
  args: { tipo: 'istante', valore: ordine, stile: 'corto', fuso: 'America/New_York', conFuso: true },
};

// Il giorno di calendario non ha fuso: una scadenza del 13 dicembre resta il 13 dicembre ovunque.
export const GiornoSenzaFuso: Story = { args: { valore: scadenza } };

// Una data e ora locali: il negozio apre alle 9, e resta alle 9 per chiunque la guardi.
export const OraLocale: Story = {
  args: { tipo: 'locale', valore: apertura, stile: 'medio' },
};

// San Silvestro: l'ultimo giorno dell'anno, dove uno spostamento di un giorno cambia anche l'anno.
export const FineAnno: Story = { args: { valore: sanSilvestro } };

// Nel tema scuro: Data non ha colori propri, eredita il testo del contenitore. La storia lo verifica:
// con il tema scuro la data deve essere chiara sul fondo scuro, senza una riga di CSS in più.
export const IstanteTemaScuro: Story = {
  parameters: { tema: 'scuro' },
  args: { tipo: 'istante', valore: ordine, stile: 'corto', fuso: 'America/New_York', conFuso: true },
};
