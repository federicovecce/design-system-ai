import { StrictMode, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/app.css';
import '../tokens/tokens.css';
import {
  Button,
  Card,
  Checkbox,
  ComboBox,
  Data,
  FormatoProvider,
  Input,
  LinguaProvider,
  Table,
  comeDataIso,
  lingue,
  regioni,
  useFormati,
  useTraduttore,
  type Chiave,
  type Column,
  type ComboOption,
  type DataIso,
} from '../src';

// Schermata enterprise di esempio (capitolo 15): elenco ordini con filtri, ordinamento,
// selezione di righe, pannello di dettaglio e azioni di gruppo.
// Usa solo i componenti di src/ e classi di layout del tema. Ogni testo dell'interfaccia è una chiave
// di src/i18n/messaggi.ts; i nomi dei clienti e i numeri d'ordine sono dati.

// Lo stato è un codice nei dati: il testo che si legge viene dalla chiave `stato.<codice>`.
type Stato = 'daConfermare' | 'inPreparazione' | 'spedito';
// La data è un giorno di calendario (capitolo 12): un DataIso, AAAA-MM-GG, mai un Date né un testo formattato.
// Nella forma ISO l'ordinamento del testo è anche cronologico, quindi la tabella la ordina senza conversioni.
type Ordine = { id: string; cliente: string; stato: Stato; data: DataIso; totale: number };

const ordiniIniziali: Ordine[] = [
  { id: '1042', cliente: 'Rossi Srl', stato: 'spedito', data: comeDataIso('2026-11-03'), totale: 249 },
  { id: '1043', cliente: 'Bianchi', stato: 'inPreparazione', data: comeDataIso('2026-11-05'), totale: 38.5 },
  { id: '1044', cliente: 'Verdi SpA', stato: 'daConfermare', data: comeDataIso('2026-11-08'), totale: 1120 },
  { id: '1045', cliente: 'Neri & Figli', stato: 'spedito', data: comeDataIso('2026-11-12'), totale: 7430 },
  { id: '1046', cliente: 'Gialli Srl', stato: 'daConfermare', data: comeDataIso('2026-11-14'), totale: 96 },
  { id: '1047', cliente: 'Blu Logistica', stato: 'inPreparazione', data: comeDataIso('2026-11-20'), totale: 2180.5 },
  { id: '1048', cliente: 'Rossi Srl', stato: 'spedito', data: comeDataIso('2026-11-22'), totale: 12.9 },
  { id: '1049', cliente: 'Viola Tessuti', stato: 'daConfermare', data: comeDataIso('2026-11-27'), totale: 540 },
];

const stati: Stato[] = ['daConfermare', 'inPreparazione', 'spedito'];

// Il filtro è una funzione a sé: la usa l'elenco, e la usa l'annuncio dei risultati.
// Con statiScelti vuoto non si filtra per stato.
function filtra(ordini: Ordine[], cerca: string, statiScelti: string[]): Ordine[] {
  const q = cerca.trim().toLowerCase();
  return ordini.filter(
    (o) =>
      (statiScelti.length === 0 || statiScelti.includes(o.stato)) &&
      (q === '' || o.cliente.toLowerCase().includes(q) || o.id.includes(q)),
  );
}
const chiaveStato = (stato: Stato): Chiave => `stato.${stato}`;

function SchermataOrdini() {
  const { t, plurale } = useTraduttore();
  // Importi e date nel formato scelto dall'utente, che non dipende dalla lingua (capitolo 11).
  const formati = useFormati();
  const [ordini, setOrdini] = useState(ordiniIniziali);
  const [cerca, setCerca] = useState('');
  const [statiScelti, setStatiScelti] = useState<string[]>([]);
  const [selezionati, setSelezionati] = useState<string[]>([]);
  const [dettaglioId, setDettaglioId] = useState<string | null>(null);
  const [confermaAperta, setConfermaAperta] = useState(false);
  const [messaggio, setMessaggio] = useState('');
  // Un id generato da React: due schermate nella stessa pagina non si contendono lo stesso id.
  const confermaTestoId = useId();
  const confermaRef = useRef<HTMLButtonElement>(null);
  const eliminaRef = useRef<HTMLButtonElement>(null);
  const elencoRef = useRef<HTMLHeadingElement>(null);
  const dettaglioRef = useRef<HTMLElement>(null);
  // Il pulsante che ha aperto il dettaglio: alla chiusura il focus torna lì
  const apriRef = useRef<HTMLButtonElement | null>(null);

  const opzioniStato: ComboOption[] = stati.map((s) => ({ value: s, label: t(chiaveStato(s)) }));

  // Il filtro vive nella pagina: la tabella riceve solo le righe che passano.
  const filtrati = useMemo(() => filtra(ordini, cerca, statiScelti), [ordini, cerca, statiScelti]);

  // Chi non vede l'elenco deve sapere che cosa ha fatto il filtro: la regione di stato dice
  // quanti ordini restano, o che non ne resta nessuno.
  function annunciaFiltro(testo: string, scelte: string[]) {
    const n = filtra(ordini, testo, scelte).length;
    setMessaggio(n === 0 ? t('elenco.vuotoTitolo') : plurale('elenco.risultati', n));
  }

  // Mentre si scrive nella ricerca, un annuncio a ogni tasto interromperebbe lo screen reader:
  // l'esito arriva dopo una pausa nella digitazione. La scelta di uno stato è un gesto solo, e
  // si annuncia subito.
  const attesaRef = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(attesaRef.current), []);

  function cambiaCerca(testo: string) {
    setCerca(testo);
    window.clearTimeout(attesaRef.current);
    attesaRef.current = window.setTimeout(() => annunciaFiltro(testo, statiScelti), 500);
  }

  function cambiaStati(scelte: string[]) {
    setStatiScelti(scelte);
    window.clearTimeout(attesaRef.current);
    annunciaFiltro(cerca, scelte);
  }

  // La selezione vale solo per le righe visibili: cambiando filtro, le righe nascoste si deselezionano
  useEffect(() => {
    setSelezionati((prev) => prev.filter((id) => filtrati.some((o) => o.id === id)));
  }, [filtrati]);

  // Il dettaglio segue l'ordine ancora presente: se un'azione lo elimina, il pannello si chiude da solo
  const dettaglio = ordini.find((o) => o.id === dettaglioId) ?? null;

  // Chi conferma un'eliminazione trova il focus sul pulsante di conferma
  useEffect(() => {
    if (confermaAperta) confermaRef.current?.focus();
  }, [confermaAperta]);

  // Le azioni di gruppo lavorano sulle righe selezionate tra quelle visibili
  const scelti = filtrati.filter((o) => selezionati.includes(o.id));
  const daSpedire = scelti.filter((o) => o.stato !== 'spedito');

  // La card di conferma non blocca il resto della pagina: se intanto la selezione si svuota,
  // non resta niente da confermare e la card si chiude.
  useEffect(() => {
    if (scelti.length === 0) setConfermaAperta(false);
  }, [scelti.length]);

  const tutti = filtrati.length > 0 && scelti.length === filtrati.length;
  const alcuni = scelti.length > 0 && !tutti;

  function segnaSpediti() {
    const ids = new Set(daSpedire.map((o) => o.id));
    setOrdini((prev) => prev.map((o) => (ids.has(o.id) ? { ...o, stato: 'spedito' } : o)));
    setMessaggio(plurale('elenco.spediti', ids.size));
    // Il pulsante si disabilita, e un pulsante disabilitato perde il focus: va al titolo dell'elenco
    elencoRef.current?.focus();
  }

  function eliminaScelti() {
    const ids = new Set(scelti.map((o) => o.id));
    setOrdini((prev) => prev.filter((o) => !ids.has(o.id)));
    setSelezionati((prev) => prev.filter((id) => !ids.has(id)));
    setMessaggio(plurale('elenco.eliminati', ids.size));
    setConfermaAperta(false);
    // Il pulsante che ha aperto la conferma sparisce con la card: il focus va al titolo dell'elenco
    elencoRef.current?.focus();
  }

  function annullaElimina() {
    setConfermaAperta(false);
    eliminaRef.current?.focus();
  }

  function rimuoviFiltri() {
    setCerca('');
    setStatiScelti([]);
    annunciaFiltro('', []);
    // Il pulsante sparisce con la card dello stato vuoto: il focus va al titolo dell'elenco
    elencoRef.current?.focus();
  }

  function apriDettaglio(id: string, pulsante: HTMLButtonElement) {
    apriRef.current = pulsante;
    setDettaglioId(id);
    // Il focus va al pannello: lo screen reader ne legge il nome, e su uno schermo stretto,
    // dove il pannello sta sotto l'elenco, il browser lo porta in vista.
    dettaglioRef.current?.focus();
  }

  function chiudiDettaglio() {
    setDettaglioId(null);
    // Il pulsante "Chiudi dettaglio" sparisce: il focus torna al cliente da cui si era partiti,
    // se la sua riga c'è ancora, altrimenti al titolo dell'elenco.
    if (apriRef.current?.isConnected) apriRef.current.focus();
    else elencoRef.current?.focus();
  }

  function selezionaTutti(scelta: boolean) {
    setSelezionati(scelta ? filtrati.map((o) => o.id) : []);
  }

  function alternaRiga(id: string, scelta: boolean) {
    setSelezionati((prev) => (scelta ? [...prev, id] : prev.filter((v) => v !== id)));
  }

  const colonne: Column<Ordine>[] = [
    {
      key: 'id',
      // Niente ordinamento su questa colonna: la sua intestazione è la casella "seleziona tutti"
      sortable: false,
      header: (
        <Checkbox
          className="whitespace-nowrap"
          label={t('selezione.tutti')}
          name="seleziona-tutti"
          checked={tutti}
          indeterminate={alcuni}
          onChange={(e) => selezionaTutti(e.target.checked)}
        />
      ),
      render: (o) => (
        <Checkbox
          className="whitespace-nowrap"
          label={o.id}
          name="ordine"
          value={o.id}
          checked={selezionati.includes(o.id)}
          onChange={(e) => alternaRiga(o.id, e.target.checked)}
        />
      ),
    },
    {
      key: 'cliente',
      header: t('elenco.colonnaCliente'),
      render: (o) => (
        <Button
          variant="secondary"
          aria-label={t('elenco.apriDettaglio', { cliente: o.cliente, id: o.id })}
          onClick={(e) => apriDettaglio(o.id, e.currentTarget)}
        >
          {o.cliente}
        </Button>
      ),
    },
    // L'ordinamento usa il codice dello stato, non il testo tradotto: vedi la regola 12 di CLAUDE.md
    { key: 'stato', header: t('elenco.stato'), render: (o) => t(chiaveStato(o.stato)) },
    { key: 'data', header: t('formato.data'), render: (o) => <Data tipo="giorno" valore={o.data} stile="corto" /> },
    { key: 'totale', header: t('elenco.colonnaTotale'), align: 'end', render: (o) => formati.importo(o.totale, 'EUR') },
  ];

  return (
    <main className="mx-auto flex max-w-(--container-lg) flex-col gap-lg p-lg">
      <h1 className="text-xl font-semibold">{t('elenco.titolo')}</h1>

      <section aria-labelledby="filtri-titolo" className="flex flex-col gap-md">
        <h2 id="filtri-titolo" className="text-lg font-semibold">
          {t('elenco.filtri')}
        </h2>
        <div className="flex flex-col gap-md md:flex-row">
          <div className="flex-1">
            <Input
              label={t('elenco.cerca')}
              name="cerca"
              type="search"
              value={cerca}
              onChange={(e) => cambiaCerca(e.target.value)}
              hint={t('elenco.cercaAiuto')}
            />
          </div>
          <div className="flex-1">
            <ComboBox
              multiple
              label={t('elenco.stato')}
              name="stati"
              options={opzioniStato}
              value={statiScelti}
              onChange={cambiaStati}
              hint={t('elenco.statoAiuto')}
              emptyMessage={t('elenco.statoVuoto')}
            />
          </div>
        </div>
      </section>

      {/* Esito dei filtri e delle azioni: lo screen reader annuncia il testo che cambia, senza spostare il focus */}
      <p role="status">{messaggio}</p>

      <div className="flex flex-col gap-lg lg:flex-row">
        <section aria-labelledby="elenco-titolo" className="flex flex-1 flex-col gap-md">
          <h2 id="elenco-titolo" ref={elencoRef} tabIndex={-1} className="text-lg font-semibold">
            {t('elenco.sezione')}
          </h2>

          <div className="flex flex-wrap gap-sm">
            <Button variant="primary" type="button" onClick={segnaSpediti} disabled={daSpedire.length === 0}>
              {t('elenco.segnaSpediti', { n: daSpedire.length })}
            </Button>
            <Button
              variant="danger"
              type="button"
              ref={eliminaRef}
              onClick={() => setConfermaAperta(true)}
              disabled={scelti.length === 0}
            >
              {t('elenco.eliminaSelezionati', { n: scelti.length })}
            </Button>
          </div>

          {confermaAperta && (
            <Card title={t('elenco.confermaTitolo')} level={3}>
              <p id={confermaTestoId}>{plurale('elenco.confermaTesto', scelti.length)}</p>
              <div className="flex flex-wrap gap-sm">
                {/* aria-describedby: con il focus sul pulsante, lo screen reader legge anche l'avviso */}
                <Button variant="danger" ref={confermaRef} aria-describedby={confermaTestoId} onClick={eliminaScelti}>
                  {plurale('elenco.confermaElimina', scelti.length)}
                </Button>
                <Button variant="secondary" onClick={annullaElimina}>
                  {t('azione.annulla')}
                </Button>
              </div>
            </Card>
          )}

          {filtrati.length === 0 ? (
            <Card title={t('elenco.vuotoTitolo')} level={3}>
              <p>{t('elenco.vuotoTesto')}</p>
              <Button variant="secondary" onClick={rimuoviFiltri}>
                {t('elenco.rimuoviFiltri')}
              </Button>
            </Card>
          ) : (
            <Table
              caption={t('elenco.didascalia', { n: filtrati.length })}
              columns={colonne}
              rows={filtrati}
              getRowKey={(o) => o.id}
            />
          )}
        </section>

        {/* tabIndex -1: il pannello riceve il focus dal codice, non entra nel giro di Tab */}
        <aside
          ref={dettaglioRef}
          tabIndex={-1}
          aria-label={t('dettaglio.titolo')}
          className="flex flex-col gap-md lg:w-(--container-column-min) lg:shrink-0"
        >
          <Card title={t('dettaglio.titolo')} level={2}>
            {dettaglio ? (
              <div className="flex flex-col gap-sm">
                <p>{t('dettaglio.ordine', { id: dettaglio.id })}</p>
                <p>{t('dettaglio.cliente', { cliente: dettaglio.cliente })}</p>
                <p>{t('dettaglio.stato', { stato: t(chiaveStato(dettaglio.stato)) })}</p>
                <p>{t('dettaglio.totale', { totale: formati.importo(dettaglio.totale, 'EUR') })}</p>
                <div>
                  <Button variant="secondary" onClick={chiudiDettaglio}>
                    {t('dettaglio.chiudi')}
                  </Button>
                </div>
              </div>
            ) : (
              <p>{t('dettaglio.vuoto')}</p>
            )}
          </Card>
        </aside>
      </div>
    </main>
  );
}

// Lingua, formato e tema si provano dall'indirizzo: enterprise.html?lingua=en&formato=de-DE&tema=scuro.
// Sono tre scelte separate: la lingua non decide il formato (capitolo 11). Un valore non previsto
// vale il predefinito (la prima regione dell'elenco, l'Italia). Un'applicazione vera le prende dalle preferenze dell'utente (capitoli 10, 11 e 14).
const parametri = new URLSearchParams(location.search);
const lingua = lingue.find((l) => l.codice === parametri.get('lingua'))?.codice ?? 'it';
const regione = regioni.find((r) => r.codice === parametri.get('formato'))?.codice ?? regioni[0].codice;
document.documentElement.lang = lingua;
if (parametri.get('tema') === 'scuro') document.documentElement.dataset.theme = 'dark';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LinguaProvider lingua={lingua}>
      <FormatoProvider regione={regione}>
        <SchermataOrdini />
      </FormatoProvider>
    </LinguaProvider>
  </StrictMode>,
);
