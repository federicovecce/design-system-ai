import { useEffect, useRef } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router';
import { useTraduttore } from '@federicovecce/design-system';

// Il titolo della pagina prende il testo dal dizionario del pacchetto.
// Il focus va al titolo a ogni cambio di pagina, così chi usa la tastiera o uno
// screen reader sa che la pagina è cambiata.
type Chiave = Parameters<ReturnType<typeof useTraduttore>["t"]>[0];

function Titolo({ chiave }: { chiave: Chiave }) {
  const { t } = useTraduttore();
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

function Intestazione() {
  const { t } = useTraduttore();
  return (
    <header>
      <nav>
        <Link to="/ordini">{t('elenco.titolo')}</Link>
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
  return (
    <main>
      <Titolo chiave="elenco.titolo" />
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

export function App() {
  return (
    <Routes>
      <Route element={<Struttura />}>
        <Route index element={<Navigate to="/ordini" replace />} />
        <Route path="ordini" element={<ElencoOrdini />} />
        <Route path="ordini/:id" element={<DettaglioOrdine />} />
      </Route>
    </Routes>
  );
}
