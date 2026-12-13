# Istruzioni per l'assistente AI

Queste regole valgono per ogni modifica a interfacce in questo repository. Leggile prima di scrivere codice.

## Fonti di verità

- Colori, spaziature, font e raggi: `design-system/capitolo-01/tokens/tokens.json` (e la copia CSS in `design-system/capitolo-01/tokens/tokens.css`).
- Componenti disponibili: `design-system/capitolo-01/components/`. Prima di creare un elemento nuovo, controlla se esiste già.
- Regole d'uso dettagliate e casi da evitare: `design-system/capitolo-01/docs/regole-d-uso.md`.

## Regole da rispettare

1. **Usa solo token.** Non scrivere valori di colore (`#...`, `rgb(...)`), dimensioni di font o spaziature fisse nei componenti o nelle pagine. Usa le variabili CSS, es. `var(--color-brand-600)`, `var(--space-md)`, `var(--font-size-md)`.
2. **Riusa i componenti.** Per i pulsanti usa `button` con una variante (`button--primary`, `button--secondary`, `button--danger`). Non creare pulsanti con `div` o stili inline.
3. **Non inventare varianti.** Se serve un aspetto non previsto, chiedi prima. Non aggiungere classi nuove senza aggiornare la documentazione del componente.
4. **Un pulsante primario per schermata**, quando possibile.
5. **Accessibilità.** Usa elementi semantici (`button`, `a`, `label`, `input`). Non rimuovere mai il focus visibile. Ogni pulsante con sola icona ha `aria-label`.
6. **Testi chiari.** I pulsanti descrivono l'azione ("Salva", "Elimina"), non "OK" o "Clicca qui".
7. **Niente dipendenze nuove** per stili o componenti senza confermarlo con l'utente.

## Come lavorare

- Prima di modificare un componente, leggi il suo `README.md`.
- Se un token non copre il caso che ti serve, non inventarne uno al volo: segnalalo e proponi l'aggiunta a `tokens.json` e `tokens.css` insieme.
- Modifica un token esistente solo dopo aver verificato dove è usato.
- Non pubblicare, committare o fare push senza una richiesta esplicita dell'utente.

## Esempio

Richiesta: "Aggiungi un pulsante per confermare l'ordine."

Da fare:

```html
<button class="button button--primary" type="button">Conferma ordine</button>
```

Da non fare:

```html
<div style="background:#1f6f78;color:#fff;padding:12px;border-radius:6px" onclick="confirmOrder()">Conferma</div>
```

Il secondo esempio ha colori fissi, un `div` al posto di un `button`, nessun focus da tastiera e un testo generico.
