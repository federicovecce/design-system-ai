# Regole d'uso del design system

Queste regole valgono per chiunque scriva interfacce in questo progetto, persone o assistenti AI. Le stesse regole, in forma sintetica e leggibile dall'AI, sono in `../../../CLAUDE.md`.

## Regole generali

1. **Token prima di tutto.** Colori, spaziature, font e raggi vengono da `tokens/tokens.json` (da cui la build genera `tokens/tokens.css` e `tokens/tokens.ts`). Non scrivere valori come `#1f6f78`, `13px` o `Arial` direttamente nei componenti.
2. **Componenti prima di tutto.** Se esiste un componente (es. `button`), usalo. Non ricrearlo con un `div` stilizzato.
3. **Varianti, non stili nuovi.** Se serve un aspetto diverso, scegli una variante esistente. Creare una variante nuova richiede di aggiornare questa documentazione.
4. **Accessibilità di base.** Ogni elemento interattivo deve essere raggiungibile da tastiera, avere un focus visibile e un nome accessibile.

## Casi da evitare

| Evita | Usa invece |
|---|---|
| `style="color: #1f6f78"` | `class="button button--primary"` o una variabile semantica come `var(--color-action-primary)` |
| `color: var(--color-brand-600)` in un componente | `color: var(--color-action-primary)`: il primitivo cambia il valore, il semantico dice a cosa serve |
| `<div onclick="...">` come pulsante | `<button type="button">` |
| `font-size: 15px` | `var(--font-size-md)` |
| Più pulsanti `primary` nella stessa schermata | Un `primary` e gli altri `secondary` |
| Pulsante "Clicca qui" o "OK" | Testo che descrive l'azione: "Salva", "Invia" |
| Rimuovere `outline` sul focus | Lasciare il focus visibile |

## Come cambiare il design system

- Aggiungi o modifica un token solo in `tokens/tokens.json`, poi rigenera con `npm run build:tokens` e verifica con `npm run check`. I file generati non si modificano a mano. Un nuovo colore va prima nei primitivi, poi nel semantico che lo usa (vedi capitolo 2).
- Aggiorna la documentazione del componente se cambi varianti o stati.
- Non cambiare un token esistente senza verificare dove è usato: il cambio si propaga a tutta l'interfaccia.

## Componenti avanzati (capitolo 4)

| Componente | Usare quando | Non usare quando | Errore da evitare |
|---|---|---|---|
| `grid` | Elementi uguali da disporre in colonne, come card | Form o dati da confrontare riga per riga | Riordinare gli elementi con CSS invece che nel codice |
| `combo-box` | Molte opzioni note, con filtro mentre si scrive | Poche opzioni: usa un `<select class="input">` | Spostare il focus sull'opzione invece di usare `aria-activedescendant` |
| `table` | Dati da confrontare riga per riga | Card o layout di pagina: usa la griglia | Intestazioni scritte come `td`, o un ordinamento senza `aria-sort` |
