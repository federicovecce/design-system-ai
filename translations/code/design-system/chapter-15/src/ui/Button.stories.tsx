import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, type ButtonVariant } from './Button';
import { useTranslator, type MessageKey } from '../i18n';

// The text is not in the story: the story gives a key, and the button translates it into the language
// chosen in the toolbar. This way every story can be seen in every language.
const actionKeys: MessageKey[] = [
  'action.save',
  'action.cancel',
  'action.delete',
  'action.close',
  'action.longText',
];

type TranslatedArgs = {
  messageKey: MessageKey;
  variant: ButtonVariant;
  disabled?: boolean;
  iconOnly?: boolean;
};

// Story wrapper: it translates the key and passes the text to the Button component, which does not change.
// The cost: `component` is the wrapper, so the Controls panel shows its arguments
// (`messageKey` and its own `iconOnly`) and not the properties of Button (`children`, `iconOnly`).
// With iconOnly, the key becomes the aria-label: the accessible name is translated like the text.
function TranslatedButton({ messageKey, variant, disabled, iconOnly }: TranslatedArgs) {
  const { t } = useTranslator();
  if (iconOnly) {
    return (
      <Button variant={variant} disabled={disabled} iconOnly aria-label={t(messageKey)}>
        <span aria-hidden="true">×</span>
      </Button>
    );
  }
  return (
    <Button variant={variant} disabled={disabled}>
      {t(messageKey)}
    </Button>
  );
}

// One story per variant and per state.
// The controls are declared in argTypes: with TypeScript 7 Storybook does not read the component's types
// and, without this list, the Controls panel would show only the arguments written in args.
const meta = {
  title: 'Components/Button',
  component: TranslatedButton,
  args: { messageKey: 'action.save', variant: 'primary', disabled: false },
  argTypes: {
    messageKey: { control: 'select', options: actionKeys },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
    disabled: { control: 'boolean' },
    iconOnly: { control: 'boolean' },
  },
} satisfies Meta<typeof TranslatedButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: 'secondary', messageKey: 'action.cancel' } };

export const Danger: Story = { args: { variant: 'danger', messageKey: 'action.delete' } };

export const Disabled: Story = { args: { disabled: true } };

export const IconOnly: Story = {
  args: { iconOnly: true, messageKey: 'action.close', variant: 'secondary' },
};

// Long text: the button must not break the layout, in any language.
export const LongText: Story = {
  args: { messageKey: 'action.longText' },
};

// The three variants and the disabled state together, with and without the dark theme. The texts go through the keys. The story fixes the theme with parameters,
// so the comparison holds even if the toolbar selector is on another theme.
function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-md">
      <TranslatedButton variant="primary" messageKey="action.save" />
      <TranslatedButton variant="secondary" messageKey="action.cancel" />
      <TranslatedButton variant="danger" messageKey="action.delete" />
      <TranslatedButton variant="primary" messageKey="action.save" disabled />
    </div>
  );
}

export const VariantsLightTheme: Story = {
  parameters: { theme: 'light' },
  render: () => <Variants />,
};

export const VariantsDarkTheme: Story = {
  parameters: { theme: 'dark' },
  render: () => <Variants />,
};

// The second brand changes the color of the primary action and of the focus: the other variants stay the same.
export const PrimaryBrandTwo: Story = {
  parameters: { brand: 'brand-2' },
};

// Brand 2 in the dark theme: the two axes together. The action color comes from the brand,
// surfaces, texts and focus from the theme.
export const VariantsBrandTwoDarkTheme: Story = {
  parameters: { theme: 'dark', brand: 'brand-2' },
  render: () => <Variants />,
};
