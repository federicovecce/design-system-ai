# Prompt di esempio

Prompt da usare con un assistente AI che legge `CLAUDE.md` nella radice del repository. Il riferimento al design system è esplicito: così il risultato segue le regole invece di un valore generico.

## Pagina di login

> Crea una pagina di login nella `design-system/capitolo-10/example-app/`. Usa i componenti da `src/` (`Input`, `Button` con variante `primary`) per l'invio. Colori, spaziature e font solo dai token in `design-system/capitolo-10/tokens/`. Ogni testo passa da una chiave in `src/i18n/messaggi.ts`, con italiano, inglese e tedesco. Il focus da tastiera deve restare visibile.

## Pulsante di eliminazione

> Aggiungi un pulsante "Elimina" nella scheda del progetto. È un'azione distruttiva: usa la variante `danger` del componente `button`.

## Verifica di una schermata esistente

> Controlla questa schermata rispetto a `design-system/capitolo-10/docs/regole-d-uso.md`. Elenca i valori fuori dai token, i pulsanti che non usano il componente `button`, i testi scritti direttamente nel codice invece che come chiavi, e i problemi di focus. Non modificare nulla, solo l'elenco.

## Traduzione di una chiave nuova

> Ho aggiunto la chiave `azione.archivia` in italiano in `design-system/capitolo-10/src/i18n/messaggi.ts`. Traducila in inglese e in tedesco con lo stesso ruolo, senza cambiare le variabili. Usa il glossario in `book/10-traduzioni.md`: "Ordine" è "Bestellung" in tedesco, "Order" in inglese. Poi esegui `npm run check:i18n` dalla cartella `design-system/capitolo-10/` e correggi quello che segnala. Non toccare altri file.
