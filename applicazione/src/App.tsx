import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router';
import { Button, Caricamento, Data, Notifica } from '@federicovecce/design-system';

import { richiediOrdiniTipizzati } from './dati/ordini';
import { useRichiesta } from './dati/useRichiesta';
import { useTraduttoreApp, type Chiave } from './i18n/traduttore';

// Il focus va al titolo a ogni cambio di pagina, così chi usa la tastiera o uno
// screen reader sa che la pagina è cambiata.
function Titolo({ chiave }: { chiave: Chiave }) {
  const { t } = useTraduttoreApp();
  const ref = useRef<HTMLHeadingElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    ref.current?.focus();
  }, [pathname]);
  return (
    <h1 ref={ref} tabIndex={-1}>
      {t(chiave)}
    </h1>
  );
}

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

function ElencoOrdini() {
  const { t } = useTraduttoreApp();
  const { stato, riprova } = useRichiesta(richiediOrdiniTipizzati);
  if (stato.stato === 'in_corso') {
    return (
      <main>
        <Titolo chiave="elenco.titolo" />
        <Caricamento />
      </main>
    );
  }
  if (stato.stato === 'fallita') {
    return (
      <main>
        <Titolo chiave="elenco.titolo" />
        <Notifica tono="errore">{t('errore.caricamento')}</Notifica>
        <Button variant="primary" onClick={riprova}>{t('azione.riprova')}</Button>
      </main>
    );
  }
  return (
    <main>
      <Titolo chiave="elenco.titolo" />
      {stato.dati.length === 0 ? (
        <p>{t('elenco.vuotoTitolo')}</p>
      ) : (
        <ul>
          {stato.dati.map((o) => (
            <li key={o.id}>
              {o.id} {o.cliente}{" "}
              <Data tipo="giorno" valore={o.scadenza} />{" "}
              <Data tipo="istante" valore={o.creato} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function DettaglioOrdine() {
  const { id } = useParams();
  return (
    <main>
      <Titolo chiave="dettaglio.titolo" />
      <p>{id}</p>
    </main>
  );
}

function NonTrovata() {
  return (
    <main>
      <Titolo chiave="pagina.nonTrovata" />
      <PaginaNonTrovataTesto />
    </main>
  );
}

function PaginaNonTrovataTesto() {
  const { t } = useTraduttoreApp();
  return <p>{t('pagina.nonTrovataTesto')}</p>;
}

export function App() {
  return (
    <Routes>
      <Route element={<Struttura />}>
        <Route index element={<Navigate to="/ordini" replace />} />
        <Route path="ordini" element={<ElencoOrdini />} />
        <Route path="ordini/:id" element={<DettaglioOrdine />} />
        <Route path="*" element={<NonTrovata />} />
      </Route>
    </Routes>
  );
}
