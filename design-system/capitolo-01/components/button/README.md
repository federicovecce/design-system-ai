# Button

Pulsante per le azioni dell'utente. È il primo componente del design system di esempio.

## Quando usarlo

- Per eseguire un'azione (salvare, inviare, confermare, annullare).
- Non usarlo per navigare verso un'altra pagina: per quello si usa un link (`<a>`).

## Varianti

| Classe | Uso |
|---|---|
| `button--primary` | Azione principale della schermata. Una sola per schermata, quando possibile. |
| `button--secondary` | Azione alternativa o di annullamento. |
| `button--danger` | Azioni distruttive e irreversibili (eliminare, rimuovere). |

## Stati

- **Default**: stato a riposo.
- **Hover**: cambia leggermente il colore di sfondo.
- **Focus da tastiera** (`:focus-visible`): contorno visibile. Non rimuoverlo mai.
- **Disabilitato** (`disabled` o `aria-disabled="true"`): non cliccabile, colori attenuati.

## Regole

- Usa sempre la classe base `button` insieme a una variante.
- Non impostare colori, font o spaziature inline: usa le variabili di `../../tokens/tokens.css`.
- Il testo deve dire cosa succede ("Salva", "Elimina"), non "OK" o "Clicca qui".
- Un pulsante con sola icona deve avere `aria-label`.

## Esempio

```html
<button class="button button--primary" type="button">Salva</button>
```

Vedi `button.html` per tutte le varianti e gli stati.
