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
| Azione sulla riga | `Button` `secondary` nella cella che identifica la riga | `aria-label` con il numero dell'ordine |
| Azioni di gruppo | `Button` `primary` (una sola) e `danger` | il numero nel testo dice quanti elementi tocca |
| Conferma | `Card` con `danger` e `secondary` | il focus va sulla conferma; "Annulla" riporta il focus al pulsante di partenza |
| Dettaglio | `Card` in una `aside` con nome | mostra "scegli un ordine" finché non c'è selezione |
| Stato vuoto | `Card` al posto della tabella | con il pulsante per rimuovere i filtri |
| Messaggi | `<p role="status">` | annuncia l'esito delle azioni |

### Regole

- **I filtri stanno nella pagina.** La tabella riceve solo le righe filtrate e ordina quelle. Non filtrare dentro la tabella.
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
| Un toast per confermare l'eliminazione | `<p role="status">`: il toast sparisce prima che lo screen reader lo legga |
| Selezione per riga con una casella fatta a mano | Da proporre come componente: il sistema oggi non ha la casella di spunta |

## Componenti mancanti

Questi pezzi servono a schermate reali e oggi non esistono nel sistema. Vanno proposti, come dice la regola 10 di `CLAUDE.md`:

- casella di spunta (checkbox) per la selezione di più righe;
- paginazione;
- segnaposto di caricamento (skeleton) e messaggio di errore con azione per riprovare;
- finestra di dialogo (dialog) e notifica temporanea (toast).
