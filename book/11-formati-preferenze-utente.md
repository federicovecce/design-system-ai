# Capitolo 11: formati e preferenze dell'utente

Il capitolo 10 ha legato tutto alla lingua: scelto l'italiano, anche date, numeri e valute escono in formato italiano. Nelle applicazioni enterprise non basta. Chi lavora in inglese da Milano vuole i testi in inglese, ma le date con il giorno prima del mese, la virgola decimale e le ore su 24. Chi lavora in italiano a New York vuole il contrario. Questo capitolo separa la lingua dal formato, raccoglie le preferenze dell'utente in un solo punto e porta nel design system le funzioni che formattano e quelle che leggono ciò che l'utente digita.

Versione del design system: `design-system/capitolo-11/`.

![Due scelte separate, lingua e formato, che entrano nella stessa schermata: la lingua decide i testi, il formato decide numeri, date e ore](images/51-lingua-e-formato-due-scelte.svg)

## Lingua e formato sono due scelte

La lingua decide le parole: "Ordini aperti", "Importo", "Data". Il formato decide come si scrivono i dati: il separatore dei decimali, quello delle migliaia, l'ordine di giorno e mese, le ore su 12 o su 24, il simbolo della valuta e la posizione del simbolo. Sono due decisioni diverse, e spesso prese da persone diverse.

Il caso più comune è una persona che lavora in una lingua e vive in un altro paese. Una consulente svizzera che legge l'applicazione in inglese, ma vuole i numeri come li scrive a Zurigo. Un'impiegata di Vienna che usa l'applicazione in tedesco e vuole le date in formato austriaco. Il secondo caso è l'azienda: un gruppo che impone un formato unico a tutti i dipendenti, anche quando la lingua cambia da una filiale all'altra.

Nel capitolo 10 questo non era possibile. Un solo valore, `Lingua`, guidava i testi e i formati insieme: scegliere l'inglese voleva dire date americane, e non c'era modo di tenere l'inglese con le date italiane. Il design system ora ha due contesti separati:

- `LinguaProvider` decide i testi, presi dai dizionari in `src/i18n/messaggi.ts`;
- `FormatoProvider` decide regione, ore, valuta e primo giorno della settimana, con i valori in `src/i18n/formati.ts`.

Un codice di regione è composto da una lingua e da un paese: `it-IT` è l'italiano dell'Italia, `it-CH` quello della Svizzera, `en-US` l'inglese degli Stati Uniti, `en-GB` quello del Regno Unito, `de-AT` il tedesco dell'Austria. Il repository ne supporta quattro (`it-IT`, `en-GB`, `en-US`, `de-DE`), e l'elenco sta in `regioni`. Aggiungerne una significa aggiungere la voce e il suo valore predefinito, non riscrivere i componenti.

## Da dove arrivano le preferenze

Un'applicazione conosce le preferenze dell'utente da tre fonti, e vanno usate in quest'ordine:

1. **La scelta esplicita dell'utente**, fatta nella schermata delle preferenze o nel selettore dell'applicazione. Vince su tutto.
2. **L'impostazione dell'azienda**, quando il dipendente non ha scelto nulla ma l'organizzazione impone un formato. Il profilo aziendale la fornisce al momento dell'accesso.
3. **Il browser**, che dichiara le lingue preferite con `navigator.languages` e la regione del sistema con `Intl.DateTimeFormat().resolvedOptions().locale`. È il punto di partenza più utile, ma è un'ipotesi: un computer in inglese può appartenere a una persona che vuole le date italiane.

Il profilo salvato nell'applicazione contiene la scelta esplicita e l'impostazione aziendale. Il browser non si salva: si legge ogni volta, perché cambia se l'utente cambia computer o sistema. Un caso da evitare è salvare la regione del browser nel profilo come se fosse una scelta: alla prima visita da un computer diverso, le date cambiano senza una ragione visibile.

Per il design system il passaggio conta poco, perché il componente non sa da dove arriva il valore. Il codice che decide la fonte sta nell'applicazione, e il provider riceve il risultato, come riceve la lingua.

## L'elenco delle preferenze

Le preferenze da offrire sono poche. Ogni preferenza in più è una scelta che l'utente deve capire, e un pannello con venti opzioni non viene letto. Nel repository il tipo `Preferenze` ne ha quattro:

| Preferenza | Valori | Esempio |
| --- | --- | --- |
| `regione` | `it-IT`, `en-GB`, `en-US`, `de-DE` | separatori, ordine di data, simbolo della valuta |
| `ora` | `'24'` o `'12'` | 17:05 oppure 05:05 PM |
| `valuta` | codice ISO 4217 | `EUR`, `USD`, `GBP` |
| `primoGiorno` | `'lunedi'` o `'domenica'` | la prima colonna del calendario |

Le ore sono una preferenza a parte perché non seguono sempre la regione: un utente inglese di Londra può preferire le 24 ore, e un utente di New York può preferire le 12 in un'applicazione tedesca. Il codice di lingua può esprimere la stessa scelta con un'estensione Unicode, come `en-GB-u-hc-h23` (ore da 0 a 23) o `de-DE-u-fw-mon` (lunedì come primo giorno). Il repository usa l'opzione `hourCycle` di Intl invece dell'estensione, perché è più leggibile nel codice; le due forme danno lo stesso risultato.

Il valore predefinito della valuta non è un'opinione: dipende dal paese in cui l'applicazione è usata, e non dalla lingua. Chi lavora in inglese da Milano ha probabilmente bisogno dell'euro.

## Il design system: un contesto per le preferenze

Il codice di `src/i18n/formati.ts` tiene insieme tre cose: il tipo `Preferenze`, la funzione `creaFormatori` che costruisce tutti i formattatori da un insieme di preferenze, e le funzioni per leggere ciò che l'utente digita. Il provider sta in `src/i18n/index.tsx`, accanto a `LinguaProvider`:

```tsx
<LinguaProvider lingua="en">
  <FormatoProvider regione="it-IT">
    <Ordini />
  </FormatoProvider>
</LinguaProvider>
```

Qui la pagina è in inglese, ma numeri, importi e date seguono l'Italia. Un componente che vuole formattare un dato usa `useFormati()`:

```tsx
function Importo({ valore }: { valore: number }) {
  return <>{useFormati().importo(valore, 'EUR')}</>;
}
```

I formattatori disponibili sono `numero`, `importo`, `percentuale`, `compatto`, `data`, `ora`, `intervallo`, `tempoRelativo` e `confronta`. Sono creati una volta per cambio di preferenze, con `useMemo`, e non a ogni riga di una tabella: un `Intl.NumberFormat` creato per ogni cella di mille righe è una spesa inutile.

La regola è che nessun componente, storia o pagina chiama `Intl` direttamente. Il capitolo 10 aveva già casi così: `Formati.stories.tsx`, `Table.stories.tsx`, `example-app/main.tsx`, con `new Intl.NumberFormat('it-IT', …)` sparsi. Il problema non è il risultato, che era corretto per l'italiano, ma che il codice fissava il formato in più punti: cambiare regione voleva dire trovarli tutti. Il controllo `npm run check:formati` cerca ora due cose: l'uso di `Intl.` fuori dal modulo dei formati, e i codici di lingua scritti a mano come `'it-IT'`. Il modulo dei formati e il plurale del traduttore sono le uniche eccezioni, e sono elencate nel controllo.

Il design system fornisce le funzioni, l'applicazione sceglie le preferenze. Il componente `Table` non sa se l'utente vuole le date americane: riceve un valore `Date` e il formattatore dal contesto. Questo è il confine: il design system dice come si formatta, l'applicazione dice cosa vuole l'utente.

## Numeri e importi

Il separatore decimale e quello delle migliaia non sono gli stessi in tutto il mondo. In italiano si scrive `1.234,56`, in inglese `1,234.56`, e in svizzero `1’234.56`. Intl conosce queste regole, e il codice non deve scriverle.

Le sorprese sono reali. In italiano le migliaia compaiono solo da 10.000 in su: `1120,00 €` ma `12.500,00 €`. Il motivo è una convenzione di tipografia che Intl segue, e che un lettore italiano si aspetta. Un test del repository lo verifica (`it.importo(1120)`), perché un test che confronta una stringa fissa scritta da noi sarebbe più facile da sbagliare che quella di Intl.

I decimali fissi servono per gli importi (sempre due) e non per le quantità. Il formattatore `numero(n, decimali)` li accetta; senza decimali, Intl usa quelli della regione. L'arrotondamento è quello di Intl: `numero(2.345, 2)` dà `2,35` in italiano, con mezzo arrotondato verso l'alto.

Le cifre grandi si accorciano con la notazione compatta: `compatto(1200000)` dà `1,2 Mln` in italiano e `1.2M` in inglese. Utile nei grafici, nelle card di riepilogo, nelle intestazioni di colonna. Non si usa per gli importi che l'utente deve confrontare: 1,2 Mln e 1,25 Mln si confondono.

Le percentuali si passano come frazioni, come fa Intl: `percentuale(0.125)` dà `12,5%`. Chi ha un valore già in percentuale, cioè 12,5, lo divide per cento prima.

### La valuta è del dato, il formato è dell'utente

Un importo ha due proprietà separate: la valuta, che viene dal dato (un ordine in dollari resta in dollari), e il formato, che viene dall'utente (quel dollaro si legge come lo legge chi lo guarda). Per questo `importo(valore, valuta)` accetta la valuta come argomento, e usa la valuta predefinita della preferenza solo se manca.

Lo stesso importo, 1120 euro, si scrive `1120,00 €` per un utente italiano, `€1,120.00` per un utente inglese del Regno Unito (con la valuta EUR) e `1.120,00 €` per uno tedesco. Il valore numerico non cambia, e nel database resta `1120` con la valuta `EUR`. Nessun dato salvato contiene il testo formattato.

Più valute nella stessa tabella sono un caso normale: una colonna con ordini in euro e in dollari. Ogni riga porta la propria valuta, e il formattatore la usa. Il totale per valuta va calcolato per valuta, non sommando euro e dollari.

### In tabella

Un numero in tabella si allinea a destra, con le cifre a larghezza fissa, perché la colonna si legge dall'alto in basso e le virgole devono cadere una sotto l'altra. Il repository lo fa già: la colonna con `align: 'end'` aggiunge la classe `table__cell--num`, che usa le cifre tabulari. Un numero negativo deve restare leggibile anche senza colore: il segno meno c'è, ed è quello che Intl scrive.

L'ordinamento è un caso a parte, e lo tratta la sezione sull'ordinamento.

## Date e ore in visualizzazione

Una data si può scrivere in tre stili, e ognuno ha il suo uso. Nel repository sono `corto`, `medio` ed `esteso`:

- `corto`, come `13/12/26`: per le tabelle dense, dove lo spazio manca. Ma è anche il formato più ambiguo.
- `medio`, come `13 dic 2026`: il default. Non c'è dubbio su giorno e mese, e sta in una colonna.
- `esteso`, come `13 dicembre 2026`: per una scheda di dettaglio, una lettera, un titolo.

Il formato corto è quello che produce più errori, ed è il motivo per cui `03/04/2026` non si legge allo stesso modo ovunque: per un italiano è il 3 aprile, per un americano il 4 marzo. Nessuna tabella dovrebbe lasciare il lettore a indovinare. Se lo spazio è poco, il mese in lettere è più corto di quanto sembri: `13 dic` contro `13/12`, con un solo carattere in più.

Le ore seguono la stessa logica. `ora(d)` scrive `17:05` in 24 ore e `05:05 PM` in 12, e aggiunge i secondi solo se servono: in un log o in una scadenza. In un'interfaccia normale i secondi sono rumore. Attenzione all'AM e al PM: nelle 12 ore il pubblico può non sapere che 12:30 di notte è `12:30 AM`. Per gli appuntamenti serve la data, e le ore non bastano.

### Il tempo relativo

"Ieri", "domani", "tra 3 giorni" sono più leggibili di una data per le cose recenti: una notifica, l'ultimo accesso, una consegna prevista. `tempoRelativo(d, riferimento)` le produce con `Intl.RelativeTimeFormat`, usando i giorni di calendario e non le ore esatte: la notifica delle 23:50 di ieri è "ieri" anche alle 00:10 di oggi, e non "tra 0 giorni".

Oltre una settimana la funzione restituisce la data completa. È una scelta voluta: "tra 40 giorni" costringe chi legge a fare un conto, e la data dice subito di che giorno si tratta. Il limite di sei giorni è scritto nel codice di `tempoRelativo`, e si cambia lì se il prodotto ha esigenze diverse.

Il tempo relativo ha un problema che il formato di data non ha: cambia da solo. Una pagina aperta alle 10 dice "oggi" e alle 18 dice ancora "oggi", ma il giorno dopo quella stessa notifica dice "ieri" solo se la pagina viene ridisegnata. Per le schermate che restano aperte a lungo, il tempo relativo va ricalcolato a intervalli, o accompagnato dalla data esatta al passaggio del mouse.

### Intervalli

Un intervallo si scrive in forma compatta: "03–05 dic 2026" invece di "3 dic 2026 – 5 dic 2026". `intervallo(da, a)` usa `formatRange` di Intl, che sa anche quando i due estremi cadono nello stesso mese o nello stesso anno. Un intervallo che attraversa l'anno resta completo: "28 dic 2026 – 3 gen 2027".

### Il primo giorno della settimana

Nei calendari il primo giorno cambia con la regione: in Italia è lunedì, negli Stati Uniti domenica. Il repository lo tiene nella preferenza `primoGiorno`, e il formattatore `primo` restituisce il numero di Intl (1 per lunedì, 7 per domenica), pronto per un componente calendario. Il design system non ha ancora un calendario: quando lo avrà, il componente userà questo valore e non deciderà da solo.

## Leggere ciò che l'utente digita

Il problema inverso è più difficile. Un utente digita `1.234,5` e un altro `1,234.5`: sono lo stesso numero, scritto secondo due convenzioni diverse. Il codice che li riceve deve sapere quale convenzione usa chi scrive, perché la stessa stringa può valere due cose diverse.

Il modo corretto è interpretare il testo secondo il formato dell'utente, e poi salvare il risultato in forma neutra: un numero con il punto decimale, `1234.5`, che il database e le API leggono senza ambiguità. Il formato non va mai salvato nel dato.

`leggiNumero(testo, regione)` fa questo. Ricava i separatori da Intl (`separatoriDi`), e controlla che il testo abbia la forma giusta: un gruppo di migliaia deve avere esattamente tre cifre, e il decimale deve essere quello della regione. Il risultato è questo:

| Testo | Regione | Risultato |
| --- | --- | --- |
| `1.234,5` | `it-IT` | `1234.5` |
| `1,234.5` | `en-US` | `1234.5` |
| `1,234.5` | `it-IT` | `null`: non è un numero in italiano |
| `1.234,5` | `en-US` | `null`: il gruppo `,` deve venire prima del decimale `.` |
| `1.5` | `it-IT` | `null`: in italiano il punto è un gruppo di migliaia, e `1.5` non ne ha tre cifre |

L'ultimo caso è il più importante. Un italiano che scrive `1.5` probabilmente intende un valore decimale, ma il sistema non può sapere se intende `1,5` o `15`. La scelta del repository è rifiutare il testo e mostrare un messaggio, non indovinare. Un'applicazione che indovina produce importi sbagliati senza che nessuno se ne accorga.

![Lo stesso testo letto secondo la regione: 1.234,5 in italiano è 1234,5; 1,234.5 in inglese è lo stesso numero; 1,234.5 in italiano è rifiutato con un messaggio](images/52-leggere-numero-due-regioni.svg)

Le date digitate seguono la stessa regola. `leggiData(testo, regione)` accetta `gg/mm/aaaa` con punto, barra o trattino, e ricava l'ordine di giorno e mese da Intl: `03/04/2026` è il 3 aprile in `it-IT` e il 4 marzo in `en-US`. Una data che non esiste, come `31/02/2026`, restituisce `null`: non diventa il 3 marzo, come farebbe `new Date()` con un testo sbagliato.

Il formato accettato è volutamente stretto. Il repository non legge "3 aprile 2026" né "ieri": per quelli serve un selettore di data, che è un componente da proporre, non da inventare nella pagina. Il limite va scritto nel messaggio di errore, con un esempio nel formato dell'utente: "Scrivi la data così: 13/12/2026."

### L'input numerico

Il campo `<input type="number">` sembra la soluzione, ma non lo è per questo problema. Il browser accetta solo il punto come decimale e non mostra i separatori delle migliaia: un utente italiano che scrive `1.234,5` vede il campo svuotarsi, e il valore letto è vuoto. L'attributo `inputmode="decimal"` apre la tastiera numerica sul telefono, ma non cambia il formato accettato.

Per questo il campo di un importo è un campo di testo, con `inputmode="decimal"` e con la lettura del testo al momento giusto. Quando? Mentre l'utente scrive, il valore non va riformattato: cambierebbe il cursore sotto le sue dita. Quando esce dal campo, il testo si normalizza: `1234,5` diventa `1.234,50 €` e il valore neutro, `1234.5`, va nello stato dell'applicazione. Se il testo non si legge, il campo mostra l'errore e non cancella ciò che l'utente ha scritto.

Il design system non ha ancora un campo numerico né un campo importo. Il capitolo ne segna la necessità: un componente che gestisce questo ciclo (scrittura, uscita, errore, valore neutro) è più sicuro di dieci pagine che lo reinventano. Ma crearlo senza chiederlo viola la regola 10, e il repository lo lascia da proporre.

## Ordinamento e ricerca

Il capitolo 10 aveva lasciato una nota: la `Table` ordinava il testo con la lingua fissa `'it'`. Un utente in tedesco o in inglese vedeva lo stesso ordine di un italiano, con le lettere accentate nel posto sbagliato. Nel capitolo 11 la tabella usa `confronta` del contesto, e segue la regione corrente.

Il confronto ha tre regole, e le tre vanno rispettate insieme:

- **I numeri si ordinano per valore**, non per testo. Senza questo, `999` viene dopo `1100`, perché il primo carattere è `9`.
- **Le date si ordinano per istante**, non per la stringa formattata. `13/12/2026` non si ordina bene come testo: `01/02/2027` verrebbe prima di `13/12/2026`.
- **I testi si ordinano secondo la regione**, con `Intl.Collator` e `numeric: true`. Così `10` viene dopo `9` anche dentro un testo come "Ordine 10", e `è` cade vicino a `e`, non dopo la `z`.

Il primo e il secondo punto sono quelli che sbagliano più spesso: una colonna di date ordinata come testo sembra funzionare finché le date sono tutte nello stesso anno e nello stesso formato. Il terzo è quello che il capitolo 10 non vedeva.

La ricerca segue una regola simile. `normalizzaPerRicerca` toglie gli accenti e le maiuscole prima del confronto, così "perche" trova "perché" e "Mueller" trova "Müller". Il confronto avviene sul testo normalizzato da entrambe le parti, non solo sulla ricerca: un nome con l'accento nel database e uno senza devono trovarsi con la stessa query.

Un limite va dichiarato: la normalizzazione toglie gli accenti, ma in alcune lingue un accento cambia il significato. In tedesco `schön` e `schon` sono parole diverse, e per quella ricerca va accettato che tornino entrambe. Chi cerca un nome proprio è quasi sempre contento del risultato più ampio; chi cerca un termine tecnico può non esserlo.

## La schermata delle preferenze

Chi cambia lingua o formato deve vedere subito il risultato. Una schermata delle preferenze ben fatta ha tre parti: la scelta della lingua, la scelta del formato, e un'anteprima dal vivo che mostra la stessa data, lo stesso importo e lo stesso numero scritti con le due scelte. L'anteprima serve a capire le conseguenze prima di confermare: una persona che sceglie `en-US` deve vedere che la data cambia da `13/12/2026` a `12/13/2026`.

La scelta deve applicarsi senza ricaricare la pagina: i due provider sono in alto nell'albero dei componenti, e cambiare il valore li ridisegna tutti. Il salvataggio nel profilo avviene dopo la conferma, non a ogni clic, perché un'anteprima che salva a ogni tasto è una trappola: l'utente che prova `de-DE` per curiosità si ritrova con il profilo cambiato.

Il repository non contiene ancora questa schermata. Il modello sta in `docs/schermate-enterprise.md`, dal capitolo 15, e la schermata va costruita con i componenti esistenti: `Card` per il riquadro, `Button` per la conferma e per l'annullamento. Se manca un componente per un selettore con anteprima, va proposto, non creato.

## Nel catalogo e nei test

Il catalogo di Storybook ha ora due selettori nella barra degli strumenti: Lingua, che già esisteva, e Formato, che sceglie la regione. Il valore di Formato arriva a ogni storia dal contesto globale, come quello della lingua, e una storia può fissarlo con `globals`. La storia `Traduzioni/Formati` mostra un ordine al plurale, un numero, un importo, una percentuale, una data, un'ora e un tempo relativo; le storie `FormatoStatiUniti` e `LinguaETedesco` le fissano su un formato diverso.

I test non confrontano stringhe prese dal browser, per una ragione pratica: Intl usa spazi non separabili, e il simbolo dell'euro segue uno spazio che non è quello di una tastiera. `formati.test.mjs` normalizza gli spazi prima del confronto, e verifica i valori che contano: il separatore, la posizione del simbolo, la forma della data, la lettura dei numeri e delle date.

I test girano con `node --test`, senza nuove dipendenze: Node legge direttamente il file TypeScript, come fa il controllo dei dizionari. Il repository non aggiunge una libreria di test: la regola 7 chiede di confermarla con l'utente, e per questi controlli non serve.

Un limite dei test: verificano le funzioni, non la resa nel browser. Il controllo di Storybook (`build:storybook`) dice che le storie compilano, ma non che il selettore di formato sia visibile e leggibile. Quello si verifica aprendo il catalogo, come per ogni storia nuova.

## Controlli

`npm run check:formati` esegue due cose. La prima cerca nei file del design system e dell'applicazione l'uso di `Intl.` e i codici di lingua scritti a mano, e segnala ogni riga con il file e il numero di riga. La seconda esegue i test. Entrambe sono dentro `npm run check`, dopo il controllo dei dizionari.

Il controllo non è perfetto. Cerca un testo, non un significato: una stringa `'it-IT'` dentro un commento viene segnalata, e un formato costruito a pezzi (`'it' + '-IT'`) passa. Il controllo serve a fermare le abitudini, non a dimostrare che il codice è corretto. Per quello c'è il test e c'è la revisione.

## Regole per l'AI

Un assistente AI che scrive un'interfaccia tende a scrivere `toFixed(2)` per un importo, `new Date(testo)` per una data digitata, e `'it-IT'` per la regione. Sono tre abitudini diverse, e tutte e tre rompono il sistema. Il `CLAUDE.md` del repository ha ora una regola per i formati, la numero 17:

> Numeri, importi, percentuali, date e ore si formattano e si leggono solo con le funzioni di `src/i18n/formati.ts` (`useFormati()`), mai con `Intl` né con codici di lingua scritti a mano (`'it-IT'`). La lingua dei testi e il formato dell'utente sono due scelte separate: non si deduce uno dall'altro. Un numero o una data digitati dall'utente si leggono con `leggiNumero` o `leggiData`, non con `parseFloat` o `new Date(testo)`.

Ogni parte della regola risponde a un errore visto nel capitolo. Il divieto di `Intl` diretto evita i formati fissi sparsi nel codice. La separazione tra lingua e formato evita di dedurre le date dall'inglese. La lettura con `leggiNumero` evita che `1.234,5` diventi `1.2345`, cioè il numero sbagliato di un fattore mille.

Il prompt di esempio nel repository chiede una tabella con importi e date nel formato dell'utente. È in `ai/prompt-di-esempio.md`, e dice all'assistente di passare dai formattatori senza scrivere le regioni a mano.

Una nota sulla versione attiva: la regola 17 vale dalla versione attiva che contiene `formati.ts`. Il `CLAUDE.md` indica ancora la versione del capitolo 15, che non ha questo modulo, e spostare la versione attiva è una decisione che il repository rimanda a chi pubblica il capitolo successivo.

## Sezioni di chiusura

### Il repository dopo questo capitolo

Il repository ha una nuova versione, `design-system/capitolo-11/`, copia della versione del capitolo 10 con il modulo dei formati. Cambia poco per chi usa i componenti: `Table` ordina con la regione corrente, e `Table.stories.tsx` e `example-app/main.tsx` formattano gli importi con `useFormati()` invece di `Intl`. Nessun componente nuovo, nessuna dipendenza nuova.

Il modulo nuovo è `src/i18n/formati.ts`. I provider e gli hook stanno in `src/i18n/index.tsx`, e il controllo in `src/i18n/controlla-formati.mjs`. Le figure del capitolo sono in `book/images/51-…` e `52-…`.

### Prova

Dalla cartella `design-system/capitolo-11/`:

```powershell
npm install
npm run check:formati
npm run storybook
```

Nel catalogo apri `Traduzioni/Formati`. Con il selettore Lingua su inglese e Formato su `de-DE`, la data deve comparire come `13.12.2026`, e il numero con la virgola. Poi cambia Formato su `en-US`: la data diventa `Dec 13, 2026` e l'ora `05:05 PM`, mentre i testi restano in inglese.

### Errori tipici

- **Un `Intl.NumberFormat('it-IT')` nel componente.** Il formato è fissato nel codice, e cambiare regione richiede di cercarlo. Usa `useFormati()`, o passa il formattatore come proprietà se il componente non sta sotto un provider.
- **Una data ordinata come testo.** Funziona finché le date sono nello stesso anno e nello stesso formato. Ordina il valore `Date`, come fa `confronta`.
- **Un importo salvato come testo formattato.** `"1.120,00 €"` non si somma, non si confronta e non si legge in un'altra regione. Salva `1120` e la valuta.
- **`parseFloat` su un input italiano.** `parseFloat('1.234,5')` vale `1.234`, senza errore: un numero sbagliato di un fattore mille che nessun controllo segnala. Usa `leggiNumero`.
- **Il formato scelto dalla lingua.** Un codice `en` che porta con sé date americane: la lingua non dice il formato, e il provider serve proprio a separarli.
- **Il tempo relativo in una pagina aperta a lungo.** "Oggi" resta "oggi" finché la pagina non si ridisegna. Ricalcolalo a intervalli, o mostra la data esatta.

### Domande frequenti

**Perché `1.5` in italiano è rifiutato e non letto come 1,5?** Perché il sistema non può sapere se chi scrive intende 1,5 o 15. Un messaggio di errore con un esempio è meglio di un importo sbagliato.

**Posso avere il formato dell'utente senza il provider?** Sì: `creaFormatori(preferenzeDi('en-US'))` dà i formattatori fuori da React, per esempio in un'esportazione o in uno script. Dentro un componente, il provider è la strada giusta, perché tiene le preferenze in un solo punto.

**Perché la valuta non è nel formato?** Perché la valuta è del dato. Un ordine in dollari resta in dollari anche per un utente italiano. Il formato dice come si scrive quel dollaro.

**Serve una libreria per le date?** Non in questo capitolo. `Intl` copre la formattazione, la lettura con le regole della regione e il tempo relativo. Una libreria di date diventa utile per i calcoli, come i fusi orari e le ricorrenze, che sono il tema del capitolo 13.

### Verifica

- Ogni data, ora, importo e numero del componente passa da `useFormati()` o da `formati.ts`.
- Nessun codice di regione è scritto a mano fuori dal modulo, se non come valore predefinito.
- Gli importi sono salvati come numero e valuta, mai come testo.
- Un numero digitato si legge con `leggiNumero` e un valore non valido mostra un errore con un esempio.
- `Table` ordina per valore per numeri e date, e per regione per i testi.
- `npm run check:formati` passa.

### Esercizio

Aggiungi una colonna "Consegna" alla tabella degli ordini, con una data per riga. Mostrala in formato `medio`, e quando la data è entro sei giorni mostrala come tempo relativo. Ordina la colonna per data, non per testo, e verifica che la tabella funzioni con `Lingua` su tedesco e `Formato` su `en-US`. Poi aggiungi un test in `formati.test.mjs` per la data che attraversa l'anno (28 dicembre - 3 gennaio): che cosa stampa `intervallo`?

### Riepilogo

- Lingua e formato sono due scelte separate, con due provider separati: `LinguaProvider` e `FormatoProvider`.
- Le preferenze di formato sono regione, ore, valuta e primo giorno; si scelgono in un ordine preciso e non si salvano dal browser.
- Numeri, importi, date e ore passano da `formati.ts`, che usa Intl e non scrive i formati a mano.
- Gli importi si salvano come numero e valuta; le date e i numeri digitati si leggono con la regione dell'utente, e quando non si leggono si rifiutano.
- Il tempo relativo vale per la settimana; oltre, la data.
- L'ordinamento segue il valore per numeri e date, e la regione per i testi.
- `npm run check:formati` controlla l'uso di Intl e i test dei formati.
