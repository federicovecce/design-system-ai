import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';

const meta = {
  title: 'Componenti/Input',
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

export const Predefinito: Story = {};

export const ConSuggerimento: Story = {
  args: { hint: 'Useremo questo indirizzo per la conferma.' },
};

export const Errore: Story = {
  args: { defaultValue: 'mario.rossi', error: "Manca la @ nell'indirizzo." },
};

// Disabilitato: il campo non si raggiunge con Tab e il valore non va nel form.
export const Disabilitato: Story = { args: { disabled: true, defaultValue: 'mario@example.com' } };

// Sola lettura: il campo si raggiunge con Tab, si può copiare, e il valore va nel form.
export const SolaLettura: Story = { args: { readOnly: true, defaultValue: 'mario@example.com' } };
