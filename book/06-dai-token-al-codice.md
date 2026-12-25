<!--
Livello: intermedio
Dipendenze: capitoli 2 e 5
Stato: bozza del 24/12/2026 alle ore 19:50, da rivedere
-->
# Capitolo 6: dai token al codice

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai generare `tokens.css` e `tokens.ts` da `tokens.json` con uno script di build, e controllare che restino allineati.

Fino a qui il design system è fatto di file HTML, CSS e un `tokens.json`. Vanno bene per imparare, ma in un'azienda non bastano. Ci sono più team, più applicazioni, più persone che toccano gli stessi token, e nessuno vuole copiare a mano un colore da un file all'altro.

Questo capitolo apre la seconda parte del libro. Il design system esce dai file scritti a mano e diventa un pacchetto di codice. Il primo passo riguarda i token: `tokens.json` resta la fonte di verità, e tutto il resto viene generato da lui.

Il codice è in `design-system/capitolo-06/`. Rispetto al capitolo 5 non cambiano i componenti né i valori dei token: cambia come i valori arrivano al CSS e al codice.

## Il limite della copia a mano

![Prima e dopo: tokens.json e tokens.css copiati a mano, con ogni modifica da fare due volte; dopo, tokens.json come unica fonte e i due file generati con npm run build:tokens](images/06-01-copia-a-mano-contro-generata.svg)

*Figura 6.1: prima, due file allineati a mano; dopo, una sola fonte scritta a mano e i file generati da `npm run build:tokens`.*

Nei capitoli 2 e 5 abbiamo tenuto allineati due file: `tokens.json` e `tokens.css`. Ogni modifica andava fatta in entrambi, e la disciplina era l'unico controllo. Il capitolo 5 ne è un esempio: abbiamo cambiato quattro valori di font, aggiunto tre soglie e un token di altezza, e ogni cambiamento era un'altra occasione per sbagliare.

Quando i team sono più di uno, la disciplina non basta. Una persona aggiorna il colore nel JSON e dimentica il CSS. Un'altra copia il CSS in un progetto che non lo ha mai ricevuto. Dopo sei mesi nessuno sa quale dei due file è quello giusto.

La soluzione non è stare più attenti. È togliere la copia: un solo file scritto a mano, e tutti gli altri generati da lui.

Cosa resta valido della prima parte: i token, la loro struttura in primitivi e ruoli, i componenti e le regole d'uso. Cambia soltanto il modo in cui i valori arrivano al codice.

## TypeScript

Il codice che usa i token da JavaScript è scritto in TypeScript. La scelta ha una ragione precisa: un tipo è una regola che il compilatore controlla. Se il token `semantic.color.action.primary` viene scritto `semantic.color.action.primay`, il compilatore segnala l'errore prima che la pagina sia pronta, non quando un utente vede il pulsante senza colore.

Il compilatore, però, va eseguito. Node.js sa eseguire un file `.ts`, ma lo fa togliendo i tipi senza controllarli: il file con il refuso gira tranquillo e stampa il valore. Il controllo lo fa solo `tsc`, il compilatore di TypeScript.

Per seguire il libro non serve diventare esperti di TypeScript. Bastano tre cose:

- un tipo si scrive dopo i due punti, come in `name: string`;
- un oggetto `as const` dice che i suoi valori non cambiano;
- un tipo può essere costruito dai valori di un oggetto, come in `keyof typeof tokens`.

Il progetto richiede Node.js in versione LTS, dalla 22.18 in poi. Gli script che leggono e generano i token sono file `.mjs`, JavaScript senza librerie: funzionano appena clonato il repository, senza installare nulla. L'unica dipendenza è di sviluppo, `typescript`, e serve a un solo comando, `npm run typecheck`. Si installa una volta con `npm install`. Il `tsconfig.json` attiva i controlli più severi.

### Il repository di questo capitolo

```text
design-system/capitolo-06/
├── package.json       # script: validate:tokens, build:tokens, check:tokens, typecheck, check
├── tsconfig.json      # controlli TypeScript
├── .gitattributes     # fine riga dei file generati
└── tokens/
    ├── tokens.json    # fonte di verità, scritta a mano
    ├── lib.mjs        # lettura e risoluzione dei token
    ├── validate.mjs   # controlli su tokens.json
    ├── build.mjs      # genera tokens.css e tokens.ts
    ├── usage.mjs      # controlla le variabili CSS usate dai componenti
    ├── esempio.ts     # esempio d'uso di tokens.ts, scritto a mano
    ├── tokens.css     # generato
    └── tokens.ts      # generato
```

## Generare invece di copiare

![Catena di generazione: tokens.json passa per validate e build; build scrive tokens.css e tokens.ts; usage controlla i componenti, typecheck controlla i tipi](images/06-02-pipeline-generazione-token.svg)

*Figura 6.2: la catena di generazione, da `tokens.json` ai file generati e ai controlli.*

La catena è semplice. Il file `tokens.json` in formato DTCG, lo standard visto nell'Appendice A, passa per uno script di build. Lo script produce i file che il codice usa.

### La catena in breve

```text
tokens.json (DTCG)  →  validate  →  build  →  tokens.css  →  usage (componenti)
                                          →  tokens.ts   →  typecheck
```

Per questa costruzione esistono strumenti già pronti. **Style Dictionary** è il più diffuso: legge i token DTCG, li trasforma con regole configurabili e produce CSS, JavaScript, TypeScript e altro. **Terrazzo** è più recente e segue lo stesso schema. Uno script proprio, come quello di questo capitolo, ha un costo diverso: dipendenze zero e un comportamento che si legge in un'ora, ma va mantenuto.

Questo libro usa uno script proprio, per due ragioni. La prima: si vede ogni passaggio, ed è più facile capire che cosa succede con un riferimento. La seconda: la versione 2025.10 dello standard, quella dell'Appendice A, è stabile, ma gli strumenti la stanno ancora raggiungendo. I colori scritti come oggetti con `components` e le dimensioni con `value` e `unit` sono le novità che uno strumento potrebbe non leggere ancora. Se il progetto cresce, Style Dictionary è la scelta naturale: prima di adottarlo, o di adottare qualunque strumento, verifica che supporti la 2025.10.

### Il primo output: tokens.css

Lo script legge tutti i token e li scrive come variabili CSS. Il nome della variabile si ottiene dal percorso DTCG con due regole:

- si eliminano i gruppi `semantic.` e `typography.`, che nel JSON servono a organizzare ma nel CSS sarebbero rumore;
- i punti diventano trattini, e il camelCase diventa trattini: `primaryHover` diventa `primary-hover`.

Così `semantic.color.action.primaryHover` diventa `--color-action-primary-hover`. È la regola del capitolo 2, che fino a qui era solo scritta: ora è nel codice.

Un colore si scrive come esadecimale, calcolato da `components`. Nello standard il valore vero di un colore sono le sue componenti; `hex` è facoltativo, una comodità per chi legge. Se c'è, il validatore controlla che dica lo stesso colore.

Un riferimento come `{color.brand.700}` diventa `var(--color-brand-700)`. Il CSS resta leggibile: chi guarda la variabile vede che è un ruolo che punta a un primitivo, e cambiare il primitivo cambia tutti i ruoli che lo usano.

Il file generato ha gli stessi nomi e gli stessi valori del `tokens.css` scritto a mano nel capitolo 5: 48 variabili in tutto, nessuna mancante, nessuna diversa. Cambia solo l'ordine delle righe, perché la versione generata segue l'ordine di `tokens.json` e non quello con cui la scrivevamo a mano. Puoi controllarlo tu: ordina le righe dei due file e confrontale (è uno dei passi della prova).

Tra le 48 ci sono le tre soglie del capitolo 5, `--layout-breakpoint-sm`, `-md` e `-lg`. Come variabili CSS restano inutilizzabili dentro `@media`, per il limite del linguaggio visto nel capitolo 5: il file `docs/breakpoint.md` resta il riferimento per le media query. Nel `tokens.ts`, invece, le soglie diventano utili: il codice JavaScript le può passare a `matchMedia`.

### Il secondo output: tokens.ts

Il secondo file è `tokens.ts`. Ha tre cose:

- `tokens`: un oggetto piatto, con il percorso completo del token come chiave e il valore già risolto, come stringa pronta per il CSS. Un riferimento è sostituito con il valore finale: `semantic.color.action.primary` vale `"#1f6f78"`, non un rimando. Le dimensioni valgono `"16px"` o `"1rem"`, la famiglia di font è la stessa lista del CSS, il peso è `"400"`.
- `TokenName`: il tipo unione di tutti i nomi. Un nome che non esiste non compila.
- `cssVar`: il nome della variabile CSS di ogni token, senza `var()`: `cssVar['semantic.color.action.primary']` vale `"--color-action-primary"`.

```ts
import { tokens, type TokenName } from './tokens.ts';

const nome: TokenName = 'semantic.color.action.primary'; // compila
const errore: TokenName = 'semantic.color.action.primay'; // errore con npm run typecheck
```

L'import ha l'estensione `.ts`. Node la richiede, e il `tsconfig.json` la permette con l'opzione `allowImportingTsExtensions`.

In questo capitolo nessuna pagina importa `tokens.ts`: il browser non legge TypeScript. Lo useranno l'applicazione di esempio e i componenti React, dal capitolo 8, attraverso il loro strumento di build. Intanto il file `tokens/esempio.ts` mostra come si usa, e fa da prova per il compilatore: contiene proprio la riga con il refuso, marcata con `// @ts-expect-error`. Se il compilatore smettesse di vedere l'errore, `npm run typecheck` fallirebbe.

### Come si risolvono i riferimenti

![Lo stesso token in due output: tokens.css conserva il riferimento var(--color-brand-600), tokens.ts contiene il valore esadecimale già risolto](images/06-03-riferimenti-css-contro-ts.svg)

*Figura 6.3: lo stesso token in `tokens.css`, dove il riferimento resta, e in `tokens.ts`, dove è già risolto.*

Un riferimento può puntare a un token che a sua volta punta a un altro. Lo script segue la catena fino al valore finale, e si ferma con un errore in due casi: il riferimento non esiste, oppure la catena torna su sé stessa.

Per `tokens.css` la catena non si risolve: il riferimento resta `var(...)`, e lo fa il browser. Per `tokens.ts` si risolve, perché il codice deve avere un valore, non un rimando. Le due versioni sono coerenti perché vengono dalla stessa funzione di lettura.

## I file generati

I file `tokens.css` e `tokens.ts` non si modificano a mano. Ognuno comincia con un'intestazione che lo dice:

```css
/*
 * Generato da tokens/build.mjs a partire da tokens.json. Non modificare a mano.
 */
```

La regola vale anche per l'assistente AI, e va scritta in `CLAUDE.md`: per cambiare un valore si modifica `tokens.json`, poi si rigenera. Un assistente che legge `tokens.css` e lo corregge a mano crea la divergenza che il capitolo vuole eliminare.

Resta una domanda pratica: i file generati si salvano nel repository oppure no?

- **Salvarli**: il codice si può importare senza eseguire la build, e in una revisione si vede subito come è cambiato un valore. Il costo è che il repository contiene file che si possono rigenerare, e un cambiamento a `tokens.json` produce un diff anche nei file generati.
- **Non salvarli**: il repository è più pulito, ma chi clona il progetto deve eseguire la build prima di usarlo, e chi non la esegue vede errori strani.

Questo libro li salva. Il diff di una modifica al colore mostra il valore vecchio e quello nuovo, in `tokens.json` e nei file generati: è più facile da rivedere. Il controllo che i file siano aggiornati sta nello script stesso, come si vede più avanti.

### Con più persone sullo stesso file

Quando due persone cambiano token in rami diversi, il conflitto compare anche nei file generati, che nessuno ha scritto a mano. Non si risolve lì: si risolve in `tokens.json`, poi si rigenera, e i file generati tornano coerenti da soli. Se qualcuno dimentica di rigenerare, `npm run check:tokens` fallisce, e nella pipeline del capitolo 17 blocca la modifica prima che entri nel ramo principale. Con molte squadre sullo stesso sistema l'alternativa è non salvare i file generati e crearli nella pipeline o al momento della pubblicazione. Chi decide quale strada prendere, e chi approva un cambio ai token, lo spiega il capitolo 18.

Il comando di build è:

```bash
npm run build:tokens
```

Va lanciato dopo ogni modifica a `tokens.json`, prima del commit. Esegue prima la validazione: se `tokens.json` ha un errore, non genera nulla. Lo script `check:tokens` fa lo stesso lavoro senza scrivere: esce con errore se i file generati non corrispondono a `tokens.json`.

Su Windows c'è un dettaglio. Git può riscrivere i file con le fini riga di Windows, e un confronto byte per byte direbbe che i file generati non sono aggiornati anche quando lo sono. Il controllo ignora le fini riga, e il file `.gitattributes` della cartella chiede a Git di tenerle in formato Unix per i file generati. Lo stesso file li marca come `linguist-generated`: GitHub ne comprime il diff nelle revisioni, così chi rivede una modifica guarda prima `tokens.json`.

## Controlli

La copia a mano dei capitoli 2 e 5 scompare. Non scompare il bisogno di controllare, che si sposta su `tokens.json` e sulla build.

![I quattro controlli di npm run check: validate su tokens.json, check:tokens sui file generati, usage sui componenti, typecheck sui tipi](images/06-04-quattro-controlli.svg)

*Figura 6.4: i quattro controlli che `npm run check` esegue, in locale e nella pipeline.*

Prima di generare i file, `validate.mjs` legge `tokens.json` e controlla:

- ogni token ha un tipo, scritto sul token o sul gruppo che lo contiene, come prevede lo standard, e il tipo è tra quelli che il sistema usa (`color`, `dimension`, `fontFamily`, `fontWeight`, `number`). Lo standard ne ha altri, come `duration` o `shadow`: si aggiungono al validatore quando servono;
- ogni riferimento esiste, ha lo stesso tipo del token che lo usa, e non fa cicli;
- ogni colore ha `colorSpace: "srgb"` e tre `components` tra 0 e 1; se ha anche un `hex`, deve corrispondere ai `components`, con la tolleranza dell'arrotondamento (ogni componente per 255, a meno di mezzo punto dal byte);
- ogni dimensione ha un valore numerico e un'unità `px` o `rem`;
- ogni ruolo semantico ha una `$description`;
- due token diversi non producono lo stesso nome CSS.

Dal capitolo 15 il validatore controlla anche la forma del file (in questo capitolo non lo fa ancora): un nome con `.`, `{` o `}` è un errore, perché romperebbe i riferimenti; una chiave con `$` che lo standard non prevede è una "proprietà sconosciuta"; un token che ha anche dei figli è un errore. L'Appendice A dice quali chiavi dello standard il repository rifiuta perché la build non le supporta.

Lo script elenca tutti i problemi, con il percorso di ciascun token. Il messaggio è quello che serve per correggere: `color.brand.600: hex #1f6f79 non corrisponde a components`.

Il controllo sul colore è il più utile. Un `hex` scritto a mano può non corrispondere alle componenti: chi legge il file vede un colore, mentre il CSS, calcolato dalle componenti, ne usa un altro. E un altro strumento, per esempio un plugin di Figma che legge `tokens.json`, potrebbe usare l'uno o l'altro. Il validatore trova la differenza in una riga.

### I componenti usano token che esistono?

Il refuso più frequente non sta in `tokens.json` né nel TypeScript. Sta nel CSS dei componenti, ed è quello che l'assistente AI fa più spesso: `var(--color-action-primay)`. Il browser non dà errori: ignora la regola, e il pulsante resta senza colore.

Lo script `usage.mjs` legge i file CSS, HTML e JavaScript sotto `components/` e controlla che ogni `var(--…)` sia un token. Una variabile dichiarata nel componente stesso è ammessa. Il messaggio dice file e riga:

```text
components/button/button.css:28: --color-action-primay non è un token
```

`check:tokens` lo esegue dopo il controllo dei file generati.

### La build nella pipeline

In un'azienda la build non si lancia a mano. Lo stesso comando gira in ogni integrazione continua, a ogni modifica:

```bash
npm ci
npm run check
```

`npm run check` esegue `check:tokens` (validazione, file generati aggiornati, variabili usate dai componenti) e poi `typecheck`.

Se fallisce, la modifica non si unisce. Il controllo è lo stesso che fa lo sviluppatore in locale, quindi non c'è differenza tra il suo computer e il server. Il libro non aggiunge un file di pipeline, perché dipende dallo strumento che ogni azienda usa. Il comando, però, è quello.

## Regole per l'AI

Le regole di questo capitolo entrano in `CLAUDE.md`, perché l'assistente le deve seguire ogni volta:

- modifica solo `tokens/tokens.json`;
- dopo la modifica esegui `npm run build:tokens`, e poi `npm run check`;
- non modificare mai `tokens.css` né `tokens.ts`: sono generati. Se un controllo fallisce, la correzione va in `tokens.json` o nel componente;
- se un token nuovo serve a un componente, prima proponilo; dopo la conferma aggiungilo a `tokens.json` con la `$description`, e rigenera.

Una regola di `CLAUDE.md` va cambiata, non solo aggiunta. Fino al capitolo 5 diceva di proporre un token nuovo "in `tokens.json` e `tokens.css` insieme". Se resta, l'assistente ha due istruzioni che si contraddicono, e prima o poi segue quella sbagliata. Quando un'istruzione diventa falsa, va tolta.

Il prompt di esempio del libro cambia di conseguenza. Invece di "cambia il colore del pulsante nel CSS", diventa:

> Il pulsante primario deve essere più scuro. Cambia il riferimento di `semantic.color.action.primary` in `tokens/tokens.json`, senza toccare i primitivi, poi rigenera con `npm run build:tokens` e verifica con `npm run check`. Non toccare i file generati.

Il prompt dice di cambiare il riferimento, non il primitivo: `color.brand.600` è usato anche da altri ruoli, e cambiarlo li sposterebbe tutti. È la distinzione del capitolo 2, e conviene scriverla nel prompt.

## Il repository dopo questo capitolo

```text
design-system/capitolo-06/
├── package.json       # nuovo, con typescript come unica dipendenza di sviluppo
├── tsconfig.json      # nuovo
├── .gitattributes     # nuovo
├── .gitignore         # nuovo: esclude node_modules/
├── tokens/
│   ├── tokens.json    # invariato nei valori rispetto al capitolo 5
│   ├── lib.mjs        # nuovo
│   ├── validate.mjs   # nuovo
│   ├── build.mjs      # nuovo
│   ├── usage.mjs      # nuovo
│   ├── esempio.ts     # nuovo
│   ├── tokens.css     # generato, stesse 48 variabili del capitolo 5
│   └── tokens.ts      # generato, nuovo
├── components/        # invariati rispetto al capitolo 5
└── docs/              # breakpoint.md: il passo per cambiare una soglia ora rigenera i file
```

I componenti non cambiano: continuano a usare le variabili CSS, che hanno gli stessi nomi di prima. Un componente scritto nel capitolo 3 funziona identico senza modifiche.

## Prova: dal JSON al CSS

Apri un terminale nella cartella `design-system/capitolo-06/`.

1. Esegui `npm install`, una volta sola: installa il compilatore TypeScript.
2. Esegui `npm run check`. Deve dire che i 48 token sono validi, che i file generati sono aggiornati e che i componenti usano solo token, e il controllo dei tipi non deve stampare errori.
3. Apri `tokens/tokens.json` e cerca `semantic.color.action.primary`. Cambia il riferimento in `{color.brand.700}`.
4. Esegui di nuovo `npm run check:tokens`. Deve fallire e dire che `tokens.css` e `tokens.ts` non sono aggiornati.
5. Esegui `npm run build:tokens`. I file generati cambiano.
6. Apri `tokens/tokens.css` e cerca `--color-action-primary`. Ora vale `var(--color-brand-700)`. Nota una cosa che nessuno script segnala: ora `primary` e `primaryHover` hanno lo stesso colore, e il pulsante non cambia più al passaggio del mouse.
7. Riporta il riferimento a `{color.brand.600}` e rigenera.

Ora prova tre errori, uno alla volta, rimettendo a posto ogni volta:

- In `tokens.json` cambia `hex` di `color.brand.600` in `#1f6f79` lasciando invariati i `components`, poi esegui `npm run build:tokens`. Deve segnalare `color.brand.600: hex #1f6f79 non corrisponde a components`, senza generare nulla.
- In `components/button/button.css` scrivi `--color-action-primay` al posto di `--color-action-primary`, poi esegui `npm run check:tokens`. Deve indicare file e riga del refuso.
- In `tokens/esempio.ts` cancella la riga `// @ts-expect-error`, poi esegui `npm run typecheck`. Il compilatore segnala il refuso, e propone il nome giusto.

Infine, se hai ancora la cartella del capitolo 5, confronta le variabili: ordinate, devono essere identiche. Su Linux o macOS, e su Windows in Git Bash, che si installa con Git: `diff <(grep -o -- '--[a-z0-9-]*:.*' ../capitolo-05/tokens/tokens.css | sort) <(grep -o -- '--[a-z0-9-]*:.*' tokens/tokens.css | sort)` non stampa nulla.

## Domande frequenti

**Perché non usare solo Style Dictionary?** Può farlo, e per un progetto grande è una buona scelta. In questo libro lo script proprio mostra ogni passaggio, dalla lettura dei riferimenti alla scrittura del CSS. Quando il progetto cresce, la transizione è semplice: le regole di nomi restano le stesse.

**Il `tokens.ts` serve se uso solo CSS?** Serve quando il codice JavaScript o TypeScript deve leggere un valore, per esempio per un grafico che usa il colore di marca, o una soglia da passare a `matchMedia`. Senza, il file può restare: costa poco e il tipo `TokenName` impedisce gli errori di battitura. Per il CSS il controllo equivalente è `usage.mjs`.

**Perché una dipendenza, se gli script non ne hanno?** Perché il controllo dei tipi lo fa solo il compilatore, e scriverne uno non ha senso. La dipendenza è di sviluppo: non finisce nel codice che arriva al browser, e serve solo a `npm run typecheck`. Tutto il resto funziona anche senza `npm install`.

**Posso cambiare i nomi delle variabili?** Sì, ma è una modifica che rompe tutti i componenti che le usano. Il nome viene dal percorso DTCG: se cambi il percorso, cambi la variabile. Per questo il capitolo 2 diceva di scegliere bene i nomi prima di costruire sopra di loro.

**Il tipo `TokenName` cambia se aggiungo un token?** Sì, ed è il comportamento voluto: il codice che usa il nuovo nome compila, quello che usa un nome vecchio eliminato no.

## Riepilogo

- `tokens.json` è la fonte di verità: `tokens.css` e `tokens.ts` si generano da lui, e non si modificano a mano.
- Lo script di build non ha dipendenze: legge il DTCG, risolve i riferimenti e scrive il CSS e il TypeScript. L'unica dipendenza, di sviluppo, è il compilatore TypeScript.
- Il validatore controlla il JSON prima della build, e `check:tokens` fallisce se i file generati non sono aggiornati o se un componente usa una variabile che non esiste.
- Il `tokens.css` generato ha le stesse 48 variabili del capitolo 5, con gli stessi valori.
- Con `npm run typecheck`, il TypeScript rende impossibile usare un nome di token che non esiste. Node da solo esegue il file togliendo i tipi, senza controllarli.
- Le regole per l'AI entrano in `CLAUDE.md`: modificare `tokens.json`, rigenerare, non toccare i file generati.

Nel prossimo capitolo i token diventano il tema di Tailwind, generato dallo stesso `tokens.json`. I componenti tipizzati arrivano nel capitolo 8, con React.

## Errori comuni

**Modificare il CSS generato.** Sembra più veloce, ma la prossima build cancella la modifica, e nessuno se ne accorge finché il valore non torna quello vecchio. Modifica sempre `tokens.json`.

**Un `hex` che non corrisponde alle componenti.** Il CSS si genera dalle componenti, chi legge il file guarda il `hex`. Se non coincidono, due parti del sistema dicono cose diverse. Il validatore lo segnala.

**Un refuso in una variabile CSS.** `var(--color-action-primay)` non dà errori nel browser: la regola sparisce in silenzio. `check:tokens` lo trova nei componenti; nelle pagine scritte fuori da `components/`, il controllo va esteso anche a loro.

**Un riferimento che punta al token sbagliato.** `{color.brand.700}` al posto di `{color.brand.600}` passa la validazione, perché il riferimento esiste. Per questo il controllo visivo resta necessario, anche con tutti gli script verdi.

**Dimenticare la build prima del commit.** Il `check` nella pipeline lo segnala, ma è meglio accorgersene prima: esegui `npm run build:tokens` in locale.

**Aggiungere un ruolo semantico senza `$description`.** Il validatore lo rifiuta. Non è un capriccio: senza descrizione il token non dice dove si usa, e l'assistente AI lo userà dove capita.

## Verifica

- [ ] `tokens.json` è l'unico file scritto a mano tra quelli dei token.
- [ ] `npm run check` passa: token validi, file generati aggiornati, componenti che usano solo token, tipi corretti.
- [ ] Nessun `hex` contraddice le sue `components`.
- [ ] Ogni ruolo semantico ha una `$description`.
- [ ] `CLAUDE.md` dice di non modificare `tokens.css` e `tokens.ts`, e non contiene più la regola di aggiornare `tokens.css` a mano.
- [ ] I file generati hanno fine riga Unix (`.gitattributes`).
- [ ] I componenti usano ancora le stesse variabili CSS del capitolo 5.

## Esercizio

Il pulsante `button--danger` usa per il testo `text.onAction`, cioè il bianco. Oggi va bene, ma nel capitolo 14, con il tema scuro, il testo sul rosso e quello sul verde petrolio potrebbero dover essere diversi. Prepara il ruolo: aggiungi un token `semantic.color.text.onDanger` che usa `{color.white}`, con una `$description` che dice dove si usa e perché non coincide con `onAction`. Poi:

1. esegui `npm run build:tokens`, e controlla che `tokens.css` contenga `--color-text-on-danger`;
2. prova a scrivere un token che punta a `{color.brand.999}`, e controlla che il validatore lo segnali;
3. in `tokens/esempio.ts` aggiungi una riga che usa `cssVar['semantic.color.text.onDanger']`, e controlla con `npm run typecheck` che il tipo la accetti;
4. usa `--color-text-on-danger` nel CSS di `button--danger`, e controlla con `npm run check:tokens` che il nome sia giusto.

Un ruolo nuovo con lo stesso valore di un altro non è un doppione se i due servono a cose diverse: la `$description` è il posto dove dirlo.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *Design Tokens Community Group, specifica 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
