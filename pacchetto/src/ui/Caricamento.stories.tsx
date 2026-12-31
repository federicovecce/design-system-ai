import type { Meta, StoryObj } from '@storybook/react-vite';
import { Caricamento } from './Caricamento';

const meta = {
  title: 'Componenti/Caricamento',
  component: Caricamento,
} satisfies Meta<typeof Caricamento>;

export default meta;
type Story = StoryObj<typeof meta>;

// Segnaposto mentre la schermata carica i dati: il testo è letto dallo screen reader.
export const InCorso: Story = {};
// Tema scuro: il segnaposto resta visibile sul fondo scuro.
export const TemaScuro: Story = { parameters: { tema: 'scuro' } };
