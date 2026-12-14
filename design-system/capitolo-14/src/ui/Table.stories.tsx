import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table, type Column } from './Table';
import { useFormati } from '../i18n';

type Ordine = { id: string; cliente: string; stato: string; totale: number };

const ordini: Ordine[] = [
  { id: '1042', cliente: 'Rossi Srl', stato: 'Spedito', totale: 249 },
  { id: '1043', cliente: 'Bianchi', stato: 'In preparazione', totale: 38.5 },
  { id: '1044', cliente: 'Verdi SpA', stato: 'Da confermare', totale: 1120 },
];

// L'importo segue le preferenze di formato dell'utente (il selettore Formato di Storybook),
// e la valuta è quella del dato. Il componente usa il formattatore del contesto, non una chiamata diretta.
function Importo({ valore }: { valore: number }) {
  return <>{useFormati().importo(valore, 'EUR')}</>;
}

const colonne: Column<Ordine>[] = [
  { key: 'id', header: 'Ordine' },
  { key: 'cliente', header: 'Cliente' },
  { key: 'stato', header: 'Stato' },
  { key: 'totale', header: 'Totale', align: 'end', render: (o) => <Importo valore={o.totale} /> },
];

const meta = {
  title: 'Componenti/Table',
  component: Table,
  args: { caption: 'Ordini recenti', columns: colonne, rows: ordini, getRowKey: (o: Ordine) => o.id },
  argTypes: { caption: { control: 'text' } },
} satisfies Meta<typeof Table<Ordine>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Predefinita: Story = {};

// Nessun dato: oggi la tabella mostra solo le intestazioni, senza un messaggio.
// La storia rende visibile il limite: uno stato vuoto va chiesto come proprietà nuova (regola 10).
export const SenzaDati: Story = { args: { rows: [] } };

// Molte righe: la storia verifica lo scorrimento e l'ordinamento con più dati.
export const MolteRighe: Story = {
  args: {
    rows: Array.from({ length: 40 }, (_, i) => ({
      id: String(1000 + i),
      cliente: `Cliente ${i + 1}`,
      stato: i % 2 ? 'Spedito' : 'Da confermare',
      totale: 10 + i * 7.5,
    })),
  },
};

// Tema scuro: intestazioni, righe e bordi con i valori del tema.
export const TemaScuro: Story = { parameters: { tema: 'scuro' } };
