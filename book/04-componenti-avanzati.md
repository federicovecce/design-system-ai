# Capitolo 4: componenti avanzati

Nel capitolo 3 abbiamo costruito il pulsante, il campo e la card. Sono componenti semplici: fanno una cosa, e il loro comportamento si capisce in un attimo. In questo capitolo ne aggiungiamo due che hanno più parti e più stati: la griglia, che dispone molti elementi uguali, e la combo box, un campo che suggerisce valori mentre si scrive.

Il codice è in `design-system/capitolo-04/components/`. I componenti del capitolo 3 non cambiano: li riusiamo dentro i nuovi.

## Quando un componente diventa avanzato

Un componente è avanzato quando ha uno di questi tratti:

- **più parti che devono restare sincronizzate**, come l'elenco e il campo della combo box;
- **un comportamento da tastiera** oltre al clic, come le frecce per scorrere un elenco;
- **una forma che dipende dallo spazio disponibile**, come una griglia che cambia numero di colonne.

Qui il rischio è più alto che nei componenti base. Una combo box scritta a metà può sembrare funzionante con il mouse e non esserlo con la tastiera, e chi usa un lettore di schermo non se ne accorge finché non prova. Per questo il capitolo non si limita a mostrare il codice: spiega il comportamento che il codice deve avere.

## La griglia

Una griglia dispone elementi uguali in colonne. Il caso tipico è una lista di card: ordini, prodotti, riquadri di un cruscotto.

```html
<div class="grid">
  <article class="card grid__item">
    <h3 class="card__title">Ordine n. 1042</h3>
    <p class="card__body">Consegna prevista giovedì.</p>
  </article>
  <article class="card grid__item">
    <h3 class="card__title">Ordine n. 1043</h3>
    <p class="card__body">In preparazione.</p>
  </article>
</div>
```

![La stessa griglia di card su schermo largo, con tre colonne affiancate, e su schermo stretto, con una colonna sola](images/08-griglia-colonne.svg)

### Come si adatta

La griglia non ha breakpoint scritti a mano. Le colonne hanno una larghezza minima, `--layout-column-min`, e si dividono lo spazio libero: `repeat(auto-fit, minmax(var(--layout-column-min), 1fr))`. Quando lo spazio non basta per due colonne, la griglia passa da sola a una colonna.

Questo è meglio di un breakpoint fisso per due motivi. Il primo: funziona con qualunque larghezza del contenitore, non solo con quella dello schermo. Il secondo: la regola sta in un token, quindi cambiare la larghezza minima si fa in un punto solo.

### Quando non usarla

- **Per un form.** I campi di un form restano in una colonna, come nel capitolo 3. Una griglia li dispone in due colonne e cambia l'ordine di lettura.
- **Per dati da confrontare.** Se l'utente deve confrontare valori riga per riga, serve una tabella: la griglia di card non mette i valori in colonne allineate per categoria. La tabella non è ancora nel sistema.

### Regole della griglia

- **L'ordine del codice è l'ordine di lettura.** La griglia è un contenitore visivo: se il CSS riordina gli elementi in modo diverso dal codice, lo screen reader legge un ordine e lo schermo ne mostra un altro. Non riordinare con `order`.
- **Niente altezze fisse.** Una card alta 120 pixel taglia il testo appena il font cresce. Lascia che l'elemento si espanda con il contenuto.
- **Un titolo per sezione.** Una griglia sta dentro una sezione con il suo titolo. Chi naviga per titoli deve trovarla.

## La combo box

Una combo box è un campo di testo che suggerisce valori. L'utente scrive le prime lettere, un elenco si filtra, e sceglie la voce giusta. Serve quando le opzioni sono molte e note: i paesi, i comuni, i prodotti di un catalogo.

```html
<div class="field">
  <label class="field__label" for="paese">Paese di residenza</label>
  <div class="combo-box">
    <input class="input combo-box__input" id="paese" type="text" role="combobox"
           autocomplete="off" aria-autocomplete="list"
           aria-expanded="false" aria-controls="paese-elenco">
    <ul class="combo-box__list" id="paese-elenco" role="listbox" hidden>
      <li class="combo-box__option" id="paese-it" role="option" aria-selected="false">Italia</li>
      <li class="combo-box__option" id="paese-fr" role="option" aria-selected="false">Francia</li>
    </ul>
  </div>
</div>
```

Il campo è un `combobox`, l'elenco è un `listbox`, e ogni suggerimento è un `option`. Sono tre ruoli diversi, e ognuno ha un compito preciso per chi usa uno screen reader.

![Una combo box con il campo scritto "I" e tre suggerimenti filtrati, con Italia evidenziata. A destra i tasti: freccia giù, Invio ed Esc](images/09-combo-box-tastiera.svg)

### Il focus resta sul campo

Il punto più importante della combo box è questo: quando l'utente sposta l'evidenziazione con le frecce, il focus non si sposta. Resta sul campo, dove l'utente scrive. L'opzione evidenziata viene comunicata con `aria-activedescendant`, che indica allo screen reader quale opzione è attiva.

La ragione è pratica. Se il focus andasse sull'opzione, l'utente non potrebbe più scrivere per restringere l'elenco, e il campo perderebbe il suo testo a ogni freccia. Il modello con il focus sul campo è quello che gli screen reader si aspettano per i combobox.

### La tastiera

| Tasto | Cosa fa |
|---|---|
| Freccia giù | apre l'elenco se è chiuso, poi sposta l'evidenziazione in basso |
| Freccia su | sposta l'evidenziazione in alto |
| Invio | sceglie l'opzione evidenziata, senza evidenziazione non fa nulla |
| Esc | chiude l'elenco e lascia il valore com'era |
| Tab | esce dal campo, senza scegliere |

Il comportamento sta in `combo-box.js`, che è poche decine di righe e non ha dipendenze. Il file contiene le stesse regole della tabella: ogni tasto ha un solo effetto, e nessun tasto cambia il valore senza una scelta esplicita.

### Gli stati

| Stato | Come si ottiene | Cosa si vede |
|---|---|---|
| Chiuso | nessuna scrittura, o Esc | solo il campo, `aria-expanded="false"` |
| Aperto | scrittura o freccia giù | l'elenco sotto il campo, `aria-expanded="true"` |
| Opzione evidenziata | frecce o mouse | sfondo `surface.subtle`, testo in grassetto |
| Scelta | Invio o clic | il campo prende il valore, `aria-selected="true"` |

Il mouse ha un comportamento a parte. Il clic su un'opzione usa `mousedown` e non `click`: così il campo non perde il focus prima che la scelta venga registrata.

### Le regole della combo box

- **Un'etichetta visibile.** Come per ogni campo, il placeholder non la sostituisce.
- **Il filtro ignora maiuscole e minuscole.** "ita" e "Ita" devono dare lo stesso risultato.
- **Un messaggio se non ci sono risultati.** "Nessun paese trovato" dice all'utente che il problema è nella ricerca. Un elenco vuoto senza testo sembra rotto.
- **Il valore libero va validato.** Se il campo deve avere un valore dell'elenco, la validazione avviene all'invio, con un messaggio di errore come nel capitolo 3. Non basta che l'utente abbia scritto qualcosa.
- **Altezza massima.** L'elenco usa `--layout-list-max` e scorre. Un elenco di cento voci non deve coprire la pagina.

### Errori tipici

**Il placeholder che fa da elenco.** Un campo con un `datalist` ha un comportamento diverso su ogni browser e su ogni sistema. Per un elenco che l'utente deve poter filtrare e controllare, la combo box ha un comportamento definito.

**Il focus che salta sull'opzione.** È la scelta più sbagliata: l'utente non può più scrivere, e lo screen reader cambia contesto a ogni freccia. Usa `aria-activedescendant`.

**Il clic senza tastiera.** Una combo box che funziona solo con il mouse non è accessibile. Verifica sempre con le frecce e con Invio.

**Un elenco senza `role="listbox"`.** Un `ul` di `li` cliccabili è un elenco per lo screen reader, non un elenco di scelta. I ruoli vanno dichiarati.

**Un `div` al posto del campo.** Un `div` contenteditable non è un campo di testo per lo screen reader né per i moduli. Usa un `input`.

## Insieme: una griglia di combo box

Un componente raramente sta da solo. Una griglia può contenere più card, e ogni card può avere un campo. Il punto da verificare è che l'elenco della combo box non venga tagliato dalla card. Per questo l'elenco è posizionato in modo assoluto e il contenitore del campo ha `position: relative`: l'elenco sale sopra le altre card, invece di spingere il contenuto.

## Prova: la tastiera senza mouse

Apri `design-system/capitolo-04/components/combo-box/combo-box.html` nel browser. Non toccare il mouse.

1. Premi Tab fino al campo "Paese di residenza". Il contorno di focus deve essere visibile.
2. Premi freccia giù: l'elenco si apre e Italia si evidenzia.
3. Premi freccia giù ancora: si evidenzia Francia. Freccia su riporta su Italia.
4. Premi Invio: il campo prende "Italia", e l'elenco si chiude.
5. Riapri con freccia giù, poi premi Esc: il campo resta "Italia".
6. Scrivi "fra": l'elenco mostra solo Francia.

Se un passo non funziona, controlla che `combo-box.js` sia caricato (l'ultima riga di `combo-box.html`) e che l'elenco abbia `role="listbox"`.

## Il repository dopo questo capitolo

```
design-system/capitolo-04/
├── tokens/
│   ├── tokens.json     # aggiunti layout.column.min e layout.list.max
│   └── tokens.css      # --layout-column-min e --layout-list-max
├── components/
│   ├── button/         # invariato
│   ├── input/          # invariato
│   ├── card/           # invariato
│   ├── grid/           # colonne responsive, senza breakpoint
│   └── combo-box/      # campo con elenco filtrabile, tastiera in combo-box.js
└── docs/
    └── regole-d-uso.md
```

Il `CLAUDE.md` punta a `capitolo-04`. Le versioni dei capitoli precedenti restano come sono.

## Domande frequenti

**La griglia non dovrebbe usare i breakpoint, come si fa di solito?** I breakpoint funzionano, ma richiedono di sapere in anticipo dove cambia il layout, e spesso ogni pagina ne definisce di propri. Con `auto-fit` la griglia reagisce alla larghezza del suo contenitore, che è quello che conta davvero.

**Perché la combo box non usa l'elemento `select` nativo?** Il `select` va benissimo per poche opzioni. Per liste lunghe, con filtro e ricerca, il `select` nativo non permette di scrivere per filtrare, e il comportamento cambia da un sistema all'altro. La combo box ha un comportamento unico, che possiamo verificare.

**Posso aggiungere una variante con più selezioni?** No, per ora. Una selezione multipla è un componente diverso, con regole sue: chip, rimozione, conteggio. Se serve, si propone come componente nuovo, con token e documentazione, come abbiamo visto nel capitolo 3.

## Verifica

- [ ] La griglia usa `--layout-column-min` e non ha breakpoint scritti a mano.
- [ ] La griglia non riordina gli elementi con `order`.
- [ ] La combo box ha `role="combobox"` sul campo e `role="listbox"` sull'elenco.
- [ ] Le frecce spostano l'evidenziazione con `aria-activedescendant`, senza spostare il focus.
- [ ] Invio sceglie, Esc chiude senza cambiare il valore, Tab esce senza scegliere.
- [ ] Un elenco senza risultati mostra un messaggio.
- [ ] L'elenco scorre oltre `--layout-list-max`.

## Esercizio

Aggiungi una combo box per "Città" con un elenco di sei città. Il campo deve avere un'etichetta, un messaggio se non ci sono risultati, e un messaggio di errore se l'utente invia il form senza una città valida.

Scrivi il componente usando solo le classi di `combo-box` e `input`, e il file `combo-box.js` così com'è. Se il comportamento ti sembra incompleto, proponilo come modifica al componente, e non scrivere un secondo script.

## Riepilogo

- Un componente è avanzato quando ha più parti, un comportamento da tastiera o una forma che dipende dallo spazio.
- La griglia si adatta da sola: le colonne hanno una larghezza minima, non breakpoint scritti a mano.
- La griglia non sostituisce un form né una tabella.
- La combo box tiene il focus sul campo e comunica l'opzione evidenziata con `aria-activedescendant`.
- Il comportamento della combo box si verifica con la tastiera, prima che con il mouse.
- Ogni tasto della combo box ha un effetto preciso, e nessuno cambia il valore senza una scelta.
