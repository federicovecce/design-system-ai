<!--
Livello: intermedio
Dipendenze: capitoli 10 e 11
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 12: date, formato ISO e formato di visualizzazione

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai scegliere il tipo di dato giusto per ogni data, salvarla in formato ISO, mostrarla e leggerla senza spostare il giorno.

Una data vive in due forme. Nei dati è un valore preciso, sempre scritto allo stesso modo: `2026-12-13`. Sullo schermo è un testo per una persona: "13 dicembre 2026", "13/12/26", "domenica prossima". Gli errori nascono quando le due forme si confondono: si salva il testo, si ordina sul formato visualizzato, si converte con una funzione che sposta il giorno. Questo capitolo fissa la forma dei dati, la forma di visualizzazione e le conversioni tra le due, in entrambe le direzioni.

Il capitolo 11 ha già fissato la regola generale: i dati si salvano in forma neutra, il formato serve solo a mostrarli e a leggerli. Qui la regola si applica alle date, che sono il caso in cui sbagliare costa di più. Una data che si sposta di un giorno non fa rumore: compare nella tabella, nella mail, nel PDF, e nessuno se ne accorge finché non arriva una lamentela.

Versione del design system: `design-system/capitolo-12/`. Parte dalla versione del capitolo 11, perché le date usano i formattatori e le preferenze che il capitolo 11 introduce.

## Due forme della stessa data

La forma nei dati serve al programma: si confronta, si ordina, si salva in un database, si manda a un'API. Quella sullo schermo serve a una persona: deve essere leggibile nella sua lingua e nel suo modo di scrivere le date.

La prima forma si sceglie una volta. La seconda cambia con l'utente. Un ordine creato il 13 dicembre 2026 è lo stesso giorno per un utente italiano, che lo legge "13/12/2026", e per un utente americano, che lo legge "12/13/2026". Nel database è una sola data.

![Due colonne a confronto: nei dati la data è 2026-12-13, una sola forma; sullo schermo la stessa data diventa 13 dicembre 2026 o 13/12/26 secondo la regione](images/12-01-due-forme-della-data.svg)

*Figura 12.1: nei dati la data ha una sola forma, ISO; sullo schermo prende il formato dell'utente, e si rifà sempre dal dato.*

La regola del repository sta in una frase: nei dati e negli scambi una sola forma, sullo schermo quella dell'utente. Il testo si ricava sempre dal dato. Il percorso inverso, dal testo al dato, esiste solo in un punto: quando l'utente digita una data, e lì passa da una funzione di lettura che può rifiutare il testo.

Che cosa succede quando si salva il testo visualizzato? Tre problemi, uno dopo l'altro. Il primo è l'ordinamento: ordinate come testo, le date `01/12/2026`, `02/01/2026` e `13/12/2025` finiscono nell'ordine sbagliato, e il gennaio 2026 compare prima del dicembre 2025. Il secondo è la lettura: con un'altra regione la stessa stringa diventa un'altra data. Il terzo è la conversione: ogni riscrittura della stringa in un altro formato rischia di scambiare giorno e mese. `"03/12/2026"` non dice da sola se è il 3 dicembre o il 12 marzo.

## Il formato ISO 8601

ISO 8601 è lo standard internazionale per scrivere date e ore. Il formato del giorno è il più semplice: `AAAA-MM-GG`, con l'anno a quattro cifre e il mese e il giorno a due.

```text
2026-12-13
```

Ha una proprietà che vale più di ogni altra: l'ordine alfabetico coincide con quello cronologico. `2026-02-01` viene prima di `2026-12-01` anche se lo si ordina come testo, senza leggerlo e senza sapere la lingua di chi guarda. Ogni database, ogni foglio di calcolo e ogni linguaggio lo ordina così.

La proprietà vale solo se la forma è sempre la stessa: quattro cifre per l'anno, due per il mese e il giorno. `2026-1-3` la rompe, e così un anno a cinque cifre o con il segno, che ISO ammette per le date storiche. Il repository accetta solo anni da `0000` a `9999`.

Il formato non dipende dal fuso orario né dalla lingua. `2026-12-13` è lo stesso giorno a Roma, a New York e a Tokyo.

### L'ora, la data con ora e lo scostamento

Quando serve anche l'ora, ISO aggiunge una `T` e l'ora in formato `hh:mm:ss`:

```text
2026-12-13T09:30:00
```

Questa forma non ha fuso: è un'ora locale, "le 9:30 di un giorno, dove sta chi l'ha scritta". Per un istante, cioè un punto preciso nel tempo, si aggiunge il fuso, in due modi: la `Z`, che indica UTC, oppure lo scostamento da UTC.

```text
2026-12-13T09:30:00Z        # UTC: le 9:30 di Greenwich
2026-12-13T10:30:00+01:00   # lo stesso istante, visto da Roma in inverno
```

Il capitolo 13 è dedicato ai fusi e alle ore legali. Qui basta sapere che le due scritture dicono lo stesso istante, e che una data e ora senza fuso non indica un istante.

### ISO 8601 e RFC 3339

RFC 3339 è un profilo di ISO 8601 pensato per Internet: prende poche forme dello standard e le rende obbligatorie. Per gli istanti richiede il fuso, la `Z` o lo scostamento. Ammette la `t` e la `z` minuscole e, come scelta dell'applicazione, lo spazio al posto della `T`. Ha anche una convenzione che ISO non ha: lo scostamento `-00:00` dice "l'ora è in UTC, ma non sappiamo il fuso del luogo".

Quando un'API parla di istanti, la forma da usare è quella di RFC 3339 con la `T` maiuscola, perché tutti i linguaggi la leggono senza sorprese. Il repository accetta la `T` e non lo spazio. Per il giorno di calendario la forma resta `AAAA-MM-GG`.

Il repository si discosta da RFC 3339 in tre punti, dichiarati nel commento di `parseIstanteIso`. Accetta i minuti senza secondi (`T09:00Z`), che RFC 3339 non ammette. Rifiuta il secondo intercalare `:60`, che `Date` non sa rappresentare. Accetta `-00:00`, ma lo tratta come UTC, e perde il significato di "fuso del luogo sconosciuto".

### Durate, intervalli e settimane

ISO definisce anche le durate (`P3D` per tre giorni, `PT2H` per due ore), gli intervalli (`2026-12-01/2026-12-31`) e le settimane (`2026-W51`, la cinquantunesima settimana del 2026). Il repository non usa durate e intervalli nelle interfacce: nei form servono due date, e la durata si calcola. Sono utili negli scambi tra sistemi, quando un'API deve descrivere un periodo. Le settimane hanno una trappola propria, che il capitolo tratta nella sezione sui calcoli.

### Che cosa non è ISO

Alcune forme sembrano date ma, nel senso del repository, non lo sono:

- `13/12/2026`: è il formato italiano. Dipende dalla regione, quindi nei dati non va.
- `12-13-2026`: mese prima del giorno, come negli Stati Uniti. Non è ISO.
- `2026-12-13 10:00`: manca la `T`, e se è un istante manca il fuso. Browser e versioni diverse di JavaScript l'hanno letta in modi diversi: come ora locale, come UTC o come data non valida.
- `2026-1-3`: mancano gli zeri. Il confronto come testo sbaglia.

La funzione che riconosce una data, `parseDataIso`, rifiuta tutte queste forme e accetta solo `AAAA-MM-GG`.

## Tre tipi di dato diversi

"Data" non indica sempre la stessa cosa. Nel repository ci sono tre tipi, e il tipo va scelto per ogni campo, perché ognuno si comporta in modo diverso.

- **Il giorno di calendario.** Una scadenza di pagamento, un compleanno. Non ha ora né fuso: il 31 dicembre è il 31 dicembre ovunque. Si scrive `2026-12-31`.
- **L'istante.** Il momento in cui è stato creato un ordine. È un punto nel tempo, e il giorno in cui cade dipende dal fuso di chi guarda. Si scrive `2026-12-13T09:30:00Z`.
- **La data e ora locali.** L'apertura di un negozio alle 9:00. Non ha fuso, perché le 9:00 sono quelle del luogo, anche per chi lo guarda da Tokyo. Si scrive `2026-12-13T09:00`, senza `Z`.

La differenza non è teorica. Una scadenza, che è un giorno di calendario, salvata come istante a mezzanotte UTC appare il giorno prima a chi sta a ovest di Greenwich. Un istante salvato come giorno perde l'ora, e il giorno salvato dipende dal fuso di chi lo calcola: due ordini creati alle 23:30 e alle 00:30 di Roma finiscono in due giorni diversi se il giorno lo calcola un computer a Roma, e nello stesso giorno se lo calcola un server a Londra, dove sono le 22:30 e le 23:30. Un'apertura alle 9:00 salvata come istante cambia ora quando cambia l'ora legale.

Il tipo va scritto nel codice. Il repository usa tre tipi distinti in TypeScript:

```ts
export type DataIso = string & { readonly __tipo: 'DataIso' };             // il giorno di calendario
export type IstanteIso = string & { readonly __tipo: 'IstanteIso' };       // l'istante, con fuso
export type DataOraLocale = string & { readonly __tipo: 'DataOraLocale' }; // data e ora, senza fuso
```

A runtime sono stringhe. Il marchio `__tipo` esiste solo per il compilatore: una stringa qualunque non è un `DataIso`, e per ottenerlo si passa da una funzione che controlla il testo (`parseDataIso`, `parseIstanteIso`, `parseDataOraLocale`). Così una funzione che vuole un giorno non riceve per errore un istante, e il compilatore lo segnala.

C'è un'avvertenza. Il marchio si può forzare con `as DataIso`, e il compilatore ci crede. Nel repository la forzatura sta solo dentro `iso.ts`, dove il testo è appena stato controllato o costruito. Una `as DataIso` in una pagina è un errore da segnalare in revisione.

Il problema più frequente è questo: un campo "scadenza" che nel browser di un collega mostra il giorno prima, perché il valore è stato trattato come istante. La regola è semplice: ogni campo dichiara il suo tipo, e il tipo non cambia lungo il percorso.

## Le trappole di `Date`

Il tipo `Date` di JavaScript è il punto in cui nasce la maggior parte dei bug sulle date. Non è sbagliato: è un istante, e lo tratta come tale. Il problema è che lo si usa anche per i giorni di calendario.

- **`new Date('2026-12-13')` è mezzanotte UTC.** Su un computer a ovest di Greenwich il giorno locale è il 12 dicembre. In Italia il giorno sembra giusto, e il bug compare solo quando un utente in America apre la pagina. Il risultato dipende dal fuso del computer che esegue il codice. `new Date('2026-12-13T00:00')`, senza fuso, è invece mezzanotte locale: due scritture quasi uguali, due istanti diversi.
- **I mesi sono contati da zero.** `new Date(2026, 11, 13)` è il 13 dicembre: dicembre è il mese 11.
- **I valori fuori misura scivolano.** `new Date(2026, 1, 31)` non è un errore: diventa il 3 marzo. Lo stesso fa `Date.parse` di V8 con `2026-02-30T10:00:00Z`, che diventa il 2 marzo.
- **Gli anni da 0 a 99 diventano 1900 e qualcosa.** `new Date(50, 0, 1)` e `Date.UTC(50, 0, 1)` sono il 1950. È un caso raro, ma una data ISO come `0050-01-01` è valida, e una funzione che la passa così la sposta di 1900 anni.
- **I formati non ISO sono interpretati in modo diverso.** `new Date('13/12/2026')` è non valido in alcuni ambienti e dà una data sbagliata in altri.
- **`toISOString()` cambia il giorno.** Il metodo converte in UTC. `new Date(2026, 11, 13, 0, 30).toISOString()` dà `2026-12-12T23:30:00.000Z`: a Roma è il 13, in UTC è il 12. Per il giorno locale questo metodo non va usato.
- **`JSON.stringify` chiama `toISOString()`.** Un oggetto `{ scadenza: new Date(2026, 11, 13) }` mandato a un'API diventa `{"scadenza":"2026-12-12T23:00:00.000Z"}` se il computer è a Roma. Il server riceve il 12. Il bug non si vede nel codice: non c'è nessuna conversione scritta. La sezione sul confine con il server ci torna.

Il codice corretto, senza una funzione apposita, spezza a mano la stringa ISO e usa il costruttore con i numeri, che è locale:

```ts
const [anno, mese, giorno] = iso.split('-').map(Number);
return formatoData.format(new Date(anno, mese - 1, giorno));
```

È giusto, ma è una riga che ogni schermata dovrebbe ripetere, e che chi non conosce la trappola può sbagliare. Il capitolo sposta l'operazione in una funzione sola, `dateDaDataIso`.

## Lo strumento

JavaScript ha uno standard nuovo, `Temporal`, previsto in ES2027, con tipi distinti per ogni caso: `PlainDate` per il giorno di calendario, `Instant` per l'istante, `PlainDateTime` per la data e ora locali. È la soluzione più pulita, e i tre tipi del repository ne ricalcano i nomi. Ma Node 22, la versione minima del repository, non lo ha: `typeof Temporal` restituisce `undefined`. Nei browser il supporto è arrivato in tempi diversi: Chrome 144, Firefox 139, Safari 27.3, e Node dalla 26 (verificato a dicembre 2026 sui dati di MDN). Finché il minimo del repository è Node 22, la decisione resta.

Le alternative sono due. Una libreria di date (per esempio `date-fns` o `Luxon`) risolve i casi difficili, ma è una dipendenza nuova, e la regola 7 di `CLAUDE.md` richiede la conferma dell'utente. La seconda è scrivere poche funzioni proprie, sul solo caso che il repository usa, senza calcoli sui fusi.

Il repository sceglie la seconda strada, in `design-system/capitolo-12/src/date/iso.ts`. Il file lavora sul testo e sui numeri, in UTC dove serve, e usa `Date` solo dove il valore entra in `Intl` o nel componente. Le funzioni principali:

| Funzione | Che cosa fa |
| --- | --- |
| `parseDataIso(testo)` | Restituisce la data se esiste, altrimenti `null` |
| `comeDataIso(testo)` | Come sopra, ma lancia un errore: per i dati già dichiarati come date |
| `parseIstanteIso(testo)` | Accetta un istante solo con fuso, e solo se data, ora e scostamento esistono |
| `parseDataOraLocale(testo)` | Accetta una data e ora senza fuso, come `2026-12-14T09:00` |
| `dataIsoDaDate(d)` | Dal `Date` al testo ISO, usando il giorno locale |
| `dateDaDataIso(dato)` | Dal testo ISO al `Date` a mezzanotte locale |
| `oggi(orologio)` | Il giorno di oggi, con l'orologio come parametro |
| `aggiungiGiorni`, `aggiungiMesi` | Aritmetica sul calendario, senza ore e senza fuso |
| `differenzaGiorni` | Giorni tra due date, con il segno |
| `inizioSettimana`, `inizioMese`, `fineMese` | Estremi di un periodo |
| `giorniLavorativi`, `aggiungiGiorniLavorativi` | Contare i giorni lavorativi e spostarsi di un certo numero, con le festività passate come lista |
| `settimanaIso(dato)` | Numero e anno della settimana ISO |
| `anniCompiuti(nascita, al)` | L'età a una data, anche per chi è nato il 29 febbraio |
| `nelIntervallo(d, inizio, fine)` | Vero se una data sta in un intervallo, estremi inclusi o esclusi |

*Tabella 12.1: le funzioni di `iso.ts`.*

Tre scelte meritano una spiegazione. Le festività non sono nel codice: cambiano per paese, per regione e per azienda, e un elenco fisso diventerebbe sbagliato in pochi mesi. Chi usa la funzione le passa come lista. `aggiungiMesi` tronca al giorno che esiste: il 31 gennaio più un mese dà il 28 febbraio, non il 3 marzo. L'aritmetica dei mesi non può inventare un giorno. E il file non usa mai `Date.UTC(anno, …)` da solo, per la trappola degli anni da 0 a 99: costruisce le date con `setUTCFullYear`, che prende l'anno com'è.

La decisione ha un costo. Le funzioni coprono il caso del repository e nient'altro: niente fusi, niente ore legali, niente calendari diversi da quello gregoriano. Quando il progetto ne ha bisogno, la strada è la libreria o `Temporal`, e la scelta va fatta con l'utente.

## Dal dato alla visualizzazione

Il dato entra nel sistema come ISO e ne esce come ISO. Quando serve mostrarlo, passa da una funzione sola che sceglie il formato dell'utente. Il capitolo 11 ha introdotto i formattatori (`useFormati`), che dipendono dalla regione e dalle preferenze, non dalla lingua dei testi.

Il percorso va in una sola direzione:

![Schema a due percorsi: dal testo digitato al dato, con leggiData e dataIsoDaDate; dal dato alla visualizzazione, con dateDaDataIso, il formattatore della regione e l'elemento time](images/12-02-conversioni-iso-testo.svg)

*Figura 12.2: le due direzioni della conversione, dal testo digitato al dato e dal dato alla visualizzazione, con una funzione per passo.*

Dal dato al testo: la data ISO diventa un `Date` a mezzanotte locale con `dateDaDataIso`, poi il formattatore della regione la scrive. Il formattatore `data` del capitolo 11 ha tre stili: `corto` (13/12/26), `medio` (13 dic 2026) ed `esteso` (13 dicembre 2026). La scelta dello stile è della schermata, non del dato.

Perché la mezzanotte locale funziona? Perché il `Date` creato e il formattatore usano lo stesso fuso, quello del computer. Il giorno entra come 13 e il formattatore lo legge come 13. Se un giorno il formattatore ricevesse un fuso diverso, per esempio quello dell'evento nel capitolo 13, un giorno di calendario non dovrebbe passare da lì: il fuso non riguarda i giorni.

### Data e ora insieme

Per un istante o una data e ora locali serve anche l'ora. La tentazione è unire i due formattatori del capitolo 11: `data(d) + ' ' + ora(d)`. Il risultato sembra giusto in italiano, ma non lo è in generale, perché la regione decide anche come si uniscono data e ora:

| Regione | Stile medio | Stile esteso |
| --- | --- | --- |
| it-IT | 13 dic 2026, 10:30 | 13 dicembre 2026 alle ore 10:30 |
| en-US | Dec 13, 2026, 10:30 AM | December 13, 2026 at 10:30 AM |
| de-DE | 13.12.2026, 10:30 | 13. Dezember 2026 um 10:30 |

*Tabella 12.2: data e ora unite, in stile medio ed esteso, in tre regioni.*

La concatenazione perde la virgola e la preposizione, e in altre lingue anche l'ordine delle parti. Per questo `formati.ts` ha un formattatore in più, `dataOra`, che chiede a `Intl` data e ora in una volta sola, con il ciclo delle ore scelto dall'utente. È la stessa regola che il capitolo 10 applica ai testi: non si compone una frase da pezzi.

### L'elemento `time`

HTML ha un elemento per le date, `<time>`, con un attributo `datetime` che contiene la forma per la macchina:

```html
<time datetime="2026-12-13">13 dicembre 2026</time>
```

Il testo è per la persona; l'attributo è per i programmi: i motori di ricerca, gli script che leggono la pagina, i test, le estensioni. È ISO sempre, qualunque sia la lingua della pagina.

Una precisazione, perché l'idea contraria è diffusa: i lettori di schermo leggono il testo dell'elemento, non l'attributo. `<time>` non rende accessibile una data scritta male. Se il testo è "13/12/26", chi ascolta sente quei numeri. L'accessibilità sta nel testo scelto, e la sezione sull'accessibilità ci torna.

### Il componente `Data`

Il componente `Data` scrive l'elemento `time`. Il tipo di dato è una proprietà, non una deduzione:

```tsx
import { Data, comeDataIso, parseIstanteIso, parseDataOraLocale } from '../src';

<Data tipo="giorno" valore={comeDataIso('2026-12-13')} stile="medio" />
<Data tipo="istante" valore={ordine.creatoIl} stile="corto" />
<Data tipo="locale" valore={negozio.apertura} />
```

Per il giorno, `valore` è un `DataIso`. Per l'istante è un `IstanteIso`, e il componente lo mostra con data e ora nel fuso e nel formato di chi guarda; con `conOra={false}` mostra solo la data. Per la data e ora locali è un `DataOraLocale`, mostrato così com'è, senza conversioni di fuso. Qui c'è una trappola. Se il componente ricostruisse l'ora nel fuso del browser, un'ora che lì non esiste diventerebbe un'altra: le 02:30 del 29 marzo, per chi è in Italia, comparirebbero come 03:30. Per questo il formattatore `dataOraLocale` costruisce il `Date` in UTC con le stesse cifre, con `dateUtcDaDataOraLocale`, e lo mostra in UTC, dove l'ora legale non esiste. Il componente non accetta un `Date`: la conversione passa da `dataIsoDaDate` in un punto solo, all'ingresso.

Il componente non ha testi fissi. Il testo viene dai formattatori, e la sola scelta della pagina è lo stile. Per questo non ha chiavi nei dizionari.

### Calendari e cifre

`Intl` non scrive sempre il calendario gregoriano. Alcune regioni hanno un altro calendario predefinito:

| Regione | `dateStyle: 'medium'` per il 13 dicembre 2026 | Calendario |
| --- | --- | --- |
| th-TH | 13 ธ.ค. 2569 | buddista |
| fa-IR | ۲۲ آذر ۱۴۰۵ | persiano |
| th-TH-u-ca-gregory | 13 ธ.ค. 2026 | gregoriano, forzato |
| ar-SA | ١٣‏/١٢‏/٢٠٢٦ | gregoriano, con cifre arabo-indiane |
| ar-SA-u-ca-islamic-umalqura | ٤ رجب ١٤٤٨ هـ | islamico, chiesto in modo esplicito |

*Tabella 12.3: calendari predefiniti di alcune regioni.*

Il calendario predefinito dipende dai dati CLDR del motore, e può cambiare da una versione all'altra: per l'Arabia Saudita, per esempio, oggi è il gregoriano. I valori della tabella sono verificati a dicembre 2026 su Node 22.23 e Chromium.

Per una persona thailandese 2569 è l'anno giusto: è così che lo scrive. Ma un programma che legge quell'anno come gregoriano sbaglia di 543 anni, e la lettura delle date digitate del capitolo 11, che ricava l'ordine dei campi da `Intl`, prenderebbe 2569 come anno. Il dato resta comunque gregoriano: ISO 8601 usa solo quel calendario.

Le regioni del repository sono quattro, tutte con il calendario gregoriano, e il problema non si presenta. Quando si aggiunge una regione, si controlla il suo calendario predefinito. Se non è gregoriano, si decide con l'utente se mostrare il calendario della regione, solo in visualizzazione, oppure forzare il gregoriano con l'estensione `-u-ca-gregory` del codice di regione. Le cifre sono una scelta a parte: `fa-IR-u-ca-gregory` scrive l'anno 2026 con le cifre persiane, `۲۰۲۶`. Il capitolo 11 ha mostrato come si sceglie il sistema di numerazione con `-u-nu-`.

## Dalla digitazione al dato

L'utente digita una data, e il sistema deve leggerla con le regole della sua regione. Il risultato deve diventare un `DataIso` valido.

Il capitolo 11 ha già la funzione di lettura, `leggiData`. Legge `gg/mm/aaaa` in Italia e `mm/gg/aaaa` negli Stati Uniti, con punto, barra, trattino o spazio. L'ordine dei campi viene da `Intl`, non è scritto a mano. Restituisce un `Date` a mezzanotte locale, oppure `null` se la data non esiste. Il passaggio a `DataIso` è `dataIsoDaDate`:

```ts
const d = formati.leggiData(testo);            // null per 31/02/2026
const scadenza = d ? dataIsoDaDate(d) : null;  // '2026-12-13', un DataIso
```

Il caso più insidioso è il 31 febbraio. Un parser ingenuo, che passa i numeri a `new Date(2026, 1, 31)`, ottiene il 3 marzo senza avvisare. Per un calcolo è un comportamento accettabile; per una data digitata è sbagliato, perché l'utente ha sbagliato e il sistema deve dirlo. Per questo `leggiData` controlla che il `Date` risultante abbia lo stesso giorno, mese e anno letti, e altrimenti restituisce `null`.

Le date che non esistono sono di due famiglie. La prima sono i giorni oltre la fine del mese: il 31 nei mesi di trenta giorni (aprile, giugno, settembre, novembre), il 30 e il 31 febbraio sempre, il 29 febbraio negli anni non bisestili. La seconda sono i numeri fuori misura: il mese 13, il giorno 0. Il 2028 è bisestile, il 2026 no; il 2100 non lo sarà, perché gli anni secolari sono bisestili solo se divisibili per 400. `parseDataIso('2026-02-29')` restituisce `null`, `parseDataIso('2028-02-29')` restituisce la data.

### L'anno a due cifre

`13/12/26` è una data con l'anno a due cifre. Nei dati non si accetta: `26` può essere il 1926 o il 2026, e il programma non può scegliere. Una regola come "sotto 50 è 2000 e qualcosa" funziona per una scadenza e sbaglia per una data di nascita. `leggiData` vuole quattro cifre, e per `13/12/26` restituisce `null`.

Il messaggio deve dirlo. Un testo come "Scrivi una data che esiste" sarebbe sbagliato: il 13 dicembre 2026 esiste, il problema è come è scritto. Per questo il messaggio del repository copre entrambi i casi.

### Il messaggio di errore

Un messaggio di errore è un testo, e passa da una chiave come ogni testo (capitolo 10). La chiave `campo.dataErrore` dice che cosa scrivere, con un esempio nel formato dell'utente:

```text
it: Scrivi una data valida, con l'anno a quattro cifre, per esempio {esempio}.
en: Enter a valid date with a four-digit year, for example {esempio}.
de: Geben Sie ein gültiges Datum mit vierstelliger Jahreszahl ein, zum Beispiel {esempio}.
```

L'esempio viene dal formattatore della regione: l'utente americano legge `12/13/2026`, l'italiano `13/12/2026`, il tedesco `13.12.2026`. La forma non è scritta in una stringa fissa.

Lo stile `corto` non va bene per l'esempio, perché in italiano scrive l'anno a due cifre, `13/12/26`: il messaggio chiederebbe quattro cifre mostrandone due, e `leggiData` rifiuterebbe proprio l'esempio. Per questo `formati.ts` ha un formattatore apposta, `dataPerCampo`, che scrive la data nella forma che `leggiData` rilegge: giorno e mese a due cifre, anno a quattro, nell'ordine e con il separatore della regione. Un test controlla l'andata e il ritorno: il testo di `dataPerCampo`, passato a `leggiData`, restituisce la stessa data. Lo stesso formattatore serve per il valore iniziale di un campo di testo che modifica una data già salvata.

Il tedesco usa la forma di cortesia, come chiede il glossario: "Geben Sie", non "Gib". In una chiave nuova è l'errore più facile, perché il "du" è più corto e un traduttore automatico lo sceglie spesso; il controllo `check:i18n` non lo vede, e lo ferma solo chi rilegge con il glossario.

Lo stesso esempio serve prima dell'errore: come testo di aiuto sotto il campo ("Per esempio 13/12/2026"), così l'utente sa che forma usare prima di sbagliarla.

## Il campo data

HTML ha un campo nativo, `<input type="date">`. Il suo valore, la proprietà `value`, è sempre ISO, `AAAA-MM-GG`, qualunque formato l'utente veda, oppure la stringa vuota se il campo è vuoto o incompleto. È l'aspetto più utile del campo: il browser fa la conversione, e il programma riceve il valore già nel formato giusto. Si legge con `parseDataIso(campo.value)`.

Il campo ha anche `valueAsDate`, che sembra più comodo e non lo è: restituisce un `Date` alla mezzanotte UTC. A ovest di Greenwich, `valueAsDate.getDate()` dà il giorno prima. `npm run check:date` lo segnala.

I limiti `min` e `max` del campo si scrivono anch'essi in ISO (`min="2026-12-16"`), e il browser impedisce di sceglierne una fuori. Non sostituiscono il controllo nel codice: un valore può arrivare anche da un incolla o da uno script, e il controllo va rifatto alla conferma.

Il campo nativo ha dei limiti reali:

- L'aspetto segue il browser e il sistema operativo. Il design system non lo controlla.
- Il formato visualizzato segue la lingua del browser o del sistema, non le preferenze di formato del capitolo 11. Un utente con una regione diversa dall'impostazione del browser vede un formato che non si aspetta, diverso da quello delle tabelle della stessa pagina.
- Non dice da sé che la fine di un intervallo viene dopo l'inizio.
- Il supporto di calendari, periodi e tastiere varia tra browser.

Il campo nativo va usato quando basta: una data di nascita, una scadenza. Quando conta che il campo segua le preferenze di formato, si usa un campo di testo (`Input`) letto con `leggiData`, con l'esempio nel testo di aiuto. Il repository non ha ancora un componente di calendario: un calendario di prenotazione con giorni disabilitati si propone prima di costruirlo.

### Accessibilità di un calendario

Un calendario visivo è difficile con il mouse e molto più difficile con la tastiera. Un calendario accessibile deve permettere di muoversi tra i giorni con le frecce, tra i mesi con `PagSu` e `PagGiù`, di selezionare con `Invio` o `Spazio`, e di chiudere con `Esc`. Il giorno attivo ha il focus visibile. Ogni giorno ha un'etichetta completa per il lettore di schermo, non solo il numero, e il cambio di mese viene annunciato. Il campo di testo resta sempre disponibile: chi conosce la data la scrive più in fretta di quanto la trovi in una griglia.

È un componente piccolo ma non banale, e il capitolo non lo costruisce: prima serve la decisione di come si comporta.

### Intervallo di date

Un intervallo si costruisce con due campi, uno per l'inizio e uno per la fine, oppure con un componente solo. Due campi funzionano con il campo nativo. Il controllo tra inizio e fine va fatto a mano: la fine non può venire prima dell'inizio, e il messaggio è legato al campo della fine, non è un errore generico. Con il campo nativo, il `min` della fine può seguire il valore dell'inizio.

## Al confine con il server

Il confine è il punto in cui i dati entrano o escono dall'applicazione, ed è dove le date si rompono più spesso, perché due sistemi scrivono la stessa data in modi diversi.

La regola è convertire una volta sola, all'ingresso e all'uscita. All'ingresso la data arriva dall'API o dal form e viene riconosciuta con `parseDataIso`, `parseIstanteIso` o `parseDataOraLocale`. All'uscita parte in ISO. Nel mezzo le date restano nel loro tipo, senza conversioni intermedie: ogni conversione in più è un'occasione per sbagliare di un giorno.

Il tipo distingue le stringhe in arrivo. Un'API che restituisce `"2026-12-13"` per una scadenza e `"2026-12-13T09:30:00Z"` per un ordine produce due tipi diversi nel codice, `DataIso` e `IstanteIso`, e il compilatore impedisce di scambiarli.

### Validare ciò che arriva

Validare ciò che arriva è il passo che manca più spesso. Un'API che restituisce `"2026-02-30"` non va accettata senza controllo: `parseDataIso` lo rifiuta, e la schermata mostra un errore invece di una data sbagliata.

Per gli istanti la validazione ha una trappola in più. La soluzione che viene in mente per prima è controllare la forma con un'espressione regolare e poi chiedere a `Date.parse` se il valore è valido. Sembra prudente, ma `Date.parse` di V8 accetta `2026-02-30T10:00:00Z`, che diventa il 2 marzo, e `2026-12-13T24:00:00Z`, che diventa il giorno dopo. La versione del repository controlla ogni parte: la data con `parseDataIso`, l'ora da 00 a 23, i minuti e i secondi da 00 a 59, lo scostamento fino a 23:59. I test coprono questi casi, perché una validazione che non rifiuta niente è peggio di nessuna: dà sicurezza senza darla.

### JSON e i `Date`

JSON non ha un tipo per le date. In uscita `JSON.stringify` trasforma un `Date` in un istante UTC; in ingresso `JSON.parse` lascia la stringa così com'è. Le conseguenze sono due.

In uscita, un `Date` usato per un giorno di calendario cambia giorno senza che nessuno l'abbia chiesto:

```ts
JSON.stringify({ scadenza: new Date(2026, 11, 13) });
// a Roma: {"scadenza":"2026-12-12T23:00:00.000Z"}
JSON.stringify({ scadenza: dataIsoDaDate(new Date(2026, 11, 13)) });
// ovunque: {"scadenza":"2026-12-13"}
```

Per questo nei dati che si salvano o si mandano non c'è mai un `Date`: c'è un `DataIso`, che è una stringa e passa da JSON senza cambiare. Il tipo aiuta: un campo dichiarato `DataIso` non accetta un `Date`.

In ingresso, un "reviver" che trasforma in `Date` ogni stringa che sembra una data è comodo e pericoloso: trasforma in istanti anche i giorni di calendario. Il repository riconosce i campi uno per uno, con il loro tipo.

### Database, CSV ed Excel

I database hanno tipi diversi per i tre casi, e conviene usare quello giusto: un tipo di sola data (in SQL `DATE`) per il giorno, un tipo con fuso (in PostgreSQL `timestamptz`) per l'istante, un tipo senza fuso (`timestamp`) per la data e ora locali. Molti driver convertono il tipo `DATE` in un `Date` di JavaScript, a mezzanotte locale o UTC secondo il driver, e il problema di questo capitolo ricompare sul server. Se il driver lo permette, si legge la data come testo.

Nelle esportazioni (capitolo 11) le date escono in ISO quando il file è per un programma. Un CSV con `13/12/2026` è leggibile solo da chi conosce la regione di chi l'ha scritto. I fogli di calcolo riconoscono di solito `2026-12-13` come data, ma la mostrano poi nel formato del computer che apre il file: è il comportamento giusto, ed è lo stesso principio del capitolo.

## "Oggi"

"Oggi" sembra il valore più semplice, e ha due problemi.

Il primo è che dipende dal fuso. Alle 23:30 di Roma del 13 dicembre, a Tokyo è già il 14 e a New York è ancora il pomeriggio del 13. "Oggi" è il giorno di calendario di chi guarda, e `oggi()` lo calcola con il giorno locale del computer. Il capitolo 13 spiega quando il fuso giusto non è quello del computer, per esempio quando una scadenza è "entro oggi, ora di Milano".

Il secondo è che cambia. Un test che confronta una data con `new Date()` passa oggi e fallisce domani; una storia che mostra "tra 3 giorni" cambia ogni giorno. Per questo `oggi` riceve l'orologio come parametro:

```ts
oggi();                                         // il giorno di adesso
oggi(() => new Date(2026, 11, 13, 23, 59));     // nei test e nelle storie: sempre il 13 dicembre
```

È la stessa idea del parametro `riferimento` di `tempoRelativo` nel capitolo 11. Nel codice dell'applicazione si chiama `oggi()` senza argomenti; nei test e nelle storie si passa un orologio fisso.

## Calcoli con le date

I calcoli sembrano semplici e sbagliano facilmente. Il repository li fa con le funzioni del capitolo, sul giorno di calendario e in UTC. Negli esempi le date sono scritte come testo per brevità: in TypeScript si passano da `comeDataIso('2026-12-31')`, perché il tipo `DataIso` non accetta una stringa qualsiasi.

Aggiungere giorni è semplice: `aggiungiGiorni('2026-12-31', 1)` dà `2027-01-01`, senza spostarsi di un'ora quando passa l'ora legale. Aggiungere mesi è più delicato: `aggiungiMesi('2026-01-31', 1)` dà `2026-02-28`. Se il mese di arrivo è più corto, si usa l'ultimo giorno che esiste. La conseguenza va saputa: `aggiungiMesi` non si annulla da solo. Il 31 gennaio più un mese è il 28 febbraio, e il 28 febbraio meno un mese è il 28 gennaio.

Confrontare due date si fa con `confrontaDataIso`, che restituisce negativo, zero o positivo, adatto a `sort`. La durata si calcola con `differenzaGiorni`, con il segno. Il conto è di giorni di calendario: l'ora legale non altera il risultato.

### Giorni lavorativi

I giorni lavorativi hanno due domande diverse, e due funzioni.

"Quanti giorni lavorativi ci sono tra il 7 e il 13 dicembre?" è `giorniLavorativi('2026-12-07', '2026-12-13')`: 5, con gli estremi inclusi. Se la fine viene prima dell'inizio, il risultato è 0.

"Che giorno è tre giorni lavorativi dopo venerdì 11 dicembre?" è `aggiungiGiorniLavorativi('2026-12-11', 3)`: mercoledì 16. Il giorno di partenza non conta, come nel linguaggio comune: "entro tre giorni lavorativi dall'ordine" non conta il giorno dell'ordine. Con un numero negativo la funzione va all'indietro.

Entrambe accettano la lista delle festività. Una scadenza "entro due giorni lavorativi" dal 23 dicembre è il 28 se si passa il 25 come festività, il 25 se non lo si passa. Una scadenza calcolata senza le festività del paese dell'utente è sbagliata proprio nei mesi in cui conta di più.

Accettano anche i giorni di fine settimana, che non sono sabato e domenica dappertutto: in Egitto e in Arabia Saudita sono venerdì e sabato. Il valore predefinito è sabato e domenica, quello delle quattro regioni del repository. Lo standard dà il fine settimana e il primo giorno della settimana di una regione con il metodo `getWeekInfo()` di `Intl.Locale`; Node 22 ha solo la vecchia proprietà `weekInfo`. Chi lo legge oggi prova entrambe: `locale.getWeekInfo?.() ?? locale.weekInfo` (il supporto è nel capitolo 11). Se servirà, entrerà nelle preferenze di formato, accanto al primo giorno della settimana, e non nel codice delle date.

### Inizio di settimana e numero di settimana

L'inizio e la fine di un periodo si calcolano con `inizioSettimana`, `inizioMese` e `fineMese`. Il primo giorno della settimana è una preferenza dell'utente (capitolo 11): in Italia è il lunedì, negli Stati Uniti spesso la domenica. La funzione lo riceve come parametro.

Il numero di settimana è un'altra cosa. In Italia e in gran parte d'Europa si usa la settimana ISO: inizia il lunedì, e la settimana 1 è quella che contiene il primo giovedì dell'anno. Ne segue che l'anno della settimana non è sempre l'anno della data:

```ts
settimanaIso('2027-01-01'); // { anno: 2026, settimana: 53 }
settimanaIso('2029-12-31'); // { anno: 2030, settimana: 1 }
```

Un report "settimana 1 del 2030" che usa l'anno della data mette il 31 dicembre 2029 nella settimana 1 del 2029, cioè un anno prima. Per questo `settimanaIso` restituisce sempre l'anno insieme al numero. Gli Stati Uniti usano spesso un'altra numerazione, con la settimana che inizia la domenica e la settimana 1 che contiene il 1° gennaio: se un prodotto la mostra, la numerazione è una preferenza da decidere, non un dettaglio.

### L'età

L'età a una data si calcola con `anniCompiuti(nascita, al)`, non dividendo i giorni per 365,25: la divisione sbaglia il giorno del compleanno. Il caso particolare è chi è nato il 29 febbraio. La funzione considera compiuti gli anni il 1° marzo negli anni non bisestili. Alcuni ordinamenti usano il 28 febbraio: quando l'età ha un effetto legale (un'età minima per un servizio), la regola va decisa con chi conosce le norme del paese, e scritta in un test.

## Date parziali

Non tutte le date hanno un giorno. La scadenza di una carta di pagamento è un mese e un anno (`12/28`); un periodo di fatturazione è un mese; un anno di nascita, a volte, è solo un anno.

ISO ha una forma anche per questi casi: `2028-12` per il mese, `2028` per l'anno. Il repository non le usa ancora, ma la regola è la stessa: un tipo proprio, non un giorno inventato. Salvare la scadenza di una carta come `2028-12-01` dice una cosa falsa, cioè che la carta scade il primo giorno del mese, mentre di solito vale fino all'ultimo. Quando servirà, il modulo avrà un tipo `MeseIso` con la sua funzione di lettura, e la proposta va fatta prima di scriverla.

## Date nelle tabelle e nei filtri

Una tabella di ordini mostra le date, le ordina e le filtra. Ognuno di questi passi ha la sua regola.

Per ordinare si usa il valore ISO, non il testo visualizzato. Se si ordinasse il testo `01/02/2026` e `01/12/2026`, dicembre finirebbe dopo febbraio solo per caso, e `01/01/2027` finirebbe prima di entrambi. La colonna mostra il formato dell'utente, ma l'ordinamento lavora sul dato.

Per filtrare per intervallo bisogna decidere se gli estremi sono inclusi. Un filtro "dal 1° al 31 dicembre" di solito include il 31: l'utente cerca gli ordini di quel giorno. `nelIntervallo` ha il valore predefinito inclusivo, e il caso esclusivo va scritto esplicitamente, come in "prima del 15".

Con gli istanti il filtro ha una trappola. Il filtro "fino al 31 dicembre" applicato agli istanti come `creatoIl <= '2026-12-31T00:00'` esclude tutto il 31, tranne la mezzanotte. La forma corretta è "prima dell'inizio del giorno dopo": `creatoIl < inizio del 1° gennaio`, con l'inizio calcolato nel fuso dell'utente (capitolo 13). Il filtro sui giorni si scrive con i giorni; quello sugli istanti con un estremo escluso.

Una schermata che mostra una colonna di date usa `dateDaDataIso` e il formattatore, o direttamente il componente `Data`, e ordina con il confronto ISO.

## Accessibilità delle date

Le date sono testo, e valgono le regole del capitolo 11 sui formati: si leggono ad alta voce, e la forma corta è ambigua anche per chi ascolta.

- **Il testo esteso dove la forma corta è ambigua.** "03/12/26" letto da un lettore di schermo è "zero tre barra dodici barra ventisei" o una data, secondo il lettore. Nelle tabelle dense lo stile `corto` va bene alla vista, ma le date importanti (una scadenza, una data di consegna) si mostrano nello stile `medio` o `esteso`, che dicono il mese in parole.
- **Il formato atteso è nel testo di aiuto, non solo nel segnaposto.** Il segnaposto sparisce quando si scrive, e molti lettori di schermo non lo leggono. L'esempio del formato va nell'aiuto collegato con `aria-describedby`, come fa già il componente `Input`.
- **Il tempo relativo ha bisogno della data.** "Tra 3 giorni" è chiaro, ma non dice quale giorno. Dove conta, il componente o la cella mostrano anche la data, o la mettono nel `title` e in un testo per i lettori di schermo.
- **L'errore è sul campo.** Il messaggio di `campo.dataErrore` è collegato al campo e lo marca come non valido, come per ogni campo dal capitolo 3 in poi; il componente `Input` del capitolo 8 lo fa da solo.

## Nel catalogo e nei test

Il catalogo di Storybook mostra il componente `Data` con date fisse. Nessuna storia usa "oggi": una storia così cambia ogni giorno, e un test visivo fallisce senza che il codice sia cambiato. Il componente ha cinque storie: il giorno, il giorno esteso, l'istante, la data e ora locali, e San Silvestro (il 31 dicembre: il caso in cui uno spostamento di un giorno cambia anche l'anno).

Una data fissa non basta a rendere stabile una storia. La storia `Istante` mostra le 9:30 UTC nel fuso di chi apre il catalogo: le 10:30 a Roma, le 1:30 a Los Angeles. È il comportamento voluto del componente, ma un test visivo che la confronta con un'immagine salvata deve girare sempre nello stesso fuso. Il capitolo 13 aggiunge il fuso alle preferenze, e da lì la storia potrà fissarlo.

I test sulle conversioni vanno scritti in entrambe le direzioni. Dal testo al dato: `parseDataIso` riconosce le forme giuste e rifiuta le sbagliate, `leggiData` legge `13/12/2026` in italiano e `12/13/2026` in inglese. Dal dato al testo: `dataIsoDaDate` e `dateDaDataIso` restano sullo stesso giorno, e il formattatore scrive il formato della regione. Un test di sola andata non basta: una conversione che funziona in un verso e sbaglia nell'altro passa inosservata.

Vanno scritti anche in più fusi. Molti errori sulle date non si vedono dall'Italia: la mezzanotte UTC di `new Date('2026-12-13')` a Roma è l'una di notte dello stesso giorno, e il giorno sembra giusto. Lo stesso codice a Los Angeles mostra il 12. `iso.test.mjs` ripete le conversioni con cinque fusi: Roma, Los Angeles, Kiritimati (quattordici ore avanti rispetto a UTC), Calcutta (con la mezz'ora) e San Paolo. In Node basta assegnare `process.env.TZ` perché `Date` cambi fuso; una piccola funzione del test, `conFuso`, lo cambia e lo ripristina. Le date scelte sono quelle in cui gli errori si vedono: il 1° gennaio, il 31 dicembre, il 29 febbraio, i giorni del cambio dell'ora, e il 4 novembre 2018, quando a San Paolo l'ora cambiava a mezzanotte e il giorno cominciava all'una.

`npm run check:date` esegue due controlli: `controlla-date.mjs` e i test di `iso.test.mjs`. Il primo cerca nel codice le forme riconoscibili degli errori tipici: `new Date` o `Date.parse` con una data ISO scritta a mano, `toISOString()` tagliato per ricavare il giorno, `valueAsDate`. Il controllo ha un limite, ed è giusto dirlo: cerca testo, e non vede `new Date(variabile)` né un `Date` passato a `JSON.stringify` dentro un oggetto. Quei casi li fermano i tipi, perché un `DataIso` non è un `Date`, e la revisione. Un controllo che passa dice che le forme più comuni non ci sono, non che il codice è corretto.

## Regole per l'AI

Un assistente AI che scrive codice con date ha tre abitudini pericolose: usa `new Date(stringa)` perché è la prima cosa che trova, scrive il formato italiano nei dati perché è quello degli esempi, e mette un `Date` dentro l'oggetto che manda all'API perché è il tipo che ha in mano. Le regole vanno in `CLAUDE.md`, dove l'assistente le legge prima di ogni modifica.

Le regole da aggiungere sono queste:

- Nei dati e negli scambi le date sono solo ISO: `AAAA-MM-GG` per i giorni, RFC 3339 per gli istanti.
- Ogni campo che contiene una data dichiara il suo tipo: `DataIso` per il giorno, `IstanteIso` per l'istante, `DataOraLocale` per la data e ora senza fuso. Il tipo non cambia lungo il percorso.
- Non scrivere `new Date(stringa)` né `Date.parse` su una data. Per un giorno si usa `dateDaDataIso`; per riconoscere un testo che arriva da un'API si usano le funzioni `parse…` di `iso.ts`; per un testo digitato, `leggiData`.
- Nei dati che si salvano o si mandano non c'è un `Date`. Non usare `toISOString()` per ricavare il giorno, né `valueAsDate`.
- La visualizzazione passa dai formattatori (`data`, `ora`, `dataOra`, `dataOraLocale`) e dal componente `Data`. Non si compongono data e ora concatenando testi. In un campo di testo la data si scrive con `dataPerCampo`, la forma che `leggiData` rilegge.
- "Oggi" si ottiene con `oggi()`, e nei test con un orologio fisso.

Le regole entrano in `CLAUDE.md` come sezione a parte, "Date (capitolo 12)", e da qui valgono per ogni versione attiva: tutte le versioni successive, fino alla 15, contengono `src/date/iso.ts` e il controllo `check:date`.

Il prompt di esempio per il form con una data di scadenza sta in `ai/prompt-di-esempio.md`. Dice esplicitamente che il form non esiste e va creato in un file nuovo: un prompt che rimanda a un file inesistente porta l'assistente a inventarlo o a modificare quello sbagliato. Il prompt chiede un campo che produce un `DataIso`, rifiuta le date che non si leggono con la chiave `campo.dataErrore`, calcola il limite con `aggiungiGiorniLavorativi` e `oggi()`, e non tocca altri file.

## Il repository dopo questo capitolo

La versione del capitolo 12 è in `design-system/capitolo-12/`. Parte dal capitolo 11 e aggiunge:

- `src/date/iso.ts`: i tre tipi di data e le funzioni sulle date ISO, senza dipendenze nuove.
- `src/date/iso.test.mjs` e `src/date/controlla-date.mjs`: i test delle conversioni, ripetuti in cinque fusi, e il controllo degli errori tipici.
- I formattatori `dataOra`, `dataOraLocale` e `dataPerCampo` in `src/i18n/formati.ts`, con i loro test.
- `src/ui/Data.tsx` e `src/ui/Data.stories.tsx`: il componente che mostra una data, con il tipo di dato come proprietà, e le sue storie a date fisse.
- La chiave `campo.dataErrore` nei tre dizionari, con l'esempio nel formato della regione.
- Il comando `npm run check:date`, aggiunto a `npm run check`.

Le versioni precedenti non cambiano.

## Prova

Apri `design-system/capitolo-12/` e lancia `npm run check:date`. Il comando deve dire che non ci sono usi diretti che spostano il giorno, e tutti i test devono passare.

Poi lancia `npm run check` dalla stessa cartella: token, traduzioni, formati, date, CSS, tipi, build dell'applicazione e build di Storybook devono passare.

Prova poi un fuso lontano. Su macOS o Linux, `TZ=Pacific/Kiritimati npm run check:date` deve dare lo stesso risultato. Per vedere un errore, scrivi in un file di `src/` una riga con `new Date('2026-12-13')` e rilancia il controllo: deve segnalarla. Poi toglila.

Infine apri Storybook (`npm run storybook`) e cerca la storia `Componenti/Data`. Confronta `Giorno` con `FineAnno`: il 13 e il 31 dicembre. Cambia il formato dal selettore: il testo cambia, la data resta la stessa. Apri `Istante` e `OraLocale` con il formato `en-US` e poi `it-IT`: cambiano l'ordine di giorno e mese e il ciclo delle ore, e data e ora restano unite come vuole la regione.

## Domande frequenti

**Perché non usare `Temporal`?** Perché Node 22, la versione minima del repository, non lo ha: è uno standard previsto in ES2027, arrivato in Node con la 26. Quando il supporto ci sarà dove serve, la scelta si rifà con l'utente; i tre tipi del repository corrispondono già ai tipi di `Temporal`.

**Perché non una libreria di date?** Perché il repository ha bisogno di poche funzioni, e una dipendenza nuova va confermata (regola 7 di `CLAUDE.md`). Se i casi crescono, con fusi e calendari diversi, la libreria diventa la scelta giusta: la decisione è dell'utente.

**Il campo nativo `type="date"` basta?** Per una data di nascita o una scadenza, sì, se va bene che il formato segua il browser e non le preferenze dell'utente. Non basta per un calendario con giorni disabilitati: lì serve un componente proprio, da proporre prima di costruirlo.

**Perché `aggiungiMesi` tronca il giorno?** Perché il 31 febbraio non esiste. La data più vicina che il calendario ha è il 28 febbraio, o il 29 negli anni bisestili.

**`giorniLavorativi` conta il giorno di partenza?** Sì, perché conta i giorni di un intervallo, estremi inclusi. `aggiungiGiorniLavorativi` invece non lo conta, perché risponde a "tre giorni lavorativi dopo". Sono due domande diverse.

**Il componente `Data` mostra l'ora locale o UTC?** Per l'istante mostra l'ora locale di chi guarda. Per la data e ora locali mostra l'ora com'è scritta, senza conversioni. Il capitolo 13 spiega come si sceglie il fuso dell'utente rispetto a quello dell'evento.

**Devo ordinare sul testo visualizzato per coerenza?** No. Il testo cambia con la regione, e l'ordine cambierebbe con l'utente. L'ordinamento sul dato ISO dà lo stesso risultato per tutti.

**Un `DataIso` è sicuro anche se arriva da un `as DataIso`?** No. Il compilatore si fida della forzatura. Fuori da `iso.ts` una data si ottiene solo dalle funzioni che la controllano.

## Riepilogo

Le date hanno due forme: il dato, sempre ISO, e il testo per la persona, che dipende dalla regione. Il tipo di dato si sceglie per ogni campo: giorno di calendario, istante con fuso, data e ora locali, ognuno con il suo tipo in TypeScript e la sua funzione di lettura. `Date` serve a mostrare, non a calcolare sui giorni né a scambiare dati: `new Date(stringa)`, `toISOString()`, `valueAsDate` e `JSON.stringify` spostano il giorno, e il repository li controlla dove può. La validazione controlla ogni parte, perché `Date.parse` accetta date che non esistono. Le conversioni passano da poche funzioni, in entrambe le direzioni, e i test le provano in più fusi. Data e ora si uniscono con `dataOra`, non concatenando testi. Il componente `Data` scrive l'elemento `time` con l'attributo ISO, che serve ai programmi; per le persone conta il testo. Il capitolo 13 riprende il problema dei fusi, dove il tipo dell'istante diventa decisivo.

## Errori comuni

**Usare `new Date('2026-12-13')` per un giorno.** È mezzanotte UTC, e a ovest di Greenwich è il giorno prima. Il bug compare solo per alcuni utenti. La soluzione è `dateDaDataIso`.

**Mettere un `Date` nei dati da mandare.** `JSON.stringify` lo scrive come istante UTC, e a Roma la mezzanotte del 13 diventa il 12. Nei dati va il `DataIso`.

**Salvare il testo visualizzato.** Una data salvata come `13/12/2026` non si ordina e non si legge in modo sicuro. Il dato va salvato in ISO; il testo si ricava dal dato.

**Ordinare sul testo.** `02/01/2027` viene prima di `13/12/2026` se si confrontano le stringhe. L'ordinamento va fatto sul valore ISO.

**Usare `toISOString()` o `valueAsDate` per ricavare il giorno.** Entrambi passano da UTC. Per il giorno locale si usa `dataIsoDaDate`; per il campo nativo, `parseDataIso(campo.value)`.

**Trattare un giorno come istante.** Una scadenza salvata con ora e fuso cambia giorno con il fuso di chi legge. Il tipo va scelto per ogni campo.

**Validare un istante con `Date.parse`.** Accetta il 30 febbraio e le 24:00 e li sposta. Si usa `parseIstanteIso`.

**Accettare il 31 febbraio.** `new Date(2026, 1, 31)` diventa il 3 marzo senza avvisare. Per una data digitata, `leggiData` lo rifiuta.

**Concatenare data e ora.** `data(d) + ' ' + ora(d)` perde la punteggiatura e l'ordine della regione. Si usa `dataOra`.

**Usare l'anno della data per la settimana.** Il 31 dicembre 2029 è nella settimana 1 del 2030. `settimanaIso` restituisce anche l'anno.

**Usare la data di oggi nelle storie e nei test.** Il risultato cambia ogni giorno. Si passa un orologio fisso a `oggi`.

**Provare le date solo dall'Italia.** Molti errori compaiono solo a ovest di Greenwich o molto a est. I test girano in più fusi.

**Mettere le festività nel codice.** Cambiano per paese e per azienda. Vanno passate come lista.

## Verifica

- Un campo data salva un `DataIso`, non un testo nel formato dell'utente e non un `Date`?
- Ogni campo data dichiara il suo tipo tra giorno, istante e data e ora locali?
- Il codice evita `new Date(stringa)`, `Date.parse`, `toISOString()` per il giorno e `valueAsDate`?
- Le date che arrivano dall'API passano da `parseDataIso`, `parseIstanteIso` o `parseDataOraLocale`?
- Il 31 febbraio, il 29 febbraio di un anno non bisestile e l'anno a due cifre vengono rifiutati, con un messaggio che dice che cosa scrivere?
- Data e ora insieme passano da `dataOra`?
- L'ordinamento di una tabella usa il valore ISO, e il filtro sugli istanti esclude l'estremo finale?
- Le storie e i test usano date fisse e un orologio fisso?
- I test delle conversioni girano in più fusi?
- `npm run check:date` passa?

## Esercizio

Aggiungi al form di un ordine il campo "data di consegna prevista", che deve cadere almeno tre giorni lavorativi dopo la data dell'ordine. Il campo salva un `DataIso`. Il limite si calcola con `aggiungiGiorniLavorativi`, con la lista delle festività passata come parametro; la data dell'ordine viene da `oggi()`, con un orologio fisso nei test. Il valore `31/02/2026` e il valore `13/12/26` producono il messaggio della chiave `campo.dataErrore`. Scrivi un test per un ordine del 23 dicembre, con Natale e Santo Stefano tra le festività, e uno per un ordine del venerdì.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *ISO 8601-1:2019* (ISO, 2019), con la modifica Amd 1:2022: scheda nel catalogo ISO, `https://www.iso.org/standard/70907.html`, e pagina del comitato ISO/TC 154, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMA-402, la specifica di `Intl`* (TC39), `https://tc39.es/ecma402/`.
- *Temporal*, documentazione della proposta (TC39), `https://tc39.es/proposal-temporal/docs/`, e supporto nei browser e in Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
