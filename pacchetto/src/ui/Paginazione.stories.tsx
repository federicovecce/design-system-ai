import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Paginazione } from './Paginazione';

// Il testo è tradotto dal componente, quindi la storia si vede in ogni lingua.
// La pagina è di stato: la storia parte da una pagina data e reagisce ai pulsanti.
function PaginazioneInterattiva({ paginaIniziale, pagineTotali }: { paginaIniziale: number; pagineTotali: number }) {
  const [pagina, setPagina] = useState(paginaIniziale);
  return <Paginazione pagina={pagina} pagineTotali={pagineTotali} onCambia={setPagina} />;
}

const meta = {
  title: 'Componenti/Paginazione',
  component: PaginazioneInterattiva,
  args: { paginaIniziale: 1, pagineTotali: 5 },
  argTypes: {
    paginaIniziale: { control: 'number' },
    pagineTotali: { control: 'number' },
  },
} satisfies Meta<typeof PaginazioneInterattiva>;

export default meta;
type Story = StoryObj<typeof meta>;

// Prima pagina: il pulsante Precedente è disabilitato.
export const Prima: Story = {};
// Pagina centrale: entrambi i pulsanti sono attivi.
export const Centrale: Story = { args: { paginaIniziale: 3 } };
// Ultima pagina: il pulsante Successiva è disabilitato.
export const Ultima: Story = { args: { paginaIniziale: 5 } };
// Una sola pagina: entrambi i pulsanti sono disabilitati.
export const PaginaUnica: Story = { args: { pagineTotali: 1 } };
// Tema scuro: pulsanti, testo della pagina e focus prendono i ruoli del tema.
export const TemaScuro: Story = { args: { paginaIniziale: 3 }, parameters: { tema: 'scuro' } };
