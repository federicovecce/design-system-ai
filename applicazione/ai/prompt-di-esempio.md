# Prompt di esempio: schermata di elenco degli ordini

Questo file contiene una richiesta completa, pronta da incollare. Serve come modello per chi scrive una richiesta di schermata, e l'assistente lo legge come esempio. Cita percorsi di questa applicazione: se un file cambia nome, aggiorna il prompt nella stessa modifica.

## Richiesta

Lavora nella cartella `applicazione/`. Prima leggi `applicazione/CLAUDE.md` e `../CLAUDE.md`.

La schermata è l'elenco degli ordini, in `src/pagine/ElencoOrdini.tsx`, già esistente. Verificala e correggila se non rispetta questa descrizione. Non crearne un'altra.

### Dati

- I dati arrivano da `richiediOrdiniTipizzati` in `src/dati/ordini.ts`, attraverso l'hook `useRichiesta` in `src/dati/useRichiesta.ts`. Passa a `useRichiesta` una funzione stabile: quella importata da `ordini.ts`, o una definita con `useCallback`. Una funzione definita nel corpo del componente fa ripartire la richiesta a ogni render.
- Le azioni (`segnaSpediti`, `eliminaOrdini`, `salvaOrdine`) passano da `src/dati/ordini.ts`. La pagina non importa `src/dati/server.ts`: importa le azioni da `src/dati/ordini.ts`, che le ri-esporta. Se l'azione che serve non è in `ordini.ts`, segnalalo e fermati.
- Le date arrivano come `DataIso` e l'istante come `IstanteIso`. Non scrivere `new Date(testo)` né `toISOString()` per ricavare il giorno.
- I filtri (testo, stati, pagina) stanno nell'indirizzo, letti e scritti da `src/dati/filtri.ts`. Non tenerli solo in uno stato React. La ricerca è un `Input` di tipo `search`, gli stati un `ComboBox` a scelta multipla. Ogni cambio di filtro sostituisce la voce di cronologia (`replace`), non ne aggiunge una per ogni tasto. Il cambio di pagina, invece, aggiunge una voce (`push`), così il tasto indietro torna alla pagina precedente.
- Stati dell'ordine: `STATI_ORDINE` in `src/dati/stati.ts` contiene solo i valori. Le etichette si prendono con una mappa dal valore alla chiave `stato.*` del pacchetto (`stato.daConfermare`, `stato.inPreparazione`, `stato.spedito`), come `CHIAVE_STATO` in `ElencoOrdini.tsx`. Non scrivere le etichette a mano.

### Colonne e formati

- Colonne: cliente, scadenza, stato, totale.
- Il totale si mostra con `useFormati()` (`importo`). La scadenza si mostra con il componente `Data`, tipo `giorno`.
- Nessun `Intl`, nessun codice di lingua scritto a mano, nessun `parseFloat` su testi dell'utente.

### Selezione

- Ogni riga ha una casella di spunta (`Checkbox`) con il numero dell'ordine come etichetta, come nel modello di selezione di `pacchetto/docs/schermate-enterprise.md`. La colonna della casella non si ordina.
- "Seleziona tutti" (`selezione.tutti`) vale per le righe visibili della pagina corrente, non per tutti i risultati.
- Cambiando filtri o pagina, la selezione si svuota: non resta selezionato un ordine nascosto.

### Azioni

- Azione di gruppo "Segna come spediti" (`elenco.segnaSpediti`), un `Button` `secondary`: il primario della schermata è "Nuovo ordine". Parte solo con almeno una riga selezionata: senza selezione è disabilitato. Il testo ha la variabile `{n}`: passa il numero di righe selezionate.
- Azione distruttiva "Elimina selezionati" (`elenco.eliminaSelezionati`), un `Button` `danger` con `data-azione="elimina"`. Apre una conferma costruita con `Card` e `tono="pericolo"` (il tono di conferma del pacchetto, `node_modules/@federicovecce/design-system/docs/schermate-enterprise.md`), nella stessa pagina, non in una finestra. La conferma ha:
  - il titolo `elenco.confermaTitolo` e il testo `elenco.confermaTesto` (plurale, con `n`), in un `span` con `id="avviso-eliminazione"`;
  - il pulsante di conferma `danger`, con `autoFocus` e `aria-describedby="avviso-eliminazione"`, con il testo `elenco.confermaElimina` (plurale);
  - il pulsante "Annulla" (`azione.annulla`) `secondary`, che chiude la conferma e riporta il focus al pulsante `data-azione="elimina"`;
  - la conferma si chiude da sola quando la selezione si svuota.
  Il focus, dopo un'eliminazione riuscita, va al titolo della pagina.
- Dopo un'azione riuscita la lista si ricarica chiamando `riprova()` da `useRichiesta`, e la selezione si svuota.
- L'esito si mostra con `Notifica`: riuscito (`tono` informativo) oppure errore (`tono` errore), con un testo che il lettore di schermo annuncia. Un'azione fallita non cancella né modifica nulla e lascia la selezione com'è.
  - Errore di "Segna come spediti": chiave `elenco.errore.segnaSpediti`, nuova. Aggiungila nei tre file di traduzione.
  - Errore di eliminazione: `elenco.errore.eliminazione`, già esistente.

### Stati della schermata

- Caricamento: `Caricamento`, senza testo. Il componente non accetta un testo.
- Vuoto: se nessun ordine corrisponde ai filtri, `elenco.vuotoTitolo` e `elenco.vuotoTesto`, con il pulsante "Rimuovi i filtri" (`elenco.rimuoviFiltri`). Se non ci sono ordini affatto, un vuoto diverso, senza pulsante, con un testo che non parla di filtri. Chiave: `elenco.vuotoAssoluto`, nuova. Aggiungila nei tre file di traduzione.
- Errore del caricamento: `Notifica` con tono errore e `errore.caricamento`, con il pulsante `azione.riprova` che chiama `riprova()`.

### Permessi

Il prototipo non ha permessi per ruolo. Non aggiungere controlli di ruolo o di accesso: se servono, chiedi prima.

### Testi

- Testi nuovi: chiave in `src/i18n/app-it.json`, poi `app-en.json` e `app-de.json`, con le stesse variabili. Nel codice non c'è nessun testo.
- Plurali: la chiave ha due forme, `chiave.one` e `chiave.other`. Scegli la forma con `n === 1` e passa `n` come variabile. Il traduttore dell'applicazione (`useTraduttoreApp`) non ha una funzione di plurale.
- Le chiavi del pacchetto (`elenco.segnaSpediti`, `elenco.eliminaSelezionati`, `elenco.vuotoTitolo`, `elenco.vuotoTesto`, `elenco.rimuoviFiltri`, `elenco.confermaTitolo`, `elenco.confermaTesto`, `elenco.confermaElimina`, `elenco.spediti`, `elenco.eliminati`, `selezione.tutti`, `elenco.didascalia`) esistono già nel pacchetto: usale senza ridefinirle nell'applicazione. Le variabili `{n}` vanno sempre passate.

### Componenti

- Importa i componenti da `@federicovecce/design-system`. Non riscriverli nella pagina.
- Se manca un componente che serve, per esempio un calendario, segnalalo e fermati. Non crearlo e non inventare una variante di un componente esistente.

### Verifica

Esegui `npm run check` dalla cartella `applicazione/` e riporta l'esito, anche se è verde. Non modificare gli script di controllo. Non committare, non fare push.

## Lista di controllo da rileggere in ogni risposta

Prima di dire che la schermata è pronta, controlla ciascun punto:

1. Nessun colore, dimensione di font o spaziatura fissa: solo token e utility del tema.
2. Pulsanti dal componente `Button`, non da un `div` con stili.
3. Nessun testo scritto nel codice: solo chiavi con `t()`.
4. Nessun `Intl`, nessun codice di lingua a mano, nessun `new Date(testo)`.
5. Nessuna variante `dark:` e nessuna condizione sul tema nel codice.
6. Caricamento, vuoto ed errore gestiti, oppure dichiarati mancanti con il motivo.
7. Un pulsante primario per schermata, quando possibile.
8. Eliminazione con conferma, e l'esito con `Notifica`.
9. Nessuna dipendenza, variante, proprietà di componente o componente nuovo senza conferma. La pagina non importa `src/dati/server.ts`.

## Errori che l'assistente fa più spesso

- **Colori e misure scritti a mano** per un bordo o un'ombra. Regola 1: usa la variabile semantica o l'utility del tema.
- **Pulsante fatto con `div`** perché il componente non sembrava adatto. Regola 2: usa `Button` con una variante esistente.
- **Testo di un pulsante nel codice** ("Elimina selezionati" scritto direttamente). Regola 12: usa una chiave.
- **`Intl` o `'it-IT'`** per formattare il totale. Regola 17: usa `useFormati()`.
- **`new Date(stringa)`** per la scadenza. Sezione date: usa `parseDataIso` o il componente `Data`.
- **Stato vuoto o errore saltati**, perché "la schermata funziona con i dati". Regola 16: gestiscili, o dichiara perché no.
- **Un componente inventato** al posto di quello mancante. Regola 10: segnala la mancanza e fermati.
- **Una dipendenza o una proprietà nuova** per far funzionare qualcosa. Regole 3, 7 e 10: chiedi prima.
- **Una chiamata diretta al server** dalla pagina, che salta il confine dei dati. Passa da `src/dati/ordini.ts`.
