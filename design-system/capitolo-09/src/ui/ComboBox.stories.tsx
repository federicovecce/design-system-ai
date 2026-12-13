import { useState, type ReactNode } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComboBox, type ComboOption } from './ComboBox';

const paesi: ComboOption[] = [
  { value: 'it', label: 'Italia' },
  { value: 'fr', label: 'Francia' },
  { value: 'de', label: 'Germania' },
  { value: 'es', label: 'Spagna' },
];

const lingue: ComboOption[] = [
  { value: 'it', label: 'Italiano' },
  { value: 'en', label: 'Inglese' },
  { value: 'fr', label: 'Francese' },
];

type CampoArgs = { label: string; hint?: ReactNode; error?: string; required?: boolean };

// Le storie con stato usano un piccolo componente: il valore cambia davvero mentre si usa la storia.
function ComboSingolo(args: CampoArgs) {
  const [value, setValue] = useState<string | null>(null);
  return <ComboBox {...args} name="paese" options={paesi} value={value} onChange={setValue} />;
}

function ComboMultiplo(args: CampoArgs) {
  const [values, setValues] = useState<string[]>(['it']);
  return (
    <ComboBox {...args} name="lingue" multiple options={lingue} value={values} onChange={setValues} />
  );
}

const meta = {
  title: 'Componenti/ComboBox',
  component: ComboSingolo,
  args: { label: 'Paese' },
} satisfies Meta<typeof ComboSingolo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Singolo: Story = {};

export const SingoloObbligatorio: Story = {
  args: { required: true, hint: 'Scegli dalla lista.' },
};

export const SingoloErrore: Story = {
  args: { required: true, error: 'Scegli un paese.' },
};

export const Multiplo: Story = {
  render: (args) => <ComboMultiplo {...args} />,
  args: { label: 'Lingue' },
};

// La storia recita la scena da sola: scrive, sceglie con la tastiera e controlla il risultato.
// Il pannello Interactions mostra ogni passo; se un'asserzione fallisce, la storia è rossa.
export const SceltaDaTastiera: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const campo = canvas.getByRole('combobox', { name: 'Paese' });
    await userEvent.click(campo);
    // Il setter nativo scrive il valore come il browser: React lo riceve come una digitazione
    const setValore = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setValore?.call(campo, 'fr');
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => expect(campo).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(campo).toHaveValue('Francia'));
    // Il valore vero, quello che va nel form, è il campo nascosto con il codice
    await expect(canvasElement.querySelector('input[name="paese"]')).toHaveValue('fr');
  },
};
