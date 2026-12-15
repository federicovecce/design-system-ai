import { Link, Navigate, Outlet, Route, Routes } from 'react-router';
import { useState } from 'react';
import { Button } from '@federicovecce/design-system';
import { useTraduttoreApp } from './i18n/traduttore';
import { ElencoOrdini } from './pagine/ElencoOrdini';
import { ModificaOrdine, NuovoOrdine } from './pagine/FormOrdine';
import { DettaglioOrdine } from './pagine/DettaglioOrdine';
import { Preferenze } from './pagine/Preferenze';
import { Titolo } from './pagine/Titolo';

// Il menu si apre e si chiude dal pulsante. Il pulsante dichiara lo stato con
// aria-expanded e controlla il blocco di navigazione con aria-controls.
function Intestazione() {
  const { t } = useTraduttoreApp();
  const [aperto, setAperto] = useState(false);
  return (
    <header>
      <Button
        variant="secondary"
        aria-expanded={aperto}
        aria-controls="menu-principale"
        onClick={() => setAperto((v) => !v)}
      >
        {t('menu.apri')}
      </Button>
      <nav id="menu-principale" hidden={!aperto}>
        <Link to="/ordini" onClick={() => setAperto(false)}>
          {t('elenco.titolo')}
        </Link>
        <Link to="/preferenze" onClick={() => setAperto(false)}>
          {t('menu.preferenze')}
        </Link>
      </nav>
    </header>
  );
}

function Struttura() {
  return (
    <>
      <Intestazione />
      <Outlet />
    </>
  );
}

function NonTrovata() {
  const { t } = useTraduttoreApp();
  return (
    <main>
      <Titolo chiave="pagina.nonTrovata" />
      <p>{t('pagina.nonTrovataTesto')}</p>
    </main>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Struttura />}>
        <Route index element={<Navigate to="/ordini" replace />} />
        <Route path="ordini" element={<ElencoOrdini />} />
        <Route path="ordini/nuovo" element={<NuovoOrdine />} />
        <Route path="ordini/:id" element={<DettaglioOrdine />} />
        <Route path="ordini/:id/modifica" element={<ModificaOrdine />} />
        <Route path="preferenze" element={<Preferenze />} />
        <Route path="*" element={<NonTrovata />} />
      </Route>
    </Routes>
  );
}
