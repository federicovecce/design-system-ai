import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';

const meta = {
  title: 'Componenti/Card',
  component: Card,
  args: { title: 'Dati personali', level: 2, children: 'Contenuto della scheda.' },
  argTypes: { level: { control: 'inline-radio', options: [2, 3, 4] } },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Predefinita: Story = {};

export const ConAzioni: Story = {
  args: { actions: <button type="button">Modifica</button> },
};

// Titolo molto lungo: deve andare a capo senza uscire dalla scheda.
export const TitoloLungo: Story = {
  args: { title: 'Riepilogo delle informazioni di fatturazione e di spedizione per il cliente' },
};
