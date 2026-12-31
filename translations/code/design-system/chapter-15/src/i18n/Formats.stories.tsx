import type { Meta, StoryObj } from '@storybook/react-vite';
import { useFormatters, useTranslator } from './index';

// Messages with variables and plurals (from the language) and formatted data (from the format preferences):
// two different choices, which the Storybook Language selector and Format selector change independently.
function Formats({ n }: { n: number }) {
  const { t, plural } = useTranslator();
  const f = useFormatters();
  const date = new Date(2026, 11, 13, 17, 5);
  const yesterday = new Date(2026, 11, 12, 9, 0);
  return (
    <dl>
      <dt>{t('format.orders')}</dt>
      <dd>{plural('orders', n)}</dd>
      <dt>{t('format.number')}</dt>
      <dd>{f.number(1234567.891, 2)}</dd>
      <dt>{t('format.amount')}</dt>
      <dd>{f.amount(1120)}</dd>
      <dt>{t('format.percent')}</dt>
      <dd>{f.percent(0.125)}</dd>
      <dt>{t('format.date')}</dt>
      <dd>{f.date(date)}</dd>
      <dt>{t('format.time')}</dt>
      <dd>{f.time(date)}</dd>
      <dt>{t('format.relative')}</dt>
      <dd>{f.relativeTime(yesterday, date)}</dd>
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

// The same Italian language with the United States format: 12 hours, decimal point, dollars in the data.
export const UnitedStatesFormat: Story = { globals: { language: 'it', format: 'en-US' } };

// German language, German format: the language decides the texts, the format decides the numbers.
export const GermanLanguageAndFormat: Story = { globals: { language: 'de', format: 'de-DE' } };
