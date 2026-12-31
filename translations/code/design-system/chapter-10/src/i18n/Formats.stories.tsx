import type { Meta, StoryObj } from '@storybook/react-vite';
import { useTranslator } from './index';

// Texts with variables, plurals, dates and currencies: each one formatted by the chosen language, never written by hand.
function Formats({ n }: { n: number }) {
  const { t, plural, language } = useTranslator();
  const date = new Date(2026, 11, 13);
  return (
    <dl>
      <dt>{t('format.orders')}</dt>
      <dd>{plural('orders', n)}</dd>
      <dt>{t('format.date')}</dt>
      <dd>{new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(date)}</dd>
      <dt>{t('format.amount')}</dt>
      <dd>{new Intl.NumberFormat(language, { style: 'currency', currency: 'EUR' }).format(1120)}</dd>
    </dl>
  );
}

const meta = {
  title: 'Translations/Formats',
  component: Formats,
  args: { n: 1 },
  argTypes: { n: { control: { type: 'number', min: 0 } } },
} satisfies Meta<typeof Formats>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneOrder: Story = {};

export const SeveralOrders: Story = { args: { n: 3 } };

export const None: Story = { args: { n: 0 } };
