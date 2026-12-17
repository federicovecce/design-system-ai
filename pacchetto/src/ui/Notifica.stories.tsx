import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notifica } from './Notifica';
import { useTraduttore, type Chiave } from '../i18n';

// Il messaggio arriva come chiave e viene tradotto nella storia, come per Button.
const chiaviEsito: Chiave[] = ['azione.salva', 'azione.elimina'];

function NotificaTradotta({ tono, chiave }: { tono: 'informativo' | 'errore'; chiave: Chiave }) {
  const { t } = useTraduttore();
  return <Notifica tono={tono}>{t(chiave)}</Notifica>;
}

const meta = {
  title: 'Componenti/Notifica',
  component: NotificaTradotta,
  args: { tono: 'informativo', chiave: 'azione.salva' },
  argTypes: {
    tono: { control: 'inline-radio', options: ['informativo', 'errore'] },
    chiave: { control: 'select', options: chiaviEsito },
  },
} satisfies Meta<typeof NotificaTradotta>;

export default meta;
type Story = StoryObj<typeof meta>;

// Esito positivo: letto quando lo screen reader ha tempo.
export const Informativo: Story = {};
// Esito negativo: letto subito, con il testo e il bordo che lo distinguono.
export const Errore: Story = { args: { tono: 'errore', chiave: 'azione.elimina' } };

// Vuota: la regione esiste prima dell'esito, così lo screen reader legge il testo quando arriva.
// Non si vede, ma resta nella pagina con il suo ruolo.
export const Vuota: Story = { render: () => <Notifica tono="informativo" /> };
