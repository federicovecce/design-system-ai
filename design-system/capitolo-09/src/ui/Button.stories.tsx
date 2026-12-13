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
