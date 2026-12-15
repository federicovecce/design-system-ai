# Appendice C: un'applicazione con il design system

> 🚧 Bozza. Percorso dettagliato in passi C0–C17, pensati per poter essere eseguiti anche in sessioni separate. Nessun passo è ancora scritto come capitolo.

L'appendice B finisce con un pacchetto pubblicato e una prima schermata di prova. Questa appendice parte da lì e costruisce un'applicazione intera: più pagine, dati che arrivano da un server, form che salvano, lingue, preferenze e temi. È la verifica finale del libro: se il design system e le sue regole funzionano, l'assistente AI scrive schermate coerenti senza che nessuno gli ripeta colori e componenti.

Ogni passo ha tre parti: **che cosa fare**, **come verificarlo** e **rimando** al capitolo che lo motiva. Un passo è finito solo quando la verifica dà l'esito atteso.

Codice: una cartella dell'applicazione nel repository, accanto a quella del design system dell'appendice B.

## Prerequisiti (da risolvere prima di C0)

- **P1. Il pacchetto dell'appendice B nel repository.** Stato: deciso.
  - *Versione della prima pubblicazione:* `1.0.0`, come nell'appendice B.
  - *Nome del pacchetto:* `@federicovecce/design-system`, al posto del segnaposto `@mia-azienda/design-system`. Il nome risulta libero nel registro npm (risposta 404 al controllo del 15 dicembre 2026): la pubblicazione lo ricontrolla.
  - *Cartella attiva:* `design-system/capitolo-15/package.json` resta a `0.15.0`. È un numero di cartella, non del pacchetto. Il pacchetto pubblicato ha il suo `package.json` separato, con `1.0.0`.
- **P2. Il passo 7 dell'appendice B** ("Usarlo in una nuova applicazione") oggi dimostra un'applicazione intera con la schermata degli elenchi. Va ridotto a installazione e prima prova (una pagina con un `Button` che usa il tema), con il rimando a questa appendice per il resto. Stato: deciso, da fare in questo ramo.
- **P3. Il limite dei testi.** Stato: risolto in C5, registrato qui. L'appendice B dice che il dizionario è uno solo, dentro il design system: il traduttore del pacchetto accetta solo le chiavi del design system. Un'applicazione ha testi propri. La soluzione in C5 è un dizionario dell'applicazione che estende quello del pacchetto, con un solo traduttore che accetta le chiavi di entrambi. Nessun passo prima di C5 dipende da questa scelta.
- **P4. Dipendenze nuove.** Stato: confermate tutte e tre, nessuna ancora installata. Ogni passo le installa quando ne ha bisogno, dopo aver detto quale dipendenza e perché. Sono tre candidate, con il passo che le userebbe:
  - uno schema di validazione, per il form dell'ordine (C10);
  - un server finto, per i dati di prova (C6), o in alternativa un server di prova scritto a mano;
  - un router, per le pagine con indirizzo (C4), oppure una navigazione scritta a mano.
  La regola 7 di `CLAUDE.md` chiede la conferma dell'utente prima di ciascuna. Ogni passo che ne ha bisogno lo dice all'inizio.

## L'applicazione che costruiamo

Una piccola gestione ordini: un elenco di ordini, il dettaglio di ciascuno, la creazione e la modifica, con clienti e stati. È stata scelta perché i passi C9 e C10 e la schermata del capitolo 15 la descrivono già, quindi nessun passo va riscritto.

- **Dati.** Ordini con numero, cliente, stato (da spedire, spedito, annullato), data (`DataIso`) e totale (importo). Clienti con nome ed email. I dati arrivano dal server finto del passo C6.
- **Che cosa è del design system.** Pulsanti, campi, finestra di conferma, notifica, tabella, tema, token, i testi di interfaccia del pacchetto, i formati di numeri e date.
- **Che cosa è dell'applicazione.** Le pagine, le regole di business (per esempio quali cambi di stato sono ammessi), i dati e il server, i testi propri del dominio (nomi degli stati, intestazioni), il dizionario dell'applicazione del passo C5.
- **Che cosa si ottiene.** Elenco, dettaglio, creazione e modifica di un ordine, con preferenze di lingua, formato e tema.
- **Che cosa resta fuori.** Autenticazione vera, un server vero, pagamenti, stampa delle fatture.

## Come dividere il lavoro

I passi si fanno in quest'ordine. Dove due passi non dipendono uno dall'altro, è indicato.

- C0 → C1 → C2 e C3 (indipendenti tra loro) → C4 → C5 → C6 → C7 → C8 (il componente mancante blocca C9 e C10)
- C9, C10, C11: indipendenti tra loro, dopo C8
- C12 → C13 → C14 → C15 → C16 → C17

Ogni passo può diventare una sessione separata, con un brief che contiene il passo, i file toccati e il criterio di verifica.

## C0. Decisioni e prerequisiti

- **Che cosa fare.** Risolvere P1–P4: numero di versione del pacchetto, dipendenze da confermare, posizione della cartella dell'applicazione.
- **Come verificarlo.** Le decisioni sono scritte in questa appendice, con data. Nessuna dipendenza nuova è stata installata senza conferma.
- **Rimando.** Capitolo 1 (sulle dipendenze), appendice B (versioni).

## C1. Il progetto

- **Che cosa fare.** Creare il progetto con Vite, React, TypeScript e Tailwind. Installare il pacchetto del design system e importare tema e stili, come nel passo 7 dell'appendice B.
- **Come verificarlo.** `npm run build` termina senza errori, e una pagina di prova mostra un `Button` con il colore del tema, preso dal pacchetto e non copiato.
- **Dal passo 7 dell'appendice B.** Il modello di progetto (una copia ridotta della prima applicazione: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/app.css`, `src/main.tsx` con una pagina di esempio) era nell'appendice B e ne è stato tolto con la riduzione di P2: va ripreso qui. Il testo originale è nella storia di `main`.
- **Rimando.** Capitolo 6 (dai token al codice), capitolo 7 (Tailwind), capitolo 8 (componenti React).

## C2. Il CLAUDE.md dell'applicazione

- **Che cosa fare.** Scrivere il file di istruzioni dell'applicazione: che cosa eredita dal design system (le regole 1–17) e che cosa aggiunge (per esempio le convenzioni delle pagine).
- **Come verificarlo.** Ogni percorso citato nel file esiste. Una richiesta di prova ("aggiungi un pulsante di conferma") produce il componente `Button` e una chiave di testo, non un `div` con stili.
- **Dal passo 7 dell'appendice B.** Il modello del file di istruzioni dell'applicazione, con le sue regole sintetiche (usa solo token, riusa i componenti, nessun testo nel codice, schermate con caricamento, vuoto ed errore), era nell'appendice B e ne è stato tolto con P2: va ripreso qui, adattato ai percorsi dell'applicazione.
- **Rimando.** Capitolo 16 (regole per l'AI).

## C3. I controlli dell'applicazione

- **Che cosa fare.** Un comando solo, `npm run check`, che esegue in ordine: controllo dei tipi, controllo delle classi Tailwind, controllo dei testi, build. Il controllo delle classi e dei testi si copia o si adatta dal design system.
- **Come verificarlo.** `npm run check` è verde. Una classe Tailwind inventata o una chiave di testo mancante lo fanno fallire.
- **Rimando.** Capitolo 17 (verifica), capitolo 15 (`npm run check` del design system).

## C4. Navigazione e struttura

- **Che cosa fare.** Pagine con indirizzo, pagina non trovata, intestazione e menu. Il menu su schermi piccoli passa dalla soglia del design system, non da una soglia scritta nell'applicazione.
- **Come verificarlo.** Un indirizzo sconosciuto mostra la pagina non trovata. Il titolo della pagina cambia con la pagina, e il focus va al titolo quando si cambia pagina. A 360 px il menu si apre dal pulsante, con `aria-expanded` che cambia.
- **Rimando.** Capitolo 3 (focus), capitolo 5 (responsive).
- **Dipendenza.** Un router, se serve: confermare in C0.

## C5. I testi dell'applicazione

- **Che cosa fare.** Un dizionario proprio dell'applicazione che estende quello del pacchetto. Il traduttore accetta le chiavi di entrambi. Le chiavi nuove seguono le regole 12 e 17 di `CLAUDE.md`.
- **Come verificarlo.** Una chiave mancante in una lingua fa fallire `npm run check`. Le tre lingue hanno le stesse variabili. Un testo nuovo scritto direttamente nel codice viene segnalato dal controllo.
- **Rimando.** Capitolo 10 (traduzioni), glossario del design system. Risolve P3.

## C6. Il server finto e i dati

- **Che cosa fare.** Un server finto, con dati di prova, dietro un unico punto di accesso alle richieste. Ogni richiesta ha tre stati: in corso, riuscita, fallita. Dopo un errore si può riprovare, e i dati vecchi non si mostrano come nuovi.
- **Come verificarlo.** Con il server finto che fallisce, la pagina mostra l'errore e il pulsante di nuovo tentativo. Con il server lento, la pagina mostra il caricamento, senza schermate vuote. Un test mostra che i dati precedenti non compaiono durante il nuovo caricamento.
- **Rimando.** Capitolo 16 (regola 16 di `CLAUDE.md`: caricamento, vuoto ed errore).
- **Dipendenza.** Un server finto, se si usa una libreria: confermare in C0.

## C7. Date e istanti al confine

- **Che cosa fare.** Le date arrivano e partono in forma ISO. Le conversioni avvengono in un solo punto, al confine con il server. Gli istanti si salvano in UTC, con il fuso del luogo dove serve.
- **Come verificarlo.** Un giorno salvato, letto dal server e riletto non cambia di un giorno. Un evento nel fuso del luogo mostra l'ora locale del luogo e quella dell'utente. Il controllo `npm run check:date` è verde.
- **Rimando.** Capitolo 12 (date), capitolo 13 (fusi orari).

## C8. Il componente che manca

Il design system non ha paginazione, segnaposto di caricamento né messaggio di errore con nuovo tentativo. La procedura è quella del libro: proporre, ottenere la conferma, costruire nel design system e non nell'applicazione.

- **Che cosa fare.** Proporre i componenti in una lista, con la schermata che li motiva. Dopo la conferma, costruirli nel design system con le storie nelle tre lingue e nel tema scuro. Pubblicare una versione nuova del pacchetto e aggiornarla nell'applicazione.
- **Come verificarlo.** Ogni componente ha le sue storie, il pannello Accessibility non segnala violazioni, la versione nuova appare nel registro delle modifiche con la sezione "Da fare nelle applicazioni". L'applicazione usa la versione nuova senza copie locali.
- **Rimando.** Capitolo 15 (la casella di spunta come caso di riferimento), appendice B (versioni e registro), regole 3 e 10 di `CLAUDE.md`.

## C9. Elenco e dettaglio

- **Che cosa fare.** La schermata di elenco secondo il modello del capitolo 15: filtri, ordinamento, selezione, azioni di gruppo. I filtri e la pagina stanno nell'indirizzo, così un elenco si può condividere. La schermata di dettaglio si apre dall'elenco.
- **Come verificarlo.** Un indirizzo con filtri, copiato in un'altra scheda, mostra lo stesso elenco. Il dettaglio riceve il focus quando si apre. Le colonne ordinabili dichiarano `aria-sort`. Gli stati vuoto, caricamento ed errore sono tutti gestiti.
- **Rimando.** Capitolo 15 (schermate enterprise), capitolo 5 (responsive).

## C10. Form dell'ordine

- **Che cosa fare.** Creazione e modifica di un ordine, con sezioni e campi che dipendono da altri campi. La validazione usa uno schema, con le stesse regole per l'interfaccia e per i dati. Gli errori si mostrano in un riepilogo in cima, e il focus va al primo errore.
- **Come verificarlo.** Inviare il form con errori sposta il focus sul riepilogo. Il salvataggio mostra lo stato "in corso". Un errore dal server non chiude il form. Uscire con modifiche non salvate chiede conferma.
- **Rimando.** Capitolo 3 (campi e focus), appendice B (dialogo e notifica).
- **Dipendenza.** Lo schema di validazione: confermare in C0.

## C11. Azioni distruttive ed esiti

- **Che cosa fare.** Le azioni che cancellano o annullano passano dal dialogo di conferma. L'esito di ogni azione si comunica con la notifica.
- **Come verificarlo.** Annullare il dialogo non cambia i dati. Confermare mostra la notifica dell'esito, con un messaggio che lo ripete per chi usa il lettore di schermo.
- **Rimando.** Appendice B (dialogo, notifica), regola 16 di `CLAUDE.md`.

## C12. Lingue, preferenze e temi

- **Che cosa fare.** Una schermata delle preferenze: lingua, formato di numeri e date, fuso orario. Tema chiaro e scuro, con la scelta ricordata. Importi, date e ore di tutta l'applicazione seguono le preferenze.
- **Come verificarlo.** Cambiare la lingua non cambia il formato, e cambiare il formato non cambia la lingua. Il tema scuro passa il controllo dei contrasti. Un importo mostrato in tre formati diversi resta lo stesso valore salvato.
- **Rimando.** Capitolo 10 (traduzioni), capitolo 11 (formati), capitolo 12 (date), capitolo 13 (fusi), capitolo 14 (temi).

## C13. Lavorare con l'AI su un'applicazione intera

- **Che cosa fare.** Come si chiede una schermata all'assistente: dati, azioni, stati, permessi. La lista di controllo da rileggere in ogni risposta. Gli errori che l'assistente fa più spesso e la regola che li previene. Il prompt di riferimento è in `ai/prompt-di-esempio.md`.
- **Come verificarlo.** Una richiesta di prova produce una schermata che passa `npm run check`. Una richiesta che chiede un componente inesistente fa segnalare la mancanza, senza inventarlo.
- **Dal passo 7 dell'appendice B.** La richiesta della prima schermata (elenco degli ordini, con dati, filtri, selezione, conferma ed esito) era nell'appendice B e ne è stata tolta con P2: va ripresa qui.
- **Rimando.** Capitolo 16 (regole per l'AI), capitolo 17 (verifica), `ai/prompt-di-esempio.md`.

## C14. Controlli e test

- **Che cosa fare.** Test delle schermate principali con la tastiera e con un lettore di schermo. Il comando `npm run check` completo. L'integrazione continua è una proposta: si scrive solo se confermata.
- **Come verificarlo.** I test delle schermate passano. Il controllo completo è verde. Se l'integrazione continua è configurata, il ramo principale la passa.
- **Rimando.** Capitolo 9 (storybook e test), capitolo 17 (che cosa il sistema controlla e che cosa no).

## C15. Pubblicazione

- **Che cosa fare.** La build dell'applicazione e il modo in cui viene pubblicata. La scelta del servizio di hosting è una decisione da prendere in C0.
- **Come verificarlo.** La build statica apre le pagine principali senza errori in console, e il percorso diretto a una pagina funziona.
- **Rimando.** Appendice B (pubblicazione del pacchetto).
- **Esito della verifica (passo C15).** `npm run build` passa, con il controllo dei tipi. Il server di anteprima apre gli indirizzi diretti `/ordini`, `/ordini/nuovo`, `/ordini/1/modifica`, `/preferenze` e una pagina inesistente senza errori. La scelta del servizio è GitHub Pages (decisa il 15 dicembre 2026). Un sito di progetto Pages vive in una sottocartella, quindi la build per Pages usa la base `/design-system-ai/` (script `build:pages`). Pages non riscrive gli indirizzi diretti: un file `404.html` riporta l'indirizzo alla radice dell'applicazione, e `index.html` lo rimette nella barra degli indirizzi prima che il router lo legga. Verificato con un server statico che risponde 404 agli indirizzi sconosciuti, come fa Pages: `/design-system-ai/ordini/nuovo` e una pagina inesistente con query funzionano. Il flusso di pubblicazione è un workflow di GitHub Actions (`.github/workflows/pages.yml`, confermato): esegue i controlli e pubblica `dist` su Pages dal ramo `main`. Resta da attivare Pages nelle impostazioni del repository, e il workflow parte solo dopo il merge in `main`.

## C16. Aggiornare il design system

- **Che cosa fare.** Passare a una versione nuova del pacchetto: leggere il registro delle modifiche, applicare i passi richiesti dalla sezione "Da fare nelle applicazioni", e gestire una modifica che rompe una schermata.
- **Come verificarlo.** Un aggiornamento minore non richiede modifiche e passa `npm run check`. Una modifica che rompe una schermata si corregge seguendo la guida, con un commit per gruppo di schermate. Il registro dice quali schermate sono state toccate.
- **Rimando.** Capitolo 18 (evoluzione), appendice B (versioni, registro, migrazione).
- **Esito (passo C16).** Il registro delle modifiche previsto dall'appendice B mancava: è stato scritto in `pacchetto/CHANGELOG.md`, con le voci 1.0.0 e 1.1.0 ricavate dai commit. Il controllo dell'aggiornamento minore non si è potuto fare: non esiste una versione più nuova della 1.1.0, e non se ne pubblica una senza una modifica decisa. Resta anche da provare una modifica che rompe una schermata, perché il pacchetto non ne ha ancora avute.

## C17. Chiusura

Un'applicazione è finita quando tutti questi criteri sono veri. Sono misurabili, non una lista di intenzioni.

**Stato (passo C17, verificato il 15 dicembre 2026).** Non è chiuso. Vero: `npm run check` è verde sul ramo `main` (stesso commit di `appendice-c`), le schermate con dati gestiscono caricamento, errore e vuoto, le tre lingue hanno le stesse chiavi, e preferenze di lingua e formato sono separate. Verificato con `axe-core` (dipendenza di sviluppo, confermata): nessuna violazione su elenco, nuovo ordine, dettaglio, modifica, preferenze e pagina non trovata, nel tema chiaro e in quello scuro. Il controllo è a mano nel browser, non dentro `npm run check`: un controllo automatico richiederebbe un browser di prova, un'altra dipendenza da confermare. Nel tema scuro il primo controllo trovava 31 contrasti insufficienti: lo sfondo della pagina non era impostato, e il testo chiaro cadeva su bianco. La correzione sta in `src/app.css`, con i ruoli del tema. Non verificato: la prova con l'assistente AI su una richiesta nuova (C13 la prepara ma non è stata eseguita da una sessione nuova). Il rimando nel `README.md` resta senza spunta finché questi criteri non sono veri.

- `npm run check` è verde nel ramo principale.
- Ogni schermata con dati gestisce caricamento, vuoto ed errore.
- Il pannello Accessibility non segnala violazioni su nessuna schermata principale.
- Le tre lingue hanno le stesse chiavi, e nessun testo è scritto nel codice.
- Gli importi, le date e le ore seguono le preferenze dell'utente.
- In una prova, l'assistente produce una schermata nuova che passa i controlli senza che gli si ripetano colori e componenti.
- Il rimando alla lista di controllo finale è scritto nel `README.md` della radice, con la spunta.
