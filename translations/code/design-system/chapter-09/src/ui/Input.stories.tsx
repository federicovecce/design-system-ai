import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';

const meta = {
  title: 'Components/Input',
  component: Input,
  args: { label: 'Email', name: 'email' },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHint: Story = {
  args: { hint: 'We will use this address for the confirmation.' },
};

export const WithError: Story = {
  args: { defaultValue: 'alex.morgan', error: 'The @ is missing from the address.' },
};

// Disabled: the field cannot be reached with Tab and the value is not sent with the form.
export const Disabled: Story = { args: { disabled: true, defaultValue: 'alex@example.com' } };

// Read-only: the field can be reached with Tab, it can be copied, and the value is sent with the form.
export const ReadOnly: Story = { args: { readOnly: true, defaultValue: 'alex@example.com' } };
