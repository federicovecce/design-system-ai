import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/app.css';
import '../tokens/tokens.css';
import { Button, Card, ComboBox, Input, Table, type Column, type ComboOption } from '../src';

// Schermata enterprise di esempio (capitolo 12): elenco ordini con filtri, ordinamento,
// pannello di dettaglio e azioni di gruppo. Usa solo i componenti di src/ e classi di layout del tema.

type Ordine = { id: string; cliente: string; stato: string; data: string; totale: number };

const ordiniIniziali: Ordine[] = [
  { id: '1042', cliente: 'Rossi Srl', stato: 'Spedito', data: '2026-11-03', totale: 249 },
  { id: '1043', cliente: 'Bianchi', stato: 'In preparazione', data: '2026-11-05', totale: 38.5 },
  { id: '1044', cliente: 'Verdi SpA', stato: 'Da confermare', data: '2026-11-08', totale: 1120 },
  { id: '1045', cliente: 'Neri & Figli', stato: 'Spedito', data: '2026-11-12', totale: 7430 },
  { id: '1046', cliente: 'Gialli Srl', stato: 'Da confermare', data: '2026-11-14', totale: 96 },
  { id: '1047', cliente: 'Blu Logistica', stato: 'In preparazione', data: '2026-11-20', totale: 2180.5 },
  { id: '1048', cliente: 'Rossi Srl', stato: 'Spedito', data: '2026-11-22', totale: 12.9 },
  { id: '1049', cliente: 'Viola Tessuti', stato: 'Da confermare', data: '2026-11-27', totale: 540 },
];

const stati: ComboOption[] = [
  { value: 'Da confermare', label: 'Da confermare' },
  { value: 'In preparazione', label: 'In preparazione' },
  { value: 'Spedito', label: 'Spedito' },
];

// Intl scrive l'importo come in italiano: 7.430,00 €
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });

// La data resta AAAA-MM-GG nei dati, così l'ordinamento di testo è anche cronologico;
// la tabella la mostra come si scrive in italiano.
const dataIt = (iso: string) => iso.split('-').reverse().join('/');

function SchermataOrdini() {
  const [ordini, setOrdini] = useState(ordiniIniziali);
  const [cerca, setCerca] = useState('');
  const [statiScelti, setStatiScelti] = useState<string[]>([]);
  const [selezionato, setSelezionato] = useState<string | null>(null);
  const [confermaAperta, setConfermaAperta] = useState(false);
  const [messaggio, setMessaggio] = useState('');
  const confermaRef = useRef<HTMLButtonElement>(null);
  const eliminaRef = useRef<HTMLButtonElement>(null);
  const elencoRef = useRef<HTMLHeadingElement>(null);

  // Il filtro vive nella pagina: la tabella riceve solo le righe che passano.
  // Con statiScelti vuoto non si filtra per stato.
  const filtrati = useMemo(() => {
    const q = cerca.trim().toLowerCase();
    return ordini.filter(
      (o) =>
        (statiScelti.length === 0 || statiScelti.includes(o.stato)) &&
        (q === '' || o.cliente.toLowerCase().includes(q) || o.id.includes(q)),
    );
  }, [ordini, cerca, statiScelti]);

  // Il dettaglio segue l'ordine ancora presente: se un'azione lo elimina, il pannello si chiude da solo
  const dettaglio = ordini.find((o) => o.id === selezionato) ?? null;

  // Chi conferma un'eliminazione trova il focus sul pulsante di conferma
  useEffect(() => {
    if (confermaAperta) confermaRef.current?.focus();
  }, [confermaAperta]);

  const daSpedire = filtrati.filter((o) => o.stato !== 'Spedito');

  function segnaSpediti() {
    const ids = new Set(daSpedire.map((o) => o.id));
    setOrdini((prev) => prev.map((o) => (ids.has(o.id) ? { ...o, stato: 'Spedito' } : o)));
    setMessaggio(`${ids.size} ordini segnati come spediti.`);
  }

  function eliminaFiltrati() {
    const ids = new Set(filtrati.map((o) => o.id));
    setOrdini((prev) => prev.filter((o) => !ids.has(o.id)));
    setMessaggio(`${ids.size} ordini eliminati.`);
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
  }

  const colonne: Column<Ordine>[] = [
    {
      key: 'id',
      header: 'Ordine',
      render: (o) => (
        <Button variant="secondary" aria-label={`Apri i dettagli dell'ordine ${o.id}`} onClick={() => setSelezionato(o.id)}>
          {o.id}
        </Button>
      ),
    },
    { key: 'cliente', header: 'Cliente' },
    { key: 'stato', header: 'Stato' },
    { key: 'data', header: 'Data', render: (o) => dataIt(o.data) },
    { key: 'totale', header: 'Totale', align: 'end', render: (o) => euro.format(o.totale) },
  ];

  return (
    <main className="mx-auto flex max-w-(--container-md) flex-col gap-lg p-lg">
      <h1 className="text-xl font-semibold">Ordini</h1>

      <section aria-labelledby="filtri-titolo" className="flex flex-col gap-md">
        <h2 id="filtri-titolo" className="text-lg font-semibold">
          Filtri
        </h2>
        <div className="flex flex-col gap-md md:flex-row">
          <div className="flex-1">
            <Input
              label="Cerca per cliente o numero d'ordine"
              name="cerca"
              type="search"
              value={cerca}
              onChange={(e) => setCerca(e.target.value)}
              hint="Scrivi il nome del cliente o le prime cifre del numero."
            />
          </div>
          <div className="flex-1">
            <ComboBox
              multiple
              label="Stato"
              name="stati"
              options={stati}
              value={statiScelti}
              onChange={setStatiScelti}
              hint="Nessuna scelta: mostra tutti gli stati."
              emptyMessage="Nessuno stato trovato."
            />
          </div>
        </div>
      </section>

      {/* Lo stato dei risultati e dei messaggi di azione: lo screen reader annuncia il testo che cambia */}
      <p role="status">{messaggio}</p>

      <div className="flex flex-col gap-lg lg:flex-row">
        <section aria-labelledby="elenco-titolo" className="flex flex-1 flex-col gap-md">
          <h2 id="elenco-titolo" ref={elencoRef} tabIndex={-1} className="text-lg font-semibold">
            Elenco
          </h2>

          <div className="flex flex-wrap gap-sm">
            <Button variant="primary" type="button" onClick={segnaSpediti} disabled={daSpedire.length === 0}>
              Segna come spediti ({daSpedire.length})
            </Button>
            <Button
              variant="danger"
              type="button"
              ref={eliminaRef}
              onClick={() => setConfermaAperta(true)}
              disabled={filtrati.length === 0}
            >
              Elimina i risultati
            </Button>
          </div>

          {confermaAperta && (
            <Card title="Confermi l'eliminazione?" level={3}>
              <p>
                Verranno eliminati {filtrati.length} ordini. L'azione non si può annullare.
              </p>
              <div className="flex flex-wrap gap-sm">
                <Button variant="danger" ref={confermaRef} onClick={eliminaFiltrati}>
                  Elimina {filtrati.length} ordini
                </Button>
                <Button variant="secondary" onClick={annullaElimina}>
                  Annulla
                </Button>
              </div>
            </Card>
          )}

          {filtrati.length === 0 ? (
            <Card title="Nessun ordine corrisponde ai filtri" level={3}>
              <p>Cambia la ricerca o rimuovi gli stati scelti.</p>
              <Button variant="secondary" onClick={rimuoviFiltri}>
                Rimuovi i filtri
              </Button>
            </Card>
          ) : (
            <Table
              caption={`Ordini (${filtrati.length})`}
              columns={colonne}
              rows={filtrati}
              getRowKey={(o) => o.id}
            />
          )}
        </section>

        <aside aria-labelledby="dettaglio-titolo" className="flex flex-col gap-md lg:max-w-(--container-sm)">
          <Card title="Dettaglio ordine" level={2}>
            {dettaglio ? (
              <div className="flex flex-col gap-sm">
                <p>Ordine {dettaglio.id}</p>
                <p>Cliente: {dettaglio.cliente}</p>
                <p>Stato: {dettaglio.stato}</p>
                <p>Totale: {euro.format(dettaglio.totale)}</p>
                <div>
                  <Button variant="secondary" onClick={() => setSelezionato(null)}>
                    Chiudi dettaglio
                  </Button>
                </div>
              </div>
            ) : (
              <p>Scegli un ordine dalla tabella per vederne il dettaglio.</p>
            )}
          </Card>
        </aside>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SchermataOrdini />
  </StrictMode>,
);
