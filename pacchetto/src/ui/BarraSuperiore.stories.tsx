import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarraSuperiore } from './BarraSuperiore';
import { useTraduttore } from '../i18n';

// Il marchio della storia è il nome del design system, preso dai testi del pacchetto: un marchio
// vero lo porta l'applicazione. Accedi ed Esci cambiano lo stato della storia, senza un server.
function BarraInterattiva({ nomeIniziale }: { nomeIniziale: string | null }) {
  const { t } = useTraduttore();
  const [nome, setNome] = useState(nomeIniziale);
  return (
    <BarraSuperiore
      marchio={<span>{t('elenco.titolo')}</span>}
      hrefMarchio="#"
      onNaviga={() => undefined}
      utente={nome ? { nome } : null}
      onAccedi={() => setNome('Maria Bianchi')}
      onEsci={() => setNome(null)}
    />
  );
}

const meta = {
  title: 'Componenti/BarraSuperiore',
  component: BarraInterattiva,
  args: { nomeIniziale: 'Maria Bianchi' },
} satisfies Meta<typeof BarraInterattiva>;

export default meta;
type Story = StoryObj<typeof meta>;

// Utente collegato: avatar con le iniziali, nome e pulsante Esci.
export const Collegato: Story = {};
// Nessun utente: solo il pulsante Accedi.
export const NonCollegato: Story = { args: { nomeIniziale: null } };
// Nome lungo: l'area della sessione va a capo, i pulsanti restano interi.
export const NomeLungo: Story = { args: { nomeIniziale: 'Maria Antonietta Bianchi Castelnuovo' } };
// Tema scuro: marchio, avatar e pulsante Esci sul fondo scuro.
export const TemaScuro: Story = { parameters: { tema: 'scuro' } };
