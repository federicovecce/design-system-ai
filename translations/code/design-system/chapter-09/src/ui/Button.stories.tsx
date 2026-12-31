import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

// One story per variant and per state.
// The controls are declared in argTypes: with TypeScript 7 Storybook does not read the component's types
// and, without this list, the Controls panel would show only the arguments written in args.
const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', variant: 'primary', disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
    children: { control: 'text' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: 'secondary', children: 'Cancel' } };

export const Danger: Story = { args: { variant: 'danger', children: 'Delete' } };

export const Disabled: Story = { args: { disabled: true } };

export const IconOnly: Story = {
  args: {
    iconOnly: true,
    'aria-label': 'Close',
    children: <span aria-hidden="true">×</span>,
    variant: 'secondary',
  },
};

// Long text: the button must not break the layout.
export const LongText: Story = {
  args: { children: 'Send the refund request to customer service' },
};
