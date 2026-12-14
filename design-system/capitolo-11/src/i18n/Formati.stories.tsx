import type { Meta, StoryObj } from '@storybook/react-vite';
import { useFormati, useTraduttore } from './index';

// Testi con variabili e plurali (dalla lingua) e dati formattati (dalle preferenze di formato):
// due scelte diverse, che il selettore Lingua e il selettore Formato di Storybook cambiano da sole.
function Formati({ n }: { n: number }) {
  const { t, plurale } = useTraduttore();
  const f = useFormati();
  const data = new Date(2026, 11, 13, 17, 5);
  const ieri = new Date(2026, 11, 12, 9, 0);
  return (
    <dl>
      <dt>{t('formato.ordini')}</dt>
      <dd>{plurale('ordini', n)}</dd>
      <dt>{t('formato.numero')}</dt>
      <dd>{f.numero(1234567.891, 2)}</dd>
      <dt>{t('formato.importo')}</dt>
      <dd>{f.importo(1120)}</dd>
      <dt>{t('formato.percentuale')}</dt>
      <dd>{f.percentuale(0.125)}</dd>
      <dt>{t('formato.data')}</dt>
      <dd>{f.data(data)}</dd>
      <dt>{t('formato.ora')}</dt>
      <dd>{f.ora(data)}</dd>
      <dt>{t('formato.relativo')}</dt>
      <dd>{f.tempoRelativo(ieri, data)}</dd>
    </dl>
  );
}

const meta = {
  title: 'Traduzioni/Formati',
  component: Formati,
  args: { n: 1 },
  argTypes: { n: { control: { type: 'number', min: 0 } } },
} satisfies Meta<typeof Formati>;

export default meta;
type Story = StoryObj<typeof meta>;

export const UnOrdine: Story = {};

export const PiuOrdini: Story = { args: { n: 3 } };

export const Nessuno: Story = { args: { n: 0 } };

// La stessa lingua italiana con il formato degli Stati Uniti: 12 ore, punto decimale, dollari nel dato.
export const FormatoStatiUniti: Story = { globals: { formato: 'en-US' } };

// Lingua tedesca, formato tedesco: la lingua decide i testi, il formato decide i numeri.
export const LinguaETedesco: Story = { globals: { lingua: 'de', formato: 'de-DE' } };
