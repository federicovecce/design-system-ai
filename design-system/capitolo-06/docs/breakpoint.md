# Soglie di pagina

Questo file è l'unico riferimento per chi scrive una media query. La fonte dei valori sono i token `layout.breakpoint.*` di `tokens/tokens.json`, copiati in `--layout-breakpoint-*` di `tokens/tokens.css`; la tabella qui sotto li riporta, e nelle media query il valore si copia a mano.

## Le soglie

| Nome | Valore | Uso |
|---|---|---|
| `layout.breakpoint.sm` | 30rem (480 px) | Dal telefono al telefono largo: cambia solo l'ordine di alcuni elementi |
| `layout.breakpoint.md` | 48rem (768 px) | Navigazione, colonne laterali |
| `layout.breakpoint.lg` | 64rem (1024 px) | Layout a più colonne della pagina |

## Come si usano

- **Nei componenti** non si scrivono soglie di schermo. Se un componente deve cambiare in base allo spazio che ha, usa una container query, con la soglia nel suo CSS.
- **Nelle pagine e nel layout** si usano le media query. Le variabili CSS non funzionano dentro `@media`, quindi il valore si copia a mano, con un commento che rimanda a questo file:

```css
/* soglia: layout.breakpoint.md, vedi docs/breakpoint.md */
@media (min-width: 48rem) {
  .site-nav__toggle {
    display: none;
  }
}
```

## Come si cambia una soglia

1. Cambia il valore in `tokens/tokens.json`, nel gruppo `layout.breakpoint`.
2. Rigenera i file con `npm run build:tokens`: `tokens/tokens.css` e `tokens/tokens.ts` non si cambiano a mano.
3. Cambia la tabella di questo file.
4. Cerca nel CSS delle pagine il commento `soglia: layout.breakpoint.` e aggiorna le media query che lo citano.

Se una media query non ha il commento, non è stata scritta seguendo questo file: non va copiata in altre pagine senza controllarla.
