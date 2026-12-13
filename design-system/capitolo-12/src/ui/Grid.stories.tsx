import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { Grid } from './Grid';

// Una card d'esempio per ogni ordine: la griglia si vede solo con contenuti veri dentro.
function ordini(quanti: number) {
  return Array.from({ length: quanti }, (_, i) => (
    <Card key={i} title={`Ordine n. ${1042 + i}`} level={3}>
      {i % 2 ? 'Spedito.' : 'In preparazione.'}
    </Card>
  ));
}

// Grid non ha varianti: la larghezza minima di colonna è un token.
// Le storie cambiano il contenuto; la larghezza si prova con il selettore Viewport.
const meta = {
  title: 'Componenti/Grid',
  component: Grid,
  args: { children: ordini(3) },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Predefinita: Story = {};

// Molte voci: le colonne si riempiono e le righe vanno a capo.
export const MolteVoci: Story = { args: { children: ordini(12) } };

// Contenuti di altezza diversa: le celle di una riga hanno tutte l'altezza della più alta,
// ma ogni card resta alta quanto il suo testo, quindi i bordi in fondo non si allineano.
// La storia rende visibile il comportamento: cambiarlo è una modifica del componente, da chiedere.
export const AltezzeDiverse: Story = {
  args: {
    children: [
      <Card key="a" title="Ordine n. 1042" level={3}>
        Spedito.
      </Card>,
      <Card key="b" title="Ordine n. 1043" level={3}>
        In preparazione. Il corriere ritira il pacco domani mattina; la consegna è prevista entro
        giovedì, salvo ritardi dovuti al maltempo.
      </Card>,
      <Card key="c" title="Ordine n. 1044 con un titolo che va a capo su due righe" level={3}>
        Da confermare.
      </Card>,
    ],
  },
};

// Tema scuro: bordi e superfici delle card nella griglia.
export const TemaScuro: Story = { parameters: { tema: 'scuro' } };
