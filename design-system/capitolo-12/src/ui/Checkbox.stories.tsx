import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Componenti/Checkbox',
  component: Checkbox,
  args: { label: 'Includi gli ordini spediti', name: 'spediti' },
  argTypes: {
    label: { control: 'text' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Predefinita: Story = {};

export const Selezionata: Story = { args: { defaultChecked: true } };

// Indeterminata: alcune righe sono scelte e altre no. Si usa sull'intestazione di un gruppo.
export const Indeterminata: Story = { args: { indeterminate: true } };

export const Disabilitata: Story = { args: { disabled: true } };

export const DisabilitataSelezionata: Story = { args: { disabled: true, defaultChecked: true } };

// Gruppo controllato: "Seleziona tutti" è indeterminato quando solo alcune voci sono scelte.
// La storia mostra il comportamento reale: lo stato vive nella storia, come in una pagina.
function GruppoSelezioneTutti() {
  const voci = ['Rossi Srl', 'Bianchi', 'Verdi SpA'];
  const [scelte, setScelte] = useState<string[]>(['Bianchi']);
  const tutte = scelte.length === voci.length;
  const alcune = scelte.length > 0 && !tutte;

  return (
    <div role="group" aria-labelledby="clienti-titolo" className="flex flex-col gap-sm">
      <p id="clienti-titolo">Clienti da includere</p>
      <Checkbox
        label="Seleziona tutti"
        checked={tutte}
        indeterminate={alcune}
        onChange={(e) => setScelte(e.target.checked ? voci : [])}
      />
      {voci.map((voce) => (
        <Checkbox
          key={voce}
          label={voce}
          checked={scelte.includes(voce)}
          onChange={(e) =>
            setScelte((prev) => (e.target.checked ? [...prev, voce] : prev.filter((v) => v !== voce)))
          }
        />
      ))}
    </div>
  );
}

export const GruppoConSelezioneTutti: Story = {
  render: () => <GruppoSelezioneTutti />,
};
