# Capitolo 13: fusi orari

Un'applicazione enterprise ha utenti, clienti e server in posti diversi. Lo stesso istante è le 9:00 a Milano, le 8:00 a Londra e le 3:00 a New York, e ognuno si aspetta di leggere la propria ora. Il capitolo 12 ha distinto il giorno dall'istante: un compleanno è un giorno, la creazione di un ordine è un istante. Questo capitolo si occupa degli istanti: come salvarli, in quale fuso mostrarli, come farli inserire, e che cosa succede due volte l'anno quando cambia l'ora.

Il formato ISO del capitolo 12 è lo stesso anche qui. Un istante si scrive `2026-12-13T08:00:00Z`, con la `Z` che dice "UTC". Per il giorno di calendario e per il formato ISO rimandiamo a [`book/12-date-formato-iso.md`](12-date-formato-iso.md).

Versione del design system: `design-system/capitolo-13/`.

## Lo stesso istante, ore diverse

Una riunione fissata alle 9:00 di Milano è un solo momento. Chi la legge a Londra la vede alle 8:00, e a New York alle 3:00 del mattino. Nessuno sbaglia: ognuno legge lo stesso istante sul proprio orologio. Il problema nasce quando il software dimentica questa differenza.

Gli errori tipici sono due, e vengono quasi sempre dalla stessa abitudine: scrivere l'ora che il server ha in mente.

- **L'ora del server mostrata all'utente.** Il server gira in UTC, o nel fuso del data center. Un ordine creato alle 8:00 UTC appare alle 8:00 a Milano, cioè un'ora prima del vero, e il cliente di New York lo vede alle 8:00 del giorno dopo.
- **L'appuntamento che slitta di un'ora.** Un evento salvato come "alle 9:00 UTC" resta alle 9:00 UTC anche quando in Italia l'ora legale sposta l'orologio. Per Milano diventa le 10:00 da fine marzo, e la riunione di tutti i lunedì scivola senza che nessuno abbia cambiato niente.

Le due cose hanno la stessa radice: l'ora è stata salvata senza il luogo a cui appartiene, o con un luogo sbagliato. La regola che segue la evita.

![Un istante salvato in UTC e letto da tre riquadri: Milano legge le 09:00, Londra le 08:00 e New York le 03:00. Il dato è uno solo; cambia l'orologio con cui lo si legge](images/55-stesso-istante-tre-orologi.svg)

## UTC, scostamento, fuso

Tre parole sono usate come sinonimi e non lo sono.

- **UTC** è il riferimento: l'orologio universale, senza ora legale e senza paesi. Un istante salvato in UTC non cambia mai significato.
- **Lo scostamento** è la differenza da UTC in un istante preciso: `+01:00` vuol dire "un'ora avanti rispetto a UTC". Vale per quel momento, non per un luogo. Un'ora dopo lo scostamento può essere diverso.
- **Il fuso** è il nome di un luogo con le sue regole, per esempio `Europe/Rome`. Dal fuso si ricava lo scostamento per ogni istante, e il fuso sa quando cambia.

La differenza conta perché lo scostamento non basta a descrivere un luogo. Milano a dicembre è `+01:00`; a luglio è `+02:00`. Se si salva `+01:00` per "Milano", a luglio l'appuntamento è sbagliato di un'ora. Chi salva solo lo scostamento salva una fotografia, non la regola.

Il repository lo mostra nel codice. La funzione `scostamentoDi` in `src/date/fusi.ts` riceve un istante e un fuso e restituisce lo scostamento di quel momento:

```ts
scostamentoDi('2026-12-13T08:00:00Z', 'Europe/Rome')  // "+01:00"
scostamentoDi('2026-07-13T08:00:00Z', 'Europe/Rome')  // "+02:00"
```

Il fuso si scrive come nome IANA, con la forma `Continente/Città`. `Europe/Rome` è valido; `Europa/Roma` no, e la funzione `fusoValido` lo dice prima che finisca nei dati.

L'archivio dei fusi non è fissato una volta per tutte. I paesi cambiano le regole (lo hanno fatto diverse volte negli ultimi decenni) e il browser o il runtime ricevono l'aggiornamento con il loro sistema operativo o con la versione del motore. Per questo il design system non copia l'archivio dentro il codice: chiede al runtime con `Intl`, e `fusiDisponibili()` restituisce l'elenco che quel runtime conosce.

## L'ora legale

Due volte l'anno l'orologio di molti paesi cambia. In Italia l'ultima domenica di marzo l'orologio passa dalle 02:00 alle 03:00, e l'ultima domenica di ottobre torna dalle 03:00 alle 02:00. Il giorno del passaggio ha ore strane, e il software deve tenerne conto in tre modi.

**L'ora che non esiste.** Il 29 marzo 2026 alle 02:30 non c'è: l'orologio salta da 02:00 a 03:00. Un campo che accetta "02:30" e lo salva come istante non sa in quale momento collocarlo. Il design system distingue tre casi con `esitoOra`: l'ora è normale, non esiste, o si ripete.

**L'ora che esiste due volte.** Il 25 ottobre 2026 l'orologio torna da 03:00 a 02:00, e le 02:30 si ripetono. Quale delle due intendiamo? La risposta è nel modo di scegliere: `istanteDaOra` con `'prima'` prende la prima occorrenza (00:30 UTC), con `'dopo'` la seconda (01:30 UTC). Va deciso e scritto, non lasciato al caso.

**I giorni di 23 e di 25 ore.** Il 29 marzo ha 23 ore: va da 23:00 UTC del 28 a 22:00 UTC del 29. Il 25 ottobre ne ha 25. Un calcolo che somma 24 ore a un istante sbaglia due giorni l'anno, senza che nessuno se ne accorga.

![Due linee del tempo dell'orologio di Roma. Il 29 marzo le 02:30 non esistono e l'orologio salta alle 03:00. Il 25 ottobre le 02:30 si ripetono, una alle 00:30 UTC e una alle 01:30 UTC](images/56-ora-legale-salto-e-ripetizione.svg)

La differenza tra "tra 24 ore" e "domani alla stessa ora" è la forma più comune dell'errore. Sabato 28 marzo alle 09:00 di Roma, "tra 24 ore" è domenica alle 10:00 di Roma, mentre "domani alla stessa ora" è domenica alle 09:00. Le due frasi dicono cose diverse, e un promemoria deve usare quella che l'utente ha in mente. Il design system ha la seconda:

```ts
stessaOraDomani('2026-03-28T08:00:00Z', 'Europe/Rome')  // "2026-03-29T07:00:00.000Z": domenica alle 09:00
```

Due ultime precisazioni. Il cambio d'ora non è uguale in tutto il mondo: alcuni paesi non lo fanno, altri lo cambiano con date diverse, qualcuno l'ha abolito e poi ripreso. Non si scrive una regola "marzo e ottobre" nel codice: si chiede al fuso. E in alcuni fusi il cambio cade a mezzanotte, e allora il giorno non comincia alle 00:00: `intervalloGiornoNelFuso` usa `istanteDaOraSpostata`, che restituisce il primo istante esistente del giorno.

## Che cosa salvare

La regola di base è semplice: **gli istanti si salvano in UTC e si convertono solo quando si mostrano.** Il database contiene `2026-12-13T08:00:00Z`. Nella schermata Ordini il cliente di Milano vede le 09:00, quello di New York le 03:00. Il valore nei dati è lo stesso per tutti, e questo rende i confronti, gli ordinamenti e i filtri corretti senza pensarci.

Ci sono però dati che non sono istanti.

**Gli eventi futuri nel luogo.** Un appuntamento fissato per "9:00 a Milano il 10 maggio" è scritto da una persona in un luogo. Se si salva solo l'UTC calcolato oggi, e il governo cambia le regole nel frattempo, l'appuntamento si sposta senza ragione. Per questi casi si salvano l'ora locale, il giorno e il fuso: `2026-05-10T09:00` con `Europe/Rome`. Il valore UTC si calcola quando serve, con `istanteDaOra`.

**Gli appuntamenti ricorrenti.** "Ogni lunedì alle 9:00" segue il luogo, non UTC. Un appuntamento ricorrente salvato come lista di istanti UTC si sposta di un'ora due volte l'anno. Salvato come regola (giorno della settimana, ora locale, fuso), resta alle 9:00 di Milano per tutto l'anno. La funzione `prossimeOccorrenze` calcola gli istanti da una regola:

```ts
prossimeOccorrenze({ giornoSettimana: 1, ora: '09:00', fuso: 'Europe/Rome' }, '2026-03-23', 2)
// ["2026-03-23T08:00:00.000Z", "2026-03-30T07:00:00.000Z"]
```

Il lunedì 23 marzo le 09:00 sono le 08:00 UTC, perché l'ora solare non è ancora cambiata. Il lunedì 30 sono le 07:00 UTC. In UTC il valore cambia; nel luogo no.

**Il giorno di calendario non si converte.** Un compleanno, una scadenza di pagamento, un giorno di chiusura sono giorni del calendario, non istanti. Il 13 dicembre è il 13 dicembre a Milano, a Londra e a New York. Convertirlo in un istante significherebbe scegliere un fuso al posto dell'utente, e la scadenza slitterebbe di un giorno per chi sta a ovest. Il capitolo 12 usa per questo il tipo `DataIso`, e il componente `Data` con `tipo: 'giorno'` non mostra mai un'ora.

Il tipo di dato decide la regola. Per questo il componente `Data` riceve `tipo: 'giorno'` oppure `tipo: 'istante'`, e non deduce il comportamento dal valore.

## Quale fuso usare

Non esiste un solo fuso "giusto" per una schermata. Ce ne sono tre, e ognuno risponde a una domanda diversa.

- **Il fuso dell'utente.** Risponde a "quando è successo per me?". Di solito è quello del browser, letto con `fusoDelBrowser()`. Se l'utente ha scelto un fuso nel profilo, è quello del profilo: la preferenza sta accanto alle altre preferenze di formato del capitolo 11.
- **Il fuso dell'evento.** Risponde a "a che ora si svolge?". Il volo Milano–New York parte alle 10:15 di Milano: chi lo legge a New York deve vedere l'ora di Milano, e lo deve sapere. Per questo `Data` accetta `fuso` e `conFuso`.
- **Il fuso dell'azienda.** Risponde a "quando scade?", per chiusure contabili e scadenze fiscali. Un bilancio chiude alla mezzanotte del paese che lo riceve, non a quella di chi lo compila.

La decisione va presa campo per campo, e va scritta nella documentazione del campo. Un campo "Scadenza" senza fuso dichiarato genera discussioni per anni. Per un utente in viaggio, il fuso del browser cambia con la posizione del dispositivo: per una prenotazione conviene il fuso del luogo, non quello del momento.

## Mostrare un'ora

Per mostrare un'ora il design system usa `Intl.DateTimeFormat` con l'opzione `timeZone`. Il formato decide l'aspetto (24 o 12 ore, ordine, separatori), il fuso decide l'orologio. Sono due scelte diverse, e restano separate anche nel codice.

```tsx
<Data tipo="istante" valore="2026-12-13T08:00:00Z" stile="corto" fuso="America/New_York" conFuso />
// mostra "13/12/26, 03:00 GMT-5" in it-IT: il nome breve del fuso lo scrive Intl
```

Il nome del fuso accanto all'ora (`conFuso`) serve quando l'ora appartiene a un altro luogo, e va detto da dove viene: "03:00 GMT-5" dice che è un'ora diversa, "03:00" no. Il nome lo dà Intl nella lingua della regione, quindi per Milano in inverno è "CET". Quando l'ora è del luogo dell'utente, il nome è superfluo e ingombra. Il componente lo lascia fuori per default.

Mostrare due ore è utile in molti casi: un appuntamento in un altro paese, un ordine con la data del cliente e quella del magazzino. La forma più chiara è l'ora dell'evento come primo dato, e tra parentesi quella dell'utente: "09:00 Milano (03:00 New York)". Il design system non impone un ordine; lo decide la schermata, e la regola va scritta una volta.

"Oggi" e "ieri" dipendono dal fuso. Un ordine creato alle 23:30 UTC del 12 dicembre è del 13 per chi sta a Milano, e del 12 per chi sta a New York. Il tempo relativo di `formati.ts` confronta i giorni nel fuso dell'utente, non quelli del server: per questo `tempoRelativo` usa `giornoNelFuso` con il fuso delle preferenze.

## Inserire un'ora

Il campo in cui l'utente scrive un'ora è il punto più delicato. Scrivere "09:00" non dice dove. Tre cose vanno decise e dichiarate:

- **In quale fuso si intende ciò che l'utente scrive.** Di solito è il fuso dell'evento, se c'è, altrimenti quello dell'utente. L'etichetta o il testo di aiuto lo dicono: "Ora di Milano". Un campo che non dichiara il fuso produce un appuntamento sbagliato in silenzio.
- **Che cosa fa il campo con un'ora che non esiste.** Il 29 marzo alle 02:30 a Milano non si può salvare come istante. Il campo segnala l'errore ("Quest'ora non esiste in questo fuso, scegli un altro orario") oppure la sposta con `istanteDaOraSpostata`, dicendolo. La scelta va fatta una volta sola, per tutto il prodotto.
- **Che cosa fa con un'ora ripetuta.** Il 25 ottobre alle 02:30 esistono due istanti. Il campo chiede quale, o sceglie la prima occorrenza con una regola scritta.

Il selettore del fuso è un componente da proporre prima di costruirlo. Un elenco di quattrocento fusi si cerca per città, non per continente: "Milano" deve trovare `Europe/Rome`. Il valore predefinito è il fuso del browser, e il selettore lo mostra in chiaro. Nel repository il selettore non esiste ancora: il capitolo fornisce `fusiDisponibili()` per costruirlo, e la sezione "Errori tipici" dice che cosa evitare nel frattempo.

## Filtri e raggruppamenti

"Ordini di oggi": oggi di chi? Per un manager di Milano, gli ordini di oggi sono quelli creati tra la mezzanotte di Milano e quella successiva. Per un magazzino di New York, sono un intervallo diverso di istanti UTC, di 24 ore o di 23 o 25 il giorno del cambio d'ora.

La regola è tradurre il giorno del fuso in un intervallo di istanti, e mandare al server l'intervallo, non il giorno:

```ts
const { da, a } = intervalloGiornoNelFuso('2026-12-13', 'Europe/Rome')
// da: "2026-12-12T23:00:00.000Z", a: "2026-12-13T23:00:00.000Z"
// filtro sul server: creato >= da AND creato < a
```

Il server non deve conoscere il fuso dell'utente. Riceve due istanti, fa due confronti, e il risultato è corretto anche nei giorni di 23 e 25 ore. Lo stesso vale per i totali per giorno: un report condiviso tra Milano e New York raggruppa per giorno nel fuso del report, scritto nel titolo, non in quello del server.

## Lo strumento

Il repository usa `Intl` e funzioni proprie in `src/date/fusi.ts`. `Intl` sa già fare la parte difficile: conosce l'archivio dei fusi, lo scostamento per ogni istante, i nomi dei fusi nelle lingue, l'ora legale delle regioni. Non sa fare la parte del dominio: calcolare un'ora locale dal suo fuso in modo reversibile, dire se è inesistente o ripetuta, sommare un giorno senza perdere l'ora. Per quello servono le funzioni del capitolo.

`Temporal.ZonedDateTime` è la strada standard per questo lavoro: un oggetto che porta con sé il fuso, senza le acrobazie di `Date`. Il design system non lo usa ancora, per due motivi. Il supporto nei browser e nei runtime non è uniforme per tutti i target del progetto, e una nuova dipendenza va confermata prima di essere aggiunta. Quando la si adotterà, le funzioni di `fusi.ts` resteranno la facciata: chi usa il design system non cambia codice.

Un'avvertenza sulla regola: il design system non deve mai calcolare uno scostamento fisso. Nel codice non si trova `+ 3600000` né `'+01:00'`, e `npm run check:date` lo segnala. Lo scostamento si chiede al fuso per l'istante di cui si ha bisogno.

## La schermata Ordini

La schermata Ordini del capitolo 15, quando sarà ricostruita sopra questa versione, ha una colonna con la data e l'ora di creazione. Il dato è un istante. La colonna mostra l'ora nel fuso dell'utente, con il componente `Data`:

```tsx
<Data tipo="istante" valore={ordine.creato} stile="corto" />
```

Nel dettaglio dell'ordine c'è una seconda riga: l'ora del cliente, nel fuso del cliente, con il nome del fuso. Serve al personale che risponde al telefono: "ha ordinato alle 23:40 da Londra". La riga usa `fuso={ordine.fusoCliente}` e `conFuso`. Il fuso del cliente è un dato dell'ordine, salvato accanto all'istante, perché il fuso del browser del personale non lo dice.

Questo è il punto in cui il capitolo 12 e il capitolo 13 si incontrano. La data della fattura è un giorno (`tipo: 'giorno'`), l'ora della creazione è un istante. Il componente li distingue per il tipo, e il lettore vede la differenza.

## Nel catalogo e nei test

Lo strumento più utile per i fusi è il catalogo di Storybook, che ora ha un selettore Fuso accanto alla Lingua e al Formato. Cambiarlo rende ogni storia di data e ora nel fuso scelto, senza toccare il codice. La storia `Componenti/Data` mostra lo stesso istante con il fuso del browser, con quello di New York e con il nome del fuso.

I test però devono essere fatti in codice, non a occhio. Il file `src/date/fusi.test.mjs` si esegue con `npm run check:fusi` e copre i casi che si rompono:

- lo stesso istante letto in tre fusi, con il giorno che cambia;
- lo scostamento che cambia tra dicembre e luglio;
- l'ora inesistente e l'ora ripetuta del 29 marzo e del 25 ottobre 2026;
- i giorni di 23 e 25 ore;
- la ricorrenza che resta alle 9:00 locali attraverso il cambio d'ora;
- la differenza tra "domani alla stessa ora" e "tra 24 ore".

Il test più importante è quello che fissa il fuso. Un test che passa a Milano e fallisce a New York non è un test: è un'abitudine. Per questo i test passano il fuso esplicitamente, e non si affidano a quello della macchina. Il test di integrazione deve poi girare con il fuso del computer fissato a due valori diversi (per esempio `TZ=Europe/Rome` e `TZ=America/New_York`), perché il browser e il server non stanno sempre nello stesso posto. Il repository non automatizza questa combinazione ancora: la sezione "Prova" dice come farla a mano.

## Regole per l'AI

Un assistente AI che scrive codice con date e ore ripete gli stessi errori: usa `new Date()` e `getHours()`, somma 24 ore, scrive `+01:00`. Le regole del repository rendono esplicito il comportamento atteso. Vanno in `CLAUDE.md`, nella sezione sulle date, e sono queste:

- gli istanti si salvano in UTC; l'ora locale si salva solo con il suo fuso, per gli eventi futuri nel luogo;
- ogni ora mostrata dichiara il suo fuso, o usa quello dell'utente per scelta esplicita;
- non si fanno calcoli con scostamenti fissi, né con `getTimezoneOffset`: si usano `scostamentoDi`, `istanteDaOra` e le altre funzioni di `fusi.ts`;
- l'ora del server non si mostra mai all'utente;
- "domani alla stessa ora" usa `stessaOraDomani`, mai una somma di 24 ore.

Il prompt di esempio è una schermata con appuntamenti tra sedi in fusi diversi. Il testo è in [`ai/prompt-di-esempio.md`](../ai/prompt-di-esempio.md): chiede all'assistente di usare il fuso dell'evento per l'orario, quello dell'utente per il promemoria, e di segnalare le ore che non esistono nel giorno del cambio d'ora.

## Il repository dopo questo capitolo

Dopo questo capitolo il repository ha la cartella `design-system/capitolo-13/`. È la copia del capitolo 12 con il codice dei fusi, il componente `Data` esteso con `fuso` e `conFuso`, il selettore Fuso in Storybook e i test in `src/date/fusi.test.mjs`. Il comando `npm run check` in quella cartella esegue anche `check:fusi`.

Rispetto al capitolo 12 cambiano il modo di mostrare un istante e le funzioni che lo convertono; il tema e i componenti esistenti restano quelli. Le versioni 14 e 15 del design system partono ancora dalla versione del capitolo 10: ricostruirle sopra il capitolo 13 è un lavoro a parte.

## Prova

Per verificare che il capitolo funzioni, si fanno quattro prove.

1. Dalla cartella `design-system/capitolo-13/`, eseguire `npm run check:fusi`. Devono passare tutti e 13 i test.
2. Aprire Storybook con `npm run storybook`, scegliere la storia `Componenti/Data` e il fuso "Milano". Poi scegliere "New York": l'ora deve passare da 09:00 a 03:00 per lo stesso istante.
3. Impostare il fuso del sistema operativo a `Europe/Rome`, poi a `America/New_York`, e rieseguire la storia dell'istante. Il risultato deve restare quello del fuso selezionato in Storybook, non quello del sistema.
4. Chiamare `esitoOra('2026-03-29T02:30', 'Europe/Rome')` e poi `istanteDaOraSpostata` con lo stesso valore: il primo deve dire `inesistente`, il secondo deve restituire `2026-03-29T01:30:00.000Z`. Un campo che accetta un'ora locale deve fare lo stesso controllo prima di salvarla.

## Errori tipici

- **L'ora del server.** `new Date(ordine.creato).getHours()` restituisce l'ora del fuso del server, non quella dell'utente. La regola è usare `Data` con `tipo: 'istante'`.
- **Lo scostamento fisso.** Salvare `+01:00` per un luogo sbaglia da fine marzo a fine ottobre. Salvare il fuso `Europe/Rome` è corretto.
- **Le 24 ore.** Sommare `86_400_000` millisecondi a un istante sbaglia nei giorni del cambio d'ora. Usare `stessaOraDomani` o `aggiungiGiorni` sul giorno del calendario.
- **Il fuso implicito.** Un campo che accetta "09:00" senza dire di quale luogo è l'orario produce appuntamenti sbagliati in silenzio. Dichiararlo nell'etichetta è la prima cosa da fare.
- **I test nel proprio fuso.** Un test che passa solo sul computer di chi lo ha scritto non prova niente. Il fuso va passato esplicitamente.
- **Il filtro sul giorno locale del server.** Filtrare "oggi" con `new Date().toISOString().slice(0, 10)` usa il giorno UTC. Il filtro corretto è l'intervallo `intervalloGiornoNelFuso`.
- **La ricorrenza come lista UTC.** Salvare gli istanti di ogni lunedì come UTC fissa l'orario di un anno e lo sposta di un'ora due volte l'anno. Salvare la regola.

## Domande frequenti

**Perché non salvare tutto in ora locale dell'utente?** Perché l'utente cambia fuso (viaggi, trasferimenti) e il dato ne resterebbe con l'etichetta sbagliata. Un istante in UTC significa lo stesso per tutti; l'ora locale significa qualcosa solo con il suo fuso.

**Lo scostamento non basta davvero?** Basta per un istante, non per un luogo. Per sapere l'ora di Milano tra sei mesi serve sapere che Milano è `Europe/Rome`, cioè la regola, non lo scostamento di oggi.

**Il browser non ha già tutto?** Ha l'orologio del computer e il fuso del sistema. Il fuso del sistema non è quello del cliente, e del cliente non c'è niente nel browser del personale. Il design system legge il fuso del browser come predefinito, e lascia scegliere gli altri.

**Quanto è affidabile `Intl` per l'ora legale?** È affidabile quanto il runtime che lo esegue. Una versione vecchia del motore può avere regole superate; l'aggiornamento arriva con il sistema. Per questo i test del repository fissano le date del 2026, e per i casi lontani nel tempo conviene controllarli con il proprio runtime.

**Serve un selettore di fuso in ogni schermata?** No. Serve dove l'utente deve scegliere un luogo per un evento. Dove il fuso è implicito (la schermata del proprio calendario) non serve, e aggiungerlo confonde.

## Verifica

- Uno stesso istante letto da tre fusi mostra tre ore diverse, e il dato non cambia.
- L'ora inesistente del 29 marzo e quella ripetuta del 25 ottobre sono riconosciute, e la scelta è scritta nel codice.
- Il giorno del cambio d'ora dura 23 o 25 ore, e "domani alla stessa ora" non è "tra 24 ore".
- Un appuntamento ricorrente resta alla stessa ora locale attraverso il cambio d'ora.
- Nel codice non compaiono scostamenti scritti a mano né `getTimezoneOffset`: `npm run check:date` lo conferma.
- `npm run check` nella cartella `design-system/capitolo-13/` termina senza errori.

## Esercizio

Un'azienda con sedi a Milano, Londra e New York organizza una riunione ricorrente ogni martedì alle 15:00 di Milano. La prima è il 17 marzo 2026. Scrivere la regola, calcolare con `prossimeOccorrenze` le prime tre date in UTC, e controllare che la terza, il 31 marzo, valga 13:00 UTC: lì l'ora legale è già in vigore e la regola resta alle 15:00 di Milano.

Poi decidere quale orario scrivere nell'invito per New York. Tra l'8 e il 29 marzo 2026 New York è già in ora legale e Milano no: la riunione alle 15:00 di Milano è alle 10:00 a New York. Il resto dell'anno è alle 9:00, tranne la settimana tra la fine di ottobre e l'inizio di novembre, quando New York torna indietro e Milano no: lì è di nuovo alle 10:00. Chi scrive l'invito ha due scelte: fissare l'orario di Milano e lasciare che New York legga il suo, oppure scrivere le due ore. Quale delle due scegliete, e perché?

## Riepilogo

- Un istante si salva in UTC e si mostra nel fuso di chi guarda o in quello del luogo dell'evento.
- Lo scostamento è il valore di un istante; il fuso è la regola del luogo, e la regola è quella da salvare per gli eventi futuri.
- L'ora legale crea ore che non esistono e ore che si ripetono, e giorni di 23 e 25 ore: vanno gestiti con funzioni dedicate, non con somme di millisecondi.
- Gli appuntamenti ricorrenti si salvano come regola locale, e i giorni del calendario non si convertono.
- Il codice `src/date/fusi.ts` e il componente `Data` danno la forma del capitolo; i test in `src/date/fusi.test.mjs` ne fissano i casi.
