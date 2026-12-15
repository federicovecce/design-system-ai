# Schermate enterprise: modelli

Questo documento descrive i modelli di schermata del design system: come si compone una schermata con i componenti di `src/ui/`. Le regole dei singoli componenti stanno nei loro `README.md`, le regole generali in `regole-d-uso.md`. L'esempio funzionante è `example-app/enterprise.tsx`, pagina `enterprise.html`.

## Modello: elenco con filtri e dettaglio

Quando usarlo: un elenco di dati che l'utente deve cercare, filtrare, ordinare, e del quale deve poter vedere il dettaglio.

### Componenti

| Parte | Componente | Note |
|---|---|---|
| Titolo di pagina | `h1` | una sola volta per schermata |
| Ricerca | `Input` di tipo `search` | etichetta e testo di aiuto obbligatori |
| Filtro per valori | `ComboBox` con `multiple` | lista vuota = nessun filtro, dichiarato nel testo di aiuto |
| Elenco | `Table` | didascalia con il conteggio; intestazioni ordinabili |
| Selezione di righe | `Checkbox` nella prima colonna, con il numero come etichetta; "seleziona tutti" nell'intestazione, con `sortable: false` | la colonna non si ordina |
| Azione sulla riga | `Button` `secondary` nella colonna del cliente | `aria-label` con cliente e numero |
| Azioni di gruppo | `Button` `primary` (una sola) e `danger` | agiscono sulle righe selezionate visibili; disabilitate senza selezione |
| Conferma | `Card` con `tono="pericolo"`, `danger` e `secondary` | il focus va sulla conferma, che ha `aria-describedby` sul testo di avviso; "Annulla" riporta il focus al pulsante di partenza; la card si chiude se la selezione si svuota |
| Dettaglio | `Card` in una `aside` con `aria-label` e `tabIndex={-1}` | riceve il focus quando si apre; alla chiusura il focus torna al pulsante del cliente |
| Stato vuoto | `Card` al posto della tabella | con il pulsante per rimuovere i filtri |
| Messaggi | `<p role="status">` | annuncia il risultato dei filtri ("2 ordini trovati.") |
| Esito di un'azione | `Notifica`, tono `informativo` o `errore` | resta nella pagina e viene annunciata; non sparisce a tempo |
| Caricamento | `Caricamento` | al posto della tabella mentre i dati arrivano |
| Errore di caricamento | `Notifica` tono `errore` e `Button` `secondary` "Riprova" | il primario della schermata resta quello della pagina |
| Elenco lungo | `Paginazione` sotto la tabella | la selezione si svuota cambiando pagina |
| Pagina | `<body class="bg-surface-default text-text-default">` | sfondo e testo sono ruoli: il tema cambia anche la pagina |

### Regole

- **Nessun testo nel codice.** Titoli, etichette, pulsanti e messaggi sono chiavi di `src/i18n/messaggi.ts`. I conteggi usano `plurale()`, con le chiavi `.one` e `.other`. Gli stati nei dati sono codici, e il testo viene da una chiave.
- **Nessuna condizione sul tema.** La schermata usa solo ruoli semantici: cambia con `data-theme` e `data-brand` senza codice.
- **I filtri stanno nella pagina.** La tabella riceve solo le righe filtrate e ordina quelle. Non filtrare dentro la tabella.
- **La selezione vale per le righe visibili.** Cambiando filtro, le righe nascoste si deselezionano.
- **Il filtro vuoto non filtra, e lo dice.** Il testo di aiuto scrive che senza scelte compaiono tutti gli elementi.
- **Un solo `primary` per schermata.** Le azioni di gruppo che distruggono dati sono `danger`, mai `primary`.
- **Ogni azione che elimina chiede conferma**, con il conteggio nel testo e il pulsante che dice che cosa elimina ("Elimina 3 ordini", non "Sì").
- **Il focus non si perde.** Ogni azione che fa sparire o disabilita il proprio pulsante dice dove va il focus. Dopo un'eliminazione, dopo "Segna come spediti" e dopo "Rimuovi i filtri" va al titolo dell'elenco. Dopo un annullamento torna al pulsante che ha aperto la conferma. Alla chiusura del dettaglio torna al pulsante del cliente.
- **Il dettaglio si fa trovare.** Quando si apre, il focus va al pannello: lo screen reader ne legge il nome, e su uno schermo stretto il browser lo porta in vista.
- **Il filtro dice che cosa ha fatto.** La regione di stato annuncia quanti elementi restano, o che non ne resta nessuno.
- **La conferma non blocca la pagina.** È una card, non una finestra di dialogo: se la selezione si svuota mentre è aperta, si chiude.
- **Il dettaglio non tiene copie.** Cerca l'elemento scelto nell'elenco attuale: se un'azione lo elimina, il pannello torna vuoto.
- **Ogni stato è gestito o dichiarato.** Pieno, nessun risultato, caricamento (`Caricamento`) ed errore (`Notifica` con "Riprova").

### Casi da evitare

| Evita | Usa invece |
|---|---|
| Filtri che nascondono tutto senza dire perché | Il testo di aiuto e lo stato "Nessun risultato" |
| Un `div` cliccabile nella cella come azione | `Button` `secondary` con `aria-label` |
| Azione distruttiva senza conferma | Card di conferma con `danger` |
| Il focus che torna al `body` dopo una conferma | Focus sul titolo o sul pulsante di partenza |
| Un pulsante che si disabilita mentre ha il focus | Sposta il focus prima, per esempio al titolo dell'elenco |
| Un dettaglio che si apre sotto l'elenco senza spostare il focus | Focus sul pannello: su telefono altrimenti resta fuori schermo |
| Una pagina senza sfondo, che nel tema scuro prende il colore del browser | `bg-surface-default text-text-default` sul `body` |
| `n + ' ordini eliminati'` | `plurale('elenco.eliminati', n)`: con 1 la frase cambia |
| `stato: 'Spedito'` nei dati, confrontato nel codice | Un codice (`'spedito'`) e la chiave `stato.spedito` per il testo |
| Un toast per confermare l'eliminazione | `<p role="status">`: il toast sparisce prima che lo screen reader lo legga |
| Casella fatta a mano con `input` e `label` senza stili | `Checkbox`, con etichetta visibile |

## Struttura dell'applicazione

Ogni schermata sta dentro la stessa struttura: `BarraSuperiore` in cima, con il marchio e la sessione; `BarraLaterale` a sinistra, con le sezioni; il contenuto a destra. Sotto la soglia `md` la barra laterale sta sopra il contenuto, sempre visibile. I due componenti non conoscono il router: ricevono indirizzi veri e chiamano `onNaviga`.

## Componenti mancanti

Questi pezzi servono a schermate reali e oggi non esistono nel sistema. Vanno proposti, come dice la regola 10 di `CLAUDE.md`:

- notifica temporanea (toast): l'esito resta nella pagina con `Notifica`;
- menu dell'utente a tendina, notifiche e ricerca globale nella testata;
- gruppi di voci nella barra laterale.
