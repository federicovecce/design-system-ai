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
| Conferma | `Card` con `danger` e `secondary` | il focus va sulla conferma; "Annulla" riporta il focus al pulsante di partenza |
| Dettaglio | `Card` in una `aside` con nome | mostra "scegli un cliente" finché non c'è selezione |
| Stato vuoto | `Card` al posto della tabella | con il pulsante per rimuovere i filtri |
| Messaggi | `<p role="status">` | annuncia l'esito delle azioni |

### Regole

- **Nessun testo nel codice.** Titoli, etichette, pulsanti e messaggi sono chiavi di `src/i18n/messaggi.ts`. I conteggi usano `plurale()`, con le chiavi `.one` e `.other`. Gli stati nei dati sono codici, e il testo viene da una chiave.
- **Nessuna condizione sul tema.** La schermata usa solo ruoli semantici: cambia con `data-theme` e `data-brand` senza codice.
- **I filtri stanno nella pagina.** La tabella riceve solo le righe filtrate e ordina quelle. Non filtrare dentro la tabella.
- **La selezione vale per le righe visibili.** Cambiando filtro, le righe nascoste si deselezionano.
- **Il filtro vuoto non filtra, e lo dice.** Il testo di aiuto scrive che senza scelte compaiono tutti gli elementi.
- **Un solo `primary` per schermata.** Le azioni di gruppo che distruggono dati sono `danger`, mai `primary`.
- **Ogni azione che elimina chiede conferma**, con il conteggio nel testo e il pulsante che dice che cosa elimina ("Elimina 3 ordini", non "Sì").
- **Il focus non si perde.** Dopo una conferma, il focus va al titolo dell'elenco. Dopo un annullamento, torna al pulsante che ha aperto la conferma.
- **Il dettaglio non tiene copie.** Cerca l'elemento scelto nell'elenco attuale: se un'azione lo elimina, il pannello torna vuoto.
- **Ogni stato è gestito o dichiarato.** Pieno, nessun risultato. Caricamento ed errore non hanno componenti nel sistema: se servono, vanno proposti, non inventati.

### Casi da evitare

| Evita | Usa invece |
|---|---|
| Filtri che nascondono tutto senza dire perché | Il testo di aiuto e lo stato "Nessun risultato" |
| Un `div` cliccabile nella cella come azione | `Button` `secondary` con `aria-label` |
| Azione distruttiva senza conferma | Card di conferma con `danger` |
| Il focus che torna al `body` dopo una conferma | Focus sul titolo o sul pulsante di partenza |
| `n + ' ordini eliminati'` | `plurale('elenco.eliminati', n)`: con 1 la frase cambia |
| `stato: 'Spedito'` nei dati, confrontato nel codice | Un codice (`'spedito'`) e la chiave `stato.spedito` per il testo |
| Un toast per confermare l'eliminazione | `<p role="status">`: il toast sparisce prima che lo screen reader lo legga |
| Casella fatta a mano con `input` e `label` senza stili | `Checkbox`, con etichetta visibile |

## Componenti mancanti

Questi pezzi servono a schermate reali e oggi non esistono nel sistema. Vanno proposti, come dice la regola 10 di `CLAUDE.md`:

- paginazione;
- segnaposto di caricamento (skeleton) e messaggio di errore con azione per riprovare;
- finestra di dialogo (dialog) e notifica temporanea (toast).
