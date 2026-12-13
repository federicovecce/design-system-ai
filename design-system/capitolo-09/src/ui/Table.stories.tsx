import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table, type Column } from './Table';

type Ordine = { id: string; cliente: string; stato: string; totale: number };

const ordini: Ordine[] = [
  { id: '1042', cliente: 'Rossi Srl', stato: 'Spedito', totale: 249 },
  { id: '1043', cliente: 'Bianchi', stato: 'In preparazione', totale: 38.5 },
  { id: '1044', cliente: 'Verdi SpA', stato: 'Da confermare', totale: 1120 },
];

const colonne: Column<Ordine>[] = [
  { key: 'id', header: 'Ordine' },
  { key: 'cliente', header: 'Cliente' },
  { key: 'stato', header: 'Stato' },
  { key: 'totale', header: 'Totale', align: 'end', render: (o) => `${o.totale.toFixed(2)} €` },
];

const meta = {
  title: 'Componenti/Table',
  component: Table,
  args: { caption: 'Ordini recenti', columns: colonne, rows: ordini, getRowKey: (o: Ordine) => o.id },
} satisfies Meta<typeof Table<Ordine>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Predefinita: Story = {};

// Nessun dato: la tabella resta leggibile e dice che non c'è niente.
export const SenzaDati: Story = { args: { rows: [] } };

// Molte righe: la storia verifica lo scorrimento e l'ordinamento.
export const MoltePagine: Story = {
  args: {
    rows: Array.from({ length: 40 }, (_, i) => ({
      id: String(1000 + i),
      cliente: `Cliente ${i + 1}`,
      stato: i % 2 ? 'Spedito' : 'Da confermare',
      totale: 10 + i * 7.5,
    })),
  },
};
