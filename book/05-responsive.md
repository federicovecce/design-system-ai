<!--
Livello: intermedio
Dipendenze: capitoli 2, 3 e 4
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 5: design system responsive

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai scegliere tra container query, soglia di pagina e nessuna delle due, e rendere testi e controlli adatti allo zoom e al tocco.

Nel capitolo 4 la griglia si è adattata da sola: le colonne hanno una larghezza minima, e quando lo spazio non basta passano a una colonna. Senza un solo breakpoint scritto a mano. È un buon inizio, ma non copre tutto. Uno schermo non è mai un solo tipo di schermo: un telefono in verticale, un tablet, un portatile con la finestra mezza aperta, un monitor con il testo ingrandito al 200%. E non tutto quello che cambia con la larghezza si risolve con una griglia.

Questo capitolo aggiunge il responsive al sistema. Non come una lista di media query, ma come un insieme di decisioni: dove vive la soglia, quali token cambiano, quando serve cambiare la struttura, e come verificare il risultato. Le regole che ne derivano sono in fondo al capitolo; il capitolo 16 le riprende insieme alle altre regole per l'AI.

Il codice è in `design-system/capitolo-05/`. Rispetto al capitolo 4, cambiano i token di tipografia (da `px` a `rem`), si aggiungono il token `target.min`, le tre soglie `layout.breakpoint.sm`, `md` e `lg` e il file `docs/breakpoint.md`. I componenti restano quelli del capitolo 4, con una sola modifica: il pulsante ha un'altezza minima di 44 px invece di un'altezza che dipende solo dal testo.

## Lo stesso componente, in posti diversi

![Stessa card in due contenitori: su un'area larga ha immagine e testo affiancati, in una colonna laterale stretta sono impilati](images/05-01-card-in-due-posti.svg)

*Figura 5.1: la stessa card in un'area larga e in una colonna laterale. Reagisce allo spazio del contenitore, non allo schermo.*

Una card può stare a tutta pagina su un portatile, oppure in una colonna laterale larga 280 px. Nel primo caso ha senso disporre immagine e testo affiancati. Nel secondo no. Lo schermo è lo stesso, ma lo spazio disponibile alla card è diverso.

Le media query guardano la larghezza della finestra (`viewport`). Le **container query** guardano la larghezza del contenitore in cui il componente si trova. Per un componente riusabile sono la scelta giusta: il componente decide come cambiare in base allo spazio che ha, non in base allo schermo che lo ospita.

```css
.card-slot {
  container-type: inline-size;
}

.card {
  display: grid;
  gap: var(--space-md);
}

@container (min-width: 28rem) {
  .card {
    grid-template-columns: 8rem 1fr;
  }
}
```

Il contenitore (`.card-slot`) dichiara `container-type: inline-size`: il browser misura la sua larghezza. La regola `@container` sta sul figlio e si applica quando la larghezza del contenitore supera la soglia. La card non sa quale schermo la ospita, e può stare ovunque senza essere riscritta.

Le container query sono in tutti i browser principali dal 2023: Chrome 105, Firefox 110, Safari 16 (verificato a dicembre 2026 sui dati di MDN). Per un sistema che deve durare anni conviene comunque verificare il supporto del pubblico reale, e tenere una versione semplice come fallback: una colonna sola funziona sempre.

## Una soglia non entra in una media query

Qui il libro incontra un limite concreto. Il capitolo 2 ha detto che i valori devono stare nei token. Prova a scrivere un breakpoint come token:

```css
:root {
  --bp-md: 48rem;
}

@media (min-width: var(--bp-md)) {
  /* questa regola non viene applicata */
}
```

Non funziona. Le variabili CSS non si possono usare dentro `@media`: il browser valuta la condizione prima di sostituire i valori. È un limite del linguaggio, non un errore di scrittura, e l'assistente AI lo incontra spesso perché sembra logico.

![Due strade per una soglia: nei componenti una container query con la soglia nel loro CSS, nelle pagine una media query con la soglia copiata da docs/breakpoint.md](images/05-02-soglie-componenti-pagine.svg)

*Figura 5.2: le due strade per una soglia. Nei componenti una container query, nelle pagine una media query con il valore copiato da `docs/breakpoint.md`.*

Il sistema ha quindi due strade, e le usa entrambe, ciascuna nel suo caso.

1. **Container query, nei componenti.** Le soglie dei componenti non sono media query: sono soglie di contenitore, scritte nel CSS del componente accanto al suo README. Il componente resta autonomo. La soglia di un componente è locale: si scrive in `rem` nel suo CSS, con un commento che dice perché quel valore, e non diventa un token. Anche qui le variabili CSS non entrano nella condizione: `@container (min-width: var(--x))` non funziona, per la stessa ragione di `@media`.
2. **Media query, nelle pagine e nel layout.** Per la struttura della pagina (per esempio la navigazione) servono le media query. Le soglie sono token in `tokens.json`; il riferimento per chi scrive una media query è un solo file, `docs/breakpoint.md`, e nel CSS il valore si copia con un commento che rimanda a quel file.

```css
/* soglia: layout.breakpoint.md, vedi docs/breakpoint.md */
@media (min-width: 48rem) {
  .site-nav__toggle {
    display: none;
  }
}
```

Il file `docs/breakpoint.md` ha una tabella con le soglie del sistema. Così chi cambia una soglia sa dove cercarle tutte, e l'AI legge un unico punto di riferimento:

| Nome | Valore | Uso |
|---|---|---|
| `layout.breakpoint.sm` | 30rem (480 px) | Dal telefono al telefono largo: cambia solo l'ordine di alcuni elementi |
| `layout.breakpoint.md` | 48rem (768 px) | Navigazione, colonne laterali |
| `layout.breakpoint.lg` | 64rem (1024 px) | Layout a più colonne della pagina |

*Tabella 5.1: soglie di pagina del sistema e loro uso.*

Le soglie sono comunque token: stanno in `tokens.json` come `layout.breakpoint.sm`, `md` e `lg`, ciascuna con una `$description`, e diventano variabili in `tokens.css`. Il nome e il valore hanno quindi una fonte sola, `tokens.json`; `docs/breakpoint.md` ne riporta la tabella e spiega come si usano. Quello che il token non può fare è entrare in una `@media`: lì il valore è copiato a mano nel CSS, come i colori in `tokens.css` fino al capitolo 6. Dal capitolo 7 le pagine scritte con Tailwind prendono le soglie dai token. Per le media query scritte a mano non c'è un controllo: il capitolo 17 constata che nel CSS dei componenti non ce ne sono con soglie di schermo, e la regola si verifica in revisione. Non è una soluzione elegante, ma è onesta: il linguaggio non permette di fare di meglio.

## Il limite dello standard: niente valori fluidi

Una tipografia fluida, che cresce con la larghezza della finestra, si scrive in CSS con `clamp()`:

```css
font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem);
```

Lo standard DTCG (Appendice A) non ha un tipo per questo. Una `dimension` ha un numero e un'unità, `px` o `rem`, e nient'altro. Una funzione come `clamp()` non è un valore del formato.

![Grafico: la dimensione del testo cresce con una curva continua tratteggiata, oppure a gradini fissi che cambiano solo a una soglia](images/05-03-font-passi-contro-clamp.svg)

*Figura 5.3: testo fluido con `clamp()` contro passi fissi a una soglia. Solo i passi restano dentro il formato DTCG.*

Le strade sono tre, e nessuna è perfetta:

- **Scala a passi fissi.** Il token ha un valore per schermo: per esempio `typography.fontSize.md` varrebbe 1 rem sul telefono e 1,125 rem sul desktop, con il cambio a una soglia, in un blocco del file dei token CSS. È la strada che questo libro consiglia quando serve: il file JSON resta valido, e il comportamento è leggibile.
- **Un'estensione.** `$extensions` può contenere i dati dello strumento, ma il valore fluido resterebbe fuori dal formato e nessuno strumento lo leggerebbe in modo standard.
- **`clamp()` scritto a mano.** Rompe la regola "usa solo token" e ogni pagina può inventare la propria curva.

Se un giorno il testo fluido servirà, la forma accessibile combina un valore in `rem` con uno in `cqi` o `vw`, come nell'esempio sopra: con i soli `vw` il testo segue la finestra e non lo zoom, e chi ingrandisce il testo non vede cambiare nulla (WCAG 1.4.4). Il sistema, per ora, non ne ha bisogno: la scala dei font è una sola a ogni larghezza, e chi vuole il testo più grande lo ottiene con il carattere del browser o con lo zoom, perché i font sono in `rem` (se ne parla tra poco). Il giorno in cui servirà, i passi fissi avranno un costo: cambiano a scatti, e la scala va pensata con cura. Ma tengono la regola del sistema, e il file dei token resta la fonte di verità.

## Dai px ai rem

Nel capitolo 2 abbiamo usato `px` per tutte le dimensioni, e l'Appendice A segnalava il limite: un utente che aumenta il carattere predefinito del browser non vede crescere i testi fissati in `px`. Questo capitolo chiude il punto.

Le dimensioni dei font passano a `rem`, con 16 px uguali a 1 rem. Un token come `typography.fontSize.md` diventa:

```json
"fontSize": {
  "md": {
    "$type": "dimension",
    "$value": { "value": 1, "unit": "rem" },
    "$description": "Testo di corpo. Non usare px: il testo deve crescere con le preferenze dell'utente."
  }
}
```

Le spaziature restano in `px`. Sono una scala di misure della pagina, non testo, e la loro crescita non serve a leggere meglio. Lo spazio tra le righe (`lineHeight`) è un numero, quindi non cambia.

Il cambio è una modifica di token: prima di farlo bisogna cercare dove `--font-size-*` è usato e verificare che nessun componente abbia una dimensione fissa in `px`. Se un componente ha `font-size: 14px` scritto a mano, è un errore già nel capitolo 3, da correggere prima.

## Testo che cresce

Due criteri WCAG proteggono chi ingrandisce il testo o usa lo zoom:

- **1.4.4 Ridimensionamento del testo (AA)**: il testo deve poter essere ingrandito fino al 200% senza perdere contenuto o funzioni.
- **1.4.10 Reflow (AA)**: a una larghezza di 320 px (equivalente a uno zoom del 400% su un portatile da 1280 px) il contenuto deve andare a capo in una colonna, senza scorrimento orizzontale. Fanno eccezione tabelle, mappe e contenuti che hanno bisogno di due dimensioni.

Il primo si rispetta anche con lo zoom del browser, che ingrandisce pure i `px`; i font in `rem` permettono in più di ingrandire il solo carattere, dalle impostazioni del browser, senza perdere nulla. Il secondo dipende dai componenti: la griglia del capitolo 4 lo rispetta, perché passa a una colonna. La tabella lo rispetta solo perché sta in `.table-wrap`: è un'eccezione ammessa, ma va dichiarata nel suo README. Il campo, la card e il pulsante devono poter andare a capo senza tagliare il testo.

Un pulsante con testo lungo, per esempio "Salva le modifiche al profilo", su 320 px può andare su due righe. Il componente non deve avere una larghezza fissa, né un'altezza fissa che tagli il testo. Il padding e l'altezza minima ci sono, ma l'altezza cresce con il contenuto.

## Quando la struttura cambia

La griglia cambia il numero di colonne. Ma alcune cose non sono colonne: sono strutture. Il menu di navigazione è il caso classico. Su un portatile sono voci affiancate in una barra. Su un telefono non ci stanno, e la pagina deve mostrare un pulsante "Menu" che apre l'elenco.

Qui la griglia non basta, e serve una media query, con la soglia del sistema:

```html
<header class="site-header">
  <a class="site-header__brand" href="/">Ordini</a>
  <button class="button button--secondary site-nav__toggle" type="button"
          aria-expanded="false" aria-controls="site-nav">
    Menu
  </button>
  <nav class="site-nav" id="site-nav" aria-label="Principale">
    <a href="/ordini">Ordini</a>
    <a href="/clienti">Clienti</a>
  </nav>
</header>
```

Il pulsante `Menu` è visibile solo sotto la soglia `layout.breakpoint.md`. Sopra, la navigazione è sempre visibile e il pulsante è nascosto. Il pulsante usa `aria-expanded` e `aria-controls`: il lettore di schermo sa se il menu è aperto. Il comportamento di apertura è codice della pagina, non del componente `button`.

Lo stesso ragionamento vale per una tabella di dati che, su un telefono, diventa un elenco di schede. Il capitolo 4 ha scelto lo scorrimento in `.table-wrap`. È la soluzione più semplice e quella da preferire, perché la tabella resta una tabella per il lettore di schermo. La trasformazione in schede è possibile, ma diventa un componente nuovo, e va proposta con la forma vista nel capitolo 3.

![Decisione: se cambia quanti elementi, griglia senza soglie; se cambia dove sta un elemento, soglia di layout; se cambia che cosa è, componente nuovo](images/05-04-decisione-griglia-soglia-componente.svg)

*Figura 5.4: che cosa scegliere secondo ciò che cambia con lo spazio: quanti elementi, dove stanno o che cosa sono.*

Un criterio pratico per decidere:

- se cambia **quanti** elementi stanno affiancati (colonne, card, chip): la griglia o il `flex-wrap`, senza soglie;
- se cambia **dove** sta un elemento (menu, colonna laterale, barra): una soglia di layout, da `docs/breakpoint.md`;
- se cambia **che cosa** è l'elemento (tabella che diventa schede): un componente nuovo, con il suo README.

## Controlli toccabili

Il capitolo 3 ha introdotto la dimensione minima dei controlli da toccare. Il pulsante è alto 42 px. Le WCAG 2.2 al livello AA (criterio 2.5.8) chiedono almeno 24 × 24 px. Il criterio AAA (2.5.5) chiede 44 × 44 px, e molte piattaforme mobili lo raccomandano come dimensione di riferimento.

Il sistema non è obbligato a 44 px, ma conviene scegliere in modo esplicito. La proposta di questo capitolo è di aggiungere un token di dimensione minima dei controlli toccabili:

```json
"target": {
  "min": {
    "$type": "dimension",
    "$value": { "value": 2.75, "unit": "rem" },
    "$description": "Altezza minima dei controlli toccabili (44 px). Usala come min-height dei pulsanti e dei controlli, non come altezza fissa."
  }
}
```

Il pulsante prende `min-height: var(--target-min)`. Il valore diventa 44 px, il testo resta centrato, e il pulsante cresce solo se il contenuto lo richiede. Il cambio tocca tutti i pulsanti, quindi va verificato come ogni modifica ai token: cercare dove il componente è usato, e controllare le schermate con un pulsante primario.

Il token non vale per tutto, e conviene saperlo. In questa versione lo usa solo il pulsante. Non lo usano il campo e il `select` con la classe del campo, alti 42 px; il pulsante che toglie un chip della combo box, 24 px, il minimo AA, per scelta, perché sta dentro il campo; il pulsante di ordinamento della tabella, che occupa l'intestazione. Nei capitoli successivi lo usa anche la casella di spunta (capitolo 15).

Portare a 44 px anche gli altri è una decisione da prendere caso per caso, non un errore da correggere in silenzio.

## Le regole che ne derivano

Queste regole entrano in `CLAUDE.md` nel capitolo 16. Sono anticipate qui perché spiegano le scelte del capitolo:

- Un componente non scrive soglie di schermo. Se ha bisogno di cambiare, usa una container query, con la soglia nel suo CSS.
- Una pagina usa le soglie di `docs/breakpoint.md`, mai numeri scritti a caso.
- Prima di una media query, controlla se basta una griglia o un `flex-wrap`.
- Le dimensioni del testo sono token in `rem`. Nessun `font-size` in `px` nei componenti.
- Un pulsante non ha larghezza né altezza fisse, e il testo può andare a capo.

## Il repository dopo questo capitolo

```text
design-system/capitolo-05/
├── tokens/
│   ├── tokens.json     # font in rem, aggiunti target.min e layout.breakpoint.sm, md, lg
│   └── tokens.css      # --font-size-* in rem, --target-min, --layout-breakpoint-*
├── components/
│   ├── button/         # min-height: var(--target-min)
│   ├── input/          # invariato
│   ├── card/           # invariato
│   ├── grid/           # invariato: già senza soglie
│   ├── combo-box/      # invariato nel comportamento, un commento corretto
│   └── table/          # README con il riflusso su schermi stretti, eccezione dichiarata
└── docs/
    ├── breakpoint.md   # nuovo: le soglie di pagina e come si cambiano
    └── regole-d-uso.md
```

Due esempi del capitolo non sono nel repository: la card con la container query e il menu con il pulsante "Menu". Sono esempi di pagina, e una pagina il repository non l'avrà fino al capitolo 8. Il codice è nel testo, da provare in un file tuo.

Le spaziature restano in `px`, come spiegato sopra. Le versioni dei capitoli precedenti restano come sono.

## Prova: il testo che cresce

Apri `design-system/capitolo-05/components/button/button.html` nel browser.

1. Nelle impostazioni del browser, alla voce sulla dimensione del carattere, scegli "Molto grande" (oppure imposta 24 px). I testi dei pulsanti crescono, e i pulsanti con loro: l'altezza minima è un minimo, non un limite.
2. Riporta il carattere al valore predefinito e usa lo zoom al 200% (`Ctrl +`). I pulsanti crescono insieme al testo, e nessuna etichetta viene tagliata.
3. Ora rompi il sistema. In `tokens/tokens.css` cambia `--font-size-md: 1rem` in `--font-size-md: 16px`, ricarica e ripeti il passo 1. Il testo dei pulsanti non cresce più: chi ha scelto un carattere grande non lo vede.

Alla fine riporta `1rem` com'era.

Poi apri `components/grid/grid.html` e restringi la finestra a 320 px, o usa la vista per dispositivi del browser. Le card passano a una colonna e non c'è scorrimento orizzontale. Apri `components/table/table.html` alla stessa larghezza: la tabella scorre dentro il suo contenitore, che riceve il focus con Tab. È l'eccezione dichiarata nel README.

## Domande frequenti

**Perché le soglie usano `min-width`?** Perché la versione stretta è quella di partenza, e le soglie aggiungono struttura quando lo spazio cresce. È più facile aggiungere colonne a una pagina che funziona in una colonna che toglierle a una pagina pensata larga.

**Perché 44 px e non 48?** Le due misure circolano entrambe: 44 viene dal criterio WCAG 2.5.5 e dalle linee guida di molte piattaforme, 48 da altre. Il sistema ne sceglie una e la dichiara in un token, con la sua descrizione. Cambiarla è una modifica di un valore solo.

**Le container query funzionano anche con Tailwind?** Sì: dal capitolo 7 le varianti `@sm:`, `@md:` e `@lg:` usano le soglie del sistema, come `sm:`, `md:` e `lg:` per le media query.

**Serve una tabella che diventa schede sui telefoni?** Solo se gli utenti la usano davvero dal telefono, e allora è un componente nuovo, da proporre. Lo scorrimento dentro `.table-wrap` resta la scelta predefinita, perché la tabella resta una tabella per il lettore di schermo.

## Riepilogo

- Un componente reagisce allo spazio che ha, non allo schermo: per questo usa container query.
- Le media query non leggono le variabili CSS. Le soglie di pagina stanno in `docs/breakpoint.md` e si copiano a mano, come i colori.
- Lo standard DTCG non ha valori fluidi. Oggi la scala dei font è una sola; se servirà una scala per schermo, saranno passi fissi a una soglia, in un punto solo.
- Le dimensioni del testo sono in `rem`, per rispettare le preferenze dell'utente e lo zoom.
- Quando cambia la struttura (menu, colonna laterale) serve una soglia. Quando cambia solo il numero di elementi, basta la griglia.
- I controlli toccabili hanno una dimensione minima dichiarata come token.

Nel prossimo capitolo inizia la seconda parte del libro: il design system diventa codice, e `tokens.css` smette di essere una copia fatta a mano. Le regole per l'AI le riprende il capitolo 16, con queste decisioni già prese: l'assistente sa quando usare una container query, quando una soglia di pagina e quando non serve nessuna delle due.

## Errori comuni

**Una variabile dentro `@media`.** `@media (min-width: var(--bp-md))` sembra la scelta coerente, ma il browser ignora la regola senza dare errori. La soglia si copia, con il commento che nomina il token.

**Una media query in un componente.** Il componente funziona nella pagina in cui è nato e si rompe quando lo si sposta in una colonna stretta. Nei componenti si usa la container query.

**La container query senza contenitore.** Una regola `@container` non si applica mai se nessun antenato dichiara `container-type: inline-size`. Il componente sembra non reagire, e l'errore non compare da nessuna parte.

**Il contenitore che collassa.** `container-type: inline-size` fa ignorare al browser il contenuto quando calcola la larghezza del contenitore. In un elemento che prende la larghezza dal contenuto, come un figlio di un flex senza larghezza o un `inline-block`, il contenitore si riduce a zero e il contenuto esce. Il contenitore deve avere una larghezza che viene da fuori: un blocco normale, o un elemento flex con `flex: 1`.

**Una soglia scelta a occhio.** `@media (max-width: 767px)` funziona, ma è una soglia che non sta in `docs/breakpoint.md`. Quando le soglie cambiano, nessuno la trova.

**Il testo in `px`.** Un `font-size: 14px` scritto in un componente non cresce con il carattere scelto dall'utente. Nei test con lo zoom sembra tutto a posto, perché lo zoom ingrandisce anche i `px`: per vedere l'errore serve il passo 1 della prova.

**L'altezza fissa del pulsante.** `height: 44px` taglia il testo quando va a capo. Il pulsante ha `min-height`, e cresce.

**Lo scorrimento nascosto.** `overflow-x: hidden` sulla pagina toglie la barra di scorrimento, non il problema: il contenuto oltre il bordo diventa irraggiungibile.

## Verifica

Controlla il risultato con questa lista, a tre larghezze: 320 px, 768 px e 1280 px.

- [ ] A 320 px non c'è scorrimento orizzontale, tranne che nella tabella dentro `.table-wrap`.
- [ ] Il testo a 200% di zoom del browser non tronca né sovrappone elementi.
- [ ] Il menu è raggiungibile da tastiera a ogni larghezza, e il pulsante `Menu` annuncia se è aperto.
- [ ] Il focus visibile resta su pulsanti, campi e link a ogni larghezza.
- [ ] Nessun componente ha `font-size` in `px`, né una soglia scritta fuori da `docs/breakpoint.md`.
- [ ] I controlli toccabili hanno almeno 24 px, e i pulsanti principali 44 px.
- [ ] La griglia di card ha una colonna sola a 320 px, e più colonne a 1280 px.

Per il test dello zoom basta il browser: `Ctrl +` fino al 200% o 400%, oppure la finestra ridotta a 320 px. Per il test del menu, prova a usarlo solo con Tab e Invio.

## Esercizio

Prendi la card del capitolo 3 e inseriscila in due contenitori: una colonna laterale di 16 rem e un'area di 40 rem. Scrivi la container query che la fa passare da una colonna a due. Poi prova a farla con una media query e annota la differenza: quale dei due codici funziona se la card viene spostata in un'altra pagina?

Poi metti in un file tuo il form del capitolo 3 (la sezione "Mettere insieme i componenti") e la card, e controllali con lo zoom al 200%. Annota ogni punto in cui il testo viene tagliato o si sovrappone.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *Container queries* (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries`.
- *Design Tokens Community Group, specifica 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
