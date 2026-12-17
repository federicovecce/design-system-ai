import { useEffect, useId, useRef, useState, useCallback, type FormEvent } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router';
import {
  Button,
  Card,
  Caricamento,
  ComboBox,
  Input,
  Notifica,
  leggiNumero,
  usePreferenzeFormato,
  useFormati,
  type Chiave,
} from '@federicovecce/design-system';
import { useTraduttoreApp } from '../i18n/traduttore';
import { richiediOrdiniTipizzati } from '../dati/ordini';
import { salvaOrdine } from '../dati/ordini';
import { useRichiesta } from '../dati/useRichiesta';
import { schemaOrdine } from '../dati/ordineSchema';
import { STATI_ORDINE, type StatoOrdine } from '../dati/stati.ts';
import type { Ordine } from '../dati/confine.ts';
import { Titolo } from './Titolo';

// La bozza tiene i campi come l'utente li scrive: il totale è testo, letto solo al momento di inviare.
type Bozza = { cliente: string; stato: StatoOrdine | ''; totale: string; scadenza: string; dataSpedizione: string };

const CHIAVE_STATO: Record<StatoOrdine, Chiave> = {
  da_confermare: 'stato.daConfermare',
  in_preparazione: 'stato.inPreparazione',
  spedito: 'stato.spedito',
};

type Numero = (n: number, decimali?: number) => string;

function bozzaVuota(): Bozza {
  return { cliente: '', stato: '', totale: '', scadenza: '', dataSpedizione: '' };
}

function bozzaDa(o: Ordine, numero: Numero): Bozza {
  return {
    cliente: o.cliente,
    stato: o.stato,
    totale: numero(o.totale, 2),
    scadenza: o.scadenza,
    dataSpedizione: o.dataSpedizione ?? '',
  };
}

// Il nuovo ordine e la modifica usano lo stesso form. Il form riceve la bozza iniziale.
export function NuovoOrdine() {
  return <FormOrdine id={null} iniziale={bozzaVuota()} />;
}

export function ModificaOrdine() {
  const { id } = useParams();
  const { t } = useTraduttoreApp();
  const { numero } = useFormati();
  const richiedi = useCallback(
    (signal: AbortSignal) =>
      richiediOrdiniTipizzati(signal).then((elenco) => elenco.find((o) => o.id === id) ?? null),
    [id],
  );
  const { stato, riprova } = useRichiesta(richiedi);

  if (stato.stato === 'in_corso') return <><Titolo chiave="form.titoloModifica" /><Caricamento /></>;
  if (stato.stato === 'fallita') {
    return (
      <>
        <Titolo chiave="form.titoloModifica" />
        <Notifica tono="errore">{t('errore.caricamento')}</Notifica>
        <Button variant="primary" onClick={riprova}>{t('azione.riprova')}</Button>
      </>
    );
  }
  if (stato.dati === null) {
    return (
      <>
        <Titolo chiave="form.titoloModifica" />
        <Notifica tono="errore">{t('dettaglio.nonTrovato')}</Notifica>
      </>
    );
  }
  return <FormOrdine key={id} id={id ?? null} iniziale={bozzaDa(stato.dati, numero)} />;
}

function FormOrdine({ id, iniziale }: { id: string | null; iniziale: Bozza }) {
  const { t } = useTraduttoreApp();
  const { regione } = usePreferenzeFormato();
  const navigate = useNavigate();
  const [bozza, setBozza] = useState<Bozza>(iniziale);
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [salvataggio, setSalvataggio] = useState<'fermo' | 'in_corso' | 'fallito'>('fermo');
  const riepilogoRef = useRef<HTMLDivElement>(null);
  // Il ComboBox non ha un id: il link del riepilogo raggiunge il suo campo con questo ref.
  const statoRef = useRef<HTMLInputElement>(null);
  // L'id del testo di conferma lo genera React: è unico anche se la pagina compare due volte.
  const avvisoId = useId();

  // Il blocco di uscita guarda le modifiche non salvate. Dopo un salvataggio riuscito non serve.
  const sporco = JSON.stringify(bozza) !== JSON.stringify(iniziale);
  const sporcoRef = useRef(sporco);
  sporcoRef.current = sporco;
  const salvatoRef = useRef(false);
  const blocco = useBlocker(({ currentLocation, nextLocation }) =>
    sporcoRef.current && !salvatoRef.current && currentLocation.pathname !== nextLocation.pathname,
  );

  // Con errori, il focus va al riepilogo in cima, così chi usa uno screen reader li sente.
  useEffect(() => {
    if (Object.keys(errori).length > 0) riepilogoRef.current?.focus();
  }, [errori]);

  function cambia(parziale: Partial<Bozza>) {
    setBozza((attuale) => ({ ...attuale, ...parziale }));
  }

  async function invia(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const esito = schemaOrdine.safeParse({
      cliente: bozza.cliente,
      stato: bozza.stato || undefined,
      totale: leggiNumero(bozza.totale, regione) ?? Number.NaN,
      scadenza: bozza.scadenza,
      dataSpedizione: bozza.dataSpedizione || undefined,
    });
    if (!esito.success) {
      const mappa: Record<string, string> = {};
      for (const issue of esito.error.issues) mappa[String(issue.path[0])] ??= issue.message;
      setErrori(mappa);
      return;
    }
    setErrori({});
    setSalvataggio('in_corso');
    const dati = esito.data;
    try {
      const salvato = await salvaOrdine(id, {
        cliente: dati.cliente,
        stato: dati.stato,
        totale: dati.totale,
        scadenza: dati.scadenza,
        dataSpedizione: dati.stato === 'spedito' ? dati.dataSpedizione : undefined,
      });
      salvatoRef.current = true;
      navigate(`/ordini/${salvato.id}`);
    } catch {
      setSalvataggio('fallito');
    }
  }

  const erroreDi = (campo: string) => (errori[campo] ? t(errori[campo] as Chiave) : undefined);

  // Il link del riepilogo porta il focus al campo sbagliato, non solo alla sua ancora.
  function vaiAlCampo(campo: string) {
    const elemento = campo === 'stato' ? statoRef.current : document.getElementById(campo);
    elemento?.focus();
  }
  const opzioniStato = STATI_ORDINE.map((s) => ({ value: s, label: t(CHIAVE_STATO[s]) }));

  return (
    <main>
      <Titolo chiave={id ? 'form.titoloModifica' : 'form.titoloNuovo'} />

      {Object.keys(errori).length > 0 && (
        <div role="alert" tabIndex={-1} ref={riepilogoRef}>
          <h2>{t('form.riepilogoTitolo')}</h2>
          <ul>
            {Object.entries(errori).map(([campo, chiave]) => (
              <li key={campo}>
                <a
                  href={`#${campo}`}
                  onClick={(evento) => {
                    evento.preventDefault();
                    vaiAlCampo(campo);
                  }}
                >
                  {t(chiave as Chiave)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={invia} noValidate>
        <Input
          id="cliente"
          label={t('form.campoCliente')}
          value={bozza.cliente}
          onChange={(e) => cambia({ cliente: e.target.value })}
          error={erroreDi('cliente')}
        />
        <ComboBox
          ref={statoRef}
          name="stato"
          label={t('form.campoStato')}
          options={opzioniStato}
          value={bozza.stato || null}
          onChange={(v) => cambia({ stato: (v ?? '') as StatoOrdine | '' })}
          required
          error={erroreDi('stato')}
        />
        {/* Sezione che dipende dallo stato: la data di spedizione serve solo per un ordine spedito. */}
        {bozza.stato === 'spedito' && (
          <Input
            id="dataSpedizione"
            type="date"
            label={t('form.campoDataSpedizione')}
            value={bozza.dataSpedizione}
            onChange={(e) => cambia({ dataSpedizione: e.target.value })}
            error={erroreDi('dataSpedizione')}
          />
        )}
        <Input
          id="scadenza"
          type="date"
          label={t('form.campoScadenza')}
          value={bozza.scadenza}
          onChange={(e) => cambia({ scadenza: e.target.value })}
          error={erroreDi('scadenza')}
        />
        <Input
          id="totale"
          inputMode="decimal"
          label={t('form.campoTotale')}
          hint={t('form.campoTotaleAiuto')}
          value={bozza.totale}
          onChange={(e) => cambia({ totale: e.target.value })}
          error={erroreDi('totale')}
        />

        <div>
          <Button variant="primary" type="submit" disabled={salvataggio === 'in_corso'}>
            {t('azione.salva')}
          </Button>
          <Button variant="secondary" onClick={() => navigate(id ? `/ordini/${id}` : '/ordini')}>
            {t('azione.annulla')}
          </Button>
        </div>
        {salvataggio === 'in_corso' && <p role="status">{t('form.salvataggioInCorso')}</p>}
        {salvataggio === 'fallito' && <Notifica tono="errore">{t('form.errore.salvataggio')}</Notifica>}
      </form>

      {blocco.state === 'blocked' && (
        <Card title={t('form.uscita.titolo')} tono="pericolo" level={2}
          actions={
            <>
              <Button variant="danger" autoFocus aria-describedby={avvisoId} onClick={() => blocco.proceed()}>
                {t('form.uscita.esci')}
              </Button>
              <Button variant="secondary" onClick={() => blocco.reset()}>{t('form.uscita.resta')}</Button>
            </>
          }
        >
          <span id={avvisoId}>{t('form.uscita.testo')}</span>
        </Card>
      )}
    </main>
  );
}
