# Capitolo 3: componenti base

Nel capitolo 2 abbiamo definito i token: i colori hanno un nome, e i componenti li usano attraverso i ruoli semantici. In questo capitolo costruiamo i componenti che un'interfaccia usa ogni giorno: il pulsante, il campo di testo e la card. Per ognuno vediamo le regole d'uso, gli stati e le scelte di accessibilità, perché un componente è utile solo se chi lo usa, persona o AI, sa come comportarsi.

Il codice è in `design-system/capitolo-03/components/`. Il pulsante arriva dal capitolo 1 ed è cambiato solo nella parte dei colori, che usa i token semantici. I componenti nuovi sono `input` e `card`.

## Che cos'è un componente

Un componente è un pezzo di interfaccia riutilizzabile con un comportamento definito: un pulsante, un campo, una card. Ha tre parti che devono restare insieme:

1. **Codice**: il CSS e l'HTML di esempio, che usano solo token.
2. **Stati e varianti**: l'elenco di come appare e reagisce, per esempio il focus o l'errore.
3. **Documentazione**: il `README.md` che dice quando usarlo e quando no.

Il terzo punto è quello che l'AI legge per prima. Un componente senza documentazione viene reinventato ogni volta, con colori e classi diversi.

## Il componente input

Un campo di testo sembra semplice, ed è il componente in cui si sbagliano più cose. Le regole si vedono meglio nel codice.

```html
<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" name="email" type="email" autocomplete="email">
  <p class="field__message">Ti scriviamo solo per l'ordine.</p>
</div>
```

![Anatomia di un campo di testo: etichetta sopra, campo al centro, messaggio sotto. Accanto a ogni parte una nota dice la sua funzione](images/05-anatomia-campo.svg)

Il campo è composto da tre parti, sempre nello stesso ordine: l'etichetta, il campo e un messaggio facoltativo. L'etichetta è collegata al campo con `for` e `id`. Questo collegamento fa due cose: un clic sull'etichetta porta il cursore nel campo, e uno screen reader legge il nome del campo quando l'utente ci entra.

### Il placeholder non è un'etichetta

Il placeholder è il testo grigio dentro il campo vuoto. È tentante usarlo al posto dell'etichetta, perché fa risparmiare spazio. Ci sono tre problemi:

- scompare appena l'utente scrive, quindi non ricorda che cosa deve inserire;
- molti lettori di schermo non lo leggono come nome del campo;
- di solito ha un contrasto troppo basso per rispettare i requisiti di accessibilità.

Il componente quindi richiede l'etichetta visibile. Il placeholder resta un esempio di formato, per esempio `nome@esempio.it`.

### Gli stati

![Quattro stati del campo: default con bordo grigio, focus con contorno blu, errore con bordo rosso e messaggio, disabilitato con sfondo grigio](images/06-stati-campo.svg)

| Stato | Come si ottiene | Aspetto |
|---|---|---|
| Default | nessun attributo | bordo `border.input` |
| Focus | tastiera o clic | contorno `focus`, sempre visibile |
| Errore | `aria-invalid="true"` | bordo `border.danger`, messaggio in `text.danger` |
| Disabilitato | `disabled` | sfondo `surface.subtle`, testo attenuato |

Lo stato di errore non si limita al colore. Il bordo rosso da solo non basta: chi non vede il colore, o chi usa un lettore di schermo, deve sapere che il campo non è valido. Per questo un errore ha tre elementi insieme:

```html
<input class="input" id="password" type="password"
       aria-invalid="true" aria-describedby="password-errore">
<p class="field__message field__message--error" id="password-errore">
  La password deve avere almeno 8 caratteri.
</p>
```

`aria-invalid` dice allo screen reader che il valore non è valido. `aria-describedby` collega il messaggio al campo, così viene letto insieme.

### Come scrivere un messaggio di errore

Il messaggio è la parte che l'AI scrive più spesso in modo generico, e che l'utente legge con più attenzione. Un buon messaggio dice che cosa non va e come correggerlo.

| Non va bene | Va bene | Perché |
|---|---|---|
| "Errore" | "Inserisci un indirizzo email valido." | Dice che cosa correggere. |
| "Campo non valido" | "La password deve avere almeno 8 caratteri." | Dà il criterio, non solo il giudizio. |
| "Formato errato" | "Usa il formato 00000, cinque cifre." | Mostra il formato atteso. |

Tre regole pratiche:

- **Usa il tu o il lei in modo coerente** con il resto del prodotto, e non cambiare tono da un campo all'altro.
- **Non dare la colpa all'utente.** "Non hai inserito un'email" è meglio di "Hai sbagliato l'email".
- **Scrivi il messaggio nello stesso momento in cui il campo è in errore.** Un messaggio che compare solo dopo l'invio della pagina arriva troppo tardi, soprattutto per chi usa un lettore di schermo.

### Il bordo deve essere visibile

Il bordo dei campi usa `border.input`, che è `neutral.500` (`#64748b`) e raggiunge 4,76:1 sul bianco. Abbiamo aggiunto questo token semantico apposta. Il bordo più chiaro dei componenti, `border.default` (`#cbd5e1`), ha un rapporto di 1,48:1: va bene per separare una card dallo sfondo, ma un campo con quel bordo sembra spento, e chi ha una visione ridotta non lo distingue.

Le regole di contrasto per i componenti non testuali, come i bordi dei campi, sono diverse da quelle del testo: la soglia è 3:1. Il capitolo 2 ha introdotto questa distinzione per il testo; qui la applichiamo a un elemento che non è testo, ma che serve a riconoscere un campo.

## Il componente card

Una card raggruppa informazioni che stanno insieme: un ordine, una spedizione, un profilo.

```html
<article class="card">
  <h2 class="card__title">Ordine n. 1042</h2>
  <p class="card__body">Consegna prevista giovedì.</p>
  <div class="card__actions">
    <a class="button button--primary" href="#">Vedi dettagli</a>
  </div>
</article>
```

![Confronto tra una card da evitare, con l'intero riquadro cliccabile e non raggiungibile da tastiera, e una card da fare, con un pulsante dentro raggiungibile con Tab](images/07-card-giusta-sbagliata.svg)

La card non ha stati interattivi. Non cambia aspetto al passaggio del mouse, e non è cliccabile nel suo insieme. Questo è il punto più importante del componente.

Il motivo è pratico. Se metti un `onclick` su un `div` che rappresenta una card, chi usa la tastiera non lo raggiunge con Tab, e lo screen reader non lo annuncia come azione. Un'azione va dentro la card, come pulsante o link, e ha i suoi stati.

Il titolo è un `h2` o un `h3`, non un `div` con la classe grande. Così chi naviga con uno screen reader trova le card nell'elenco dei titoli della pagina.

## Mettere insieme i componenti: un form

Un componente raramente sta da solo. Il caso più comune è un form: più campi e un pulsante di invio. Qui si vedono le regole di insieme, che non riguardano un componente in particolare.

```html
<form>
  <div class="field">
    <label class="field__label" for="nome">Nome</label>
    <input class="input" id="nome" name="nome" type="text" autocomplete="given-name">
  </div>
  <div class="field">
    <label class="field__label" for="email">Email</label>
    <input class="input" id="email" name="email" type="email" autocomplete="email">
  </div>
  <button class="button button--primary" type="submit">Invia richiesta</button>
</form>
```

**Una colonna sola.** I campi vanno uno sotto l'altro. Su schermi piccoli questo è anche l'unico layout che funziona senza scorrimento orizzontale. Due campi affiancati solo quando sono davvero una coppia, come giorno e mese di una data.

**Il pulsante in fondo.** L'azione principale sta dopo l'ultimo campo, allineata a sinistra come i campi. Un solo pulsante primario per schermata, come abbiamo scritto nel `CLAUDE.md`.

**Il testo del pulsante dice l'azione.** "Invia richiesta" o "Salva", non "OK" o "Continua": chi legge il pulsante da solo, per esempio con lo screen reader, deve capire che cosa succede.

**L'ordine di tabulazione segue l'ordine visivo.** Il tasto Tab porta da un campo al successivo seguendo l'ordine nel codice, non la posizione sullo schermo. Se il layout è in colonna e il codice segue la colonna, il problema non si pone. Evita di usare `tabindex` con valori positivi per cambiare l'ordine: rende la navigazione imprevedibile.

## Test con la tastiera

Un componente si verifica con il mouse, ma il test più utile si fa senza. Ecco una verifica di dieci minuti, da fare su ogni form.

1. Apri la pagina e premi Tab dall'inizio. Il focus deve arrivare su ogni campo e sul pulsante, in ordine.
2. Controlla che il contorno di focus sia sempre visibile, anche sul pulsante.
3. Premi Invio su un campo: il form deve inviarsi solo dal pulsante di invio.
4. Lascia un campo obbligatorio vuoto e invia. Il messaggio di errore deve comparire vicino al campo, e il focus deve restare sul campo sbagliato o andare al messaggio.
5. Attiva un lettore di schermo, se ne hai uno, e ascolta il nome di ogni campo: deve essere l'etichetta, non il placeholder.

Questo test non sostituisce una verifica completa, ma scopre la maggior parte dei problemi che vediamo nel lavoro quotidiano. Il capitolo 6 lo trasforma in una checklist.

## Quando un componente non basta

Il sistema ha tre componenti base, e non tutto quello che serve esiste. Il campo che suggerisce valori da un elenco lungo arriva nel capitolo 4, con la combo box. Il menu a tendina e i pulsanti radio per scegliere tra poche opzioni non ci sono ancora. L'ombra della card non c'è, perché non serve ancora.

Qui conta la regola che abbiamo scritto nel `CLAUDE.md`: se serve un elemento non previsto, l'AI non lo inventa. Lo segnala e propone l'aggiunta, con i token e la documentazione nello stesso passo. Un componente aggiunto di fretta, senza documentazione, è il modo più rapido per far crescere le incoerenze che il sistema doveva evitare.

## Il repository dopo questo capitolo

```
design-system/capitolo-03/
├── tokens/
│   ├── tokens.json     # aggiunti border.input, border.danger, text.danger
│   └── tokens.css      # le stesse variabili in CSS
├── components/
│   ├── button/         # invariato nei valori, usa solo token semantici
│   ├── input/          # campo di testo con etichetta, stati e messaggi
│   └── card/           # contenitore di informazioni, senza stati interattivi
└── docs/
    └── regole-d-uso.md
```

Le versioni dei capitoli 1 e 2 restano come sono. Il `CLAUDE.md` punta a `capitolo-03`.

## Prova: un campo con errore

Apri `design-system/capitolo-03/components/input/input.html` nel browser. Il terzo campo è disabilitato, il secondo è in errore.

Prova a cambiare il secondo campo così:

```html
<input class="input" id="password" type="password">
```

Togli `aria-invalid` e il messaggio collegato. Il bordo non cambia più colore, e lo screen reader non annuncia nulla. Il campo sembra ancora valido anche se l'errore c'è. Ripristina le due parti e verifica con la tastiera che il focus sia visibile.

## Errori tipici

**Il placeholder al posto dell'etichetta.** È l'errore più frequente, e l'AI lo fa spesso quando la richiesta dice "un campo email semplice". Il campo sembra pulito, ma chi lo riempie perde il promemoria appena scrive.

**Una card cliccabile.** Un `div` con `onclick` e lo stile di una card non è un pulsante. Usa un pulsante o un link dentro la card.

**Un colore fisso per il bordo dell'errore.** Scrivere `border-color: red` nel componente di una pagina aggira i token. Il bordo di errore è `border.danger`, e se cambia il brand cambia in un punto solo.

**Il bordo del campo troppo chiaro.** Usare `border.default` per i campi fa sembrare i campi disabilitati anche quelli attivi. Il bordo dei campi è `border.input`.

**Un errore generico.** "Errore" o "Campo non valido" non dice all'utente che cosa fare. Il messaggio deve dire la correzione.

## Domande frequenti

**Perché l'hover non cambia il campo?** Un cambio di colore al passaggio del mouse suggerisce che l'elemento sia cliccabile. Un campo non lo è, e cambiare il suo aspetto al passaggio del mouse crea l'impressione sbagliata. L'hover è utile sui pulsanti, dove l'azione c'è.

**Il messaggio di errore può stare in un tooltip?** No. Un tooltip compare solo al passaggio del mouse, e non è raggiungibile da tastiera né letto con certezza dallo screen reader. Il messaggio resta sotto il campo, sempre visibile.

**Perché la card non ha ombra?** Il bordo basta a separarla dallo sfondo, e un'ombra richiederebbe un token nuovo. Lo aggiungeremo quando una pagina lo richiede davvero.

**Un campo disabilitato va rispettato per il contrasto?** I componenti disabilitati sono esclusi dai requisiti di contrasto WCAG, perché non sono attivi. Il testo disabilitato usa `text.muted` su `surface.subtle`, con un rapporto di 4,34:1, sotto i 4,5:1 del testo normale. Va bene per un campo disabilitato, ma `text.muted` non va usato per testo che l'utente deve leggere o correggere.

## Verifica

Controlla i tre componenti con questa lista:

- [ ] Ogni campo ha un'etichetta visibile collegata con `for`.
- [ ] Un campo in errore ha `aria-invalid="true"` e un messaggio collegato con `aria-describedby`.
- [ ] Il focus da tastiera è visibile sul pulsante, sul campo e sul link nella card.
- [ ] La card non ha `onclick` né stati di hover.
- [ ] Nessun componente contiene un valore di colore fisso.
- [ ] Il form si percorre con Tab nell'ordine visivo.

## Esercizio

Aggiungi un campo "Numero di telefono" con questi requisiti: un'etichetta, un messaggio di aiuto che dica il formato atteso, e uno stato di errore con un messaggio che indichi che cosa correggere.

Scrivi il campo usando solo le classi di `input`. Non creare classi nuove. Se ti sembra che manchi qualcosa, scrivilo come proposta e non implementarlo.

## Riepilogo

- Un componente è codice, stati e documentazione, e vale solo se tutti e tre esistono.
- Il campo ha sempre un'etichetta visibile: il placeholder non la sostituisce.
- L'errore è detto in tre modi: il colore, il messaggio di testo e `aria-invalid`. Il messaggio dice come correggerlo.
- La card non è cliccabile nel suo insieme: le azioni stanno dentro, come pulsanti o link.
- Un form si costruisce in una colonna, con un solo pulsante primario in fondo, e si verifica con la tastiera.
- Il bordo dei campi usa un token con contrasto 3:1, non il bordo decorativo.
- Ciò che manca non si inventa: si propone, con token e documentazione insieme.
