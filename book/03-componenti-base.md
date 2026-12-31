<!--
Livello: base
Dipendenze: capitoli 1 e 2
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 3: componenti base

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: base.** Alla fine del capitolo saprai costruire e documentare pulsante, campo di testo e card, con varianti, stati e accessibilità.

Il capitolo 2 ha definito i token: i colori hanno un nome, e i componenti li usano attraverso i ruoli semantici. Questo capitolo costruisce i componenti che un'interfaccia usa ogni giorno: il pulsante, il campo di testo e la card. Per ognuno trovi le regole d'uso, gli stati e le scelte di accessibilità, perché un componente è utile solo se chi lo usa, persona o AI, sa come comportarsi.

Il codice è in `design-system/capitolo-03/components/`. Il pulsante è lo stesso del capitolo 2, con la documentazione ampliata. I componenti nuovi sono `input` e `card`.

## Che cos'è un componente

Un componente è un pezzo di interfaccia riutilizzabile con un comportamento definito: un pulsante, un campo, una card. Ha tre parti che devono restare insieme:

1. **Codice**: il CSS e l'HTML di esempio, che usano solo token.
2. **Stati e varianti**: l'elenco di come appare e reagisce, per esempio il focus o l'errore.
3. **Documentazione**: il `README.md` che dice quando usarlo e quando no.

Le tre parti servono a persone diverse. Il codice serve al browser. Gli stati servono a chi progetta e a chi verifica. La documentazione serve a chi deve *scegliere*: un collega nuovo, o un assistente AI. `CLAUDE.md` chiede all'assistente di leggere il `README.md` di un componente prima di usarlo o modificarlo, ed è lì che trova le regole che il CSS non può esprimere, come "un solo pulsante primario per schermata". Un componente senza documentazione viene reinventato ogni volta, con colori e classi diversi.

### Varianti e stati

Due parole che tornano spesso, e che è facile confondere:

- una **variante** è una versione del componente scelta da chi scrive la pagina, e non cambia mentre l'utente la usa: `button--primary`, `button--danger`;
- uno **stato** è una condizione che cambia durante l'uso: *hover*, focus, errore, disabilitato.

La differenza conta anche nel codice. Una variante è una classe che scegli tu. Uno stato, dove possibile, si ottiene da un attributo o da una pseudo-classe del browser (`:focus-visible`, `disabled`, `aria-invalid`), non da una classe aggiunta a mano. Così l'aspetto non può dire una cosa diversa da quella che il browser e il lettore di schermo sanno.

## Come si chiamano le classi

Tutti i componenti seguono la stessa convenzione di nomi, chiamata BEM (*Block, Element, Modifier*):

| Parte | Forma | Esempio | Significato |
|---|---|---|---|
| Blocco | `nome` | `card` | Il componente |
| Elemento | `nome__parte` | `card__title` | Una parte del componente, che esiste solo dentro di esso |
| Modificatore | `nome--variante` | `button--primary` | Una variante del blocco o dell'elemento |

*Tabella 3.1: le parti della convenzione BEM per i nomi delle classi.*

La convenzione non è elegante da leggere, ma ha un vantaggio decisivo: dal nome di una classe capisci a quale componente appartiene, e se puoi usarla da sola. `card__title` fuori da una `.card` è un errore che si vede a occhio. Per l'AI vale lo stesso: un pattern regolare è più facile da rispettare di nomi scelti caso per caso, e rende evidente quando inventa una classe che non esiste.

Le classi non hanno un prefisso: `button`, non `ds-button`. Va bene finché il sistema serve un'applicazione sola, che non ha altre classi con gli stessi nomi. Con più applicazioni, o accanto a una libreria di utility, un prefisso evita le collisioni: Tailwind, che arriva nel capitolo 7, ha una utility `grid` e una `table`, con gli stessi nomi di due blocchi del sistema. Per questo il pacchetto npm dell'Appendice B chiama quei due blocchi `ds-grid` e `ds-table`.

## Il componente button, rivisto

Il pulsante esiste dal capitolo 1, ma finora il libro ha parlato solo dei suoi colori. Prima di aggiungere componenti nuovi, conviene completare le sue regole: sono le stesse che tornano nei campi e nelle card.

### Pulsante o link?

La prima domanda è quale elemento HTML usare.

- Un **pulsante** (`<button>`) *fa* qualcosa nella pagina: salva, invia, apre una finestra, elimina.
- Un **link** (`<a href>`) *porta* da un'altra parte: un'altra pagina, un'altra sezione.

La differenza non è estetica. Il lettore di schermo annuncia "pulsante" o "link", e l'utente si aspetta comportamenti diversi: un link si apre in una nuova scheda con il tasto centrale, un pulsante no. Il tasto Spazio attiva un pulsante, ma non un link.

A volte un link deve avere l'aspetto di un pulsante, come "Vedi dettagli" in una card. Va bene: l'elemento resta un `<a>`, e la classe `button` cambia solo l'aspetto.

```html
<a class="button button--secondary" href="/ordini/1042">Vedi dettagli</a>
```

Il contrario no: un `<button>` che cambia pagina con JavaScript, o peggio un `<div>` con `onclick`, dice al lettore di schermo una cosa falsa.

### Scrivi sempre `type`

Un `<button>` dentro un `<form>` senza l'attributo `type` è, per il browser, un pulsante di invio. Un pulsante "Annulla" scritto così invia il form invece di annullare. È uno degli errori più comuni nel codice generato, ed è invisibile finché qualcuno non lo preme.

```html
<button class="button button--secondary" type="button">Annulla</button>
<button class="button button--primary" type="submit">Invia richiesta</button>
```

La regola del sistema è semplice: ogni `<button>` ha un `type` scritto.

### Pulsanti con sola icona

Un pulsante con una sola icona, come una X per chiudere, non ha un testo che il lettore di schermo possa leggere. Serve un nome, con `aria-label`:

```html
<button class="button button--secondary" type="button" aria-label="Chiudi">
  <svg aria-hidden="true" focusable="false"><!-- icona --></svg>
</button>
```

`aria-hidden="true"` sull'icona evita che venga letta due volte, o letta come "immagine senza nome".

### Disabilitato: `disabled` o `aria-disabled`?

Il componente supporta due modi di disabilitare un pulsante, con effetti diversi.

| | `disabled` | `aria-disabled="true"` |
|---|---|---|
| Si può premere? | No, il browser lo impedisce | Sì: l'azione va bloccata nel codice |
| Si raggiunge con Tab? | No | Sì |
| Il lettore di schermo lo trova? | Spesso no, se l'utente naviga con Tab | Sì, e lo annuncia come non disponibile |

*Tabella 3.2: differenze tra `disabled` e `aria-disabled`.*

`aria-disabled` serve quando l'utente deve poter trovare il pulsante e capire che esiste, per esempio per leggere un messaggio che spiega perché non è disponibile. Ma l'attributo da solo non blocca nulla: senza una riga di JavaScript che ignora il clic, il pulsante funziona come prima, solo con l'aspetto spento.

C'è poi una domanda prima di questa: il pulsante deve davvero essere disabilitato? Un pulsante "Invia" spento finché il form non è completo non dice all'utente che cosa manca. Spesso è meglio lasciarlo attivo e, alla pressione, mostrare gli errori accanto ai campi.

### La dimensione dei controlli toccabili

Un pulsante deve essere abbastanza grande da premerlo con un dito senza colpire quello accanto. Le WCAG 2.2 chiedono un'area di almeno 24 × 24 px, o abbastanza spazio intorno. Il pulsante del sistema è alto 42 px: una riga di testo alta 24 px (carattere da 16 px con interlinea 1,5), 8 px di padding sopra e sotto, e 1 px di bordo per lato. Il requisito è rispettato senza pensarci, ed è un altro vantaggio di costruire la dimensione con i token invece che caso per caso. I 24 px sono il minimo del livello AA (criterio 2.5.8). Per il tocco il livello AAA (criterio 2.5.5) e le linee guida di Apple chiedono 44 px, quelle di Android 48 dp: nel capitolo 5 il pulsante passa da 42 a 44 px, con il token `--target-min`.

## Il componente input

Un campo di testo sembra semplice, ed è il componente in cui si sbagliano più cose. Le regole si vedono meglio nel codice.

```html
<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" name="email" type="email"
         autocomplete="email" aria-describedby="email-aiuto">
  <p class="field__message" id="email-aiuto">Ti scriviamo solo per l'ordine.</p>
</div>
```

![Anatomia di un campo di testo: etichetta sopra, campo al centro, messaggio sotto. Accanto a ogni parte una nota dice la sua funzione](images/03-01-anatomia-campo.svg)

*Figura 3.1: le tre parti di un campo, sempre nello stesso ordine.*

Il componente ha due blocchi: `field` è il contenitore che tiene insieme le parti, `input` è il campo vero e proprio. Sono separati perché il campo si può usare anche fuori da un `field`, per esempio in una barra di ricerca, mentre etichetta e messaggio hanno senso solo insieme al campo.

Il campo è composto da tre parti, sempre nello stesso ordine: l'etichetta, il campo e un messaggio facoltativo.

- L'**etichetta** è collegata al campo con `for` e `id`. Questo collegamento fa due cose: un clic sull'etichetta porta il cursore nel campo, e un lettore di schermo legge il nome del campo quando l'utente ci entra.
- Il **messaggio**, anche quello di aiuto, è collegato al campo con `aria-describedby`. Senza questo collegamento, chi usa un lettore di schermo passa dall'etichetta al campo e non sente mai il messaggio, che sta più in basso nella pagina.

### Tipo e `autocomplete`

Due attributi che l'AI dimentica spesso, e che cambiano molto l'esperienza:

- **`type`** dice che cosa contiene il campo. `type="email"` e `type="tel"` mostrano sul telefono la tastiera adatta, con la chiocciola o con i numeri. `type="password"` nasconde i caratteri.
- **`autocomplete`** dice al browser quale dato personale va nel campo: `email`, `tel`, `given-name`, `postal-code`, `new-password`. Il browser può compilarlo da solo, e chi ha difficoltà motorie o di memoria non deve riscrivere ogni volta gli stessi dati. Per i campi che chiedono dati dell'utente, le WCAG lo richiedono.

Anche la dimensione del testo ha un motivo: il campo usa `font-size-md`, cioè 16 px. Su iPhone, un campo con testo più piccolo di 16 px fa ingrandire la pagina quando l'utente lo tocca.

### Il placeholder non è un'etichetta

Il placeholder è il testo grigio dentro il campo vuoto. È tentante usarlo al posto dell'etichetta, perché fa risparmiare spazio. Ci sono tre problemi:

- scompare appena l'utente scrive, quindi non ricorda che cosa deve inserire;
- molti lettori di schermo non lo leggono come nome del campo;
- spesso ha un contrasto troppo basso. Quello del sistema usa `text.muted`, che sul bianco arriva a 4,76:1 e passa, ma molti stili predefiniti no.

Il componente quindi richiede l'etichetta visibile. Il placeholder resta un esempio di formato, per esempio `nome@esempio.it`.

### Gli stati

![Quattro stati del campo: predefinito con bordo grigio, focus con contorno verde petrolio, errore con bordo rosso e messaggio, disabilitato con sfondo grigio](images/03-02-stati-campo.svg)

*Figura 3.2: quattro stati del campo; la sola lettura è descritta nella tabella. L'errore usa tre segnali insieme, non solo il colore.*

| Stato | Come si ottiene | Aspetto |
|---|---|---|
| Predefinito | nessun attributo | bordo `border.input` |
| Focus | tastiera o clic, `:focus-visible` | contorno `focus`, sempre visibile |
| Errore | `aria-invalid="true"` | bordo `border.danger`, messaggio in `text.danger` |
| Sola lettura | `readonly` | sfondo `surface.subtle`, testo e bordo a contrasto pieno |
| Disabilitato | `disabled` | sfondo `surface.subtle`, testo attenuato |

*Tabella 3.3: stati del campo di testo, come si ottengono e come appaiono.*

Nota che nessuno stato si ottiene con una classe. L'errore, in particolare, è agganciato all'attributo `aria-invalid`: il bordo rosso compare solo se il lettore di schermo sa che il campo non è valido. Non è possibile avere l'uno senza l'altro, ed è proprio il punto.

### Sola lettura o disabilitato?

I due stati si somigliano, ma servono a cose diverse.

- **`readonly`** è per un valore che l'utente deve vedere ma non modificare: un codice cliente, un numero d'ordine. Il campo resta raggiungibile con Tab, il testo si può selezionare e copiare, e il valore viene inviato con il form. Il testo ha il contrasto pieno, perché va letto.
- **`disabled`** è per un campo che in questo momento non si può usare. Non si raggiunge con Tab, il valore non viene inviato, e il testo è attenuato. Il motivo per cui il campo non è disponibile va scritto nel messaggio, altrimenti l'utente non sa che cosa fare.

In `input.html` trovi un esempio di ciascuno: "Codice cliente" in sola lettura e "Codice sconto" disabilitato, con il motivo sotto.

### Lo stato di errore

Lo stato di errore non si limita al colore. Il bordo rosso da solo non basta: chi non vede il colore, o chi usa un lettore di schermo, deve sapere che il campo non è valido. Per questo un errore ha tre elementi insieme:

```html
<input class="input" id="password" name="password" type="password"
       autocomplete="new-password"
       aria-invalid="true" aria-describedby="password-errore">
<p class="field__message field__message--error" id="password-errore">
  La password deve avere almeno 8 caratteri.
</p>
```

`aria-invalid` dice al lettore di schermo che il valore non è valido. `aria-describedby` collega il messaggio al campo, così viene letto insieme. Il messaggio di testo dice che cosa correggere.

Se il campo aveva già un messaggio di aiuto, l'errore non lo sostituisce per forza: `aria-describedby` accetta più `id` separati da uno spazio, e il lettore di schermo li legge tutti.

### Quando mostrare l'errore

Un errore mostrato troppo presto è fastidioso quanto uno mostrato troppo tardi. Se il campo email diventa rosso alla prima lettera, l'utente viene rimproverato mentre sta ancora scrivendo. La regola più semplice e sicura:

1. **non controllare mentre l'utente scrive**;
2. **controlla quando invia il form** e, se vuoi, quando lascia il campo;
3. **togli l'errore appena il valore diventa valido**, senza aspettare un nuovo invio.

C'è un problema che si vede solo con un lettore di schermo. Il messaggio collegato con `aria-describedby` viene letto quando l'utente *entra* nel campo. Se l'errore compare mentre l'utente è altrove, nessuno glielo dice. Per questo, quando l'invio fallisce, il codice deve spostare il focus sul primo campo in errore: il lettore di schermo legge l'etichetta, lo stato "non valido" e il messaggio, tutto insieme. Con molti campi, si può mostrare anche un riepilogo degli errori in cima al form, con un link a ciascun campo.

Lo stesso problema rende costoso il controllo all'uscita dal campo: l'errore compare quando il focus è già sul campo successivo, e il lettore di schermo non lo annuncia. Se lo usi, metti il messaggio anche in una regione di stato (`role="status"`, che equivale a `aria-live="polite"`), che lo fa leggere senza spostare il focus: la usano il capitolo 4, con la combo box, e il capitolo 15. Altrimenti, rimanda il controllo all'invio.

### I campi obbligatori

Il componente non ha uno stato "obbligatorio" visivo, ma ha una regola:

- se quasi tutti i campi sono obbligatori, segna quelli facoltativi con "(facoltativo)" nell'etichetta;
- se quasi tutti sono facoltativi, segna quelli obbligatori con "(obbligatorio)".

Un asterisco da solo non basta: non tutti sanno che cosa significa, e il lettore di schermo lo legge come "asterisco". Nel codice, l'attributo `required` dice al browser e al lettore di schermo che il campo è obbligatorio. Se usi i messaggi del componente invece di quelli del browser, aggiungi `novalidate` al form: altrimenti il browser mostra le sue nuvolette, che non seguono il design system e spariscono dopo pochi secondi.

### Come scrivere un messaggio di errore

Il messaggio è la parte che l'AI scrive più spesso in modo generico, e che l'utente legge con più attenzione. Un buon messaggio dice che cosa non va e come correggerlo.

| Non va bene | Va bene | Perché |
|---|---|---|
| "Errore" | "Inserisci un indirizzo email valido, come nome@esempio.it." | Dice che cosa correggere e mostra un esempio. |
| "Campo non valido" | "La password deve avere almeno 8 caratteri." | Dà il criterio, non solo il giudizio. |
| "Formato errato" | "Il CAP ha cinque cifre, per esempio 20121." | Mostra il formato atteso. |
| "Campo obbligatorio" | "Inserisci il nome." | Dice che cosa fare, non quale regola è stata violata. |

*Tabella 3.4: messaggi di errore generici e versioni che dicono come correggere.*

Tre regole pratiche:

- **Usa il tu o il lei in modo coerente** con il resto del prodotto, e non cambiare tono da un campo all'altro.
- **Non dare la colpa all'utente.** "Inserisci un'email" è meglio di "Hai sbagliato l'email".
- **Scrivi il messaggio vicino al campo**, mai solo in cima alla pagina o in un avviso che sparisce.

### Il bordo deve essere visibile

Il bordo dei campi usa `border.input`, che è `neutral.500` (`#64748b`) e raggiunge 4,76:1 sul bianco. Abbiamo aggiunto questo token semantico apposta. Il bordo più chiaro dei componenti, `border.default` (`#cbd5e1`), ha un rapporto di 1,48:1: va bene per separare una card dallo sfondo, ma un campo con quel bordo sembra spento, e chi ha una visione ridotta non lo distingue.

Il capitolo 2 ha mostrato che gli elementi non testuali necessari a capire l'interfaccia richiedono almeno 3:1, e che il bordo del pulsante secondario può non rispettarlo perché il pulsante è riconoscibile dal testo. Il campo è il caso opposto: un campo vuoto non ha testo, e il bordo è l'unico segno che lì si può scrivere. Per questo `border.input` deve superare 3:1, e la sua `$description` lo dice.

Anche il bordo di errore rispetta la soglia: `border.danger` è `danger.600`, a 4,83:1 sul bianco. Il testo dell'errore usa invece `text.danger`, cioè `danger.700`, più scuro, che arriva a 6,47:1: per il testo la soglia è 4,5:1, e un margine in più rende il messaggio leggibile anche su schermi poco contrastati.

> **Limiti noti: i colori forzati.** Con il contrasto elevato di Windows (in CSS, `forced-colors: active`) il browser sostituisce i colori della pagina con quelli scelti dall'utente. Bordi, contorni e testo restano, con i colori di sistema; sfondi e ombre spariscono. Un segnale fatto solo di sfondo o di `box-shadow` sparisce con loro. Nel sistema succedeva a due componenti dei prossimi capitoli: la barra dello stato indeterminato della casella di spunta (capitolo 15), che è uno sfondo, e l'opzione attiva della combo box (capitolo 4), segnata da un'ombra interna. Li corregge un blocco `@media (forced-colors: active)` con i colori di sistema (`CanvasText`, `Highlight`, `HighlightText`), nella versione attiva e nel pacchetto. La prova è stata fatta con la simulazione di Chromium (in Playwright, `forcedColors: 'active'`), che è un'approssimazione: la prova vera si fa su Windows, con un tema a contrasto elevato.

## Il componente card

Una card raggruppa informazioni che stanno insieme: un ordine, una spedizione, un profilo.

```html
<article class="card">
  <h2 class="card__title">Ordine n. 1042</h2>
  <p class="card__body">Consegna prevista giovedì.</p>
  <div class="card__actions">
    <a class="button button--secondary" href="/ordini/1042">Vedi dettagli</a>
  </div>
</article>
```

![Confronto tra una card da evitare, con l'intero riquadro cliccabile e non raggiungibile da tastiera, e una card da fare, con un pulsante dentro raggiungibile con Tab](images/03-03-card-giusta-sbagliata.svg)

*Figura 3.3: a sinistra, la card cliccabile da evitare. A destra, la card con l'azione dentro.*

### La card non è un pulsante

La card non ha stati interattivi. Non cambia aspetto al passaggio del mouse, e non è cliccabile nel suo insieme. Questo è il punto più importante del componente.

Il motivo è pratico. Se metti un `onclick` su un `div` che rappresenta una card, chi usa la tastiera non lo raggiunge con Tab, e il lettore di schermo non lo annuncia come azione. Un'azione va dentro la card, come pulsante o link, e ha i suoi stati.

Esiste un modo accessibile di rendere cliccabile tutta la card: un link vero nel titolo, il cui pseudo-elemento `::after` si allarga a coprire la card. Funziona da tastiera e con il lettore di schermo, ma ha dei limiti: il testo della card non si può più selezionare, e se la card contiene anche un altro pulsante i due bersagli si sovrappongono. Il sistema per ora non lo prevede. Se un giorno servirà, sarà una variante documentata, `card--link`, non un `onclick` aggiunto a una pagina: è esattamente il caso descritto più avanti in "Quando un componente non basta".

### Titoli, gerarchia e azioni

Il titolo è un `h2` o un `h3`, non un `div` con la classe grande. Così chi naviga con un lettore di schermo trova le card nell'elenco dei titoli della pagina. Quale dei due dipende dalla pagina: se le card stanno sotto un titolo `h2`, i loro titoli sono `h3`. La classe `card__title` dà l'aspetto, il tag dà la posizione nella gerarchia; le due cose sono indipendenti, ed è per questo che il componente non impone il tag.

L'elemento esterno è `article` quando la card ha senso anche da sola, come un ordine o un articolo. Per un semplice gruppo di informazioni dentro una pagina, come "Spedizione" in un riepilogo, va bene anche un `section` o un `div`.

Infine, le azioni. La regola "un solo pulsante primario per schermata" vale anche dentro le card. Una card che è il contenuto principale della pagina può avere un'azione `primary`. In un elenco di dieci card, invece, dieci pulsanti primari significano che nessuno è principale: lì le azioni sono `secondary` o semplici link.

## Mettere insieme i componenti: un form

Un componente raramente sta da solo. Il caso più comune è un form: più campi e un pulsante di invio. Qui si vedono le regole di insieme, che non riguardano un componente in particolare.

```html
<form novalidate>
  <div class="field">
    <label class="field__label" for="nome">Nome</label>
    <input class="input" id="nome" name="nome" type="text"
           autocomplete="given-name" required>
  </div>
  <div class="field">
    <label class="field__label" for="email">Email</label>
    <input class="input" id="email" name="email" type="email"
           autocomplete="email" required>
  </div>
  <div class="field">
    <label class="field__label" for="note">Note (facoltativo)</label>
    <input class="input" id="note" name="note" type="text">
  </div>
  <button class="button button--primary" type="submit">Invia richiesta</button>
</form>
```

**Una colonna sola.** I campi vanno uno sotto l'altro. Su schermi piccoli questo è anche l'unico layout che funziona senza scorrimento orizzontale. Due campi affiancati solo quando sono davvero una coppia, come CAP e città.

**Lo spazio viene dai token.** Tra un campo e l'altro va una spaziatura della scala, per esempio `space-lg`, non un margine scritto a mano. Il sistema non ha un componente che imposti lo spazio tra campi: è la pagina a sceglierlo. La griglia del capitolo 4 dispone elementi uguali, non campi di un form.

**Il pulsante in fondo.** L'azione principale sta dopo l'ultimo campo, allineata a sinistra come i campi. Un solo pulsante primario per schermata, come abbiamo scritto nel `CLAUDE.md`.

**Il testo del pulsante dice l'azione.** "Invia richiesta" o "Salva", non "OK" o "Continua": chi legge il pulsante da solo, per esempio con il lettore di schermo, deve capire che cosa succede.

**L'ordine di tabulazione segue l'ordine visivo.** Il tasto Tab porta da un campo al successivo seguendo l'ordine nel codice, non la posizione sullo schermo. Se il layout è in colonna e il codice segue la colonna, il problema non si pone. Evita di usare `tabindex` con valori positivi per cambiare l'ordine: rende la navigazione imprevedibile.

**Invio invia.** Premere Invio in un campo di testo invia il form: è il comportamento standard, e molti utenti lo usano. Funziona solo se il form ha un pulsante `type="submit"`. Non bloccarlo, e non affidare l'invio a un pulsante `type="button"` con JavaScript.

## Test con la tastiera

Un componente si verifica con il mouse, ma il test più utile si fa senza. Ecco una verifica di dieci minuti, da fare su ogni form.

1. Apri la pagina e premi Tab dall'inizio. Il focus deve arrivare su ogni campo e sul pulsante, in ordine, e saltare i campi disabilitati.
2. Controlla che il contorno di focus sia sempre visibile, anche sul pulsante e sui link nelle card.
3. Scrivi in un campo e premi Invio: il form deve inviarsi. Premi Spazio su un pulsante: deve attivarsi.
4. Lascia vuoto un campo obbligatorio e invia. Il messaggio di errore deve comparire sotto il campo, e il focus deve spostarsi sul primo campo in errore.
5. Correggi il campo: l'errore deve sparire senza un nuovo invio.
6. Attiva un lettore di schermo, se ne hai uno, e ascolta ogni campo: devi sentire l'etichetta (non il placeholder), lo stato "non valido" quando c'è, e il messaggio.

Su Windows c'è NVDA, gratuito; su Mac e iPhone c'è VoiceOver, già incluso nel sistema. Bastano pochi minuti per imparare i comandi di base.

Questo test non sostituisce una verifica completa, ma scopre la maggior parte dei problemi che si incontrano nel lavoro quotidiano. Il capitolo 17 lo trasforma in una checklist.

## Come si documenta un componente

Tutti i `README.md` dei componenti hanno la stessa struttura. Non è un caso: una struttura fissa è facile da scrivere per te, e facile da leggere per l'AI, che sa dove cercare ogni informazione.

| Sezione | Che cosa contiene | Perché serve all'AI |
|---|---|---|
| **Titolo e descrizione** | Una frase su che cosa è il componente | Capire se è quello giusto |
| **Quando usarlo** | I casi d'uso, e quelli in cui serve altro | Non usarlo nel posto sbagliato |
| **Anatomia** | Le parti e le loro classi | Scrivere l'HTML completo, senza dimenticare pezzi |
| **Varianti e stati** | Ogni variante e stato, con come si ottiene | Non inventare classi per uno stato |
| **Regole** | Ciò che il CSS non può imporre | Rispettare le scelte che non si vedono nel codice |
| **Esempio** | Un frammento di HTML corretto, da copiare | Partire da un modello giusto |

*Tabella 3.5: sezioni del `README.md` di un componente.*

La sezione più importante è "Quando usarlo", e in particolare la sua seconda metà: quando *non* usarlo. Un assistente che sa solo che il pulsante esiste lo userà anche per navigare. Uno che legge "per navigare si usa un link" sceglie l'elemento giusto.

Le regole vanno scritte in forma di istruzione, con il motivo: "La card non è cliccabile nel suo insieme: chi usa la tastiera non la raggiunge". Una regola senza motivo viene seguita alla lettera, ma non applicata ai casi simili; una regola con il motivo si generalizza.

### Chiedere un componente all'AI

Con i README al loro posto, una richiesta può essere breve:

> Aggiungi alla pagina dell'ordine un form per cambiare l'indirizzo email. Usa i componenti `input` e `button` della versione attiva del design system, seguendo i loro README.

E il controllo del risultato diventa una lista, non un'impressione:

- ogni campo ha `label`, `type` e `autocomplete`?
- i messaggi sono collegati con `aria-describedby`?
- ogni `<button>` ha un `type`?
- c'è un solo pulsante `primary`?
- ci sono classi che non esistono nei componenti?

L'ultima domanda è la più rivelatrice. Una classe inventata, come `input--large` o `card__footer`, è il segno che l'assistente ha trovato un caso non previsto e l'ha risolto da solo. È il momento di decidere se quel caso merita una variante, non di accettarla in silenzio.

## Quando un componente non basta

Il sistema ha tre componenti base, e non tutto quello che serve esiste. Il campo che suggerisce valori da un elenco lungo arriva nel capitolo 4, con la combo box. Il menu a tendina arriva nel capitolo 4, come `select` nativo con la classe del campo, e la casella di spunta nel capitolo 15. I pulsanti radio e l'area di testo su più righe non fanno parte del libro: se servono, si propongono, come ogni componente che manca. L'ombra della card non c'è, perché non serve ancora.

Qui conta la regola che abbiamo scritto nel `CLAUDE.md`: se serve un elemento non previsto, l'AI non lo inventa. Lo segnala e propone l'aggiunta, con i token e la documentazione nello stesso passo. Un componente aggiunto di fretta, senza documentazione, è il modo più rapido per far crescere le incoerenze che il sistema doveva evitare.

Una proposta utile ha sempre la stessa forma:

1. **il caso**: quale schermata ne ha bisogno, e perché i componenti esistenti non bastano;
2. **la forma minima**: una variante di un componente esistente, se basta, prima di un componente nuovo;
3. **i token**: quelli esistenti che userebbe, e quelli nuovi che servirebbero;
4. **la documentazione**: la bozza del README, con quando usarlo e quando no.

Spesso il punto 2 risolve tutto. Un'area di testo, per esempio, è quasi un `input`: stessa etichetta, stessi messaggi, stessi stati. Può diventare un elemento `<textarea class="input">` documentato nel README dell'input, invece di un componente nuovo.

Altre volte serve davvero un componente nuovo, perché il comportamento è diverso: è il caso della combo box, che ha regole di tastiera proprie, e della griglia, che non è un elemento ma un modo di disporli. Li affronta il capitolo 4.

## Il repository dopo questo capitolo

```text
design-system/capitolo-03/
├── tokens/
│   ├── tokens.json     # aggiunti text.danger, border.input, border.danger
│   └── tokens.css      # le stesse variabili in CSS
├── components/
│   ├── button/         # stesso CSS del capitolo 2, README con type, link e disabilitato
│   ├── input/          # campo di testo con etichetta, stati e messaggi
│   └── card/           # contenitore di informazioni, senza stati interattivi
└── docs/
    └── regole-d-uso.md
```

I tre token nuovi sono semantici e puntano a primitivi che esistevano già: non è servito nessun colore nuovo. È il caso più comune, ed è il segno che la scala del capitolo 2 era abbastanza ricca.

Le versioni dei capitoli 1 e 2 restano come sono.

## Prova: un errore detto a metà

Apri `design-system/capitolo-03/components/input/input.html` nel browser. Il primo campo è normale, il secondo è in errore, il terzo è in sola lettura e il quarto è disabilitato.

Ora prova a "rompere" il campo in errore in due modi diversi, e osserva che cosa cambia.

**1. Togli il messaggio, lascia l'attributo.** Cancella il paragrafo `password-errore` e lascia `aria-invalid="true"` sul campo. Il bordo resta rosso, ma nessuno dice che cosa non va. È l'errore che l'AI fa più spesso quando le chiedi di "evidenziare i campi sbagliati": colore sì, spiegazione no.

**2. Lascia il messaggio, togli il collegamento.** Rimetti il paragrafo e togli `aria-describedby` dal campo. A occhio sembra tutto giusto. Ma se attivi un lettore di schermo e porti il focus sul campo, senti "Password, non valido" e nient'altro: il messaggio è nella pagina, ma non è collegato al campo.

Il secondo caso è il più insidioso, perché supera il controllo visivo. È il motivo per cui il test con il lettore di schermo fa parte della verifica.

Alla fine ripristina il file com'era.

## Domande frequenti

**Perché l'hover non cambia il campo?** È una scelta del sistema, non una regola universale. Al passaggio del mouse, un pulsante segnala che premendolo succede qualcosa; un campo non ha niente di nuovo da dire, perché il bordo indica già che lì si scrive. Meno stati significa anche meno combinazioni da verificare. Molti sistemi scuriscono il bordo al passaggio del mouse, e non è un errore; se lo aggiungi, deve diventare uno stato documentato nel README.

**Il messaggio di errore può stare in un tooltip?** No. Un tooltip compare solo al passaggio del mouse, e non è raggiungibile da tastiera né letto con certezza dal lettore di schermo. Il messaggio resta sotto il campo, sempre visibile.

**Perché la card non ha ombra?** Il bordo basta a separarla dallo sfondo, e un'ombra richiederebbe un token nuovo, di tipo `shadow` (vedi l'Appendice A). Il sistema oggi non supporta quel tipo: per aggiungerlo andrebbero estesi il validatore, che ammette cinque tipi (capitolo 6), la build, e il tema di Tailwind, che blocca `shadow-sm` (capitolo 7). Si farà quando una pagina lo richiede davvero.

**Un campo disabilitato va rispettato per il contrasto?** I componenti disabilitati sono esclusi dai requisiti di contrasto WCAG, perché non sono attivi. Il testo disabilitato usa `text.muted` su `surface.subtle`, con un rapporto di 4,34:1, sotto i 4,5:1 del testo normale. Va bene per un campo disabilitato, ma `text.muted` non va usato per testo che l'utente deve leggere o correggere. Un campo in sola lettura, che va letto, usa infatti `text.default`.

**Perché `input` ha `width: 100%`?** Perché un campo si adatta al contenitore: la larghezza la decide il layout della pagina, non il componente. Il CSS usa anche `box-sizing: border-box`, così la larghezza include il padding e il bordo e il campo non esce dal contenitore.

**Posso usare un componente di una libreria esterna?** Il sistema non lo vieta, ma `CLAUDE.md` chiede di non aggiungere dipendenze senza conferma. Una libreria porta i suoi colori, i suoi stati e le sue classi: andrebbe adattata ai token, e documentata come un componente del sistema.

## Riepilogo

- Un componente è codice, stati e documentazione, e vale solo se tutti e tre esistono. La documentazione segue sempre la stessa struttura.
- Le varianti si scelgono con le classi; gli stati vengono dagli attributi e dal browser, così aspetto e accessibilità non possono divergere.
- Un pulsante fa, un link porta. Ogni `<button>` ha un `type`.
- Il campo ha sempre un'etichetta visibile: il placeholder non la sostituisce. Ogni messaggio è collegato con `aria-describedby`.
- L'errore è detto in tre modi: il colore, il messaggio di testo e `aria-invalid`. Il messaggio dice come correggerlo, e compare quando l'utente invia, non mentre scrive.
- Un valore da leggere è `readonly`; `disabled` è per ciò che ora non si può usare, con il motivo scritto.
- Il bordo dei campi usa un token con contrasto di almeno 3:1, non il bordo decorativo.
- La card non è cliccabile nel suo insieme: le azioni stanno dentro, come pulsanti o link, e rispettano la regola del primario unico.
- Ciò che manca non si inventa: si propone, con il caso, la forma minima, i token e la documentazione.

Il prossimo capitolo passa ai componenti avanzati: una griglia per disporre i componenti nella pagina, la combo box, per scegliere un valore da un elenco lungo, con le sue regole di tastiera, e la tabella di dati, per confrontare valori riga per riga.

## Errori comuni

**Il placeholder al posto dell'etichetta.** È l'errore più frequente, e l'AI lo fa spesso quando la richiesta dice "un campo email semplice". Il campo sembra pulito, ma chi lo riempie perde il promemoria appena scrive.

**Il messaggio non collegato.** Il messaggio è sotto il campo ma manca `aria-describedby`. Chi vede lo legge, chi usa un lettore di schermo no.

**Il pulsante senza `type`.** Un "Annulla" dentro un form, senza `type="button"`, invia il form.

**`type` e `autocomplete` mancanti.** Un `type="text"` per l'email o il telefono costringe l'utente a cercare la chiocciola o i numeri sulla tastiera sbagliata, e il browser non può compilare il campo.

**Una card cliccabile.** Un `div` con `onclick` e lo stile di una card non è un pulsante. Usa un pulsante o un link dentro la card.

**Un primario per card.** In un elenco di card, ognuna con il suo pulsante `primary`, nessuna azione è più principale delle altre.

**Disabilitato invece di sola lettura.** Un codice cliente in un campo `disabled` non si può copiare, non si raggiunge con Tab e ha un contrasto ridotto. Se il valore va letto, il campo è `readonly`.

**Un colore fisso per il bordo dell'errore.** Scrivere `border-color: red` in una pagina aggira i token. Il bordo di errore è `border.danger`, e se cambia il brand cambia in un punto solo.

**Il bordo del campo troppo chiaro.** Usare `border.default` per i campi fa sembrare disabilitati anche quelli attivi. Il bordo dei campi è `border.input`.

**Un errore generico.** "Errore" o "Campo non valido" non dice all'utente che cosa fare. Il messaggio deve dire la correzione.

## Verifica

Controlla i tre componenti con questa lista:

- [ ] Ogni campo ha un'etichetta visibile collegata con `for`.
- [ ] Ogni campo ha il `type` e, se chiede un dato personale, l'`autocomplete` giusti.
- [ ] Ogni messaggio, di aiuto o di errore, è collegato al campo con `aria-describedby`.
- [ ] Un campo in errore ha `aria-invalid="true"` e un messaggio che dice come correggere.
- [ ] I valori da leggere sono `readonly`, non `disabled`.
- [ ] Ogni `<button>` ha un `type`.
- [ ] I link che sembrano pulsanti sono `<a>`, e i pulsanti non cambiano pagina.
- [ ] Il focus da tastiera è visibile sul pulsante, sul campo e sul link nella card.
- [ ] La card non ha `onclick` né stati di hover.
- [ ] C'è un solo pulsante `primary` per schermata, anche contando quelli nelle card.
- [ ] Nessun componente contiene un valore di colore fisso, e nessuna pagina usa classi che i componenti non definiscono.
- [ ] Il form si percorre con Tab nell'ordine visivo e si invia con Invio.

## Esercizio

Aggiungi un campo "Numero di telefono" con questi requisiti:

- un'etichetta visibile;
- il `type` e l'`autocomplete` adatti a un telefono;
- un messaggio di aiuto che dica il formato atteso, collegato al campo;
- uno stato di errore con un messaggio che indichi che cosa correggere, che si aggiunga a quello di aiuto senza sostituirlo.

Scrivi il campo usando solo le classi di `input`. Non creare classi nuove. Se ti sembra che manchi qualcosa, scrivilo come proposta, con la forma vista in "Quando un componente non basta", e non implementarlo.

Poi chiedi lo stesso campo a un assistente AI, prima senza indicazioni e poi indicandogli il README di `input`. Confronta i tre risultati con la lista di verifica.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
