<!--
Livello: intermedio
Dipendenze: capitoli 3, 4, 6 e 7
Stato: bozza del 24/12/2026 alle ore 11:52, da rivedere
-->
# Capitolo 8: componenti in React

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai scrivere i componenti in React e TypeScript, con varianti e regole di accessibilità controllate dai tipi, e usarli in un'applicazione.

Fino a qui un componente era un pezzo di HTML da copiare, con le sue classi. Funziona, finché le copie restano poche. In un'applicazione enterprise diventa codice: si importa, si configura con le proprietà, e il compilatore segnala gli usi sbagliati. Una variante inventata, un pulsante senza testo che non ha `aria-label`, un campo che non riceve il messaggio d'errore: sono errori che nel capitolo 3 si scoprivano a mano, e qui si scoprono prima di aprire la pagina.

Questo capitolo riscrive i componenti dei capitoli 3 e 4 in React e TypeScript, e costruisce l'applicazione di esempio che li usa.

Versione del design system: `design-system/capitolo-08/`. Componenti React: `design-system/capitolo-08/src/ui/`. Applicazione di esempio: `design-system/capitolo-08/example-app/`.

## Dal markup al componente

Nel capitolo 3 il pulsante è un elemento con due classi: `button button--primary`. Chi lo usa deve ricordare le classi, il `type`, lo stato disabilitato. Ogni pagina che lo copia può farlo in modo diverso, e le copie divergono: un `<button>` senza `type` dentro un form invia il form, e nessuno se ne accorge finché non succede.

Un componente React racchiude tutto questo in una funzione. Chi lo usa scrive `<Button variant="primary">Salva</Button>`. Il `type` predefinito è già nel componente, le classi le mette lui, e la variante è un valore che il compilatore controlla.

```tsx
import { Button } from '../src';

<Button variant="primary" type="submit">Salva</Button>
```

Perché React? Non è l'unico modo: un design system può essere scritto per Vue, per Angular, o solo come web component. React è il più diffuso, e il codice che gli assistenti AI producono per React è quello più affidabile, perché gli esempi nei dati di addestramento sono moltissimi. Il contratto, però, non cambia: le varianti, gli stati e le regole di accessibilità dei capitoli 3 e 4 valgono in qualunque tecnologia. Cambia soltanto chi li fa rispettare.

Un componente React, in breve, è una funzione che riceve delle proprietà e restituisce l'elemento da mostrare. Le proprietà sono dati; lo stato è ciò che il componente ricorda tra un'azione e l'altra, come il testo scritto in un campo. Questo capitolo non insegna React: usa solo le funzioni, le proprietà e lo stato, con gli hook `useState` e `useId`; la combo box usa anche `useRef` e `useEffect`, per raggiungere il campo e il suo form.

## Le varianti diventano tipi

Il pulsante del capitolo 3 ha tre varianti. In HTML, `button--tertiary` è una classe qualunque: il browser la accetta, non succede nulla, e il pulsante resta grigio. In React, la variante è un tipo:

```tsx
export type ButtonVariant = 'primary' | 'secondary' | 'danger';
```

![Due prove sulla variante: variant tertiary non compila, perché non è nel tipo ButtonVariant; variant primary compila e produce il pulsante del sistema](images/08-01-varianti-tipi.svg)

*Figura 8.1: la variante è un tipo: `tertiary` non compila, `primary` sì.*

Se chi scrive il codice passa `variant="tertiary"`, il compilatore segnala l'errore prima di eseguire la pagina. La prova è nel file `example-app/esempi-errori.tsx`, che contiene l'errore marcato con `@ts-expect-error`: se il compilatore smettesse di segnalarlo, il controllo fallirebbe.

### Il pulsante con sola icona

La regola del capitolo 3 dice che un pulsante senza testo visibile ha bisogno di `aria-label`. Come si fa rispettare? Con due forme possibili del tipo:

```tsx
type CommonProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'children'> & {
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
};

export type ButtonProps =
  | (CommonProps & { iconOnly?: false; 'aria-label'?: string })
  | (CommonProps & { iconOnly: true; 'aria-label': string });
```

Il pulsante normale non ha bisogno di nulla. Il pulsante con `iconOnly` deve avere `aria-label`, altrimenti non compila. Non è una convenzione che si può dimenticare: è una regola del tipo.

```tsx
<Button iconOnly aria-label="Chiudi">×</Button>   // compila
<Button iconOnly>×</Button>                        // errore: manca aria-label
```

Il secondo caso è nel file di prova, con il suo errore atteso. Quando il compilatore lo segnala, la regola funziona.

### Le proprietà dell'elemento HTML

Il componente non reinventa le proprietà del pulsante. Eredita quelle dell'elemento con `ComponentPropsWithRef<'button'>`: `disabled`, `onClick`, `form`, `aria-*`, tutte quelle che il browser conosce, più `ref`, che permette alla pagina di raggiungere l'elemento, per esempio per portarci il focus. L'unica cosa che cambia è il `type`, che ha un valore predefinito, e i `children`, che sono obbligatori: un pulsante senza contenuto non ha senso.

Il componente passa le proprietà al `<button>` e aggiunge le sue classi. Le classi non si scrivono a mano: si compongono dalla variante e dalla classe che chi usa il componente eventualmente aggiunge.

```tsx
const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ');
return <button {...rest} type={type} className={classes} />;
```

Lo stato disabilitato usa l'attributo `disabled` nativo, come nel capitolo 3: un pulsante disabilitato non riceve il focus da tastiera e non si preme. Il componente non introduce un'altra convenzione.

## I componenti base

### Button

Il pulsante è già stato descritto: varianti come tipo, `type="button"` come predefinito, sola icona con `aria-label` obbligatorio, e le proprietà dell'elemento HTML.

### Input

Il campo del capitolo 3 ha tre parti: etichetta, testo di aiuto, messaggio d'errore. Nel capitolo 3 bisognava collegarle a mano, con `id`, `aria-describedby` e `aria-invalid`. Il componente React le collega da solo:

```tsx
const inputId = id ?? generated;          // generated viene da useId()
const hintId = `${inputId}-aiuto`;
const errorId = `${inputId}-errore`;

const describedBy =
  [rest['aria-describedby'], hint ? hintId : null, error ? errorId : null]
    .filter(Boolean).join(' ') || undefined;
```

![Il componente Input con un messaggio d'errore: etichetta, campo con aria-invalid, testo di aiuto e messaggio d'errore collegati dagli id generati con useId](images/08-02-campo-react.svg)

*Figura 8.2: il componente `Input` collega da solo etichetta, aiuto ed errore al campo.*

Chi usa il componente scrive `<Input label="Email" hint="Ti scriviamo solo per l'ordine." error={errore} />`. Non deve ricordare gli id, né quale campo sia in errore: l'attributo `aria-invalid` compare quando c'è un `error`, e il messaggio si collega al campo.

`useId` genera un id unico per ogni campo, anche quando lo stesso componente compare più volte nella pagina. È il motivo per cui non si usano id scritti a mano, che si ripeterebbero.

Le proprietà del campo vengono da `ComponentPropsWithRef<'input'>`, che include `ref`. Senza, la pagina non potrebbe portare il focus sul primo campo in errore, come chiede il capitolo 3. In React 19 `ref` è una proprietà come le altre, e il componente la passa all'`input`. `forwardRef` non serve più; lo trovi ancora nel codice in stile React 18, ed è quello che l'AI propone spesso.

### Card

La card ha una struttura fissa: un titolo, un corpo, e azioni in fondo. Il titolo è un'intestazione, e il suo livello dipende da dove sta la card nella pagina: un `h2` nella sezione principale, un `h3` dentro una sezione. Per questo il componente ha la proprietà `level`, con valori ammessi 2, 3 e 4:

```tsx
<Card title="Dati personali" level={2}>...</Card>
```

Un titolo di livello sbagliato non dà errori nel browser, ma rompe la struttura che i lettori di schermo usano per la navigazione. Il tipo ammette solo i livelli previsti dal sistema.

## I componenti avanzati

### Grid

La griglia del capitolo 4 usa `repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr))`. Il componente React non ripete la formula: usa il CSS del capitolo 4, che legge il token.

```tsx
<Grid>
  <Card title="Ordini aperti">...</Card>
  <Card title="Eliminazione">...</Card>
</Grid>
```

Il componente non ha una proprietà per cambiare la larghezza minima. Una proprietà come `minColumn="12rem"` accetterebbe qualunque stringa: sarebbe un valore scritto a mano, lo stesso problema di `p-[13px]` nel capitolo 7. Se una griglia ha davvero bisogno di colonne più strette, quella larghezza diventa un token nuovo, proposto e documentato. Poi il tipo può accettare solo i nomi dei token, non un valore qualsiasi.

Ogni figlio diventa un elemento della lista, così la griglia resta un elenco per chi usa il lettore di schermo (con l'eccezione di Safari con VoiceOver, vista nel capitolo 4).

### Table

La tabella del capitolo 4 ha colonne con intestazioni, ordinamento e allineamento dei numeri. Il componente è generico: il tipo dei dati determina le colonne, e il compilatore controlla che esistano.

```tsx
type Ordine = { id: string; cliente: string; stato: string; totale: number };

const colonne: Column<Ordine>[] = [
  { key: 'id', header: 'Ordine' },
  { key: 'totale', header: 'Totale', align: 'end' },
];
```

La chiave di una colonna è un campo di `Ordine`: se si scrive `key: 'totle'`, il compilatore risponde che `"totle"` non è tra `"cliente" | "id" | "stato" | "totale"`, e suggerisce `"totale"`.

L'ordinamento confronta i numeri come numeri, e il testo in italiano con l'opzione `numeric: true`:

```tsx
function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'it', { numeric: true });
}
```

Senza `numeric: true`, il testo "1100" verrebbe prima di "999", perché il confronto si ferma alla prima cifra diversa. Il caso è comune: i numeri d'ordine sono stringhe, non numeri. L'intestazione ordinata riceve `aria-sort` con `ascending` o `descending`, e le altre non hanno l'attributo, come nel capitolo 4: ARIA lo vuole su una colonna alla volta.

La didascalia della tabella dà il nome alla regione che scorre (`aria-labelledby`). Il suo `id` nasce da `useId`, come nei campi: due tabelle nella stessa pagina non si rubano il nome.

### ComboBox

La combo box è il componente più difficile del libro. Nel capitolo 4 era uno script di circa 260 righe, con la tastiera, lo stato del campo e i chip gestiti a mano. In React lo stato è dichiarato, e il comportamento segue dallo stato:

```tsx
const [query, setQuery] = useState(() => labelOf(options, singleValue));
const [open, setOpen] = useState(false);
const [active, setActive] = useState(-1);
```

Le opzioni visibili sono quelle che contengono il testo scritto. Non serve aggiornare la lista a mano: è un calcolo sullo stato. Nella modalità multipla le voci già scelte restano nell'elenco con `aria-selected="true"` e il segno di spunta, come nel capitolo 4: Invio su una voce scelta la toglie, e l'evidenziazione resta dov'è.

![Le due modalità della combo box: a scelta singola il valore è una stringa o null, a scelta multipla è una lista di stringhe con i chip](images/08-03-combo-modalita.svg)

*Figura 8.3: le due modalità della combo box, separate dal tipo del valore.*

La combo box ha due modalità, e il tipo le separa. In singola il valore è una stringa o `null`; in multipla è una lista:

```tsx
type SingleProps = {
  multiple?: false;
  value: string | null;
  onChange: (value: string | null) => void;
};

type MultipleProps = {
  multiple: true;
  value: string[];
  onChange: (values: string[]) => void;
};
```

Passare una lista a una combo singola non compila, e lo stesso vale per la modalità opposta. Il file di prova lo verifica con un errore atteso.

Il compilatore non controlla però il rapporto tra il testo e il valore, che sono due cose diverse. Il testo è quello che l'utente vede e scrive, "Francia"; il valore è quello che il form invia, `fr`. Il componente li tiene allineati in tre punti:

- **Quando l'utente scrive.** Se il testo non è più l'etichetta della scelta, per esempio `Franciax`, il valore torna `null`. Altrimenti il form invierebbe `fr` con un testo diverso sotto gli occhi dell'utente.
- **Quando il valore cambia da fuori.** Se la pagina passa un valore iniziale, o lo azzera con Annulla, il testo segue: mostra "Italia" per `it`, e si svuota per `null`. Il reset del form è gestito a parte, perché il valore può già essere `null` quando il testo non corrisponde più alla scelta: vedi "Reset del form" qui sotto.
- **Quando il form invia.** Il nome del campo (`name="paese"`) non sta sul campo di testo, ma su un campo nascosto con il valore. Il form riceve `paese=fr`, non `paese=Francia`.

Nella modalità multipla le scelte diventano chip, e ogni chip ha un pulsante per toglierlo con `aria-label="Rimuovi Italiano"`. Un campo nascosto per ogni scelta fa arrivare al form il valore, con lo stesso nome del campo. Backspace su un campo vuoto toglie l'ultimo chip.

L'elenco si apre con le frecce o scrivendo, non quando il campo riceve il focus: chi attraversa il form con Tab non vede elenchi aprirsi e chiudersi a ogni passaggio. I tasti sono quelli del capitolo 4, con due differenze: mentre scrivi la prima voce è già evidenziata, quindi Invio la sceglie senza usare le frecce, e nella modalità multipla il testo del filtro resta dopo la scelta. Anche il mouse fa quello che faceva: il passaggio su un'opzione la evidenzia, il clic la sceglie.

Il componente accetta anche `hint`, il testo di aiuto, collegato con `aria-describedby` come nell'`Input`, e un `ref` che arriva al campo di testo.

### Chi controlla gli errori

Nel capitolo 4 la combo box controllava da sola il valore obbligatorio, all'invio del form. In React il controllo passa alla pagina: `required` mette `aria-required`, ma il messaggio lo decide chi usa il componente, e lo passa con `error`. Il motivo è che in React il form è uno solo. Se ogni componente validasse per conto suo, la pagina avrebbe più punti che decidono se il form si può inviare, e nessuno che sappia quale campo è il primo in errore. La pagina invece li conosce tutti: controlla, mostra i messaggi e porta il focus sul primo campo sbagliato, grazie al `ref`.

![Tre stati della combo box: chiusa con il valore scelto, aperta con una voce evidenziata collegata dal campo, e nessun risultato annunciato come messaggio di stato](images/08-04-combo-stati.svg)

*Figura 8.4: tre stati della combo box: chiusa, aperta con una voce evidenziata, senza risultati.*

Il messaggio per la lista vuota si passa con la proprietà `emptyMessage` (il predefinito è "Nessun risultato."; la pagina di esempio usa "Nessun paese trovato. Prova con le prime lettere."). Sta in una regione `role="status"` sempre presente nella pagina, il cui testo cambia. Il lettore di schermo lo annuncia quando cambia, mentre un elemento comparso dal nulla spesso non viene letto.

### Costruire o riusare?

La combo box è difficile da scrivere bene: tastiera, annuncio ai lettori di schermo, posizionamento della lista, gestione del focus. Esistono librerie che fanno questo lavoro senza imporre lo stile, per esempio React Aria e Base UI (Radix, diffusa per altri componenti, non ha una combo box). Il libro non le usa: la combo box è scritta a mano perché il libro vuole mostrare il contratto. Per un progetto reale, la scelta giusta è spesso una libreria di comportamento sotto i propri componenti. Lo stile resta del design system; il comportamento difficile lo fa la libreria. Questa scelta va fatta con il team e va scritta nel README del componente. L'Appendice F la mette alla prova sulla combo box.

## L'applicazione di esempio

L'applicazione di esempio è la pagina "Area clienti". Serve a due cose: mostrare come si usano i componenti di `src/ui/` in una pagina vera, e offrire un banco di prova nel browser per quello che il compilatore non vede, come la tastiera e il lettore di schermo.

### Come è fatta

Quattro file la compongono, tutti in `design-system/capitolo-08/`:

- `example-app/index.html`: una pagina vuota con un `div` `root` e lo script `main.tsx`. La lingua è `it`.
- `example-app/main.tsx`: tutta la logica della pagina, dai dati ai componenti, più il form.
- `vite.config.ts`: dice a Vite che la radice è `example-app/`, attiva React e Tailwind, usa la porta 5173 e scrive la build in `dist-app/`.
- `example-app/esempi-errori.tsx`: non fa parte della pagina. È il file di prova per il compilatore, descritto più sotto.

Il design system entra con un solo import, `import { Button, Card, ComboBox, Grid, Input, Table } from '../src'`. Il punto di ingresso `src/index.ts` esporta i componenti, quindi la pagina non conosce i file interni.

Gli stili arrivano da due parti. `styles/app.css` carica Tailwind per il layout (`mx-auto`, `flex`, `gap-md`, `max-w-(--container-md)`), e `tokens/tokens.css` porta le variabili di colori e spaziature. Ogni componente importa il proprio CSS da `components/`, quindi la pagina non deve farlo.

### Come si avvia

Dalla cartella `design-system/capitolo-08/`:

```bash
npm install
npm run dev
```

Vite stampa l'indirizzo, di norma `http://localhost:5173/`. La porta è fissa (`strictPort`): se è occupata, il comando fallisce invece di cambiare porta. Per la build di produzione c'è `npm run build:app`, che scrive in `dist-app/`.

### La pagina, dall'alto in basso

- **Titolo.** Un `h1` "Area clienti", l'unico titolo di primo livello.
- **Card "Dati personali" (livello 2).** Contiene il form del profilo. Il livello 2 perché è una sezione principale sotto il titolo.
- **Il form.** Quattro controlli:
  1. **Email** (`Input`): campo `type="email"`, con il suggerimento "Ti scriviamo solo per l'ordine." e un messaggio d'errore che compare solo dopo il tentativo di invio.
  2. **Paese di residenza** (`ComboBox` a scelta singola, obbligatoria): Italia, Francia, Germania, Spagna. Scrivendo si filtra la lista; Invio o un clic scelgono; Esc chiude.
  3. **Lingue parlate** (`ComboBox` multipla): le scelte diventano chip con il pulsante "×" per toglierle. Backspace a campo vuoto toglie l'ultima.
  4. **Salva** (`Button` primario, `type="submit"`) e **Annulla** (`Button` secondario, `type="reset"`), che riporta il form allo stato iniziale.
  5. Sotto i pulsanti, la regione `role="status"` che dopo un invio riuscito dice "Dati salvati.".
- **Card "Ordini aperti" e "Eliminazione" (livello 3)**, dentro un `Grid` che le dispone in colonne adattive. La seconda ha nelle azioni un pulsante `danger` "Elimina", che qui non fa nulla.
- **Tabella "Ordini del mese".** Tre righe (1042, 1043, 1044) con colonne Ordine, Cliente, Stato e Totale. Un clic su un'intestazione ordina, il secondo clic inverte. La colonna Totale è allineata a destra e mostra `249,00 €`, formattato con `Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })`. Per l'italiano le migliaia si separano da 10.000 in su: `1120,00 €`, ma `12.500,00 €`. Non conviene scrivere la formattazione a mano.
- **Pulsante "×"** in basso, con `iconOnly` e `aria-label="Chiudi"`. Non fa nulla: mostra la regola del tipo.

### Come funziona lo stato del form

Il form tiene in React cinque valori: `email`, `paese`, `linguaScelte`, `errori` e `salvato`. Ogni campo è controllato: il valore vive in React e il componente lo riceve come proprietà. Non si legge un `FormData`.

Alla pressione di Salva, la funzione `invia` controlla che l'email contenga `@` e che il paese non sia `null`. Gli errori finiscono in `errori`, e il focus va sul primo campo sbagliato, con il `ref` del componente:

```tsx
if (nuovi.email) emailRef.current?.focus();
else if (nuovi.paese) paeseRef.current?.focus();
```

Se non ci sono errori, `salvato` diventa `true`. La regione di stato è sempre nella pagina, vuota, e cambia solo il testo:

```tsx
<p role="status">{salvato ? 'Dati salvati.' : ''}</p>
```

Scrivere `{salvato && <p role="status">Dati salvati.</p>}` sarebbe più corto, ma l'elemento comparirebbe dal nulla, e molti lettori di schermo non lo leggono. È la stessa regola del messaggio "Nessun paese trovato". Ogni modifica successiva ai campi svuota il messaggio, che altrimenti parlerebbe di dati ormai diversi.

Annulla è un `type="reset"`. Il reset nativo però non basta: i campi controllati vivono in React, e il browser non sa come riportarli all'inizio. Il form ascolta l'evento `reset` e rimette tutti i valori allo stato iniziale, errori compresi.

Il controllo è fatto a mano. Il form ha `noValidate`, quindi il browser non mostra i suoi messaggi: quelli che si vedono sono del design system, con `aria-invalid` e `aria-describedby` collegati al campo.

### Reset del form

La pagina rimette a posto i suoi valori, ma una parte dello stato non è della pagina: il testo scritto nella combo box vive dentro il componente, e né il browser né la pagina lo raggiungono. Per questo anche il componente ascolta l'evento `reset` del suo form. Quando arriva, svuota il testo, chiude l'elenco e, se c'è una scelta, la toglie: `null` per la singola, lista vuota per la multipla.

```tsx
// Il listener si riaggancia a ogni render, così legge sempre i valori correnti.
useEffect(() => {
  const form = inputRef.current?.form;
  if (!form) return;
  function onReset() {
    setQuery('');
    close();
    if (props.multiple === true) {
      if (props.value.length > 0) props.onChange([]);
    } else if (props.value !== null) {
      props.onChange(null);
    }
  }
  form.addEventListener('reset', onReset);
  return () => form.removeEventListener('reset', onReset);
});
```

L'effetto non ha l'elenco delle dipendenze, ed è un'eccezione voluta, non uno schema da copiare: si riaggancia a ogni render perché `onReset` legga sempre il valore e `onChange` correnti. React 19.2 ha `useEffectEvent` per lo stesso scopo; il sistema non lo usa perché richiederebbe a chi usa il sistema almeno quella versione. Il listener è sul form, non sul pulsante, perché il reset arriva dal form. Il campo ha due riferimenti: quello della pagina, che arriva con `ref`, e quello interno, che serve a raggiungere il form. Il componente li unisce in una sola funzione `setInputRef`.

Per provarlo nel browser, chiudi prima l'elenco con Esc. Finché è aperto, l'elenco sta sopra la parte di pagina sotto il campo (capitolo 4), pulsanti compresi: nella modalità multipla resta aperto dopo ogni scelta, e un clic nel punto in cui c'è Annulla arriva all'opzione che lo copre, che viene scelta o tolta. Non è un difetto del reset, ma è un effetto dell'elenco sovrapposto da conoscere.

### Cosa mostra ciascun componente

- **Input.** L'`id` nasce da `useId`. Il suggerimento e l'errore sono collegati al campo con `aria-describedby`, e con un errore compare `aria-invalid="true"`.
- **ComboBox.** La modalità la decide il tipo. Con `multiple` il valore è una lista, e il componente scrive un campo nascosto `name="lingue"` per ogni scelta. In singola il valore è una stringa o `null`, e un solo campo nascosto `name="paese"` porta il valore. In entrambi i casi il form riceve i valori, non le etichette.
- **Table.** Le colonne sono tipizzate (`key: keyof Ordine`): `key: 'totle'` non compila. Il confronto è numerico per i numeri e in italiano per il testo, con le cifre lette come numeri.

### Il file di errori attesi

`example-app/esempi-errori.tsx` contiene tre usi sbagliati, ciascuno preceduto da `@ts-expect-error`:

- `variant="tertiary"` sul pulsante;
- `<Button iconOnly>` senza `aria-label`;
- `ComboBox` a scelta singola con `value={['it']}`.

`npm run typecheck` passa solo se ciascuno dà un errore. Se uno smettesse di darlo, il `@ts-expect-error` diventerebbe inutile e il controllo fallirebbe. Il file non viene mai eseguito.

### Cosa si verifica nel browser

Con il server avviato si provano questi comportamenti:

- il focus su "Paese di residenza" non apre l'elenco; la freccia giù sì;
- combo box a scelta singola: scrivere "fr", Invio, testo "Francia", lista chiusa, e nel form `paese=fr`;
- cambiando il testo dopo la scelta, il valore si azzera e Salva segnala "Scegli un paese dall'elenco.", con il focus sul campo;
- scrivendo "zz" compare "Nessun paese trovato";
- modalità multipla: Invio su "Italiano" crea il chip e il campo nascosto `lingue=it`, la voce resta nell'elenco con `aria-selected="true"`, un secondo Invio la toglie; Backspace a campo vuoto toglie l'ultimo chip;
- email vuota: "Inserisci un indirizzo email valido." con `aria-invalid="true"`, e il focus sul campo email;
- Annulla svuota email, paese, lingue ed errori, anche quando il paese era stato scritto senza essere scelto;
- ordinamento su Totale: 38,50 €, 249,00 €, 1120,00 €, con `aria-sort="ascending"`.

Elimina e Chiudi non fanno nulla: sono lì per mostrare la variante `danger` e la regola del pulsante con sola icona.

## Documentazione

Ogni componente ha ancora il suo `README.md`, come nei capitoli precedenti. Cosa resta scritto a mano e cosa dicono già i tipi?

- **Nel README:** quando usare il componente, cosa non fare, come si comporta con la tastiera, le regole d'uso che il tipo non può esprimere (per esempio "una sola azione primaria per schermata").
- **Nei tipi:** quali varianti esistono, quali proprietà sono obbligatorie, quali combinazioni non compilano. Un README che elenca le varianti può andare fuori sincrono con il codice; il tipo no, perché il compilatore lo controlla.

Per questo il README descrive l'uso del componente, cioè quello che il tipo non dice, e lascia al tipo `ButtonProps` la lista delle proprietà ammesse.

## Regole per l'AI

Le regole entrano in `CLAUDE.md`:

- importa i componenti da `src/`, non riscriverli nel codice di una pagina;
- non aggiungere una proprietà a un componente senza chiedere: è una modifica al contratto del sistema;
- per un'interfaccia nuova, usa i componenti esistenti e segnala quello che manca;
- il tipo è la fonte: se l'assistente vuole passare una variante che il tipo non ammette, non la aggiunga al tipo: chieda.

Il prompt di esempio cambia di conseguenza:

> Crea una schermata di registrazione nella `example-app/`. Usa i componenti da `src/` (`Input`, `ComboBox`, `Button`). Non riscrivere i componenti e non aggiungere proprietà: se manca qualcosa, dimmelo.

Il punto è lo stesso del capitolo 7: non "rendila bella", ma "usa quello che abbiamo". Un assistente che riscrive la combo box ottiene una combo box che sembra giusta, e che non passa i test di tastiera.

## Il repository dopo questo capitolo

```text
design-system/capitolo-08/
├── package.json          # script: dev, build:app, typecheck, check, più quelli dei capitoli 6 e 7
├── tsconfig.json         # JSX, tipi di Vite, controllo rigoroso
├── vite.config.ts        # radice example-app/, plugin React e Tailwind
├── src/
│   ├── index.ts          # punto di ingresso del design system
│   └── ui/               # Button, Input, Card, Grid, Table, ComboBox in TSX
├── .gitignore            # esclude node_modules/, dist/ e dist-app/
├── example-app/
│   ├── index.html
│   ├── main.tsx          # applicazione di esempio
│   └── esempi-errori.tsx # errori attesi del compilatore
├── components/           # CSS e HTML dei capitoli 3 e 4, invariati e usati dai componenti
├── examples/             # pagine HTML con Tailwind del capitolo 7
├── styles/               # Tailwind, come nel capitolo 7
├── tokens/               # token generati, come nel capitolo 6
├── dist/                 # CSS compilato da build:css, non nel repository
└── dist-app/             # build dell'applicazione, non nel repository
```

I CSS dei componenti restano in `components/`. I componenti React li importano, quindi il comportamento visivo non cambia rispetto ai capitoli precedenti: cambia solo il modo in cui si usano.

In `package.json`, `react` e `react-dom` sono dipendenze di sviluppo: qui servono solo a far girare l'applicazione di esempio. Quando il design system diventerà un pacchetto da installare in altre applicazioni, passeranno tra le `peerDependencies`. Così l'applicazione che lo usa porta la sua copia di React, e non ne arrivano due nella stessa pagina.

Il controllo delle classi del capitolo 7 ora legge anche `src/` ed `example-app/`, e `npm run lint:css` compila prima il CSS. Controlla le classi scritte per intero in un attributo, come `className="mx-auto flex gap-md"`: lì una classe sbagliata viene segnalata come in una pagina HTML. Non controlla le classi composte nel codice, come l'array ``['button', `button--${variant}`, className]`` del pulsante o i valori di una mappa: per quelle restano il tipo, che limita le varianti, e la revisione.

## Prova

Apri un terminale nella cartella `design-system/capitolo-08/`.

1. Esegui `npm install`, poi `npm run check`. Deve passare: token, CSS, classi, tipi, e build dell'applicazione. Con le versioni recenti di npm l'installazione può avvisare che lo script di installazione di `@parcel/watcher` non è approvato: è un avviso, e i comandi del libro funzionano lo stesso.
2. Esegui `npm run dev` e apri la pagina indicata nel terminale.
3. Premi "Salva" con i campi vuoti: devono comparire i due messaggi d'errore, e il focus deve andare sul campo email.
4. Nel campo "Paese di residenza", scrivi `fr`, premi la freccia giù e Invio. Il campo deve mostrare "Francia" e la lista deve chiudersi.
5. Scrivi una lettera in più. Premi Esc, scrivi un'email valida e premi "Salva": il modulo deve segnalare "Scegli un paese dall'elenco.", con il focus sul paese.
6. Nel campo "Lingue parlate", premi la freccia giù e Invio: deve comparire un chip con la lingua, e la voce deve restare nell'elenco con il segno di spunta. Premi di nuovo Invio: il chip deve sparire.
7. Premi Esc per chiudere l'elenco delle lingue, poi "Annulla": email, paese e lingue devono tornare vuoti. Ripeti la prova dopo aver scritto "Franciax" nel paese senza scegliere: il testo deve svuotarsi lo stesso.
8. Clicca sull'intestazione "Totale" della tabella: le righe devono salire, e l'intestazione deve dichiarare `aria-sort="ascending"`.
9. In `example-app/esempi-errori.tsx`, togli un `@ts-expect-error`, poi esegui `npm run typecheck`. Deve fallire e indicare la riga, ora senza marcatore, con il suo errore di tipo.

## Domande frequenti

**Il design system deve essere in React?** Non deve. Deve essere un contratto: varianti, stati, accessibilità. Il libro usa React per le ragioni dette all'inizio del capitolo, ma il contratto del capitolo 3 è valido anche in Vue o nei web component.

**Perché i tipi e non solo i test?** I test controllano i casi che qualcuno ha pensato di scrivere. I tipi controllano ogni uso, anche quelli che nessuno ha previsto, e lo fanno prima di eseguire il codice. I test restano utili per il comportamento; i tipi per il contratto.

**Posso usare una libreria di componenti invece di scriverli?** Sì, con la stessa cautela del capitolo 1: una libreria impone uno stile, e il design system deve decidere lo stile. Per il comportamento difficile, come la combo box, una libreria senza stile è spesso la scelta migliore. Va decisa con il team e documentata.

**Cosa cambia se un componente cambia proprietà?** Il tipo cambia, e il compilatore segnala tutti gli usi da aggiornare. È il vantaggio principale del capitolo: una modifica al contratto non si propaga in silenzio.

## Riepilogo

- Un componente React è una funzione con proprietà: il `type` predefinito, le classi e il collegamento tra etichetta, aiuto ed errore stanno dentro, non nella pagina che lo usa.
- Le varianti sono tipi: una variante inventata non compila.
- Le regole di accessibilità diventano tipi quando possibile: `aria-label` obbligatorio per la sola icona, il valore della combo singola o multipla.
- Il comportamento difficile, come la combo box, va testato nel browser: il compilatore non vede la tastiera.
- L'applicazione di esempio importa i componenti da `src/` e non li copia.

Nel prossimo capitolo i componenti si documentano e si provano in isolamento con Storybook.

## Errori comuni

**Una variante che il tipo non conosce.** `variant="tertiary"` non compila. Se l'assistente la aggiunge alla pagina, il compilatore lo segnala. Non si aggiunge una variante al tipo senza chiedere.

**Un pulsante con sola icona senza `aria-label`.** Con `iconOnly` non compila. Senza `iconOnly`, il componente non può sapere che il testo manca: chi usa il pulsante deve dichiararlo.

**Id scritti a mano nei campi.** `id="email"` ripetuto in due punti della pagina rompe `aria-describedby`. Il componente usa `useId`.

**Un valore che non corrisponde al testo.** Nella combo box a scelta singola, il valore va azzerato quando il testo cambia, e il testo va aggiornato quando il valore cambia da fuori. Nel componente lo fanno il gestore del campo e il confronto con il valore precedente, ma chi scrive una combo nuova deve ricordarsene.

**Un messaggio di stato che compare dal nulla.** `{salvato && <p role="status">…</p>}` crea la regione insieme al messaggio, e il lettore di schermo spesso non lo legge. La regione va scritta sempre, e cambia solo il testo.

**Un campo senza `ref`.** Un componente che non accetta `ref` impedisce alla pagina di portare il focus sul primo errore. Per questo `Input` e `ComboBox` lo accettano.

**Una lista di opzioni che cambia a ogni render.** `options={[...]}` scritta dentro il componente crea un array nuovo a ogni render. Il componente non ne soffre, ma per liste lunghe conviene definirla fuori dalla funzione.

**Riscrivere il componente nella pagina.** Una combo box copiata nella pagina diverge dal sistema alla prima correzione. Il componente andava importato.

## Verifica

- [ ] `npm run check` passa: token, CSS, classi, tipi e build.
- [ ] `esempi-errori.tsx` ha tre `@ts-expect-error`, e togliendone uno il typecheck fallisce.
- [ ] La combo box a scelta singola azzera il valore quando il testo cambia, mostra il valore che riceve dalla pagina e invia il valore, non l'etichetta.
- [ ] Nella modalità multipla le voci scelte hanno `aria-selected="true"`, Invio le toglie, e Backspace a campo vuoto toglie l'ultimo chip.
- [ ] Dopo un invio con errori il focus è sul primo campo sbagliato.
- [ ] "Dati salvati." compare in una regione `role="status"` già presente nella pagina.
- [ ] La tabella ordina i numeri come numeri, e `aria-sort` segue lo stato.
- [ ] Nessun componente è copiato nell'applicazione di esempio: tutti vengono da `src/`.

## Esercizio

Aggiungi a `ComboBox` la navigazione con Home e Fine, che porta alla prima e all'ultima opzione visibile. Poi:

1. scrivi la modifica al gestore della tastiera in `src/ui/ComboBox.tsx`;
2. controlla con `npm run typecheck` che il tipo non cambi;
3. verifica nel browser i due casi: con la lista aperta, Home e Fine spostano l'evidenziazione sulla prima e sull'ultima opzione; con la lista chiusa non fanno nulla di speciale, e il cursore si sposta all'inizio o alla fine del testo, come in ogni campo.

Il modello di riferimento ARIA lascia libera la scelta con la lista aperta: Home può anche riportare il cursore all'inizio del testo. Qualunque scelta fai, scrivila nel README del componente.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *React Aria Components, ComboBox* (Adobe), `https://react-aria.adobe.com/ComboBox`.
- *Base UI, Combobox* (Base UI), `https://base-ui.com/react/components/combobox`.
- *Radix UI* (npm), `https://www.npmjs.com/package/radix-ui`.
