# Capitolo 9: Storybook

Un design system che nessuno riesce a sfogliare non viene usato. Nei capitoli precedenti i componenti si vedevano in due modi: nei file `.html` di esempio e nell'applicazione di esempio, dove un pulsante compare solo nella pagina in cui è stato messo. Per vedere tutte le varianti e tutti gli stati bisognava modificare la pagina.

Storybook risolve questo problema. È un catalogo: mostra ogni componente in ogni variante e stato, fuori dall'applicazione, e lascia cambiare le proprietà con un pannello. Diventa anche il posto dove i componenti si verificano: un controllo automatico può girare su ogni storia.

Versione del design system: `design-system/capitolo-09/`.

## Che cos'è Storybook

Storybook è un'officina per i componenti. Gira in una pagina a parte, con una barra laterale con l'elenco dei componenti, un'area di anteprima e un pannello con i controlli.

Lo usano più persone:

- **Sviluppatori**, mentre scrivono o cambiano un componente, senza dover costruire un'intera pagina.
- **Designer**, che controllano le varianti e gli stati senza aprire il codice.
- **Chi fa i test**, che può provare la tastiera e il focus su ogni stato.
- **L'assistente AI**, che può leggere le storie per capire come si usa un componente prima di scrivere codice.

Storybook è installato nel pacchetto del design system, come la build dei token e l'applicazione di esempio. Nel `package.json` di `design-system/capitolo-09/` ci sono tre pacchetti nuovi nelle dipendenze di sviluppo:

- `storybook`, il programma;
- `@storybook/react-vite`, che gli dice come leggere i componenti React usando Vite, lo stesso strumento dell'applicazione;
- `@storybook/addon-a11y`, il controllo di accessibilità (ne parliamo più avanti).

Gli script nuovi sono:

```powershell
npm run storybook
```

Avvia il catalogo su `http://localhost:6006`.

```powershell
npm run build:storybook
```

Produce la versione statica in `storybook-static/`, che si può pubblicare come un sito. La cartella è esclusa da Git con `.gitignore`, come `dist/`.

## Le storie

Una storia è un componente in uno stato preciso. Il file della storia sta accanto al componente, in `src/ui/`, e ha il nome `*.stories.tsx`:

```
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

Per `Input` le storie sono `Predefinito`, `ConSuggerimento`, `Errore`, `Disabilitato` e `SolaLettura`. Per `ComboBox` ci sono `Singolo`, `SingoloObbligatorio`, `SingoloErrore` e `Multiplo`.

Lo stato di focus non appare in una storia come stato fisso: il focus dipende dalla tastiera. Si prova nel catalogo premendo Tab sulla storia. Lo stato di errore, invece, è una proprietà (`error`) e quindi ha una storia.

### I controlli

Gli argomenti di una storia appaiono nel pannello **Controls**. Si può cambiare il testo di un pulsante, passare da una variante all'altra o attivare `disabled` senza toccare il codice. Il tipo di controllo si decide in `argTypes`:

```tsx
argTypes: {
  variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
},
```

Con `inline-radio` le tre varianti appaiono come scelte visibili, invece che come una casella a discesa. Il pannello legge il tipo del componente e propone i controlli giusti: un testo per `children`, un interruttore per `disabled`.

### Storie dei casi difficili

Le storie migliori non sono quelle felici. Ogni componente ha almeno una storia con un caso difficile:

- **Testo lungo**: `Button/TestoLungo` e `Card/TitoloLungo` verificano che il layout non si rompa.
- **Nessun dato**: `Table/SenzaDati` mostra la tabella vuota. Il caso è comune e il componente deve gestirlo.
- **Molte righe**: `Table/MoltePagine` ha quaranta righe. Serve a controllare lo scorrimento e l'ordinamento con più dati.
- **Errore**: `Input/Errore` e `ComboBox/SingoloErrore` mostrano il messaggio e `aria-invalid`.

Le storie con stato usano un piccolo componente di appoggio. `ComboBox` è controllato: il valore sta fuori dal componente, quindi una storia che si limita a passare `value` non si può usare. Il componente di appoggio tiene lo stato:

```tsx
function ComboSingolo(args: CampoArgs) {
  const [value, setValue] = useState<string | null>(null);
  return <ComboBox {...args} name="paese" options={paesi} value={value} onChange={setValue} />;
}
```

Così la storia funziona come l'applicazione: scegliere un paese nel catalogo cambia il valore davvero.

### Convenzioni

Tre regole rendono il catalogo facile da leggere.

1. **Nomi.** Il `title` segue la forma `Gruppo/Componente`. Qui il gruppo è `Componenti`, ma in un design system più grande può essere `Base`, `Avanzati`, `Layout`. Il nome della storia è una descrizione breve dello stato (`Errore`, `SoloIcona`), non un numero.
2. **Ordine.** Prima la storia predefinita, poi gli stati, poi i casi difficili. Chi apre il catalogo vede subito l'uso normale.
3. **Cartelle.** Una storia sta accanto al suo componente. Non c'è una cartella separata `stories/`: quando si sposta il componente, la storia si sposta con lui.

## Documentazione generata

Storybook può creare una pagina di documentazione per ogni componente, leggendo i tipi TypeScript e i commenti. Il tipo `ButtonProps` dice quali proprietà esistono, quali sono obbligatorie e quali valori sono ammessi: la pagina li mostra senza che nessuno li riscriva.

In questo capitolo non attiviamo la pagina di documentazione: il catalogo mostra le storie e il pannello dei controlli. Il motivo è pratico: la documentazione generata dice **cosa** accetta un componente, non **quando** usarlo. Per il quando servono frasi scritte a mano, e restano nel file `docs/regole-d-uso.md` del capitolo 8. Il `README.md` di ogni componente, invece, resta come spiegazione per chi legge il repository, e rimanda alle storie per gli esempi.

I token seguono lo stesso principio. I colori, le spaziature e i font vengono da `tokens.json` e sono già in `tokens.css`. Un catalogo dei token (una pagina con tutti i colori e tutte le spaziature) è utile e si può ottenere con una storia che legge i token, ma non lo costruiamo qui: il capitolo 6 ha già mostrato da dove vengono i valori.

## Test dentro Storybook

Le storie possono diventare test. Ne abbiamo introdotto uno in questo capitolo: il controllo di accessibilità.

### Controlli di accessibilità

`@storybook/addon-a11y` esegue un controllo automatico (axe) su ogni storia e mostra il risultato nel pannello **Accessibility**. Il controllo trova i problemi che si possono verificare senza un essere umano: un pulsante senza nome, un contrasto insufficiente, un campo senza etichetta, un `aria-describedby` che punta a un elemento inesistente.

Il controllo non trova tutto. Non sa se il testo di un pulsante è chiaro, se l'ordine con la tastiera ha senso, o se un annuncio per lo screen reader dice la cosa giusta. Per questo il capitolo 3 chiedeva di provare la tastiera a mano, e il capitolo 14 chiede di verificarla con gli utenti. Il controllo automatico fa il lavoro ripetitivo, così che il controllo a mano si concentri su quello che la macchina non vede.

Nel nostro catalogo il pannello Accessibility, sulle storie che abbiamo provato, mostra zero violazioni: `ComboBox/Singolo`, `ComboBox/Multiplo`, `Button/SoloIcona`, `Input/Errore` e `Table/MoltePagine`. Se una storia nuova mostra una violazione, la storia non è finita.

### Cosa va qui e cosa resta fuori

Storybook può fare altri tipi di test. Qui li elenchiamo senza introdurli, perché aggiungono strumenti e tempo di esecuzione:

- **Test di interazione**: una storia può simulare la pressione di Tab, Enter e Freccia giù, e verificare che il risultato sia quello atteso. È il "test con la tastiera" del capitolo 3, automatizzato. Lo rimandiamo al capitolo 14, dove si parla di verifica.
- **Test visivi**: confrontare due immagini della stessa storia per vedere se qualcosa è cambiato. Anche questi li rimandiamo al capitolo 14, perché richiedono un servizio che confronta le immagini.

## La barra degli strumenti

La barra in alto dell'anteprima offre alcuni strumenti utili per il design system:

- **Viewport**: cambia la larghezza dell'anteprima. Le soglie di pagina sono quelle del capitolo 5 (30, 48 e 64 rem): usando il selettore si vede come il componente reagisce quando la larghezza cambia.
- **Sfondo**: cambia il colore dietro al componente, utile per controllare il contrasto.
- **Griglia e misure**: mostrano le spaziature in pixel, per verificare che siano quelle dei token.
- **Schermo intero**: utile per le presentazioni.

Nel capitolo 10 (traduzioni) e nel capitolo 11 (temi multi-brand) la barra avrà anche un selettore di lingua e uno di tema. In questo capitolo non li abbiamo ancora aggiunti: non ci sono traduzioni né temi alternativi da mostrare.

## Pubblicare il catalogo

`npm run build:storybook` produce una cartella statica. Quella cartella è un sito: si può pubblicare su un server qualunque, o su un servizio che la ricostruisce a ogni modifica del ramo principale.

Per il design system, il valore sta nell'anteprima per ogni proposta di modifica: chi apre una richiesta di modifica vede il catalogo com'è dopo la modifica, senza scaricare il codice. Il designer lo guarda, approva o chiede una correzione. Il passaggio si può automatizzare con un servizio di hosting, ma in questo repository lo facciamo a mano: il catalogo locale (`npm run storybook`) basta per imparare.

## Storybook e l'AI

Le storie sono anche esempi d'uso. Un assistente AI che legge `src/ui/Button.stories.tsx` vede subito le varianti, le proprietà valide e il modo corretto di usare `iconOnly` con `aria-label`. È più affidabile della sola documentazione in prosa, perché le storie vengono controllate dal compilatore.

Tre cose rendono questo utile:

1. **Regola in `CLAUDE.md`**: ogni componente ha un file di storie, ogni variante nuova ha la sua storia. La regola 11 del file dice esattamente questo.
2. **Prompt di esempio**: chiedere all'assistente di scrivere le storie di un componente esistente. Il risultato va poi verificato con `npm run build:storybook` e con il pannello Accessibility.
3. **Collegare l'assistente al catalogo**: esistono strumenti che permettono all'assistente di interrogare il catalogo invece di leggere i file, uno di questi è un server MCP. Non lo attiviamo in questo capitolo: il repository è piccolo e i file bastano. Diventa utile con un catalogo più grande.

## Il repository dopo questo capitolo

La versione attiva del design system è `design-system/capitolo-09/`. Rispetto al capitolo 8 cambiano:

- `.storybook/main.ts` e `.storybook/preview.tsx`: la configurazione di Storybook. Il secondo file carica `app.css` e `tokens.css`, così le storie usano gli stessi stili dell'applicazione.
- `src/ui/*.stories.tsx`: una storia per componente, con le varianti e gli stati.
- `package.json`: le dipendenze di Storybook e gli script `storybook` e `build:storybook`. Lo script `check` ora compila anche il catalogo, quindi un errore in una storia blocca il controllo.
- `.gitignore`: esclude `storybook-static/`.
- `CLAUDE.md`: la regola 11 sulle storie.

La cartella `design-system/capitolo-08/` non cambia: resta la versione storica.

## Prova

1. Entra nella cartella del design system e installa le dipendenze, se non l'hai già fatto:

   ```powershell
   cd design-system/capitolo-09
   npm ci
   ```

2. Avvia il catalogo:

   ```powershell
   npm run storybook
   ```

3. Apri `http://localhost:6006`. Nella barra laterale trovi `Componenti`, con `Button`, `Input`, `ComboBox`, `Table` e `Card`.

4. Apri `Componenti / Button / Primario`. Cambia `variant` nel pannello Controls da `primary` a `danger`: il colore cambia.

5. Apri `Componenti / ComboBox / Singolo`. Scrivi `fr` nel campo: compare Francia. Scegli Francia con Invio. Il valore cambia, e il campo di testo mostra la scelta.

6. Apri `Componenti / Table / MoltePagine`. Clicca sull'intestazione `Totale`: le righe si ordinano.

7. Apri il pannello **Accessibility** su una storia qualsiasi. Il conteggio delle violazioni deve essere zero.

8. Ferma il catalogo con Ctrl+C. Poi crea la versione statica:

   ```powershell
   npm run build:storybook
   ```

   La cartella `storybook-static/` compare nel progetto e non va committata.

9. Esegui il controllo completo:

   ```powershell
   npm run check
   ```

   Il controllo deve terminare senza errori, e l'ultimo passo deve essere la build di Storybook.

## Errori tipici

- **La storia non compare nella barra laterale.** Il file non si chiama `*.stories.tsx`, oppure non è dentro `src/`. Il percorso in `.storybook/main.ts` è `../src/**/*.stories.@(ts|tsx)`.
- **Il componente appare senza stili.** Il file `preview.tsx` deve importare `../styles/app.css` e `../tokens/tokens.css`. Senza questi, il componente c'è ma non ha colori né spaziature.
- **La storia `ComboBox` non cambia valore.** Il `ComboBox` è controllato: se la storia passa un valore fisso e non aggiorna lo stato, la scelta sembra non funzionare. Usa un componente di appoggio con `useState`, come in questo capitolo.
- **`check` fallisce sulla storia ma non sull'applicazione.** La storia passa una proprietà che il componente non accetta. Il messaggio del compilatore dice quale. Non cambiare il componente per far passare la storia: correggi la storia.
- **Il pannello Accessibility segnala una violazione.** Leggi la descrizione: di solito manca un'etichetta, o un elemento ha un ruolo sbagliato. Correggi il componente, non la storia.

## Domande frequenti

**Devo scrivere una storia per ogni componente?**
Sì, per i componenti che stanno in `src/ui/`. È una regola del repository, scritta in `CLAUDE.md`. Per una pagina intera basta che i suoi componenti abbiano le storie.

**Le storie sostituiscono i test?**
No. Una storia mostra uno stato e il controllo di accessibilità lo verifica. Un test di interazione verifica un comportamento: lo rimandiamo al capitolo 14.

**Perché non usiamo la documentazione generata da Storybook?**
Perché genera solo ciò che il codice dice. Le indicazioni su quando usare un componente servono a chi legge il design system, e vanno scritte a mano.

**Posso usare Storybook con un altro framework, come Vue?**
Sì, Storybook supporta più framework. Cambia il pacchetto `@storybook/react-vite` con quello del tuo framework. Il resto del capitolo, cioè le storie e i controlli, resta uguale.

**Perché il catalogo legge `app.css` e non un file separato?**
Perché il catalogo deve mostrare gli stessi stili dell'applicazione. Un CSS separato per il catalogo si scosterebbe dall'applicazione, e il catalogo smetterebbe di essere una verifica.

## Verifica

Il capitolo è completo quando:

- `npm run storybook` avvia il catalogo senza errori;
- ogni componente in `src/ui/` ha il suo file di storie;
- il pannello Accessibility mostra zero violazioni sulle storie;
- `npm run check` termina senza errori, compresa la build di Storybook.

## Esercizio

Aggiungi una storia a `Button` per lo stato di caricamento: un pulsante che mostra "Salvataggio in corso…" e non si può premere. Lo stato non esiste ancora nel componente, quindi non puoi aggiungerlo alla storia. Prima chiedi l'aggiunta, come dice la regola 10 di `CLAUDE.md`: se il componente non fa quello che serve, segnalalo. Poi scrivi la storia.

Come variante più piccola, prova a scrivere una storia per `Card` con `level` 4, e controlla nel pannello Accessibility che il titolo abbia lo stesso ordine dei titoli della pagina.

## Riepilogo

Storybook è il catalogo del design system. Mostra ogni componente in ogni variante e stato, fuori dall'applicazione. Ogni componente ha un file di storie accanto a sé, con una storia per ogni stato. Il pannello Controls permette di provare le proprietà senza toccare il codice. Il controllo di accessibilità verifica automaticamente ogni storia. Lo script `check` compila anche il catalogo, così una storia rotta blocca il lavoro come un componente rotto. Le storie sono anche esempi per l'assistente AI, e per questo la regola 11 di `CLAUDE.md` chiede che ogni variante nuova abbia la sua storia.
