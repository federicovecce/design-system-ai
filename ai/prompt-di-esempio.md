# Prompt di esempio

Prompt da usare con un assistente AI che legge `CLAUDE.md` nella radice del repository. Il riferimento al design system è esplicito: così il risultato segue le regole invece di un valore generico.

## Pagina di login

> Crea una pagina di login nella `design-system/capitolo-11/example-app/`. Usa i componenti da `src/` (`Input`, `Button` con variante `primary`) per l'invio. Colori, spaziature e font solo dai token in `design-system/capitolo-11/tokens/`. Il focus da tastiera deve restare visibile.

## Pulsante di eliminazione

> Aggiungi un pulsante "Elimina" nella scheda del progetto. È un'azione distruttiva: usa la variante `danger` del componente `button`.

## Verifica di una schermata esistente

> Controlla questa schermata rispetto a `design-system/capitolo-11/docs/regole-d-uso.md`. Elenca i valori fuori dai token, i pulsanti che non usano il componente `button` e i problemi di focus. Non modificare nulla, solo l'elenco.

## Nuovo marchio

> Aggiungi il marchio `marchio-3` in `design-system/capitolo-11/tokens/tokens.json`. Prima proponimi i due primitivi `color.brand3.600` e `color.brand3.700` con i valori che ti indico, e aspetta la mia conferma. Dopo la conferma aggiungili con una `$description`, poi crea la voce `brands` `marchio-3` che sostituisce solo `semantic.color.action.primary` e `primaryHover`, con riferimenti ai primitivi. Non modificare i componenti né i file generati. Rigenera con `npm run build:tokens` e chiudi con `npm run check`. Se il bianco sul primitivo 600 non raggiunge 4,5 a 1, fermati e segnalalo.
