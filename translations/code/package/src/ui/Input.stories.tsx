import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';
import { useTranslator, type MessageKey } from '../i18n';

// As for Button, labels and messages arrive as keys and are translated in the story.
// Here too the Controls panel shows the wrapper's arguments (`labelKey`, `hintKey`, `errorKey`),
// not the properties of Input (`label`, `hint`, `error`).
const fieldKeys: MessageKey[] = ['field.email', 'field.emailHint', 'field.emailError'];

type TranslatedArgs = {
  labelKey: MessageKey;
  hintKey?: MessageKey;
  errorKey?: MessageKey;
  value?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

function TranslatedInput({ labelKey, hintKey, errorKey, value, disabled, readOnly }: TranslatedArgs) {
  const { t } = useTranslator();
  return (
    <Input
      name="email"
      label={t(labelKey)}
      hint={hintKey ? t(hintKey) : undefined}
      error={errorKey ? t(errorKey) : undefined}
      defaultValue={value}
      disabled={disabled}
      readOnly={readOnly}
    />
  );
}

const meta = {
  title: 'Components/Input',
  component: TranslatedInput,
  args: { labelKey: 'field.email' },
  argTypes: {
    labelKey: { control: 'select', options: fieldKeys },
    hintKey: { control: 'select', options: [undefined, 'field.emailHint'] },
    errorKey: { control: 'select', options: [undefined, 'field.emailError'] },
    value: { control: 'text' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
} satisfies Meta<typeof TranslatedInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHint: Story = {
  args: { hintKey: 'field.emailHint' },
};

export const WithError: Story = {
  args: { value: 'alex.morgan', errorKey: 'field.emailError' },
};

// Disabled: the field cannot be reached with Tab and the value is not sent with the form.
export const Disabled: Story = { args: { disabled: true, value: 'alex@example.com' } };

// Read-only: the field can be reached with Tab, it can be copied, and the value is sent with the form.
export const ReadOnly: Story = { args: { readOnly: true, value: 'alex@example.com' } };

// All the states of the field in one column, in both themes. The theme is fixed with parameters.
// The texts go through the keys, as in the other stories: the states can be seen in every language.
// The error message uses text.danger: in the dark theme it is a lighter red, for contrast.
function States() {
  return (
    <div className="flex max-w-(--container-md) flex-col gap-lg">
      <TranslatedInput labelKey="field.email" />
      <TranslatedInput labelKey="field.email" hintKey="field.emailHint" />
      <TranslatedInput labelKey="field.email" value="alex.morgan" errorKey="field.emailError" />
      <TranslatedInput labelKey="field.email" value="alex@example.com" disabled />
      <TranslatedInput labelKey="field.email" value="alex@example.com" readOnly />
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
