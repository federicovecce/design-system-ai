import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarraLaterale } from './BarraLaterale';
import { useTraduttore } from '../i18n';

// Le etichette delle voci sono testi del pacchetto, così la storia si vede in ogni lingua.
// La voce corrente è di stato: un clic sposta aria-current, senza cambiare pagina.
function BarraInterattiva({ correnteIniziale }: { correnteIniziale: string }) {
  const { t } = useTraduttore();
  const [corrente, setCorrente] = useState(correnteIniziale);
  const voci = [
    { href: '#ordini', etichetta: t('elenco.titolo') },
    { href: '#clienti', etichetta: t('elenco.colonnaCliente') },
  ];
  return (
    // Il contenitore fa le veci del layout dell'applicazione: larghezza e altezza da token.
    <div style={{ blockSize: 'var(--layout-list-max)', inlineSize: 'var(--layout-column-min)' }}>
      <BarraLaterale voci={voci} corrente={corrente} onNaviga={setCorrente} />
    </div>
  );
}

const meta = {
  title: 'Componenti/BarraLaterale',
  component: BarraInterattiva,
  args: { correnteIniziale: '#ordini' },
} satisfies Meta<typeof BarraInterattiva>;

export default meta;
type Story = StoryObj<typeof meta>;

// La prima voce è la pagina attuale.
export const PrimaVoceCorrente: Story = {};
// Nessuna voce corrente: per esempio la pagina non trovata.
export const NessunaVoceCorrente: Story = { args: { correnteIniziale: '' } };
// Tema scuro: la voce corrente si riconosce anche dal peso del testo, non solo dal colore.
export const TemaScuro: Story = { parameters: { tema: 'scuro' } };
