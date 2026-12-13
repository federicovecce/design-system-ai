import type { Meta, StoryObj } from '@storybook/react-vite';
import { Data } from './Data';
import { comeDataIso, type IstanteIso } from '../date/iso';

const scadenza = comeDataIso('2026-12-13');
const capodanno = comeDataIso('2026-12-31');
const ordine = '2026-12-13T09:30:00Z' as IstanteIso;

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

// Un istante: l'ordine è stato creato alle 9:30 UTC. Il testo cambia con il fuso dell'utente.
export const Istante: Story = {
  args: { tipo: 'istante', valore: ordine, stile: 'corto' },
};

// Il capodanno: il giorno successivo a un 31 dicembre non deve spostarsi.
export const FineAnno: Story = { args: { valore: capodanno } };
