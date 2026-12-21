# Grid

Griglia di colonne che si adatta allo spazio disponibile. Serve a disporre elementi uguali, come card o riquadri, in più colonne che diventano una sola su schermi stretti.

## Quando usarla

- Per disporre elementi dello stesso tipo: card di prodotti, riquadri di un cruscotto, anteprime.
- Quando non sai in anticipo quante colonne entreranno: la griglia le calcola da sola.

Non usarla per un form o per dati da confrontare riga per riga. Un form resta in una colonna, come abbiamo visto nel capitolo 3. Per dati da confrontare serve una tabella: il componente `table`.

## Anatomia

Le classi hanno il prefisso `ds-`: `.grid` avrebbe lo stesso nome della utility di Tailwind che imposta `display: grid`, e in un'applicazione con Tailwind le due regole si scontrerebbero.

1. **Contenitore** (`.ds-grid`): definisce le colonne e lo spazio tra gli elementi. Se gli elementi sono una serie dello stesso tipo, come una lista di ordini, usa un `<ul>` con `role="list"`: lo screen reader annuncia quanti sono. Gli stili dell'elenco sono già azzerati, e per questo serve il ruolo esplicito: Safari con VoiceOver toglie il ruolo di elenco a un `<ul>` con `list-style: none`. Il componente React lo mette da solo.
2. **Elementi** (`.ds-grid__item`): i figli diretti della griglia, `<li>` se il contenitore è un elenco. Hanno `min-width: 0`, così un testo lungo non allarga la colonna.
3. **Elemento a tutta riga** (`.ds-grid__item--full`): per un titolo o un messaggio che deve occupare tutte le colonne.

## Comportamento

- Le colonne hanno una larghezza minima, `--layout-column-min`, e si dividono lo spazio libero. Se il contenitore è più stretto del minimo, la colonna si restringe con lui invece di uscire dai bordi.
- Quando lo spazio non basta per due colonne, la griglia passa a una sola colonna. Non serve nessun breakpoint.
- Lo spazio tra le colonne è `--space-md`, lo stesso in orizzontale e in verticale.

## Stati

La griglia non ha stati. Gli elementi dentro hanno i loro: una card resta una card, un pulsante resta un pulsante.

## Regole

- **Ordine di lettura.** La griglia segue l'ordine del codice: il primo elemento è il primo letto, come nel capitolo 3. Non usare CSS per riordinare visivamente gli elementi in modo diverso dal codice.
- **Niente altezze fisse.** Un elemento che si espande con il contenuto resta leggibile; un'altezza fissa taglia il testo quando il font cresce.
- **Un titolo per sezione.** Una griglia di card sta dentro una sezione con un titolo, come nell'esempio.
- **Misure dai token.** La larghezza minima viene da `--layout-column-min`. Non scrivere `minmax(200px, ...)` nel componente di una pagina.

## Esempio

```html
<ul class="ds-grid">
  <li class="ds-grid__item">
    <article class="card">
      <h3 class="card__title">Ordine n. 1042</h3>
      <p class="card__body">Consegna prevista giovedì.</p>
    </article>
  </li>
  <li class="ds-grid__item">
    <article class="card">
      <h3 class="card__title">Ordine n. 1043</h3>
      <p class="card__body">In preparazione.</p>
    </article>
  </li>
</ul>
```

Vedi `grid.html` per una griglia di tre card e per una griglia in un contenitore stretto.

## Storie

Il componente React `Grid` ha le sue storie in `src/ui/Grid.stories.tsx`: una per stato e per numero di colonne, compresi i casi difficili. Si aprono con `npm run storybook`, nel gruppo `Componenti/Grid`.
