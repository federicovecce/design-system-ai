<!--
Livello: avanzato
Dipendenze: capitoli 11 e 12
Stato: bozza del 23/12/2026 alle ore 10:31, da rivedere
-->
# Capitolo 13: fusi orari

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: avanzato.** Alla fine del capitolo saprai salvare, mostrare e inserire istanti e ore locali in fusi diversi, gestendo l'ora legale.

Un'applicazione enterprise ha utenti, clienti e server in posti diversi. Lo stesso istante è le 9:00 a Milano, le 8:00 a Londra e le 3:00 a New York, e ognuno si aspetta di leggere la propria ora. Il capitolo 12 ha distinto il giorno dall'istante: un compleanno è un giorno, la creazione di un ordine è un istante. Questo capitolo si occupa degli istanti e delle ore locali: come salvarli, in quale fuso mostrarli, come farli inserire, e che cosa succede quando l'orologio di un luogo cambia.

Il formato ISO del capitolo 12 è lo stesso anche qui. Un istante si scrive `2026-12-13T08:00:00Z`, con la `Z` che dice "UTC". Per il giorno di calendario, i tre tipi di data e il formato ISO il riferimento è il capitolo 12.

Versione del design system: `design-system/capitolo-13/`. Parte dalla versione del capitolo 12 e aggiunge il modulo `src/date/fusi.ts`, il fuso tra le preferenze di formato e le proprietà `fuso` e `conFuso` del componente `Data`.

## Lo stesso istante, ore diverse

Una riunione fissata alle 9:00 di Milano è un solo momento. Chi la legge a Londra la vede alle 8:00, e a New York alle 3:00 del mattino. Nessuno sbaglia: ognuno legge lo stesso istante sul proprio orologio. Il problema nasce quando il software dimentica questa differenza.

Gli errori tipici sono due, e vengono quasi sempre dalla stessa abitudine: scrivere l'ora che il server ha in mente.

- **L'ora del server mostrata all'utente.** Il server gira in UTC, o nel fuso del data center. Un ordine creato alle 8:00 UTC appare alle 8:00 a Milano, cioè un'ora prima del vero, e il cliente di New York lo vede alle 8:00, cinque ore dopo il momento in cui per lui è successo.
- **L'appuntamento che slitta di un'ora.** Una riunione fissata alle 9:00 di Milano in dicembre viene salvata come 8:00 UTC. A fine marzo l'Italia passa all'ora legale, le 8:00 UTC diventano le 10:00 di Milano, e la riunione di tutti i lunedì scivola di un'ora senza che nessuno abbia cambiato niente.

Le due cose hanno la stessa radice: l'ora è stata salvata senza il luogo a cui appartiene, o con un luogo sbagliato. Le regole di questo capitolo la evitano.

![Un istante salvato in UTC e letto da tre riquadri: Milano legge le 09:00, Londra le 08:00 e New York le 03:00. Il dato è uno solo; cambia l'orologio con cui lo si legge](images/13-01-stesso-istante-tre-orologi.svg)

*Figura 13.1: un solo istante salvato in UTC, letto con tre orologi: Milano, Londra e New York.*

## UTC, scostamento, fuso

Tre parole sono usate come sinonimi e non lo sono.

- **UTC** è il riferimento: l'orologio universale, senza ora legale e senza paesi. Un istante salvato in UTC non cambia mai significato.
- **Lo scostamento** è la differenza da UTC in un istante preciso: `+01:00` vuol dire "un'ora avanti rispetto a UTC". Vale per quel momento, non per un luogo. Un'ora dopo lo scostamento può essere diverso.
- **Il fuso** è il nome di un luogo con le sue regole, per esempio `Europe/Rome`. Dal fuso si ricava lo scostamento per ogni istante, e il fuso sa quando cambia.

La differenza conta perché lo scostamento non basta a descrivere un luogo. Milano a dicembre è `+01:00`; a luglio è `+02:00`. Se si salva `+01:00` per "Milano", a luglio l'appuntamento è sbagliato di un'ora. Chi salva solo lo scostamento salva una fotografia, non la regola.

Il repository lo mostra nel codice. La funzione `scostamentoDi` in `src/date/fusi.ts` riceve un istante e un fuso e restituisce lo scostamento di quel momento. Negli esempi del capitolo istanti e giorni sono scritti come testo per brevità; nel codice TypeScript passano da `parseIstanteIso` e `comeDataIso`, come nel capitolo 12.

```ts
scostamentoDi('2026-12-13T08:00:00Z', 'Europe/Rome')  // "+01:00"
scostamentoDi('2026-07-13T08:00:00Z', 'Europe/Rome')  // "+02:00"
```

### UTC, GMT e Z

Tre scritture creano confusione. `Z` alla fine di un istante vuol dire scostamento zero: è UTC. GMT è il nome storico dell'ora di Greenwich, e oggi è soprattutto il nome dell'ora solare britannica: il fuso `Europe/London` è GMT d'inverno e BST d'estate, quindi "ora di Londra" e "UTC" coincidono solo per circa cinque mesi l'anno, da fine ottobre a fine marzo. Nel codice e nei dati si scrive UTC; GMT compare solo come testo che `Intl` produce per l'utente ("GMT-5").

### I nomi dei fusi

Il fuso si scrive come nome IANA, con la forma `Continente/Città`. L'archivio IANA (detto anche tz o zoneinfo) è l'elenco pubblico dei fusi e della loro storia, e lo usano i sistemi operativi, i database e i browser.

`Intl` accetta però molto più di quanto il design system voglia nei dati. Accetta `+01:00`, che è uno scostamento fisso; `CET` ed `EST`, che sono sigle; `Etc/GMT+1`, che è un fuso fisso con il segno al contrario (vale UTC−1, per una convenzione dei sistemi Unix); e `europe/rome` in minuscolo. Tutti valori che, salvati, producono errori più tardi. Per questo il repository ha due funzioni:

- `fusoCanonico(testo)` restituisce il nome con cui il fuso si salva, oppure `null`. Rifiuta scostamenti, sigle e fusi fissi, ammette `UTC`, e corregge le maiuscole: `europe/rome` diventa `Europe/Rome`.
- `fusoValido(nome)` dice se il nome è già nella forma con cui si salva. Un valore che arriva da fuori (un'API, un file importato) passa prima da `fusoCanonico`.

```ts
fusoCanonico('europe/rome')    // "Europe/Rome"
fusoCanonico('+01:00')         // null: uno scostamento non è un luogo
fusoCanonico('CET')            // null: una sigla non è un luogo
fusoCanonico('Asia/Calcutta')  // "Asia/Kolkata"
fusoValido('Europa/Roma')      // false
```

L'ultimo esempio mostra un problema meno noto. L'archivio IANA cambia nome ai fusi quando cambia il nome della città: `Europe/Kiev` è diventato `Europe/Kyiv`, `Asia/Calcutta` è diventato `Asia/Kolkata`. I motori JavaScript però seguono gli identificatori del CLDR, che non cambiano mai, e restituiscono il nome vecchio anche quando ricevono quello nuovo: chiedendo `Europe/Kyiv`, Node 22.23 e Chromium 158 rispondono `Europe/Kiev` (verificato a dicembre 2026). Per un'applicazione che mostra il nome del fuso a un utente ucraino non è un dettaglio. Il repository tiene una piccola tabella dei nomi cambiati, e sia `fusoCanonico` sia `fusiDisponibili` restituiscono quello attuale. La tabella copre i nomi più visibili; un nome che manca resta quello del runtime, che è comunque valido. Se un giorno un motore restituirà già il nome attuale, la tabella non farà nulla: non va tolta, perché altri motori possono restare indietro.

### L'archivio cambia

L'archivio dei fusi non è fissato una volta per tutte. I paesi cambiano le regole, e lo fanno spesso: negli ultimi anni il Brasile ha abolito l'ora legale (2019), il Messico anche, per quasi tutto il paese (2022), l'Egitto l'ha ripresa (2023), il Kazakistan ha unificato i suoi fusi (2024), la Groenlandia ha cambiato fuso e poi ha adottato l'ora legale. Ogni volta l'archivio pubblica una versione nuova, e i sistemi la ricevono con i loro aggiornamenti.

Il design system non copia l'archivio dentro il codice: chiede al runtime con `Intl`, e `fusiDisponibili()` restituisce l'elenco che quel runtime conosce. La conseguenza da tenere a mente è che il browser e il server possono avere versioni diverse dell'archivio. Un server aggiornato e un browser vecchio di un anno, per un paese che ha appena cambiato le regole, calcolano due istanti diversi per la stessa ora locale futura. La sezione "Che cosa salvare" spiega perché il dato giusto rende questo problema innocuo.

## L'ora legale

Due volte l'anno l'orologio di molti paesi cambia. In Italia l'ultima domenica di marzo l'orologio passa dalle 02:00 alle 03:00, e l'ultima domenica di ottobre torna dalle 03:00 alle 02:00. Il giorno del passaggio ha ore strane, e il software deve tenerne conto in tre modi.

**L'ora che non esiste.** Il 29 marzo 2026 alle 02:30 non c'è: l'orologio salta da 02:00 a 03:00. Un campo che accetta "02:30" e lo salva come istante non sa in quale momento collocarlo. Il design system distingue tre casi con `esitoOra`: l'ora è normale, non esiste, o si ripete.

**L'ora che esiste due volte.** Il 25 ottobre 2026 l'orologio torna da 03:00 a 02:00, e le 02:30 si ripetono. Quale delle due si intende? La risposta è nel modo di scegliere: `istanteDaOra` con `'prima'` prende la prima occorrenza (00:30 UTC), con `'dopo'` la seconda (01:30 UTC). Va deciso e scritto, non lasciato al caso.

**I giorni di 23 e di 25 ore.** Il 29 marzo ha 23 ore: va da 23:00 UTC del 28 a 22:00 UTC del 29. Il 25 ottobre ne ha 25. Un calcolo che somma 24 ore a un istante sbaglia due giorni l'anno, senza che nessuno se ne accorga.

![Due linee del tempo dell'orologio di Roma. Il 29 marzo le 02:30 non esistono e l'orologio salta alle 03:00. Il 25 ottobre le 02:30 si ripetono, una alle 00:30 UTC e una alle 01:30 UTC](images/13-02-ora-legale-salto-e-ripetizione.svg)

*Figura 13.2: il 29 marzo le 02:30 non esistono; il 25 ottobre esistono due volte, alle 00:30 e alle 01:30 UTC.*

La differenza tra "tra 24 ore" e "domani alla stessa ora" è la forma più comune dell'errore. Sabato 28 marzo alle 09:00 di Roma, "tra 24 ore" è domenica alle 10:00 di Roma, mentre "domani alla stessa ora" è domenica alle 09:00. Le due frasi dicono cose diverse, e un promemoria deve usare quella che l'utente ha in mente. Il design system ha la seconda, che conserva anche secondi e millesimi:

```ts
stessaOraDomani('2026-03-28T08:00:00Z', 'Europe/Rome')  // "2026-03-29T07:00:00.000Z": domenica alle 09:00
```

Le funzioni che trasformano un'ora locale in istante seguono la stessa regola dei calendari (RFC 5545): `istanteDaOraSpostata` sposta in avanti un'ora inesistente di quanto salta l'orologio, quindi le 02:30 del 29 marzo diventano le 03:30, e per un'ora ripetuta prende la prima occorrenza. Non restituisce mai `null`, ed è la scelta giusta per le ricorrenze. `istanteDaOra` invece restituisce `null` per un'ora che non esiste: è la scelta giusta per un campo, dove l'utente va avvisato.

## Il mondo non è l'Italia

Chi scrive codice dall'Italia pensa all'ora legale come a "un'ora in più a fine marzo, un'ora in meno a fine ottobre". Il resto del mondo ha regole diverse, e ognuna rompe un'ipotesi diversa. I test del repository ne fissano alcune, perché sono quelle dove un calcolo scritto pensando all'Italia si rompe.

- **Scostamenti non interi.** L'India è a `+05:30`, il Nepal a `+05:45`, una parte dell'Australia a `+09:30`. Un calcolo che arrotonda all'ora sbaglia di mezz'ora o di tre quarti d'ora.
- **Ora legale di mezz'ora.** L'isola di Lord Howe, in Australia, sposta l'orologio di trenta minuti: d'inverno è `+10:30`, d'estate `+11:00`. Il 4 ottobre 2026 le 02:15 non esistono.
- **L'emisfero sud.** A Sydney l'ora legale va da ottobre ad aprile. Il 5 aprile 2026 le 02:30 si ripetono, mentre in Europa l'ora legale è appena cominciata. Una riunione tra Milano e Sydney cambia distanza quattro volte l'anno, non due.
- **Il cambio a mezzanotte.** In alcuni paesi l'orologio cambiava a mezzanotte: a San Paolo, il 4 novembre 2018, si passava dalle 00:00 alle 01:00, e quel giorno cominciava all'una. Un codice che costruisce "l'inizio del giorno" con `T00:00` trova un'ora che non esiste. `intervalloGiornoNelFuso` usa `istanteDaOraSpostata` e restituisce il primo istante esistente del giorno.
- **Un giorno saltato.** Samoa, a fine 2011, ha spostato la linea del cambio di data: dopo il 29 dicembre è venuto il 31. Il 30 dicembre 2011 a Samoa non esiste, e `intervalloGiornoNelFuso` restituisce un intervallo di durata zero, in cui nessun ordine può cadere.
- **Regole che non seguono le stagioni.** Il Marocco è a `+01:00` per quasi tutto l'anno, ma torna a `+00:00` durante il Ramadan, che ogni anno cade in un periodo diverso. Nessuna regola "marzo e ottobre" lo descrive.
- **Le ore medie del luogo.** Prima che i fusi esistessero, ogni città aveva la sua ora, con i secondi: Roma era `+00:49:56`. Lo scostamento scritto come RFC 3339 non ha i secondi, e `scostamentoDi` lo arrotonda a `+00:50`. Riguarda solo date storiche, ma un archivio di documenti ottocenteschi ci finisce dentro.

La lezione è una sola: non si scrive una regola sull'ora nel codice. Si chiede al fuso, per l'istante che serve.

## Che cosa salvare

La regola di base è semplice: **gli istanti si salvano in UTC e si convertono solo quando si mostrano.** Il database contiene `2026-12-13T08:00:00Z`. Nella schermata Ordini il cliente di Milano vede le 09:00, quello di New York le 03:00. Il valore nei dati è lo stesso per tutti, e questo rende i confronti, gli ordinamenti e i filtri corretti senza pensarci.

Ci sono però dati che non sono istanti.

**Gli eventi futuri nel luogo.** Un appuntamento fissato per "9:00 a Milano il 10 maggio" è scritto da una persona in un luogo. Se si salva solo l'UTC calcolato oggi, e il governo cambia le regole nel frattempo, l'appuntamento si sposta senza ragione. Per questi casi si salvano l'ora locale e il fuso: `2026-05-10T09:00` (il tipo `DataOraLocale` del capitolo 12) con `Europe/Rome`. Il valore UTC si calcola quando serve, con `istanteDaOra`, e si ricalcola se l'archivio cambia.

Questa è anche la risposta al problema degli archivi diversi tra browser e server. Se il dato è l'ora locale con il fuso, l'errore di un archivio vecchio resta nel calcolo di un istante, che si rifà; non entra nei dati.

**Gli appuntamenti ricorrenti.** "Ogni lunedì alle 9:00" segue il luogo, non UTC. Un appuntamento ricorrente salvato come lista di istanti UTC si sposta di un'ora due volte l'anno. Salvato come regola (giorno della settimana, ora locale, fuso), resta alle 9:00 di Milano per tutto l'anno. La funzione `prossimeOccorrenze` calcola gli istanti da una regola:

```ts
prossimeOccorrenze({ giornoSettimana: 1, ora: '09:00', fuso: 'Europe/Rome' }, '2026-03-23', 2)
// ["2026-03-23T08:00:00.000Z", "2026-03-30T07:00:00.000Z"]
```

Il lunedì 23 marzo le 09:00 sono le 08:00 UTC, perché l'ora legale non è ancora cominciata. Il lunedì 30 sono le 07:00 UTC. In UTC il valore cambia; nel luogo no.

La funzione controlla la regola prima di calcolare: un'ora scritta `9:00`, un fuso `Europa/Roma` o un giorno `7` vengono rifiutati con un messaggio che dice che cosa non va nella regola. È una scelta deliberata: senza il controllo l'errore uscirebbe dall'interno, con un messaggio su un'ora costruita dalla funzione, che chi ha scritto la regola non riconosce. La regola del repository copre solo la ricorrenza settimanale, senza data di fine e senza eccezioni. Un calendario vero ne ha bisogno, e il formato da imitare è quello di RFC 5545 (`RRULE`), che le prevede.

**Il giorno di calendario non si converte.** Un compleanno, una scadenza di pagamento, un giorno di chiusura sono giorni del calendario, non istanti. Il 13 dicembre è il 13 dicembre a Milano, a Londra e a New York. Convertirlo in un istante significherebbe scegliere un fuso al posto dell'utente, e la scadenza slitterebbe di un giorno per chi sta a ovest. Il capitolo 12 usa per questo il tipo `DataIso`, e il componente `Data` con `tipo: 'giorno'` non mostra mai un'ora.

Il tipo di dato decide la regola. Per questo il componente `Data` riceve `tipo: 'giorno'`, `'istante'` oppure `'locale'`, e non deduce il comportamento dal valore. Il fuso delle preferenze vale solo per gli istanti: un giorno e una data e ora locali si mostrano come sono scritti, in qualunque fuso l'utente abbia scelto.

### Nel database

I tipi del database seguono la stessa distinzione, ma i loro nomi ingannano.

- In PostgreSQL `timestamptz` ("con fuso") non salva il fuso: converte in UTC all'ingresso, usando lo scostamento del valore o il fuso della sessione, e salva l'istante. È il tipo giusto per gli istanti. `timestamp` ("senza fuso") salva l'orologio così com'è scritto: è il tipo per la `DataOraLocale`, e accanto serve una colonna con il fuso.
- In MySQL `TIMESTAMP` converte dal fuso della sessione a UTC e ha un limite al 2038; `DATETIME` salva l'orologio senza conversioni. Il fuso della sessione decide che cosa entra, e va fissato a UTC nella connessione.
- In SQL Server `datetimeoffset` salva l'istante con lo scostamento, ma non il fuso: per un evento futuro non basta, per la ragione vista sopra.

Per un evento futuro nel luogo, il disegno che regge è: l'ora locale (`timestamp` o `DATETIME`), il fuso (testo, scritto da `fusoCanonico`) e, se serve per i filtri, l'istante calcolato in una colonna derivata, ricalcolata quando l'archivio dei fusi cambia. La colonna derivata è comoda per cercare; il dato vero sono le prime due.

### Nelle API

All'ingresso un'API può ricevere istanti con qualunque scostamento: `2026-12-13T09:00:00+01:00` e `2026-12-13T08:00:00Z` sono lo stesso istante. Il server li riconosce con `parseIstanteIso` e li salva in UTC. Lo scostamento che il client ha mandato non dice il fuso: `+01:00` può essere Roma, Parigi o Lagos. Se il fuso serve, si manda in un campo a parte, con il nome IANA.

Per il caso dell'evento futuro esiste un formato standard che tiene insieme le due cose: RFC 9557, del 2024, aggiunge a RFC 3339 il fuso tra parentesi quadre, `2026-05-10T09:00:00+02:00[Europe/Rome]`. È il formato che usa `Temporal` (capitolo 12). Il repository non lo legge ancora; è la strada da seguire quando un'API lo propone.

## Quale fuso usare

Non esiste un solo fuso "giusto" per una schermata. Ce ne sono tre, e ognuno risponde a una domanda diversa.

- **Il fuso dell'utente.** Risponde a "quando è successo per me?". Di solito è quello del browser, letto con `fusoDelBrowser()`. Se l'utente ha scelto un fuso nel profilo, è quello del profilo: la preferenza sta accanto alle altre preferenze di formato del capitolo 11, e si passa a `FormatoProvider` con la proprietà `fuso`.
- **Il fuso dell'evento.** Risponde a "a che ora si svolge?". Il volo Milano–New York parte alle 10:15 di Milano: chi lo legge a New York deve vedere l'ora di Milano, e lo deve sapere. Per questo `Data` accetta `fuso` e `conFuso`.
- **Il fuso dell'azienda.** Risponde a "quando scade?", per chiusure contabili e scadenze fiscali. Un bilancio chiude alla mezzanotte del paese che lo riceve, non a quella di chi lo compila.

La decisione va presa campo per campo, e va scritta nella documentazione del campo. Un campo "Scadenza" senza fuso dichiarato genera discussioni per anni.

### L'utente che viaggia

Il fuso del browser cambia con la posizione del dispositivo. Un utente di Milano in trasferta a New York apre l'applicazione e vede tutte le ore spostate di sei ore. È quello che vuole? Dipende dalla schermata. Per "quando è arrivato questo messaggio" sì: vuole il suo orologio di adesso. Per il calendario delle riunioni a Milano no: vuole l'ora del luogo della riunione.

Due regole tengono il caso sotto controllo. La prima: un fuso scelto nel profilo prevale su quello del browser, e la schermata delle preferenze mostra entrambi quando sono diversi ("Il fuso del profilo è Roma; questo dispositivo è a New York"). La seconda: per le prenotazioni e gli eventi conta il fuso dell'evento, non quello del momento. Il design system non decide per l'applicazione se avvisare l'utente quando i due fusi divergono; la scelta va scritta, come tutte quelle di questo capitolo.

## Mostrare un'ora

Per mostrare un'ora il design system usa i formattatori di `formati.ts`, che passano a `Intl.DateTimeFormat` l'opzione `timeZone`. Il formato decide l'aspetto (24 o 12 ore, ordine, separatori), il fuso decide l'orologio. Sono due scelte diverse, e restano separate anche nel codice: `data`, `ora` e `dataOra` ricevono il fuso come ultimo parametro, e senza fuso usano quello delle preferenze.

```tsx
// ordine.creato è l'istante 2026-12-13T08:00:00Z
<Data tipo="istante" valore={ordine.creato} stile="corto" fuso="America/New_York" conFuso />
// mostra "13/12/26, 03:00 GMT-5" in it-IT: il nome breve del fuso lo scrive Intl
```

Una nota sul codice. Il capitolo 12 chiede di non comporre data e ora concatenando testi, e `dataOra` le produce con un formattatore solo. Il nome del fuso fa eccezione, per un limite di `Intl`: l'opzione `timeZoneName` non si combina con `dateStyle` e `timeStyle`, e il formattatore lancia un errore. Il componente chiede il nome a parte, con `nomeFuso`, e lo aggiunge dopo la data e l'ora. In tutte le regioni del repository il nome del fuso va in fondo, quindi il risultato è corretto; per una regione che lo volesse altrove, la strada è comporre le parti con `formatToParts`.

### Il nome del fuso

Il nome del fuso accanto all'ora (`conFuso`) serve quando l'ora appartiene a un altro luogo, e va detto da dove viene: "03:00 GMT-5" dice che è un'ora diversa, "03:00" no. Quando l'ora è del fuso dell'utente, il nome nel valore è superfluo e ingombra: il componente lo lascia fuori se non si passa `conFuso`, e il fuso si dichiara una volta sola, nell'etichetta della colonna o del campo ("Creato (ora di Roma)").

`Intl` conosce quattro forme del nome, e `nomeFuso` le offre tutte:

| Forma | en-US, Chicago a dicembre | it-IT, Chicago a dicembre |
| --- | --- | --- |
| `breve` (predefinita) | CST | GMT-6 |
| `generico` | CT | Ora Chicago |
| `lungo` | Central Standard Time | Ora standard centrale USA |
| `scostamento` | GMT-6 | GMT-6 |

*Tabella 13.1: le quattro forme del nome di un fuso.*

La forma breve ha due difetti. È ambigua: CST è l'ora centrale americana, quella di Cuba e quella della Cina. E dipende dalla regione: in italiano `Intl` ha la sigla per Roma ("CET") ma non per Chicago, e scrive lo scostamento. Per un'ora di un luogo lontano, la forma lunga o quella generica sono più chiare. Oggi `Data` usa la forma breve; aggiungere una proprietà per scegliere la forma è una modifica del contratto del componente, e va proposta prima di farla.

### Due ore nella stessa riga, e il giorno che cambia

Mostrare due ore è utile in molti casi: un appuntamento in un altro paese, un ordine con l'ora del cliente e quella del magazzino. La forma più chiara è l'ora dell'evento come primo dato, e tra parentesi quella dell'utente: "09:00 Milano (03:00 New York)". Il design system non impone un ordine; lo decide la schermata, e la regola va scritta una volta.

Quando le due ore cadono in giorni diversi, la seconda va segnata. Un evento alle 15:30 UTC del 13 dicembre è alle 16:30 a Milano e alle 00:30 del 14 a Tokyo. Scrivere "16:30 Milano (00:30 Tokyo)" fa capire a chi sta a Tokyo che è la notte tra il 13 e il 14, oppure la notte tra il 12 e il 13? La convenzione dei voli risolve: "00:30 (+1)", cioè il giorno dopo. Il giorno si ricava confrontando `giornoNelFuso` nei due fusi, con `differenzaGiorni`. Il componente `Data` non mostra ancora l'indicatore: è un'aggiunta da proporre, con il testo dell'indicatore nelle tre lingue in `messaggi.ts`.

### "Oggi", "ieri" e il tempo relativo

"Oggi" e "ieri" dipendono dal fuso. Un ordine creato alle 23:30 UTC del 12 dicembre è del 13 per chi sta a Milano, e del 12 per chi sta a New York. Il tempo relativo di `formati.ts` confronta i giorni nel fuso dell'utente, non quelli del server: per questo `tempoRelativo` usa `giornoNelFuso` con il fuso delle preferenze.

### Accessibilità

Un lettore di schermo legge le sigle una lettera alla volta: "GMT-5" diventa "G M T meno cinque", "CET" diventa "C E T". Per un'ora del fuso dell'utente il problema non c'è, perché il nome non si mostra. Per un'ora di un altro luogo, la forma lunga ("Ora standard orientale USA") si ascolta meglio della sigla. L'elemento `time` del capitolo 12 non aiuta: il lettore legge il testo, non l'attributo `datetime`. Il testo è quello che conta.

## Inserire un'ora

Il campo in cui l'utente scrive un'ora è il punto più delicato. Scrivere "09:00" non dice dove. Il repository non ha ancora un componente per inserire data e ora con il fuso, e non va costruito senza proporlo: questa sezione ne descrive il contratto, cioè che cosa deve fare chi lo costruirà.

- **Il fuso è dichiarato.** Di solito è il fuso dell'evento, se c'è, altrimenti quello dell'utente. L'etichetta o il testo di aiuto lo dicono: "Ora di Milano". Un campo che non dichiara il fuso produce un appuntamento sbagliato in silenzio.
- **Il valore è una data e ora locale con il fuso.** Il campo restituisce `2026-05-10T09:00` con `Europe/Rome`, non un istante: l'istante lo calcola chi salva, se serve, con `istanteDaOra`.
- **Un'ora che non esiste si segnala.** Il 29 marzo alle 02:30 a Milano il campo controlla `esitoOra` e mostra un errore: "Quest'ora non esiste il 29 marzo a Milano, perché l'orologio passa dalle 02:00 alle 03:00. Scegli un altro orario". In alternativa la sposta con `istanteDaOraSpostata`, dicendolo. La scelta va fatta una volta sola, per tutto il prodotto.
- **Un'ora ripetuta si chiede.** Il 25 ottobre alle 02:30 esistono due istanti. Il campo chiede quale ("prima o dopo il cambio d'ora?"), o sceglie la prima occorrenza con una regola scritta.
- **Un'anteprima nel fuso dell'utente.** Se il fuso del campo non è quello dell'utente, il campo mostra sotto il valore l'ora corrispondente per lui: "Per te: 03:00 a New York". È la verifica che chi scrive fa a colpo d'occhio.

I testi di questi messaggi sono testi dell'interfaccia, e seguono la regola del capitolo 10: una chiave in `messaggi.ts`, in italiano, inglese e tedesco, con le variabili per l'ora, il giorno e il luogo. Le chiavi si aggiungono insieme al componente.

### Il selettore del fuso

Anche il selettore del fuso è un componente da proporre prima di costruirlo. Il repository fornisce i pezzi che servono, e questa sezione dice come metterli insieme.

- **L'elenco.** `fusiDisponibili()` restituisce poco più di quattrocento nomi, con quelli attuali al posto dei vecchi e con `UTC`. È ordinato per nome, ma un elenco di quattrocento voci si cerca, non si scorre: il componente da usare è il `ComboBox`, che filtra mentre si scrive.
- **La ricerca per città.** Un utente cerca "Milano", e nell'archivio IANA Milano non c'è: c'è `Europe/Rome`, la città più grande del fuso. `Intl` non aiuta, perché `Intl.DisplayNames` non ha nomi per i fusi. La ricerca per città richiede una tabella scritta dal progetto, con le città che i suoi utenti cercano davvero e i loro nomi nelle tre lingue. È una decisione di prodotto, non del design system.
- **L'etichetta di ogni voce.** Il nome IANA è per il programma; per la persona serve il nome del fuso e lo scostamento di adesso: "Ora Chicago (GMT-6)". `nomeFuso` con le forme `generico` e `scostamento` li produce. La forma generica non è uniforme: in italiano per Roma `Intl` scrive "CET", per Chicago "Ora Chicago". Per un elenco omogeneo conviene la forma lunga, o il nome della città dalla tabella del progetto.
- **Il valore predefinito.** È il fuso del browser, e il selettore lo mostra in chiaro, non come voce vuota.

Il selettore non serve in ogni schermata. Serve dove l'utente deve scegliere un luogo per un evento. Dove il fuso è implicito (la schermata del proprio calendario) non serve, e aggiungerlo confonde.

## Filtri, raggruppamenti e scadenze

"Ordini di oggi": oggi di chi? Per un manager di Milano, gli ordini di oggi sono quelli creati tra la mezzanotte di Milano e quella successiva. Per un magazzino di New York, sono un intervallo diverso di istanti UTC, di 24 ore o di 23 o 25 il giorno del cambio d'ora.

La regola è tradurre il giorno del fuso in un intervallo di istanti, e mandare al server l'intervallo, non il giorno:

```ts
const { da, a } = intervalloGiornoNelFuso('2026-12-13', 'Europe/Rome')
// da: "2026-12-12T23:00:00.000Z", a: "2026-12-13T23:00:00.000Z"
// filtro sul server: creato >= da AND creato < a
```

Il server non deve conoscere il fuso dell'utente. Riceve due istanti, fa due confronti, e il risultato è corretto anche nei giorni di 23 e 25 ore. Lo stesso vale per i totali per giorno: un report condiviso tra Milano e New York raggruppa per giorno nel fuso del report, scritto nel titolo ("Ordini per giorno, ora di Roma"), non in quello del server. Un raggruppamento fatto dal database con la funzione della data va fatto nel fuso giusto: in PostgreSQL `date(creato AT TIME ZONE 'Europe/Rome')`, non `date(creato)`, che usa il fuso della sessione.

Le scadenze sono lo stesso problema visto dall'altra parte. "Entro il 31 dicembre" è un giorno di calendario, ma la domanda "è ancora in tempo?" riguarda un istante. La scadenza si salva come giorno più il fuso che la governa, quello dell'azienda o dell'ente che la fissa, e il controllo si fa con l'intervallo: è in tempo tutto ciò che arriva prima di `intervalloGiornoNelFuso('2026-12-31', 'Europe/Rome').a`, cioè delle 23:00 UTC del 31. Un utente di New York che consegna alle 20:00 del 31 dicembre, ora sua, è in ritardo: a Roma sono le 2:00 del primo gennaio. La schermata deve dirglielo prima: "Scade il 31 dicembre alle 24:00, ora di Roma (alle 18:00 per te)".

## Durate e orologio

Due operazioni si somigliano e non sono la stessa cosa.

- **Una durata** è una quantità di tempo: "tra due ore", "la sessione scade dopo 30 minuti", il conto alla rovescia di un'asta. Si calcola sugli istanti, in millisecondi, e non dipende dal fuso. Due ore sono sempre due ore, anche la notte del cambio d'ora.
- **Un passo di calendario** è uno spostamento dell'orologio del luogo: "domani alle 9", "lunedì prossimo", "tra un mese". Si calcola sull'ora locale, con il fuso, e la durata reale cambia: da sabato a domenica, il 29 marzo, passano 23 ore.

L'errore nasce quando si usa la prima per la seconda: "domani" come 24 ore, "la settimana prossima" come 7 × 24 ore. `npm run check:date` cerca il giorno scritto in millisecondi (`86_400_000`, `24 * 60 * 60 * 1000`) e lo segnala; un'ora in millisecondi resta ammessa, perché "tra due ore" è una durata vera.

Il conto alla rovescia è una durata, ma il suo traguardo spesso no. "L'offerta scade a mezzanotte" è mezzanotte di quale luogo? Il traguardo si calcola una volta, con il fuso giusto, come istante; poi il conto alla rovescia è la differenza tra due istanti.

## Lavori pianificati e promemoria

Un lavoro pianificato ogni notte alle 02:30 ora di Roma non gira il 29 marzo, perché le 02:30 non esistono, e il 25 ottobre può girare due volte. Che cosa faccia lo scheduler dipende dall'implementazione: alcuni recuperano l'esecuzione saltata, altri no; alcuni evitano il doppio giro, altri no. Le regole che reggono sono due. I lavori tecnici (backup, pulizie, sincronizzazioni) si pianificano in UTC, che non ha cambi d'ora. I lavori legati alla giornata di un luogo (il riepilogo delle 8:00 per il team di Milano) si pianificano nel fuso del luogo, fuori dalla fascia in cui cadono i cambi d'ora europei. In Europa (Unione europea e Regno Unito) l'ora cambia alle 01:00 UTC in tutti i paesi insieme, cioè tra le 01:00 (Londra, Lisbona) e le 04:00 (Helsinki, Atene) locali: il 29 marzo 2026 Londra è passata dalle 01 alle 02, Roma dalle 02 alle 03, Helsinki dalle 03 alle 04. Se un lavoro deve stare per forza in quella fascia, si controlla la sua ora con `esitoOra`, che dice se esiste, se è ripetuta o se manca.

Un promemoria per un utente si calcola come istante, nel momento in cui lo si fissa, a partire dall'ora locale dell'evento e dal suo fuso: la riunione delle 9:00 di Milano con un promemoria 15 minuti prima è un istante, le 06:45 UTC d'estate. Se l'evento è ricorrente, il promemoria si ricalcola per ogni occorrenza da `prossimeOccorrenze`, non si sposta di una settimana in millisecondi.

## Esportare e condividere

Un'ora che esce dall'applicazione perde il contesto, e va scritta in modo che chi la riceve la capisca.

- **Gli inviti di calendario.** Un file `.ics` (RFC 5545) scrive l'ora con il suo fuso: `DTSTART;TZID=Europe/Rome:20260510T090000`, e include la definizione del fuso (`VTIMEZONE`). Così il calendario di chi riceve l'invito, a New York, mostra le 3:00 e continua a mostrare l'ora giusta anche se il cambio d'ora cade tra l'invio e la riunione. Un invito scritto in UTC funziona per un evento singolo, ma per una ricorrenza riproduce il problema della lista di istanti.
- **CSV ed Excel.** Un foglio di calcolo non conosce i fusi: una cella con `2026-12-13 09:00` è un orologio, senza luogo. Per un file destinato a un programma si esportano gli istanti in ISO con la `Z`. Per un file destinato a una persona si esportano le ore in un fuso solo, scritto nell'intestazione della colonna: "Creato (ora di Roma)". Una colonna con ore di fusi diversi, senza dirlo, è illeggibile.
- **I testi da copiare.** Un'ora copiata in un messaggio ("ci sentiamo alle 9") non porta con sé il fuso. Dove l'interfaccia offre un pulsante "Copia", il testo copiato include il nome del fuso, anche se sullo schermo non c'è.

## Il rendering sul server

Il repository costruisce un'applicazione che gira nel browser. Molte applicazioni React però producono la prima versione della pagina sul server, e poi il browser la "idrata", cioè collega il codice al testo già presente. Se il server mostra l'ora nel suo fuso e il browser nel fuso dell'utente, il testo è diverso, e React segnala un errore di idratazione, o sostituisce il testo con un salto visibile.

Il server non conosce il fuso del browser: la prima richiesta non lo contiene. Le soluzioni sono tre. Il fuso è una preferenza salvata nel profilo, e il server la conosce. Oppure il browser la manda in un cookie, dalla seconda richiesta in poi. Oppure le ore si mostrano solo dopo l'idratazione, con un segnaposto prima. Il componente `Data` è pronto per la prima soluzione: legge il fuso da `FormatoProvider`, che sul server e nel browser riceve lo stesso valore.

## Lo strumento

Il repository usa `Intl` e funzioni proprie in `src/date/fusi.ts`. `Intl` sa già fare la parte difficile: conosce l'archivio dei fusi, lo scostamento per ogni istante, i nomi dei fusi nelle lingue, l'ora legale delle regioni. Non sa fare la parte del dominio: calcolare un'ora locale dal suo fuso in modo reversibile, dire se è inesistente o ripetuta, avanzare di un giorno senza perdere l'ora. Per quello servono le funzioni del capitolo.

| Funzione | Che cosa fa |
| --- | --- |
| `fusoDelBrowser()` | Il fuso del computer, con il nome attuale |
| `fusoCanonico(testo)`, `fusoValido(nome)` | Il nome con cui il fuso si salva, e se un nome lo è già |
| `fusiDisponibili()` | L'elenco dei fusi del runtime, per un selettore |
| `scostamentoDi(istante, fuso)` | Lo scostamento in un istante, come `+01:00` |
| `dataEOraNelFuso(istante, fuso)`, `giornoNelFuso` | L'orologio di un luogo in un istante, e il suo giorno |
| `esitoOra(dataOra, fuso)` | Se un'ora locale è normale, inesistente o ripetuta |
| `istanteDaOra`, `istanteDaOraSpostata` | Da un'ora locale all'istante: con `null` o con lo spostamento dei calendari |
| `intervalloGiornoNelFuso(giorno, fuso)` | Dove comincia e finisce un giorno, per i filtri |
| `stessaOraDomani(istante, fuso)` | Il giorno dopo, alla stessa ora del luogo |
| `prossimeOccorrenze(regola, da, quante)` | Gli istanti di una ricorrenza settimanale |

*Tabella 13.2: le funzioni di `fusi.ts`.*

La tecnica è una sola, e conviene conoscerla. Per sapere l'orologio di un luogo in un istante si chiede a `Intl` di scrivere le parti numeriche (anno, mese, giorno, ore, minuti, secondi) in quel fuso, e dalla differenza con UTC si ricava lo scostamento. Il percorso inverso, dall'orologio all'istante, prova gli scostamenti del giorno prima e del giorno dopo, e tiene quelli che tornano: nessuno se l'ora non esiste, due se si ripete. Il formattatore che legge le parti si crea una volta per fuso e si tiene in memoria: crearne uno a ogni conversione costa più della conversione stessa, e una tabella di mille righe ne chiederebbe mille.

### Perché funzioni proprie

Il capitolo 12 aveva scritto che le sue funzioni non coprono i fusi, e che quando il progetto ne avesse avuto bisogno la strada sarebbe stata una libreria o `Temporal`. Questo capitolo prende un'altra strada, e la scelta va spiegata.

`Temporal.ZonedDateTime` è la soluzione standard: un oggetto che porta con sé il fuso, con l'aritmetica del calendario corretta e il formato di RFC 9557. Ma Node 22, la versione minima del repository, non lo ha (`typeof Temporal` è `undefined`), e nei browser il supporto è arrivato in tempi diversi: Chrome 144, Firefox 139, Safari 27.3, e Node dalla 26 (verificato a dicembre 2026 sui dati di MDN). Una libreria (`Luxon`, o `date-fns` con il suo modulo per i fusi) risolve tutto, ma è una dipendenza nuova, e la regola 7 di `CLAUDE.md` chiede la conferma dell'utente.

Le funzioni di `fusi.ts` sono poche, si appoggiano all'archivio di `Intl` e non lo copiano, e i test fissano i casi difficili. È una soluzione che regge per questo repository. Quando `Temporal` sarà disponibile dove serve, le funzioni di `fusi.ts` resteranno la facciata e cambierà solo il loro interno: chi usa il design system non cambia codice. Se i casi crescono (ricorrenze con eccezioni, calendari condivisi, fusi storici), la scelta si rifà con l'utente.

Un'avvertenza sulla regola: il design system non calcola mai uno scostamento fisso. Nel codice non si trova `'+01:00'` scritto a mano, né `getTimezoneOffset`, né un giorno in millisecondi fuori da `iso.ts` e `fusi.ts` (che lo usano per l'aritmetica in UTC e per cercare gli scostamenti), e `npm run check:date` segnala tutti e tre. Il controllo cerca forme riconoscibili nel testo: un `+ 3600000` nascosto in una variabile non lo vede, e lì servono la revisione e i test. Lo scostamento si chiede al fuso per l'istante di cui si ha bisogno.

## La schermata Ordini

La schermata Ordini del capitolo 15 mostra la data dell'ordine, che è un giorno di calendario (`DataIso`) e non ha fuso. Quando la schermata avrà anche la data e l'ora di creazione, quel dato sarà un istante. La sua colonna mostrerà l'ora nel fuso dell'utente, con il componente `Data`, e il fuso scritto una volta nell'intestazione:

```tsx
<Data tipo="istante" valore={ordine.creato} stile="corto" />
```

Nel dettaglio dell'ordine servirà una seconda riga: l'ora del cliente, nel fuso del cliente, con il nome del fuso. Serve al personale che risponde al telefono: "ha ordinato alle 23:40 da Londra". La riga userà `fuso={ordine.fusoCliente}` e `conFuso`. Il fuso del cliente è un dato dell'ordine, salvato accanto all'istante, perché il fuso del browser del personale non lo dice. Il filtro "Ordini di oggi" manda al server l'intervallo di `intervalloGiornoNelFuso` nel fuso dell'utente, e l'esportazione CSV scrive l'istante in UTC per i programmi, o l'ora di Roma con il fuso nell'intestazione per le persone.

Questo è il punto in cui il capitolo 12 e il capitolo 13 si incontrano. La data della fattura è un giorno (`tipo: 'giorno'`), l'ora della creazione è un istante, l'ora di consegna concordata con il cliente è un'ora locale con il suo fuso. Il componente li distingue per il tipo, e il lettore vede la differenza.

## Nel catalogo e nei test

Lo strumento più utile per i fusi è il catalogo di Storybook, che ora ha un selettore Fuso accanto alla Lingua e al Formato. Cambiarlo rende ogni storia di data e ora nel fuso scelto, senza toccare il codice. La storia `Componenti/Data` mostra lo stesso istante con il fuso scelto, con quello di New York e con il nome del fuso; le storie del giorno e della data e ora locali non cambiano, perché non hanno fuso.

I test però devono essere fatti in codice, non a occhio. Il file `src/date/fusi.test.mjs` si esegue con `npm run check:fusi` e copre i casi che si rompono:

- lo stesso istante letto in tre fusi, con il giorno che cambia;
- lo scostamento che cambia tra dicembre e luglio;
- i nomi dei fusi: scostamenti e sigle rifiutati, maiuscole e nomi vecchi corretti;
- l'ora inesistente e l'ora ripetuta del 29 marzo e del 25 ottobre 2026;
- i giorni di 23 e 25 ore;
- la ricorrenza che resta alle 9:00 locali attraverso il cambio d'ora, e la regola non valida rifiutata;
- la differenza tra "domani alla stessa ora" e "tra 24 ore", con i secondi conservati;
- i fusi del resto del mondo: India e Nepal, Lord Howe, Sydney, San Paolo nel 2018, Samoa nel 2011, il Marocco.

Il test più importante è quello che fissa il fuso. Un test che passa a Milano e fallisce a New York non è un test: è un'abitudine. Per questo i test passano il fuso esplicitamente, e non si affidano a quello della macchina. In più, l'ultimo test ripete le conversioni con il fuso della macchina cambiato cinque volte (Roma, Los Angeles, Kiritimati, Calcutta e UTC), con lo stesso metodo del capitolo 12: assegna `process.env.TZ`, che Node rilegge subito. Anche `formati.test.mjs` ha i suoi test sui fusi: lo stesso istante in due fusi con due formattatori diversi, le quattro forme del nome, e la trappola del giorno di calendario mostrato nel fuso delle preferenze.

Quella trappola merita due righe. `dateDaDataIso` costruisce la mezzanotte del giorno nel fuso del computer. Se la si mostra nel fuso di New York da un computer a Roma, la mezzanotte del 13 diventa le 18:00 del 12, e la scadenza si sposta di un giorno. Per questo il componente `Data` mostra i giorni e le date e ore locali nel fuso del browser, e usa il fuso delle preferenze solo per gli istanti.

## Regole per l'AI

Un assistente AI che scrive codice con date e ore ripete gli stessi errori: usa `new Date()` e `getHours()`, somma 24 ore, scrive `+01:00`, salva un fuso come "CET". Le regole del repository rendono esplicito il comportamento atteso. Stanno in `CLAUDE.md`, nella sezione "Fusi orari (capitolo 13)", e sono queste:

- gli istanti si salvano in UTC; l'ora locale si salva solo con il suo fuso, per gli eventi futuri nel luogo;
- il fuso si salva come nome IANA nella forma di `fusoCanonico`, mai come scostamento o sigla;
- un'ora di un altro luogo si mostra con il nome del fuso (`conFuso`); un'ora nel fuso dell'utente dichiara il fuso una volta, nell'etichetta della colonna o del campo;
- non si fanno calcoli con scostamenti fissi, né con `getTimezoneOffset`, né con un giorno in millisecondi: si usano `scostamentoDi`, `istanteDaOra` e le altre funzioni di `fusi.ts`;
- l'ora del server non si mostra mai all'utente;
- "domani alla stessa ora" usa `stessaOraDomani`, mai una somma di 24 ore;
- un'ora inesistente o ripetuta si riconosce con `esitoOra` e si gestisce con una scelta scritta;
- un filtro su un giorno manda al server l'intervallo di `intervalloGiornoNelFuso`.

Il prompt di esempio è una schermata con appuntamenti tra sedi in fusi diversi. Il testo è in `ai/prompt-di-esempio.md`: chiede all'assistente di usare il fuso dell'evento per l'orario, quello dell'utente per il promemoria, di segnalare le ore che non esistono nel giorno del cambio d'ora, e di fermarsi a proporre prima di creare un campo o un selettore di fuso.

## Il repository dopo questo capitolo

La versione del capitolo 13 è in `design-system/capitolo-13/`. Parte dal capitolo 12 e aggiunge:

- `src/date/fusi.ts`: le funzioni sui fusi, con la tabella dei nomi cambiati e i formattatori tenuti in memoria per fuso, senza dipendenze nuove.
- `src/date/fusi.test.mjs`: i test dei fusi, compresi quelli del resto del mondo e le prove con il fuso della macchina cambiato; il comando `npm run check:fusi`, aggiunto a `npm run check`.
- In `src/i18n/formati.ts`: il fuso tra le preferenze, il parametro `fuso` di `data`, `ora` e `dataOra`, e `nomeFuso` con le sue quattro forme. `formati.ts` e `fusi.ts` sono i soli file che chiamano `Intl` per l'ora.
- In `src/ui/Data.tsx`: le proprietà `fuso` e `conFuso` per l'istante; il giorno e la data e ora locali restano nel fuso del browser.
- In `src/date/controlla-date.mjs`: le regole su `getTimezoneOffset`, sugli scostamenti scritti a mano e sul giorno in millisecondi.
- Il selettore Fuso nella barra di Storybook e le storie del componente `Data` con il fuso.

Rispetto al capitolo 12 cambiano il modo di mostrare un istante e le funzioni che lo convertono; il tema e i componenti esistenti restano quelli. Le versioni 14 e 15 partono da questa: i temi e la schermata Ordini trovano già formati, date e fusi.

## Prova

Per verificare che il capitolo funzioni, si fanno quattro prove.

1. Dalla cartella `design-system/capitolo-13/`, eseguire `npm run check:fusi`. Devono passare tutti e 25 i test.
2. Aprire Storybook con `npm run storybook`, scegliere la storia `Componenti/Data/Istante` e il fuso "Milano": l'ordine delle 9:30 UTC si legge alle 10:30. Poi scegliere "New York": per lo stesso istante l'ora passa alle 04:30. La storia `Giorno` invece non cambia.
3. Impostare il fuso del sistema operativo a `Europe/Rome`, poi a `America/New_York`, e riaprire la storia dell'istante con un fuso scelto nella barra. Il risultato deve restare quello del fuso scelto, non quello del sistema. Con "Fuso del browser" invece segue il sistema, ed è giusto così.
4. Chiamare `esitoOra('2026-03-29T02:30', 'Europe/Rome')` e poi `istanteDaOraSpostata` con lo stesso valore: il primo deve dire `inesistente`, il secondo deve restituire `2026-03-29T01:30:00.000Z`. Un campo che accetta un'ora locale deve fare lo stesso controllo prima di salvarla. Per chiamare le due funzioni dal terminale, nella cartella `design-system/capitolo-13/`:

   ```bash
   node -e "import('./src/date/fusi.ts').then((m) => console.log(m.esitoOra('2026-03-29T02:30', 'Europe/Rome'), m.istanteDaOraSpostata('2026-03-29T02:30', 'Europe/Rome')))"
   ```

## Domande frequenti

**Perché non salvare tutto in ora locale dell'utente?** Perché l'utente cambia fuso (viaggi, trasferimenti) e il dato resterebbe con l'etichetta sbagliata. Un istante in UTC significa lo stesso per tutti; l'ora locale significa qualcosa solo con il suo fuso.

**Lo scostamento non basta davvero?** Basta per un istante, non per un luogo. Per sapere l'ora di Milano tra sei mesi serve sapere che Milano è `Europe/Rome`, cioè la regola, non lo scostamento di oggi.

**Allora perché non salvare l'istante con il suo scostamento, come `2026-12-13T09:00:00+01:00`?** Perché lo scostamento non dice il luogo: `+01:00` è Roma, Parigi e Lagos, e solo una delle tre cambia ora a marzo. Per un istante passato lo scostamento non aggiunge niente all'UTC; per un evento futuro non basta. Se il luogo serve, si salva il fuso in un campo a parte.

**Il browser non ha già tutto?** Ha l'orologio del computer e il fuso del sistema. Il fuso del sistema non è quello del cliente, e del cliente non c'è niente nel browser del personale. Il design system legge il fuso del browser come predefinito, e lascia scegliere gli altri.

**Quanto è affidabile `Intl` per l'ora legale?** È affidabile quanto l'archivio del runtime che lo esegue. Una versione vecchia del motore può avere regole superate; l'aggiornamento arriva con il sistema o con il browser. Per questo i test del repository fissano date del 2026, e per un evento futuro si salva l'ora locale con il fuso: un archivio vecchio sbaglia un calcolo, non il dato.

**E i secondi intercalari?** Il design system li ignora, come `Date`, che conta ogni giorno di 86.400 secondi. Per un'applicazione gestionale l'errore è al massimo di un secondo, e non si vede. La Conferenza generale dei pesi e delle misure (CGPM) ha deciso nel 2022 di smettere di aggiungerli entro il 2035.

**Serve un selettore di fuso in ogni schermata?** No. Serve dove l'utente deve scegliere un luogo per un evento. Dove il fuso è implicito (la schermata del proprio calendario) non serve, e aggiungerlo confonde.

**Che cosa succede se l'Unione europea abolisce l'ora legale?** Il dibattito c'è da anni. Se succede, l'archivio pubblicherà le regole nuove, e i dati salvati come questo capitolo chiede resteranno giusti: gli istanti passati non cambiano, gli eventi futuri sono ore locali con il fuso, e le ricorrenze sono regole. Gli unici dati da ricalcolare sono le colonne derivate.

## Riepilogo

- Un istante si salva in UTC e si mostra nel fuso di chi guarda o in quello del luogo dell'evento.
- Lo scostamento è il valore di un istante; il fuso è la regola del luogo, e si salva come nome IANA nella forma di `fusoCanonico`.
- L'ora legale crea ore che non esistono e ore che si ripetono, e giorni di 23 e 25 ore; nel mondo ci sono anche scostamenti di mezz'ora, cambi a mezzanotte e giorni saltati. Vanno gestiti con funzioni dedicate, non con somme di millisecondi.
- Gli eventi futuri si salvano come ora locale con il fuso, gli appuntamenti ricorrenti come regola, e i giorni del calendario non si convertono.
- I filtri e le scadenze traducono un giorno in un intervallo di istanti nel fuso giusto.
- Il codice `src/date/fusi.ts`, i formattatori di `formati.ts` e il componente `Data` danno la forma del capitolo; i test in `src/date/fusi.test.mjs` ne fissano i casi, in più fusi.

## Errori comuni

- **L'ora del server.** `new Date(ordine.creato).getHours()` restituisce l'ora del fuso in cui gira il codice, non quella dell'utente. La regola è usare `Data` con `tipo: 'istante'`.
- **Lo scostamento fisso.** Salvare `+01:00` per un luogo sbaglia da fine marzo a fine ottobre. Salvare il fuso `Europe/Rome` è corretto.
- **La sigla come fuso.** "CET" o "EST" nei dati non dicono il luogo e non dicono quando cambia l'ora. Il fuso si salva come nome IANA, passato da `fusoCanonico`.
- **Le 24 ore.** Sommare un giorno in millisecondi a un istante sbaglia nei giorni del cambio d'ora. Usare `stessaOraDomani`, o `aggiungiGiorni` sul giorno del calendario.
- **Il fuso implicito.** Un campo che accetta "09:00" senza dire di quale luogo è l'orario produce appuntamenti sbagliati in silenzio. Dichiararlo nell'etichetta è la prima cosa da fare.
- **Il giorno di calendario nel fuso sbagliato.** Una scadenza mostrata nel fuso delle preferenze, invece che come giorno, si sposta di un giorno per chi ha scelto un fuso a ovest.
- **I test nel proprio fuso.** Un test che passa solo sul computer di chi lo ha scritto non prova niente. Il fuso va passato esplicitamente, e i test si ripetono con il fuso della macchina cambiato.
- **Il filtro sul giorno UTC.** Filtrare "oggi" con `new Date().toISOString().slice(0, 10)` usa il giorno UTC. Il filtro corretto è l'intervallo di `intervalloGiornoNelFuso`.
- **La ricorrenza come lista UTC.** Salvare gli istanti di ogni lunedì come UTC fissa l'orario di un anno e lo sposta di un'ora due volte l'anno. Salvare la regola.
- **L'evento futuro come istante.** Un appuntamento tra un anno salvato solo in UTC si sposta se il paese cambia le regole. Salvare l'ora locale e il fuso.
- **Il lavoro notturno alle 02:30.** Nei giorni del cambio d'ora non gira, o gira due volte. I lavori tecnici si pianificano in UTC.

## Verifica

- Uno stesso istante letto da tre fusi mostra tre ore diverse, e il dato non cambia.
- I fusi nei dati sono nomi IANA nella forma di `fusoCanonico`: nessuno scostamento e nessuna sigla.
- L'ora inesistente del 29 marzo e quella ripetuta del 25 ottobre sono riconosciute, e la scelta è scritta nel codice.
- Il giorno del cambio d'ora dura 23 o 25 ore, e "domani alla stessa ora" non è "tra 24 ore".
- Un appuntamento ricorrente resta alla stessa ora locale attraverso il cambio d'ora.
- Un giorno di calendario non cambia con il fuso scelto nelle preferenze.
- Nel codice non compaiono scostamenti scritti a mano, `getTimezoneOffset` o un giorno in millisecondi fuori da `iso.ts` e `fusi.ts`: `npm run check:date` lo conferma.
- `npm run check` nella cartella `design-system/capitolo-13/` termina senza errori.

## Esercizio

Un'azienda con sedi a Milano, Londra e New York organizza una riunione ricorrente ogni martedì alle 15:00 di Milano. La prima è il 17 marzo 2026. Scrivere la regola, calcolare con `prossimeOccorrenze` le prime tre date in UTC, e controllare che la terza, il 31 marzo, valga 13:00 UTC: lì l'ora legale è già in vigore e la regola resta alle 15:00 di Milano.

Poi decidere quale orario scrivere nell'invito per New York. Tra l'8 e il 29 marzo 2026 New York è già in ora legale e Milano no: la riunione alle 15:00 di Milano è alle 10:00 a New York. Il resto dell'anno è alle 9:00, tranne la settimana tra la fine di ottobre e l'inizio di novembre, quando Milano torna all'ora solare e New York non ancora: lì è di nuovo alle 10:00. Chi scrive l'invito ha due scelte: fissare l'orario di Milano e lasciare che New York legga il suo, oppure scrivere le due ore. Quale delle due scegliete, e perché? E come scrivereste il file `.ics` perché il calendario di New York segua da solo questi spostamenti?

Per finire, aggiungere Sydney all'elenco delle sedi. A che ora è la riunione per Sydney il 31 marzo, e a che ora il 7 aprile? Perché cambia, se a Milano tra le due date l'orologio non si è mosso?

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *ISO 8601-1:2019* (ISO, 2019), con la modifica Amd 1:2022: scheda nel catalogo ISO, `https://www.iso.org/standard/70907.html`, e pagina del comitato ISO/TC 154, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *RFC 9557, Date and Time on the Internet: Timestamps with Additional Information* (IETF, 2024), `https://www.rfc-editor.org/rfc/rfc9557`.
- *Archivio dei fusi orari (tz database)* (IANA), `https://www.iana.org/time-zones`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMA-402, la specifica di `Intl`* (TC39), `https://tc39.es/ecma402/`.
- *Temporal*, documentazione della proposta (TC39), `https://tc39.es/proposal-temporal/docs/`, e supporto nei browser e in Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
