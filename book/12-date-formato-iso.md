# Capitolo 12: date, formato ISO e formato di visualizzazione

Una data vive in due forme. Nei dati è un valore preciso, sempre scritto allo stesso modo: `2026-12-13`. Sullo schermo è un testo per una persona: "13 dicembre 2026", "13/12/26", "domenica prossima". Gli errori nascono quando le due forme si confondono: si salva il testo, si ordina sul formato visualizzato, si converte con una funzione che sposta il giorno. Questo capitolo fissa la forma dei dati, la forma di visualizzazione e le conversioni tra le due, in entrambe le direzioni.

Il capitolo 11 ha già fissato la regola generale: i dati si salvano in forma neutra, il formato serve solo a mostrarli e a leggerli. Qui la regola si applica alle date, che sono il caso in cui sbagliare costa di più. Una data che si sposta di un giorno non fa rumore: compare nella tabella, nella mail, nel PDF, e nessuno se ne accorge finché non arriva una lamentela.

Versione del design system: `design-system/capitolo-12/`. Parte dalla versione del capitolo 11, perché le date usano i formattatori e le preferenze che il capitolo 11 introduce.

## Due forme della stessa data

Una data ha due vite. Quella nei dati serve al programma: si confronta, si ordina, si salva in un database, si manda a un'API. Quella sullo schermo serve a una persona: deve essere leggibile nella sua lingua e nel suo modo di scrivere le date.

La prima forma si sceglie una volta. La seconda cambia con l'utente. Un ordine creato il 13 dicembre 2026 è lo stesso giorno per un utente italiano, che lo legge "13/12/2026", e per un utente americano, che lo legge "12/13/2026". Nel database è una sola data.

![Due colonne a confronto: nei dati la data è 2026-12-13, una sola forma; sullo schermo la stessa data diventa 13 dicembre 2026 o 13/12/26 secondo la regione](images/53-due-forme-della-data.svg)

La regola del repository sta in una frase: nei dati e negli scambi una sola forma, sullo schermo quella dell'utente. Il passaggio va sempre dal dato al testo, mai il contrario.

Che cosa succede quando si salva il testo visualizzato? Tre problemi, uno dopo l'altro. Il primo è l'ordinamento: ordinate come testo, le date `01/12/2026`, `02/01/2026` e `13/12/2025` finiscono nell'ordine sbagliato, e il gennaio 2026 compare prima del dicembre 2025. Il secondo è la lettura: con un'altra regione la stessa stringa diventa un'altra data. Il terzo è la conversione: ogni riscrittura della stringa in un altro formato rischia di scambiare giorno e mese. `"13/12/2026"` non dice da sola se è il 13 dicembre o il 12 gennaio.

## Il formato ISO 8601

ISO 8601 è lo standard internazionale per scrivere date e ore. Il formato del giorno è il più semplice: `AAAA-MM-GG`, con l'anno a quattro cifre e il mese e il giorno a due.

```
2026-12-13
```

Ha una proprietà che vale più di ogni altra: l'ordine alfabetico coincide con quello cronologico. `2026-02-01` viene prima di `2026-12-01` anche se lo si ordina come testo, senza leggerlo e senza sapere la lingua di chi guarda. Ogni database, ogni foglio di calcolo e ogni linguaggio lo ordina così.

Il formato non dipende dal fuso orario né dalla lingua. `2026-12-13` è lo stesso giorno a Roma, a New York e a Tokyo.

### L'ora, la data con ora e lo scostamento

Quando serve anche l'ora, ISO aggiunge una `T` e l'ora in formato `hh:mm:ss`:

```
2026-12-13T09:30:00
```

Questa forma non ha fuso: è un'ora locale, "le 9:30 di un giorno, dove sta chi l'ha scritta". Per un istante, cioè un punto preciso nel tempo, si aggiunge il fuso, in due modi: la `Z`, che indica UTC, oppure lo scostamento da UTC.

```
2026-12-13T09:30:00Z        # UTC: le 9:30 di Greenwich
2026-12-13T10:30:00+01:00   # lo stesso istante, visto da Roma in inverno
```

Il capitolo 13 è dedicato ai fusi e alle ore legali. Qui basta sapere che le due scritture dicono lo stesso istante, e che una data senza fuso non indica un istante.

### Durate e intervalli

ISO definisce anche le durate (`P3D` per tre giorni, `PT2H` per due ore) e gli intervalli (`2026-12-01/2026-12-31`). Il repository non li usa nelle interfacce: nei form servono due date, e la durata si calcola. Sono utili negli scambi tra sistemi, quando un'API deve descrivere un periodo.

### ISO 8601 e RFC 3339

RFC 3339 è un sottoinsieme di ISO 8601 pensato per Internet. Per gli istanti richiede il fuso, la `Z` o lo scostamento, e accetta come separatore la `T` o lo spazio. Quando un'API parla di istanti, la forma da usare è quella di RFC 3339, perché tutti i linguaggi la leggono senza sorprese. Per il giorno di calendario la forma resta `AAAA-MM-GG`.

### Che cosa non è ISO

Alcune forme sembrano date ma, nel senso del repository, non lo sono:

- `13/12/2026`: è il formato italiano. Dipende dalla regione, quindi nei dati non va.
- `12-13-2026`: mese prima del giorno, come negli Stati Uniti. Non è ISO.
- `2026-12-13 10:00`: manca la `T`, e se è un istante manca il fuso. Browser diversi la leggono in modi diversi.
- `2026-1-3`: mancano gli zeri. Il confronto come testo sbaglia.

La funzione che riconosce una data, `parseDataIso`, rifiuta tutte queste forme e accetta solo `AAAA-MM-GG`.

## Tre tipi di dato diversi

"Data" non indica sempre la stessa cosa. Nel repository ci sono tre tipi, e il tipo va scelto per ogni campo, perché ognuno si comporta in modo diverso.

- **Il giorno di calendario.** Una scadenza di pagamento, un compleanno. Non ha ora né fuso: il 31 dicembre è il 31 dicembre ovunque. Si scrive `2026-12-31`.
- **L'istante.** Il momento in cui è stato creato un ordine. È un punto nel tempo, e il giorno in cui cade dipende dal fuso di chi guarda. Si scrive `2026-12-13T09:30:00Z`.
- **La data e ora locali.** L'apertura di un negozio alle 9:00. Non ha fuso, perché le 9:00 sono quelle del luogo, anche per chi lo guarda da Tokyo. Si scrive `2026-12-13T09:00:00`, senza `Z`.

La differenza non è teorica. Una scadenza, che è un giorno di calendario, salvata come istante a mezzanotte UTC appare il giorno prima a chi sta a ovest di Greenwich. Un istante salvato come giorno perde l'ora: due ordini creati la stessa sera, uno dopo mezzanotte, finiscono nello stesso giorno. Un'apertura alle 9:00 salvata come istante cambia ora quando cambia il fuso.

Il tipo va scritto nel codice. Il repository usa due tipi distinti in TypeScript:

```ts
export type DataIso = string & { readonly __tipo: 'DataIso' };        // il giorno di calendario
export type IstanteIso = string & { readonly __tipo: 'IstanteIso' };  // l'istante, con fuso
```

Una stringa qualunque non è un `DataIso`: per ottenerlo si passa da `parseDataIso` o da `comeDataIso`, che controllano che la data esista davvero. Così una funzione che vuole un giorno non riceve per errore un istante, e il compilatore lo segnala.

Il problema più frequente è questo: un campo "scadenza" che nel browser di un collega mostra il giorno prima, perché il valore è stato trattato come istante. La regola è semplice: ogni campo dichiara il suo tipo, e il tipo non cambia lungo il percorso.

## Le trappole di `Date`

Il tipo `Date` di JavaScript è il punto in cui nasce la maggior parte dei bug sulle date. Non è sbagliato: è un istante, e lo tratta come tale. Il problema è che lo si usa anche per i giorni di calendario.

- **`new Date('2026-12-13')` è mezzanotte UTC.** Su un computer a ovest di Greenwich il giorno locale è il 12 dicembre. In Italia il giorno sembra giusto, e il bug compare solo quando un utente in America apre la pagina. Il risultato dipende dal fuso del computer che esegue il codice.
- **I mesi sono contati da zero.** `new Date(2026, 11, 13)` è il 13 dicembre: dicembre è il mese 11.
- **I formati non ISO sono interpretati in modo diverso.** `new Date('13/12/2026')` è non valido in alcuni browser e dà una data sbagliata in altri.
- **`toISOString()` cambia il giorno.** Il metodo converte in UTC. `new Date(2026, 11, 13, 0, 30).toISOString()` dà `2026-12-12T23:30:00.000Z`: a Roma è il 13, in UTC è il 12. Per il giorno locale questo metodo non va usato.

Il repository ha già un caso di questa trappola, e lo gestisce bene. La schermata Ordini del capitolo 15 spezza a mano la stringa ISO per costruire la data locale:

```ts
const [anno, mese, giorno] = iso.split('-').map(Number);
return formatoData.format(new Date(anno, mese - 1, giorno));
```

Il codice è corretto, perché il costruttore con i numeri è locale. Ma è una riga che ogni schermata dovrebbe ripetere, e che chi non conosce la trappola può sbagliare. Il capitolo sposta l'operazione in una funzione sola, `dateDaDataIso`.

## Lo strumento

JavaScript ha una proposta di standard, `Temporal`, con tipi distinti per ogni caso: `PlainDate` per il giorno di calendario, `Instant` per l'istante, `PlainDateTime` per la data e ora locali. È la soluzione più pulita. Al momento della stesura non l'abbiamo verificato su tutti i browser e su tutte le versioni di Node che il repository deve coprire, e lo stato cambia in fretta: la verifica va rifatta quando si aggiorna il progetto.

Le alternative sono due. Una libreria di date (per esempio `date-fns` o `Luxon`) risolve i casi difficili, ma è una dipendenza nuova, e la regola 7 di `CLAUDE.md` richiede la conferma dell'utente. La seconda è scrivere poche funzioni proprie, sul solo caso che il repository usa, senza calcoli sui fusi.

Il repository sceglie la seconda strada, in `design-system/capitolo-12/src/date/iso.ts`. Il file lavora sul testo e sui numeri, in UTC dove serve, e usa `Date` solo dove il valore entra in `Intl` o nel componente. Le funzioni principali:

| Funzione | Che cosa fa |
| --- | --- |
| `parseDataIso(testo)` | Restituisce la data se esiste, altrimenti `null` |
| `comeDataIso(testo)` | Come sopra, ma lancia un errore: per i dati già dichiarati come date |
| `dataIsoDaDate(d)` | Dal `Date` al testo ISO, usando il giorno locale |
| `dateDaDataIso(dato)` | Dal testo ISO al `Date` a mezzanotte locale |
| `aggiungiGiorni`, `aggiungiMesi` | Aritmetica sul calendario, senza ore e senza fuso |
| `differenzaGiorni` | Giorni tra due date, con il segno |
| `inizioSettimana`, `inizioMese`, `fineMese` | Estremi di un periodo |
| `giorniLavorativi(da, a, festivita)` | Giorni dal lunedì al venerdì, con le festività passate come lista |
| `nelIntervallo(d, inizio, fine)` | Vero se una data sta in un intervallo, estremi inclusi o esclusi |
| `parseIstanteIso(testo)` | Accetta un istante solo con fuso |

Due scelte meritano una spiegazione. Le festività non sono nel codice: cambiano per paese, per regione e per azienda, e un elenco fisso diventerebbe sbagliato in pochi mesi. Chi usa la funzione le passa come lista. E `aggiungiMesi` tronca al giorno che esiste: il 31 gennaio più un mese dà il 28 febbraio, non il 3 marzo. L'aritmetica dei mesi non può inventare un giorno.

La decisione ha un costo. Le funzioni coprono il caso del repository e nient'altro: niente fusi, niente ore legali, niente calendari diversi da quello gregoriano. Quando il progetto ne ha bisogno, la strada è la libreria o `Temporal`, e la scelta va fatta con l'utente.

## Dal dato alla visualizzazione

Il dato entra nel sistema come ISO e ne esce come ISO. Quando serve mostrarlo, passa da una funzione sola che sceglie il formato dell'utente. Il capitolo 11 ha introdotto i formattatori (`useFormati`), che dipendono dalla regione e dalle preferenze, non dalla lingua dei testi.

Il percorso va in una sola direzione:

![Schema a due percorsi: dal testo digitato al dato, con leggiData e dataIsoDaDate; dal dato alla visualizzazione, con dateDaDataIso, il formattatore della regione e l'elemento time](images/54-conversioni-iso-testo.svg)

Dal dato al testo: la data ISO diventa un `Date` a mezzanotte locale con `dateDaDataIso`, poi il formattatore della regione la scrive. Il formattatore `data` del capitolo 11 ha tre stili: `corto` (13/12/26), `medio` (13 dic 2026) ed `esteso` (13 dicembre 2026). La scelta dello stile è della schermata, non del dato.

### L'elemento `time`

HTML ha un elemento per le date, `<time>`, con un attributo `datetime` che contiene la forma per la macchina:

```html
<time datetime="2026-12-13">13 dicembre 2026</time>
```

Il testo è per la persona; l'attributo è per il programma. Un lettore di schermo, un motore di ricerca o un browser che aggiunge la data al calendario leggono l'attributo. È ISO sempre, qualunque sia la lingua della pagina.

Il componente `Data` scrive questo elemento. Il tipo di dato è una proprietà, non una deduzione:

```tsx
import { Data, comeDataIso } from '../src';

<Data tipo="giorno" valore={comeDataIso('2026-12-13')} stile="medio" />
<Data tipo="istante" valore="2026-12-13T09:30:00Z" stile="corto" />
```

Per il giorno, `valore` è un `DataIso`. Per l'istante è un testo con fuso, e il componente lo mostra nel fuso e nella lingua di chi guarda. Il componente non accetta un `Date`: la conversione passa da `dataIsoDaDate` in un punto solo, all'ingresso.

Il componente non ha testi fissi. Il testo viene dai formattatori, e la sola scelta della pagina è lo stile. Per questo non ha chiavi nei dizionari.

## Dalla digitazione al dato

L'utente digita una data, e il sistema deve leggerla con le regole della sua regione. Il risultato deve diventare un `DataIso` valido.

Il capitolo 11 ha già la funzione di lettura, `leggiData`. Legge `gg/mm/aaaa` in Italia e `mm/gg/aaaa` negli Stati Uniti, con punto, barra o trattino. L'ordine dei campi viene da `Intl`, non è scritto a mano. Restituisce `null` se la data non esiste.

```ts
const d = leggiData('31/02/2026', 'it-IT'); // null: il 31 febbraio non esiste
```

Il caso più insidioso è il 31 febbraio. Un parser ingenuo, che passa i numeri a `new Date(2026, 1, 31)`, ottiene il 3 marzo senza avvisare. Per un calcolo è un comportamento accettabile; per una data digitata è sbagliato, perché l'utente ha sbagliato e il sistema deve dirlo. Per questo `leggiData` controlla che il `Date` risultante abbia lo stesso giorno, mese e anno letti, e altrimenti restituisce `null`.

Le date che non esistono sono due casi: il 31 nei mesi corti (aprile, giugno, settembre, novembre) e il 29 febbraio negli anni non bisestili. Il 2028 è bisestile, il 2026 no. `parseDataIso('2026-02-29')` restituisce `null`, `parseDataIso('2028-02-29')` restituisce la data.

### L'anno a due cifre

`13/12/26` è una data con l'anno a due cifre. Nei dati non si accetta: `26` può essere il 1926 o il 2026, e il programma non può scegliere. Il campo di input chiede quattro cifre, e se l'utente ne scrive due, il sistema lo segnala.

### Il messaggio di errore

Un messaggio di errore è un testo, e passa da una chiave come ogni testo (capitolo 10). La chiave `campo.dataErrore` dice che cosa scrivere, con un esempio nel formato dell'utente:

```
it: Scrivi una data che esiste, per esempio {esempio}.
en: Enter a date that exists, for example {esempio}.
```

L'esempio viene dal formattatore della regione: l'utente americano legge `12/13/2026`, l'italiano `13/12/2026`. La forma non è scritta in una stringa fissa.

## Il campo data

HTML ha un campo nativo, `<input type="date">`. Il suo valore è sempre ISO, `AAAA-MM-GG`, qualunque formato l'utente veda. È l'aspetto più utile del campo: il browser fa la conversione, e il programma riceve il valore già nel formato giusto.

Il campo nativo ha dei limiti reali:

- L'aspetto segue il browser e il sistema operativo. Il design system non lo controlla.
- Il formato visualizzato non lo sceglie il repository. Un utente con una regione diversa dall'impostazione del browser vede un formato che non si aspetta.
- Non dice da sé che la fine di un intervallo viene dopo l'inizio.
- Il supporto di calendari, periodi e tastiere varia tra browser.

Il campo nativo va usato quando basta: una data di nascita, una scadenza. Un componente proprio si costruisce solo se il nativo non regge, per esempio per un calendario di prenotazione con giorni disabilitati. Il repository non ha ancora questo componente: chi lo vuole lo propone prima di costruirlo.

### Accessibilità di un calendario

Un calendario visivo è difficile con il mouse e molto più difficile con la tastiera. Un calendario accessibile deve permettere di muoversi tra i giorni con le frecce, tra i mesi con `PagSu` e `PagGiù`, di selezionare con `Invio` o `Spazio`, e di chiudere con `Esc`. Il giorno attivo ha il focus visibile. Ogni giorno ha un'etichetta completa per lo screen reader, non solo il numero, e il cambio di mese viene annunciato.

È un componente piccolo ma non banale, e il capitolo non lo costruisce: prima serve la decisione di come si comporta.

### Intervallo di date

Un intervallo si costruisce con due campi, uno per l'inizio e uno per la fine, oppure con un componente solo. Due campi funzionano con il campo nativo. Il controllo tra inizio e fine va fatto a mano: la fine non può venire prima dell'inizio, e il messaggio è legato al campo, non è un errore generico.

## Al confine con il server

Il confine è il punto in cui i dati entrano o escono dall'applicazione, ed è dove le date si rompono più spesso, perché due sistemi scrivono la stessa data in modi diversi.

La regola è convertire una volta sola, all'ingresso e all'uscita. All'ingresso la data arriva dall'API o dal form e viene riconosciuta con `parseDataIso` o `comeDataIso`. All'uscita parte in ISO. Nel mezzo le date restano nel loro tipo, senza conversioni intermedie: ogni conversione in più è un'occasione per sbagliare di un giorno.

Il tipo distingue le stringhe in arrivo. Un'API che restituisce `"2026-12-13"` per una scadenza e `"2026-12-13T09:30:00Z"` per un ordine produce due tipi diversi nel codice, `DataIso` e `IstanteIso`, e il compilatore impedisce di scambiarli.

Validare ciò che arriva è il passo che manca più spesso. Un'API che restituisce `"2026-02-30"` non va accettata senza controllo: `parseDataIso` lo rifiuta, e la schermata mostra un errore invece di una data sbagliata.

## Calcoli con le date

I calcoli sembrano semplici e sbagliano facilmente. Il repository li fa con le funzioni del capitolo, sul giorno di calendario e in UTC.

Aggiungere giorni è semplice: `aggiungiGiorni('2026-12-31', 1)` dà `2027-01-01`, senza spostarsi di un'ora quando passa l'ora legale. Aggiungere mesi è più delicato: `aggiungiMesi('2026-01-31', 1)` dà `2026-02-28`. Se il mese di arrivo è più corto, si usa l'ultimo giorno che esiste.

Confrontare due date si fa con `confrontaDataIso`, che restituisce negativo, zero o positivo, adatto a `sort`. La durata si calcola con `differenzaGiorni`, con il segno. Il conto è di giorni di calendario: l'ora legale non altera il risultato.

I giorni lavorativi si contano con `giorniLavorativi`, che esclude sabato e domenica e accetta una lista di festività passata da chi chiama la funzione. Una scadenza "entro cinque giorni lavorativi" calcolata senza le festività del paese dell'utente è sbagliata in un mese con una festività.

L'inizio e la fine di un periodo si calcolano con `inizioSettimana`, `inizioMese` e `fineMese`. Il primo giorno della settimana è una preferenza dell'utente (capitolo 11): in Italia è il lunedì, negli Stati Uniti spesso la domenica. La funzione lo riceve come parametro.

## Date nelle tabelle e nei filtri

Una tabella di ordini mostra le date, le ordina e le filtra. Ognuno di questi passi ha la sua regola.

Per ordinare si usa il valore ISO, non il testo visualizzato. Se si ordinasse il testo `01/02/2026` e `01/12/2026`, dicembre finirebbe davanti a febbraio. La colonna mostra il formato dell'utente, ma l'ordinamento lavora sul dato.

Per filtrare per intervallo bisogna decidere se gli estremi sono inclusi. Un filtro "dal 1 al 31 dicembre" di solito include il 31: l'utente cerca gli ordini di quel giorno. `nelIntervallo` ha il valore predefinito inclusivo, e il caso esclusivo va scritto esplicitamente, come in "prima del 15".

La schermata Ordini del capitolo 15 ha una colonna data. Il capitolo non la cambia: indica la funzione da usare, `dateDaDataIso`, e il confronto ISO per l'ordinamento. Il codice che spezza la stringa a mano resta corretto, ma le schermate nuove dovrebbero usare la funzione.

## Nel catalogo e nei test

Il catalogo di Storybook mostra il componente `Data` con date fisse. Nessuna storia usa "oggi": una storia così cambia ogni giorno, e un test visivo fallisce senza che il codice sia cambiato. Il componente ha quattro storie: il giorno, il giorno esteso, l'istante con fuso e il 31 dicembre, il caso in cui uno spostamento di un giorno si vede subito.

I test sulle conversioni vanno scritti in entrambe le direzioni. Dal testo al dato: `parseDataIso` riconosce le forme giuste e rifiuta le sbagliate, `leggiData` legge `13/12/2026` in italiano e `12/13/2026` in inglese. Dal dato al testo: `dataIsoDaDate` e `dateDaDataIso` restano sullo stesso giorno, e il formattatore scrive il formato della regione. Un test di sola andata non basta: una conversione che funziona in un verso e sbaglia nell'altro passa inosservata.

Il file `src/date/iso.test.mjs` contiene i test. `npm run check:date` esegue due controlli: `controlla-date.mjs`, che cerca nel codice i due errori tipici (`new Date` con una stringa ISO scritta a mano e `toISOString()` usato per ricavare il giorno), e i test di `iso.test.mjs`.

## Regole per l'AI

Un assistente AI che scrive codice con date ha due abitudini pericolose: usa `new Date(stringa)` perché è la prima cosa che trova, e scrive il formato italiano nei dati perché è quello degli esempi. Le regole vanno in `CLAUDE.md`, dove l'assistente le legge prima di ogni modifica.

Le regole da aggiungere sono queste:

- Nei dati e negli scambi le date sono solo ISO: `AAAA-MM-GG` per i giorni, RFC 3339 per gli istanti.
- Non scrivere `new Date(stringa)` su una data senza ora. Per un giorno si usa `dateDaDataIso`; per leggere un testo si usa `parseDataIso`.
- Ogni campo che contiene una data dichiara il suo tipo: `DataIso` per il giorno, `IstanteIso` per l'istante. Il tipo non cambia lungo il percorso.
- La visualizzazione passa dai formattatori del capitolo 11 e dal componente `Data`. Non si scrive la data a mano con concatenazioni di giorno, mese e anno.
- Non usare `toISOString()` per ricavare il giorno di calendario.

Nel repository la versione attiva resta quella del capitolo 15. Le regole entrano in `CLAUDE.md` come sezione a parte, che rimanda a `design-system/capitolo-12/src/date/iso.ts`: diventano regole piene quando il libro attiverà la versione con le date.

Il prompt di esempio per il form con una data di scadenza sta in `ai/prompt-di-esempio.md`: chiede un campo che produce un `DataIso`, rifiuta le date che non esistono con la chiave `campo.dataErrore`, e non tocca altri file.

## Sezioni di chiusura

### Il repository dopo questo capitolo

La versione del capitolo 12 è in `design-system/capitolo-12/`. Parte dal capitolo 11 e aggiunge:

- `src/date/iso.ts`: le funzioni sulle date ISO, senza dipendenze nuove.
- `src/date/iso.test.mjs` e `src/date/controlla-date.mjs`: i test delle conversioni e il controllo dei due errori tipici.
- `src/ui/Data.tsx` e `src/ui/Data.stories.tsx`: il componente che mostra una data, con il tipo di dato come proprietà, e le sue storie a date fisse.
- La chiave `campo.dataErrore` nei tre dizionari, con l'esempio nel formato della regione.
- Il comando `npm run check:date`, aggiunto a `npm run check`.

Nessun componente del capitolo 15 cambia. La schermata Ordini resta com'è.

### Prova

Apri `design-system/capitolo-12/` e lancia `npm run check:date`. Il comando deve segnalare nessun uso diretto che sposta il giorno, e tutti i test devono passare.

Poi lancia `npm run check` dalla stessa cartella: token, traduzioni, formati, date, CSS, tipi, build dell'applicazione e build di Storybook devono passare.

Infine apri Storybook (`npm run storybook`) e cerca la storia `Componenti/Data`. Confronta `Giorno` con `FineAnno`: il 13 e il 31 dicembre. Cambia la lingua dal selettore: il testo cambia, la data resta la stessa.

### Errori tipici

**Usare `new Date('2026-12-13')` per un giorno.** È mezzanotte UTC, e a ovest di Greenwich è il giorno prima. Il bug compare solo per alcuni utenti. La soluzione è `dateDaDataIso`.

**Salvare il testo visualizzato.** Una data salvata come `13/12/2026` non si ordina e non si legge in modo sicuro. Il dato va salvato in ISO; il testo si ricava dal dato.

**Ordinare sul testo.** `01/12/2026` viene prima di `01/02/2026` se si confrontano le stringhe. L'ordinamento va fatto sul valore ISO.

**Usare `toISOString()` per ricavare il giorno.** Una data locale alle 0:30 di Roma diventa il giorno prima. Per il giorno locale si usa `dataIsoDaDate`.

**Trattare un giorno come istante.** Una scadenza salvata con ora e fuso cambia giorno con il fuso di chi legge. Il tipo va scelto per ogni campo.

**Accettare il 31 febbraio.** `new Date(2026, 1, 31)` diventa il 3 marzo senza avvisare. Per una data digitata, `leggiData` lo rifiuta.

**Usare la data di oggi nelle storie.** La storia cambia ogni giorno. Le storie usano date fisse.

**Mettere le festività nel codice.** Cambiano per paese e per azienda. Vanno passate come lista.

### Domande frequenti

**Perché non usiamo `Temporal`?** Perché non l'abbiamo verificato su tutti i browser e le versioni di Node che il repository deve coprire. Quando il supporto sarà verificato, la scelta si rifà con l'utente.

**Perché non una libreria di date?** Perché il repository ha bisogno di poche funzioni, e una dipendenza nuova va confermata (regola 7 di `CLAUDE.md`). Se i casi crescono, con fusi e calendari diversi, la libreria diventa la scelta giusta: la decisione è dell'utente.

**Il campo nativo `type="date"` basta?** Per una data di nascita o una scadenza, sì. Non basta per un calendario con giorni disabilitati: lì serve un componente proprio, da proporre prima di costruirlo.

**Perché `aggiungiMesi` tronca il giorno?** Perché il 31 febbraio non esiste. La data più vicina che il calendario ha è il 28 febbraio.

**Il componente `Data` mostra l'ora locale o UTC?** Per l'istante mostra l'ora locale di chi guarda. Il capitolo 13 spiega come si sceglie il fuso dell'utente rispetto a quello dell'evento.

**Devo ordinare sul testo visualizzato per coerenza?** No. Il testo cambia con la regione, e l'ordine cambierebbe con l'utente. L'ordinamento sul dato ISO dà lo stesso risultato per tutti.

### Verifica

- Un campo data salva un `DataIso`, non un testo nel formato dell'utente?
- Il codice evita `new Date(stringa)` su una data senza ora?
- Un cambio di fuso o un'ora legale sposta il giorno mostrato?
- Il 31 febbraio e il 29 febbraio di un anno non bisestile vengono rifiutati?
- L'ordinamento di una tabella usa il valore ISO?
- Le storie usano date fisse?
- `npm run check:date` passa?

### Esercizio

Aggiungi al form di un ordine il campo "data di consegna prevista", che deve essere almeno tre giorni lavorativi dopo la data dell'ordine. Il campo salva un `DataIso`. Il valore `31/02/2026` produce il messaggio della chiave `campo.dataErrore`. Il calcolo con `giorniLavorativi` esclude sabato, domenica e la lista di festività che passi come parametro. Scrivi un test per una consegna che cade in una settimana con una festività.

### Riepilogo

Le date hanno due forme: il dato, sempre ISO, e il testo per la persona, che dipende dalla regione. Il tipo di dato si sceglie per ogni campo: giorno di calendario, istante con fuso, data e ora locali. `Date` serve a mostrare, non a calcolare sui giorni: `new Date(stringa)` e `toISOString()` spostano il giorno, e il repository li controlla. Le conversioni passano da poche funzioni, in entrambe le direzioni, e ogni direzione ha un test. Il componente `Data` scrive l'elemento `time` con l'attributo ISO. Il capitolo 13 riprende il problema dei fusi, dove il tipo dell'istante diventa decisivo.
