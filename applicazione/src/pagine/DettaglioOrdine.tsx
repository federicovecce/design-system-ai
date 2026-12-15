import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Caricamento, Data, Notifica, useFormati } from '@federicovecce/design-system';
import { useTraduttoreApp } from '../i18n/traduttore';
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
export function DettaglioOrdine() {
  const { id } = useParams();
  const { t } = useTraduttoreApp();
  const { importo } = useFormati();
  const richiedi = useCallback(
    (signal: AbortSignal) =>
      richiediOrdiniTipizzati(signal).then((elenco) => elenco.find((o) => o.id === id) ?? null),
    [id],
  );
  const { stato, riprova } = useRichiesta(richiedi);

  return (
    <main>
      <Titolo chiave="dettaglio.titolo" />
      {stato.stato === 'in_corso' && <Caricamento />}
      {stato.stato === 'fallita' && (
        <>
          <Notifica tono="errore">{t('errore.caricamento')}</Notifica>
          <Button variant="primary" onClick={riprova}>{t('azione.riprova')}</Button>
        </>
      )}
      {stato.stato === 'riuscita' && (stato.dati === null ? (
        <Notifica tono="errore">{t('dettaglio.nonTrovato')}</Notifica>
      ) : (
        <Scheda ordine={stato.dati} importo={importo} />
      ))}
    </main>
  );
}

function Scheda({ ordine, importo }: { ordine: Ordine; importo: (n: number) => string }) {
  const { t } = useTraduttoreApp();
  const navigate = useNavigate();
  return (
    <section aria-label={t('dettaglio.ordine', { id: ordine.id })}>
      <h2>{t('dettaglio.ordine', { id: ordine.id })}</h2>
      <p>{t('dettaglio.cliente', { cliente: ordine.cliente })}</p>
      <p>{t('dettaglio.stato', { stato: t(CHIAVE_STATO[ordine.stato]) })}</p>
      <p>{t('dettaglio.totale', { totale: importo(ordine.totale) })}</p>
      <dl>
        <dt>{t('elenco.colonnaScadenza')}</dt>
        <dd><Data tipo="giorno" valore={ordine.scadenza} /></dd>
        <dt>{t('dettaglio.creatoIl')}</dt>
        <dd><Data tipo="istante" valore={ordine.creato} /></dd>
      </dl>
      <Button variant="secondary" onClick={() => navigate(`/ordini/${ordine.id}/modifica`)}>{t('dettaglio.modifica')}</Button>
    </section>
  );
}
