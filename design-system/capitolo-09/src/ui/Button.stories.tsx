import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

// Una storia per variante e per stato. Il controllo "variant" cambia l'aspetto dal pannello.
const meta = {
  title: 'Componenti/Button',
  component: Button,
  args: { children: 'Salva', variant: 'primary' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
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
