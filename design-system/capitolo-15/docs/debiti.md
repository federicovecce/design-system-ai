# Debiti dichiarati

Un debito è una cosa che il sistema sa di non fare ancora bene, e che ha scelto di non correggere subito. Un debito dichiarato si può chiudere; uno non dichiarato resta (capitolo 18). Questo file è l'elenco unico: le regole di `CLAUDE.md` rimandano qui invece di tenere elenchi propri.

Il controllo è `node docs/controlla-debiti.mjs`, dentro `npm run check`:

- un debito con un tetto numerico si misura, e il controllo fallisce se la misura sale sopra il tetto o scende sotto senza che il tetto si abbassi;
- un debito con una data in "Entro" (`AAAA-MM-GG`) fa fallire il controllo quando la data è passata;
- un debito senza data produce un avviso: la data la decide chi possiede il sistema.

Chi chiude un debito, o una sua parte, aggiorna questo file nello stesso commit: toglie la riga o abbassa il tetto. Aggiungere un debito o alzare un tetto si chiede prima, come per ogni elenco di eccezioni.

Un token segnato con `$deprecated` entra qui come debito, con la data in cui il vecchio nome esce: il controllo delle scadenze fa il resto.

| Id | Debito | Dove | Chi lo chiude | Entro | Tetto |
|---|---|---|---|---|---|
| `testi` | Testi scritti nel codice invece che come chiavi (regola 12) | le storie di `Card`, `Grid`, `Table` e `ComboBox`, i testi interni del `ComboBox`, `example-app/main.tsx` | chi possiede il sistema | — | — |
| `contrasto` | Forme dei pulsanti primario e di pericolo sotto i 3 a 1 sul fondo scuro, rette dal testo (regola 15) | `LIMITI_NOTI` in `tokens/contrast.mjs`, che ha già il suo minimo per ogni coppia | chi possiede il sistema | — | — |
| `px` | Dimensioni fisse in pixel nel CSS dei componenti: bordi, contorni del focus, il campo nascosto della casella (regola 1) | `components/**/*.css` | chi possiede il sistema | — | 24 |
