import { useState, type ReactNode } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComboBox, type ComboOption } from './ComboBox';

const countries: ComboOption[] = [
  { value: 'it', label: 'Italy' },
  { value: 'fr', label: 'France' },
  { value: 'de', label: 'Germany' },
  { value: 'es', label: 'Spain' },
];

const languages: ComboOption[] = [
  { value: 'it', label: 'Italian' },
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
];

type FieldArgs = { label: string; hint?: ReactNode; error?: string; required?: boolean };

// The stories with state use a small component: the value really changes while the story is used.
function SingleCombo(args: FieldArgs) {
  const [value, setValue] = useState<string | null>(null);
  return <ComboBox {...args} name="country" options={countries} value={value} onChange={setValue} />;
}

function MultipleCombo(args: FieldArgs) {
  const [values, setValues] = useState<string[]>(['it']);
  return (
    <ComboBox {...args} name="languages" multiple options={languages} value={values} onChange={setValues} />
  );
}

// The story's component is SingleCombo, not ComboBox: argTypes declares its properties
// (label, hint, error, required), the only ones that make sense to change from the Controls panel.
const meta = {
  title: 'Components/ComboBox',
  component: SingleCombo,
  args: { label: 'Country' },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    required: { control: 'boolean' },
  },
} satisfies Meta<typeof SingleCombo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {};

export const SingleRequired: Story = {
  args: { required: true, hint: 'Choose from the list.' },
};

export const SingleError: Story = {
  args: { required: true, error: 'Choose a country.' },
};

export const Multiple: Story = {
  render: (args) => <MultipleCombo {...args} />,
  args: { label: 'Languages' },
};

// Open list: the accessibility check runs after the play function,
// so here it also checks the listbox and the options, which stay hidden in the other stories.
export const OpenList: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Country' });
    await userEvent.click(field);
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(field).toHaveAttribute('aria-expanded', 'true'));
    await expect(canvas.getAllByRole('option')).toHaveLength(countries.length);
  },
};

// The story acts out the scene by itself: it types, chooses with the keyboard and checks the result.
// The Interactions panel shows every step; if an assertion fails, the story is red.
export const KeyboardChoice: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Country' });
    // type clicks the field and types letter by letter, like a person
    await userEvent.type(field, 'fr');
    await waitFor(() => expect(field).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(field).toHaveValue('France'));
    // The real value, the one that goes into the form, is the hidden field with the code
    await expect(canvasElement.querySelector('input[name="country"]')).toHaveValue('fr');
  },
};

// Dark theme. The open list is the state most at risk: active option, borders and list over the background.
export const OpenListDarkTheme: Story = {
  parameters: { theme: 'dark' },
  play: OpenList.play,
};

export const SingleErrorDarkTheme: Story = {
  parameters: { theme: 'dark' },
  args: { required: true, error: 'Choose a country.' },
};

export const MultipleDarkTheme: Story = {
  parameters: { theme: 'dark' },
  render: (args) => <MultipleCombo {...args} />,
  args: { label: 'Languages' },
};
