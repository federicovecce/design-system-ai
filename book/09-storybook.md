<!--
Livello: intermedio
Dipendenze: capitolo 8
Stato: bozza del 23/12/2026 alle ore 10:31, da rivedere
-->
# Capitolo 9: Storybook

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai documentare i componenti in Storybook con una storia per ogni stato, e provarne accessibilità e interazioni.

Un design system che nessuno riesce a sfogliare non viene usato. Nei capitoli precedenti i componenti si vedevano in due modi: nei file `.html` di esempio e nell'applicazione di esempio, dove un pulsante compare solo nella pagina in cui è stato messo. Per vedere tutte le varianti e tutti gli stati bisognava modificare la pagina.

Storybook risolve questo problema. È un catalogo: mostra ogni componente in ogni variante e stato, fuori dall'applicazione, e lascia cambiare le proprietà con un pannello. Diventa anche il posto dove i componenti si verificano: un controllo automatico può girare su ogni storia.

Versione del design system: `design-system/capitolo-09/`.

## Che cos'è Storybook

Storybook è un'officina per i componenti: un programma che mostra ogni storia di ogni componente in una pagina separata dall'applicazione. Si apre su `http://localhost:6006` e si divide in tre zone:

- a sinistra, la **barra laterale** con l'elenco delle storie, raggruppate per il titolo che ciascuna dichiara;
- al centro, l'**anteprima**: il componente, disegnato con gli stili reali del design system;
- a destra, il **pannello** con le schede Controls, Actions, Interactions e Accessibility.

![Il catalogo Storybook con la barra laterale a sinistra, l'anteprima del pulsante al centro e il pannello con Controls e Interactions a destra; in alto, l'indirizzo con args=variant:danger](images/09-01-catalogo-tre-zone.svg)

*Figura 9.1: le tre zone del catalogo: barra laterale, anteprima e pannello.*

Lo usano più persone:

- **Sviluppatori**, mentre scrivono o cambiano un componente, senza dover costruire un'intera pagina.
- **Designer**, che controllano le varianti e gli stati senza aprire il codice.
- **Chi fa i test**, che può provare la tastiera e il focus su ogni stato.
- **L'assistente AI**, che può leggere le storie per capire come si usa un componente prima di scrivere codice.

### Come funziona dentro

Storybook lavora in due pezzi che comunicano tra loro:

- **l'interfaccia (manager)**: la pagina con la barra laterale e i pannelli;
- **l'anteprima (preview)**: un `iframe` separato, `iframe.html`, dove viene disegnata la storia scelta. Il componente vive lì, e lì girano le funzioni `play` e il controllo di accessibilità.

Quando scegli una storia, l'interfaccia dice all'anteprima quale storia caricare e con quali argomenti. L'anteprima la disegna e rimanda indietro i risultati: errori, violazioni, passi dei test. Per questo una storia rotta non rompe la barra laterale: l'errore resta nella sua anteprima.

![Lo schema di funzionamento: i file *.stories.tsx, letti da main.ts, diventano la barra laterale; l'interfaccia manda la storia all'anteprima, un iframe separato, che restituisce errori, violazioni e passi dei test](images/09-02-manager-anteprima.svg)

*Figura 9.2: l'interfaccia di Storybook e l'anteprima, un iframe separato, comunicano tra loro.*

Il passo che rende possibile tutto questo è l'**indicizzazione**. All'avvio Storybook cerca i file che corrispondono allo schema scritto in `.storybook/main.ts`:

```ts
stories: ['../src/**/*.stories.@(ts|tsx)'],
```

Per ogni file legge `meta` (il titolo, il componente, gli argomenti comuni) e le esportazioni, una per storia. Con questo elenco costruisce la barra laterale: il titolo `Componenti/ComboBox` crea il gruppo `Componenti` e la voce `ComboBox`, e ogni esportazione diventa una voce figlia. Il nome dell'esportazione viene leggibile: `SceltaDaTastiera` compare come "Scelta Da Tastiera".

Il formato di questi file si chiama Component Story Format (CSF). Non è un linguaggio nuovo: è un normale modulo TypeScript. Una storia è un oggetto con gli argomenti da passare al componente, e può contenere una funzione (`render`, `play`) quando serve più di un semplice passaggio di proprietà.

Storybook è installato nel pacchetto del design system, come la build dei token e l'applicazione di esempio. Nel `package.json` di `design-system/capitolo-09/` ci sono tre pacchetti nuovi nelle dipendenze di sviluppo:

- `storybook`, il programma;
- `@storybook/react-vite`, che gli dice come leggere i componenti React usando Vite, lo stesso strumento dell'applicazione;
- `@storybook/addon-a11y`, il controllo di accessibilità (se ne parla più avanti).

Gli script nuovi sono:

```bash
npm run storybook
```

Avvia il catalogo su `http://localhost:6006`.

```bash
npm run build:storybook
```

Produce la versione statica in `storybook-static/`, che si può pubblicare come un sito. La cartella è esclusa da Git con `.gitignore`, come `dist/`.

### Argomenti

Gli argomenti (`args`) sono le proprietà che una storia passa al componente. Arrivano da tre posti, dal più generale al più specifico:

1. `meta.args`, comuni a tutte le storie del file (per esempio `label: 'Paese'` in ComboBox);
2. `args` della singola storia, che sovrascrivono quelli comuni (per esempio `required: true`);
3. il pannello Controls, che li cambia mentre guardi la storia.

Le modifiche fatte dal pannello restano nell'anteprima finché non decidi altro. Storybook le scrive nell'indirizzo della pagina, in fondo, come `&args=variant:danger`: ricaricando restano, e il link si può mandare a un collega per mostrargli un caso preciso. Un link però non è una verifica: nessuno lo ricontrolla quando il componente cambia.

Le modifiche al codice della storia le fai tu, nel file: il pannello non riscrive il file. Dopo ogni modifica al file, lancia `npm run check`, come per ogni altra modifica.

Quando un componente ha bisogno di uno stato che cambia (un valore scelto, un testo digitato), un argomento fisso non basta. Per questo le storie di `ComboBox` usano un piccolo componente di appoggio con `useState`: il valore vive dentro la storia, come nell'applicazione.

### Configurazione globale

`.storybook/preview.tsx` vale per tutte le storie. Nel repository fa due cose:

- importa `styles/app.css` e `tokens/tokens.css`, così ogni componente appare con gli stessi stili dell'applicazione. Se quel file perdesse un import, il catalogo mostrerebbe componenti senza colori e senza spaziature: l'errore sta nella configurazione, non nel componente;
- definisce le larghezze del selettore Viewport, una per ogni soglia del capitolo 5. Se ne parla nella sezione sulla barra degli strumenti.

### Il ciclo di lavoro

Durante il lavoro si tiene aperto `npm run storybook`. Storybook usa Vite, come l'applicazione: quando salvi un componente o una storia, l'anteprima si aggiorna da sola. `npm run build:storybook` serve a un'altra cosa: produce la versione statica del catalogo, una cartella (`storybook-static/`) di file HTML, CSS e JavaScript. Per aprirla non servono Node né le dipendenze, ma serve un server di file statici: aperta con un doppio clic su `index.html`, dal disco, non funziona. Si pubblica come un sito o si allega a una revisione.

## Le storie

Una storia è un componente in uno stato preciso. Il file della storia sta accanto al componente, in `src/ui/`, e ha il nome `*.stories.tsx`:

```text
src/ui/
  Button.tsx
  Button.stories.tsx
  Input.tsx
  Input.stories.tsx
  ComboBox.tsx
  ComboBox.stories.tsx
  Table.tsx
  Table.stories.tsx
  Card.tsx
  Card.stories.tsx
  Grid.tsx
  Grid.stories.tsx
```

Il file ha due parti. La prima, `meta`, dice quale componente è e come si chiama nel catalogo. La seconda è una lista di storie: ogni storia è un'esportazione con gli argomenti che il componente riceve.

```tsx
const meta = {
  title: 'Componenti/Button',
  component: Button,
  args: { children: 'Salva', variant: 'primary' },
} satisfies Meta<typeof Button>;

export default meta;

export const Primario: Story = {};
export const Secondario: Story = { args: { variant: 'secondary', children: 'Annulla' } };
```

Il `satisfies Meta<typeof Button>` fa lavorare TypeScript: se una storia passa una proprietà che il componente non accetta, il controllo `npm run typecheck` la segnala. Le storie diventano quindi una verifica del contratto che abbiamo scritto nel capitolo 8: il tipo di `Button` decide quali combinazioni sono valide.

### Una storia per variante e per stato

Ogni variante e ogni stato del capitolo 3 e del capitolo 8 diventa una storia. Per `Button` sono:

- `Primario`, `Secondario` e `Pericolo`: le tre varianti;
- `Disabilitato`: il pulsante non si può premere;
- `SoloIcona`: il caso con sola icona, che richiede `aria-label`;
- `TestoLungo`: il caso in cui il testo è più lungo dello spazio.

Per `Input` le storie sono `Predefinito`, `ConSuggerimento`, `Errore`, `Disabilitato` e `SolaLettura`. Per `ComboBox` ci sono `Singolo`, `SingoloObbligatorio`, `SingoloErrore` e `Multiplo`, più due storie che usano la tastiera da sole: `ListaAperta` e `SceltaDaTastiera`. `Grid` non ha varianti, perché la larghezza minima delle colonne è un token: le sue storie cambiano il contenuto (`Predefinita`, `MolteVoci`, `AltezzeDiverse`), e la larghezza si prova con il selettore Viewport.

Lo stato di focus non appare in una storia come stato fisso: il focus dipende dalla tastiera. Si prova nel catalogo premendo Tab sulla storia. Lo stato di errore, invece, è una proprietà (`error`) e quindi ha una storia.

### I controlli

Gli argomenti di una storia appaiono nel pannello **Controls**. Si può cambiare il testo di un pulsante, passare da una variante all'altra o attivare `disabled` senza toccare il codice. Quali controlli compaiono, e di che tipo, si decide in `argTypes`:

```tsx
argTypes: {
  variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
  children: { control: 'text' },
  disabled: { control: 'boolean' },
},
```

Con `inline-radio` le tre varianti appaiono come scelte visibili, invece che come una casella a discesa. `text` dà una casella di testo, `boolean` un interruttore.

Di solito Storybook ricava i controlli da solo, leggendo i tipi del componente. In questo progetto non può farlo: il repository usa TypeScript 7.0, che non offre l'interfaccia con cui Storybook legge i tipi. Secondo la pagina della documentazione di Storybook su TypeScript (sezione «TypeScript 7»), al momento della stesura (dicembre 2026) il supporto per React arriva con TypeScript 7.1, ancora in versione di prova; gli `argTypes` scritti a mano restano validi anche dopo. All'avvio di `npm run storybook` compare un avviso che lo dice (*Storybook found TypeScript 7.0.2 as the `typescript` package*), e senza `argTypes` il pannello mostrerebbe solo gli argomenti scritti in `args`, o il messaggio "This story has no controls".

Le strade sono due. La prima, suggerita dallo stesso avviso, è installare TypeScript 6 accanto al 7, solo per Storybook: è una dipendenza in più. La seconda, scelta qui, è dichiarare a mano in `argTypes` i controlli utili. Sono poche righe per componente, e hanno un vantaggio: il pannello mostra solo le proprietà che ha senso cambiare, non le centinaia che un `button` eredita dal browser.

### Storie dei casi difficili

Le storie migliori non sono quelle felici. Ogni componente ha almeno una storia con un caso difficile:

- **Testo lungo**: `Button/TestoLungo` e `Card/TitoloLungo` verificano che il layout non si rompa.
- **Nessun dato**: `Table/SenzaDati` mostra la tabella vuota. Oggi si vedono solo le intestazioni, senza un messaggio che dica che non ci sono ordini. La storia rende visibile un limite del componente: uno stato vuoto è una proprietà nuova, e si chiede prima di aggiungerla (regola 10). È l'esercizio di questo capitolo.
- **Molte righe**: `Table/MolteRighe` ha quaranta righe. Serve a controllare lo scorrimento e l'ordinamento con più dati.
- **Contenuti diversi**: `Grid/AltezzeDiverse` mette nella stessa riga card con testi di lunghezza diversa. Le celle della griglia prendono tutte l'altezza della più alta, ma ogni card resta alta quanto il suo testo: i bordi in fondo non si allineano. La storia non lo nasconde: se il design vuole card della stessa altezza, è una modifica del componente, da chiedere.
- **Errore**: `Input/Errore` e `ComboBox/SingoloErrore` mostrano il messaggio e `aria-invalid`.
- **Lista aperta**: `ComboBox/ListaAperta` apre la lista con la freccia in giù. Senza questa storia, il controllo di accessibilità non vedrebbe mai le opzioni (se ne parla più avanti).

Le storie con stato usano un piccolo componente di appoggio. `ComboBox` è controllato: il valore sta fuori dal componente, quindi una storia che si limita a passare `value` non si può usare. Il componente di appoggio tiene lo stato:

```tsx
function ComboSingolo(args: CampoArgs) {
  const [value, setValue] = useState<string | null>(null);
  return <ComboBox {...args} name="paese" options={paesi} value={value} onChange={setValue} />;
}
```

Così la storia funziona come l'applicazione: scegliere un paese nel catalogo cambia il valore davvero. In `meta`, il `component` è `ComboSingolo`, non `ComboBox`, e `argTypes` dichiara le proprietà del componente di appoggio (etichetta, suggerimento, errore, obbligatorio): sono quelle che ha senso cambiare dal pannello. `value` e `onChange` restano dentro la storia.

### Convenzioni

Tre regole rendono il catalogo facile da leggere.

1. **Nomi.** Il `title` segue la forma `Gruppo/Componente`. Qui il gruppo è `Componenti`, ma in un design system più grande può essere `Base`, `Avanzati`, `Layout`. Il nome della storia è una descrizione breve dello stato (`Errore`, `SoloIcona`), non un numero.
2. **Ordine.** Prima la storia predefinita, poi gli stati, poi i casi difficili. Chi apre il catalogo vede subito l'uso normale.
3. **Cartelle.** Una storia sta accanto al suo componente. Non c'è una cartella separata `stories/`: quando si sposta il componente, la storia si sposta con lui.

## Documentazione generata

Storybook può creare una pagina di documentazione per ogni componente, leggendo i tipi TypeScript e i commenti. Il tipo `ButtonProps` dice quali proprietà esistono, quali sono obbligatorie e quali valori sono ammessi: la pagina li mostra senza che nessuno li riscriva. Serve un pacchetto in più, e la lettura dei tipi ha lo stesso limite dei controlli: con TypeScript 7.0 la tabella delle proprietà resterebbe vuota.

Questo capitolo non attiva la pagina di documentazione: il catalogo mostra le storie e il pannello dei controlli. Il motivo principale non è tecnico: la documentazione generata dice **cosa** accetta un componente, non **quando** usarlo. Per il quando servono frasi scritte a mano, e restano nel file `docs/regole-d-uso.md`. Il `README.md` di ogni componente resta come spiegazione per chi legge il repository, e in fondo ha una sezione "Storie" che indica il file delle storie e il gruppo del catalogo.

I token seguono lo stesso principio. I colori, le spaziature e i font vengono da `tokens.json` e sono già in `tokens.css`. Un catalogo dei token (una pagina con tutti i colori e tutte le spaziature) è utile e si può ottenere con una storia che legge i token, ma qui non si costruisce: il capitolo 6 ha già mostrato da dove vengono i valori.

## Test dentro Storybook

Un catalogo è utile solo se le sue storie restano vere: quando un componente cambia, una storia deve dire se si è rotto. Storybook permette di verificare su quattro livelli, dal più automatico al più umano. Questo capitolo ne usa tre.

| Livello | Che cosa verifica | Dove si vede | In questo capitolo |
|---|---|---|---|
| Tipi | Che le storie passino proprietà valide | `npm run typecheck` | sì, e blocca `check` |
| Accessibilità | Che la storia non abbia violazioni note | pannello Accessibility | sì, su tutte le storie |
| Interazione | Che una sequenza di tasti dia il risultato atteso | pannello Interactions | sì, due storie |
| Visivo | Che l'aspetto non sia cambiato rispetto a prima | fuori dal catalogo | no, capitolo 17 |

*Tabella 9.1: i quattro livelli di verifica delle storie.*

![I quattro livelli di verifica, dal più automatico al più umano: tipi, accessibilità e interazione sono in questo capitolo, il visivo è rimandato al capitolo 17](images/09-03-quattro-livelli-test.svg)

*Figura 9.3: i quattro livelli di verifica, dal più automatico al più umano.*

### Primo livello: i tipi

Il `satisfies Meta<typeof Button>` e gli argomenti delle storie sono controllati dal compilatore. Una storia con `variant: 'tertiary'` non compila; un `iconOnly` senza `aria-label` non compila. `npm run typecheck` controlla tutti i file `*.stories.tsx`, e per questo `check` fallisce se una storia non rispetta il contratto del componente. Il tipo è già il test del contratto: non serve scriverlo di nuovo.

### Secondo livello: l'accessibilità automatica

`@storybook/addon-a11y` esegue axe, un motore di regole per l'accessibilità, sull'anteprima ogni volta che una storia viene mostrata. Il pannello Accessibility divide il risultato in tre gruppi:

- **Violations**: problemi che axe considera certi, per esempio un pulsante senza nome accessibile o un campo senza etichetta;
- **Passes**: le regole controllate e superate;
- **Inconclusive**: controlli che axe non riesce a decidere da solo, da verificare a mano.

Nel catalogo del repository tutte le storie mostrano zero violazioni. Il numero di regole superate cambia da storia a storia, e anche con la versione di axe: quello che conta è lo zero nelle violazioni.

Axe gira su ogni storia quando la si apre, non su tutte insieme. Per controllarle tutte in automatico serve un runner, come l'addon per Vitest descritto più avanti: è una decisione del capitolo 17. Con il runner, `parameters.a11y.test` dice per ogni storia che cosa fare delle violazioni: `'error'` fa fallire il test, `'todo'` le segnala senza fallire, `'off'` salta il controllo.

Axe controlla solo quello che è nella pagina in quel momento. Nelle storie di ComboBox la lista è chiusa, quindi nascosta: i ruoli `listbox` e `option`, e il loro legame con il campo, non vengono controllati. Per questo esiste la storia `ListaAperta`: la sua funzione `play` (descritta più avanti) apre la lista, e il controllo di accessibilità gira dopo la funzione `play`, sulla lista visibile. In generale, uno stato che compare solo dopo un'azione ha bisogno di una storia che faccia quell'azione.

Axe non vede tutto. Non sa se il testo di un pulsante è chiaro, se l'ordine con Tab ha senso o se l'annuncio per il lettore di schermo è quello giusto. Il controllo automatico verifica le regole; il giudizio resta alle persone: il capitolo 3 insegna a provare la tastiera a mano, e il capitolo 17 raccoglie i controlli manuali in una lista di verifica.

### Terzo livello: test di interazione con la funzione `play`

Una storia può contenere una funzione `play`: una sequenza di azioni, come se un utente usasse il componente, seguita da controlli. Quando apri la storia, Storybook la esegue e il pannello Interactions mostra ogni passo, con PASS o FAIL.

È il "test con la tastiera" del capitolo 3, scritto una volta e rieseguito ogni volta che il componente cambia. Ecco la storia `SceltaDaTastiera` di ComboBox:

```tsx
export const SceltaDaTastiera: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const campo = canvas.getByRole('combobox', { name: 'Paese' });
    // type fa clic sul campo e scrive lettera per lettera, come una persona
    await userEvent.type(campo, 'fr');
    await waitFor(() => expect(campo).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(campo).toHaveValue('Francia'));
    // Il valore vero, quello che va nel form, è il campo nascosto con il codice
    await expect(canvasElement.querySelector('input[name="paese"]')).toHaveValue('fr');
  },
};
```

Leggi il codice come una sequenza:

- `within(canvasElement)` limita la ricerca all'anteprima della storia, non a tutta la pagina del catalogo;
- `getByRole('combobox', { name: 'Paese' })` trova il campo come lo troverebbe un lettore di schermo: per ruolo e per nome, non per classe CSS. Se il nome cambia, la storia se ne accorge;
- `userEvent` simula l'azione: `type` fa clic sul campo e scrive le lettere una alla volta, `keyboard` preme un tasto. Le azioni sono asincrone, quindi ogni `await` è obbligatorio;
- `expect` controlla lo stato. `toHaveValue` legge il campo di testo; l'ultima riga legge il campo nascosto `paese`, cioè il valore che il form invierebbe;
- `waitFor` aspetta che React aggiorni la pagina prima di controllare. Senza, l'asserzione può leggere lo stato precedente.

Quando un controllo fallisce, il pannello indica il passo, il valore atteso e quello ricevuto. Se il campo non apre la lista, per esempio, il messaggio è `Expected the element to have attribute: aria-expanded="true" Received: aria-expanded="false"`: un indizio preciso sul passo sbagliato.

#### Quando la digitazione simulata non arriva a React

`userEvent.type` simula la tastiera dentro la pagina dell'anteprima, e ha bisogno che quella pagina abbia il focus del browser. Se la finestra non è in primo piano, per esempio perché la scheda del catalogo è in secondo piano o il browser è coperto da un'altra finestra, le lettere compaiono nel campo ma React non riceve la modifica: la lista non si apre, e il pannello Interactions mostra `Received: aria-expanded="false"`. Basta un clic nell'anteprima, poi il pulsante che riesegue la storia nel pannello Interactions: con il focus, la storia passa.

La lezione vale in generale. Prima di cambiare una storia che fallisce, fai la prova con la tastiera vera nel browser: se funziona lì, il difetto sta nella simulazione o nell'ambiente, non nel componente. E non sostituire la digitazione simulata con scorciatoie che scrivono il valore direttamente nel campo: la storia passerebbe, ma non simulerebbe più una persona che scrive.

#### Quando la funzione `play` gira

Oggi `npm run check` non esegue le funzioni `play`: controlla i tipi e costruisce il catalogo, ma non recita le scene. Le scene girano quando apri la storia nel catalogo. Per eseguirle tutte insieme, senza aprirle una per una, Storybook usa l'addon per Vitest, che apre le storie in un browser di prova e riporta PASS o FAIL per ciascuna; lo stesso giro può eseguire anche il controllo di accessibilità. Servono l'addon, Vitest e un browser di prova: sono dipendenze in più, e questo capitolo non le installa. Quando saranno installate, la regola di `CLAUDE.md` diventerà: ogni storia con una funzione `play` passa i test prima di una modifica.

### Quarto livello: test visivi (non in questo capitolo)

Un test visivo fotografa ogni storia e confronta la foto con quella della versione precedente. Se un pixel cambia, il test segnala la differenza. Protegge da modifiche involontarie di colore, spaziatura e font, e per i token del capitolo 6 è il controllo naturale. Ha però un costo: le foto dipendono dal sistema operativo e dal browser, quindi servono un ambiente fisso e un servizio che confronti le immagini. Il tema torna nel capitolo 17.

### Come scrivere un test in una storia

1. Parti da uno stato noto: il valore iniziale lo decide la storia, con gli `args` o con lo stato del componente di appoggio (in `ComboSingolo` è `null`). Non dare per scontato che il campo sia vuoto.
2. Cerca gli elementi per ruolo e nome (`getByRole`), mai per classe CSS.
3. Ogni azione ha il suo `await`.
4. Dopo un'azione che aggiorna la pagina, aspetta con `waitFor` prima di controllare.
5. Controlla due cose: il risultato visibile per chi usa il componente (il testo nel campo) e il dato che va nel form (il valore nascosto).
6. Una storia, una scena: se la storia fa due cose diverse, diventano due storie.

## La barra degli strumenti

La barra in alto dell'anteprima offre alcuni strumenti utili per il design system:

- **Viewport** (*Viewport size*): cambia la larghezza dell'anteprima. Senza configurazione propone telefoni e tablet generici; in `preview.tsx` abbiamo messo le nostre larghezze: 360 px (sotto la prima soglia) e le tre soglie del capitolo 5, `sm` 30rem, `md` 48rem e `lg` 64rem (480, 768 e 1024 px con il carattere predefinito). Con `Grid/MolteVoci` si vede il numero di colonne cambiare.
- **Sfondo** (*Preview background*): cambia il colore dietro al componente, utile per controllare il contrasto.
- **Griglia, misure e contorni** (*Grid visibility*, *Measure tool*, *Outline tool*): mostrano una griglia, le distanze in pixel e il contorno di ogni elemento, per verificare che le spaziature siano quelle dei token.
- **Filtro visivo** (*Vision filter*): simula alcuni difetti della vista, per esempio il daltonismo o la vista sfocata. Serve a controllare che uno stato non sia comunicato solo con il colore, come chiede il capitolo 3.
- **Zoom e schermo intero** (*Change zoom level*, *Enter full screen*): ingrandiscono l'anteprima, utili per controllare i dettagli o per una presentazione.
- **Isolamento** (*Open in isolation mode*): apre la storia da sola, senza la barra laterale e i pannelli.

Nel capitolo 10 (traduzioni) e nel capitolo 14 (temi multi-brand) la barra avrà anche un selettore di lingua e uno di tema. In questo capitolo non li abbiamo ancora aggiunti: non ci sono traduzioni né temi alternativi da mostrare.

## Pubblicare il catalogo

`npm run build:storybook` produce una cartella statica. Quella cartella è un sito: si può pubblicare su un server qualunque, o su un servizio che la ricostruisce a ogni modifica del ramo principale.

Per il design system, il valore sta nell'anteprima per ogni proposta di modifica: chi apre una richiesta di modifica vede il catalogo com'è dopo la modifica, senza scaricare il codice. Il designer lo guarda, approva o chiede una correzione. Il passaggio si può automatizzare con un servizio di hosting, ma in questo repository si fa a mano: il catalogo locale (`npm run storybook`) basta per imparare.

## Storybook e l'AI

Le storie sono anche esempi d'uso. Un assistente AI che legge `src/ui/Button.stories.tsx` vede subito le varianti, le proprietà valide e il modo corretto di usare `iconOnly` con `aria-label`. È più affidabile della sola documentazione in prosa, perché le storie vengono controllate dal compilatore.

Tre cose rendono questo utile:

1. **Regola in `CLAUDE.md`**: ogni componente ha un file di storie, ogni variante nuova ha la sua storia. La regola 11 del file dice esattamente questo.
2. **Prompt di esempio**: chiedere all'assistente di scrivere le storie di un componente esistente. Il risultato va poi verificato con `npm run build:storybook` e con il pannello Accessibility.
3. **Collegare l'assistente al catalogo**: esistono strumenti che permettono all'assistente di interrogare il catalogo invece di leggere i file, uno di questi è un server MCP. Questo capitolo non lo attiva: il repository è piccolo e i file bastano. Diventa utile con un catalogo più grande.

## Il repository dopo questo capitolo

Il codice di questo capitolo è in `design-system/capitolo-09/`. Rispetto al capitolo 8 cambiano:

- `.storybook/main.ts` e `.storybook/preview.tsx`: la configurazione di Storybook. Il secondo file carica `app.css` e `tokens.css`, così le storie usano gli stessi stili dell'applicazione, e definisce le larghezze del selettore Viewport.
- `src/ui/*.stories.tsx`: un file di storie per ognuno dei sei componenti, con le varianti, gli stati e i casi difficili.
- `components/*/README.md`: una sezione "Storie" che indica dove sono le storie del componente.
- `package.json`: le dipendenze di Storybook e gli script `storybook` e `build:storybook`. Lo script `check` ora compila anche il catalogo, quindi un errore in una storia blocca il controllo.
- `.gitignore`: esclude `storybook-static/`.
- `CLAUDE.md`: la regola 11 sulle storie.

La cartella `design-system/capitolo-08/` non cambia: resta la versione storica.

## Prova

1. Entra nella cartella del design system e installa le dipendenze, se non l'hai già fatto:

   ```bash
   cd design-system/capitolo-09
   npm ci
   ```

2. Avvia il catalogo:

   ```bash
   npm run storybook
   ```

   Nel terminale compare l'avviso su TypeScript 7 descritto nella sezione sui controlli: è atteso, e il catalogo funziona. Lo stesso avviso compare anche in `npm run build:storybook` e quindi in `npm run check`.

3. Apri `http://localhost:6006`. Nella barra laterale trovi `Componenti`, con `Button`, `Card`, `ComboBox`, `Grid`, `Input` e `Table`.

4. Apri `Componenti / Button / Primario`. Cambia `variant` nel pannello Controls da `primary` a `danger`: il colore cambia. Guarda l'indirizzo della pagina: in fondo c'è `args=variant:danger`.

5. Apri `Componenti / ComboBox / Singolo`. Scrivi `fr` nel campo: compare Francia. Scegli Francia con Invio. Il valore cambia, e il campo di testo mostra la scelta.
   Poi apri `Componenti / ComboBox / Scelta Da Tastiera`: la storia scrive, sceglie e controlla da sola. Nel pannello Interactions l'esito deve essere PASS. Se è FAIL con `aria-expanded="false"`, fai clic nell'anteprima e riesegui la storia: vedi la sezione "Quando la digitazione simulata non arriva a React".

6. Apri `Componenti / Table / Molte Righe`. Clicca due volte sull'intestazione `Totale`: le righe partono già in ordine crescente, e al secondo clic l'ordine si inverte.

7. Apri `Componenti / Grid / Molte Voci` e scegli le larghezze nel selettore Viewport, da 360 px a `lg`: le colonne passano da una a più di una.

8. Apri il pannello **Accessibility** su una storia qualsiasi, e poi su `Componenti / ComboBox / Lista Aperta`. Il conteggio delle violazioni deve essere zero.

9. Ferma il catalogo con Ctrl+C. Poi crea la versione statica:

   ```bash
   npm run build:storybook
   ```

   La cartella `storybook-static/` compare nel progetto e non va committata.

10. Esegui il controllo completo:

    ```bash
    npm run check
    ```

    Il controllo deve terminare senza errori, e l'ultimo passo deve essere la build di Storybook. Durante la build del catalogo compaiono due avvisi: quello su TypeScript 7, già visto, e uno su alcuni file più grandi di 500 kB. Il catalogo è un sito a parte e non entra nell'applicazione, che nella sua build non dà questo avviso. Nessuno dei due è un errore.

## Domande frequenti

**Devo scrivere una storia per ogni componente?**
Sì, per i componenti che stanno in `src/ui/`. È una regola del repository, scritta in `CLAUDE.md`. Per una pagina intera basta che i suoi componenti abbiano le storie.

**Le storie sostituiscono i test?**
No. Una storia mostra uno stato. Il controllo di accessibilità verifica le regole su quello stato. Una funzione `play` verifica una sequenza di azioni, come nella storia `SceltaDaTastiera`. Il test visivo, che confronta l'aspetto nel tempo, è rimandato al capitolo 17. E nessuno di questi controlli sostituisce la prova con la tastiera e con il lettore di schermo fatta da una persona.

**Perché non usare la documentazione generata da Storybook?**
Perché genera solo ciò che il codice dice. Le indicazioni su quando usare un componente servono a chi legge il design system, e vanno scritte a mano.

**Posso usare Storybook con un altro framework, come Vue?**
Sì, Storybook supporta più framework. Cambia il pacchetto `@storybook/react-vite` con quello del tuo framework. Il resto del capitolo, cioè le storie e i controlli, resta uguale.

**Perché il catalogo legge `app.css` e non un file separato?**
Perché il catalogo deve mostrare gli stessi stili dell'applicazione. Un CSS separato per il catalogo si scosterebbe dall'applicazione, e il catalogo smetterebbe di essere una verifica.

## Riepilogo

Storybook è il catalogo del design system. Mostra ogni componente in ogni variante e stato, fuori dall'applicazione. Ogni componente ha un file di storie accanto a sé, con una storia per ogni stato. Il pannello Controls permette di provare le proprietà senza toccare il codice. Il controllo di accessibilità verifica ogni storia quando la apri (per verificarle tutte in automatico serve un runner, una decisione del capitolo 17), e la funzione `play` recita una sequenza di azioni e ne controlla il risultato. Lo script `check` compila anche il catalogo, così una storia rotta blocca il lavoro come un componente rotto. Le storie sono anche esempi per l'assistente AI, e per questo la regola 11 di `CLAUDE.md` chiede che ogni variante nuova abbia la sua storia.

## Errori comuni

- **La storia non compare nella barra laterale.** Il file non si chiama `*.stories.tsx`, oppure non è dentro `src/`. Il percorso in `.storybook/main.ts` è `../src/**/*.stories.@(ts|tsx)`.
- **Il componente appare senza stili.** Il file `preview.tsx` deve importare `../styles/app.css` e `../tokens/tokens.css`. Senza questi, il componente c'è ma non ha colori né spaziature.
- **La storia `ComboBox` non cambia valore.** Il `ComboBox` è controllato: se la storia passa un valore fisso e non aggiorna lo stato, la scelta sembra non funzionare. Usa un componente di appoggio con `useState`, come in questo capitolo.
- **`check` fallisce sulla storia ma non sull'applicazione.** La storia passa una proprietà che il componente non accetta. Il messaggio del compilatore dice quale. Non cambiare il componente per far passare la storia: correggi la storia.
- **La funzione `play` segnala FAIL, con `Received: aria-expanded="false"`.** Le lettere sono nel campo, ma la lista non si è aperta: la digitazione simulata non è arrivata a React, di solito perché la pagina del catalogo non aveva il focus. Fai clic nell'anteprima e riesegui la storia; poi prova la tastiera vera nel browser: se funziona lì, il difetto non è nel componente.
- **Il pannello Controls è vuoto, o mostra "This story has no controls".** Con TypeScript 7.0 Storybook non legge i tipi del componente. Dichiara i controlli in `argTypes`, come nelle storie di questo capitolo.
- **Il pannello Accessibility segnala una violazione.** Leggi la descrizione: di solito manca un'etichetta, o un elemento ha un ruolo sbagliato. Correggi il componente, non la storia.

## Verifica

Il capitolo è completo quando:

- `npm run storybook` avvia il catalogo senza errori;
- ogni componente in `src/ui/`, `Grid` compreso, ha il suo file di storie;
- il pannello Accessibility mostra zero violazioni sulle storie, compresa `ComboBox/ListaAperta`;
- il selettore Viewport propone le soglie `sm`, `md` e `lg`;
- la storia `SceltaDaTastiera` mostra PASS nel pannello Interactions;
- `npm run check` termina senza errori, compresa la build di Storybook.

## Esercizio

Aggiungi una storia a `Button` per lo stato di caricamento: un pulsante che mostra "Salvataggio in corso…" e non si può premere. Lo stato non esiste ancora nel componente, quindi non puoi aggiungerlo alla storia. Prima chiedi l'aggiunta, come dice la regola 10 di `CLAUDE.md`: se il componente non fa quello che serve, segnalalo. Poi scrivi la storia.

Come variante più piccola, parti dalla storia `Table/SenzaDati`: oggi la tabella vuota mostra solo le intestazioni. Scrivi la segnalazione che faresti (regola 10): che cosa dovrebbe vedere chi usa la tabella, quale proprietà servirebbe al componente (per esempio un testo per lo stato vuoto) e come cambierebbe la storia. Non modificare il componente: la segnalazione è il risultato dell'esercizio.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *Storybook e TypeScript* (Storybook), `https://storybook.js.org/docs/configure/integration/typescript`.
- *Test di accessibilità in Storybook* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Addon per Vitest* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
