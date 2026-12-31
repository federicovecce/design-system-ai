import { StrictMode, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/app.css';
import '../tokens/tokens.css';
import { Button, Card, ComboBox, Grid, Input, Table, type Column, type ComboOption } from '../src';

type Order = { id: string; customer: string; status: string; total: number };

const orders: Order[] = [
  { id: '1042', customer: 'Northwind Ltd', status: 'Shipped', total: 249 },
  { id: '1043', customer: 'Harper', status: 'In preparation', total: 38.5 },
  { id: '1044', customer: 'Bluestone Inc', status: 'To be confirmed', total: 1120 },
];

// Intl formats as Italian is written: decimal comma and symbol after the figure.
// In Italian thousands are separated from 10.000 up: 1120,00 ?, but 12.500,00 ?.
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'customer', header: 'Customer' },
  { key: 'status', header: 'Status' },
  {
    key: 'total',
    header: 'Total',
    align: 'end',
    render: (o) => euro.format(o.total),
  },
];

const countries: ComboOption[] = [
  { value: 'it', label: 'Italy' },
  { value: 'fr', label: 'France' },
  { value: 'de', label: 'Germany' },
  { value: 'es', label: 'Spain' },
];

const languages: ComboOption[] = [
  { value: 'it', label: 'Italian' },
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
];

function ProfileForm() {
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState<string | null>(null);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ email?: string; country?: string }>({});
  const [saved, setSaved] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const newErrors: { email?: string; country?: string } = {};
    if (!email.includes('@')) newErrors.email = 'Enter a valid email address.';
    if (country === null) newErrors.country = 'Choose a country from the list.';
    setErrors(newErrors);
    setSaved(Object.keys(newErrors).length === 0);
    // Focus goes to the first field with an error, as in chapter 3
    if (newErrors.email) emailRef.current?.focus();
    else if (newErrors.country) countryRef.current?.focus();
  }

  // Cancel brings everything back to the initial state: the controlled fields live in React,
  // so the native form reset is not enough
  function cancel() {
    setEmail('');
    setCountry(null);
    setSelectedLanguages([]);
    setErrors({});
    setSaved(false);
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      onReset={cancel}
      // A change after saving makes the "Details saved." message stale
      onChange={() => setSaved(false)}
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
        hint="We only write to you about your order."
        error={errors.email}
      />
      <ComboBox
        ref={countryRef}
        label="Country of residence"
        name="country"
        options={countries}
        value={country}
        onChange={setCountry}
        required
        error={errors.country}
        emptyMessage="No country found. Try the first few letters."
      />
      <ComboBox
        multiple
        label="Languages spoken"
        name="languages"
        options={languages}
        value={selectedLanguages}
        onChange={setSelectedLanguages}
        emptyMessage="No language found."
      />
      <div className="flex gap-sm">
        <Button type="submit">Save</Button>
        <Button variant="secondary" type="reset">
          Cancel
        </Button>
      </div>
      {/* The status region always exists: only the text changes, and the screen reader announces it */}
      <p role="status">{saved ? 'Details saved.' : ''}</p>
    </form>
  );
}

function App() {
  return (
    <main className="mx-auto flex max-w-(--container-sm) flex-col gap-lg p-lg md:max-w-(--container-md)">
      <h1 className="text-xl font-semibold">Customer area</h1>

      <Card title="Personal details" level={2}>
        <ProfileForm />
      </Card>

      <Grid>
        <Card title="Open orders" level={3}>
          <p>Three orders in progress this month.</p>
        </Card>
        <Card
          title="Deletion"
          level={3}
          actions={
            <Button variant="danger" type="button">
              Delete
            </Button>
          }
        >
          <p>This action cannot be undone.</p>
        </Card>
      </Grid>

      <Table caption="Orders this month" columns={columns} rows={orders} getRowKey={(o) => o.id} />

      <Button iconOnly variant="secondary" aria-label="Close">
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
