<!--
Livello: avanzato
Dipendenze: capitoli 6-16, Appendice B
Stato: bozza del 23/12/2026 alle ore 10:31, da rivedere
-->
# Capitolo 17: verifica

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: avanzato.** Alla fine del capitolo saprai dire che cosa controllano davvero i controlli automatici, provarli rompendoli e rileggere a mano ciò che non coprono.

Le regole riducono gli errori, non li eliminano. Un assistente che ha letto `CLAUDE.md` scrive ancora, ogni tanto, un colore fisso o un testo nel codice. Molti controlli sono già arrivati con i capitoli: i token, le classi, le traduzioni, i formati, le date, i fusi orari, i tipi. Questo capitolo li mette in ordine, dice con precisione che cosa controllano davvero, aggiunge i due controlli che si potevano scrivere senza dipendenze nuove, e dice che cosa resta da guardare con gli occhi.

Il codice di questo capitolo sta nella versione attiva, `design-system/capitolo-15/`: due script in `tokens/`, uno per i colori scritti a mano e uno per il contrasto. Altri file stanno nella radice del repository: i due controlli di Git, `.githooks/pre-commit` e `.githooks/commit-msg`, lo script `ai/controlla-controlli.mjs` che il secondo esegue, e la pipeline, `.github/workflows/check.yml`. Non esiste una cartella `design-system/capitolo-17/`: i due script entrano nella versione che si usa, e `design-system/README.md` lo dichiara.

Una regola di metodo vale per tutto il capitolo: ogni controllo descritto è un comando che hai eseguito tu. Dove un controllo manca, il testo lo dice. Un test visivo che non esiste nel repository è un test visivo *da fare*, non un test che c'è.

![Dieci passi in fila dentro un riquadro etichettato npm run check: token, debiti, traduzioni, formati, date, fusi, classi, tipi, applicazione, catalogo; il passo dei token comprende anche i colori scritti a mano e il contrasto, e quello dei debiti controlla scadenze e tetti dei debiti dichiarati. Sotto, un riquadro tratteggiato elenca ciò che il comando non guarda o guarda solo in parte: funzioni play, accessibilità, test visivi, dimensioni fisse nel CSS (contate da check:debiti ma non tokenizzate), e i rimandi di CLAUDE.md, che hanno un controllo a parte](images/17-01-passi-di-npm-run-check.svg)

*Figura 17.1: i dieci passi di `npm run check`, nell'ordine in cui girano, e sotto ciò che il comando non controlla o controlla solo in parte.*

## Promesse da mantenere

Altri capitoli hanno rimandato a questo. La tabella dice che cosa è stato consegnato e che cosa no.

| Rimando | Dove era promesso | Stato |
|---|---|---|
| Controlli sui valori scritti fuori dai token | Capitolo 1 | Parziale: i token, le variabili CSS e i colori sono controllati; le dimensioni fisse nel CSS dei componenti no |
| Controllo automatico dei contrasti | Capitolo 2, Appendice B | Fatto: `tokens/contrast.mjs`, dentro `check:tokens` |
| Test con la tastiera, trasformato in checklist | Capitolo 3 | Fatto: è la checklist di questo capitolo |
| Soglie scritte a mano nelle media query | Capitolo 5 | Non esiste. Nel CSS dei componenti non ci sono media query con soglie di schermo (solo `forced-colors`), quindi oggi non c'è nulla da controllare |
| Test visivi e test di interazione in automatico | Capitolo 9 | Non esistono. Le funzioni `play` girano solo aprendo la storia |
| Contrasto per tema | Capitolo 14 | Fatto: lo stesso script ripete il calcolo per ogni tema e marchio |
| Test visivi per tema e marchio | Capitolo 14 | Non esistono |
| Pipeline di integrazione continua | Appendice B | Fatto: `.github/workflows/check.yml`, su ogni pull request e su ogni push a `main`. Per bloccare davvero l'unione serve una regola sul ramo, da impostare su GitHub |

*Tabella 17.1: controlli promessi nei capitoli precedenti e loro stato.*

Le voci "non esiste" non sono dimenticanze del capitolo, e non hanno tutte lo stesso motivo. I test visivi e quelli di interazione richiedono una dipendenza nuova, e il repository non ne aggiunge senza conferma. Le dimensioni fisse richiedono una decisione di progetto. Le decisioni aperte sono raccolte in una tabella, alla fine del capitolo. La pipeline invece c'è, e la sezione "Quando si eseguono i controlli" la descrive.

## Che cosa controlla già il sistema

Il comando unico è `npm run check`, dalla cartella `design-system/capitolo-15/`. Esegue in ordine dieci passi. Il primo è in realtà cinque comandi, e i passi sui formati e sulle date sono due ciascuno, una ricerca nel codice e i test:

1. **`check:tokens`**:
   - `tokens/validate.mjs` controlla che ogni token sia valido, che i riferimenti puntino a token esistenti e che il valore `hex` corrisponda ai `components`.
   - `tokens/build.mjs --check` verifica che `tokens.css`, `tokens.ts` e `theme.css` siano uguali a quelli che si otterrebbero dal JSON.
   - `tokens/usage.mjs` verifica che ogni `var(--...)` usato in `components/` sia un token o una variabile dichiarata nello stesso file.
   - `tokens/fixed-colors.mjs`, nuovo, cerca i colori scritti a mano in `components/`, `src/` ed `example-app/`.
   - `tokens/contrast.mjs`, nuovo, calcola il contrasto delle coppie di ruoli in ogni tema e marchio.
2. **`check:debiti`**: `docs/controlla-debiti.mjs` legge i debiti dichiarati in `docs/debiti.md` e controlla che le scadenze non siano passate e che i valori in pixel nel CSS dei componenti non superino il tetto. Un debito senza data non fa fallire il controllo: lo script lo ricorda con un avviso. Il passo arriva con il capitolo 18; qui è elencato perché è già nell'ordine con cui gira `npm run check`.
3. **`check:i18n`**: `src/i18n/controlla.mjs` confronta i dizionari di italiano, inglese e tedesco. Ogni chiave italiana deve esistere nelle altre lingue, le variabili come `{n}` devono coincidere, e una chiave in più è un errore.
4. **`check:formati`**: `src/i18n/controlla-formati.mjs` cerca `Intl`, i metodi `toLocaleString`, `toLocaleDateString` e `toLocaleTimeString`, e i codici di lingua scritti a mano (`'it-IT'`) fuori dai pochi file che possono usarli, il modulo dei formati per primo; poi `formati.test.mjs` verifica i formattatori e la lettura dei numeri e delle date digitati.
5. **`check:date`**: `src/date/controlla-date.mjs` cerca le forme che spostano il giorno o il fuso: `new Date` e `Date.parse` con una data scritta tra virgolette, `toISOString()` usato per ricavare un giorno, `valueAsDate`, `getTimezoneOffset`, uno scostamento come `+01:00` scritto a mano, un giorno in millisecondi. Poi `iso.test.mjs` verifica le conversioni e i calcoli sul calendario.
6. **`check:fusi`**: solo test, `fusi.test.mjs`: conversioni tra fusi, cambi d'ora, nomi dei fusi, ricorrenze. Le forme da evitare nel codice le cerca già `check:date`.
7. **`lint:css`**: prima compila il CSS con Tailwind, poi `styles/lint.mjs` controlla le classi usate in `examples/`, `components/`, `src/` ed `example-app/`. Rifiuta i valori arbitrari (`bg-[#1f6f78]`), la scala numerica (`p-4`), le dimensioni prese dalla spaziatura (`max-w-md`), la variante `dark:` e le classi che non esistono.
8. **`typecheck`**: `tsc` controlla i tipi di componenti, storie e applicazione. Le storie sono comprese perché stanno in `src/`.
9. **`build:app`**: `vite build` costruisce l'applicazione di esempio.
10. **`build:storybook`**: costruisce il catalogo. Un errore in una storia blocca il controllo, anche se l'applicazione è a posto.

Nella prova di questo capitolo, `npm run check` è passato. Hanno risposto:

- `52 token validi`;
- `Componenti: tutte le variabili CSS usate sono token`;
- `Colori: nessun colore scritto a mano nei componenti e nelle pagine`;
- `Contrasto: 76 coppie in 4 combinazioni di tema e marchio, nessuna sotto la soglia fuori dai limiti noti`, preceduto dall'elenco dei cinque limiti noti;
- `Debiti: 3 dichiarati in docs/debiti.md; px: 24 su un tetto di 24.`, preceduto da tre avvisi, uno per ogni debito senza data;
- `Traduzioni: 60 chiavi, 3 lingue, nessun problema`;
- `Formati: nessun uso di Intl o di codici di lingua fuori dal modulo dei formati`;
- `Date: nessun uso diretto che sposta il giorno e nessuno scostamento scritto a mano`;
- `Utility: tutte le classi esistono, nessun valore arbitrario o scala numerica`.

I test hanno dato 17 su 17 per i formati, 20 su 20 per le date e 25 su 25 per i fusi. Il catalogo è stato costruito senza errori.

La tabella dice quale controllo trova quale errore. Le ultime sette righe sono quelle che `check` non copre, o copre solo in parte.

| Errore | Controllo che lo trova | Capitolo |
|---|---|---|
| Un token con un valore non valido o un riferimento rotto | `check:tokens`, `validate.mjs` | 6 |
| `tokens.css` non aggiornato dopo una modifica a `tokens.json` | `check:tokens`, `build.mjs --check` | 6 |
| `var(--color-action-primay)`, un refuso che il browser ignora | `check:tokens`, `usage.mjs` | 6 |
| Un colore fisso nel CSS di un componente, come `#1f6f78` o `rgb(…)` | `check:tokens`, `fixed-colors.mjs` | 1 e 17 |
| Un ruolo che nel tema scuro scende sotto 4,5 a 1 | `check:tokens`, `contrast.mjs` | 2, 14 e 17 |
| `bg-[#1f6f78]`, `p-4`, `max-w-md`, `dark:` | `lint:css`, `styles/lint.mjs` | 7 e 14 |
| `bg-blue-500`, una classe che Tailwind ignora in silenzio | `lint:css`, `styles/lint.mjs` | 7 |
| Una chiave tradotta mancante, o `{n}` in una lingua sola | `check:i18n` | 10 |
| `new Intl.NumberFormat('it-IT', …)` in una pagina | `check:formati` | 11 |
| `totale.toLocaleString()`, che usa Intl di nascosto | `check:formati` | 11 e 17 |
| `new Date('2026-03-29')`, `toISOString().slice(0, 10)`, `valueAsDate` | `check:date` | 12 |
| `getTimezoneOffset()`, `'+01:00'` scritto a mano, `86_400_000` | `check:date` | 13 |
| Un cambio d'ora gestito male in `fusi.ts` | `check:fusi`, i test | 13 |
| Una storia che passa una proprietà che il componente non accetta | `typecheck` e `build:storybook` | 8 e 9 |
| Una dimensione fissa nel CSS di un componente, come `2px` | in parte: `check:debiti` conta i `px` contro un tetto (capitolo 18), ma non dice se ognuno dovrebbe essere un token | 17 e 18 |
| Una violazione di accessibilità in una storia | nessuno in `check`: il pannello vede solo la storia aperta | 9 |
| Una sequenza di tastiera che non funziona più | nessuno in `check`: la funzione `play` gira solo nel catalogo | 9 |
| Un pulsante spostato di due pixel | nessuno | — |
| Un testo italiano scritto dentro un componente | nessuno: `check:i18n` guarda solo i dizionari | 10 |
| `new Date(ordine.data)`, con una variabile | nessuno: `check:date` vede solo le date scritte tra virgolette; aiutano i tipi, perché un `DataIso` non è un `Date` | 12 |
| `a.nome.localeCompare(b.nome)` in una pagina, invece di `confronta` | nessuno: è un metodo delle stringhe, e cercarlo darebbe falsi allarmi | 11 |

*Tabella 17.2: quale controllo trova quale errore.*

`new Date(anno, mese, giorno)` non è nella tabella per una ragione diversa: è legittimo nei test, nelle storie e in `formati.ts`, dove costruisce un giorno senza passare da un testo, e i controlli non lo cercano.

### Fuori da `check`: i rimandi di `CLAUDE.md`

Il capitolo 16 ha aggiunto un controllo che non sta dentro `npm run check`: `node ai/controlla-regole.mjs`, da eseguire dalla radice del repository. Verifica che ogni percorso e ogni `npm run` citati in `CLAUDE.md`, nei file di `ai/` e, dall'Appendice C, in `applicazione/CLAUDE.md` e nei file di `applicazione/ai/` esistano, e che la versione attiva sia scritta per intero in un punto solo. Non entra in `check` perché `CLAUDE.md` sta fuori dalla cartella della versione. Si esegue quando cambia `CLAUDE.md` o quando si sposta un file che il file cita: un file spostato non rompe la build, ma lascia una regola che rimanda al nulla. Il controllo prima del commit, più avanti, lo esegue insieme a `check`.

## Rompi e guarda

Un controllo verde dice che non ha trovato niente. Non dice che sa trovare qualcosa. Per saperlo si rompe una cosa sola, si esegue il controllo e si guarda il messaggio. La tabella elenca la modifica minima per ogni controllo e il messaggio che è uscito davvero, nella prova di questo capitolo. Ogni modifica va annullata subito dopo.

| Controllo | Modifica | Messaggio |
|---|---|---|
| `validate.mjs` | in `tokens.json`, `{color.brand.600}` diventa `{color.brand.650}` | `semantic.color.action.primary: riferimento {color.brand.650} che non esiste` |
| `build.mjs --check` | in `tokens.css`, `#1f6f78` diventa `#1f6f79` | `File generati non aggiornati (esegui npm run build:tokens):` e il percorso di `tokens.css` |
| `usage.mjs` | in `button.css`, `--color-action-primary` diventa `--color-action-primay` | `components/button/button.css:28: --color-action-primay non è un token` |
| `fixed-colors.mjs` | in `button.css`, `var(--color-action-primary)` diventa `#1f6f78` | `components/button/button.css:28: colore esadecimale "#1f6f78" — usa una variabile semantica, es. var(--color-action-primary)` |
| `contrast.mjs` | nel tema scuro, `text.danger` torna a `{color.danger.600}` | `dark + predefinito: text.danger su surface.default dà 3,70 a 1, soglia 4,50 (messaggio di errore del campo)` |
| `check:i18n` | in `messaggi.ts`, si toglie la riga inglese di `azione.salva` | `en: manca la chiave "azione.salva"` |
| `check:i18n` | in tedesco, `'Speichern'` diventa `'Speichern {n}'` | `de: variabili diverse in "azione.salva" (it: {}, de: {n})` |
| `check:formati` | in `enterprise.tsx`, una riga con `new Intl.NumberFormat('it-IT')` | `example-app/enterprise.tsx:1: Intl fuori dal modulo dei formati` e `codice di lingua fisso` |
| `check:formati` | in `enterprise.tsx`, una riga con `(5).toLocaleString()` | `example-app/enterprise.tsx:1: toLocaleString, toLocaleDateString o toLocaleTimeString fuori dal modulo dei formati` |
| `check:date` | in `enterprise.tsx`, una riga con `new Date('2026-03-29')` | `example-app/enterprise.tsx:1: new Date con una data ISO scritta a mano: usa dateDaDataIso` |
| `lint:css` | in `examples/bottone-tailwind.html`, `bg-action-primary` diventa `bg-blue-500` | `examples/bottone-tailwind.html:15: "bg-blue-500" — classe che non esiste nel tema né nei componenti` |
| `typecheck` | in `enterprise.tsx`, `variant="primary"` diventa `variant="principale"` | `error TS2322: Type '"principale"' is not assignable to type 'ButtonVariant \| undefined'` |

*Tabella 17.3: modifiche per provare ogni controllo e messaggi attesi.*

I test di formati, date e fusi non sono in tabella: un test che fallisce stampa `not ok` con il nome del caso, e alla fine `fail 1`. Si provano rompendo la funzione, non il test.

La tabella è anche un modo di leggere i messaggi. Ogni riga dice dove guardare: un percorso con il numero di riga, una chiave, una coppia di ruoli. La prossima sezione legge per intero il messaggio dell'ultima prova del capitolo.

### Un errore letto riga per riga

L'assistente ha scritto, in un esempio, un pulsante con la classe `bg-blue-500`. `npm run check` si ferma al passo sette:

```text
Done in 88ms
1 classe non ammessa:
  examples/bottone-tailwind.html:15: "bg-blue-500" — classe che non esiste nel tema né nei componenti
```

- `Done in 88ms` è Tailwind: la compilazione del CSS è andata bene. L'errore non è nel CSS compilato, ma nel file che lo usa.
- `1 classe non ammessa` è il conto. Con dieci errori, si correggono tutti prima di rieseguire.
- `examples/bottone-tailwind.html:15` è il file e la riga, relativi alla cartella della versione.
- `"bg-blue-500"` è il valore trovato.
- `classe che non esiste nel tema né nei componenti` è il motivo. Non dice quale classe usare: la si cerca nel tema (`styles/app.css`, `@theme`) partendo dal ruolo, qui `action.primary`, quindi `bg-action-primary`.

Una correzione sbagliata è aggiungere `blue-500` al tema, che rende valido l'errore. Un'altra è scrivere `bg-[#2563eb]`: il controllo la rifiuta come valore arbitrario.

## Che cosa manca

Quattro cose che un revisore umano controlla, e che il sistema non controlla:

- **Le dimensioni fisse nel CSS dei componenti.** I colori ora hanno un controllo; le dimensioni no. Dal capitolo 18 `check:debiti` conta i `px` contro un tetto, ma nessun comando verifica che ognuno passi da un token o da un'eccezione scritta.
- **I test di interazione in `check`.** Il file `ComboBox.stories.tsx` contiene tre storie con una funzione `play`. Il repository non ha un test runner: `check` non le esegue, e le scene girano solo quando qualcuno apre la storia nel catalogo.
- **L'accessibilità di tutte le storie insieme.** Il pannello Accessibility controlla la storia aperta. Nessun comando le apre tutte.
- **I test visivi.** Non esistono. Il repository non ha un confronto di immagini, e nessun comando fotografa le storie.

### Quando passare a ESLint

I controlli del repository sono ricerche nel testo, senza dipendenze: un'espressione regolare per `Intl`, una per `new Date('…')`, una per le classi. Funzionano, ma hanno due difetti. Si aggirano facilmente (`const I = Intl; new I.NumberFormat()` non viene trovato) e danno falsi allarmi su un commento o una stringa. Un linter come ESLint legge il codice come albero sintattico: sa che cosa è una chiamata, che cosa è un commento, da dove arriva un nome. Le stesse regole, scritte come regole di ESLint, si aggirano molto meno e non scattano sui commenti.

Il costo è una dipendenza, con i suoi plugin, una configurazione da mantenere e regole personalizzate da scrivere in un'altra forma. Il segnale per decidere è pratico: quando gli aggiramenti o i falsi allarmi compaiono davvero nella tabella della sezione "Misurare", non prima. Oggi non è successo, e il repository non lo adotta.

## Valori fuori dai token

Il controllo dei colori è `tokens/fixed-colors.mjs`. Cerca tre forme:

- un colore esadecimale, come `#1f6f78`;
- una funzione di colore, come `rgb(…)`, `hsl(…)` o `oklch(…)`;
- nel CSS, un nome di colore come valore di una proprietà, come `color: white`.

`transparent` e `currentColor` sono ammessi: non sono colori del marchio, e `button.css` usa `border: 1px solid transparent` per tenere la stessa altezza nelle varianti con e senza bordo. Il controllo non ha un elenco di eccezioni, perché oggi non ne serve nessuna: nei file di `components/`, `src/` ed `example-app/` non c'è un solo colore scritto a mano. Un nome di colore in uno stile in linea di un `.tsx` non viene cercato: è un limite dichiarato nel commento dello script.

Le dimensioni sono un'altra storia. Nel CSS dei componenti ci sono 24 valori in `px`, in sei file, e sono quasi tutti spessori:

- 8 sono bordi da `1px`: campi, card, tabelle, combo box, pulsanti e il riquadro della casella di spunta;
- 10 sono il contorno del focus e la sua distanza dall'elemento, `2px` e `2px`, in cinque componenti;
- 1 è la barra di `3px` dell'opzione attiva del `ComboBox`;
- 5 sono nella casella di spunta: il segno di spunta, disegnato con due bordi da `2px`, la lineetta dello stato indeterminato, alta `2px`, e il campo nascosto per i lettori di schermo, largo e alto `1px`.

Nessuno è una spaziatura o una dimensione di testo, che passano già per i token. Il conto dice qual è la decisione: o si aggiungono i token di spessore (per esempio `border.width.default` e `focus.width`), e il controllo rifiuta ogni `px`, o si scrive nel repository un elenco di eccezioni, con il motivo di ciascuna. La prima strada aggiunge token, che si propongono prima, come ogni token. La seconda tiene il controllo più debole. Non l'abbiamo presa noi: è nella tabella delle decisioni.

## Il contrasto

Il contrasto del capitolo 2 è una proprietà di una coppia di colori, e il capitolo 14 l'ha verificato a mano per il tema scuro. Ora lo calcola `tokens/contrast.mjs`, senza dipendenze, con la formula di WCAG 2.2. Lo script fa tre cose:

- **Calcola le coppie che i componenti usano davvero.** Sono diciannove, scritte in una lista in cima al file, ognuna con dove compare. I testi devono arrivare a 4,5 a 1: testo principale, secondario e attenuato, testo di errore, testo bianco sui quattro colori dei pulsanti. I bordi dei campi, il focus e la forma dei pulsanti devono arrivare a 3 a 1.
- **Ripete il calcolo per ogni tema e marchio.** Le combinazioni sono quattro: chiaro e scuro, marchio predefinito e marchio 2. Se tema e marchio sostituiscono lo stesso ruolo, vince il tema, come nella build.
- **Dichiara i limiti noti invece di nasconderli.** La forma dei pulsanti primario e di pericolo sul fondo scuro sta sotto i 3 a 1 in cinque casi, e si regge sul testo: lo dice la regola 15 di `CLAUDE.md`. I cinque casi sono un elenco esatto, `LIMITI_NOTI`: per ognuno tema, marchio, le due tinte della coppia, il motivo e un minimo, il rapporto di oggi. Lo script li stampa a ogni esecuzione e fallisce in tre casi: una coppia sotto la soglia che non è nell'elenco; una coppia dell'elenco che scende sotto il suo minimo, con un margine di 0,01 per l'arrotondamento; una voce che non serve più, perché la coppia è tornata sopra la soglia, e allora il messaggio dice di togliere la voce. L'elenco ha un pavimento: un limite può solo migliorare, e quando migliora del tutto esce.

I numeri coincidono, arrotondati, con quelli calcolati a mano nel capitolo 14: 2,28 a 1 per il primario al passaggio del mouse, 2,76 per il pericolo al passaggio del mouse, 2,42 per il viola del marchio 2. Se un token cambia, la tabella del capitolo 14 può invecchiare; lo script no.

La lista delle coppie è la parte da tenere aggiornata: un componente che accosta due ruoli nuovi aggiunge una coppia. L'Appendice B ha una versione dello stesso script per chi costruisce un design system da zero, con meno coppie e senza le forme dei pulsanti. Questa è la versione del repository.

## I test di interazione

Una funzione `play` è una sequenza di azioni, come un utente che apre la lista con la tastiera, seguita da controlli. Il capitolo 9 ha mostrato come si legge il pannello Interactions. Il passo successivo è eseguire tutte le funzioni `play` con un comando solo, in un browser di prova. Per farlo serve un runner, come l'addon per Vitest, che il repository oggi non ha.

Il capitolo 9 ha mostrato un limite di questo modo di provare: la storia della combo box usa `userEvent.type`, e la digitazione simulata arriva a React solo se la pagina dell'anteprima ha il focus. Resta il problema di fondo: la storia passa quando qualcuno la apre nel catalogo, e nessun comando la esegue da solo.

## I test visivi

Un test visivo fotografa ogni storia e confronta la foto con quella della versione precedente. Se un pixel cambia, il test segnala la differenza. Protegge da modifiche involontarie di colore, spaziatura e font: esattamente il tipo di errore che un assistente AI può fare senza accorgersene.

Nel repository non c'è niente di tutto questo. Le scelte da fare, prima di scriverlo, sono:

- **L'ambiente fisso.** Sistema operativo, browser e font devono essere sempre gli stessi, o le differenze di pixel sono rumore. Il lavoro sul proprio computer non basta.
- **Quante combinazioni.** Il capitolo 14 conta otto combinazioni di tema, marchio e densità per ogni storia, e con le tre lingue diventano ventiquattro. Il catalogo ha 61 storie. Conviene scegliere poche combinazioni e motivarle: chiaro e scuro, marchio predefinito e marchio 2, lingua italiana e tedesca per la lunghezza dei testi.
- **Approvare una differenza voluta.** Un cambiamento di colore intenzionale fa fallire il test. Serve un passo esplicito per accettare la nuova foto, e chi lo fa deve poter dire perché.
- **Costi e alternative.** Un servizio esterno ha un costo ricorrente e manda le immagini fuori dal repository. Uno strumento proprio ha un costo di manutenzione. Entrambe le strade aggiungono dipendenze.

## L'accessibilità

Il pannello Accessibility di Storybook usa axe, attraverso l'addon `@storybook/addon-a11y` dichiarato in `.storybook/main.ts`. Il controllo gira su ogni storia aperta. Non ha impostazioni che facciano fallire qualcosa: segnala, e basta. Nessun comando lo esegue su tutte le storie insieme: `npm run check` costruisce il catalogo, ma non apre le pagine.

La regola 11 di `CLAUDE.md` dice che il pannello deve restare senza violazioni. Per questo capitolo lo abbiamo verificato una volta, con uno script provvisorio che non è nel repository: apre le 61 storie del catalogo costruito in un browser di prova e ci esegue axe 4.14.1, la versione che l'addon ha già installato. Il risultato è stato 61 storie e nessuna violazione. È una fotografia, non un controllo: per diventarlo serve un browser di prova nel repository, cioè una dipendenza nuova, la stessa del runner per le funzioni `play`. Le due decisioni conviene prenderle insieme.

Axe vede le regole: un campo senza etichetta, un contrasto insufficiente sul testo, un'icona senza nome accessibile. Non vede il resto. Non sa se il testo di un pulsante è chiaro, se l'ordine con Tab ha senso, se l'annuncio per il lettore di schermo dice la cosa giusta. Per questo ci sono tre prove a mano, da fare su ogni schermata nuova:

- **Tastiera.** Usa solo Tab, Maiusc+Tab, Invio, Spazio e le frecce. Ogni elemento interattivo deve ricevere il focus, il focus deve essere visibile e l'ordine deve seguire la lettura.
- **Lettore di schermo.** Ascolta il nome di ogni pulsante e campo. Un pulsante con sola icona deve dire la sua azione.
- **Zoom al 200%.** Il contenuto non deve tagliarsi né sovrapporsi, e le azioni devono restare raggiungibili.

## La checklist di rilettura

Nessuno strumento controlla alcune cose: testi chiari, ordine del focus, scelta del componente giusto. Per queste serve una persona, con una lista davanti. La checklist è divisa in due parti, per componente e per schermata. La seconda riprende i modelli di `design-system/capitolo-15/docs/schermate-enterprise.md`. Ogni voce nomina, tra parentesi, la regola di `CLAUDE.md` che verifica.

**Per un componente**

- [ ] Ogni colore, spaziatura e font è una variabile semantica (`var(--color-...)`, `var(--space-...)`), non un valore fisso, e nessuna dimensione in `px` è nuova (regole 1 e 9).
- [ ] Il componente è quello del sistema: i pulsanti sono `Button` con una variante, i campi sono `Input`, le selezioni sono `ComboBox` o `Checkbox` (regole 2 e 10).
- [ ] Nessuna proprietà e nessuna variante è stata aggiunta senza chiedere (regole 3 e 10).
- [ ] Il focus è visibile da tastiera, e non è stato rimosso (regola 5).
- [ ] Ogni pulsante con sola icona ha `aria-label`, tradotto come il testo (regole 5 e 12).
- [ ] Ogni variante e ogni stato hanno una storia (regola 11).
- [ ] Il testo nuovo sta in una chiave di `messaggi.ts`, in tre lingue (regola 12).
- [ ] Non c'è una condizione sul tema o sul marchio, né la variante `dark:` (regola 13).
- [ ] Non ci sono `Intl`, codici di lingua scritti a mano, né `new Date(testo)` (regola 17 e sezione Date).
- [ ] Non c'è una soglia di schermo: se il componente cambia con lo spazio, usa una container query (sezione Responsive).
- [ ] Un ruolo nuovo accostato a un altro ha la sua coppia in `tokens/contrast.mjs` (regola 15).
- [ ] Il pannello Accessibility non segnala violazioni (regola 11).
- [ ] `npm run check` è passato, e l'esito è stato riportato ("Come lavorare").

**Per una schermata**

- [ ] La schermata gestisce caricamento, vuoto ed errore, oppure dichiara quali non gestisce e perché (regola 16).
- [ ] Usa solo componenti di `src/`: se manca un componente (paginazione, segnaposto di caricamento, messaggio di notifica), è stato segnalato e non creato (regola 16).
- [ ] Un solo pulsante primario, quando possibile (regola 4).
- [ ] L'ordine di Tab segue la lettura, e le azioni di gruppo sono raggiungibili da tastiera (regola 5).
- [ ] Le date e i numeri sono nel formato dell'utente (`useFormati()`, componente `Data`), e le date salvate sono in ISO, con il tipo dichiarato (`DataIso`, `IstanteIso`, `DataOraLocale`) (regola 17 e sezione Date).
- [ ] Un'ora di un altro luogo mostra il nome del fuso; un'ora nel fuso dell'utente lo dichiara nell'etichetta (sezione Fusi orari).
- [ ] La pagina ristretta nel browser non si rompe, e le media query scritte a mano usano le soglie dei token (sezione Responsive).
- [ ] Un lettore di schermo annuncia il risultato di un'azione che cambia la lista.

### Rileggere il lavoro dell'assistente

Non serve rileggere tutto con la stessa attenzione. Comincia da dove l'assistente sbaglia più spesso, nell'ordine. I comandi si eseguono dalla cartella `design-system/capitolo-15/`.

1. **Le dimensioni.** I colori li trova `check`; le dimensioni no. Questo comando elenca ogni valore in `px` o `rem` nel CSS e nei `.tsx`:

   ```bash
   grep -rnE "[0-9.]+(px|rem)\b" components src example-app --include=*.css --include=*.tsx
   ```

   Oggi stampa solo 23 righe, con i 24 spessori della sezione "Valori fuori dai token" (una riga della casella di spunta ne ha due). Una riga in più è da guardare.
2. **I testi.** `check:i18n` non vede le stringhe scritte nei componenti. Questo comando cerca il testo tra due tag e negli attributi che si leggono:

   ```bash
   grep -rnE ">[^<>{}]*[A-Za-zÀ-ù]{3,}[^<>{}]*<|(placeholder|title|aria-label|alt)=\"[^\"]+\"" src/ui example-app --include=*.tsx | grep -v "\.stories\.tsx"
   ```

   Oggi trova `example-app/main.tsx`, che è tra i file non ancora convertiti del debito `testi` di `docs/debiti.md` (regola 12), ed `example-app/esempi-errori.tsx`, che contiene errori voluti per il compilatore. Un altro file nell'elenco è un testo da spostare in `messaggi.ts`.
3. **Il componente.** Un `div` con `onClick` al posto di un `button` passa i tipi, la build e lo stile: si riconosce solo leggendo. Un aiuto è elencare i gestori di clic, `grep -rn "onClick" src/ui example-app --include=*.tsx`, e guardare l'elemento che porta ciascuno. Non basta cercare `<div` sulla stessa riga: un elemento scritto su più righe sfugge. Non tutti sono errori: nel `ComboBox` un `li` con `role="option"` e `onClick` segue il modello della lista di opzioni, e la tastiera la gestisce il campo.
4. **Le storie.** Una variante nuova senza storia non è finita, e il controllo non lo dice.

I due comandi di ricerca non sono controlli: trovano dei candidati, e la decisione resta alla persona.

### Una seconda lettura affidata a un altro assistente

Una seconda lettura può farla un altro assistente, con la checklist come istruzione. Il rilettore lavora in una sessione nuova, senza la conversazione di chi ha scritto: altrimenti eredita le sue giustificazioni e tende a dargli ragione. Se i due non concordano su una voce, decide una persona; e quante volte concordano dice qualcosa della checklist, perché una voce su cui due letture non si accordano mai è scritta male. Il prompt di `ai/prompt-di-esempio.md` chiede di rispondere voce per voce con sì, no o non verificabile, con la riga di codice. Un assistente che legge non corregge: l'elenco va poi letto da una persona. Il prompt non ha accesso al tuo browser, quindi le voci sulla tastiera restano non verificabili finché qualcuno non le prova.

## Quando si eseguono i controlli

I controlli si eseguono in tre momenti, e ognuno ha un compito diverso.

- **Mentre si lavora.** Si esegue il controllo che riguarda il file toccato: `check:tokens` dopo un token, `check:i18n` dopo un testo, `lint:css` dopo una classe. Serve per non accumulare errori.
- **Prima del commit.** `npm run check` completo, compresa la build del catalogo, e il controllo dei rimandi di `CLAUDE.md`. Lo fa da solo il file `.githooks/pre-commit`, descritto qui sotto.
- **Nella pipeline.** `.github/workflows/check.yml` esegue i controlli su GitHub, su ogni pull request e su ogni push a `main`, con sei lavori in parallelo: il controllo dei rimandi di `CLAUDE.md`; `npm ci` e `npm run check` nella versione attiva, nel pacchetto (Appendice B), di nuovo nel pacchetto ma su Windows, dove npm e la shell si comportano diversamente, e nell'applicazione (Appendice C); e, sulle pull request, il controllo dei commit che toccano i controlli, descritto qui sotto. Il file è piccolo, non chiede dipendenze, e gira su un computer che nessuno può saltare. I lavori usano Node 22, la versione minima dichiarata nel `package.json`: così la pipeline prova il caso più stretto. Da solo, però, non blocca niente: segna la pull request come fallita. Per impedire l'unione serve una regola sul ramo `main` (un *ruleset* o la *branch protection* di GitHub) che richieda i lavori di `check.yml`, e la imposta a mano chi possiede il repository, nelle impostazioni.

### Quanto costano

Nella prova del capitolo abbiamo misurato ogni passo, una volta, su un computer di sviluppo:

| Passo | Tempo |
|---|---|
| `check:tokens` (cinque comandi) | 0,3 s |
| `check:debiti` | 0,2 s |
| `check:i18n` | 0,2 s |
| `check:formati` | 0,4 s |
| `check:date` | 0,3 s |
| `check:fusi` | 0,3 s |
| `lint:css` | 0,5 s |
| `typecheck` | 0,6 s |
| `build:app` | 0,6 s |
| `build:storybook` | 2,1 s |

*Tabella 17.4: tempi misurati dei passi di `npm run check`.*

Tutto `npm run check`, con il controllo dei rimandi (0,2 s), ha richiesto circa 5,7 secondi. I numeri cambiano da un computer all'altro, ma il rapporto resta: il catalogo è il passo più lento, circa due quinti del totale. Oggi non c'è nessun motivo per saltare un passo. Quando il catalogo crescerà, la tentazione arriverà, e la risposta resta la stessa: i controlli lenti rimangono in `check`. Se li si toglie per velocità, il primo a saltarli è chi ha fretta, cioè chi ha più bisogno di loro.

### Il controllo prima del commit

Git può eseguire uno script prima di ogni commit, e fermare il commit se lo script fallisce. Il file è `.githooks/pre-commit`, nella radice del repository, e non usa pacchetti:

```sh
#!/bin/sh
set -e
radice=$(git rev-parse --show-toplevel)
cd "$radice"
node ai/controlla-regole.mjs
cd design-system/capitolo-15
npm run check --silent
```

Il file è nel repository, ma Git non lo usa finché non glielo si dice. Si attiva una volta per ogni copia del repository, dalla radice:

```bash
git config core.hooksPath .githooks
```

Tre limiti vanno detti. Il primo: chi non esegue il comando di attivazione non ha il controllo. Il secondo: `git commit --no-verify` lo salta. Il terzo: il controllo legge i file come sono nella cartella, non solo le modifiche aggiunte al commit, quindi una correzione rimasta fuori dal commit lo fa passare lo stesso. Per questo il controllo prima del commit aiuta chi lavora, ma non sostituisce la pipeline, che verifica proprio i commit inviati.

### Chi tocca i controlli

Un controllo indebolito è il guasto più difficile da vedere: `npm run check` resta verde, e nessuno si accorge che guarda meno di prima. `CLAUDE.md` dice di non modificare uno script di controllo, una soglia o un elenco di eccezioni senza chiedere, ma è una regola, non un vincolo. Per renderla visibile, la stessa cartella `.githooks/` ha un secondo file, `commit-msg`, che Git esegue dopo che il messaggio è stato scritto. Lancia `ai/controlla-controlli.mjs`: se il commit tocca uno degli script dell'elenco di `CLAUDE.md` (gli script di `tokens/`, `styles/lint.mjs`, i controlli dei testi, dei formati, delle date e dei debiti, i test, gli script `controlla-*.mjs` di `ai/` e quelli del pacchetto e dell'applicazione, gli hook e il workflow dei controlli), il messaggio deve avere una riga come questa:

```text
Controllo-modificato: il limite noto di action.primary migliora a 2,61, si alza il minimo
```

Senza la riga il commit si ferma. Lo stesso script gira nella pipeline, sui commit di ogni pull request, così anche chi ha saltato l'hook viene visto. La riga non impedisce niente: la può scrivere anche un assistente. E una pull request può modificare lo script stesso o il workflow che lo esegue: per questo i file dei controlli vanno affidati a un responsabile che approva. Rende la modifica visibile a chi rivede, che è il punto: la decisione resta a una persona, e il capitolo 18 dice quale, con `CODEOWNERS`.

**L'assistente esegue i controlli da solo, prima di dire che ha finito.** Riporta l'esito, anche se è verde. Questa è la regola da aggiungere a `CLAUDE.md`, ed è nella sezione "Regole per l'AI" più sotto. L'assistente non usa `--no-verify`: saltare un controllo è come spegnerlo.

## Quando un controllo fallisce

Prima di toccare qualcosa, leggi tutto il messaggio. Non tutti i controlli dicono le stesse cose:

| Controllo | Che cosa dice il messaggio |
|---|---|
| `validate.mjs` | il percorso del token e il problema |
| `build.mjs --check` | quale file generato non corrisponde, e il comando da eseguire |
| `usage.mjs`, `fixed-colors.mjs`, `lint:css` | il file, la riga e il valore trovato; `fixed-colors.mjs` e `lint:css` anche il motivo |
| `contrast.mjs` | la combinazione di tema e marchio, la coppia, il rapporto, la soglia e dove compare la coppia |
| `check:i18n` | la lingua e la chiave, senza la riga |
| `check:formati`, `check:date` | il file, la riga e il nome della regola, con un suggerimento generale alla fine |
| i test `*.test.mjs` | il nome del caso, il valore atteso e quello ottenuto |
| `typecheck` | il file, la riga, la colonna, il tipo atteso e quello trovato |

*Tabella 17.5: che cosa dice il messaggio di ogni controllo.*

Il controllo che fallisce quasi sempre ha ragione. La correzione va nella fonte, mai nel file generato:

- `tokens.css` non corrisponde a `tokens.json`: non si modifica `tokens.css`. Si esegue `npm run build:tokens` dopo aver corretto il JSON, e poi `npm run check`.
- `contrast.mjs` segnala una coppia: si corregge il ruolo nel tema o nel marchio, non il componente. Se nessun primitivo va bene, se ne propone uno nuovo.
- `lint:css` segnala `Manca dist/app.css`: si esegue `npm run build:css`, perché il controllo legge il CSS compilato.
- Una classe di Tailwind non esiste: si cerca il nome giusto nel tema, o si segnala che il tema non lo ha.
- `check:formati` segnala `Intl` in una pagina: non si aggiunge la pagina ai file ammessi. Si usa `useFormati()`, e se la funzione che serve non c'è si segnala.

Ci sono casi in cui il controllo è sbagliato: una regola che segnala un caso legittimo, o un file che non dovrebbe essere letto. In quel caso la modifica tocca il controllo, e chi la decide è una persona, non l'assistente. `CLAUDE.md` lo dice: un controllo, una sua soglia o un suo elenco di eccezioni non si modificano senza chiedere. Per `contrast.mjs` vale anche per la lista dei limiti noti. Non si spegne un controllo per far passare una modifica, nemmeno per una volta.

## Misurare

Quanti errori trova ogni controllo, nel tempo? Il comando scrive l'esito a schermo e basta. Per misurarlo serve un posto dove annotare gli esiti. Il formato più semplice è una tabella in un file, una riga per ogni errore trovato:

| Data | Richiesta | Errore | Trovato da | Regola o controllo che manca |
|---|---|---|---|---|
| 2026-12-14 | "aggiungi un pulsante per confermare l'ordine" | `bg-blue-500` in un esempio | `lint:css` | — |
| 2026-12-14 | stessa | testo "Conferma" scritto nel componente | rilettura | controllo dei testi nei `.tsx` |

*Tabella 17.6: formato di un registro degli errori trovati.*

Le due righe sono un esempio di formato, non errori registrati. Le richieste di `ai/richieste-di-prova.md`, del capitolo 16, sono un buon punto di partenza: sono dieci, sempre uguali, e si possono ripetere dopo ogni cambio di regole o di controlli. Valgono le condizioni scritte nel file: almeno cinque ripetizioni per richiesta, modello e versione annotati, criteri decisi prima, e una soglia oltre la quale un peggioramento è una regressione.

Due cose conviene misurare. La prima: quali errori arrivano fino alla rilettura, cioè le righe con "rilettura" nella quarta colonna. Un errore che sfugge a `check` e che una persona trova è la prova che manca una regola o un controllo, e la quinta colonna dice quale. La seconda: quali controlli non scattano mai. Un controllo che non trova nulla per mesi può essere ben fatto, o può non guardare il posto giusto. La tabella "Rompi e guarda" serve a distinguere i due casi.

## Le decisioni aperte

Tre cose mancano perché aspettano una decisione, non perché nessuno le ha scritte. Nessuna delle tre si prende senza una persona.

| Decisione | Che cosa si guadagna | Che cosa costa | Dipendenza | Alternativa |
|---|---|---|---|---|
| Dimensioni fisse nel CSS | ogni `px` passa per un token o per un'eccezione scritta | token di spessore da proporre, o un elenco di eccezioni da mantenere | nessuna | continuare con il comando di ricerca e la rilettura |
| Runner per le funzioni `play` e per axe su tutte le storie | le tre storie del `ComboBox` e l'accessibilità di tutte le storie entrano in `check` | un browser di prova da installare; `check` più lento | sì, per esempio l'addon per Vitest con il suo browser | aprire le storie a mano, come oggi |
| Test visivi | le modifiche involontarie di aspetto diventano visibili | ambiente fisso, immagini di riferimento da approvare, manutenzione | sì: uno strumento di confronto o un servizio esterno | la checklist e il catalogo aperto a mano |

*Tabella 17.7: decisioni aperte sui controlli, con vantaggi e costi.*

La pipeline di integrazione continua non è in tabella perché esiste: `.github/workflows/check.yml` esegue i controlli su ogni pull request, come descrive la sezione "Quando si eseguono i controlli". Resta una sola azione, che non è nel repository: la regola sul ramo `main` che rende i lavori obbligatori, da impostare su GitHub.

## Regole per l'AI

Tre modifiche ai file per l'assistente.

**In `CLAUDE.md`**, nella sezione "Come lavorare", c'è la voce di questo capitolo: prima di chiudere un lavoro che tocca codice, eseguire `npm run check` dalla cartella `design-system/capitolo-15/`, riportare l'esito anche se è verde, correggere la fonte se un controllo fallisce, e non modificare uno script di controllo, una sua soglia o un suo elenco di eccezioni senza chiedere. Gli script nuovi stanno in `tokens/`, già nell'elenco. La voce dice anche di non saltare il controllo prima del commit con `--no-verify`.

**Sempre in `CLAUDE.md`**, le regole 1 e 15 nominano il loro controllo: `tokens/fixed-colors.mjs` per i colori, `tokens/contrast.mjs` per il contrasto, con la lista dei limiti noti che non si cambia senza chiedere.

**In `ai/prompt-di-esempio.md`** c'è il prompt di rilettura: riprende la checklist e chiede un elenco senza modifiche, con una riga per voce.

## Il repository dopo questo capitolo

Cambiano questi file:

- `design-system/capitolo-15/tokens/fixed-colors.mjs` e `tokens/contrast.mjs`, nuovi;
- `design-system/capitolo-15/package.json`: `check:tokens` esegue i due script dopo `usage.mjs` (il passo `check:debiti`, che completa i dieci passi di `check`, è del capitolo 18);
- `.githooks/pre-commit` e `.githooks/commit-msg`, nuovi, nella radice, con `ai/controlla-controlli.mjs`;
- `.github/workflows/check.yml`, nuovo: i controlli su ogni pull request e su `main`;
- `CLAUDE.md`: la voce sull'esecuzione di `check` e su `--no-verify`, e il nome del controllo nelle regole 1 e 15;
- `design-system/README.md`: dice che il capitolo non ha una cartella propria e che i suoi due script stanno nella versione 15;
- `book/appendice-b-design-system-da-zero.md`: dice che la cartella di riferimento ora ha lo script del contrasto.

I componenti, i token e le storie non cambiano. Tutti i controlli elencati, compresi quelli dei capitoli 11–13, sono in `design-system/capitolo-15/`; il controllo dei rimandi è in `ai/`.

## Prova

Dalla cartella `design-system/capitolo-15/`, esegui `npm run check`. L'esito atteso è questo:

- `tokens.json`: `52 token validi`, con i file generati aggiornati;
- `Colori: nessun colore scritto a mano nei componenti e nelle pagine`;
- i cinque limiti noti del contrasto, tutti nel tema scuro, e poi `Contrasto: 76 coppie in 4 combinazioni di tema e marchio, nessuna sotto la soglia fuori dai limiti noti`;
- `check:debiti` non fallisce e stampa tre avvisi, uno per i debiti `testi`, `contrasto` e `px`: `avviso: testi: senza data in "Entro": la decide chi possiede il sistema`, e lo stesso per gli altri due, e poi `Debiti: 3 dichiarati in docs/debiti.md; px: 24 su un tetto di 24.`. Nessuno dei tre ha ancora una data; il capitolo 18 spiega perché l'avviso è previsto;
- `Traduzioni: 60 chiavi, 3 lingue, nessun problema`;
- `Formati: nessun uso di Intl o di codici di lingua fuori dal modulo dei formati`, e i test dei formati con `fail 0`;
- `Date: nessun uso diretto che sposta il giorno e nessuno scostamento scritto a mano`, e i test delle date e dei fusi con `fail 0`;
- `Utility: tutte le classi esistono, nessun valore arbitrario o scala numerica`;
- `tsc` senza messaggi;
- la build dell'applicazione termina con `✓ built in` e il tempo, quella del catalogo con `Storybook build completed successfully`. In mezzo compare l'avviso di Storybook su TypeScript 7, descritto nel capitolo 9: è atteso, e non è un errore.

Poi prova a rompere un controllo, per vedere che scatta. In `examples/bottone-tailwind.html` cambia `bg-action-primary` in `bg-blue-500`, esegui `npm run lint:css`, e aspetta questo errore:

```text
examples/bottone-tailwind.html:15: "bg-blue-500" — classe che non esiste nel tema né nei componenti
```

Riporta la classe com'era. Scegli poi un'altra riga della tabella "Rompi e guarda" e ripeti.

Dalla radice del repository, esegui `node ai/controlla-regole.mjs`: deve dire che tutti i rimandi di `CLAUDE.md` esistono. Infine esegui `sh .githooks/pre-commit` (su Windows, da Git Bash): deve fare le stesse cose e terminare senza errori.

## Domande frequenti

**Se `check` passa, il lavoro è finito?**
No. `check` non vede l'accessibilità a runtime, le funzioni `play`, l'aspetto e i testi scritti dentro i componenti; delle dimensioni fisse conta i `px` contro un tetto (capitolo 18), ma non verifica che ognuno passi da un token. Passa, e la checklist resta necessaria.

**Perché il contrasto passa se cinque coppie sono sotto la soglia?**
Perché quelle cinque sono limiti dichiarati: la forma del pulsante sul fondo scuro, che si regge sul testo bianco. Lo script li stampa a ogni esecuzione, perché nessuno li dimentichi, e fallisce se uno peggiora sotto il suo minimo o se non serve più. Correggerli vuol dire scegliere colori più chiari per il tema scuro: un verde per il primario, un rosso per il pericolo e un viola per il marchio 2. Sono primitivi nuovi, da proporre.

**Perché non si aggiunge subito il test visivo?**
Perché richiede una dipendenza nuova, e nel repository non se ne aggiungono senza conferma. Richiede anche un ambiente fisso e una decisione su quante combinazioni fotografare.

**Perché un controllo fallisce se il codice sembra giusto?**
Perché il controllo guarda la forma, non l'intenzione. `dark:bg-surface-subtle` sembra corretto, ma la regola lo rifiuta perché il tema cambia già i ruoli.

**Chi decide quando cambiare un controllo?**
Una persona. Il controllo è una regola del progetto, e cambiarla cambia la qualità di tutto ciò che viene dopo.

## Riepilogo

La verifica ha tre livelli. Il primo sono i controlli automatici di `npm run check`: token, colori scritti a mano, contrasto per tema e marchio, debiti dichiarati, traduzioni, formati, date, fusi, classi, tipi e build, in circa cinque secondi. Il controllo prima del commit li esegue da solo, ma si può saltare; la pipeline su GitHub li ripete su ogni pull request, e quella non si salta. Il secondo sono gli strumenti che esistono ma non entrano in `check`, come il pannello di accessibilità, le funzioni `play` e il controllo dei rimandi di `CLAUDE.md`. Il terzo è la persona che legge con la checklist, aiutata da due comandi di ricerca. Un controllo si prova rompendolo, e i suoi messaggi si leggono per intero. Quello che manca, cioè le dimensioni fisse, i test visivi e l'esecuzione automatica delle funzioni `play` e di axe, è dichiarato come lavoro aperto, con la decisione che aspetta.

## Errori comuni

- **Il controllo dei token fallisce dopo una modifica a `tokens.json`.** Il file generato è vecchio. Esegui `npm run build:tokens`, poi `npm run check`.
- **Il contrasto fallisce dopo un marchio nuovo.** Il colore del marchio non passa in una delle quattro combinazioni, spesso nel tema scuro. Si sceglie un altro primitivo per il marchio; non si aggiunge la coppia ai limiti noti senza chiedere.
- **`lint:css` non trova le classi appena aggiunte.** Il controllo legge `dist/app.css`. Esegui `npm run build:css` o il comando completo.
- **Il catalogo non si costruisce, ma l'applicazione sì.** Una storia passa una proprietà che il componente non accetta. Correggi la storia, non il componente.
- **Un test di interazione segna FAIL solo nel catalogo.** La funzione `play` non gira in `check`. Il problema è nella storia o nel componente, non nel comando.
- **Il commit passa senza controlli.** Il controllo prima del commit non è attivo in questa copia del repository. Esegui `git config core.hooksPath .githooks`.
- **Il commit si ferma con "il commit modifica 1 file di controllo".** Il commit tocca uno script di controllo, e il messaggio non ha la riga `Controllo-modificato:`. Se la modifica è stata chiesta, aggiungi al messaggio la riga con il motivo; se non lo è stata, toglila dal commit e chiedi.
- **La pull request è rossa ma si può unire lo stesso.** Manca la regola sul ramo `main` che richiede i lavori di `check.yml`: si imposta nelle impostazioni del repository su GitHub.
- **Il controllo dice che tutto va bene, ma un pulsante è sbagliato.** Il controllo non vede l'aspetto. Serve la checklist.

## Verifica

- [ ] `npm run check` termina senza errori dalla cartella `design-system/capitolo-15/`.
- [ ] `fixed-colors.mjs` e `contrast.mjs` sono passati dentro `check:tokens`, e i limiti noti stampati sono cinque.
- [ ] Ogni controllo elencato nella tabella è stato eseguito, o la riga dice che non c'è.
- [ ] Almeno una riga della tabella "Rompi e guarda" è stata provata, e il messaggio era quello atteso.
- [ ] `node ai/controlla-regole.mjs` passa dalla radice del repository.
- [ ] `sh .githooks/pre-commit` termina senza errori.
- [ ] Su GitHub, l'ultima esecuzione di `check.yml` è verde, e una regola sul ramo `main` la richiede.
- [ ] La checklist è stata applicata a una schermata, e ogni voce ha un sì, un no o un non verificabile.

## Esercizio

Scegli una schermata della versione attiva, per esempio la schermata di elenco di `example-app/enterprise.tsx`. Applica la checklist di rilettura voce per voce. Per ogni voce "no", scrivi la riga di codice e il controllo che avrebbe dovuto trovarla. Se nessun controllo la trova, hai trovato una lacuna: annotala nella tabella della sezione "Misurare", senza correggere il controllo.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *Test di accessibilità in Storybook* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Addon per Vitest* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
- *githooks*, con `pre-commit`, `commit-msg` e `core.hooksPath` (Git), `https://git-scm.com/docs/githooks`.
- *About rulesets* e *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` e `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
