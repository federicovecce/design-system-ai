<!--
Livello: intermedio
Dipendenze: capitoli 2 e 3
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 4: componenti avanzati

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai costruire griglia, combo box e tabella di dati, con il loro comportamento da tastiera e i messaggi di stato.

Nel capitolo 3 abbiamo costruito il pulsante, il campo e la card. Sono componenti semplici: fanno una cosa, e il loro comportamento si capisce in un attimo. Questo capitolo ne aggiunge tre che hanno più parti, più stati e un comportamento da tastiera che va oltre il clic:

- la **griglia**, che dispone elementi uguali in colonne;
- la **combo box**, un campo che suggerisce valori mentre si scrive, con i suoi messaggi di errore e la sua modalità a selezione multipla;
- la **tabella di dati**, per confrontare valori riga per riga.

Il codice è in `design-system/capitolo-04/components/`. I componenti del capitolo 3 non cambiano: i nuovi li riusano.

## Quando un componente diventa avanzato

Un componente è avanzato quando ha uno di questi tratti:

- **più parti che devono restare sincronizzate**, come l'elenco e il campo della combo box, o l'intestazione e le celle di una tabella;
- **un comportamento da tastiera** oltre al clic, come le frecce per scorrere un elenco;
- **una forma che dipende dallo spazio disponibile**, come una griglia che cambia numero di colonne, o una tabella che è più larga dello schermo.

Qui il rischio è più alto che nei componenti base. Una combo box scritta a metà può sembrare funzionante con il mouse e non esserlo con la tastiera, e chi usa un lettore di schermo non se ne accorge finché non prova. Una tabella senza titolo o senza `scope` sembra corretta a occhio e risulta confusa per chi la legge con il lettore di schermo. Per questo il capitolo non si limita a mostrare il codice: spiega il comportamento che il codice deve avere, e come verificarlo. Per pattern complessi come la combo box e la tabella, il riferimento per l'accessibilità da tastiera e per i ruoli che legge il lettore di schermo è la guida W3C WAI-ARIA Authoring Practices (APG), `https://www.w3.org/WAI/ARIA/apg/`; le specifiche sono WAI-ARIA 1.2 (`https://www.w3.org/TR/wai-aria-1.2/`) e ARIA in HTML (`https://www.w3.org/TR/html-aria/`).

## La griglia

Una griglia dispone elementi uguali in colonne. Il caso tipico è una lista di card: ordini, prodotti, riquadri di un cruscotto.

```html
<ul class="grid">
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Ordine n. 1042</h3>
      <p class="card__body">Consegna prevista giovedì.</p>
    </article>
  </li>
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Ordine n. 1043</h3>
      <p class="card__body">In preparazione.</p>
    </article>
  </li>
</ul>
```

La griglia è un elenco (`ul`), e ogni card sta in un elemento dell'elenco (`li`). A occhio non cambia nulla, perché la griglia azzera gli stili dell'elenco. Per il lettore di schermo cambia molto: annuncia "elenco, 2 elementi", e l'utente sa subito quanti ordini ci sono e può saltare da uno all'altro. Se gli elementi non sono una serie dello stesso tipo, per esempio i riquadri eterogenei di un cruscotto, va bene anche un `div`.

C'è un'eccezione da conoscere: Safari con VoiceOver toglie la semantica di elenco a un `ul` senza marcatori, cioè con `list-style: none`, proprio come la griglia del sistema. Per non perderla si scrive il ruolo in modo esplicito, `<ul class="grid" role="list">`. La versione attiva e il pacchetto lo fanno, e il loro componente React `Grid` lo mette da solo; l'esempio di questo capitolo resta senza, per mostrare la forma più semplice, come il componente del capitolo 8. Non l'abbiamo potuto provare su VoiceOver: il comportamento è documentato, ma la verifica richiede un Mac.

![La stessa griglia di card su schermo largo, con tre colonne affiancate, e su schermo stretto, con una colonna sola](images/04-01-griglia-colonne.svg)

*Figura 4.1: la griglia cambia numero di colonne secondo lo spazio, senza breakpoint.*

### Come si adatta

La griglia non ha breakpoint scritti a mano. Le colonne hanno una larghezza minima, `--layout-column-min` (16 rem), e si dividono lo spazio libero:

```css
grid-template-columns: repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr));
```

Quando lo spazio non basta per due colonne, la griglia passa da sola a una colonna. La funzione `min(..., 100%)` copre l'ultimo caso: un contenitore più stretto di 16 rem. Senza, la colonna resterebbe larga 16 rem e uscirebbe dai bordi; con `min`, si restringe insieme al contenitore. In `grid.html` c'è un esempio di griglia in un contenitore stretto.

Il token è in `rem`, a differenza delle spaziature in `px`. È voluto: se l'utente ingrandisce il testo del browser, anche la larghezza minima delle colonne cresce, e le card passano a una colonna prima che il testo diventi illeggibile.

Questo è meglio di un breakpoint fisso per due motivi. Il primo: funziona con qualunque larghezza del contenitore, non solo con quella dello schermo. Una griglia dentro una colonna laterale stretta si comporta correttamente anche se lo schermo è largo. Il secondo: la regola sta in un token, quindi cambiare la larghezza minima si fa in un punto solo.

Lo spazio tra le colonne è `--space-md`, lo stesso in orizzontale e in verticale. Non c'è uno spazio diverso per riga e per colonna: se serve, è una variante da documentare.

### Quando non usarla

- **Per un form.** I campi di un form restano in una colonna, come nel capitolo 3. Una griglia li dispone in più colonne: l'ordine del codice resta quello, ma lo sguardo deve saltare a zig-zag da una colonna all'altra, ed è facile saltare un campo.
- **Per dati da confrontare.** Se l'utente deve confrontare valori riga per riga, serve una tabella: la griglia di card non allinea i valori per categoria. La tabella è più avanti in questo capitolo.

### Regole della griglia

- **L'ordine del codice è l'ordine di lettura.** La griglia è un contenitore visivo: se il CSS riordina gli elementi in modo diverso dal codice, il lettore di schermo legge un ordine e lo schermo ne mostra un altro. Non riordinare con `order`.
- **`min-width: 0` sugli elementi.** Senza questa regola, un testo lungo che non va a capo allarga la colonna e rompe la griglia. La classe `grid__item` la include.
- **Niente altezze fisse.** Una card alta 120 pixel taglia il testo appena il font cresce. Lascia che l'elemento si espanda con il contenuto.
- **Un titolo per sezione.** Una griglia sta dentro una sezione con il suo titolo. Chi naviga per titoli deve trovarla.
- **Un elemento a tutta riga, se serve.** `grid__item--full` occupa tutte le colonne: utile per un messaggio come "Nessun ordine trovato" dentro la griglia.

## La combo box

Una combo box è un campo di testo che suggerisce valori. L'utente scrive le prime lettere, un elenco si filtra, e sceglie la voce giusta. Serve quando le opzioni sono molte e note: i paesi, i comuni, i prodotti di un catalogo.

```html
<div class="field">
  <label class="field__label" for="paese">Paese di residenza</label>
  <div class="combo-box">
    <input class="input combo-box__input" id="paese" type="text" role="combobox"
           autocomplete="off" aria-autocomplete="list"
           aria-expanded="false" aria-controls="paese-elenco">
    <ul class="combo-box__list" id="paese-elenco" role="listbox"
        aria-label="Paesi suggeriti" hidden>
      <li class="combo-box__option" id="paese-it" role="option" aria-selected="false">Italia</li>
      <li class="combo-box__option" id="paese-fr" role="option" aria-selected="false">Francia</li>
    </ul>
  </div>
</div>
```

Il campo è un `combobox`, l'elenco è un `listbox`, e ogni suggerimento è un `option`. Sono tre ruoli diversi, e ognuno ha un compito preciso per chi usa un lettore di schermo. Il campo ha `aria-expanded` per dire se l'elenco è aperto, e `aria-controls` per dire quale elenco controlla. L'elenco ha un nome suo, con `aria-label`, perché alcuni lettori di schermo lo annunciano quando si apre.

### Prima di costruirla: basta un `select`?

Una combo box fatta a mano è il componente più delicato del sistema. Il modello ARIA che segue è standard, ma i lettori di schermo lo interpretano in modi diversi: un comportamento perfetto con NVDA può essere confuso con VoiceOver. Ogni modifica va provata con almeno due lettori di schermo.

Per questo la prima domanda è sempre se serve davvero. Per una scelta tra poche opzioni, fino a sette o otto, il `select` nativo è la soluzione migliore: funziona ovunque, con la tastiera e con ogni lettore di schermo, senza una riga di JavaScript. Il sistema lo documenta nel README dell'input, come `<select class="input">`: è la "forma minima" di cui parlava il capitolo 3. La combo box serve quando le opzioni sono tante da dover essere filtrate scrivendo.

![Una combo box con il campo scritto "I" e tre suggerimenti filtrati, con Italia evidenziata. A destra i tasti: freccia giù, Invio ed Esc](images/04-02-combo-box-tastiera.svg)

*Figura 4.2: la combo box con il focus sul campo e l'opzione evidenziata con le frecce.*

### Il focus resta sul campo

Il punto più importante della combo box è questo: quando l'utente sposta l'evidenziazione con le frecce, il focus non si sposta. Resta sul campo, dove l'utente scrive. L'opzione evidenziata viene comunicata con `aria-activedescendant`, che indica al lettore di schermo quale opzione è attiva.

La ragione è pratica. Se il focus andasse sull'opzione, l'utente non potrebbe più scrivere per restringere l'elenco, e il campo perderebbe il suo testo a ogni freccia. Il modello con il focus sul campo è quello che i lettori di schermo si aspettano per i combobox.

### La tastiera

| Tasto | Cosa fa |
|---|---|
| Freccia giù | apre l'elenco se è chiuso, poi sposta l'evidenziazione in basso |
| Freccia su | apre l'elenco se è chiuso, evidenziando l'ultima opzione; poi sposta l'evidenziazione in alto |
| Invio | sceglie l'opzione evidenziata (o la toglie, nella selezione multipla). Senza evidenziazione non fa nulla, e in un form lascia il normale invio |
| Esc | chiude l'elenco senza scegliere; il testo scritto resta nel campo |
| Backspace | a campo vuoto, nella selezione multipla, toglie l'ultimo chip |
| Tab | esce dal campo e chiude l'elenco, senza scegliere |

*Tabella 4.1: comandi da tastiera della combo box.*

Il comportamento sta in `combo-box.js`: circa 260 righe, commenti compresi, senza dipendenze. Il file segue le regole della tabella, e una in più che le riassume: nessun tasto cambia il valore senza una scelta esplicita.

Il modello di riferimento ARIA prevede anche tasti facoltativi che il componente non gestisce: Home e Fine per andare alla prima e all'ultima opzione, Alt + freccia giù per aprire l'elenco senza muovere l'evidenziazione. Sono elencati in testa allo script come limiti noti: se un giorno serviranno, si aggiungono lì, non in una pagina.

Il mouse ha un comportamento a parte. Il passaggio su un'opzione la evidenzia, come le frecce. Il clic usa `mousedown` e non `click`: così il campo non perde il focus prima che la scelta venga registrata, e l'elenco non si chiude a metà del gesto.

### Gli stati

| Stato | Come si ottiene | Cosa si vede |
|---|---|---|
| Chiuso | nessuna scrittura, o Esc | solo il campo, `aria-expanded="false"` |
| Aperto | scrittura o freccia giù | l'elenco sotto il campo, `aria-expanded="true"` |
| Opzione evidenziata | frecce o mouse | sfondo `surface.subtle`, testo in grassetto, barra a sinistra nel colore `focus` |
| Scelta | Invio o clic | il campo prende il valore, `aria-selected="true"` |
| Nessun risultato | il testo non corrisponde a nessuna opzione | messaggio di stato, vedi sotto |
| Errore | valore non valido all'invio | bordo `border.danger` e messaggio collegato, vedi sotto |

*Tabella 4.2: stati della combo box.*

L'evidenziazione merita una nota. Lo sfondo `surface.subtle` sul bianco ha un contrasto di circa 1,1:1: da solo si vede appena. Per questo l'opzione evidenziata ha anche il testo in grassetto e una barra verticale nel colore del focus, che sul bianco è circa 7,8:1. Chi vede poco il contrasto, o usa uno schermo al sole, capisce comunque dove si trova.

### Nessun risultato e errore: due messaggi diversi

Una combo box può mostrare due messaggi, e confonderli è un errore comune.

**Nessun risultato** significa che l'elenco non contiene quello che l'utente cerca. Non dice che il valore è sbagliato, dice che la ricerca non trova nulla. Il messaggio è un paragrafo con `role="status"`, così il lettore di schermo lo annuncia mentre l'utente scrive, senza spostare il focus:

```html
<p class="combo-box__empty" role="status"
   data-message="Nessun paese trovato. Prova con le prime lettere."></p>
```

Il paragrafo è sempre nella pagina, ma vuoto. Il testo sta in `data-message`: lo script lo inserisce quando l'elenco è aperto e nessuna opzione corrisponde, e lo toglie quando torna almeno un suggerimento. Vuoto, il paragrafo non occupa spazio.

Perché non nasconderlo con `hidden` e mostrarlo quando serve, come sembrerebbe naturale? Perché una regione `role="status"` funziona così: il lettore di schermo la tiene d'occhio, e annuncia i *cambiamenti del suo testo*. Se la regione stessa compare all'improvviso, molti lettori di schermo non la stavano osservando e restano in silenzio. La regola generale: una regione di stato deve esistere prima del messaggio che annuncia.

**Errore** significa che il valore inviato non è valido. Qui serve il modello del capitolo 3: `aria-invalid="true"` sul campo, un messaggio di testo che dice che cosa fare, e `aria-describedby` che collega i due:

```html
<div class="field">
  <label class="field__label" for="paese">Paese di residenza</label>
  <div class="combo-box" data-required>
    <input class="input combo-box__input" id="paese" role="combobox" ...>
    ...
  </div>
  <p class="field__message field__message--error" id="paese-errore" hidden>
    Scegli un paese dall'elenco.
  </p>
</div>
```

Il messaggio di errore compare quando l'utente invia il form, non mentre scrive. Un valore è valido se corrisponde a un'opzione dell'elenco: scrivere un testo libero che non è nell'elenco è un errore, non una scelta. `data-required` sul contenitore rende la scelta obbligatoria.

Il controllo lo fa `combo-box.js`. All'invio del form, se il valore non è valido, lo script mostra il messaggio, mette `aria-invalid="true"`, aggiunge il messaggio ad `aria-describedby` e porta il focus sul campo: è il modello del capitolo 3, applicato in automatico. Appena l'utente sceglie un'opzione valida, l'errore sparisce, senza aspettare un nuovo invio. Nella pagina basta scrivere il messaggio, nascosto, nel `.field`.

Il motivo per cui il messaggio di nessun risultato non è un errore è pratico. Un errore collegato al campo viene letto quando l'utente ci entra. Un messaggio di stato viene annunciato subito, mentre scrive. Se li scambi, l'utente sente "non valido" mentre sta ancora cercando.

### La selezione multipla

Alcune combo box devono accettare più valori: le lingue parlate, i reparti a cui si assegna una persona, le categorie di un articolo. Per questo il componente ha una modalità multipla, attivata con l'attributo `data-multiple` sul contenitore `.combo-box`:

```html
<div class="combo-box" data-multiple>
  <input class="input combo-box__input" id="lingue" role="combobox" ...>
  <ul class="combo-box__list" id="lingue-elenco" role="listbox"
      aria-multiselectable="true" hidden>
    <li class="combo-box__option" id="lingua-it" role="option" aria-selected="true">Italiano</li>
    <li class="combo-box__option" id="lingua-en" role="option" aria-selected="false">Inglese</li>
  </ul>
  <p class="combo-box__empty" role="status" data-message="Nessuna lingua trovata."></p>
  <ul class="combo-box__chips" aria-label="Lingue scelte"></ul>
</div>
```

![Selezione multipla: un campo con due chip, Italiano e Inglese, ciascuno con una X per toglierlo, e un elenco con le due scelte segnate da una spunta](images/04-03-selezione-multipla.svg)

*Figura 4.3: nella modalità multipla le scelte sono chip sotto il campo, e l'elenco resta aperto.*

Le differenze rispetto alla modalità singola sono quattro:

- **L'elenco resta aperto dopo Invio.** Chi sceglie più valori non deve riaprire l'elenco a ogni voce. Invio aggiunge la scelta o la toglie se era già presente, e l'evidenziazione resta sulla voce: un secondo Invio annulla la scelta appena fatta.
- **L'elenco dichiara `aria-multiselectable="true"`.** Il lettore di schermo annuncia che è possibile scegliere più voci, e ogni opzione scelta ha `aria-selected="true"`.
- **Le scelte compaiono come chip.** Ogni chip è un elemento della lista `.combo-box__chips`, con il nome della scelta e un pulsante per toglierla.
- **Le scelte vengono inviate con il form.** Il campo di testo serve solo a filtrare, e il suo contenuto non è una scelta. Per questo lo script sposta il `name` del campo su un campo nascosto per ogni chip: un form con tre lingue scelte invia `lingue=Italiano`, `lingue=Inglese`, `lingue=Francese`. Senza questo passaggio, il server riceverebbe solo il testo del filtro, di solito vuoto.

### Il pulsante per togliere una scelta

Il pulsante di rimozione di un chip è un vero `button` con un nome:

```html
<button class="combo-box__chip-remove" type="button" aria-label="Rimuovi Italiano">×</button>
```

Il `×` non si legge, perché il nome è in `aria-label`. Senza il nome, il lettore di schermo annuncia "pulsante, ×", e l'utente non sa quale scelta toglierà. Il pulsante è raggiungibile con Tab, e dopo il clic il focus torna sul campo, così l'utente può continuare a scrivere.

Il simbolo è piccolo, ma il pulsante no: misura almeno 24 × 24 px, la dimensione dei controlli toccabili vista nel capitolo 3. Il CSS lo ottiene con `min-width` e `min-height` uguali a `--space-lg`, senza ingrandire la X.

Le scelte sono sempre visibili, anche quando l'elenco si chiude. Non nasconderle dietro un conteggio come "3 lingue": l'utente deve poter vedere quali sono, e toglierne una senza aprire nulla.

### Errori comuni

**Il `datalist` al posto della combo box.** Un campo con un `datalist` sembra una combo box gratis, ma ha un comportamento diverso su ogni browser e su ogni sistema, e il suo aspetto non si può adattare ai token. Per poche opzioni usa un `select`; per un elenco lungo da filtrare, la combo box.

**L'elenco che resta aperto.** Una combo box che si chiude solo con un clic fuori lascia l'elenco aperto quando l'utente esce con Tab, sopra il contenuto che sta cercando di leggere. L'elenco si chiude anche quando il focus lascia il componente.

**Le scelte multiple che non arrivano al server.** I chip sono testo, non campi. Senza un campo nascosto per ogni scelta, il form invia solo il testo del filtro.

**Il focus che salta sull'opzione.** È la scelta più sbagliata: l'utente non può più scrivere, e il lettore di schermo cambia contesto a ogni freccia. Usa `aria-activedescendant`.

**Il clic senza tastiera.** Una combo box che funziona solo con il mouse non è accessibile. Verifica sempre con le frecce, con Invio e con Esc.

**Un elenco senza `role="listbox"`.** Un `ul` di `li` cliccabili è un elenco per il lettore di schermo, non un elenco di scelta. I ruoli vanno dichiarati.

**Un `div` al posto del campo.** Un `div` contenteditable non è un campo di testo per il lettore di schermo né per i moduli. Usa un `input`.

**Messaggi di nessun risultato o di errore senza ruolo.** Un paragrafo che compare sotto il campo, senza `role="status"` o senza `aria-describedby`, non viene annunciato. Chi usa il lettore di schermo non sa che la ricerca è vuota. E una regione di stato nascosta con `hidden` e poi mostrata spesso non viene annunciata comunque: deve esserci già, vuota.

**Chip senza pulsante con nome.** Un chip con una X che non ha `aria-label` è un pulsante senza nome.

## La tabella di dati

Una tabella serve a confrontare valori dello stesso tipo, riga per riga: ordini, movimenti, prodotti con prezzo e disponibilità. Nella forma di questo capitolo l'unico controllo è l'ordinamento delle colonne: le altre interazioni, come la selezione delle righe, arrivano più avanti.

```html
<div class="table-wrap" tabindex="0" role="region" aria-labelledby="ordini-caption">
  <table class="table">
    <caption id="ordini-caption" class="table__caption">Ordini del mese</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending">
          <button class="table__sort" type="button">Ordine <span class="table__sort-mark" aria-hidden="true">▲</span></button>
        </th>
        <th scope="col">Cliente</th>
        <th scope="col" class="table__cell--num">Totale</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">1042</th>
        <td>Rossi Srl</td>
        <td class="table__cell--num">249,00 €</td>
      </tr>
    </tbody>
  </table>
</div>
```

![Anatomia di una tabella: titolo sopra, intestazioni con freccia di ordinamento, colonna Totale allineata a destra](images/04-04-tabella-dati.svg)

*Figura 4.4: le parti di una tabella di dati, dal titolo alla colonna numerica.*

### Le parti

1. **Contenitore** (`.table-wrap`): fa scorrere la tabella in orizzontale su schermi stretti, invece di spingere fuori tutto il layout. È focusabile (`tabindex="0"`) e ha un nome (`aria-labelledby`), così la tastiera può scorrerlo e il lettore di schermo lo annuncia con il suo titolo.
2. **Titolo** (`caption`): dice che cosa contiene la tabella. Va sempre presente: chi usa il lettore di schermo lo trova nell'elenco delle tabelle e sa di che cosa parla.
3. **Intestazioni di colonna** (`th scope="col"`): una per colonna. Lo `scope` dice al lettore di schermo a quale colonna appartiene ogni cella, anche quando l'utente si sposta da una cella all'altra.
4. **Intestazione di riga** (`th scope="row"`): solo sulla prima colonna, quando identifica la riga, come il numero d'ordine.
5. **Colonna numerica** (`.table__cell--num`): allineata a destra, con cifre a larghezza uguale (`tabular-nums`), così le cifre si confrontano a colpo d'occhio.

### Ordinamento

Una colonna ordinabile ha un pulsante dentro la sua intestazione (`.table__sort`). Il `th` dichiara lo stato con `aria-sort`:

| Valore | Significato |
|---|---|
| `ascending` | ordinata in modo crescente |
| `descending` | ordinata in modo decrescente |
| `none`, o attributo assente | non ordinata ora |

*Tabella 4.3: valori di `aria-sort` in una colonna ordinabile.*

Una sola colonna è ordinata alla volta: quando l'utente ne sceglie un'altra, `aria-sort` si toglie dalla precedente. Il segno ▲ o ▼ è decorativo: lo stato è in `aria-sort`, non nel simbolo.

Il componente non contiene la logica di ordinamento: quella è codice della pagina, perché dipende dai dati. Ordinare testi, numeri in formato italiano come "1.120,00 €" o date richiede regole diverse, e con molti dati l'ordinamento lo fa il server. In `table.html` trovi un esempio di questo codice, una quarantina di righe dentro la pagina: ordina le righe, aggiorna `aria-sort` e il simbolo. È un esempio da adattare, non una parte del componente.

Non ordinare solo cambiando l'aspetto, senza `aria-sort`: il lettore di schermo non saprebbe come sono ordinate le righe, e l'utente non avrebbe modo di saperlo.

### Quando non usarla

- **Per disporre card o riquadri.** Quelli sono elementi con una struttura propria: per quelli serve la griglia.
- **Per impaginare una pagina.** Una tabella serve a leggere dati. Usarla per allineare elementi di layout confonde il lettore di schermo, che la annuncia come una tabella di dati.
- **Per un form.** Un form con etichette e campi non è una tabella, anche se a occhio ci somiglia.

### Quando la tabella non basta

La tabella di questo capitolo serve a leggere e ordinare. I bisogni che la superano, uno per riga:

- **selezione delle righe**, con una casella per riga e una per tutte: capitolo 15;
- **intestazione fissa** mentre si scorre: un `position: sticky` sulle intestazioni, che il componente non ha;
- **densità**, cioè righe più basse per vedere più dati: il capitolo 14 spiega perché il sistema non l'ha ancora;
- **paginazione**: capitolo 15 e Appendice C; con migliaia di righe caricate un po' alla volta (virtualizzazione), la tabella dichiara il totale con `aria-rowcount` e la posizione di ogni riga con `aria-rowindex`;
- **navigazione con le frecce** da una cella all'altra: richiede un altro ruolo, come spiegato sotto;
- **stati vuoto e caricamento**: capitolo 15 e Appendice C.

Il criterio per scegliere: `table` per leggere dati, anche con un pulsante o una casella in qualche cella. Il ruolo `grid` (da non confondere con la griglia di card del sistema) serve solo quando le celle sono interattive e ci si muove tra loro con le frecce, come in un foglio di calcolo. Allora è un componente nuovo, con la sua tastiera e il suo README: si propone, non si ottiene aggiungendo un attributo alla tabella.

### Regole della tabella

- **Ogni tabella ha un titolo** (`caption`), e il contenitore ha un nome.
- **Le intestazioni sono `th`**, con `scope`. Un `td` in grassetto non è un'intestazione per il lettore di schermo.
- **I numeri sono allineati a destra** con `.table__cell--num`, e nella stessa unità: non mescolare euro e percentuali nella stessa colonna.
- **Niente celle unite** (`colspan`, `rowspan`) nelle tabelle di dati. Rendono difficile seguire una colonna con il lettore di schermo. Se servono, la tabella probabilmente va divisa.
- **Le righe non cambiano colore al passaggio del mouse.** È una scelta del sistema, come l'assenza di hover sul campo nel capitolo 3: meno stati, meno combinazioni da verificare. In tabelle molto larghe l'evidenziazione della riga aiuta a seguirla con lo sguardo; se serve, diventa una variante documentata, non una regola aggiunta in una pagina.

### Errori comuni

**La tabella senza titolo.** Una tabella con solo colonne e valori sembra chiara, ma il lettore di schermo non sa di che cosa parla. Aggiungi sempre la `caption`.

**Le intestazioni che sono `td`.** A occhio il risultato è identico, ma il lettore di schermo non associa i valori alle colonne.

**La freccia come unico segnale di ordinamento.** Un simbolo senza `aria-sort` dice a chi vede che cosa è ordinato, ma non a chi usa il lettore di schermo.

**La tabella che spinge fuori la pagina.** Senza `.table-wrap` con scorrimento, una tabella larga allarga tutta la pagina su telefono.

## Insieme: componenti dentro una griglia

Un componente raramente sta da solo. Una griglia può contenere più card, e ogni card può avere un campo o una tabella. Due cose da verificare.

La prima: l'elenco della combo box non deve essere tagliato dalla card. Per questo l'elenco è posizionato in modo assoluto e il contenitore del campo ha `position: relative`: l'elenco sale sopra le altre card, invece di spingere il contenuto.

La seconda: la tabella dentro una card deve scorrere nel suo contenitore. Il `.table-wrap` ha `overflow-x: auto`, quindi una tabella larga scorre dentro la card senza allargarla.

Le due regole insieme hanno una conseguenza: una combo box non va messa dentro una tabella. Un contenitore che scorre taglia tutto ciò che esce dai suoi bordi, compreso l'elenco dei suggerimenti, che resterebbe nascosto a metà. Se una riga deve essere modificabile, la modifica avviene fuori dalla tabella, per esempio in un form sotto, o in una pagina di dettaglio.

È un limite di questo componente, non una regola del web. Un elenco mostrato con l'attributo `popover` sale nel *top layer*, un livello sopra la pagina che nessun contenitore taglia, e l'*anchor positioning* del CSS lo aggancia al campo (`anchor-name`). Il supporto c'è nei browser principali: `popover` da Chrome 114, Firefox 125 e Safari 17; `anchor-name` da Chrome 125, Firefox 147 e Safari 26 (verificato a dicembre 2026 sui dati di MDN). La combo box del sistema non lo usa: finché non lo fa, la regola resta.

## Il repository dopo questo capitolo

```text
design-system/capitolo-04/
├── tokens/
│   ├── tokens.json     # aggiunti layout.column.min e layout.list.max
│   └── tokens.css      # --layout-column-min e --layout-list-max
├── components/
│   ├── button/         # invariato
│   ├── input/          # invariato nel codice, README con il select nativo
│   ├── card/           # invariato
│   ├── grid/           # colonne responsive, senza breakpoint, anche come elenco
│   ├── combo-box/      # campo con elenco filtrabile, messaggi, validazione, selezione multipla
│   └── table/          # tabella di dati, con intestazioni ordinabili
└── docs/
    └── regole-d-uso.md # una riga per ogni componente avanzato
```

I due token nuovi sono i primi in `rem`. Le spaziature restano in `px`, perché sono la distanza tra elementi già noti; le misure di layout invece devono crescere quando l'utente ingrandisce il testo del browser. L'Appendice A riporta la differenza.

Il `CLAUDE.md` punta a `capitolo-04`. Le versioni dei capitoli precedenti restano come sono.

## Prova: la tastiera senza mouse

Apri `design-system/capitolo-04/components/combo-box/combo-box.html` nel browser. Non toccare il mouse.

1. Premi Tab fino al campo "Paese di residenza". Il contorno di focus deve essere visibile.
2. Senza scrivere nulla, premi Tab fino al pulsante "Salva" (passi prima dal campo "Lingue parlate", che è valido e non blocca l'invio, e dal pulsante × di "Italiano") e premi Invio. Il form non si invia: il focus torna sul campo, il bordo diventa rosso e compare "Scegli un paese dall'elenco.".
3. Premi freccia giù: l'elenco si apre e Italia si evidenzia, con la barra a sinistra.
4. Premi freccia giù ancora: si evidenzia Francia. Freccia su riporta su Italia.
5. Premi Invio: il campo prende "Italia", l'elenco si chiude, e l'errore sparisce.
6. Riapri con freccia giù, poi premi Esc: l'elenco si chiude e il campo resta "Italia".
7. Cancella il testo e scrivi "fra": l'elenco mostra solo Francia.
8. Cancella di nuovo e scrivi "xyz": compare il messaggio "Nessun paese trovato".
9. Premi Tab: il focus passa al campo successivo, e l'elenco si chiude.

Ora sei nel campo "Lingue parlate", che è in modalità multipla. Italiano è già scelta, e compare come chip.

10. Premi freccia giù due volte, fino a "Inglese", poi Invio: la voce si aggiunge come chip, l'elenco resta aperto e "Inglese" resta evidenziata.
11. Premi Invio di nuovo: il chip "Inglese" sparisce.
12. Con il campo vuoto, premi Backspace: si toglie l'ultimo chip, Italiano.
13. Aggiungi due lingue e premi Tab: il focus passa ai pulsanti × dei chip. Su ognuno il lettore di schermo dice "Rimuovi" e il nome della lingua.

Se un passo non funziona, controlla che `combo-box.js` sia caricato (l'ultima riga di `combo-box.html`) e che l'elenco abbia `role="listbox"`.

Per la tabella, apri `table.html` e premi Tab: il contenitore riceve il focus, e con le frecce lo puoi scorrere se è più largo dello schermo. Premi ancora Tab fino al pulsante "Totale" e premi Invio: le righe si ordinano per totale crescente, il simbolo ▲ passa sulla colonna Totale e `aria-sort` si sposta con lui. Un secondo Invio inverte l'ordine. Con un lettore di schermo, entrando nell'intestazione senti "ordinato in modo crescente" o "decrescente".

## Domande frequenti

**La griglia non dovrebbe usare i breakpoint, come si fa di solito?** I breakpoint funzionano, ma richiedono di sapere in anticipo dove cambia il layout, e spesso ogni pagina ne definisce di propri. Con `auto-fit` la griglia reagisce alla larghezza del suo contenitore, che è quello che conta davvero.

**Perché la combo box non usa l'elemento `select` nativo?** Il `select` va benissimo per poche opzioni, ed è quello che il sistema raccomanda in quel caso, come `<select class="input">`. Per liste lunghe il `select` nativo non permette di scrivere per filtrare: l'utente deve scorrere duecento paesi. La combo box serve lì, e il prezzo è un componente da verificare con più lettori di schermo.

**Una combo box a selezione multipla è un altro componente?** No: è la stessa combo box con `data-multiple`. Cambiano il comportamento di Invio, la chiusura dell'elenco e la presenza dei chip, ma il campo, il filtro e la tastiera restano gli stessi. Per due sole opzioni, invece, servono caselle di spunta, che il sistema non ha ancora.

**Perché la tabella non ha un ordinamento automatico?** Perché l'ordinamento dipende dai dati: date, numeri, testi, e a volte il server. Il componente fornisce il contratto (`aria-sort`, il pulsante nell'intestazione), e la pagina fornisce la logica. Così lo stesso componente funziona con dati locali e con dati dal server. L'esempio in `table.html` mostra la logica per dati locali.

**Perché la combo box ha la validazione nello script, e la tabella no?** Perché la regola della combo box non dipende dai dati: un valore è valido se è uno di quelli nell'elenco, sempre. È la stessa regola in ogni pagina, quindi sta nel componente. L'ordinamento della tabella cambia da una pagina all'altra, quindi sta nella pagina.

**Un messaggio di errore può stare in un tooltip?** No, per le stesse ragioni del capitolo 3: il tooltip non è raggiungibile da tastiera e non è letto con certezza dal lettore di schermo.

## Riepilogo

- Un componente è avanzato quando ha più parti, un comportamento da tastiera o una forma che dipende dallo spazio.
- La griglia si adatta da sola: le colonne hanno una larghezza minima, non breakpoint scritti a mano, e si restringono nei contenitori stretti. Una serie di elementi uguali è un elenco. Non sostituisce un form né una tabella.
- Prima di una combo box, chiediti se basta un `select`. Se serve la combo box, tiene il focus sul campo e comunica l'opzione evidenziata con `aria-activedescendant`.
- Il messaggio di nessun risultato è uno stato, in una regione sempre presente, annunciato mentre si scrive. L'errore è collegato al campo, compare all'invio e sparisce con una scelta valida. Non vanno confusi.
- La selezione multipla è la stessa combo box con `data-multiple`: l'elenco resta aperto, le scelte sono chip con un pulsante con nome, e arrivano al server come campi nascosti.
- La tabella ha un titolo, intestazioni `th` con `scope`, numeri allineati a destra, e un ordinamento dichiarato con `aria-sort`.
- Ogni tasto ha un effetto preciso, e nessuno cambia il valore senza una scelta esplicita.

## Errori comuni

Gli errori di ciascun componente sono elencati nella sua sezione: la combo box e la tabella hanno i loro. Qui ci sono quelli che riguardano i tre componenti insieme, e che l'assistente AI fa più spesso quando gli chiedi "una pagina con un elenco".

**Una griglia con i breakpoint.** L'assistente scrive tre media query per passare da una a due a tre colonne. Funziona sullo schermo su cui l'ha provata, e si rompe quando la griglia finisce in una colonna laterale. La griglia del sistema ha una larghezza minima per colonna e nessuna soglia.

**Card per dati da confrontare.** Ordini, importi e date in una griglia di card sono belli da vedere e difficili da confrontare: lo sguardo deve cercare lo stesso valore in posti diversi. Se l'utente confronta righe, serve una tabella.

**Un componente riscritto nella pagina.** Una combo box "semplificata" scritta nella pagina perde la tastiera, i messaggi e la validazione. Si usa quella del sistema, con il suo script, o un `select` se le opzioni sono poche.

**L'ordine visivo diverso da quello del codice.** `order` o `grid-row` spostano un elemento sullo schermo ma non nella lettura: il lettore di schermo e il Tab seguono il codice.

**Un'altezza fissa per allineare le card.** Le card della stessa riga sembrano più ordinate, finché il font cresce o una traduzione è più lunga: allora il testo viene tagliato. Le regole della griglia lo vietano.

## Verifica

- [ ] La griglia usa `--layout-column-min` e non ha breakpoint scritti a mano.
- [ ] La griglia non esce da un contenitore stretto.
- [ ] Una griglia di elementi dello stesso tipo è un elenco `ul`.
- [ ] La griglia non riordina gli elementi con `order`.
- [ ] Per poche opzioni c'è un `select`, non una combo box.
- [ ] La combo box ha `role="combobox"` sul campo e `role="listbox"` sull'elenco.
- [ ] Le frecce spostano l'evidenziazione con `aria-activedescendant`, senza spostare il focus.
- [ ] Invio sceglie, Esc chiude senza scegliere, Tab esce e chiude l'elenco.
- [ ] Il messaggio di nessun risultato è `role="status"`, sempre presente, e non è un errore.
- [ ] L'errore della combo box è collegato con `aria-invalid` e `aria-describedby`, compare all'invio e sparisce con una scelta valida.
- [ ] Nella selezione multipla ogni chip ha un pulsante di rimozione con `aria-label`, di almeno 24 × 24 px.
- [ ] Nella selezione multipla il form invia tutte le scelte.
- [ ] La tabella ha una `caption`, intestazioni `th` con `scope`, e il contenitore è focusabile.
- [ ] L'ordinamento è dichiarato con `aria-sort`, non solo con un simbolo.
- [ ] L'elenco scorre oltre `--layout-list-max`.

## Esercizio

Aggiungi a un form una combo box per "Città" con un elenco di sei città, in modalità singola e obbligatoria. Il campo deve avere un'etichetta, un messaggio se non ci sono risultati, e un messaggio di errore se l'utente invia il form senza una città valida.

Usa le classi di `combo-box` e `input`, `data-required` e `combo-box.js` così com'è: la validazione all'invio la fa già lo script, a te resta da scrivere il messaggio. Se il comportamento ti sembra incompleto, proponilo come modifica al componente, e non scrivere un secondo script.

Poi aggiungi una tabella con sei città e tre colonne (nome, provincia, abitanti). La colonna degli abitanti deve essere numerica, con un'intestazione ordinabile. Per l'ordinamento parti dal codice di esempio di `table.html`: è codice di pagina, quindi qui puoi adattarlo. Controlla che "1.250.000" venga dopo "980.000".

Infine, chiedi gli stessi due componenti a un assistente AI, indicandogli i README, e confronta il risultato con la lista di verifica.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *WAI-ARIA 1.2* (W3C, 2023), `https://www.w3.org/TR/wai-aria-1.2/`.
- *ARIA in HTML* (W3C), `https://www.w3.org/TR/html-aria/`.
- *WAI-ARIA Authoring Practices Guide (APG)* (W3C WAI), `https://www.w3.org/WAI/ARIA/apg/`.
