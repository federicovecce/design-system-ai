import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { Dialogo } from './Dialogo';
import { useTraduttore } from '../i18n';

// Il dialogo si apre da un pulsante, come nell'uso reale. Tutti i testi arrivano tradotti.
function DialogoTradotto({ pericolo }: { pericolo: boolean }) {
  const { t, plurale } = useTraduttore();
  const [aperto, setAperto] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setAperto(true)}>{t('azione.elimina')}</Button>
      <Dialogo
        aperto={aperto}
        titolo={t('elenco.confermaTitolo')}
        etichettaAnnulla={t('azione.annulla')}
        etichettaConferma={plurale("elenco.confermaElimina", 1)}
        pericolo={pericolo}
        onAnnulla={() => setAperto(false)}
        onConferma={() => setAperto(false)}
      >
        {plurale("elenco.confermaTesto", 1)}
      </Dialogo>
    </>
  );
}

const meta = {
  title: 'Componenti/Dialogo',
  component: DialogoTradotto,
  args: { pericolo: true },
  argTypes: { pericolo: { control: 'boolean' } },
} satisfies Meta<typeof DialogoTradotto>;

export default meta;
type Story = StoryObj<typeof meta>;

// Azione distruttiva: il pulsante di conferma è "danger".
export const Pericoloso: Story = {};
// Conferma normale: il pulsante di conferma è "primary".
export const Normale: Story = { args: { pericolo: false } };
