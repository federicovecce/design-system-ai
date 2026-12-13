import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';
import { useTraduttore, type Chiave } from '../i18n';

// Come per il Button, le etichette e i messaggi arrivano come chiavi e vengono tradotti nella storia.
const chiaviCampo: Chiave[] = ['campo.email', 'campo.emailAiuto', 'campo.emailErrore'];

type ArgomentiTradotti = {
  etichetta: Chiave;
  aiuto?: Chiave;
  errore?: Chiave;
  valore?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

function CampoTradotto({ etichetta, aiuto, errore, valore, disabled, readOnly }: ArgomentiTradotti) {
  const t = useTraduttore();
  return (
    <Input
      name="email"
      label={t.t(etichetta)}
      hint={aiuto ? t.t(aiuto) : undefined}
      error={errore ? t.t(errore) : undefined}
      defaultValue={valore}
      disabled={disabled}
      readOnly={readOnly}
    />
  );
}

const meta = {
  title: 'Componenti/Input',
  component: CampoTradotto,
  args: { etichetta: 'campo.email' },
  argTypes: {
    etichetta: { control: 'select', options: chiaviCampo },
    aiuto: { control: 'select', options: [undefined, 'campo.emailAiuto'] },
    errore: { control: 'select', options: [undefined, 'campo.emailErrore'] },
    valore: { control: 'text' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
} satisfies Meta<typeof CampoTradotto>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Predefinito: Story = {};

export const ConSuggerimento: Story = {
  args: { aiuto: 'campo.emailAiuto' },
};

export const Errore: Story = {
  args: { valore: 'mario.rossi', errore: 'campo.emailErrore' },
};

// Disabilitato: il campo non si raggiunge con Tab e il valore non va nel form.
export const Disabilitato: Story = { args: { disabled: true, valore: 'mario@example.com' } };

// Sola lettura: il campo si raggiunge con Tab, si può copiare, e il valore va nel form.
export const SolaLettura: Story = { args: { readOnly: true, valore: 'mario@example.com' } };
