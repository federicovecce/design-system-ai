import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table, type Column } from './Table';
import { Checkbox } from './Checkbox';
import { useFormati, useTraduttore } from '../i18n';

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

// Colonna con casella nell'intestazione: sortable false, così nessun pulsante di ordinamento la avvolge.
// La casella "seleziona tutti" è indeterminata quando solo alcune righe sono scelte.
// I testi nuovi di questa storia passano dalle chiavi; il resto del file non è ancora convertito.
function ElencoConSelezione() {
  const { t } = useTraduttore();
  const [scelti, setScelti] = useState<string[]>(['1043']);
  const tutti = scelti.length === ordini.length;
  const alcuni = scelti.length > 0 && !tutti;

  const colonneSelezione: Column<Ordine>[] = [
    {
      key: 'id',
      sortable: false,
      header: (
        <Checkbox
          label={t('selezione.tutti')}
          checked={tutti}
          indeterminate={alcuni}
          onChange={(e) => setScelti(e.target.checked ? ordini.map((o) => o.id) : [])}
        />
      ),
      render: (o) => (
        <Checkbox
          label={o.id}
          checked={scelti.includes(o.id)}
          onChange={(e) =>
            setScelti((prev) => (e.target.checked ? [...prev, o.id] : prev.filter((v) => v !== o.id)))
          }
        />
      ),
    },
    ...colonne.slice(1),
  ];

  return (
    <Table
      caption={t('elenco.didascalia', { n: ordini.length })}
      columns={colonneSelezione}
      rows={ordini}
      getRowKey={(o) => o.id}
    />
  );
}

export const ConSelezione: Story = {
  render: () => <ElencoConSelezione />,
};

export const ConSelezioneTemaScuro: Story = {
  parameters: { tema: 'scuro' },
  render: () => <ElencoConSelezione />,
};
