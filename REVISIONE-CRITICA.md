# Documento di Revisione Critica Integrale: *"Design System per sviluppare con l'AI"*

> **Stato del documento (19 dicembre 2026).** È una revisione esterna importata con la pull request #1 (ramo `revisione-gemini`). Non è stata verificata prima dell'unione, non fa parte del libro e non è collegata da `README.md`. Le sue affermazioni vanno lette come spunti, non come errata: alcune proposte erano già nel libro, altre sono state respinte o corrette. In fondo c'è la nota di stato con l'esito dei suggerimenti e le correzioni apportate.

Questo documento raccoglie l'analisi critica, capitolo per capitolo (dal Capitolo 1 all'Appendice C), evidenziando per ciascuna sezione i punti di forza, eventuali semplificazioni didattiche, rischi di fraintendimento o suggerimenti mirati di miglioramento.

---

## Capitoli 1 – 5: Fondamenti e Costruzione di Base

### Capitolo 1: Perché un design system aiuta l'AI
* **Tema:** Il problema dell'incoerenza generata dall'AI e la soluzione basata su token, componenti e file di contesto (`CLAUDE.md`).
* **Punti di forza:** Ottimo aggancio con esempi reali (pagina di login). Chiara distinzione tra chat effimera e istruzioni persistenti.
* **Suggerimenti/Criticità:** 
  * Chiarire meglio che la duplicazione manuale iniziale tra `tokens.json` e `tokens.css` è esclusivamente un artificio didattico per evitare tooling complesso nei primi capitoli, da non replicare in produzione.
  * Sottolineare che l'accessibilità non è solo estetica ma conformità legale (es. European Accessibility Act).

### Capitolo 2: Token di design
* **Tema:** Introduzione allo standard DTCG 2025.10, token primitivi vs semantici e contrasto WCAG.
* **Punti di forza:** Scelta coraggiosa e lungimirante di adottare uno standard aperto (DTCG) anziché formati proprietari. Ottima spiegazione dei due livelli (colore primitivo vs ruolo semantico).
* **Suggerimenti/Criticità:**
  * L'estrazione manuale dei componenti RGB (divisi per 255) tramite console JS è utile per capire come funziona, ma va accompagnata dall'avviso che gli strumenti moderni (o l'AI stessa) automatizzano questo calcolo.

### Capitolo 3: Componenti base
* **Tema:** Bottoni, campi e card in HTML/CSS puro, stati (*hover*, *focus*, *disabled*) e documentazione.
* **Punti di forza:** Fissare il focus visivo e la struttura semantica fin dai primi elementi.
* **Suggerimenti/Criticità:**
  * Ribadire con forza che i componenti CSS non devono mai contenere valori di colore hardcoded, ma esclusivamente variabili semantiche.

### Capitolo 4: Componenti avanzati
* **Tema:** Griglie, combobox, tabelle, gestione della tastiera e accessibilità (ARIA).
* **Punti di forza:** Affronta i componenti più critici dove l'AI fallisce più spesso (tabelle e interazioni da tastiera).
* **Suggerimenti/Criticità:**
  * Vista la complessità delle combobox e delle tabelle accessibili, sarebbe utile inserire un link o un riferimento diretto alle specifiche WAI-ARIA ufficiali per approfondimenti.

### Capitolo 5: Design system responsive
* **Tema:** Adattamento a schermi diversi, unità in `rem` e soglie documentate.
* **Punti di forza:** Passaggio fondamentale ai pixel relativi (`rem`) per garantire l'accessibilità del testo.
* **Suggerimenti/Criticità:**
  * Introdurre un cenno alle *Container Queries* oltre alle classiche Media Queries, poiché i componenti di un design system moderno devono rispondere al contenitore in cui risiedono.

---

## Capitoli 6 – 9: Automazione e Framework Moderni

### Capitolo 6: Dai token al codice
* **Tema:** Generazione automatica di CSS e tipi TypeScript a partire da `tokens.json`.
* **Punti di forza:** Risolve brillantemente la duplicazione manuale dei capitoli precedenti impostando uno script di build.
* **Suggerimenti/Criticità:**
  * Aggiungere una sezione sulla gestione degli errori nello script di trasformazione (es. cosa fare se un token fa riferimento a una chiave inesistente nel JSON).

### Capitolo 7: Tailwind CSS
* **Tema:** Integrazione del design system con Tailwind CSS e tematizzazione tramite token.
* **Punti di forza:** Utile per chi usa Tailwind, mostrando come imbrigliare la flessibilità del framework affinché l'AI non inventi classi arbitrarie.
* **Suggerimenti/Criticità:**
  * Mostrare come il tema di Tailwind 4 si genera dai token: la configurazione non sta in un file JavaScript ma nel CSS, dentro `@theme` in `tokens/theme.css`, che `styles/app.css` importa (`book/07:142-166`).

### Capitolo 8: Componenti in React
* **Tema:** Traduzione dei componenti in componenti React tipizzati con TypeScript.
* **Punti di forza:** Ingresso nel mondo dei componenti moderni e della tipizzazione rigorosa delle props.
* **Suggerimenti/Criticità:**
  * Sfruttare rigorosamente i tipi unione (es. `variant: 'primary' | 'secondary'`) per impedire all'AI di inventare varianti non previste dal design system.

### Capitolo 9: Storybook
* **Tema:** Creazione del catalogo dei componenti, storie per ogni stato e pannello di accessibilità. Le funzioni `play` e il controllo su tutte le storie non girano in `npm run check` (`book/09:280`; `book/17:139-141`).
* **Punti di forza:** Storybook è lo standard de facto per la documentazione visiva e il testing dei componenti.
* **Suggerimenti/Criticità:**
  * Inserire una nota sui problemi comuni di configurazione tra Storybook, Tailwind e i CSS custom dei token, che spesso spiazzano i lettori.

---

## Capitoli 10 – 15: Complessità Enterprise e Reali

### Capitolo 10: Traduzioni e localizzazione (i18n)
* **Tema:** Gestione multilingua, plurali, traduzione con l'AI e supporto RTL.
* **Punti di forza:** Tema cruciale raramente trattato nei manuali di design system.
* **Suggerimenti/Criticità:**
  * Avvisare il lettore che l'AI tende a non rispettare la lunghezza delle stringhe tradotte (string expansion), rischiando di rompere il layout dei bottoni o delle card.

### Capitolo 11: Formati e preferenze dell'utente
* **Tema:** Formattazione di numeri, valute e date con `useFormati()`, che usa le API standard `Intl` in un unico modulo.
* **Punti di forza:** Scelta eccellente di evitare librerie esterne pesanti affidandosi alle API native del browser.
* **Suggerimenti/Criticità:**
  * Chiedere nel file di istruzioni per l'AI che numeri, date e ore passino solo da `useFormati()`, mai da `Intl`, `toLocaleString` o codici di lingua scritti a mano (regola 17 di `CLAUDE.md`; `book/11:97`).

### Capitolo 12 & 13: Date (Formato ISO) e Fusi orari
* **Tema:** Salvataggio in formato ISO 8601 (UTC), visualizzazione locale e gestione complessa di fusi orari e ora legale.
* **Punti di forza:** Capitoli straordinari e di altissimo livello ingegneristico. Affrontano la prima fonte di bug nelle applicazioni enterprise.
* **Suggerimenti/Criticità:**
  * Nessun errore tecnico; l'approccio è rigoroso e perfettamente allineato alle best practice internazionali.

### Capitolo 14: Temi e multi-brand
* **Tema:** Implementazione di tema scuro e multi-brand tramite la rilocazione dei token semantici.
* **Punti di forza:** Dimostra concretamente il valore dell'architettura a due livelli (primitivi + semantici) definita nel capitolo 2.
* **Suggerimenti/Criticità:**
  * Per casi multi-brand molto spinti, accennare alla possibilità di un terzo livello (token di componente) per evitare confusione quando i brand divergono strutturalmente.

### Capitolo 15: Schermate enterprise
* **Tema:** Assemblaggio di interfacce complesse (tabelle ordinabili, filtri, azioni di gruppo, pannelli di dettaglio).
* **Punti di forza:** Mette alla prova i componenti in uno scenario applicativo reale e denso di dati.
* **Suggerimenti/Criticità:**
  * Aggiungere un piccolo riferimento alla gestione delle performance (es. virtualizzazione delle tabelle) quando l'AI genera liste di migliaia di elementi.

---

## Capitoli 16 – 18 e Appendici: Governance, Verifica ed Evoluzione

### Capitolo 16: Regole per l'AI
* **Tema:** Stesura del file `CLAUDE.md` (o `AGENTS.md` per Codex) con le istruzioni per l'assistente.
* **Punti di forza:** Il vero fulcro operativo del libro. Traduce le regole umane in un formato leggibile dall'LLM.
* **Suggerimenti/Criticità:**
  * Ricordare che con le finestre di contesto enormi dei modelli attuali, un file di regole troppo prolisso rischia di causare distrazione (*attention drift*): le regole devono essere concise, modulari e focalizzate sui vincoli negativi.

### Capitolo 17: Verifica
* **Tema:** Script di controllo (`npm run check`), test di contrasto e checklist di rilettura.
* **Punti di forza:** Ribadisce che l'AI non è infallibile e che la verifica automatica e umana è obbligatoria.
* **Suggerimenti/Criticità:**
  * Integrare l'uso di test di regressione visiva automatizzati (es. Playwright screenshot testing) per blindare la generazione di codice dell'AI.

### Capitolo 18: Evoluzione
* **Tema:** Come aggiornare il design system, aggiungere o rimuovere token e gestire il versionamento.
* **Punti di forza:** Tratta il ciclo di vita a lungo termine del software e del design system.
* **Suggerimenti/Criticità:**
  * Spiegare come istruire l'AI a riconoscere i token o i componenti deprecati attraverso annotazioni specifiche nel codice.

### Appendici (A, B, C)
* **Appendice A (DTCG):** Guida di riferimento completa alla specifica dei token.
* **Appendice B (Da zero):** Creazione e pubblicazione di un design system come pacchetto npm.
* **Appendice C (Applicazione):** Applicazione reale costruita sul pacchetto dell'appendice B.
* **Giudizio sulle Appendici:** Monumentali e di estrema utilità pratica per chi vuole replicare l'intero stack da zero.

## Nota di stato (19 dicembre 2026)

Questo documento è arrivato con la PR #1 e non è stato verificato prima dell'unione. Riletto contro il libro:

- **Suggerimenti già soddisfatti dal libro** (nessuna modifica necessaria): capitoli 2, 3, 5, 6, 8, 10, 14, 15, 16, 17, 18. Per esempio le container query sono l'argomento del capitolo 5 (`book/05:15-36`), i tipi unione sono nel capitolo 8 (`book/08:30`), il terzo livello di token nel capitolo 14 (`book/14:285-291`), la virtualizzazione nel capitolo 15 (`book/15:78` e `:89`), la lunghezza del file di regole nel capitolo 16 (`book/16:279-299`), i test visivi tra le decisioni aperte del capitolo 17 (`book/17:365-373`) e `$deprecated` nel capitolo 18 (`book/18:80-103`).
- **Suggerimenti respinti o corretti:** il capitolo 11 non chiede di «usare esclusivamente `Intl`», ma il contrario: nei componenti si usa `useFormati()` e `Intl` resta nel modulo dei formati (regola 17 di `CLAUDE.md`; `book/11:97`). Tailwind, nel capitolo 7, è nella versione 4 con configurazione CSS-first: non c'è un file di configurazione da sincronizzare (`book/07:142-166`). I test di accessibilità del capitolo 9 non sono «integrati» in `npm run check`: girano nel pannello di Storybook, storia per storia (`book/09:280`; `book/17:139-141`).
- **Integrazione del 19 dicembre 2026 (commit `cfdef7b` e `6a836d5`):** le note aggiunte a piè di paragrafo in 14 capitoli sono state rimosse o riscritte nel corpo del testo. Restano le aggiunte del capitolo 1 (direttiva (UE) 2019/882), del capitolo 4 (guida APG con URL) e le correzioni di coerenza dei capitoli 17 e 18.
- **Capitoli non esaminati:** 12, 13 e appendici A–C sono stati giudicati senza rilievi e senza verifica; il giudizio sulle appendici è un elenco di complimenti, non di osservazioni. L'Appendice D (fonti e riferimenti) è successiva a questa revisione.
