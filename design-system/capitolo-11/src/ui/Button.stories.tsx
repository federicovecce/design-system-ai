import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

// Una storia per variante e per stato.
// I controlli sono dichiarati in argTypes: con TypeScript 7 Storybook non legge i tipi del componente
// e, senza questa lista, il pannello Controls mostrerebbe solo gli argomenti scritti in args.
const meta = {
  title: 'Componenti/Button',
  component: Button,
  args: { children: 'Salva', variant: 'primary', disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
    children: { control: 'text' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primario: Story = {};

export const Secondario: Story = { args: { variant: 'secondary', children: 'Annulla' } };

export const Pericolo: Story = { args: { variant: 'danger', children: 'Elimina' } };

export const Disabilitato: Story = { args: { disabled: true } };

export const SoloIcona: Story = {
  args: {
    iconOnly: true,
    'aria-label': 'Chiudi',
    children: <span aria-hidden="true">×</span>,
    variant: 'secondary',
  },
};

// Testo lungo: il pulsante non deve rompere il layout.
export const TestoLungo: Story = {
  args: { children: 'Invia la richiesta di rimborso al servizio clienti' },
};

// Le tre varianti insieme, con e senza il tema scuro. La storia fissa il tema con parameters,
// così il confronto resta anche se il selettore della barra è su un altro tema.
function Varianti() {
  return (
    <div className="flex flex-wrap items-center gap-md">
      <Button variant="primary">Salva</Button>
      <Button variant="secondary">Annulla</Button>
      <Button variant="danger">Elimina</Button>
      <Button variant="primary" disabled>
        Non disponibile
      </Button>
    </div>
  );
}

export const VariantiTemaChiaro: Story = {
  parameters: { tema: 'chiaro' },
  render: () => <Varianti />,
};

export const VariantiTemaScuro: Story = {
  parameters: { tema: 'scuro' },
  render: () => <Varianti />,
};

// Il secondo marchio cambia solo il colore dell'azione principale: le altre varianti restano uguali.
export const PrimarioMarchioDue: Story = {
  parameters: { marchio: 'marchio-2' },
  args: { children: 'Apri il conto' },
};

// Marchio 2 nel tema scuro: i due assi insieme. Il colore dell'azione viene dal marchio,
// superfici, testi e focus dal tema.
export const VariantiMarchioDueTemaScuro: Story = {
  parameters: { tema: 'scuro', marchio: 'marchio-2' },
  render: () => <Varianti />,
};
