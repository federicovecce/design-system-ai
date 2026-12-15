import { Navigate, Outlet, Route, Routes, useHref, useLocation, useNavigate } from 'react-router';
import { BarraLaterale } from '@federicovecce/design-system';
import { useTraduttoreApp, type Chiave } from './i18n/traduttore';
import { ElencoOrdini } from './pagine/ElencoOrdini';
import { ModificaOrdine, NuovoOrdine } from './pagine/FormOrdine';
import { DettaglioOrdine } from './pagine/DettaglioOrdine';
import { Preferenze } from './pagine/Preferenze';
import { Titolo } from './pagine/Titolo';

// Le sezioni della barra laterale: il percorso del router e la chiave dell'etichetta.
const SEZIONI: { percorso: string; chiave: Chiave }[] = [
  { percorso: '/ordini', chiave: 'elenco.titolo' },
  { percorso: '/preferenze', chiave: 'menu.preferenze' },
];

// La barra laterale del pacchetto non conosce il router. Riceve gli indirizzi completi
// (con la base di GitHub Pages, grazie a useHref) e, con onNaviga, lascia il cambio di
// pagina al router. La sezione corrente è quella il cui percorso apre l'indirizzo attuale:
// /ordini/O-1001 appartiene a Ordini.
function Navigazione() {
  const { t } = useTraduttoreApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const hrefOrdini = useHref('/ordini');
  const hrefPreferenze = useHref('/preferenze');
  const href = [hrefOrdini, hrefPreferenze];
  const voci = SEZIONI.map((s, i) => ({ href: href[i], etichetta: t(s.chiave) }));
  const corrente = SEZIONI.findIndex((s) => pathname === s.percorso || pathname.startsWith(`${s.percorso}/`));
  return (
    <BarraLaterale
      voci={voci}
      corrente={corrente >= 0 ? href[corrente] : undefined}
      onNaviga={(destinazione) => navigate(SEZIONI[href.indexOf(destinazione)].percorso)}
    />
  );
}

// Sopra la soglia md la barra è una colonna a sinistra, larga quanto il token
// layout.column.min, e il contenuto riempie il resto. Sotto, la barra sta sopra il contenuto.
function Struttura() {
  return (
    <div className="md:flex md:min-h-dvh">
      <div className="md:w-(--container-column-min) md:shrink-0">
        <Navigazione />
      </div>
      <div className="flex-1 p-lg">
        <Outlet />
      </div>
    </div>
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
