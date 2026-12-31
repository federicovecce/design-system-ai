import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notice, type NoticeProps } from './Notice';
import { useTranslator } from '../i18n';

type Args = {
  tone: NoticeProps['tone'];
  // How many orders the action affected. With zero the region stays empty.
  n: number;
};

// Story wrapper: picks the key from the tone and passes the text to the Notice component, which does not change.
function TranslatedNotice({ tone, n }: Args) {
  const { t, plural } = useTranslator();
  if (n === 0) return <Notice tone={tone} />;
  return <Notice tone={tone}>{tone === 'error' ? t('list.deleteFailed') : plural('list.deleted', n)}</Notice>;
}

const meta = {
  title: 'Components/Notice',
  component: TranslatedNotice,
  args: { tone: 'info', n: 3 },
  argTypes: {
    tone: { control: 'inline-radio', options: ['info', 'error'] },
    n: { control: 'number' },
  },
} satisfies Meta<typeof TranslatedNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};

// The error text is the longest: it wraps inside the box, in every language.
export const ErrorTone: Story = { args: { tone: 'error' } };

// Without text the region exists but is not visible.
export const Empty: Story = { args: { n: 0 } };

// Dark theme: the two tones together. The red of the text comes from the theme.
export const DarkTheme: Story = {
  parameters: { theme: 'dark' },
  render: (args) => (
    <div className="flex flex-col gap-sm">
      <TranslatedNotice tone="info" n={args.n} />
      <TranslatedNotice tone="error" n={args.n} />
    </div>
  ),
};
