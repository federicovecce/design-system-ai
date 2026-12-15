import { useEffect, useRef, useState, type RefObject } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import {
  Button,
  Caricamento,
  Card,
  Checkbox,
  ComboBox,
  Data,
  Input,
  Notifica,
  Paginazione,
  Table,
  useFormati,
  useTraduttore,
  type Chiave,
  type Column,
} from '@federicovecce/design-system';
import { useTraduttoreApp } from '../i18n/traduttore';
import { richiediOrdiniTipizzati } from '../dati/ordini';
import { eliminaOrdini, segnaSpediti } from '../dati/ordini';
import { useRichiesta } from '../dati/useRichiesta';
import { applicaFiltri, leggiFiltri, paginaDi, scriviFiltri, type Filtri } from '../dati/filtri';
import { STATI_ORDINE, type StatoOrdine } from '../dati/stati.ts';
import type { Ordine } from '../dati/confine.ts';
import { Titolo } from './Titolo';

const CHIAVE_STATO: Record<StatoOrdine, Chiave> = {
  da_confermare: 'stato.daConfermare',
  in_preparazione: 'stato.inPreparazione',
  spedito: 'stato.spedito',
};

// I filtri e la pagina stanno nell'indirizzo: la lista si può copiare in un'altra scheda.
// Cambiare un filtro torna alla prima pagina. Un filtro che cambia a ogni lettera
// sostituisce la voce di cronologia, così il tasto indietro non fa un passo per lettera.
export function ElencoOrdini() {
  const { t } = useTraduttoreApp();
  const { plurale } = useTraduttore();
  const { importo } = useFormati();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const filtri = leggiFiltri(params);
  const { stato, riprova } = useRichiesta(richiediOrdiniTipizzati);
  const [selezionati, setSelezionati] = useState<string[]>([]);
  const [esito, setEsito] = useState<{ tono: 'informativo' | 'errore'; testo: string } | null>(null);
  const [confermaAperta, setConfermaAperta] = useState(false);
  const [inAggiornamento, setInAggiornamento] = useState(false);
  // Dopo un'eliminazione riuscita il focus cadeva nel corpo della pagina (il pulsante
  // di eliminazione si disabilita). Lo riportiamo sul titolo, e l'esito si legge dalla notifica.
  const titoloRef = useRef<HTMLHeadingElement>(null);
  const azioniRef = useRef<HTMLDivElement>(null);
  const n = selezionati.length;

  // La conferma si chiude da sola se la selezione si svuota (come la scheda del modello enterprise).
  useEffect(() => {
    if (n === 0) setConfermaAperta(false);
  }, [n]);

  // Annullare riporta il focus al pulsante che ha aperto la conferma.
  function annullaConferma() {
    setConfermaAperta(false);
    azioniRef.current?.querySelector<HTMLButtonElement>('[data-azione="elimina"]')?.focus();
  }

  // Ogni cambio di filtro o di pagina svuota la selezione: non resta selezionato un ordine nascosto.
  function cambia(nuovi: Partial<Filtri>, sostituisci = true) {
    setParams(scriviFiltri({ ...filtri, ...nuovi }), { replace: sostituisci });
    setSelezionati([]);
    setEsito(null);
  }

  async function segnaComeSpediti() {
    setInAggiornamento(true);
    const n = selezionati.length;
    try {
      await segnaSpediti(selezionati);
      setEsito({ tono: 'informativo', testo: plurale('elenco.spediti', n) });
      setSelezionati([]);
    } catch {
      setEsito({ tono: 'errore', testo: t('elenco.errore.segnaSpediti') });
    } finally {
      setInAggiornamento(false);
      riprova();
    }
  }

  // Il dialogo chiede conferma. Se l'eliminazione fallisce, la selezione resta com'è.
  async function eliminaSelezionati() {
    setConfermaAperta(false);
    setInAggiornamento(true);
    const n = selezionati.length;
    try {
      await eliminaOrdini(selezionati);
      setEsito({ tono: 'informativo', testo: plurale('elenco.eliminati', n) });
      setSelezionati([]);
      titoloRef.current?.focus();
    } catch {
      setEsito({ tono: 'errore', testo: t('elenco.errore.eliminazione') });
    } finally {
      setInAggiornamento(false);
      riprova();
    }
  }

  function alternaSelezione(id: string) {
    setSelezionati((attuali) =>
      attuali.includes(id) ? attuali.filter((x) => x !== id) : [...attuali, id],
    );
  }

  const filtriAttivi = filtri.q !== '' || filtri.stati.length > 0;
  const opzioniStato = STATI_ORDINE.map((s) => ({ value: s, label: t(CHIAVE_STATO[s]) }));

  return (
    <main>
      <Titolo chiave="elenco.titolo" ref={titoloRef} />
      <Button variant="primary" onClick={() => navigate('/ordini/nuovo')}>{t('elenco.nuovo')}</Button>
      <section aria-labelledby="filtri-titolo">
        <h2 id="filtri-titolo">{t('elenco.filtri')}</h2>
        <Input
          type="search"
          label={t('elenco.cerca')}
          hint={t('elenco.cercaAiuto')}
          value={filtri.q}
          onChange={(e) => cambia({ q: e.target.value, pagina: 1 }, true)}
        />
        <ComboBox
          name="stato"
          label={t('elenco.stato')}
          hint={t('elenco.statoAiuto')}
          options={opzioniStato}
          multiple
          value={filtri.stati}
          onChange={(stati) => cambia({ stati: stati as StatoOrdine[], pagina: 1 })}
        />
        {filtriAttivi && (
          <Button variant="secondary" onClick={() => cambia({ q: '', stati: [], pagina: 1 })}>
            {t('elenco.rimuoviFiltri')}
          </Button>
        )}
      </section>

      {esito && <Notifica tono={esito.tono}>{esito.testo}</Notifica>}

      {stato.stato === 'in_corso' && <Caricamento />}

      {stato.stato === 'fallita' && (
        <>
          <Notifica tono="errore">{t('errore.caricamento')}</Notifica>
          <Button variant="secondary" onClick={riprova}>{t('azione.riprova')}</Button>
        </>
      )}

      {stato.stato === 'riuscita' && (
        <ListaRiuscita
          ordini={stato.dati}
          filtri={filtri}
          selezionati={selezionati}
          inAggiornamento={inAggiornamento}
          alternaSelezione={alternaSelezione}
          setSelezionati={setSelezionati}
          segnaComeSpediti={segnaComeSpediti}
          apriConferma={() => setConfermaAperta(true)}
          cambiaPagina={(pagina) => cambia({ pagina }, false)}
          rimuoviFiltri={() => cambia({ q: '', stati: [], pagina: 1 })}
          importo={importo}
          plurale={plurale}
          t={t}
          azioniRef={azioniRef}
        />
      )}
      {confermaAperta && (
        <Card title={t('elenco.confermaTitolo')} tono="pericolo" level={2}
          actions={
            <>
              <Button variant="danger" autoFocus aria-describedby="avviso-eliminazione" onClick={eliminaSelezionati}>
                {plurale('elenco.confermaElimina', n)}
              </Button>
              <Button variant="secondary" onClick={annullaConferma}>{t('azione.annulla')}</Button>
            </>
          }
        >
          <span id="avviso-eliminazione">{plurale('elenco.confermaTesto', n)}</span>
        </Card>
      )}
    </main>
  );
}

type ListaProps = {
  ordini: Ordine[];
  filtri: Filtri;
  selezionati: string[];
  inAggiornamento: boolean;
  alternaSelezione: (id: string) => void;
  setSelezionati: (ids: string[]) => void;
  segnaComeSpediti: () => void;
  apriConferma: () => void;
  cambiaPagina: (pagina: number) => void;
  rimuoviFiltri: () => void;
  importo: (n: number, valuta?: string) => string;
  plurale: ReturnType<typeof useTraduttore>['plurale'];
  t: ReturnType<typeof useTraduttoreApp>['t'];
  // Il contenitore dei pulsanti di gruppo: il focus torna al pulsante di eliminazione quando si annulla
  azioniRef: RefObject<HTMLDivElement | null>;
};

// La lista vera e propria, con i dati già arrivati. I filtri si applicano qui,
// sui dati caricati: il server finto non filtra.
function ListaRiuscita({
  ordini, filtri, selezionati, inAggiornamento, alternaSelezione, setSelezionati,
  segnaComeSpediti, apriConferma, cambiaPagina, rimuoviFiltri, importo, plurale, t, azioniRef,
}: ListaProps) {
  const visibili = applicaFiltri(ordini, filtri);
  const pagina = paginaDi(visibili, filtri.pagina);

  if (ordini.length === 0 || visibili.length === 0) {
    const conFiltri = filtri.q !== '' || filtri.stati.length > 0;
    if (ordini.length === 0) {
      return <p>{t('elenco.vuotoAssoluto')}</p>;
    }
    return (
      <div>
        <p>{t('elenco.vuotoTitolo')}</p>
        <p>{t('elenco.vuotoTesto')}</p>
        {conFiltri && <Button variant="secondary" onClick={rimuoviFiltri}>{t('elenco.rimuoviFiltri')}</Button>}
      </div>
    );
  }

  const tuttiVisibili = pagina.voci.every((o) => selezionati.includes(o.id));
  const qualcheVisibile = pagina.voci.some((o) => selezionati.includes(o.id));

  function alternaTutti() {
    const ids = pagina.voci.map((o) => o.id);
    if (tuttiVisibili) setSelezionati(selezionati.filter((id) => !ids.includes(id)));
    else setSelezionati([...new Set([...selezionati, ...ids])]);
  }

  // Ordinare con Table ordina solo le righe della pagina visibile: l'ordine
  // sull'intero elenco richiederebbe di passarlo al server.
  const colonne: Column<Ordine>[] = [
    {
      key: 'id',
      sortable: false,
      header: (
        <Checkbox
          label={t('selezione.tutti')}
          checked={tuttiVisibili}
          indeterminate={!tuttiVisibili && qualcheVisibile}
          onChange={alternaTutti}
        />
      ),
      render: (o) => (
        <Checkbox
          label={o.id}
          checked={selezionati.includes(o.id)}
          onChange={() => alternaSelezione(o.id)}
        />
      ),
    },
    {
      key: 'cliente',
      header: t('elenco.colonnaCliente'),
      render: (o) => (
        <Link to={`/ordini/${o.id}`} aria-label={t('elenco.apriDettaglio', { cliente: o.cliente, id: o.id })}>
          {o.cliente}
        </Link>
      ),
    },
    {
      key: 'scadenza',
      header: t('elenco.colonnaScadenza'),
      render: (o) => <Data tipo="giorno" valore={o.scadenza} />,
    },
    { key: 'stato', header: t('elenco.stato'), render: (o) => t(CHIAVE_STATO[o.stato]) },
    { key: 'totale', header: t('elenco.colonnaTotale'), align: 'end', render: (o) => importo(o.totale) },
  ];

  return (
    <>
      <p>{plurale('elenco.risultati', visibili.length)}</p>
      <div ref={azioniRef}>
        <Button
          variant="secondary"
          disabled={selezionati.length === 0 || inAggiornamento}
          onClick={segnaComeSpediti}
        >
          {t('elenco.segnaSpediti', { n: selezionati.length })}
        </Button>
        <Button
          variant="danger"
          data-azione="elimina"
          disabled={selezionati.length === 0 || inAggiornamento}
          onClick={apriConferma}
        >
          {t('elenco.eliminaSelezionati', { n: selezionati.length })}
        </Button>
      </div>
      <Table caption={t('elenco.didascalia', { n: visibili.length })} columns={colonne} rows={pagina.voci} getRowKey={(o) => o.id} />
      <Paginazione pagina={pagina.pagina} pagineTotali={pagina.pagineTotali} onCambia={cambiaPagina} />
    </>
  );
}
