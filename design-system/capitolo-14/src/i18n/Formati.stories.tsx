import type { Meta, StoryObj } from '@storybook/react-vite';
import { useTraduttore } from './index';

// Testi con variabili, plurali, date e valute: ciascuno formato dalla lingua scelta, mai scritto a mano.
function Formati({ n }: { n: number }) {
  const { t, plurale, lingua } = useTraduttore();
  const data = new Date(2026, 11, 13);
  return (
    <dl>
      <dt>{t('formato.ordini')}</dt>
      <dd>{plurale('ordini', n)}</dd>
      <dt>{t('formato.data')}</dt>
      <dd>{new Intl.DateTimeFormat(lingua, { dateStyle: 'long' }).format(data)}</dd>
      <dt>{t('formato.importo')}</dt>
      <dd>{new Intl.NumberFormat(lingua, { style: 'currency', currency: 'EUR' }).format(1120)}</dd>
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
