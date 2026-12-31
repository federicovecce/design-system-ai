import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TopBar } from './TopBar';
import { useTranslator } from '../i18n';

// The brand of the story is the name of the design system, taken from the texts of the package: a real brand
// is brought by the application. Sign in and Sign out change the state of the story, without a server.
function InteractiveTopBar({ initialName }: { initialName: string | null }) {
  const { t } = useTranslator();
  const [name, setName] = useState(initialName);
  return (
    <TopBar
      brand={<span>{t('list.title')}</span>}
      brandHref="#"
      onNavigate={() => undefined}
      user={name ? { name } : null}
      onSignIn={() => setName('Alex Morgan')}
      onSignOut={() => setName(null)}
    />
  );
}

const meta = {
  title: 'Components/TopBar',
  component: InteractiveTopBar,
  args: { initialName: 'Alex Morgan' },
} satisfies Meta<typeof InteractiveTopBar>;

export default meta;
type Story = StoryObj<typeof meta>;

// User signed in: avatar with the initials, name and Sign out button.
export const SignedIn: Story = {};
// No user: only the Sign in button.
export const SignedOut: Story = { args: { initialName: null } };
// Long name: the session area wraps, the buttons stay whole.
export const LongName: Story = { args: { initialName: 'Alexandra Josephine Morgan Whitfield' } };
// Dark theme: brand, avatar and Sign out button on the dark background.
export const DarkTheme: Story = { parameters: { theme: 'dark' } };
