# Prompt di esempio: schermata di elenco degli ordini

Questo file contiene una richiesta completa, pronta da incollare. Serve come modello per chi scrive una richiesta di schermata, e l'assistente lo legge come esempio. Cita percorsi di questa applicazione: se un file cambia nome, aggiorna il prompt nella stessa modifica.

## Richiesta

Lavora nella cartella `applicazione/`. Prima leggi `applicazione/CLAUDE.md` e `../CLAUDE.md`.

La schermata è l'elenco degli ordini, in `src/pagine/ElencoOrdini.tsx`, già esistente. Verificala e correggila se non rispetta questa descrizione. Non crearne un'altra.

### Dati

- I dati arrivano da `richiediOrdiniTipizzati` in `src/dati/ordini.ts`, attraverso l'hook `useRichiesta` in `src/dati/useRichiesta.ts`. Non chiamare `src/dati/server.ts` direttamente dalla pagina.
- Le date arrivano come `DataIso` e l'istante come `IstanteIso`. Non scrivere `new Date(testo)` né `toISOString()` per ricavare il giorno.
- I filtri (testo, stati, pagina) stanno nell'indirizzo, letti e scritti da `src/dati/filtri.ts`. Non tenerli solo in uno stato React.
- Stati dell'ordine: `STATI_ORDINE` in `src/dati/stati.ts`. Non riscriverli nella pagina.

### Colonne e formati

- Colonne: cliente, scadenza, stato, totale.
- Il totale si mostra con `useFormati()` (`importo`). La scadenza si mostra con il componente `Data`, tipo `giorno`.
- Nessun `Intl`, nessun codice di lingua scritto a mano, nessun `parseFloat` su testi dell'utente.

### Azioni

- Selezione di più righe, con "Seleziona tutti" (`selezione.tutti`).
- Azione di gruppo "Segna come spediti" (`elenco.segnaSpediti`). Parte solo con almeno una riga selezionata.
- Azione distruttiva "Elimina selezionati" (`elenco.eliminaSelezionati`). Passa dal componente `Dialogo` con `pericolo`, con la conferma che dice quanti ordini eliminerà.
- Dopo ogni azione, l'esito si mostra con `Notifica`: riuscito (`tono` informativo) oppure errore (`tono` errore), con un testo che il lettore di schermo annuncia.

### Stati della schermata

- Caricamento: `Caricamento`, con il testo `caricamento.testo`.
- Vuoto: se nessun ordine corrisponde ai filtri, `elenco.vuotoTitolo` e `elenco.vuotoTesto`, con il pulsante "Rimuovi i filtri" (`elenco.rimuoviFiltri`). Se non ci sono ordini affatto, lo stesso stato senza il pulsante, che non serve.
- Errore del caricamento: `errore.caricamento` e il pulsante `azione.riprova`.
- Un'eliminazione fallita non cancella nulla: `elenco.errore.eliminazione` e la selezione resta com'è.

### Permessi

Il prototipo non ha permessi per ruolo. Non aggiungere controlli di ruolo o di accesso: se servono, chiedi prima.

### Testi

- Testi nuovi: chiave in `src/i18n/app-it.json`, poi `app-en.json` e `app-de.json`, con le stesse variabili. Nel codice non c'è nessun testo.
- Plurali con le coppie `.one` e `.other`.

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
9. Nessuna dipendenza, variante, proprietà di componente o componente nuovo senza conferma.

## Errori che l'assistente fa più spesso

- **Colori e misure scritti a mano** per un bordo o un'ombra. Regola 1: usa la variabile semantica o l'utility del tema.
- **Pulsante fatto con `div`** perché il componente non sembrava adatto. Regola 2: usa `Button` con una variante esistente.
- **Testo di un pulsante nel codice** ("Elimina selezionati" scritto direttamente). Regola 12: usa una chiave.
- **`Intl` o `'it-IT'`** per formattare il totale. Regola 17: usa `useFormati()`.
- **`new Date(stringa)`** per la scadenza. Sezione date: usa `parseDataIso` o il componente `Data`.
- **Stato vuoto o errore saltati**, perché "la schermata funziona con i dati". Regola 16: gestiscili, o dichiara perché no.
- **Un componente inventato** al posto di quello mancante. Regola 10: segnala la mancanza e fermati.
- **Una dipendenza o una proprietà nuova** per far funzionare qualcosa. Regole 3, 7 e 10: chiedi prima.
