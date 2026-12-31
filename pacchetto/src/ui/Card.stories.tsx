import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { Card } from './Card';
import { useTraduttore } from '../i18n';

const meta = {
  title: 'Componenti/Card',
  component: Card,
  args: { title: 'Dati personali', level: 2, children: 'Contenuto della scheda.' },
  argTypes: {
    title: { control: 'text' },
    level: { control: 'inline-radio', options: [2, 3, 4] },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Predefinita: Story = {};

// Le azioni sono componenti del sistema, come in una pagina vera.
export const ConAzioni: Story = {
  args: { actions: <Button variant="secondary">Modifica</Button> },
};

// Titolo molto lungo: deve andare a capo senza uscire dalla scheda.
export const TitoloLungo: Story = {
  args: { title: 'Riepilogo delle informazioni di fatturazione e di spedizione per il cliente' },
};

// Tono pericolo: la conferma di un'azione distruttiva. Il bordo cambia; i testi arrivano tradotti.
function CardPericolo() {
  const { t, plurale } = useTraduttore();
  return (
    <Card
      title={t('elenco.confermaTitolo')}
      tono="pericolo"
      actions={<Button variant="danger">{plurale('elenco.confermaElimina', 1)}</Button>}
    >
      {plurale('elenco.confermaTesto', 1)}
    </Card>
  );
}

export const Pericolo: Story = {
  render: () => <CardPericolo />,
};

// Tema scuro: la scheda legge gli stessi ruoli, con i valori del tema. Il tema è fissato con parameters.
export const TemaScuro: Story = {
  parameters: { tema: 'scuro' },
  args: { actions: <Button variant="secondary">Modifica</Button> },
};
