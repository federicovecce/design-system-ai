# Istruzioni per l'assistente AI

Queste regole valgono per ogni modifica a interfacce in questo repository. Leggile prima di scrivere codice.

## Fonti di verità

- **Versione attiva: `design-system/capitolo-07/`.** Usa solo questa cartella. Le versioni precedenti (`design-system/capitolo-01/` … `capitolo-06/`) sono storiche: non modificarle.
- Colori, spaziature, font e raggi: `design-system/capitolo-07/tokens/tokens.json`. Da questo file si generano `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css`.
- Componenti disponibili: `design-system/capitolo-07/components/`. Prima di creare un elemento nuovo, controlla se esiste già.
- Regole d'uso dettagliate e casi da evitare: `design-system/capitolo-07/docs/regole-d-uso.md`.
- **File generati: `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css` non si modificano a mano.** Per cambiare un token modifica `tokens/tokens.json`, poi esegui `npm run build:tokens` dalla cartella `design-system/capitolo-07/`, e infine `npm run check`. Se un controllo fallisce, correggi `tokens.json` o il componente, mai i file generati.

## Regole da rispettare

1. **Usa solo token.** Non scrivere valori di colore (`#...`, `rgb(...)`), dimensioni di font o spaziature fisse nei componenti o nelle pagine. Usa le variabili CSS semantiche per i colori, es. `var(--color-action-primary)`, `var(--color-text-default)`, e per spaziature e font `var(--space-md)`, `var(--font-size-md)`. I primitivi (`--color-brand-600`, `--color-neutral-900`) non si usano nei componenti: servono solo a definire i semantici.
2. **Riusa i componenti.** Per i pulsanti usa `button` con una variante (`button--primary`, `button--secondary`, `button--danger`). Non creare pulsanti con `div` o stili inline.
3. **Non inventare varianti.** Se serve un aspetto non previsto, chiedi prima. Non aggiungere classi nuove senza aggiornare la documentazione del componente.
4. **Un pulsante primario per schermata**, quando possibile.
5. **Accessibilità.** Usa elementi semantici (`button`, `a`, `label`, `input`). Non rimuovere mai il focus visibile. Ogni pulsante con sola icona ha `aria-label`.
6. **Testi chiari.** I pulsanti descrivono l'azione ("Salva", "Elimina"), non "OK" o "Clicca qui".
7. **Niente dipendenze nuove** per stili o componenti senza confermarlo con l'utente.
8. **Con Tailwind usa solo le utility del tema**: `bg-action-primary`, `text-text-danger`, `p-md`, `text-md`. Non scrivere valori arbitrari (`bg-[#1f6f78]`, `p-[13px]`) né spaziature numeriche (`p-4`, `gap-2`). Il controllo è `npm run lint:css`; dopo una modifica al CSS esegui `npm run build:css`.

## Come lavorare

- Prima di modificare un componente, leggi il suo `README.md`.
- Se un token non copre il caso che ti serve, non inventarne uno al volo: segnalalo e proponi l'aggiunta. Dopo la conferma, aggiungilo solo a `tokens.json`, con la `$description`, e rigenera.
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
