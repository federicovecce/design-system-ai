import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sidebar } from './Sidebar';
import { useTranslator } from '../i18n';

// The labels of the items are texts of the package, so the story can be seen in every language.
// The current item is state: a click moves aria-current, without changing page.
function InteractiveSidebar({ initialCurrent }: { initialCurrent: string }) {
  const { t } = useTranslator();
  const [current, setCurrent] = useState(initialCurrent);
  const items = [
    { href: '#orders', label: t('list.title') },
    { href: '#customers', label: t('list.customerColumn') },
  ];
  return (
    // The container stands in for the application layout: width and height from tokens.
    <div style={{ blockSize: 'var(--layout-list-max)', inlineSize: 'var(--layout-column-min)' }}>
      <Sidebar items={items} current={current} onNavigate={setCurrent} />
    </div>
  );
}

const meta = {
  title: 'Components/Sidebar',
  component: InteractiveSidebar,
  args: { initialCurrent: '#orders' },
} satisfies Meta<typeof InteractiveSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

// The first item is the current page.
export const FirstItemCurrent: Story = {};
// No current item: for example the page not found.
export const NoCurrentItem: Story = { args: { initialCurrent: '' } };
// Dark theme: the current item can be recognized by the weight of the text too, not only by the color.
export const DarkTheme: Story = { parameters: { theme: 'dark' } };
