import type { Meta, StoryObj } from '@storybook/react-vite';
import { Data } from './Data';
import { comeDataIso, type IstanteIso } from '../date/iso';

const scadenza = comeDataIso('2026-12-13');
const capodanno = comeDataIso('2026-12-31');
const ordine = '2026-12-13T08:00:00Z' as IstanteIso;

// Date fisse, mai "oggi": la storia deve dare lo stesso risultato ogni giorno.
const meta = {
  title: 'Componenti/Data',
  component: Data,
  args: { tipo: 'giorno', valore: scadenza, stile: 'medio' },
  argTypes: {
    tipo: { control: 'inline-radio', options: ['giorno', 'istante'] },
    stile: { control: 'inline-radio', options: ['corto', 'medio', 'esteso'] },
  },
} satisfies Meta<typeof Data>;

export default meta;
type Story = StoryObj<typeof meta>;

// Un giorno di calendario: la scadenza di una fattura.
export const Giorno: Story = {};

export const GiornoEsteso: Story = { args: { stile: 'esteso' } };

// Un istante: l'ordine è stato creato alle 8:00 UTC. Il testo cambia con il fuso scelto nella barra
// (il predefinito è quello del browser).
export const Istante: Story = {
  args: { tipo: 'istante', valore: ordine, stile: 'corto' },
};

// Lo stesso istante nel fuso del luogo dell'evento: a New York sono le 3:00, e il nome del fuso dice da dove.
export const IstanteNelFusoDiNewYork: Story = {
  args: { tipo: 'istante', valore: ordine, stile: 'corto', fuso: 'America/New_York', conFuso: true },
};

// Il giorno di calendario non ha fuso: una scadenza del 13 dicembre resta il 13 dicembre ovunque.
export const GiornoSenzaFuso: Story = { args: { valore: scadenza } };

// Il capodanno: il giorno successivo a un 31 dicembre non deve spostarsi.
export const FineAnno: Story = { args: { valore: capodanno } };
