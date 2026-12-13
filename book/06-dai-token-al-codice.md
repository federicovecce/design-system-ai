# Capitolo 6: dai token al codice

Fino a qui il design system è fatto di file HTML, CSS e un `tokens.json`. Vanno bene per imparare, ma in un'azienda non bastano. Ci sono più team, più applicazioni, più persone che toccano gli stessi token, e nessuno vuole copiare a mano un colore da un file all'altro.

Questo capitolo apre la seconda parte del libro. Il design system esce dai file scritti a mano e diventa un pacchetto di codice. Il primo passo riguarda i token: `tokens.json` resta la fonte di verità, e tutto il resto viene generato da lui.

Il codice è in `design-system/capitolo-06/`. Rispetto al capitolo 5 non cambiano i componenti né i valori dei token: cambia come i valori arrivano al CSS e al codice.

## Il limite della copia a mano

Nei capitoli 2 e 5 abbiamo tenuto allineati due file: `tokens.json` e `tokens.css`. Ogni modifica andava fatta in entrambi, e la disciplina era l'unico controllo. Il capitolo 5 ne è un esempio: abbiamo cambiato quattro valori di font, aggiunto tre soglie e un token di altezza, e ogni cambiamento era un'altra occasione per sbagliare.

Quando i team sono più di uno, la disciplina non basta. Una persona aggiorna il colore nel JSON e dimentica il CSS. Un'altra copia il CSS in un progetto che non lo ha mai ricevuto. Dopo sei mesi nessuno sa quale dei due file è quello giusto.

La soluzione non è scrivere più attenzione. È togliere la copia: un solo file scritto a mano, e tutti gli altri generati da lui.

Cosa resta valido della prima parte: i token, la loro struttura in ruoli e primitivi, i componenti e le regole d'uso. Cambia soltanto il modo in cui i valori arrivano al codice.

## TypeScript

Il codice di questo capitolo è in TypeScript. La scelta ha una ragione precisa: un tipo è una regola che il compilatore controlla. Se il token `semantic.color.action.primary` viene scritto `semantic.color.action.primay`, il compilatore segnala l'errore prima che la pagina sia pronta, non quando un utente vede il pulsante senza colore.

Per seguire il libro non serve diventare esperti di TypeScript. Bastano tre cose:

- un tipo si scrive dopo i due punti, come in `name: string`;
- un oggetto `as const` dice che i suoi valori non cambiano;
- un tipo può essere costruito dai valori di un oggetto, come in `keyof typeof tokens`.

Il progetto richiede Node.js 23.6 o successivo, dove un file TypeScript si esegue senza flag. Le dipendenze esterne sono zero. Il file `package.json` dichiara gli script, e il `tsconfig.json` attiva i controlli più severi. Il resto del capitolo funziona anche senza installare il compilatore TypeScript, perché i controlli principali sono script Node scritti senza librerie.

```
design-system/capitolo-06/
├── package.json       # script: validate, build, check
├── tsconfig.json      # controlli TypeScript
└── tokens/
    ├── tokens.json    # fonte di verità, scritta a mano
    ├── lib.mjs        # lettura e risoluzione dei token
    ├── validate.mjs   # controlli su tokens.json
    ├── build.mjs      # genera tokens.css e tokens.ts
    ├── tokens.css     # generato
    └── tokens.ts      # generato
```

## Generare invece di copiare

La catena è semplice. Il file `tokens.json` in formato DTCG, lo standard visto nell'appendice A, passa per uno script di build. Lo script produce i file che il codice usa.

```
tokens.json (DTCG)  →  validate  →  build  →  tokens.css
                                          →  tokens.ts
```

Per questa costruzione esistono strumenti già pronti. **Style Dictionary** è il più diffuso: legge i token DTCG, li trasforma con regole configurabili e produce CSS, JavaScript, TypeScript e altro. **Terrazzo** è più recente e segue lo stesso schema. Uno script proprio, come quello di questo capitolo, ha un costo diverso: dipendenze zero e un comportamento che si legge in un'ora, ma va mantenuto.

Questo libro usa uno script proprio, per due ragioni. La prima: si vede ogni passaggio, ed è più facile capire che cosa succede con un riferimento. La seconda: lo standard DTCG è ancora in evoluzione, e uno strumento generico aspetta che il suo autore lo aggiorni. Se il progetto cresce, Style Dictionary è la scelta naturale.

### Il primo output: tokens.css

Lo script legge tutti i token e li scrive come variabili CSS. Il nome della variabile si ottiene dal percorso DTCG con due regole:

- si eliminano i gruppi `semantic.` e `typography.`, che nel JSON servono a organizzare ma nel CSS sarebbero rumore;
- i punti diventano trattini, e il camelCase diventa trattini: `primaryHover` diventa `primary-hover`.

Così `semantic.color.action.primaryHover` diventa `--color-action-primary-hover`. È la regola del capitolo 2, che fino a qui era solo scritta: ora è nel codice.

Un riferimento come `{color.brand.700}` diventa `var(--color-brand-700)`. Il CSS resta leggibile: chi guarda la variabile vede che è un ruolo che punta a un primitivo, e cambiare il primitivo cambia tutti i ruoli che lo usano.

Il file generato ha gli stessi nomi e gli stessi valori del `tokens.css` scritto a mano nel capitolo 5. Abbiamo controllato entrambe le cose: 48 variabili in tutto, nessuna mancante, nessuna diversa. Cambia solo l'ordine delle righe, perché la versione generata segue l'ordine di `tokens.json` e non quello con cui la scrivevamo a mano.

### Il secondo output: tokens.ts

Il secondo file è `tokens.ts`. Ha tre cose:

- `tokens`: l'oggetto con tutti i valori, già risolti. Un riferimento è sostituito con il valore finale: `semantic.color.action.primary` vale `#1f6f78`, non un rimando.
- `TokenName`: il tipo unione di tutti i nomi. Un nome che non esiste non compila.
- `cssVar`: il nome della variabile CSS di ogni token, per chi deve scrivere `var(...)` nel codice.

```ts
import { tokens, type TokenName } from './tokens';

const nome: TokenName = 'semantic.color.action.primary'; // compila
const errore: TokenName = 'semantic.color.action.primay'; // errore: non è un token
```

### Come si risolvono i riferimenti

Un riferimento può puntare a un token che a sua volta punta a un altro. Lo script segue la catena fino al valore finale, e si ferma con un errore in due casi: il riferimento non esiste, oppure la catena torna su sé stessa.

Per `tokens.css` la catena non si risolve: il riferimento resta `var(...)`, e lo fa il browser. Per `tokens.ts` si risolve, perché il codice deve avere un valore, non un rimando. Le due versioni sono coerenti perché vengono dalla stessa funzione di lettura.

## I file generati

I file `tokens.css` e `tokens.ts` non si modificano a mano. Ognuno comincia con un'intestazione che lo dice:

```
/*
 * Generato da tokens/build.mjs a partire da tokens.json. Non modificare a mano.
 */
```

La regola vale anche per l'assistente AI, e va scritta in `CLAUDE.md`: per cambiare un valore si modifica `tokens.json`, poi si rigenera. Un assistente che legge `tokens.css` e lo corregge a mano crea la divergenza che il capitolo vuole eliminare.

Resta una domanda pratica: i file generati si salvano nel repository oppure no?

- **Salvarli**: il codice si può importare senza eseguire la build, e in una revisione si vede subito come è cambiato un valore. Il costo è che il repository contiene file che si possono rigenerare, e un cambiamento a `tokens.json` produce un diff anche nei file generati.
- **Non salvarli**: il repository è più pulito, ma chi clona il progetto deve eseguire la build prima di usarlo, e chi non la esegue vede errori strani.

Questo libro li salva. Il diff di una modifica al colore mostra il valore vecchio e quello nuovo, in `tokens.json` e nei file generati: è più facile da rivedere. Il controllo che i file siano aggiornati sta nello script stesso, come vediamo sotto.

Il comando di build è:

```
npm run build:tokens
```

Va lanciato dopo ogni modifica a `tokens.json`, prima del commit. Lo script `check:tokens` fa lo stesso controllo al contrario: esce con errore se i file generati non corrispondono a `tokens.json`.

## Controlli

La copia a mano dei capitoli 2 e 5 scompare. Non scompare il bisogno di controllare, che si sposta su `tokens.json` e sulla build.

Prima di generare i file, `validate.mjs` legge `tokens.json` e controlla:

- ogni token ha un tipo ammesso (`color`, `dimension`, `fontFamily`, `fontWeight`, `number`);
- ogni riferimento esiste, ha lo stesso tipo del token che lo usa, e non fa cicli;
- ogni colore ha `colorSpace: "srgb"`, e il suo `hex` corrisponde ai `components`: se non corrispondono, il colore scritto nel CSS non è quello dichiarato;
- ogni dimensione ha un valore numerico e un'unità `px` o `rem`;
- ogni ruolo semantico ha una `$description`;
- due token diversi non producono lo stesso nome CSS.

Lo script elenca tutti i problemi, con il percorso di ciascun token. Il messaggio è quello che serve per correggere: `color.brand.600: hex #1f6f79 non corrisponde a components`.

Il controllo sul colore è il più utile. Un `hex` scritto a mano può non corrispondere alle componenti, e chi legge il file vede un valore mentre il browser ne usa un altro, perché il CSS usa il `hex`. Il validatore lo trova in una riga.

### La build nella pipeline

In un'azienda la build non si lancia a mano. Lo stesso comando gira in ogni integrazione continua, a ogni modifica:

```
npm run check:tokens
```

Se fallisce, la modifica non si unisce. Il controllo è lo stesso che fa lo sviluppatore in locale, quindi non c'è differenza tra il suo computer e il server. Il libro non aggiunge un file di pipeline, perché dipende dallo strumento che ogni azienda usa. Il comando, però, è quello.

## Regole per l'AI

Le regole di questo capitolo entrano in `CLAUDE.md`, perché l'assistente le deve seguire ogni volta:

- modifica solo `tokens/tokens.json`;
- dopo la modifica esegui `npm run build:tokens`, e poi `npm run check:tokens`;
- non modificare mai `tokens.css` né `tokens.ts`: sono generati;
- se un token nuovo serve a un componente, aggiungilo a `tokens.json` con la `$description`, e proponilo prima di usarlo.

Il prompt di esempio del libro cambia di conseguenza. Invece di "cambia il colore del pulsante nel CSS", diventa:

> Il colore di `action.primary` è troppo chiaro per il contrasto richiesto. Cambia il primitivo in `tokens/tokens.json`, poi rigenera con `npm run build:tokens` e verifica con `npm run check:tokens`. Non toccare i file generati.

## Il repository dopo questo capitolo

```
design-system/capitolo-06/
├── package.json
├── tsconfig.json
├── tokens/
│   ├── tokens.json    # invariato nei valori rispetto al capitolo 5
│   ├── lib.mjs        # nuovo
│   ├── validate.mjs   # nuovo
│   ├── build.mjs      # nuovo
│   ├── tokens.css     # generato, stesse 48 variabili del capitolo 5
│   └── tokens.ts      # generato, nuovo
├── components/        # invariati rispetto al capitolo 5
└── docs/              # invariato
```

I componenti non cambiano: continuano a usare le variabili CSS, che hanno gli stessi nomi di prima. Un componente scritto nel capitolo 3 funziona identico senza modifiche.

## Prova: dal JSON al CSS

Apri un terminale nella cartella `design-system/capitolo-06/`.

1. Esegui `npm run check:tokens`. Deve dire che i file generati sono aggiornati.
2. Apri `tokens/tokens.json` e cerca `semantic.color.action.primary`. Cambia il riferimento in `{color.brand.700}`.
3. Esegui di nuovo `npm run check:tokens`. Deve fallire e dire che `tokens.css` e `tokens.ts` non sono aggiornati.
4. Esegui `npm run build:tokens`. I file generati cambiano.
5. Apri `tokens/tokens.css` e cerca `--color-action-primary`. Ora vale `var(--color-brand-700)`.
6. Riporta il riferimento a `{color.brand.600}` e rigenera.

Ora prova un errore. Cambia `hex` di `color.brand.600` in `#1f6f79` lasciando invariati i `components`, poi esegui `npm run validate:tokens`. Deve segnalare la non corrispondenza, senza generare nulla.

## Errori tipici

**Modificare il CSS generato.** Sembra più veloce, ma la prossima build cancella la modifica, e nessuno se ne accorge finché il valore non torna quello vecchio. Modifica sempre `tokens.json`.

**Un `hex` che non corrisponde alle componenti.** Il CSS usa il `hex`, il tipo usa le componenti. Se non coincidono, due parti del sistema dicono cose diverse. Il validatore lo segnala.

**Un riferimento che punta al token sbagliato.** `{color.brand.700}` al posto di `{color.brand.600}` compila, perché il riferimento esiste. Per questo il controllo visivo resta necessario, anche con tutti gli script verdi.

**Dimenticare la build prima del commit.** Il `check:tokens` nella pipeline lo segnala, ma è meglio accorgersene prima: esegui `npm run build:tokens` in locale.

**Aggiungere un ruolo semantico senza `$description`.** Il validatore lo rifiuta. Non è un capriccio: senza descrizione il token non dice dove si usa, e l'assistente AI lo userà dove capita.

## Domande frequenti

**Perché non usare solo Style Dictionary?** Può farlo, e per un progetto grande è una buona scelta. In questo libro lo script proprio mostra ogni passaggio, dalla lettura dei riferimenti alla scrittura del CSS. Quando il progetto cresce, la transizione è semplice: le regole di nomi restano le stesse.

**Il `tokens.ts` serve se usiamo solo CSS?** Serve quando il codice JavaScript o TypeScript deve leggere un valore, per esempio per un grafico che usa il colore di marca. Senza, il file può restare: costa poco e il tipo `TokenName` impedisce gli errori di battitura.

**Posso cambiare i nomi delle variabili?** Sì, ma è una modifica che rompe tutti i componenti che le usano. Il nome viene dal percorso DTCG: se cambi il percorso, cambi la variabile. Per questo il capitolo 2 diceva di scegliere bene i nomi prima di costruire sopra di loro.

**Il tipo `TokenName` cambia se aggiungo un token?** Sì, ed è il comportamento voluto: il codice che usa il nuovo nome compila, quello che usa un nome vecchio eliminato no.

## Verifica

- [ ] `tokens.json` è l'unico file scritto a mano tra quelli dei token.
- [ ] `npm run validate:tokens` passa senza errori.
- [ ] `npm run check:tokens` passa: i file generati sono aggiornati.
- [ ] Nessun `hex` contraddice le sue `components`.
- [ ] Ogni ruolo semantico ha una `$description`.
- [ ] `CLAUDE.md` dice di non modificare `tokens.css` e `tokens.ts`.
- [ ] I componenti usano ancora le stesse variabili CSS del capitolo 5.

## Esercizio

Aggiungi un token `semantic.color.text.onDanger` che usa `{color.white}`, con una `$description` che dice dove si usa. Poi:

1. esegui `npm run build:tokens`, e controlla che `tokens.css` contenga `--color-text-on-danger`;
2. prova a scrivere un token che punta a `{color.brand.999}`, e controlla che il validatore lo segnali;
3. scrivi in un file `.ts` di prova una riga che usa `cssVar['semantic.color.text.onDanger']`, e controlla che il tipo lo accetti.

## Riepilogo

- `tokens.json` è la fonte di verità: `tokens.css` e `tokens.ts` si generano da lui, e non si modificano a mano.
- Lo script di build non ha dipendenze: legge il DTCG, risolve i riferimenti e scrive il CSS e il TypeScript.
- Il validatore controlla il JSON prima della build, e la build fallisce se i file generati non sono aggiornati.
- Il `tokens.css` generato ha le stesse 48 variabili del capitolo 5, con gli stessi valori.
- Il TypeScript rende impossibile usare un nome di token che non esiste.
- Le regole per l'AI entrano in `CLAUDE.md`: modificare `tokens.json`, rigenerare, non toccare i file generati.

Nel prossimo capitolo i token diventano Tailwind, e il codice che usa i componenti ha un tipo che li descrive.
