# Prompt di esempio

Prompt da usare con un assistente AI che legge `CLAUDE.md` nella radice del repository. Il riferimento al design system è esplicito: così il risultato segue le regole invece di un valore generico.

## Pagina di login

> Crea una pagina di login nella `design-system/capitolo-15/example-app/`. Usa i componenti da `src/` (`Input`, `Button` con variante `primary`) per l'invio. Colori, spaziature e font solo dai token in `design-system/capitolo-15/tokens/`. Ogni testo passa da una chiave in `src/i18n/messaggi.ts`, con italiano, inglese e tedesco. Il focus da tastiera deve restare visibile.

## Pulsante di eliminazione

> Aggiungi un pulsante "Elimina" nella scheda del progetto. È un'azione distruttiva: usa la variante `danger` del componente `button`.

## Verifica di una schermata esistente

> Controlla questa schermata rispetto a `design-system/capitolo-15/docs/regole-d-uso.md`. Elenca i valori fuori dai token, i pulsanti che non usano il componente `button`, i testi scritti direttamente nel codice invece che come chiavi, e i problemi di focus. Non modificare nulla, solo l'elenco.

## Traduzione di una chiave nuova

> Ho aggiunto la chiave `azione.archivia` in italiano in `design-system/capitolo-15/src/i18n/messaggi.ts`. Traducila in inglese e in tedesco con lo stesso ruolo, senza cambiare le variabili. Usa i termini e il tono di `design-system/capitolo-15/src/i18n/glossario.md` e il commento sopra la chiave. Se un termine del prodotto manca dal glossario, segnalalo invece di inventarlo. Poi esegui `npm run check:i18n` dalla cartella `design-system/capitolo-15/` e correggi quello che segnala. Non toccare altri file.

## Nuovo marchio

> Aggiungi il marchio `marchio-3` in `design-system/capitolo-15/tokens/tokens.json`. Prima proponimi i due primitivi `color.brand3.600` e `color.brand3.700` con i valori che ti indico, e aspetta la mia conferma. Dopo la conferma aggiungili con una `$description`, poi crea la voce `brands` `marchio-3` che sostituisce solo `semantic.color.action.primary`, `primaryHover` e `focus`, con riferimenti ai primitivi. Non modificare i componenti né i file generati. Rigenera con `npm run build:tokens` e chiudi con `npm run check`. Se il bianco sul primitivo 600 non raggiunge 4,5 a 1, o il 700 sul bianco non raggiunge 3 a 1, fermati e segnalalo. Calcola anche il contrasto del 600 sul fondo del tema scuro (`color.neutral.900`) e riportalo: sotto 3 a 1 il pulsante si riconosce solo dal testo, e devo saperlo prima di accettare il marchio.

## Schermata di elenco con filtri e azioni di gruppo

> Crea una schermata di elenco ordini in `design-system/capitolo-15/example-app/`, come `enterprise.tsx`, seguendo il modello di `design-system/capitolo-15/docs/schermate-enterprise.md`. Dati: numero, cliente, stato, data, totale. Filtri: ricerca per cliente o numero, e stato a scelta multipla. Ordinamento sulle colonne dei dati, con `aria-sort` (la colonna di selezione non si ordina). Azione principale: "Segna come spediti" sulle righe selezionate. Selezione: casella per ogni riga e "seleziona tutti" nell'intestazione della colonna, con `sortable: false`. Azione distruttiva: "Elimina i selezionati", con card di conferma. Stati: pieno e nessun risultato. Focus e annunci: il dettaglio riceve il focus quando si apre; ogni azione che fa sparire o disabilita il proprio pulsante dice dove va il focus; una regione `role="status"` annuncia l'esito delle azioni e dei filtri. Ogni testo passa da una chiave in `src/i18n/messaggi.ts`, con italiano, inglese e tedesco, e i conteggi usano il plurale. Colori, spaziature e font solo dai token. Usa solo i componenti da `src/`. Se manca un componente, dimmelo e non crearlo.

## Tabella con importi e date nel formato dell'utente

> Aggiungi alla tabella degli ordini in `design-system/capitolo-11/example-app/main.tsx` la colonna "Consegna", con una data per riga. Gli importi e le date seguono le preferenze dell'utente: usa `useFormati()` da `src/i18n` per `importo` e `data`, e non scrivere `Intl` né codici di lingua come `'it-IT'`. Il valore del dato resta un numero o una data, non un testo formattato. Se la data è entro sei giorni, mostra il tempo relativo con `tempoRelativo`. Ordina la colonna per data con `confronta`. Se un campo digitato contiene un numero o una data, leggilo con `leggiNumero` o `leggiData`, e rifiuta il valore se non si legge. Dopo le modifiche esegui `npm run check:formati` dalla cartella `design-system/capitolo-11/`.

## Form con una data di scadenza

> Aggiungi al form "nuova fattura" un campo "data di scadenza" in `design-system/capitolo-12/example-app/`. Nei dati il valore è una `DataIso` da `src/date/iso.ts`: ottienila con `parseDataIso` dal testo del campo, mai con `new Date(stringa)`. Il campo accetta la data nel formato della regione dell'utente, letta con `leggiData` da `src/i18n/formati.ts`. Se la data non esiste (per esempio 31/02/2026) mostra il messaggio della chiave `campo.dataErrore`, con l'esempio nel formato dell'utente. Non salvare il testo visualizzato, e non usare `toISOString()` per il giorno. Il campo è un `Input` dai componenti di `src/`, con etichetta e messaggio di errore collegati. Ogni testo passa da una chiave in `src/i18n/messaggi.ts`. Dopo le modifiche esegui `npm run check:date` dalla cartella `design-system/capitolo-12/` e correggi quello che segnala. Non toccare altri file.
