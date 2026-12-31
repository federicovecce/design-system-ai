import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';
import { useTranslator, type MessageKey } from '../i18n';

// As for Button and Input, the label arrives as a key and is translated in the story.
// The Controls panel shows the wrapper's arguments (`labelKey`, `checked`),
// not the properties of Checkbox (`label`, `defaultChecked`).
const labelKeys: MessageKey[] = ['selection.shipped', 'selection.all'];

type TranslatedArgs = {
  labelKey: MessageKey;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
};

function TranslatedCheckbox({ labelKey, checked, indeterminate, disabled }: TranslatedArgs) {
  const { t } = useTranslator();
  return (
    <Checkbox
      name="example"
      label={t(labelKey)}
      defaultChecked={checked}
      indeterminate={indeterminate}
      disabled={disabled}
    />
  );
}

const meta = {
  title: 'Components/Checkbox',
  component: TranslatedCheckbox,
  args: { labelKey: 'selection.shipped' },
  argTypes: {
    labelKey: { control: 'select', options: labelKeys },
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof TranslatedCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = { args: { checked: true } };

// Indeterminate: some rows are chosen and others are not. It is used on the header of a group.
export const Indeterminate: Story = { args: { labelKey: 'selection.all', indeterminate: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledChecked: Story = { args: { disabled: true, checked: true } };

// Controlled group: "Select all" is indeterminate when only some items are chosen.
// The state lives in the story, as in a page. The customer names are data, not interface texts.
const customers = ['Northwind Ltd', 'Harper', 'Bluestone Inc'];

function SelectAllGroup() {
  const { t } = useTranslator();
  const [chosen, setChosen] = useState<string[]>(['Harper']);
  const all = chosen.length === customers.length;
  const some = chosen.length > 0 && !all;

  return (
    <div role="group" aria-labelledby="customers-title" className="flex flex-col gap-sm">
      <p id="customers-title">{t('selection.customers')}</p>
      <Checkbox
        label={t('selection.all')}
        checked={all}
        indeterminate={some}
        onChange={(e) => setChosen(e.target.checked ? customers : [])}
      />
      {customers.map((customer) => (
        <Checkbox
          key={customer}
          label={customer}
          checked={chosen.includes(customer)}
          onChange={(e) =>
            setChosen((prev) => (e.target.checked ? [...prev, customer] : prev.filter((v) => v !== customer)))
          }
        />
      ))}
    </div>
  );
}

export const GroupWithSelectAll: Story = {
  render: () => <SelectAllGroup />,
};

// All states in one column, in both themes. In the dark theme the checked box uses
// action.primary on the dark background: the white check mark inside the box is what tells the state apart.
function States() {
  return (
    <div className="flex flex-col gap-sm">
      <TranslatedCheckbox labelKey="selection.shipped" />
      <TranslatedCheckbox labelKey="selection.shipped" checked />
      <TranslatedCheckbox labelKey="selection.all" indeterminate />
      <TranslatedCheckbox labelKey="selection.shipped" disabled />
      <TranslatedCheckbox labelKey="selection.shipped" disabled checked />
    </div>
  );
}

export const StatesLightTheme: Story = {
  parameters: { theme: 'light' },
  render: () => <States />,
};

export const StatesDarkTheme: Story = {
  parameters: { theme: 'dark' },
  render: () => <States />,
};
