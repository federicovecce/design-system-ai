# Button

Pulsante per le azioni dell'utente. È il primo componente del design system di esempio.

## Quando usarlo

- Per eseguire un'azione (salvare, inviare, confermare, annullare).
- Non usarlo per navigare verso un'altra pagina: per quello si usa un link (`<a>`). Se il link deve avere l'aspetto di un pulsante, usa `<a class="button button--...">`: l'elemento resta un link.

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
- **Disabilitato** (`disabled` o `aria-disabled="true"`): colori attenuati. Con `disabled` il pulsante non si può premere né raggiungere con Tab. Con `aria-disabled="true"` resta raggiungibile, così lo screen reader lo annuncia, ma l'azione va bloccata nel codice JavaScript: l'attributo da solo non impedisce il clic.

## Regole

- Usa sempre la classe base `button` insieme a una variante.
- Non impostare colori, font o spaziature inline: usa le variabili di `../../tokens/tokens.css`.
- Il testo deve dire cosa succede ("Salva", "Elimina"), non "OK" o "Clicca qui".
- Un pulsante con sola icona deve avere `aria-label`.
- Scrivi sempre `type`: `type="button"` per le azioni, `type="submit"` per inviare un form. Senza `type`, un pulsante dentro un form lo invia.
- `className` serve al posizionamento nella pagina (margini, allineamento in una griglia), non all'aspetto. Il CSS del componente non sta in un `@layer`, quindi vince sulle utility di Tailwind: una classe che cambia colore o spaziatura non ha effetto, ed è voluto. Per un aspetto diverso serve una variante, da chiedere.

## Esempio

```html
<button class="button button--primary" type="button">Salva</button>
```

Vedi `button.html` per tutte le varianti e gli stati.

## Storie

Il componente React `Button` ha le sue storie in `src/ui/Button.stories.tsx`: una per variante e per stato, compresi i casi difficili. Si aprono con `npm run storybook`, nel gruppo `Componenti/Button`.

Nei temi: `VariantiTemaChiaro` e `VariantiTemaScuro` mostrano le tre varianti nei due temi; `PrimarioMarchioDue` mostra il pulsante primario nel marchio 2.
