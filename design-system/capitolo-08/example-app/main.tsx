import { StrictMode, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/app.css';
import '../tokens/tokens.css';
import { Button, Card, ComboBox, Grid, Input, Table, type Column, type ComboOption } from '../src';

type Ordine = { id: string; cliente: string; stato: string; totale: number };

const ordini: Ordine[] = [
  { id: '1042', cliente: 'Rossi Srl', stato: 'Spedito', totale: 249 },
  { id: '1043', cliente: 'Bianchi', stato: 'In preparazione', totale: 38.5 },
  { id: '1044', cliente: 'Verdi SpA', stato: 'Da confermare', totale: 1120 },
];

// Intl formatta come si scrive in italiano: virgola decimale e simbolo dopo la cifra.
// Per l'italiano le migliaia si separano da 10.000 in su: 1120,00 €, ma 12.500,00 €.
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });

const colonne: Column<Ordine>[] = [
  { key: 'id', header: 'Ordine' },
  { key: 'cliente', header: 'Cliente' },
  { key: 'stato', header: 'Stato' },
  {
    key: 'totale',
    header: 'Totale',
    align: 'end',
    render: (o) => euro.format(o.totale),
  },
];

const paesi: ComboOption[] = [
  { value: 'it', label: 'Italia' },
  { value: 'fr', label: 'Francia' },
  { value: 'de', label: 'Germania' },
  { value: 'es', label: 'Spagna' },
];

const lingue: ComboOption[] = [
  { value: 'it', label: 'Italiano' },
  { value: 'en', label: 'Inglese' },
  { value: 'fr', label: 'Francese' },
  { value: 'de', label: 'Tedesco' },
];

function FormProfilo() {
  const [email, setEmail] = useState('');
  const [paese, setPaese] = useState<string | null>(null);
  const [linguaScelte, setLinguaScelte] = useState<string[]>([]);
  const [errori, setErrori] = useState<{ email?: string; paese?: string }>({});
  const [salvato, setSalvato] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const paeseRef = useRef<HTMLInputElement>(null);

  function invia(event: FormEvent) {
    event.preventDefault();
    const nuovi: { email?: string; paese?: string } = {};
    if (!email.includes('@')) nuovi.email = 'Inserisci un indirizzo email valido.';
    if (paese === null) nuovi.paese = "Scegli un paese dall'elenco.";
    setErrori(nuovi);
    setSalvato(Object.keys(nuovi).length === 0);
    // Il focus va sul primo campo con errore, come nel capitolo 3
    if (nuovi.email) emailRef.current?.focus();
    else if (nuovi.paese) paeseRef.current?.focus();
  }

  // Annulla riporta tutto allo stato iniziale: i campi controllati vivono in React,
  // quindi il reset nativo del form non basta
  function annulla() {
    setEmail('');
    setPaese(null);
    setLinguaScelte([]);
    setErrori({});
    setSalvato(false);
  }

  return (
    <form
      noValidate
      onSubmit={invia}
      onReset={annulla}
      // Una modifica dopo il salvataggio rende vecchio il messaggio "Dati salvati."
      onChange={() => setSalvato(false)}
      className="flex flex-col gap-md"
    >
      <Input
        ref={emailRef}
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        hint="Ti scriviamo solo per l'ordine."
        error={errori.email}
      />
      <ComboBox
        ref={paeseRef}
        label="Paese di residenza"
        name="paese"
        options={paesi}
        value={paese}
        onChange={setPaese}
        required
        error={errori.paese}
        emptyMessage="Nessun paese trovato. Prova con le prime lettere."
      />
      <ComboBox
        multiple
        label="Lingue parlate"
        name="lingue"
        options={lingue}
        value={linguaScelte}
        onChange={setLinguaScelte}
        emptyMessage="Nessuna lingua trovata."
      />
      <div className="flex gap-sm">
        <Button type="submit">Salva</Button>
        <Button variant="secondary" type="reset">
          Annulla
        </Button>
      </div>
      {/* La regione di stato esiste sempre: cambia solo il testo, e lo screen reader lo annuncia */}
      <p role="status">{salvato ? 'Dati salvati.' : ''}</p>
    </form>
  );
}

function App() {
  return (
    <main className="mx-auto flex max-w-(--container-sm) flex-col gap-lg p-lg md:max-w-(--container-md)">
      <h1 className="text-xl font-semibold">Area clienti</h1>

      <Card title="Dati personali" level={2}>
        <FormProfilo />
      </Card>

      <Grid>
        <Card title="Ordini aperti" level={3}>
          <p>Tre ordini in lavorazione questo mese.</p>
        </Card>
        <Card
          title="Eliminazione"
          level={3}
          actions={
            <Button variant="danger" type="button">
              Elimina
            </Button>
          }
        >
          <p>L'azione è irreversibile.</p>
        </Card>
      </Grid>

      <Table caption="Ordini del mese" columns={colonne} rows={ordini} getRowKey={(o) => o.id} />

      <Button iconOnly variant="secondary" aria-label="Chiudi">
        ×
      </Button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
