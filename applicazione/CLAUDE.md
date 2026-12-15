# CLAUDE.md dell'applicazione: gestione ordini

Queste istruzioni valgono per il codice di questa applicazione, nella cartella `applicazione/`. Leggile insieme alle regole del design system, e prima di scrivere codice.

## 1. Che cosa eredito dal design system

Le regole 1–17 del design system sono nel `CLAUDE.md` della radice del repository, `../CLAUDE.md`, e valgono anche qui. Sotto le riassumo per argomento: per il dettaglio, segui il rimando.

- **Token e colori (regole 1, 8, 9).** Nessun colore, dimensione di font o spaziatura fissa. Usa le variabili semantiche e le utility del tema di Tailwind (per esempio `bg-action-primary`, `p-md`), mai valori arbitrari né classi della palette predefinita.
- **Componenti (regole 2, 3, 4, 10).** Pulsanti, campi, tabelle e carte si importano dal pacchetto e non si riscrivono con `div` e stili. Non si inventano varianti. Un pulsante primario per schermata, quando possibile.
- **Accessibilità (regola 5).** Elementi semantici, focus sempre visibile, `aria-label` sui pulsanti con sola icona.
- **Testi (regole 6 e 12).** I pulsanti descrivono l'azione (un verbo, non "OK" o "Clicca qui"). Nel codice non ci sono testi: solo chiavi e la funzione `t()`.
- **Temi e marchi (regole 13–15).** Nessuna condizione sul tema nel codice e nessuna variante `dark:` di Tailwind: il tema è un attributo che il CSS legge.
- **Schermate (regola 16).** Ogni schermata che carica dati gestisce caricamento, vuoto ed errore, oppure dichiara quali non gestisce e perché.
- **Formati e date (regola 17 e le sezioni su date e fusi).** Numeri, importi e date si formattano e si leggono solo con le funzioni del pacchetto (`useFormati()`, `leggiNumero`, `leggiData`). I valori si salvano in forma neutra: date ISO, numeri con il punto decimale.
- **Dipendenze e componenti nuovi (regole 3, 7, 10).** Nessuna dipendenza nuova senza conferma. Se un componente non fa quello che serve, o ne manca uno, si segnala e non si crea qui.

### Dove stanno le cose

Dove le regole del design system citano la cartella `design-system/capitolo-15/`, in questa applicazione il riferimento è il pacchetto installato, `node_modules/@federicovecce/design-system/`, versione 1.1.0 (come dichiarato in `package.json`). Dentro il pacchetto:

| Che cosa | Dove |
|---|---|
| Componenti: tipi e firme | `node_modules/@federicovecce/design-system/dist-lib/types/ui/` |
| Elenco di tutto ciò che il pacchetto esporta | `node_modules/@federicovecce/design-system/dist-lib/types/index.d.ts` |
| Token (origine) | `node_modules/@federicovecce/design-system/tokens/tokens.json` |
| Token in CSS e tema di Tailwind | `node_modules/@federicovecce/design-system/tokens/tokens.css` e `node_modules/@federicovecce/design-system/tokens/theme.css` |
| Testi del pacchetto (chiavi e tipi) | `node_modules/@federicovecce/design-system/dist-lib/types/i18n/messaggi.d.ts` |
| Glossario dei termini del pacchetto | `node_modules/@federicovecce/design-system/src/i18n/glossario.md` |
| Regole d'uso e casi da evitare | `node_modules/@federicovecce/design-system/docs/regole-d-uso.md` |
| Modelli di schermata | `node_modules/@federicovecce/design-system/docs/schermate-enterprise.md` |
| Soglie di pagina | `node_modules/@federicovecce/design-system/docs/breakpoint.md` |

Il pacchetto non contiene il sorgente dei componenti: si usano importandoli da `@federicovecce/design-system`. Non si modifica nulla dentro `node_modules/`.

Alcune regole del design system parlano di file e comandi che nel pacchetto non ci sono (il sorgente dei componenti, il dizionario di sviluppo, gli script di controllo). In questa applicazione le stesse cose valgono attraverso le esportazioni del pacchetto, e i controlli arrivano con il passo C3.

## 2. Che cosa aggiunge questa applicazione

### Pagine

- Le pagine stanno sotto `src/`. Oggi c'è solo `src/main.tsx`, con una pagina di prova. La struttura a pagine con indirizzo arriva con il passo C4.
- Una pagina compone componenti del pacchetto e non ha stili propri: il layout usa solo le utility del tema.
- Una pagina che carica dati gestisce caricamento, vuoto ed errore, con i modelli di `node_modules/@federicovecce/design-system/docs/schermate-enterprise.md`.
- Una pagina non contiene logica di business: chiama il livello dei dati e mostra il risultato.

### Regole di business

- Le regole di business (quali cambi di stato sono ammessi, calcoli sul totale, permessi, chiamate al server) stanno nel codice dell'applicazione, mai in un componente del pacchetto.
- Stanno in moduli TypeScript sotto `src/`, fuori dalle pagine, così la pagina le chiama e non le riscrive. Il primo modulo dei dati arriva con il passo C6, la validazione del form con il passo C10. Fino ad allora non esistono regole da riusare: una regola nuova si propone prima di scriverla.
- Gli stati di un ordine del dominio sono da spedire, spediti, annullati. Il pacchetto ha già chiavi `stato.*` con altri nomi: quale vocabolario usare lo decide il passo C5, non si inventa qui.

### Dati e server

- I dati arrivano dal server finto del passo C6, attraverso un solo punto di accesso. Le pagine non chiamano il server direttamente.
- Le date arrivano e partono in forma ISO: `DataIso` per il giorno, `IstanteIso` per l'istante con fuso. Le conversioni avvengono solo al confine con il server (passo C7). Non si scrive `new Date(testo)` né `toISOString()` per ricavare il giorno.

### Testi dell'applicazione

- I testi che il pacchetto già ha (per esempio `azione.salva`, `azione.annulla`, `azione.elimina`, `azione.chiudi`) si usano con `t()` così come sono. Dall'applicazione non si aggiungono chiavi al dizionario del pacchetto.
- I testi propri dell'applicazione (nomi degli stati, intestazioni delle pagine, frasi del dominio) stanno nel dizionario dell'applicazione, che il passo C5 crea. Il dizionario estende quello del pacchetto, e un solo traduttore accetta le chiavi di entrambi.
- Una chiave nuova segue le regole 12 e 17: prima in italiano, poi in inglese e in tedesco, con le stesse variabili; un commento dice dove compare il testo; le chiavi si chiamano per ruolo (`azione.confermaOrdine`), non per contenuto. Il plurale usa le coppie `.one` e `.other`, come nel pacchetto.
- Il glossario dei termini del pacchetto è `node_modules/@federicovecce/design-system/src/i18n/glossario.md`. I termini del dominio si aggiungono al glossario dell'applicazione, che il passo C5 crea.
- Fino al passo C5 il dizionario dell'applicazione non esiste. Se una richiesta chiede un testo che non è tra le chiavi del pacchetto, non si scrive il testo nel codice: si segnala e si aspetta C5.

### Componenti che mancano

Dalla versione 1.1.0 il pacchetto esporta `Paginazione`, `Caricamento`, `Notifica` e `Dialogo` (passo C8). `Caricamento` e `Notifica` sono già usati nell'elenco. Se una schermata ha bisogno di un componente che non c'è, si segnala e non si crea qui.

### Dipendenze

Oggi valgono solo le dipendenze di `package.json`. Le candidate (uno schema di validazione per il form, un server finto, un router per le pagine con indirizzo) si installano solo dopo conferma, dicendo quale e perché.

## 3. Comandi

- `npm run dev` avvia l'applicazione in sviluppo.
- `npm run build` controlla i tipi e costruisce l'applicazione. Oggi è la verifica minima.
- `npm run typecheck` controlla solo i tipi; `npm run preview` mostra la build.
- Il controllo completo è `npm run check`: tipi, classi Tailwind, testi, test e build (passo C3). Prima di chiudere un lavoro che tocca il codice, eseguilo e riporta l'esito.

## 4. Come rispondere a una richiesta tipica

Richiesta di esempio: "aggiungi un pulsante di conferma".

- Usa il componente `Button` del pacchetto con `variant="primary"` se è l'azione principale della schermata. Non usare un `div` con stili.
- Il testo è una chiave, letta con `t()`. Se una chiave del pacchetto è adatta (per esempio `azione.salva` per salvare), usala. Se il testo è proprio dell'applicazione (per esempio "Conferma ordine"), la chiave va nel dizionario dell'applicazione: prima del passo C5 quel dizionario non c'è, quindi si segnala.
- Il pulsante ha un'azione chiara nel testo, il focus è visibile, e non ha colori o spaziature scritti a mano.

```tsx
import { Button, useTraduttore } from '@federicovecce/design-system';

const { t } = useTraduttore();

<Button variant="primary" onClick={confermaOrdine}>{t('azione.salva')}</Button>
```

## 5. Che cosa non fare

- Non modificare `node_modules/`. Un cambio al pacchetto si fa nel design system e si pubblica con una versione nuova (passo C8).
- Non aggiungere dipendenze, varianti o proprietà ai componenti senza chiedere.
- Non scrivere regole di business dentro i componenti del pacchetto.
- Non usare `Intl`, codici di lingua scritti a mano (`'it-IT'`), `parseFloat` o `new Date(testo)`: si usano le funzioni del pacchetto.

## 6. Passi ancora da fare

Questo file descrive il punto in cui si trova l'applicazione dopo il passo C11. Sono fatti i controlli (C3), le pagine con indirizzo (C4), il dizionario dell'applicazione (C5), il server finto (C6), le date al confine (C7), i componenti mancanti (C8), elenco, dettaglio e form dell'ordine (C9–C10), l'eliminazione con conferma ed esito (C11), e le preferenze (C12): lingua dei testi, formato di numeri e date, orologio, fuso e tema chiaro o scuro, salvati nel browser. La lingua e il formato sono scelte separate. Il passo C13 aggiunge `ai/prompt-di-esempio.md` (la richiesta della schermata di elenco, con la lista di controllo) e `ai/richieste-di-prova.md`. Il passo C14 è stato verificato a mano nel browser con la tastiera (elenco, dialogo di eliminazione, form con riepilogo degli errori): il link del riepilogo porta il focus al campo, e dopo una conferma di eliminazione il focus va al titolo. Restano aperti: il lettore di schermo non è stato provato, e l'integrazione continua non è scritta (serve conferma). Il passo C15 ha scelto GitHub Pages. La build per Pages è `npm run build:pages` (base `/design-system-ai/`); `npm run build` resta alla radice per lo sviluppo. Gli indirizzi diretti funzionano grazie a `public/404.html` e allo script in `index.html`, e il router usa la base come `basename`. Il workflow `.github/workflows/pages.yml` (confermato) esegue i controlli e pubblica `dist` su Pages, ma solo dal ramo `main`, quindi non è ancora in funzione: si attiva con il merge. Restano aperti: l'attivazione di Pages sul repository (da fare nelle impostazioni del repository), e il titolo della scheda del browser, che resta "Applicazione" su tutte le pagine. Il passo C16 ha scritto il registro che mancava, `pacchetto/CHANGELOG.md` (voci 1.0.0 e 1.1.0): la prova di un aggiornamento minore e di una modifica che rompe una schermata richiede una versione più nuova, che non esiste ancora. Il passo C17 non è chiuso: l'accessibilità delle schermate è controllata con `axe-core` (dipendenza di sviluppo) a mano nel browser, nei due temi, senza violazioni; resta da fare la prova con l'assistente su una richiesta nuova. Il `README.md` non ha ancora la spunta. Quando un passo arriva, questo file si aggiorna con il suo percorso.
