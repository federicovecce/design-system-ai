import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from './Pagination';

// The text is translated by the component, so the story can be seen in every language.
// The page is state: the story starts from a given page and reacts to the buttons.
function InteractivePagination({ initialPage, totalPages }: { initialPage: number; totalPages: number }) {
  const [page, setPage] = useState(initialPage);
  return <Pagination page={page} totalPages={totalPages} onChange={setPage} />;
}

const meta = {
  title: 'Components/Pagination',
  component: InteractivePagination,
  args: { initialPage: 1, totalPages: 5 },
  argTypes: {
    initialPage: { control: 'number' },
    totalPages: { control: 'number' },
  },
} satisfies Meta<typeof InteractivePagination>;

export default meta;
type Story = StoryObj<typeof meta>;

// First page: the Previous button is disabled.
export const First: Story = {};
// Middle page: both buttons are enabled.
export const Middle: Story = { args: { initialPage: 3 } };
// Last page: the Next button is disabled.
export const Last: Story = { args: { initialPage: 5 } };
// A single page: both buttons are disabled.
export const SinglePage: Story = { args: { totalPages: 1 } };
// Dark theme: buttons, page text and focus take the theme's roles.
export const DarkTheme: Story = { args: { initialPage: 3 }, parameters: { theme: 'dark' } };
