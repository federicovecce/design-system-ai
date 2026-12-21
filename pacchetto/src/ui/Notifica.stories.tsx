import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notifica, type NotificaProps } from './Notifica';
import { useTraduttore } from '../i18n';

type Argomenti = {
  tono: NotificaProps['tono'];
  // Quanti ordini ha toccato l'azione. Con zero la regione resta vuota.
  n: number;
};

// Wrapper di storia: sceglie la chiave dal tono e passa il testo al componente Notifica, che non cambia.
function NotificaTradotta({ tono, n }: Argomenti) {
  const { t, plurale } = useTraduttore();
  if (n === 0) return <Notifica tono={tono} />;
  return <Notifica tono={tono}>{tono === 'errore' ? t('elenco.eliminazioneFallita') : plurale('elenco.eliminati', n)}</Notifica>;
}

const meta = {
  title: 'Componenti/Notifica',
  component: NotificaTradotta,
  args: { tono: 'informativo', n: 3 },
  argTypes: {
    tono: { control: 'inline-radio', options: ['informativo', 'errore'] },
    n: { control: 'number' },
  },
} satisfies Meta<typeof NotificaTradotta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Informativo: Story = {};

// Il testo dell'errore è il più lungo: va a capo dentro il riquadro, in ogni lingua.
export const Errore: Story = { args: { tono: 'errore' } };

// Senza testo la regione esiste ma non si vede.
export const Vuota: Story = { args: { n: 0 } };

// Tema scuro: i due toni insieme. Il rosso del testo viene dal tema.
export const TemaScuro: Story = {
  parameters: { tema: 'scuro' },
  render: (args) => (
    <div className="flex flex-col gap-sm">
      <NotificaTradotta tono="informativo" n={args.n} />
      <NotificaTradotta tono="errore" n={args.n} />
    </div>
  ),
};
