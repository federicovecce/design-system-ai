import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { Card } from './Card';
import { useTranslator } from '../i18n';

const meta = {
  title: 'Components/Card',
  component: Card,
  args: { title: 'Personal details', level: 2, children: 'Content of the card.' },
  argTypes: {
    title: { control: 'text' },
    level: { control: 'inline-radio', options: [2, 3, 4] },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// The actions are components of the system, as in a real page.
export const WithActions: Story = {
  args: { actions: <Button variant="secondary">Edit</Button> },
};

// Very long title: it must wrap without overflowing the card.
export const LongTitle: Story = {
  args: { title: 'Summary of the billing and shipping information for the customer' },
};

// Danger tone: the confirmation of a destructive action. The border changes; the texts arrive translated.
function DangerCard() {
  const { t, plural } = useTranslator();
  return (
    <Card
      title={t('list.confirmTitle')}
      tone="danger"
      actions={<Button variant="danger">{plural('list.confirmDelete', 1)}</Button>}
    >
      {plural('list.confirmText', 1)}
    </Card>
  );
}

export const Danger: Story = {
  render: () => <DangerCard />,
};

// Dark theme: the card reads the same roles, with the theme's values. The theme is fixed with parameters.
export const DarkTheme: Story = {
  parameters: { theme: 'dark' },
  args: { actions: <Button variant="secondary">Edit</Button> },
};
