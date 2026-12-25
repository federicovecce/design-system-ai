<!--
Livello: intermedio
Dipendenze: capitolo 10
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 11: formati e preferenze dell'utente

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai separare la lingua dal formato, raccogliere le preferenze dell'utente e formattare e leggere numeri, importi e date secondo la regione.

Il capitolo 10 ha legato tutto alla lingua: scelto l'italiano, anche date, numeri e valute escono in formato italiano. Nelle applicazioni enterprise non basta. Chi lavora in inglese da Milano vuole i testi in inglese, ma le date con il giorno prima del mese, la virgola decimale e le ore su 24. Chi lavora in italiano a New York vuole il contrario. Questo capitolo separa la lingua dal formato, raccoglie le preferenze dell'utente in un solo punto e porta nel design system le funzioni che formattano e quelle che leggono ciò che l'utente digita.

Versione del design system: `design-system/capitolo-11/`.

![Due scelte separate, lingua e formato, che entrano nella stessa schermata: la lingua decide i testi, il formato decide numeri, date e ore](images/11-01-lingua-e-formato-due-scelte.svg)

*Figura 11.1: la lingua decide i testi, il formato decide numeri, date e ore; il dato resta in forma neutra.*

## Lingua e formato sono due scelte

La lingua decide le parole: "Ordini aperti", "Importo", "Data". Il formato decide come si scrivono i dati: il separatore dei decimali, quello delle migliaia, l'ordine di giorno e mese, le ore su 12 o su 24, il simbolo della valuta e la posizione del simbolo. Sono due decisioni diverse, e spesso prese da persone diverse.

Il caso più comune è una persona che lavora in una lingua e vive in un altro paese. Una consulente svizzera che legge l'applicazione in inglese, ma vuole i numeri come li scrive a Zurigo. Un'impiegata di Vienna che usa l'applicazione in tedesco e vuole le date in formato austriaco. Il secondo caso è l'azienda: un gruppo che impone un formato unico a tutti i dipendenti, anche quando la lingua cambia da una filiale all'altra.

Nel capitolo 10 questo non era possibile. Un solo valore, `Lingua`, guidava i testi e i formati insieme: scegliere l'inglese voleva dire date americane, e non c'era modo di tenere l'inglese con le date italiane. Il design system ora ha due contesti separati:

- `LinguaProvider` decide i testi, presi dai dizionari in `src/i18n/messaggi.ts`;
- `FormatoProvider` decide regione, ore, valuta e primo giorno della settimana, con i valori in `src/i18n/formati.ts`.

Chi decide che cosa, in sintesi:

| Che cosa | Lo decide |
| --- | --- |
| testi e plurali | la lingua |
| il numero dentro un plurale ("12.345 ordini") | il formato: con un `FormatoProvider`, `plurale` scrive il numero con la regione dell'utente |
| numeri, importi, date, nomi dei mesi, tempo relativo, ordinamento | la regione |
| ore su 12 o 24, valuta, primo giorno della settimana | la preferenza, con la regione come valore predefinito |
| fuso orario | la preferenza, solo per gli istanti (capitolo 13) |

*Tabella 11.1: che cosa decide la lingua, la regione e la preferenza.*

La tabella fa emergere un caso che sorprende: una pagina in inglese con il formato `it-IT` mostra il tempo relativo in italiano, "ieri", perché il tempo relativo appartiene alla regione e la regione porta con sé una lingua. La prossima sezione spiega perché.

Il valore di `regione` è un codice di lingua nel formato BCP 47, lo stesso che Intl riceve: una lingua e un paese. `it-IT` è l'italiano dell'Italia, `it-CH` quello della Svizzera, `en-US` l'inglese degli Stati Uniti, `en-GB` quello del Regno Unito, `de-AT` il tedesco dell'Austria. Nel libro si chiama "regione" perché qui serve solo per i formati, ma contiene anche una lingua, e la prossima sezione spiega perché la cosa conta. Il repository supporta quattro regioni (`it-IT`, `en-GB`, `en-US`, `de-DE`), e l'elenco sta in `regioni`. Aggiungerne una significa aggiungere la voce e il suo valore predefinito, non riscrivere i componenti.

### Il formato porta con sé una lingua

Separare lingua e formato ha un costo che conviene dichiarare subito. Con la lingua inglese e il formato `it-IT`, la data in stile `medio` è `13 dic 2026`: il mese abbreviato è in italiano, dentro una pagina in inglese. Dipende dal fatto che il nome del mese fa parte del formato, non del testo, e Intl lo prende dalla lingua del codice di regione.

Ci sono tre modi di trattare il problema, e nessuno è perfetto:

- **Accettarlo.** Chi sceglie un formato italiano di solito legge anche l'italiano, e `dic` non lo confonde. È la scelta del repository.
- **Usare gli stili numerici quando le due lingue sono diverse.** `13/12/2026` non ha parole, e quindi non ha lingua. Costa la leggibilità del mese in lettere, che è il motivo per cui `medio` è il default.
- **Comporre un codice con la lingua dei testi e il paese del formato**, come `en-IT`. Intl lo accetta, ma il risultato dipende dai dati che il browser conosce per quella combinazione: in Node, `en-IT` scrive `13 Dec 2026` ma anche `€1,234.50`, con i separatori inglesi. Il formato italiano dei numeri si perde, ed è proprio quello che l'utente aveva chiesto.

Per questo la preferenza resta un codice intero, e il design system non prova a combinarlo con la lingua dei testi. Se il prodotto vuole i mesi nella lingua dei testi, la strada corretta è lo stile numerico, scelto dalla schermata e non dal formattatore.

## Da dove arrivano le preferenze

Un'applicazione conosce le preferenze dell'utente da tre fonti, e vanno usate in quest'ordine:

1. **La scelta esplicita dell'utente**, fatta nella schermata delle preferenze o nel selettore dell'applicazione. Vince su tutto.
2. **L'impostazione dell'azienda**, quando il dipendente non ha scelto nulla ma l'organizzazione impone un formato. Il profilo aziendale la fornisce al momento dell'accesso.
3. **Il browser**, che dichiara le lingue preferite con `navigator.languages` e il codice che usa per i formati con `Intl.DateTimeFormat().resolvedOptions().locale`. È il punto di partenza più utile, ma è un'ipotesi, e più debole di quanto sembri. Nella maggior parte dei browser quel codice segue la lingua dell'interfaccia del browser, non le impostazioni regionali del sistema operativo: chi ha Chrome in inglese su un Windows configurato per l'Italia riceve di solito `en-US`. Un computer in inglese può appartenere a una persona che vuole le date italiane, e il browser non lo sa.

Il valore del browser va poi ricondotto a una regione supportata. `navigator.languages` può contenere `it-CH`, `en-IE` o solo `fr`, che il repository non supporta. La regola più semplice è cercare la prima regione supportata con la stessa lingua (`it-CH` diventa `it-IT`), e altrimenti usare il valore predefinito dell'azienda. Non è una regola perfetta: un utente svizzero riceverà il punto delle migliaia italiano e non l'apostrofo svizzero. Per questo la scelta esplicita resta la prima fonte, e la schermata delle preferenze deve essere facile da trovare.

Il profilo salvato nell'applicazione contiene la scelta esplicita e l'impostazione aziendale. Il browser non si salva: si legge ogni volta, perché cambia se l'utente cambia computer o sistema. Un caso da evitare è salvare la regione del browser nel profilo come se fosse una scelta: alla prima visita da un computer diverso, le date cambiano senza una ragione visibile.

Per il design system il passaggio conta poco, perché il componente non sa da dove arriva il valore. Il codice che decide la fonte sta nell'applicazione, e il provider riceve il risultato, come riceve la lingua.

## L'elenco delle preferenze

Le preferenze da offrire sono poche. Ogni preferenza in più è una scelta che l'utente deve capire, e un pannello con venti opzioni non viene letto. Nel repository il tipo `Preferenze` ne ha quattro:

| Preferenza | Valori | Esempio |
| --- | --- | --- |
| `regione` | `it-IT`, `en-GB`, `en-US`, `de-DE` | separatori, ordine di data, simbolo della valuta |
| `ora` | `'24'` o `'12'` | 17:05 oppure 5:05 PM |
| `valuta` | codice ISO 4217 | `EUR`, `USD`, `GBP` |
| `primoGiorno` | `'lunedi'` o `'domenica'` | la prima colonna del calendario |

*Tabella 11.2: le preferenze dell'utente e i loro valori.*

Le ore sono una preferenza a parte perché non seguono sempre la regione. Un utente americano che lavora per un'azienda europea può volere tutti i formati degli Stati Uniti ma le ore su 24, che usa già nei turni o negli orari dei voli. Un utente di Londra può volere il contrario, le 12 ore che usa nel parlato. Il codice di lingua può esprimere la stessa scelta con un'estensione Unicode, come `en-GB-u-hc-h23` (ore da 0 a 23) o `de-DE-u-fw-mon` (lunedì come primo giorno). Il repository usa l'opzione `hourCycle` di Intl invece dell'estensione, perché è più leggibile nel codice. Per le ore le due forme danno lo stesso risultato: `de-DE-u-hc-h12` e `hourCycle: 'h12'` scrivono entrambe `5 PM`. L'estensione `-u-fw-` invece cambia solo il primo giorno che `Intl.Locale` restituisce, perché nessun formattatore lo usa.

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

I formattatori disponibili sono `numero`, `importo`, `percentuale`, `compatto`, `data`, `ora`, `intervallo`, `tempoRelativo` e `confronta`. Sono creati una volta per cambio di preferenze, con `useMemo`, e non a ogni riga di una tabella: un `Intl.NumberFormat` creato per ogni cella di mille righe è una spesa inutile. I formattatori che dipendono da un argomento, come `importo` con la sua valuta o `numero` con i suoi decimali, si creano al primo uso e si tengono in memoria dentro `creaFormatori`: una tabella con mille importi in dollari crea un solo formattatore per il dollaro.

La regola è che nessun componente, storia o pagina chiama `Intl` direttamente. Il capitolo 10 aveva già casi così: `Formati.stories.tsx` chiamava `Intl` con la lingua corrente, mentre `Table.stories.tsx` e `example-app/main.tsx` avevano `new Intl.NumberFormat('it-IT', …)` sparsi. Il problema non è il risultato, che era corretto per l'italiano, ma che il codice fissava il formato in più punti: cambiare regione voleva dire trovarli tutti. Il controllo `npm run check:formati` cerca ora quattro cose: l'uso di `Intl.` fuori dal modulo dei formati, i metodi `toLocaleString`, `toLocaleDateString` e `toLocaleTimeString`, che usano Intl di nascosto, i codici di lingua scritti a mano come `'it-IT'`, e `localeCompare`, che ordina i testi fuori dal confronto della regione. Il modulo dei formati e il traduttore (`src/i18n/traduttore.ts`, per il plurale) sono le uniche eccezioni, e sono elencate nel controllo; il capitolo 13 aggiungerà il modulo dei fusi.

Il plurale del traduttore merita una riga. "12.345 ordini aperti" ha un testo, che segue la lingua, e un numero, che segue il formato. Per questo il traduttore esce da `index.tsx` e va in un file suo, `src/i18n/traduttore.ts`, che riceve la lingua e, se c'è, la regione. Dentro un `FormatoProvider`, `useTraduttore()` legge anche la regione, e `plurale` scrive il numero con quella: testi in inglese con il formato italiano danno "12.345 open orders". Senza un `FormatoProvider`, come nel capitolo 10, il numero segue la lingua. Un test in `formati.test.mjs` fissa i tre casi.

Il design system fornisce le funzioni, l'applicazione sceglie le preferenze. Il componente `Table` non sa se l'utente vuole le date americane: riceve un valore `Date` e il formattatore dal contesto. Questo è il confine: il design system dice come si formatta, l'applicazione dice cosa vuole l'utente.

## Numeri e importi

Il separatore decimale e quello delle migliaia non sono gli stessi in tutto il mondo. In italiano si scrive `1.234,56`, in inglese `1,234.56`, nel tedesco della Svizzera `1'234.56` e in francese `1 234,56`, con uno spazio stretto che non va a capo. Intl conosce queste regole, e il codice non deve scriverle. Le regole cambiano anche nel tempo: l'apostrofo svizzero era tipografico (`’`) nelle versioni precedenti dei dati Unicode, ed è diventato quello della tastiera (`'`). Un'applicazione che scrive i separatori a mano resta indietro; una che usa Intl si aggiorna con il browser.

Le sorprese sono reali. In italiano, secondo i dati Unicode che Intl usa, il separatore delle migliaia compare solo da 10.000 in su: `1120,00 €` ma `12.500,00 €`. In tedesco no: `1.120,00 €`. E l'inglese dell'India raggruppa le cifre a due a due dopo le prime tre: `en-IN` scrive `12,34,567.5`. È una regola che pochi conoscono, e che chi scrive i separatori a mano sbaglia di sicuro. Un test del repository la fissa (`it.importo(1120)`): non per controllare Intl, ma per accorgersi se un giorno cambia, come è successo per l'apostrofo svizzero. La regola vale anche per la lettura: `1234,5` e `1.234,5` sono entrambi validi in italiano, e `leggiNumero` li accetta tutti e due.

I decimali fissi servono per gli importi e non per le quantità. Il formattatore `numero(n, decimali)` li accetta; senza decimali, Intl ne mostra al massimo tre. L'arrotondamento è quello di Intl, con la metà arrotondata lontano dallo zero: `numero(2.345, 2)` dà `2,35` in italiano.

Le cifre grandi si accorciano con la notazione compatta: `compatto(1200000)` dà `1,2 Mln` in italiano e `1.2M` in inglese. Utile nei grafici, nelle card di riepilogo, nelle intestazioni di colonna. Non si usa per gli importi che l'utente deve confrontare: 1,2 Mln e 1,25 Mln si confondono.

Le percentuali si passano come frazioni, come fa Intl: `percentuale(0.125)` dà `12,5%`. Chi ha un valore già in percentuale, cioè 12,5, lo divide per cento prima.

### La valuta è del dato, il formato è dell'utente

Un importo ha due proprietà separate: la valuta, che viene dal dato (un ordine in dollari resta in dollari), e il formato, che viene dall'utente (quel dollaro si legge come lo legge chi lo guarda). Per questo `importo(valore, valuta)` accetta la valuta come argomento, e usa la valuta predefinita della preferenza solo se manca.

Lo stesso importo, 1120 euro, si scrive `1120,00 €` per un utente italiano, `€1,120.00` per un utente inglese del Regno Unito (con la valuta EUR) e `1.120,00 €` per uno tedesco. Il valore numerico non cambia, e nel database resta `1120` con la valuta `EUR`. Nessun dato salvato contiene il testo formattato.

Più valute nella stessa tabella sono un caso normale: una colonna con ordini in euro e in dollari. Ogni riga porta la propria valuta, e il formattatore la usa. Il totale per valuta va calcolato per valuta, non sommando euro e dollari.

### Non tutte le valute hanno due decimali

È facile pensare che un importo abbia sempre due decimali. Non è così: lo yen giapponese non ne ha, il dinaro kuwaitiano ne ha tre. `importo(1500, 'JPY')` scrive `1500 JPY` e `importo(1500, 'KWD')` scrive `1500,000 KWD`, perché Intl conosce i decimali di ogni valuta. Per questo `importo` non accetta un numero di decimali: un `toFixed(2)` o un `numero(n, 2)` usati per un importo sono sbagliati appena la valuta cambia.

Lo stesso vale per il simbolo. In italiano un importo in dollari si scrive `38,50 USD`, non `$38,50`: il simbolo `$` è usato da molte valute (dollaro americano, canadese, australiano), e Intl lo mostra solo dove non c'è ambiguità. Per un utente americano un importo in dollari canadesi è `CA$38.50`. Non serve correggerlo: è la regola che evita di confondere due valute diverse con lo stesso segno.

### I calcoli sugli importi

Il formato risolve la scrittura, non i calcoli. In JavaScript `0.1 + 0.2` vale `0.30000000000000004`: `importo` lo scrive come `0,30 €`, e il difetto sparisce dallo schermo, ma resta nel dato. Sommato mille volte, o confrontato con `===`, produce un centesimo di differenza che nessuno sa spiegare.

La regola del design system è semplice: il design system mostra gli importi, non li calcola. Totali, sconti e IVA si calcolano sul server, oppure nell'applicazione con importi in unità minime (centesimi, interi) o con una libreria per i decimali. Questa scelta va presa dal prodotto, e il capitolo la segnala soltanto: il formattatore riceve un numero già giusto.

### Importi negativi

Un importo negativo ha due scritture comuni: con il segno meno (`-$38.50`) e, nei documenti contabili, tra parentesi (`($38.50)`). Intl conosce entrambe, con l'opzione `currencySign: 'accounting'`. Il repository usa solo il segno meno, che si legge in ogni lingua; la forma contabile si aggiunge se un prodotto la chiede, come opzione di `importo`, non come formattatore scritto a mano in una pagina. Alcune regioni, come la Svezia e la Norvegia, scrivono il meno tipografico (`−`, un carattere diverso dal trattino): è un motivo in più per non confrontare a mano il primo carattere di un importo per sapere se è negativo.

### In tabella

Un numero in tabella si allinea a destra, con le cifre a larghezza fissa, perché la colonna si legge dall'alto in basso e le virgole devono cadere una sotto l'altra. Il repository lo fa già: la colonna con `align: 'end'` aggiunge la classe `table__cell--num`, che usa le cifre tabulari. Un numero negativo deve restare leggibile anche senza colore: il segno meno c'è, ed è quello che Intl scrive.

L'ordinamento è un caso a parte, e lo tratta la sezione sull'ordinamento.

## Date e ore in visualizzazione

Una data si può scrivere in tre stili, e ognuno ha il suo uso. Nel repository sono `corto`, `medio` ed `esteso`:

- `corto`, come `13/12/26`: per le tabelle dense, dove lo spazio manca. Ma è anche il formato più ambiguo.
- `medio`, come `13 dic 2026`: il default. Non c'è dubbio su giorno e mese, e sta in una colonna.
- `esteso`, come `13 dicembre 2026`: per una scheda di dettaglio, una lettera, un titolo.

Il formato corto è quello che produce più errori, ed è il motivo per cui `03/04/2026` non si legge allo stesso modo ovunque: per un italiano è il 3 aprile, per un americano il 4 marzo. Nessuna tabella dovrebbe lasciare il lettore a indovinare. Se lo spazio è poco, il mese in lettere è più corto di quanto sembri: `13 dic` contro `13/12`, con un solo carattere in più.

Le ore seguono la stessa logica. `ora(d)` scrive `17:05` in 24 ore e `5:05 PM` in 12, e aggiunge i secondi solo se servono: in un log o in una scadenza. In un'interfaccia normale i secondi sono rumore. Nelle 24 ore l'ora ha sempre due cifre (`09:05`), nelle 12 no (`9:05 AM`): sono le abitudini di chi usa l'una o l'altra forma, e la funzione le segue. Attenzione all'AM e al PM: nelle 12 ore il pubblico può non sapere che mezzanotte e mezza è `12:30 AM`. Per una scadenza a mezzanotte la scelta più sicura è evitare l'ora e scrivere il giorno: "entro la fine del 13 dicembre", non "entro le 12:00 AM del 14".

### Il tempo relativo

"Ieri", "domani", "tra 3 giorni" sono più leggibili di una data per le cose recenti: una notifica, l'ultimo accesso, una consegna prevista. `tempoRelativo(d, riferimento)` le produce con `Intl.RelativeTimeFormat`, usando i giorni di calendario e non le ore esatte: la notifica delle 23:50 di ieri è "ieri" anche alle 00:10 di oggi, e non "tra 0 giorni".

Da sette giorni in poi la funzione restituisce la data completa. È una scelta voluta: "tra 40 giorni" costringe chi legge a fare un conto, e la data dice subito di che giorno si tratta. Il limite è scritto nel codice di `tempoRelativo` (oltre sei giorni, la data), e si cambia lì se il prodotto ha esigenze diverse. Con l'opzione `numeric: 'auto'` anche due giorni hanno un nome: "dopodomani" e "l'altro ieri".

Il tempo relativo ha un problema che il formato di data non ha: cambia da solo. Una pagina aperta alle 10 dice "oggi" e alle 18 dice ancora "oggi", ma il giorno dopo quella stessa notifica dice "ieri" solo se la pagina viene ridisegnata. Per le schermate che restano aperte a lungo, il tempo relativo va ricalcolato a intervalli, o accompagnato dalla data esatta al passaggio del mouse.

### Intervalli

Un intervallo si scrive in forma compatta: "03–05 dic 2026" invece di "3 dic 2026 – 5 dic 2026". `intervallo(da, a)` usa `formatRange` di Intl, che sa anche quando i due estremi cadono nello stesso mese o nello stesso anno. Un intervallo che attraversa l'anno resta completo: "28 dic 2026 – 03 gen 2027". La forma cambia molto da una regione all'altra: in inglese britannico lo stesso intervallo di dicembre è "3 – 5 Dec 2026", in tedesco "03.–05.12.2026". È un caso in cui scriverlo a mano porta quasi sempre a un errore.

### Il primo giorno della settimana

Nei calendari il primo giorno cambia con la regione: in Italia è lunedì, negli Stati Uniti domenica. Il repository lo tiene nella preferenza `primoGiorno`, e il formattatore `primo` restituisce il numero di Intl (1 per lunedì, 7 per domenica), pronto per un componente calendario. Il design system non ha ancora un calendario: quando lo avrà, il componente userà questo valore e non deciderà da solo. I valori predefiniti di `preferenzeDi` sono scritti a mano per le quattro regioni. Lo standard li espone con il metodo `getWeekInfo()` di `Intl.Locale`, da Chrome 130, Firefox 153, Safari 17 e Node 24; Node 22 ha solo la vecchia proprietà `weekInfo` (verificato a dicembre 2026 sui dati di MDN e su Node 22.23). Chi lo legge oggi prova entrambe: `locale.getWeekInfo?.() ?? locale.weekInfo`. Per quattro regioni il valore scritto nel codice è più sicuro, e il test lo tiene fermo. Attenzione a una differenza di numerazione: Intl e `primo` contano come ISO, 1 per lunedì e 7 per domenica; `src/date/iso.ts` conta come `getDay()` di JavaScript, 0 per domenica. Da ISO a `getDay()` si passa con `n % 7`, al contrario con `n === 0 ? 7 : n`.

## Leggere ciò che l'utente digita

Il problema inverso è più difficile. Un utente digita `1.234,5` e un altro `1,234.5`: sono lo stesso numero, scritto secondo due convenzioni diverse. Il codice che li riceve deve sapere quale convenzione usa chi scrive, perché la stessa stringa può valere due cose diverse.

Il modo corretto è interpretare il testo secondo il formato dell'utente, e poi salvare il risultato in forma neutra: un numero con il punto decimale, `1234.5`, che il database e le API leggono senza ambiguità. Il formato non va mai salvato nel dato.

`leggiNumero(testo, regione)` fa questo. Ricava i separatori da Intl (`separatoriDi`), e controlla che il testo abbia la forma giusta: un gruppo di migliaia deve avere esattamente tre cifre, e il decimale deve essere quello della regione. Gli spazi, il simbolo della valuta e il meno tipografico sono ammessi, perché un numero incollato da un foglio di calcolo li porta con sé. Il risultato è questo:

| Testo | Regione | Risultato |
| --- | --- | --- |
| `1.234,5` | `it-IT` | `1234.5` |
| `1,234.5` | `en-US` | `1234.5` |
| `1,234.5` | `it-IT` | `null`: non è un numero in italiano |
| `1.234,5` | `en-US` | `null`: il gruppo `,` deve venire prima del decimale `.` |
| `1.5` | `it-IT` | `null`: in italiano il punto è un gruppo di migliaia, e `1.5` non ne ha tre cifre |
| `1.234,50 €` | `it-IT` | `1234.5`: il simbolo della valuta si ignora |
| `1.234` | `it-IT` | `1234` |
| `1.234` | `en-US` | `1.234`: lo stesso testo, un numero mille volte più piccolo |

*Tabella 11.3: come `leggiNumero` interpreta un testo in base alla regione.*

Il caso di `1.5` è il più importante. Un italiano che scrive `1.5` probabilmente intende un valore decimale, ma il sistema non può sapere se intende `1,5` o `15`. La scelta del repository è rifiutare il testo e mostrare un messaggio, non indovinare. Un'applicazione che indovina produce importi sbagliati senza che nessuno se ne accorga.

Le ultime due righe mostrano il limite di questa difesa. `1.234` è un numero valido sia in italiano sia in inglese, e vale due cose diverse: 1234 per un italiano, poco più di uno per un americano. Il testo ha la forma giusta in entrambe le regioni, e nessuna regola sulla forma può rifiutarlo. Succede davvero, per esempio quando un utente con il formato `en-US` incolla un numero copiato da un documento italiano.

La difesa, in questo caso, è nell'interfaccia: il campo mostra il valore letto, riscritto nel formato dell'utente, appena l'utente esce dal campo. Chi ha il formato `en-US` e incolla `1.234` in un campo importo, pensando a milleduecentotrentaquattro dollari, vede comparire `1.23`: la differenza si nota. Per gli importi grandi o per le operazioni che non si annullano, la conferma riepiloga il valore in lettere o con la valuta, prima di salvarlo.

### Testo incollato e cifre diverse

Un numero digitato e un numero incollato non sono la stessa cosa. Chi copia da un foglio di calcolo porta con sé spazi non separabili, a volte un apostrofo come separatore delle migliaia, il segno meno tipografico o il simbolo della valuta. `leggiNumero` toglie gli spazi di ogni tipo, il simbolo e il meno tipografico; l'apostrofo no, perché nessuna delle quattro regioni lo usa. Con una regione svizzera andrebbe aggiunto, e Intl lo direbbe con `separatoriDi`.

Non tutte le regioni scrivono le cifre come in italiano. In arabo egiziano `1234,5` si scrive `١٬٢٣٤٫٥`, con cifre e separatori diversi. Il repository non supporta regioni con cifre non latine, e `leggiNumero` le rifiuterebbe. Se il prodotto le aggiunge, la lettura deve convertire le cifre prima del controllo della forma; per la scrittura, Intl le gestisce già, e un codice come `ar-EG-u-nu-latn` chiede le cifre latine a chi le preferisce. Il capitolo 10 ha trattato le lingue da destra a sinistra; le cifre sono un problema diverso, e un'applicazione può avere l'uno senza l'altro.

![Lo stesso testo letto secondo la regione: 1.234,5 in italiano è 1234,5; 1,234.5 in inglese è lo stesso numero; 1,234.5 in italiano è rifiutato con un messaggio](images/11-02-leggere-numero-due-regioni.svg)

*Figura 11.2: lo stesso testo letto secondo la regione dell'utente: un numero valido, lo stesso numero, oppure un errore.*

Le date digitate seguono la stessa regola. `leggiData(testo, regione)` accetta `gg/mm/aaaa` con punto, barra, trattino o spazio, e ricava l'ordine di giorno e mese da Intl: `03/04/2026` è il 3 aprile in `it-IT` e il 4 marzo in `en-US`. Una data che non esiste, come `31/02/2026`, restituisce `null`: non diventa il 3 marzo, come farebbe `new Date()` con un testo sbagliato.

`leggiData` restituisce un `Date` alla mezzanotte locale, ed è qui che nasce l'errore più comune sulle date: salvarlo con `toISOString()`. In Italia la mezzanotte del 13 dicembre è il 12 dicembre alle 23 in UTC, e `toISOString()` scrive `2026-12-12T23:00:00.000Z`: il giorno salvato è quello prima. Il capitolo 12 tratta la forma neutra delle date e le funzioni per passare dal `Date` al giorno di calendario; qui basta sapere che `leggiData` produce un valore da mostrare o da convertire, non una stringa da salvare.

Il formato accettato è volutamente stretto. Il repository non legge l'anno a due cifre (`13/12/26`), né "3 aprile 2026", né "ieri", e nemmeno la data ISO `2026-12-13` digitata a mano: per quelli serve un selettore di data, che è un componente da proporre, non da inventare nella pagina. Il limite va scritto nel messaggio di errore, con un esempio nel formato dell'utente: "Scrivi la data così: 13/12/2026."

### L'input numerico

Il campo `<input type="number">` sembra la soluzione, ma non lo è per questo problema. Il formato che accetta dipende dal browser e dalla lingua del browser, non dalle preferenze dell'applicazione: uno accetta la virgola, un altro solo il punto, nessuno accetta i separatori delle migliaia. Un utente italiano che scrive `1.234,5` può vedere il campo rifiutare il testo, e il valore letto dal codice è vuoto, senza un messaggio. Il campo numerico ha anche altri difetti per gli importi: la rotella del mouse cambia il valore, e le frecce aumentano di uno. L'attributo `inputmode="decimal"` apre la tastiera numerica sul telefono, ma non cambia il formato accettato.

Per questo il campo di un importo è un campo di testo, con `inputmode="decimal"` e con la lettura del testo al momento giusto. Quando? Mentre l'utente scrive, il valore non va riformattato: cambierebbe il cursore sotto le sue dita. Quando esce dal campo, il testo si normalizza con il formattatore dei numeri, con i decimali della valuta del campo (due per l'euro) e senza simbolo: `12345,5` diventa `12.345,50` e il valore neutro, `12345.5`, va nello stato dell'applicazione. Se l'utente torna nel campo, il testo con i separatori si rilegge senza errori. La valuta non sta nel campo: è un'etichetta accanto, scritta con il formattatore, o nel testo di aiuto, come fa il modulo dell'ordine nell'Appendice C ("Importo in euro"). Così il giro "esci, rientra, rileggi" lavora solo sul numero, e non dipende da come ogni regione scrive il simbolo o il codice della valuta. `leggiNumero` accetta comunque il simbolo, ma per il testo incollato, non per il giro del campo. Se il testo non si legge, il campo mostra l'errore e non cancella ciò che l'utente ha scritto. L'errore, come ogni testo, viene dai dizionari, e contiene un esempio scritto con il formattatore, non a mano: "Scrivi l'importo così: 1234,50", che in italiano, come si è visto, non ha il punto delle migliaia.

Il design system non ha ancora un campo numerico né un campo importo. Il capitolo ne segna la necessità: un componente che gestisce questo ciclo (scrittura, uscita, errore, valore neutro) è più sicuro di dieci pagine che lo reinventano. Ma crearlo senza chiederlo viola la regola 10, e il repository lo lascia da proporre.

## Ordinamento e ricerca

Il capitolo 10 aveva lasciato una nota: la `Table` ordinava il testo con la lingua fissa `'it'`. Un utente in tedesco o in inglese vedeva lo stesso ordine di un italiano, con le lettere accentate nel posto sbagliato. Nel capitolo 11 la tabella usa `confronta` del contesto, e segue la regione corrente.

Il confronto ha tre regole, e le tre vanno rispettate insieme:

- **I numeri si ordinano per valore**, non per testo. Senza questo, `999` viene dopo `1100`, perché il primo carattere è `9`.
- **Le date si ordinano per istante**, non per la stringa formattata. `13/12/2026` non si ordina bene come testo: `01/02/2027` verrebbe prima di `13/12/2026`.
- **I testi si ordinano secondo la regione**, con `Intl.Collator` e `numeric: true`. Così `10` viene dopo `9` anche dentro un testo come "Ordine 10", e `è` cade vicino a `e`, non dopo la `z`.

Il primo e il secondo punto sono quelli che sbagliano più spesso: una colonna di date ordinata come testo sembra funzionare finché le date sono tutte nello stesso anno e nello stesso formato. Il terzo è quello che il capitolo 10 non vedeva.

Il terzo punto ha una scelta nascosta: l'ordine alfabetico dipende dalla lingua, non dal paese. In tedesco la `ä` si ordina con la `a`, in svedese dopo la `z`. Il repository ordina con la regione del formato, perché è l'unico codice completo a disposizione del formattatore; per le quattro regioni supportate il risultato coincide con quello della lingua. Se un giorno il prodotto avrà lo svedese, il collatore dovrà ricevere la lingua dei testi, che è quella in cui l'utente legge i nomi.

Due dettagli completano la regola. Il collatore non usa `sensitivity: 'base'`, che renderebbe `e` ed `è` uguali: con quell'opzione, in una colonna con entrambe le parole l'ordine tra le due dipenderebbe dall'ordine dei dati. Senza, le lettere di base decidono per prime, e a parità di lettere decidono gli accenti e poi le maiuscole, come fa un vocabolario: `perche`, `Perche`, `perché`, `pèrche` escono sempre in quest'ordine, da qualunque ordine partano, e un test lo verifica. Le celle vuote vanno trattate a parte: oggi `confronta` le ordina come testo, e un valore `null` diventa la parola "null". Una tabella con molti campi vuoti deve metterli tutti in fondo, in entrambe le direzioni; il repository non lo fa ancora, ed è un limite da dichiarare nella documentazione della `Table`.

La ricerca segue una regola simile. `normalizzaPerRicerca` toglie gli accenti e le maiuscole prima del confronto, così "perche" trova "perché" e "Muller" trova "Müller". Il confronto avviene sul testo normalizzato da entrambe le parti, non solo sulla ricerca: un nome con l'accento nel database e uno senza devono trovarsi con la stessa query.

La funzione toglie i segni, ma non traslittera. In tedesco la grafia senza dieresi di "Müller" è "Mueller", con la `e`, e "Mueller" non trova "Müller": i due testi normalizzati sono `mueller` e `muller`. Lo stesso vale per la `ß`, che si scrive `ss`. Una ricerca su nomi tedeschi ha bisogno di una regola in più, che sostituisce `ü` con `ue` da entrambe le parti; è una regola della lingua, e va aggiunta solo se il prodotto la richiede, con un test.

Altri casi che la normalizzazione non copre, da conoscere prima di promettere una ricerca "senza accenti": `ł`, `ø`, `đ` e `ß` non cambiano, perché non sono lettere con un accento ma lettere diverse, e "Lodz" non trova "Łódź"; in giapponese toglie il segno che cambia la sillaba, e `ガ` diventa `カ`, un'altra sillaba; in turco la `ı` senza punto non trova la `i`. Per tutti questi serve la traslitterazione, che il capitolo lascia tra le proposte.

Un altro limite va dichiarato: la normalizzazione toglie gli accenti, ma in alcune lingue un accento cambia il significato. In tedesco `schön` e `schon` sono parole diverse, e per quella ricerca va accettato che tornino entrambe. Chi cerca un nome proprio è quasi sempre contento del risultato più ampio; chi cerca un termine tecnico può non esserlo.

## La schermata delle preferenze

Chi cambia lingua o formato deve vedere subito il risultato. Una schermata delle preferenze ben fatta ha tre parti: la scelta della lingua, la scelta del formato, e un'anteprima dal vivo che mostra la stessa data, lo stesso importo e lo stesso numero scritti con le due scelte. L'anteprima serve a capire le conseguenze prima di confermare: una persona che sceglie `en-US` deve vedere che la data cambia da `13 dic 2026` a `Dec 13, 2026` e l'ora da `17:05` a `5:05 PM`.

La scelta deve applicarsi senza ricaricare la pagina: i due provider sono in alto nell'albero dei componenti, e cambiare il valore li ridisegna tutti. Il salvataggio nel profilo avviene dopo la conferma, non a ogni clic, perché un'anteprima che salva a ogni tasto è una trappola: l'utente che prova `de-DE` per curiosità si ritrova con il profilo cambiato.

I nomi delle regioni nel selettore sono testo dell'interfaccia, e vanno nella lingua dei testi. Nel repository l'elenco `regioni` li ha in italiano ("Germania (de-DE)"), scritti nel codice: va bene per la barra di Storybook, che usa chi sviluppa, ma in una schermata per l'utente violerebbe la regola 12. Non servono chiavi nei dizionari: `Intl.DisplayNames` conosce i nomi dei paesi, delle lingue e delle valute in ogni lingua (`DE` è "Germania" in italiano e "Germany" in inglese, `USD` è "US-Dollar" in tedesco). Come ogni uso di Intl, va aggiunto a `formati.ts`, non alla schermata.

Il repository non contiene ancora questa schermata. Va costruita con i componenti esistenti: `Card` per il riquadro, `ComboBox` per la scelta della regione, `Button` per la conferma e per l'annullamento. Il capitolo 15 introdurrà i modelli di schermata, e questa sarà una schermata di modifica. Se manca un componente per un selettore con anteprima, va proposto, non creato.

## Elenchi, unità e nomi

Numeri e date sono i formati più comuni, ma non gli unici. Tre casi compaiono presto in ogni applicazione, e Intl li copre tutti. Il repository non li ha ancora; quando servono, si aggiungono a `formati.ts` con la stessa regola.

- **Gli elenchi.** "Rosso, verde e blu" in italiano, "red, green, and blue" in inglese americano, con la virgola prima della congiunzione. `Intl.ListFormat` li scrive nella regola della lingua, anche con "o" invece di "e". Un elenco unito con `join(', ')` e una `' e '` scritta a mano è un testo nel codice, e sbaglia la punteggiatura in metà delle lingue.
- **Le unità di misura.** `12,5 kg`, `60 miles per hour`, `1 chilometro`: `Intl.NumberFormat` con `style: 'unit'` scrive l'unità nella lingua giusta, abbreviata o per esteso, e con il plurale. Attenzione a non confondere la scrittura con la conversione: Intl scrive le miglia, ma non converte i chilometri in miglia. Il sistema metrico o imperiale è una preferenza in più, che il repository non ha, e che non si deduce dalla regione senza chiederlo.
- **I nomi di paesi, lingue e valute.** `Intl.DisplayNames` li conosce in ogni lingua, come visto per la schermata delle preferenze. È il modo di mostrare "dollari statunitensi" in una nota a piè di tabella senza aggiungere decine di chiavi ai dizionari.

Gli elenchi e i nomi seguono la lingua dei testi, non il formato: sono parole, non dati. È la stessa separazione del resto del capitolo, applicata al confine. Un formattatore di elenchi va quindi creato con la lingua di `LinguaProvider`, e il modulo dei formati deve riceverla.

## Fuori dallo schermo

Le preferenze dell'utente non valgono solo nel browser. Un'applicazione enterprise produce email, PDF, esportazioni e notifiche, e ognuno di questi è scritto altrove, spesso sul server. Se il server formatta una data con il suo formato predefinito, l'utente che ha scelto `en-US` riceve nella mail le date italiane, e la schermata delle preferenze sembra non funzionare.

Le regole sono tre:

- **Le preferenze sono nel profilo, non solo nel browser.** Il server le legge da lì quando scrive una mail o un PDF, e usa le stesse funzioni, o funzioni con gli stessi test. `creaFormatori` non dipende da React, e gira anche in Node.
- **Un documento per una persona usa le sue preferenze.** Una fattura stampata per un cliente usa le preferenze del cliente, non quelle del dipendente che la stampa.
- **Un file per un programma usa la forma neutra.** Un'esportazione che finisce in un altro sistema scrive i numeri con il punto e le date in ISO, e lo dichiara nell'intestazione o nella documentazione.

Il caso difficile è il file CSV aperto in Excel. Excel legge il CSV con le impostazioni del computer: in Italia si aspetta il punto e virgola come separatore di colonna e la virgola come decimale. Un CSV in forma neutra, con la virgola tra le colonne e il punto nei decimali, si apre in una sola colonna, o con le cifre trasformate in date. Non c'è una soluzione che funzioni per tutti: o si producono due esportazioni, una per i programmi e una per le persone, o si esporta in un formato che porta i tipi, come un file Excel vero. In entrambi i casi la scelta va presa e documentata, non lasciata al caso.

Due dettagli del CSV per le persone. Excel riconosce la codifica UTF-8 solo se il file comincia con il BOM, tre byte invisibili (`EF BB BF`): senza, "perché" diventa "perchÃ©". E una cella che comincia con `=`, `+`, `-` o `@` viene letta come una formula: un nome cliente come `=HYPERLINK(...)` diventa un link che nessuno ha scritto. La difesa è anteporre un apostrofo a queste celle, che Excel mostra come testo.

## Accessibilità dei formati

Un lettore di schermo legge ciò che c'è scritto, e alcuni formati si leggono male. `1,2 Mln` può essere letto lettera per lettera; `13 dic` come "13 dic", senza capire che è dicembre. Per i numeri compatti Intl offre la forma lunga (`compactDisplay: 'long'` scrive `1,2 milioni`), adatta quando lo spazio lo permette. Per le date, il capitolo 12 introduce l'elemento `time` con la data in forma ISO nell'attributo `datetime`.

Il tempo relativo ha lo stesso problema in un'altra forma: "ieri" è chiaro a chi legge, ma il valore esatto deve essere raggiungibile anche senza mouse. Un suggerimento che compare solo al passaggio del mouse non basta: la data completa va resa disponibile anche alla tastiera e al lettore di schermo, per esempio come testo nascosto o nell'attributo dell'elemento `time`.

## Nel catalogo e nei test

Il catalogo di Storybook ha ora due selettori nella barra degli strumenti: Lingua, che già esisteva, e Formato, che sceglie la regione. Il valore di Formato arriva a ogni storia dal contesto globale, come quello della lingua, e una storia può fissarlo con `globals`. La storia `Traduzioni/Formati` mostra un ordine al plurale, un numero, un importo, una percentuale, una data, un'ora e un tempo relativo; le storie `FormatoStatiUniti` e `LinguaETedesco` le fissano su un formato diverso.

I test confrontano le stringhe che Intl produce, con un'attenzione: Intl usa spazi non separabili, e il simbolo dell'euro segue uno spazio che non è quello di una tastiera. `formati.test.mjs` normalizza gli spazi prima del confronto, e verifica i valori che contano: il separatore, la posizione del simbolo, la forma della data, la lettura dei numeri e delle date.

Questi test dipendono dai dati di Intl, che cambiano con la versione di Node e del browser. È successo con l'apostrofo svizzero, e può succedere con l'abbreviazione di un mese o con lo spazio prima del simbolo di percentuale. Un test che fallisce dopo un aggiornamento non è per forza un errore del codice: va letto, e se il nuovo formato è giusto, il test si aggiorna. Per i casi in cui conta solo una parte, come il separatore, `formatToParts` permette di verificare quella parte senza dipendere dal resto della stringa. Anche il browser dell'utente può avere dati diversi da quelli di Node: un PDF scritto sul server e una pagina mostrata nel browser possono differire di uno spazio.

I test girano con `node --test`, senza nuove dipendenze: Node legge direttamente il file TypeScript, come fa il controllo dei dizionari. Serve Node 22.18 o successivo, come dichiara `package.json`. Il repository non aggiunge una libreria di test: la regola 7 chiede di confermarla con l'utente, e per questi controlli non serve.

Un limite dei test: verificano le funzioni, non la resa nel browser. Il controllo di Storybook (`build:storybook`) dice che le storie compilano, ma non che il selettore di formato sia visibile e leggibile. Quello si verifica aprendo il catalogo, come per ogni storia nuova.

## Controlli

`npm run check:formati` esegue due cose. La prima cerca nei file del design system e dell'applicazione l'uso di `Intl.` e i codici di lingua scritti a mano, e segnala ogni riga con il file e il numero di riga. La seconda esegue i test. Entrambe sono dentro `npm run check`, dopo il controllo dei dizionari.

Il controllo non è perfetto. Cerca un testo, non un significato: una stringa `'it-IT'` dentro un commento viene segnalata, e un formato costruito a pezzi (`'it' + '-IT'`) passa. Il controllo serve a fermare le abitudini, non a dimostrare che il codice è corretto. Per quello c'è il test e c'è la revisione.

## Regole per l'AI

Un assistente AI che scrive un'interfaccia tende a scrivere `toFixed(2)` per un importo, `new Date(testo)` per una data digitata, e `'it-IT'` per la regione. Sono tre abitudini diverse, e tutte e tre rompono il sistema. Il `CLAUDE.md` del repository ha ora una regola per i formati, la numero 17. In sintesi dice tre cose. Numeri, importi, percentuali, date e ore si formattano e si leggono solo con le funzioni di `src/i18n/formati.ts` (`useFormati()`), mai con `Intl`, con `toLocaleString` o con codici di lingua scritti a mano (`'it-IT'`), e i testi si ordinano con `confronta`. La lingua dei testi e il formato dell'utente sono due scelte separate: non si deduce uno dall'altro. Un numero o una data digitati dall'utente si leggono con `leggiNumero` o `leggiData`, non con `parseFloat` o `new Date(testo)`, e si salvano in forma neutra.

Ogni parte della regola risponde a un errore visto nel capitolo. Il divieto di `Intl` diretto evita i formati fissi sparsi nel codice. La separazione tra lingua e formato evita di dedurre le date dall'inglese. La lettura con `leggiNumero` evita che `1.234,5` diventi `1.234`, cioè il numero sbagliato di un fattore mille.

Il prompt di esempio nel repository chiede una tabella con importi e date nel formato dell'utente. È in `ai/prompt-di-esempio.md`, e dice all'assistente di passare dai formattatori senza scrivere le regioni a mano.

La regola 17 entra in `CLAUDE.md` con questo capitolo, e da qui vale per ogni versione attiva: tutte le versioni successive, fino alla 15, contengono `formati.ts` e il controllo `check:formati`.

## Il repository dopo questo capitolo

Il repository ha una nuova versione, `design-system/capitolo-11/`, copia della versione del capitolo 10 con il modulo dei formati. Cambia poco per chi usa i componenti: `Table` ordina con la regione corrente, e `Table.stories.tsx` e `example-app/main.tsx` formattano gli importi con `useFormati()` invece di `Intl`. Nessun componente nuovo, nessuna dipendenza nuova.

Restano fuori, e il capitolo li segnala come proposte: il campo importo, il calendario, la schermata delle preferenze, gli elenchi, le unità e i nomi con `Intl.DisplayNames`, la traslitterazione per la ricerca in tedesco, le celle vuote in fondo all'ordinamento.

Il modulo nuovo è `src/i18n/formati.ts`. Il traduttore passa in `src/i18n/traduttore.ts`, perché il numero dentro il plurale segue la regione; i provider e gli hook restano in `src/i18n/index.tsx`, e il controllo sta in `src/i18n/controlla-formati.mjs`. Le figure del capitolo sono in `book/images/`, con i nomi che cominciano per `11-`.

## Prova

Dalla cartella `design-system/capitolo-11/`:

```bash
npm ci
npm run check:formati
npm run storybook
```

Nel catalogo apri `Traduzioni/Formati`. Con il selettore Lingua su inglese e Formato su `de-DE`, la data deve comparire come `13.12.2026`, e il numero con la virgola. Poi cambia Formato su `en-US`: la data diventa `Dec 13, 2026` e l'ora `5:05 PM`, mentre i testi restano in inglese. Infine riporta Formato su `it-IT` con la lingua inglese: la data è `13 dic 2026`, con il mese in italiano, come spiega la sezione sul formato che porta con sé una lingua.

## Domande frequenti

**Perché `1.5` in italiano è rifiutato e non letto come 1,5?** Perché il sistema non può sapere se chi scrive intende 1,5 o 15. Un messaggio di errore con un esempio è meglio di un importo sbagliato.

**Posso avere il formato dell'utente senza il provider?** Sì: `creaFormatori(preferenzeDi('en-US'))` dà i formattatori fuori da React, per esempio in un'esportazione o in uno script. Dentro un componente, il provider è la strada giusta, perché tiene le preferenze in un solo punto.

**Perché la valuta non è nel formato?** Perché la valuta è del dato. Un ordine in dollari resta in dollari anche per un utente italiano. Il formato dice come si scrive quel dollaro.

**Perché con la lingua inglese e il formato italiano i mesi sono in italiano?** Perché il nome del mese fa parte del formato, e il formato è un codice intero. Se il prodotto vuole i mesi nella lingua dei testi, usa lo stile numerico della data; comporre un codice come `en-IT` cambia anche i separatori dei numeri.

**Se `1.234` è valido in due regioni, come si evita l'errore?** Non con la lettura, che non può sapere cosa intendeva l'utente, ma con l'interfaccia: il campo riscrive il valore letto nel formato dell'utente, e le operazioni importanti mostrano un riepilogo prima della conferma.

**Serve una libreria per le date?** Non in questo capitolo. `Intl` copre la formattazione, la lettura con le regole della regione e il tempo relativo. I calcoli (giorni lavorativi, fusi orari, ricorrenze) sono il tema dei capitoli 12 e 13, che scelgono poche funzioni proprie al posto di una libreria, e dicono quando la scelta va rifatta.

## Riepilogo

- Lingua e formato sono due scelte separate, con due provider separati: `LinguaProvider` e `FormatoProvider`. Il formato porta con sé i nomi dei mesi della sua lingua.
- Le preferenze di formato sono regione, ore, valuta e primo giorno; si scelgono in un ordine preciso e non si salvano dal browser.
- Numeri, importi, date e ore passano da `formati.ts`, che usa Intl e non scrive i formati a mano.
- Gli importi si salvano come numero e valuta, con i decimali della valuta; il design system li mostra, non li calcola.
- Le date e i numeri digitati si leggono con la regione dell'utente, e quando non si leggono si rifiutano. Quando un testo è valido in due regioni, l'interfaccia mostra il valore letto.
- Il tempo relativo vale per la settimana; oltre, la data.
- L'ordinamento segue il valore per numeri e date, e la regione per i testi.
- Le preferenze valgono anche fuori dallo schermo: nelle mail, nei PDF e nelle esportazioni.
- `npm run check:formati` controlla l'uso di Intl e i test dei formati.

## Errori comuni

- **Un `Intl.NumberFormat('it-IT')` nel componente.** Il formato è fissato nel codice, e cambiare regione richiede di cercarlo. Usa `useFormati()`, o passa il formattatore come proprietà se il componente non sta sotto un provider.
- **Una data ordinata come testo.** Funziona finché le date sono nello stesso anno e nello stesso formato. Ordina il valore `Date`, come fa `confronta`.
- **Un importo salvato come testo formattato.** `"1.120,00 €"` non si somma, non si confronta e non si legge in un'altra regione. Salva `1120` e la valuta.
- **`parseFloat` su un input italiano.** `parseFloat('1.234,5')` vale `1.234`, senza errore: un numero sbagliato di un fattore mille che nessun controllo segnala. Usa `leggiNumero`.
- **Il formato scelto dalla lingua.** Un codice `en` che porta con sé date americane: la lingua non dice il formato, e il provider serve proprio a separarli.
- **Due decimali per ogni importo.** `toFixed(2)` o `numero(n, 2)` sbagliano con lo yen e con il dinaro kuwaitiano. Usa `importo`, che conosce i decimali della valuta.
- **Gli importi calcolati con i numeri decimali di JavaScript.** `0.1 + 0.2` non è `0.3`. Il formato nasconde il difetto, ma il dato resta sbagliato. I calcoli si fanno in centesimi, o sul server.
- **La mail con il formato del server.** Le preferenze valgono per tutto ciò che l'utente legge, non solo per la pagina.
- **`toISOString()` su una data letta da `leggiData`.** In Italia il giorno salvato è quello prima. Il capitolo 12 spiega come salvare un giorno di calendario.
- **Il tempo relativo in una pagina aperta a lungo.** "Oggi" resta "oggi" finché la pagina non si ridisegna. Ricalcolalo a intervalli, o mostra la data esatta.

## Verifica

- Ogni data, ora, importo e numero del componente passa da `useFormati()` o da `formati.ts`.
- Nessun codice di regione è scritto a mano fuori dal modulo, se non come valore predefinito.
- Gli importi sono salvati come numero e valuta, mai come testo.
- Un numero digitato si legge con `leggiNumero` e un valore non valido mostra un errore con un esempio.
- `Table` ordina per valore per numeri e date, e per regione per i testi.
- Nessun importo usa un numero fisso di decimali: i decimali vengono dalla valuta.
- Mail, PDF ed esportazioni per le persone usano le preferenze dell'utente; i file per altri programmi usano la forma neutra.
- `npm run check:formati` passa.

## Esercizio

Aggiungi una colonna "Consegna" alla tabella degli ordini, con una data per riga. Mostrala in formato `medio`, e quando la data è entro sei giorni mostrala come tempo relativo. Ordina la colonna per data, non per testo, e verifica che la tabella funzioni con `Lingua` su tedesco e `Formato` su `en-US`. Poi aggiungi un test in `formati.test.mjs` per la data che attraversa l'anno (28 dicembre – 3 gennaio): che cosa stampa `intervallo`?

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMA-402, la specifica di `Intl`* (TC39), `https://tc39.es/ecma402/`.
