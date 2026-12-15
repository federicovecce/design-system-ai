# BarraLaterale

La navigazione principale dell'applicazione: un elenco di link alle sezioni, sempre visibile, a sinistra del contenuto.

## Quando usarla

- Per le sezioni principali di un'applicazione: ordini, clienti, preferenze.
- Quando le sezioni sono poche e l'utente passa spesso dall'una all'altra.

Non usarla per le azioni sulla pagina (quelle sono pulsanti), né per le sotto-sezioni di una pagina.

## Anatomia

1. **Navigazione** (`.barra-laterale`): un elemento `nav` con il nome `navigazione.principale` ("Navigazione principale"), che lo screen reader annuncia.
2. **Elenco** (`.barra-laterale__elenco`): un `ul`, così lo screen reader dice quante voci ci sono.
3. **Voce** (`.barra-laterale__voce`): un link vero, con `href`. Alto almeno `--target-min`.

## Stati

- **Default**: testo `text.default` sul fondo `surface.subtle`.
- **Hover**: fondo `surface.default` e testo sottolineato.
- **Focus visibile**: il contorno `color.focus`, come i pulsanti.
- **Corrente**: la voce della pagina attuale ha `aria-current="page"`, fondo `surface.default`, testo `semibold` e un segno a sinistra in `action.primary`. Lo stato non è affidato solo al colore: cambiano anche il peso del testo e il fondo.

## Uso in React

```tsx
import { BarraLaterale } from '@federicovecce/design-system';

<BarraLaterale
  voci={[
    { href: '/ordini', etichetta: t('elenco.titolo') },
    { href: '/preferenze', etichetta: t('menu.preferenze') },
  ]}
  corrente="/ordini"
  onNaviga={(href) => navigate(href)}
/>
```

- `voci`: le sezioni, con l'indirizzo e l'etichetta già tradotta.
- `corrente`: l'`href` della sezione attuale. Se nessuna voce corrisponde (per esempio nella pagina non trovata), nessuna voce è corrente.
- `onNaviga`: facoltativo. Se c'è, un clic semplice non ricarica la pagina e l'applicazione cambia pagina con il suo router. Il clic con Ctrl, Cmd, Maiusc o il tasto centrale resta quello del browser: apre una scheda nuova.

Il componente non conosce il router: per questo riceve `href` e `onNaviga`, e non un componente `Link`.

## Layout

La barra riempie il contenitore che riceve. La larghezza e la posizione le decide il layout della pagina, con le soglie di `docs/breakpoint.md`. Con Tailwind, per esempio:

```tsx
<div className="md:flex md:min-h-dvh">
  <div className="md:w-(--container-column-min) md:shrink-0">
    <BarraLaterale … />
  </div>
  <div className="flex-1 p-lg">…</div>
</div>
```

Sotto la soglia `md` la barra sta sopra il contenuto, a tutta larghezza, ed è comunque visibile: le voci sono poche, e un menu da aprire nasconde la navigazione.

## Regole

- **Le voci sono link, non pulsanti.** Portano a un indirizzo: si possono aprire in una scheda nuova e copiare.
- **Una sola voce corrente**, con `aria-current="page"`. Non scrivere la voce corrente solo con un colore.
- **Poche voci.** Oltre sette o otto la barra va divisa in gruppi, che il componente oggi non ha: se servono, vanno proposti.
- **Le etichette sono testi tradotti**, passati già tradotti dall'applicazione con `t()`.
