import { useCallback, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, Caricamento, Card, Data, Notifica, useFormati } from '@federicovecce/design-system';
import { useTraduttoreApp, type Chiave } from '../i18n/traduttore';
import { richiediOrdiniTipizzati } from '../dati/ordini';
import { useRichiesta } from '../dati/useRichiesta';
import type { Ordine } from '../dati/confine.ts';
import { Titolo } from './Titolo';

const CHIAVE_STATO = {
  da_confermare: 'stato.daConfermare',
  in_preparazione: 'stato.inPreparazione',
  spedito: 'stato.spedito',
} as const;

// Il dettaglio carica l'ordine indicato nell'indirizzo. Gli stati sono gli stessi dell'elenco:
// caricamento, errore con nuovo tentativo, ordine non trovato, dati.
// La pagina ha tre livelli: il ritorno all'elenco, l'intestazione (numero, cliente, azione)
// e una Card con i dati dell'ordine, in una griglia di etichette e valori.
export function DettaglioOrdine() {
  const { id } = useParams();
  const { t } = useTraduttoreApp();
  const richiedi = useCallback(
    (signal: AbortSignal) =>
      richiediOrdiniTipizzati(signal).then((elenco) => elenco.find((o) => o.id === id) ?? null),
    [id],
  );
  const { stato, riprova } = useRichiesta(richiedi);

  // L'errore ha una sola regione, sempre presente e vuota finché serve: una regione che nasce
  // insieme al testo spesso non viene letta (README di Notifica).
  const errore =
    stato.stato === 'fallita'
      ? t('errore.caricamento')
      : stato.stato === 'riuscita' && stato.dati === null
        ? t('dettaglio.nonTrovato')
        : null;

  return (
    <main className="flex max-w-(--container-md) flex-col gap-lg">
      <Link to="/ordini" className="text-sm text-text-secondary">
        {t('dettaglio.tornaElenco')}
      </Link>

      {(stato.stato !== 'riuscita' || stato.dati === null) && <Titolo chiave="dettaglio.titolo" />}
      <Notifica tono="errore">{errore}</Notifica>
      {stato.stato === 'in_corso' && <Caricamento />}
      {stato.stato === 'fallita' && (
        <div>
          <Button variant="secondary" onClick={riprova}>{t('azione.riprova')}</Button>
        </div>
      )}
      {stato.stato === 'riuscita' && stato.dati !== null && <Scheda ordine={stato.dati} />}
    </main>
  );
}

function Scheda({ ordine }: { ordine: Ordine }) {
  const { t } = useTraduttoreApp();
  const { importo } = useFormati();
  const navigate = useNavigate();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <Titolo chiave="dettaglio.ordine" variabili={{ id: ordine.id }} />
          <p className="text-lg text-text-secondary">{ordine.cliente}</p>
        </div>
        <Button variant="primary" onClick={() => navigate(`/ordini/${ordine.id}/modifica`)}>
          {t('dettaglio.modifica')}
        </Button>
      </div>

      <Card title={t('dettaglio.titolo')} level={2}>
        <dl className="flex flex-wrap gap-lg">
          <Voce etichetta="elenco.stato">{t(CHIAVE_STATO[ordine.stato])}</Voce>
          <Voce etichetta="elenco.colonnaTotale">{importo(ordine.totale)}</Voce>
          <Voce etichetta="elenco.colonnaScadenza"><Data tipo="giorno" valore={ordine.scadenza} /></Voce>
          <Voce etichetta="dettaglio.creatoIl"><Data tipo="istante" valore={ordine.creato} /></Voce>
          {ordine.dataSpedizione && (
            <Voce etichetta="form.campoDataSpedizione"><Data tipo="giorno" valore={ordine.dataSpedizione} /></Voce>
          )}
        </dl>
      </Card>
    </>
  );
}

// Una coppia etichetta e valore: l'etichetta piccola e attenuata, il valore in evidenza.
// Le coppie vanno a capo quando una colonna scenderebbe sotto il token layout.column.min.
// Non si usa la utility grid di Tailwind: il pacchetto ha una classe .grid (componente Grid)
// con lo stesso nome, che la sovrascrive.
function Voce({ etichetta, children }: { etichetta: Chiave; children: ReactNode }) {
  const { t } = useTraduttoreApp();
  return (
    <div className="flex grow basis-(--container-column-min) flex-col gap-xs">
      <dt className="text-sm text-text-muted">{t(etichetta)}</dt>
      <dd className="text-lg font-semibold text-text-default">{children}</dd>
    </div>
  );
}
