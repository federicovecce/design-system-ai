import type { Meta, StoryObj } from '@storybook/react-vite';
import { Loading } from './Loading';

const meta = {
  title: 'Components/Loading',
  component: Loading,
} satisfies Meta<typeof Loading>;

export default meta;
type Story = StoryObj<typeof meta>;

// Placeholder while the screen loads the data: the text is read by the screen reader.
export const InProgress: Story = {};
// Dark theme: the placeholder stays visible on the dark background.
export const DarkTheme: Story = { parameters: { theme: 'dark' } };
