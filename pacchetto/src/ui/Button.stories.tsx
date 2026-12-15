import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, type ButtonVariant } from './Button';
import { useTraduttore, type Chiave } from '../i18n';

// Il testo non sta nella storia: la storia dà una chiave, e il pulsante la traduce nella lingua
// scelta nella barra degli strumenti. Così ogni storia si vede in ogni lingua.
const chiaviAzione: Chiave[] = [
  'azione.salva',
  'azione.annulla',
  'azione.elimina',
  'azione.chiudi',
  'azione.testoLungo',
];

type ArgomentiTradotti = {
  chiave: Chiave;
  variant: ButtonVariant;
  disabled?: boolean;
  soloIcona?: boolean;
};

// Wrapper di storia: traduce la chiave e passa il testo al componente Button, che non cambia.
// Il prezzo: `component` è il wrapper, quindi il pannello Controls mostra i suoi argomenti
// (`chiave`, `soloIcona`) e non le proprietà di Button (`children`, `iconOnly`).
// Con soloIcona, la chiave diventa l'aria-label: il nome accessibile è tradotto come il testo.
function PulsanteTradotto({ chiave, variant, disabled, soloIcona }: ArgomentiTradotti) {
  const { t } = useTraduttore();
  if (soloIcona) {
    return (
      <Button variant={variant} disabled={disabled} iconOnly aria-label={t(chiave)}>
        <span aria-hidden="true">×</span>
      </Button>
    );
  }
  return (
    <Button variant={variant} disabled={disabled}>
      {t(chiave)}
    </Button>
  );
}

// Una storia per variante e per stato.
// I controlli sono dichiarati in argTypes: con TypeScript 7 Storybook non legge i tipi del componente
// e, senza questa lista, il pannello Controls mostrerebbe solo gli argomenti scritti in args.
const meta = {
  title: 'Componenti/Button',
  component: PulsanteTradotto,
  args: { chiave: 'azione.salva', variant: 'primary', disabled: false },
  argTypes: {
    chiave: { control: 'select', options: chiaviAzione },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
    disabled: { control: 'boolean' },
    soloIcona: { control: 'boolean' },
  },
} satisfies Meta<typeof PulsanteTradotto>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primario: Story = {};

export const Secondario: Story = { args: { variant: 'secondary', chiave: 'azione.annulla' } };

export const Pericolo: Story = { args: { variant: 'danger', chiave: 'azione.elimina' } };

export const Disabilitato: Story = { args: { disabled: true } };

export const SoloIcona: Story = {
  args: { soloIcona: true, chiave: 'azione.chiudi', variant: 'secondary' },
};

// Testo lungo: il pulsante non deve rompere il layout, in nessuna lingua.
export const TestoLungo: Story = {
  args: { chiave: 'azione.testoLungo' },
};

// Le tre varianti e lo stato disabilitato insieme, con e senza il tema scuro. I testi passano dalle chiavi. La storia fissa il tema con parameters,
// così il confronto resta anche se il selettore della barra è su un altro tema.
function Varianti() {
  return (
    <div className="flex flex-wrap items-center gap-md">
      <PulsanteTradotto variant="primary" chiave="azione.salva" />
      <PulsanteTradotto variant="secondary" chiave="azione.annulla" />
      <PulsanteTradotto variant="danger" chiave="azione.elimina" />
      <PulsanteTradotto variant="primary" chiave="azione.salva" disabled />
    </div>
  );
}

export const VariantiTemaChiaro: Story = {
  parameters: { tema: 'chiaro' },
  render: () => <Varianti />,
};

export const VariantiTemaScuro: Story = {
  parameters: { tema: 'scuro' },
  render: () => <Varianti />,
};

// Il secondo marchio cambia il colore dell'azione principale e del focus: le altre varianti restano uguali.
export const PrimarioMarchioDue: Story = {
  parameters: { marchio: 'marchio-2' },
};

// Marchio 2 nel tema scuro: i due assi insieme. Il colore dell'azione viene dal marchio,
// superfici, testi e focus dal tema.
export const VariantiMarchioDueTemaScuro: Story = {
  parameters: { tema: 'scuro', marchio: 'marchio-2' },
  render: () => <Varianti />,
};
