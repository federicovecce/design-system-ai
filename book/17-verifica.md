# Capitolo 17: verifica

Le regole riducono gli errori, non li eliminano. Un assistente che ha letto `CLAUDE.md` scrive ancora, ogni tanto, un colore fisso o un testo nel codice. Molti controlli sono già arrivati con i capitoli: i token, le classi, le traduzioni, i formati, le date, i fusi orari, i tipi. Questo capitolo li mette in ordine, dice con precisione che cosa controllano davvero, e dice che cosa resta da guardare con gli occhi.

Il capitolo non aggiunge codice. Le verifiche che descrive esistono nella versione attiva, `design-system/capitolo-15/`, e si eseguono con `npm run check`. Non esiste una cartella `design-system/capitolo-17/`: il capitolo non ha codice nuovo, e lo dichiara anche `design-system/README.md`.

Una regola di metodo vale per tutto il capitolo: ogni controllo che descriviamo è un comando che hai eseguito tu. Dove un controllo manca, il testo lo dice. Un test visivo che non esiste nel repository è un test visivo *da fare*, non un test che c'è.

![Nove passi in fila dentro un riquadro etichettato npm run check: token, traduzioni, formati, date, fusi, classi, tipi, applicazione, catalogo. Sotto, un riquadro tratteggiato elenca ciò che il comando non guarda: contrasto, funzioni play, accessibilità, test visivi, valori fissi nel CSS, e i rimandi di CLAUDE.md, che hanno un controllo a parte](images/58-passi-di-npm-run-check.svg)

## Promesse da mantenere

Altri capitoli hanno rimandato a questo. La tabella dice che cosa è stato consegnato e che cosa no.

| Rimando | Dove era promesso | Stato |
|---|---|---|
| Controlli sui valori scritti fuori dai token | Capitolo 1 | Parziale: i token e le variabili CSS sono controllati, i colori e le dimensioni fissi scritti nei componenti no |
| Controllo automatico dei contrasti | Capitolo 2, appendice B | Non esiste: i rapporti si calcolano a mano |
| Test con la tastiera, trasformato in checklist | Capitolo 3 | Fatto: è la checklist di questo capitolo |
| Soglie scritte a mano nelle media query | Capitolo 5 | Non esiste. Nel CSS dei componenti non ci sono media query, quindi oggi non c'è nulla da controllare |
| Test visivi e test di interazione in automatico | Capitolo 9 | Non esistono. Le funzioni `play` girano solo aprendo la storia |
| Test visivi per tema e marchio, contrasto per tema | Capitolo 14 | Non esistono |
| Pipeline di integrazione continua | Appendice B | Non esiste in questo repository |

Le voci "non esiste" non sono dimenticanze del capitolo: sono lavoro ancora aperto. Una parte richiede una dipendenza nuova, e il repository non ne aggiunge senza conferma. Ne parliamo più avanti.

## Che cosa controlla già il sistema

Il comando unico è `npm run check`, dalla cartella `design-system/capitolo-15/`. Esegue in ordine nove passi. Il primo è in realtà tre comandi, e i passi sui formati e sulle date sono due ciascuno, una ricerca nel codice e i test:

1. **`check:tokens`**: `tokens/validate.mjs` controlla che ogni token sia valido, che i riferimenti puntino a token esistenti e che il valore `hex` corrisponda ai `components`. `tokens/build.mjs --check` verifica che `tokens.css`, `tokens.ts` e `theme.css` siano uguali a quelli che si otterrebbero dal JSON. `tokens/usage.mjs` verifica che ogni `var(--...)` usato in `components/` sia un token o una variabile dichiarata nello stesso file.
2. **`check:i18n`**: `src/i18n/controlla.mjs` confronta i dizionari di italiano, inglese e tedesco. Ogni chiave italiana deve esistere nelle altre lingue, le variabili come `{n}` devono coincidere, e una chiave in più è un errore.
3. **`check:formati`**: `src/i18n/controlla-formati.mjs` cerca `Intl` e i codici di lingua scritti a mano (`'it-IT'`) fuori dai pochi file che possono usarli, il modulo dei formati per primo; poi `formati.test.mjs` verifica i formattatori e la lettura dei numeri e delle date digitati.
4. **`check:date`**: `src/date/controlla-date.mjs` cerca le forme che spostano il giorno o il fuso: `new Date` e `Date.parse` con una data scritta tra virgolette, `toISOString()` usato per ricavare un giorno, `valueAsDate`, `getTimezoneOffset`, uno scostamento come `+01:00` scritto a mano, un giorno in millisecondi. Poi `iso.test.mjs` verifica le conversioni e i calcoli sul calendario.
5. **`check:fusi`**: solo test, `fusi.test.mjs`: conversioni tra fusi, cambi d'ora, nomi dei fusi, ricorrenze. Le forme da evitare nel codice le cerca già `check:date`.
6. **`lint:css`**: prima compila il CSS con Tailwind, poi `styles/lint.mjs` controlla le classi usate in `examples/`, `components/`, `src/` ed `example-app/`. Rifiuta i valori arbitrari (`bg-[#1f6f78]`), la scala numerica (`p-4`), le dimensioni prese dalla spaziatura (`max-w-md`), la variante `dark:` e le classi che non esistono.
7. **`typecheck`**: `tsc` controlla i tipi di componenti, storie e applicazione.
8. **`build:app`**: `vite build` costruisce l'applicazione di esempio.
9. **`build:storybook`**: costruisce il catalogo. Un errore in una storia blocca il controllo, anche se l'applicazione è a posto.

Nella prova di questo capitolo, `npm run check` è passato. I passi hanno risposto: `52 token validi`, `Componenti: tutte le variabili CSS usate sono token`, `Traduzioni: 60 chiavi, 3 lingue, nessun problema`, `Formati: nessun uso di Intl o di codici di lingua fuori dal modulo dei formati`, `Date: nessun uso diretto che sposta il giorno e nessuno scostamento scritto a mano`, `Utility: tutte le classi esistono, nessun valore arbitrario o scala numerica`. I test hanno dato 14 su 14 per i formati, 20 su 20 per le date e 25 su 25 per i fusi. Il catalogo è stato costruito senza errori.

La tabella dice quale controllo trova quale errore. Le ultime sei righe sono quelle che nessun comando di `check` copre.

| Errore | Controllo che lo trova | Capitolo |
|---|---|---|
| Un token con un valore non valido o un riferimento rotto | `check:tokens`, `validate.mjs` | 6 |
| `tokens.css` non aggiornato dopo una modifica a `tokens.json` | `check:tokens`, `build.mjs --check` | 6 |
| `var(--color-action-primay)`, un refuso che il browser ignora | `check:tokens`, `usage.mjs` | 6 |
| `bg-[#1f6f78]`, `p-4`, `max-w-md`, `dark:` | `lint:css`, `styles/lint.mjs` | 7 e 14 |
| `bg-blue-500`, una classe che Tailwind ignora in silenzio | `lint:css`, `styles/lint.mjs` | 7 |
| Una chiave tradotta mancante, o `{n}` in una lingua sola | `check:i18n` | 10 |
| `new Intl.NumberFormat('it-IT', …)` in una pagina | `check:formati` | 11 |
| `new Date('2026-03-29')`, `toISOString().slice(0, 10)`, `valueAsDate` | `check:date` | 12 |
| `getTimezoneOffset()`, `'+01:00'` scritto a mano, `86_400_000` | `check:date` | 13 |
| Un cambio d'ora gestito male in `fusi.ts` | `check:fusi`, i test | 13 |
| Una storia che passa una proprietà che il componente non accetta | `typecheck` e `build:storybook` | 8 e 9 |
| Un colore fisso nel CSS di un componente, come `#1f6f78` | nessuno | — |
| Un contrasto sotto 4,5 a 1 sul fondo scuro | nessuno: si calcola a mano | 14 |
| Una sequenza di tastiera che non funziona più | nessuno in `check`: la funzione `play` gira solo nel catalogo | 9 |
| Un pulsante spostato di due pixel | nessuno | — |
| Un testo italiano scritto dentro un componente | nessuno: `check:i18n` guarda solo i dizionari | 10 |
| `new Date(ordine.data)`, con una variabile | nessuno: `check:date` vede solo le date scritte tra virgolette; aiutano i tipi, perché un `DataIso` non è un `Date` | 12 |

### Fuori da `check`: i rimandi di `CLAUDE.md`

Il capitolo 16 ha aggiunto un controllo che non sta dentro `npm run check`: `node ai/controlla-regole.mjs`, da eseguire dalla radice del repository. Verifica che ogni percorso e ogni `npm run` citati in `CLAUDE.md` esistano. Non entra in `check` perché `CLAUDE.md` sta fuori dalla cartella della versione. Si esegue quando cambia `CLAUDE.md` o quando si sposta un file che il file cita: un file spostato non rompe la build, ma lascia una regola che rimanda al nulla.

## Che cosa manca

Quattro cose che un revisore umano controlla, e che il sistema non controlla:

- **I valori fissi nel CSS dei componenti.** Nessun comando segnala un colore o una dimensione scritti a mano dentro `components/*.css`. Il CSS attuale usa già `1px` e `2px` per bordi e contorni di focus: alcuni sono scelte legittime, altri no. Oggi l'unico modo per distinguerli è leggere.
- **Il contrasto.** Non c'è uno script. Il capitolo 14 mostra i rapporti del tema scuro, ma nessun controllo li ricalcola: se un token cambia, la tabella resta com'era.
- **I test di interazione in `check`.** Il file `ComboBox.stories.tsx` contiene tre storie con una funzione `play`. Il repository non ha un test runner: `check` non le esegue, e le scene girano solo quando qualcuno apre la storia nel catalogo.
- **I test visivi.** Non esistono. Il repository non ha un confronto di immagini, e nessun comando fotografa le storie.

## Valori fuori dai token

Il controllo che manca è semplice da descrivere: cercare nei file CSS dei componenti i colori (`#...`, `rgb(...)`) e le dimensioni fisse, e segnalare quelli che non passano per un token. Ma una regola così ha subito due problemi. Il primo: alcuni valori fissi sono voluti, come `width: 1px` nella casella di spunta che si nasconde per i lettori di schermo, e il controllo deve poterli dichiarare. Il secondo: la dichiarazione deve stare nel repository, altrimenti diventa un'altra scorciatoia.

Non lo abbiamo scritto. Lo scrivere è una scelta di progetto (quali eccezioni ammettere, dove si dichiarano), e il capitolo non la prende da solo.

## Il contrasto

Il contrasto del capitolo 2 è una proprietà di una coppia di colori, e il capitolo 14 l'ha verificato a mano per il tema scuro. Il controllo automatico dovrebbe fare tre cose: calcolare il rapporto per ogni coppia testo su superficie, bordo su superficie e focus; ripetere il calcolo per ogni tema e marchio; dichiarare i limiti noti invece di nasconderli. Il limite noto più importante è la forma dei pulsanti primario e di pericolo sul fondo scuro: sta vicina o sotto 3 a 1 e si regge sul testo. Il controllo deve scriverlo, non tacere.

Finché non esiste, la regola `Contrasto per tema` di `CLAUDE.md` resta una verifica a mano: il testo chiede 4,5 a 1 per il testo e 3 a 1 per bordi di campi e focus, e un ruolo che non passa si corregge nel tema.

## I test di interazione

Una funzione `play` è una sequenza di azioni, come un utente che apre la lista con la tastiera, seguita da controlli. Il capitolo 9 ha mostrato come si legge il pannello Interactions. Il passo successivo è eseguire tutte le funzioni `play` con un comando solo, in un browser di prova. Per farlo serve un runner, come l'addon per Vitest, che il repository oggi non ha.

Il capitolo 9 aveva lasciato aperto un problema: nella storia della combo box la digitazione simulata non arrivava a React, e la storia usava il setter nativo del campo come ripiego. Nella revisione del libro il problema non si è ripresentato, con le stesse versioni di Storybook e React, e le versioni 14 e 15 sono tornate a `userEvent.type`, senza dipendenze nuove. Resta il problema di fondo: la storia passa quando qualcuno la apre nel catalogo, e nessun comando la esegue da solo.

**Decisione richiesta:** aggiungere un runner per le funzioni `play` (per esempio l'addon per Vitest) è una dipendenza nuova. Il repository non la aggiunge senza una conferma esplicita.

## I test visivi

Un test visivo fotografa ogni storia e confronta la foto con quella della versione precedente. Se un pixel cambia, il test segnala la differenza. Protegge da modifiche involontarie di colore, spaziatura e font: esattamente il tipo di errore che un assistente AI può fare senza accorgersene.

Nel repository non c'è niente di tutto questo. Le scelte da fare, prima di scriverlo, sono:

- **L'ambiente fisso.** Sistema operativo, browser e font devono essere sempre gli stessi, o le differenze di pixel sono rumore. Il lavoro sul proprio computer non basta.
- **Quante combinazioni.** Il capitolo 14 conta otto combinazioni di tema, marchio e densità per ogni storia, e con le tre lingue diventano ventiquattro. Fotografarle tutte moltiplica le immagini. Conviene sceglierne poche e motivarle: chiaro e scuro, marchio predefinito e marchio 2, lingua italiana e tedesca per la lunghezza dei testi.
- **Approvare una differenza voluta.** Un cambiamento di colore intenzionale fa fallire il test. Serve un passo esplicito per accettare la nuova foto, e chi lo fa deve poter dire perché.
- **Costi e alternative.** Un servizio esterno ha un costo ricorrente e manda le immagini fuori dal repository. Uno strumento proprio ha un costo di manutenzione. Entrambe le strade aggiungono dipendenze.

**Decisione richiesta:** scegliere lo strumento per i test visivi. Finché non c'è, la sezione "Che cosa manca" resta vera.

## L'accessibilità

Il pannello Accessibility di Storybook usa axe, configurato in `.storybook/main.ts` con l'addon `@storybook/addon-a11y`. Il controllo gira su ogni storia aperta, e deve restare senza violazioni. Nessun comando lo esegue su tutte le storie insieme: `npm run check` costruisce il catalogo, ma non apre le pagine.

Axe vede le regole: un campo senza etichetta, un contrasto insufficiente sul testo, un'icona senza nome accessibile. Non vede il resto. Non sa se il testo di un pulsante è chiaro, se l'ordine con Tab ha senso, se l'annuncio per lo screen reader dice la cosa giusta. Per questo ci sono tre prove a mano, da fare su ogni schermata nuova:

- **Tastiera.** Usa solo Tab, Maiusc+Tab, Invio, Spazio e le frecce. Ogni elemento interattivo deve ricevere il focus, il focus deve essere visibile e l'ordine deve seguire la lettura.
- **Lettore di schermo.** Ascolta il nome di ogni pulsante e campo. Un pulsante con sola icona deve dire la sua azione.
- **Zoom al 200%.** Il contenuto non deve tagliarsi né sovrapporsi, e le azioni devono restare raggiungibili.

## La checklist di rilettura

Nessuno strumento controlla alcune cose: testi chiari, ordine del focus, scelta del componente giusto. Per queste serve una persona, con una lista davanti. La checklist è divisa in due parti, per componente e per schermata. La seconda riprende i modelli di `design-system/capitolo-15/docs/schermate-enterprise.md`.

**Per un componente**

- [ ] Ogni colore, spaziatura e font è una variabile semantica (`var(--color-...)`, `var(--space-...)`), non un valore fisso.
- [ ] Il componente è quello del sistema: i pulsanti sono `button` con una variante, i campi sono `Input`, le selezioni sono `ComboBox` o `Checkbox`.
- [ ] Il focus è visibile da tastiera, e non è stato rimosso.
- [ ] Ogni pulsante con sola icona ha `aria-label`, tradotto come il testo.
- [ ] Ogni variante e ogni stato hanno una storia.
- [ ] Il testo nuovo sta in una chiave di `messaggi.ts`, in tre lingue.
- [ ] Nel tema scuro i ruoli cambiati passano il contrasto dichiarato nel capitolo 14.
- [ ] Il pannello Accessibility non segnala violazioni.
- [ ] `npm run check` è passato, e l'esito è stato riportato.

**Per una schermata**

- [ ] La schermata gestisce caricamento, vuoto ed errore, oppure dichiara quali non gestisce e perché.
- [ ] Usa solo componenti di `src/`: se manca un componente (paginazione, segnaposto di caricamento, messaggio di notifica), è stato segnalato e non creato.
- [ ] Un solo pulsante primario, quando possibile.
- [ ] L'ordine di Tab segue la lettura, e le azioni di gruppo sono raggiungibili da tastiera.
- [ ] Le date e i numeri sono nel formato dell'utente (`useFormati()`, componente `Data`), e le date salvate sono in ISO, con il tipo dichiarato (`DataIso`, `IstanteIso`, `DataOraLocale`).
- [ ] Un'ora di un altro luogo mostra il nome del fuso; un'ora nel fuso dell'utente lo dichiara nell'etichetta.
- [ ] Un lettore di schermo annuncia il risultato di un'azione che cambia la lista.

### Rileggere il lavoro dell'assistente

Non serve rileggere tutto con la stessa attenzione. Comincia da dove l'assistente sbaglia più spesso, nell'ordine:

1. **Le classi e i valori.** Cerca `#`, `rgb(`, `px` e `rem` nei file scritti. Un valore fisso in un componente è l'errore più comune, e oggi nessun controllo lo trova.
2. **I testi.** Cerca stringhe italiane dentro `.tsx` fuori da `messaggi.ts`. Il controllo `check:i18n` non le vede.
3. **Il componente.** Un `div` con `onClick` al posto di un `button` passa i tipi, la build e lo stile: si riconosce solo leggendo.
4. **Le storie.** Una variante nuova senza storia non è finita, e il controllo non lo dice.

### Una seconda lettura affidata a un altro assistente

Una seconda lettura può farla un altro assistente, con la checklist come istruzione. Il prompt di `ai/prompt-di-esempio.md` chiede di rispondere voce per voce con sì, no o non verificabile, con la riga di codice. Un assistente che legge non corregge: l'elenco va poi letto da una persona. Il prompt non ha accesso al tuo browser, quindi le voci sulla tastiera restano non verificabili finché qualcuno non le prova.

## Quando si eseguono i controlli

I controlli si eseguono in tre momenti, e ognuno ha un compito diverso.

- **Mentre si lavora.** I controlli veloci (`check:tokens`, `check:i18n`, `check:formati`, `check:date`, `check:fusi`, `lint:css`) danno un errore in pochi secondi. Servono per non accumulare errori.
- **Prima del commit.** `npm run check` completo, compresa la build del catalogo. Un errore in una storia blocca il controllo, quindi conviene trovarlo qui.
- **Nella pipeline.** Il repository non ha una pipeline di integrazione continua. L'appendice B descrive il file di configurazione, ma non è in questa versione. Senza pipeline, il controllo dipende da chi committa.

I controlli lenti, come la build del catalogo, devono restare in `check` anche se rallentano: se li si toglie per velocità, il primo a saltarli è chi ha fretta, cioè chi ha più bisogno di loro.

**L'assistente esegue i controlli da solo, prima di dire che ha finito.** Riporta l'esito, anche se è verde. Questa è la regola da aggiungere a `CLAUDE.md`, ed è nella sezione "Regole per l'AI" più sotto.

## Quando un controllo fallisce

Un messaggio di errore dice quattro cose: il file, la riga, il valore trovato e il valore atteso. Leggile tutte prima di toccare qualcosa.

Il controllo che fallisce quasi sempre ha ragione. La correzione va nella fonte, mai nel file generato:

- `tokens.css` non corrisponde a `tokens.json`: non si modifica `tokens.css`. Si esegue `npm run build:tokens` dopo aver corretto il JSON, e poi `npm run check`.
- `lint:css` segnala `Manca dist/app.css`: si esegue `npm run build:css`, perché il controllo legge il CSS compilato.
- Una classe di Tailwind non esiste: si cerca il nome giusto nel tema, o si segnala che il tema non lo ha.
- `check:formati` segnala `Intl` in una pagina: non si aggiunge la pagina ai file ammessi. Si usa `useFormati()`, e se la funzione che serve non c'è si segnala.

Ci sono casi in cui il controllo è sbagliato: una regola che segnala un caso legittimo, o un file che non dovrebbe essere letto. In quel caso la modifica tocca il controllo, e chi la decide è una persona, non l'assistente. `CLAUDE.md` lo dice: un controllo non si modifica senza chiedere. Non si spegne un controllo per far passare una modifica, nemmeno per una volta.

## Misurare

Quanti errori trova ogni controllo, nel tempo? Oggi il repository non lo registra: il comando scrive l'esito a schermo e basta. Per misurarlo serve un posto dove annotare gli esiti, per esempio un file di registro aggiornato a ogni capitolo.

Utile da misurare sono due cose. La prima: quali errori arrivano fino alla rilettura. Un errore che sfugge a `check` e che una persona trova è la prova che manca una regola o un controllo. La seconda: quali controlli non scattano mai. Un controllo che non trova nulla per mesi può essere ben fatto, o può non guardare il posto giusto.

## Regole per l'AI

Due modifiche ai file per l'assistente.

**In `CLAUDE.md`**, nella sezione "Come lavorare", si aggiunge una voce: prima di chiudere un lavoro che tocca codice, eseguire `npm run check` dalla cartella `design-system/capitolo-15/`, riportare l'esito anche se è verde, correggere la fonte se un controllo fallisce, e non modificare uno script di controllo o una sua soglia senza chiedere.

**In `ai/prompt-di-esempio.md`** c'è già un prompt per verificare una schermata esistente. Il prompt di questo capitolo riprende la checklist e chiede un elenco senza modifiche, con una riga per voce.

## Il repository dopo questo capitolo

Il repository non cambia il codice della versione attiva. Cambiano i due file di istruzioni: `CLAUDE.md` riceve la voce sull'esecuzione di `check`, e `ai/prompt-di-esempio.md` riceve il prompt di rilettura. `design-system/README.md` spiega che il capitolo non ha una cartella propria. Tutti i controlli elencati, compresi quelli dei capitoli 11–13, sono in `design-system/capitolo-15/`; il controllo dei rimandi è in `ai/`.

## Prova

Dalla cartella `design-system/capitolo-15/`, esegui `npm run check`. L'esito atteso è questo:

- `tokens.json`: `52 token validi`, con i file generati aggiornati;
- `Traduzioni: 60 chiavi, 3 lingue, nessun problema`;
- `Formati: nessun uso di Intl o di codici di lingua fuori dal modulo dei formati`, e i test dei formati con `fail 0`;
- `Date: nessun uso diretto che sposta il giorno e nessuno scostamento scritto a mano`, e i test delle date e dei fusi con `fail 0`;
- `Utility: tutte le classi esistono, nessun valore arbitrario o scala numerica`;
- `tsc` senza messaggi;
- la build dell'applicazione e del catalogo terminano con `completed successfully`.

Poi prova a rompere un controllo, per vedere che scatta. Cambia `bg-action-primary` in `bg-blue-500` in un componente, esegui `npm run lint:css`, e aspetta un errore. Riporta la classe com'era.

Infine, dalla radice del repository, esegui `node ai/controlla-regole.mjs`: deve dire che tutti i rimandi di `CLAUDE.md` esistono.

## Errori tipici

- **Il controllo dei token fallisce dopo una modifica a `tokens.json`.** Il file generato è vecchio. Esegui `npm run build:tokens`, poi `npm run check`.
- **`lint:css` non trova le classi appena aggiunte.** Il controllo legge `dist/app.css`. Esegui `npm run build:css` o il comando completo.
- **Il catalogo non si costruisce, ma l'applicazione sì.** Una storia passa una proprietà che il componente non accetta. Correggi la storia, non il componente.
- **Un test di interazione segna FAIL solo nel catalogo.** La funzione `play` non gira in `check`. Il problema è nella storia o nel componente, non nel comando.
- **Il controllo dice che tutto va bene, ma un pulsante è sbagliato.** Il controllo non vede l'aspetto. Serve la checklist.

## Domande frequenti

**Se `check` passa, il lavoro è finito?**
No. `check` non vede i valori fissi nel CSS, il contrasto, l'accessibilità a runtime, l'aspetto e i testi scritti dentro i componenti. Passa, e la checklist resta necessaria.

**Perché non si aggiunge subito il test visivo?**
Perché richiede una dipendenza nuova, e nel repository non se ne aggiungono senza conferma. Richiede anche un ambiente fisso e una decisione su quante combinazioni fotografare.

**Perché un controllo fallisce se il codice sembra giusto?**
Perché il controllo guarda la forma, non l'intenzione. `dark:bg-surface-subtle` sembra corretto, ma la regola lo rifiuta perché il tema cambia già i ruoli.

**Chi decide quando cambiare un controllo?**
Una persona. Il controllo è una regola del progetto, e cambiarla cambia la qualità di tutto ciò che viene dopo.

## Verifica

- [ ] `npm run check` termina senza errori dalla cartella `design-system/capitolo-15/`.
- [ ] Ogni controllo elencato nella tabella è stato eseguito, o la riga dice che non c'è.
- [ ] `check:formati`, `check:date` e `check:fusi` sono passati, con i test a `fail 0`.
- [ ] `node ai/controlla-regole.mjs` passa dalla radice del repository.
- [ ] La checklist è stata applicata a una schermata, e ogni voce ha un sì, un no o un non verificabile.

## Esercizio

Scegli una schermata della versione attiva, per esempio la schermata di elenco di `example-app/enterprise.tsx`. Applica la checklist di rilettura voce per voce. Per ogni voce "no", scrivi la riga di codice e il controllo che avrebbe dovuto trovarla. Se nessun controllo la trova, hai trovato una lacuna: annotala, senza correggere il controllo.

## Riepilogo

La verifica ha tre livelli. Il primo sono i controlli automatici di `npm run check`: token, traduzioni, formati, date, fusi, classi, tipi e build. Il secondo sono gli strumenti che esistono ma non entrano in `check`, come il pannello di accessibilità, le funzioni `play` e il controllo dei rimandi di `CLAUDE.md`. Il terzo è la persona che legge con la checklist. Quello che manca, cioè il contrasto automatico, i test visivi e il controllo dei valori fissi, è dichiarato qui come lavoro aperto, e nessuna delle tre voci è descritta come già fatta.
