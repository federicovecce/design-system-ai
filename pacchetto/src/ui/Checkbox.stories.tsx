import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';
import { useTraduttore, type Chiave } from '../i18n';

// Come per Button e Input, l'etichetta arriva come chiave e viene tradotta nella storia.
// Il pannello Controls mostra gli argomenti del wrapper (`etichetta`, `selezionata`),
// non le proprietà di Checkbox (`label`, `defaultChecked`).
const chiaviEtichetta: Chiave[] = ['selezione.spediti', 'selezione.tutti'];

type ArgomentiTradotti = {
  etichetta: Chiave;
  selezionata?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
};

function CasellaTradotta({ etichetta, selezionata, indeterminate, disabled }: ArgomentiTradotti) {
  const { t } = useTraduttore();
  return (
    <Checkbox
      name="esempio"
      label={t(etichetta)}
      defaultChecked={selezionata}
      indeterminate={indeterminate}
      disabled={disabled}
    />
  );
}

const meta = {
  title: 'Componenti/Checkbox',
  component: CasellaTradotta,
  args: { etichetta: 'selezione.spediti' },
  argTypes: {
    etichetta: { control: 'select', options: chiaviEtichetta },
    selezionata: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof CasellaTradotta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Predefinita: Story = {};

export const Selezionata: Story = { args: { selezionata: true } };

// Indeterminata: alcune righe sono scelte e altre no. Si usa sull'intestazione di un gruppo.
export const Indeterminata: Story = { args: { etichetta: 'selezione.tutti', indeterminate: true } };

export const Disabilitata: Story = { args: { disabled: true } };

export const DisabilitataSelezionata: Story = { args: { disabled: true, selezionata: true } };

// Gruppo controllato: "Seleziona tutti" è indeterminato quando solo alcune voci sono scelte.
// Lo stato vive nella storia, come in una pagina. I nomi dei clienti sono dati, non testi dell'interfaccia.
const clienti = ['Rossi Srl', 'Bianchi', 'Verdi SpA'];

function GruppoSelezioneTutti() {
  const { t } = useTraduttore();
  const [scelte, setScelte] = useState<string[]>(['Bianchi']);
  const tutte = scelte.length === clienti.length;
  const alcune = scelte.length > 0 && !tutte;

  return (
    <div role="group" aria-labelledby="clienti-titolo" className="flex flex-col gap-sm">
      <p id="clienti-titolo">{t('selezione.clienti')}</p>
      <Checkbox
        label={t('selezione.tutti')}
        checked={tutte}
        indeterminate={alcune}
        onChange={(e) => setScelte(e.target.checked ? clienti : [])}
      />
      {clienti.map((cliente) => (
        <Checkbox
          key={cliente}
          label={cliente}
          checked={scelte.includes(cliente)}
          onChange={(e) =>
            setScelte((prev) => (e.target.checked ? [...prev, cliente] : prev.filter((v) => v !== cliente)))
          }
        />
      ))}
    </div>
  );
}

export const GruppoConSelezioneTutti: Story = {
  render: () => <GruppoSelezioneTutti />,
};

// Tutti gli stati in una colonna, nei due temi. Nel tema scuro il riquadro selezionato usa
// action.primary sul fondo scuro: la spunta bianca dentro il riquadro è ciò che distingue lo stato.
function Stati() {
  return (
    <div className="flex flex-col gap-sm">
      <CasellaTradotta etichetta="selezione.spediti" />
      <CasellaTradotta etichetta="selezione.spediti" selezionata />
      <CasellaTradotta etichetta="selezione.tutti" indeterminate />
      <CasellaTradotta etichetta="selezione.spediti" disabled />
      <CasellaTradotta etichetta="selezione.spediti" disabled selezionata />
    </div>
  );
}

export const StatiTemaChiaro: Story = {
  parameters: { tema: 'chiaro' },
  render: () => <Stati />,
};

export const StatiTemaScuro: Story = {
  parameters: { tema: 'scuro' },
  render: () => <Stati />,
};
