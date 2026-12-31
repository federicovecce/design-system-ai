# Appendice B: un design system da zero

I capitoli costruiscono il design system un pezzo alla volta, spiegando ogni scelta. Questa appendice fa il percorso inverso: parte da una cartella vuota, copia dalla versione di riferimento quello che è già pronto, e arriva, passo dopo passo, a un design system funzionante, con un catalogo Storybook e un pacchetto installato in una nuova applicazione.

Niente spiegazioni lunghe. Per ogni passo ci sono tre cose: che cosa fare, come verificare che sia fatto, e il rimando al capitolo che lo motiva.

Riferimento: `design-system/capitolo-15/`, la versione attiva dopo il capitolo 15: ha già tre lingue, i formati dell'utente, le date ISO e i fusi orari, il tema scuro, un secondo marchio e una schermata di esempio. Questa appendice non introduce una versione nuova del design system. I file e i comandi di quella cartella sono citati con il loro nome. Tutto ciò che in quella cartella non esiste, e che scrivi tu, è segnato con la dicitura **da aggiungere**: il codice è riportato per intero ed è stato provato su una copia della cartella, ma in quella cartella non c'è. La notifica e la configurazione di pubblicazione si trovano già pronte nel pacchetto del repository, nella cartella `pacchetto/`.

![I sette passi, dalla cartella vuota al design system, con la manutenzione in fondo](images/b-01-sette-passi.svg)

*Figura B.1: i sette passi, dalla cartella vuota al design system, con la manutenzione in fondo.*

## Prima di iniziare

A chi serve: a chi ha letto il libro e vuole il proprio sistema, non quello di esempio.

Cosa si ottiene alla fine:

- un repository con token, componenti React tipizzati e regole per l'AI;
- un catalogo Storybook, generato con un comando, da pubblicare come sito statico;
- un pacchetto npm, installato e usato in una nuova applicazione.

### Le decisioni da prendere prima di scrivere codice

Queste scelte cambiano i passi successivi. Scrivile in un file, per esempio `docs/decisioni.md`: saranno la prima cosa che un collega, o un assistente AI, legge.

| Decisione | Domanda | Dove serve |
| --- | --- | --- |
| Nome | Come si chiama il pacchetto? Con uno scope aziendale, per esempio `@mia-azienda/design-system`? | passi 1 e 6 |
| Marchio | Qual è il colore dell'azione principale? Quale font? | passo 2 |
| Lingue | Quali lingue, e qual è quella di partenza? | passi 3 e 4 |
| Temi | Serve il tema scuro? Ci sono più marchi? | passo 4 |
| Applicazioni | Quante applicazioni lo useranno, e con quale stack? | passi 3 e 7 |
| Registro | Il pacchetto va su un registro privato o pubblico? | passo 6 |
| Responsabile | Chi approva un token o un componente nuovo? | manutenzione |

*Tabella B.1: le decisioni da prendere prima di iniziare.*

Sullo stack: il libro usa React, TypeScript e Tailwind. I passi 2 e 5, cioè token, regole e controlli, valgono per qualunque stack. Gli altri no: il passo 1 installa React e Storybook per React, il passo 3 scrive componenti React, il passo 6 costruisce una libreria React. Con un altro stack resta l'ordine dei lavori, e cambiano gli strumenti.

### Strumenti

- **Node.js 22.18 o superiore**: è il minimo per sviluppare il sistema, e il `package.json` del passo 1 lo dichiara in `devEngines`;
- **npm**, che arriva con Node;
- **Git** e un editor.

I comandi dei blocchi sono gli stessi in ogni terminale: PowerShell su Windows, il terminale di macOS o di Linux.

### Che cosa c'è già e che cosa aggiungi

La cartella di riferimento copre i primi quattro passi, tranne la notifica. Il resto si aggiunge, e questa appendice dice come.

| Che cosa | In `design-system/capitolo-15/` | In questa appendice |
| --- | --- | --- |
| Token in formato DTCG, build e controlli | sì, in `tokens/` | passo 2 |
| Controllo automatico dei contrasti | sì: `tokens/contrast.mjs`, dentro `check:tokens` (capitolo 17) | script da copiare o adattare, passo 2 |
| Button, Input, Checkbox, Card, Grid, ComboBox, Table, Data | sì, con storie, in `src/ui/` | passo 3 |
| Notifica | no: il capitolo 15 la elenca tra i componenti mancanti | codice da aggiungere, passo 3 |
| Paginazione, segnaposto di caricamento, errore con azione per riprovare | no: mancanti anche nel capitolo 15 | non coperti: vanno proposti (passo 3) |
| Modello di schermata | sì: `docs/schermate-enterprise.md` ed `example-app/enterprise.tsx` (capitolo 15) | passi 3 e 7 |
| Lingue | sì: italiano, inglese e tedesco, in `src/i18n/` (capitolo 10) | passi 3 e 4 |
| Formati, date e fusi orari | sì: `src/i18n/formati.ts` e `src/date/`, con i loro controlli e test (capitoli 11, 12 e 13) | passo 4 |
| Tema scuro e secondo marchio | sì: `themes.dark` e `brands.marchio-2` in `tokens.json` (capitolo 14) | passo 4 |
| Densità compatta | no: nel capitolo 14 resta una proposta | passo 4 |
| Istruzioni per l'AI | sì, `CLAUDE.md` nella radice del repository | modelli nel passo 5 e in Appendice C |
| Controlli con un solo comando | sì, `npm run check` | passo 5 |
| Controllo prima del commit | sì, `.githooks/pre-commit` nella radice del repository del libro (capitolo 17) | passo 5 |
| Pipeline di integrazione continua | non nella cartella: `.github/workflows/check.yml` nella radice del repository del libro (capitolo 17) | file da aggiungere, passo 5 |
| Pacchetto pubblicabile | no: `"private": true`, nessun `exports` | configurazione da aggiungere, passo 6 |
| Test di interazione eseguiti in automatico | no: l'addon di Vitest non è installato (capitolo 9) | passo 5 |
| Test visivi | no: il capitolo 17 li lascia come decisione aperta | passo 5 |

*Tabella B.2: che cosa c'è nella cartella di riferimento e che cosa si aggiunge.*

Una nota sulla licenza. Il codice del repository del libro è distribuito con la licenza GPL v3 (file `LICENSE`). Se copi gli script nel tuo repository e poi lo distribuisci, valgono i termini di quella licenza. Se il tuo design system deve avere una licenza diversa, usa gli script come esempio e riscrivili.

## Passo 1: il repository

### Crea la cartella

```bash
mkdir mio-design-system
```

```bash
cd mio-design-system
```

```bash
git init
```

```bash
npm init -y
```

### Installa le dipendenze

Sono le stesse del `package.json` di riferimento, tutte di sviluppo, con le versioni con cui il libro è stato provato:

```bash
npm install --save-dev typescript@7.0.2 vite@8.4.2 react@19.3.1 react-dom@19.3.1 @types/react@19.3.3 @types/react-dom@19.3.0 @vitejs/plugin-react@6.3.1 tailwindcss@4.3.5 @tailwindcss/cli@4.3.5 @tailwindcss/vite@4.3.5 storybook@11.0.5 @storybook/react-vite@11.0.5 @storybook/addon-a11y@11.0.5
```

npm le scrive in `package.json` con il simbolo `^`, come nel riferimento: sono ammesse le versioni compatibili successive, e `package-lock.json` registra quelle installate. Senza i numeri, il comando installerebbe le ultime versioni del giorno, che possono avere un numero principale diverso da quello provato nel libro.

### Completa `package.json`

Apri `package.json`. Metti il nome deciso in apertura, aggiungi `"type": "module"` e `"private": true` (si toglie nel passo 6), poi il blocco `devEngines` e gli script. Sono gli script della cartella di riferimento, copiati senza modifiche:

```json
{
  "type": "module",
  "private": true,
  "devEngines": {
    "runtime": { "name": "node", "version": ">=22.18", "onFail": "error" }
  },
  "scripts": {
    "validate:tokens": "node tokens/validate.mjs",
    "build:tokens": "node tokens/validate.mjs && node tokens/build.mjs",
    "check:tokens": "node tokens/validate.mjs && node tokens/build.mjs --check && node tokens/usage.mjs && node tokens/fixed-colors.mjs && node tokens/contrast.mjs",
    "build:css": "tailwindcss -i styles/app.css -o dist/app.css",
    "lint:css": "npm run build:css && node styles/lint.mjs",
    "dev": "vite",
    "build:app": "vite build",
    "storybook": "storybook dev -p 6006",
    "build:storybook": "storybook build -o storybook-static",
    "typecheck": "tsc",
    "check": "npm run check:tokens && npm run check:debiti && npm run check:i18n && npm run check:formati && npm run check:date && npm run check:fusi && npm run lint:css && npm run typecheck && npm run build:app && npm run build:storybook",
    "check:debiti": "node docs/controlla-debiti.mjs",
    "check:i18n": "node src/i18n/controlla.mjs",
    "check:formati": "node src/i18n/controlla-formati.mjs && node --test src/i18n/formati.test.mjs",
    "check:date": "node src/date/controlla-date.mjs && node --test src/date/iso.test.mjs",
    "check:fusi": "node --test src/date/fusi.test.mjs"
  }
}
```

`devEngines` vale solo per chi sviluppa il sistema, cioè chi esegue `npm install` in questa cartella: con `"onFail": "error"` l'installazione si ferma (`EBADDEVENGINES`) invece di proseguire con un avviso. La cartella di riferimento usa invece `engines`, che vale anche per chi installa il pacchetto: npm avvisa ogni applicazione con un Node più vecchio. Il pacchetto del repository, nella cartella `pacchetto/`, dichiara solo `devEngines`: i componenti girano nel browser, e la versione di Node dell'applicazione riguarda i suoi strumenti di build. Se vuoi avvisare anche le applicazioni, aggiungi `engines` accanto a `devEngines`.

### Crea la struttura

![Le cartelle del repository di riferimento: CLAUDE.md, tokens, components, src con ui, i18n e date, docs, example-app, styles e .storybook](images/b-02-struttura-repository.svg)

*Figura B.2: le cartelle del repository di riferimento.*

| Cartella o file | Contenuto | Da dove parte |
| --- | --- | --- |
| `tokens/` | `tokens.json`, gli script `lib.mjs`, `validate.mjs`, `build.mjs`, `usage.mjs`, `fixed-colors.mjs`, `contrast.mjs`, ed `esempio.ts`, la prova dei tipi di `tokens.ts` | gli script ed `esempio.ts` si copiano; `tokens.json` si scrive nel passo 2 |
| `components/` | per ogni componente: `README.md`, CSS, HTML di esempio | vuota, si riempie nel passo 3 |
| `src/ui/` | i componenti React e le storie | vuota, si riempie nel passo 3 |
| `src/i18n/` | `index.tsx` (contesti della lingua e del formato), `traduttore.ts` (il traduttore e il tipo `Lingua`), `controlla.mjs`, `messaggi.ts`, `glossario.md`; `formati.ts` con `controlla-formati.mjs`, `formati.test.mjs` e la storia `Formati.stories.tsx` | il codice e i controlli si copiano; dizionari e glossario partono da quelli di riferimento e si completano nei passi 3 e 4 |
| `src/date/` | `iso.ts` (date ISO) e `fusi.ts` (istanti e fusi), con `controlla-date.mjs`, `iso.test.mjs` e `fusi.test.mjs` | si copiano |
| `src/index.ts` | il solo punto da cui le applicazioni importano | si scrive nel passo 3 |
| `docs/` | `regole-d-uso.md`, `breakpoint.md`, `schermate-enterprise.md`; `debiti.md` con il suo controllo, `controlla-debiti.mjs` (capitolo 18) | si copiano e si adattano; in `debiti.md` restano i debiti che copi insieme al codice |
| `example-app/` | due pagine di prova: `index.html` con `main.tsx`, ed `enterprise.html` con `enterprise.tsx`; `esempi-errori.tsx`, le righe che il compilatore deve rifiutare | le pagine si scrivono nel passo 3; `esempi-errori.tsx` si copia |
| `styles/` | `app.css` (ingresso di Tailwind) e `lint.mjs` (controllo delle classi) | si copiano |
| `.storybook/` | `main.ts` e `preview.tsx`, con i selettori Lingua, Fuso, Formato, Tema e Marchio | si copiano |
| `tsconfig.json`, `vite.config.ts` | TypeScript e Vite; `vite.config.ts` elenca le pagine da compilare | si copiano |
| `.gitignore`, `.gitattributes` | file esclusi e file generati | si copiano |

*Tabella B.3: cartelle e file del repository di riferimento.*

Il `.gitignore` di riferimento esclude `node_modules/`, `dist/`, `dist-app/` e `storybook-static/`. Il `.gitattributes` segna i tre file generati dai token, così nei confronti compaiono compressi.

Il `package.json` di riferimento non configura un linter né un formattatore per il codice TypeScript: il controllo del codice è `tsc`, quello delle classi è `styles/lint.mjs`. Se ne vuoi uno, è una dipendenza in più: va decisa e scritta tra le regole, non aggiunta di passaggio (regola 7 di `CLAUDE.md`).

### Scrivi il primo `CLAUDE.md`

Con Codex il file si chiama `AGENTS.md`, nella stessa posizione e con lo stesso contenuto. Le corrispondenze sono nel capitolo 16, nella sezione "Se usi Codex".

All'inizio è corto. Dice dove stanno le cose e fissa le tre regole che valgono dal primo giorno:

```markdown
# Istruzioni per l'assistente AI

## Fonti di verità

- Token: `tokens/tokens.json`. I file `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css`
  sono generati: non si modificano a mano.
- Componenti: `src/ui/`. Prima di creare un elemento nuovo, controlla se esiste già.
- Testi dell'interfaccia: `src/i18n/messaggi.ts`.

## Regole

1. Usa solo token: nessun valore fisso di colore, spaziatura o font.
2. Nessun testo nel codice: ogni testo è una chiave di `messaggi.ts`.
3. Niente dipendenze nuove senza conferma.

## Come lavorare

- Dopo una modifica a `tokens.json` esegui `npm run build:tokens`.
- Non committare e non pubblicare senza una richiesta esplicita.
```

### Verifica

In questo passo non c'è ancora nulla da controllare: `tsc` si ferma se non trova file, e `check:tokens` legge la cartella `components/`, che è vuota. I primi controlli arrivano nel passo 2. Fai il primo commit.

Riferimenti: [capitolo 1](01-perche-un-design-system.md) per il ruolo del file di istruzioni; [capitolo 6](06-dai-token-al-codice.md) per gli script dei token; [capitolo 7](07-tailwind-css.md) per `styles/`; [capitolo 8](08-componenti-react.md) per TypeScript, Vite e la cartella `src/`; [capitolo 10](10-traduzioni.md) per `src/i18n/`.

## Passo 2: i token

### Scegli i valori

Il primo lavoro non è di codice. Servono tre elenchi:

1. **I primitivi**: i colori del marchio e una scala di grigi, la scala delle spaziature, i raggi, il font con dimensioni, pesi e altezza di riga. Il file di riferimento ha quindici colori (sette grigi, due del marchio, il bianco, tre rossi e due del secondo marchio), cinque spaziature (da `xs` a `xl`), due raggi (`sm`, `md`) e quattro dimensioni di font.
2. **I ruoli semantici**: a che cosa serve ogni colore. Non "blu" ma `action.primary`. Il file di riferimento ne ha quindici, in quattro gruppi: `action`, `text`, `surface`, `border`, più `focus`.
3. **Le coppie**: quale testo sta su quale sfondo. Servono subito per il contrasto.

Parti dai ruoli di riferimento e cambia i primitivi a cui puntano: è il modo più rapido per avere un sistema completo con il tuo marchio.

Il file di riferimento ha anche i gruppi `themes` e `brands`, con il tema scuro e il secondo marchio: li adatti nel passo 4. Se non ti servono puoi toglierli, insieme ai primitivi che usano solo loro: la validazione passa anche senza.

### Scrivi `tokens.json`

Il file segue lo standard DTCG. Ogni token ha un `$value` e un `$type`. Un colore è un oggetto con `colorSpace`, `components` e `hex`, e i due valori devono corrispondere: il controllo segnala la differenza.

```json
{
  "color": {
    "brand": {
      "600": {
        "$value": {
          "colorSpace": "srgb",
          "components": [0.121569, 0.435294, 0.470588],
          "hex": "#1f6f78"
        },
        "$type": "color"
      }
    }
  }
}
```

I primitivi stanno nei gruppi `color`, `space`, `radius` e `typography`. I ruoli stanno in `semantic` e puntano a un primitivo con un riferimento tra graffe:

```json
"semantic": {
  "color": {
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$type": "color",
        "$description": "Sfondo dell'azione principale della schermata. Uno per schermata."
      }
    }
  }
}
```

Ogni ruolo semantico deve avere la sua `$description`: il controllo la richiede, ed è il testo che l'AI legge per scegliere il ruolo giusto. Il file di riferimento ha anche i gruppi `layout` (larghezza minima delle colonne, altezza massima degli elenchi, soglie di pagina) e `target` (altezza minima dei controlli toccabili: 2,75 rem, cioè 44 px).

### Valida e genera

```bash
npm run validate:tokens
```

```bash
npm run build:tokens
```

- `validate:tokens` controlla il file prima della build: tipi ammessi, riferimenti che esistono, colori coerenti, una `$description` per ogni ruolo, nomi CSS non duplicati. Per temi e marchi controlla che ogni sostituzione riguardi un ruolo esistente e punti a un primitivo.
- `build:tokens` valida, poi scrive `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css`.

Il terzo comando, `npm run check:tokens`, verifica anche che i file generati siano aggiornati, che i componenti usino solo variabili esistenti, che nessun colore sia scritto a mano e che le coppie di ruoli passino il contrasto. Legge la cartella `components/`: funziona per intero dal passo 3, quando c'è il primo componente.

![La catena dei token: il file validato, costruito e controllato; sotto, i controlli che girano dentro npm run check](images/b-03-pipeline-token-e-controlli.svg)

*Figura B.3: la catena dei token e i controlli che girano dentro `npm run check`.*

I file generati non si modificano a mano. Se un controllo fallisce, correggi `tokens.json` o il componente.

### Controlla il contrasto

Nei capitoli 2 e 14 il contrasto è calcolato a mano. Il capitolo 17 lo ha reso un controllo: `tokens/contrast.mjs`, dentro `check:tokens`, senza dipendenze. Copialo con gli altri script di `tokens/`. Per ogni combinazione di tema e marchio calcola il rapporto WCAG 2.2 di una lista di coppie di ruoli, e lo confronta con la soglia: 4,5 a 1 per il testo, 3 a 1 per bordi dei campi, focus e forme dei pulsanti.

Due liste, in cima al file, sono da adattare ai tuoi componenti:

- **`COPPIE`**: primo piano, sfondo, soglia e dove compare la coppia. Ogni volta che un componente accosta due ruoli nuovi, la coppia entra nella lista. Un tema o un marchio nuovo entra nel controllo da solo.
- **`LIMITI_NOTI`**: le coppie che stanno sotto la soglia per una scelta dichiarata. Ogni voce nomina la coppia esatta (tema, marchio, primo piano, sfondo), il motivo e un `minimo`, il rapporto di oggi. Lo script le stampa a ogni esecuzione, con il rapporto, e fallisce in tre casi: una coppia sotto la soglia non è nella lista; una coppia della lista scende sotto il suo minimo, con un margine di 0,01 per l'arrotondamento; una voce non serve più, perché la coppia è tornata sopra la soglia.

Sui token di riferimento lo script controlla 76 coppie in quattro combinazioni, e stampa cinque limiti noti: la forma dei pulsanti primario e di pericolo sul fondo scuro, che si regge sul testo bianco (capitoli 14 e 17). I rapporti sono quelli dei capitoli 2 e 14: 5,83 a 1 per il testo bianco su `action.primary`, 6,45 a 1 per `text.danger` sul fondo scuro, 3,07 a 1 per il bordo del campo in sola lettura nel tema scuro.

Due casi restano fuori dalla lista, per scelta:

- il testo dei controlli disabilitati, che le WCAG esentano (capitolo 2);
- il bordo `border.default`, che non è necessario a riconoscere un elemento (capitolo 2).

Se il tuo tema scuro ha un verde più chiaro per l'azione principale, le coppie tornano sopra la soglia e lo script te lo dice: si ferma e chiede di togliere le voci. Una lista che si svuota è il segno che il tema è migliorato, e il controllo impedisce che la lista resti più larga del necessario. Un limite che migliora senza passare la soglia alza il suo minimo, nello stesso commit: la lista dei limiti noti è un debito che può solo calare (capitolo 18).

### Verifica

- `npm run validate:tokens` stampa il numero dei token validi;
- `npm run build:tokens` scrive i tre file generati;
- `npm run check:tokens` stampa `Contrasto:` senza coppie sotto la soglia fuori dai limiti noti. Prima del passo 3, quando `components/` è vuota, esegui `node tokens/contrast.mjs` da solo.

Riferimenti: [capitolo 2](02-token-di-design.md) per primitivi, ruoli, nomi e contrasto; [capitolo 14](14-temi-multi-brand.md) per il contrasto nel tema scuro; [Appendice A](appendice-a-dtcg.md) per il formato, tipo per tipo; [capitolo 5](05-responsive.md) per le unità e le soglie; [capitolo 6](06-dai-token-al-codice.md) per la build e i file generati; [capitolo 7](07-tailwind-css.md) per il tema di Tailwind.

## Passo 3: i componenti

### L'ordine

Costruisci un componente alla volta, in quest'ordine: i primi servono agli ultimi. I primi sette sono nella cartella di riferimento: per ciascuno copia il file in `src/ui/`, le sue storie e la sua cartella in `components/`, poi adattalo ai tuoi token. Copia anche `src/ui/Data.tsx` con la sua storia (non ha una cartella in `components/`): la schermata modello lo importa. L'ultimo lo scrivi con il codice di questa appendice.

![Gli otto componenti in ordine. Verdi: presenti nella cartella di riferimento, con il capitolo che li spiega. Tratteggiata: la notifica, con il codice in questa appendice](images/b-04-ordine-componenti.svg)

*Figura B.4: gli otto componenti in ordine; tratteggiata la notifica, da aggiungere.*

| Componente | Nome React | Dove si spiega |
| --- | --- | --- |
| Pulsante | `Button` | capitoli 3 e 8 |
| Campo | `Input` | capitoli 3 e 8 |
| Casella di spunta | `Checkbox` | capitolo 15 |
| Card | `Card` | capitoli 3 e 8 |
| Griglia | `Grid` | capitoli 4 e 8 |
| Combo box | `ComboBox` | capitoli 4 e 8 |
| Tabella | `Table` | capitoli 4, 8 e 15 |
| Notifica | `Notifica` | questa appendice |

*Tabella B.4: componenti, nomi in React e capitoli che li spiegano.*

### Le quattro parti di un componente

1. **CSS e README** in `components/<nome>/`, più una pagina HTML di esempio dove un esempio statico basta. Il `README.md` dice quando usare il componente, quali varianti e stati ha, e le regole. Il CSS usa solo variabili di `tokens.css`. L'HTML mostra le varianti senza React: nel riferimento lo hanno i componenti dei capitoli 3 e 4, non `Checkbox`, che ha uno stato impostabile solo dal codice. Anche la notifica ne fa a meno: ha senso solo quando il testo cambia. Il suo esempio sono le storie.
2. **Il componente React** in `src/ui/<Nome>.tsx`. Le varianti sono tipi: una stringa non prevista non compila. Dove l'accessibilità chiede un attributo, il tipo lo rende obbligatorio: in `Button`, `iconOnly` senza `aria-label` non compila.
3. **Le storie** in `src/ui/<Nome>.stories.tsx`: una per variante e per stato, più i casi difficili (testo lungo, nessun dato, errore) e almeno una nel tema scuro. Una variante senza storia non è finita. I testi delle storie sono chiavi di `src/i18n/messaggi.ts`, non frasi scritte nel file: così ogni storia si vede in ogni lingua.
4. **L'esportazione** in `src/index.ts`, il solo punto da cui le applicazioni importano.

Per ogni componente, il lavoro si chiude con questa lista:

- [ ] il README elenca varianti e stati;
- [ ] il CSS non contiene valori fissi di colore, spaziatura o font;
- [ ] si usa da tastiera, e il focus è visibile;
- [ ] c'è una storia per ogni variante e stato, e almeno una nel tema scuro;
- [ ] i testi delle storie sono chiavi, presenti in ogni lingua;
- [ ] il pannello Accessibility di Storybook non segnala violazioni;
- [ ] `npm run check:tokens`, `npm run check:i18n`, `npm run lint:css` e `npm run typecheck` passano.

### Il token che non c'è

Prima o poi un componente ha bisogno di un valore che i token non hanno: per esempio una notifica di successo, che chiede un colore verde che i ruoli non hanno. La procedura è sempre la stessa: non scrivere il valore nel CSS, proponi il token, e dopo la conferma aggiungilo a `tokens.json` con la sua descrizione. Poi rigenera con `npm run build:tokens`, e controlla il contrasto in ogni tema.

Se il valore è un colore, è quasi sempre un ruolo nuovo in `semantic`, che punta a un primitivo. Non si prende in prestito un ruolo esistente perché oggi ha il colore giusto: un ruolo si sceglie per quello che significa, non per il colore che ha oggi, e nel tema scuro i due potrebbero separarsi. È l'esercizio "aggiungi un colore di successo" del [capitolo 2](02-token-di-design.md), visto dal lato del componente.

### La notifica (da aggiungere)

La notifica dice che cosa è successo e non chiede nulla. Resta nella pagina: non è un riquadro che compare e sparisce dopo qualche secondo. Un messaggio a tempo non è accessibile da solo, perché chi usa un lettore di schermo può non arrivarci in tempo.

È la regione di stato del capitolo 15, `<p role="status">`, diventata componente: stesso comportamento, con un aspetto e un tono per gli errori. Il lettore di schermo la annuncia quando il testo cambia. Per questo esiste sempre nella pagina, anche vuota: una regione creata insieme al testo spesso non viene annunciata.

Ne eredita anche il limite. Due esiti uguali di seguito producono lo stesso testo, e il secondo non viene letto. Non è la notifica temporanea (toast) che il capitolo 15 elenca tra i componenti mancanti, e non la sostituisce.

La notifica non chiede decisioni. La conferma di un'azione distruttiva resta quella del capitolo 15: una `Card` dentro la pagina, con il pulsante `danger` e "Annulla". La notifica arriva dopo, per dire com'è andata.

Il codice qui sotto ha lo stesso contratto della `Notifica` che il pacchetto del repository, nella cartella `pacchetto/`, esporta dalla versione 1.1.0: stesso nome, stessi toni, stesse classi, e le stesse storie e lo stesso README. Chi segue questa appendice e poi l'Appendice C ce l'ha già, e al passo C4 la verifica invece di costruirla.

![La notifica nei due toni, informativo e di errore, e vuota: resta nella pagina e viene annunciata dal lettore di schermo](images/b-05-notifica.svg)

*Figura B.5: la notifica nei due toni e vuota.*

`components/notifica/notifica.css`:

```css
/*
 * Componente: Notifica. Colori: solo token semantici.
 * Il tono "errore" si distingue anche dal testo e dal bordo, non solo dal colore.
 */
.notifica {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background-color: var(--color-surface-subtle);
  color: var(--color-text-default);
  font-size: var(--font-size-md);
}

.notifica--errore {
  border-color: var(--color-border-danger);
  color: var(--color-text-danger);
}

/* Vuota: la regione resta nella pagina, e nell'albero di accessibilità, ma non occupa spazio.
   Non si usa display: none, che la toglierebbe anche al lettore di schermo. */
.notifica--vuota {
  padding: 0;
  border: 0;
}
```

`src/ui/Notifica.tsx`:

```tsx
import type { ReactNode } from 'react';
import '../../components/notifica/notifica.css';

// Notifica: comunica l'esito di un'azione. Il testo arriva già tradotto, come per Button.
// "errore" usa role="alert" (letto subito); "informativo" usa role="status" (letto quando serve).
// Il testo è facoltativo: una regione di stato viene letta solo se esiste già quando il testo
// cambia. La pagina la tiene sempre presente, vuota, e le dà il testo quando arriva l'esito.
export type NotificaProps = {
  tono: 'informativo' | 'errore';
  children?: ReactNode;
};

export function Notifica({ tono, children }: NotificaProps) {
  const vuota = children === undefined || children === null || children === false || children === '';
  return (
    <div
      className={`notifica notifica--${tono}${vuota ? ' notifica--vuota' : ''}`}
      role={tono === 'errore' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
```

Lo stato vuoto è una classe, `notifica--vuota`, decisa dal valore che arriva al componente: si vede nel codice, nel README e nelle storie, invece di dipendere da come il browser tratta un elemento senza testo.

Il bordo da `1px` è una dimensione fissa, come quelle degli altri componenti, e `npm run check:debiti` se ne accorge: i valori in pixel passano da 24 a 25, oltre il tetto di `docs/debiti.md`, e il controllo si ferma. Un token per lo spessore dei bordi non c'è: la scelta è tra proporlo o accettare il debito con gli altri bordi. Nella copia di prova lo abbiamo accettato, e il tetto è passato a 25 nello stesso commit. È la regola dei debiti: un debito può crescere, ma solo per una decisione scritta.

I testi delle storie sono chiavi. L'esito riuscito esiste già in `src/i18n/messaggi.ts`: è la chiave `elenco.eliminati` della schermata del capitolo 15, con il plurale per il conteggio. Ne serve una sola nuova, per il messaggio di errore. Il nome è diverso da `elenco.errore.eliminazione`, la chiave che l'applicazione dell'Appendice C tiene nel proprio dizionario: il controllo dei testi dell'applicazione rifiuta una chiave che esiste anche nel pacchetto. In italiano, con il commento che dà il contesto:

```ts
  // Messaggio di errore nella notifica dell'elenco: dice che cosa non è successo e che cosa fare.
  'elenco.eliminazioneFallita': "L'eliminazione non è riuscita. Controlla la connessione e riprova.",
```

In inglese e in tedesco; il tedesco usa la forma di cortesia (*Sie*) che chiede il glossario:

```ts
  'elenco.eliminazioneFallita': 'The deletion failed. Check your connection and try again.',
```

```ts
  'elenco.eliminazioneFallita': 'Das Löschen ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
```

Le due traduzioni passano `npm run check:i18n`, ma non le ha riviste una persona madrelingua: è il passo che il capitolo 10 lascia a chi parla la lingua.

Le storie usano un wrapper, come quelle di `Button` e di `Checkbox`: sceglie la chiave dal tono e passa il testo tradotto. Il componente `Notifica` non cambia. `src/ui/Notifica.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notifica, type NotificaProps } from './Notifica';
import { useTraduttore } from '../i18n';

type Argomenti = {
  tono: NotificaProps['tono'];
  // Quanti ordini ha toccato l'azione. Con zero la regione resta vuota.
  n: number;
};

// Wrapper di storia: sceglie la chiave dal tono e passa il testo al componente Notifica, che non cambia.
function NotificaTradotta({ tono, n }: Argomenti) {
  const { t, plurale } = useTraduttore();
  if (n === 0) return <Notifica tono={tono} />;
  return <Notifica tono={tono}>{tono === 'errore' ? t('elenco.eliminazioneFallita') : plurale('elenco.eliminati', n)}</Notifica>;
}

const meta = {
  title: 'Componenti/Notifica',
  component: NotificaTradotta,
  args: { tono: 'informativo', n: 3 },
  argTypes: {
    tono: { control: 'inline-radio', options: ['informativo', 'errore'] },
    n: { control: 'number' },
  },
} satisfies Meta<typeof NotificaTradotta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Informativo: Story = {};

// Il testo dell'errore è il più lungo: va a capo dentro il riquadro, in ogni lingua.
export const Errore: Story = { args: { tono: 'errore' } };

// Senza testo la regione esiste ma non si vede.
export const Vuota: Story = { args: { n: 0 } };

// Tema scuro: i due toni insieme. Il rosso del testo viene dal tema.
export const TemaScuro: Story = {
  parameters: { tema: 'scuro' },
  render: (args) => (
    <div className="flex flex-col gap-sm">
      <NotificaTradotta tono="informativo" n={args.n} />
      <NotificaTradotta tono="errore" n={args.n} />
    </div>
  ),
};
```

Il file `components/notifica/README.md`, per intero:

```markdown
# Notifica

Messaggio che resta nella pagina e dice che cosa è successo. Il lettore di schermo lo annuncia quando il testo cambia.

## Quando usarla

- Per l'esito di un'azione: "3 ordini eliminati."
- Per un errore che riguarda la pagina, non un campo: "L'eliminazione non è riuscita."

Non usarla per chiedere una decisione: la conferma è una `Card` nella pagina, come nel capitolo 15. Non usarla per l'errore di un campo: lo mostra `Input`. Non è una notifica temporanea (toast): non sparisce da sola.

## Toni

| Tono | Aspetto | Ruolo |
|---|---|---|
| `informativo` | bordo e testo normali | `role="status"`: annunciata senza interrompere |
| `errore` | bordo e testo di pericolo | `role="alert"`: annunciata subito |

## Stati

- **Con testo**: il messaggio visibile.
- **Vuota** (`notifica--vuota`): la regione resta nella pagina e non occupa spazio.

## Regole

- **La regione esiste sempre**, anche vuota: mettila nella pagina dall'inizio e cambia solo il testo. Non scrivere `{esito && <Notifica …>}`.
- **Una regione per tono.** Non cambiare `tono` a una regione che ha già un testo: cambia anche il ruolo, e l'annuncio non è garantito.
- **Il testo arriva già tradotto**, con il plurale giusto. Il componente non ha testi suoi.
- **Un errore dice che cosa non è successo e che cosa fare.**
- **Non spostare il focus sulla notifica**: è la regione a farsi leggere.
- **Limite noto.** Due testi uguali di seguito non vengono riannunciati.

## Storie

`src/ui/Notifica.stories.tsx`: informativo, errore, vuota, tema scuro. I testi sono chiavi di `src/i18n/messaggi.ts`.
```

I toni sono due perché i token di riferimento hanno due ruoli adatti: il testo normale e `text.danger`. Un tono di successo chiede un colore che non c'è: è la prova "aggiungi un colore di successo" del capitolo 2, e segue la procedura del token che non c'è.

Poi la riga in `src/index.ts`, accanto agli altri componenti:

```ts
export { Notifica, type NotificaProps } from './ui/Notifica';
```

Infine la documentazione, che è parte del componente. `docs/schermate-enterprise.md` dice ancora che i messaggi sono un `<p role="status">`. Con il componente nuovo va aggiornata la riga "Messaggi" della tabella dei componenti, che diventa `Notifica`. L'elenco dei componenti mancanti resta com'è. La riga "Conferma" resta una `Card`, e la notifica temporanea e la finestra di dialogo restano nell'elenco dei mancanti.

Va aggiornata anche la regola 16 di `CLAUDE.md`. Oggi nomina "il messaggio di notifica" tra i componenti che mancano, e chiede di segnalarlo e di non crearlo: un assistente che la legge rifiuterebbe di usare `Notifica`. Dopo la modifica nomina solo la paginazione, il segnaposto di caricamento e la notifica temporanea, e dice che gli esiti usano `Notifica` e che le conferme restano una `Card` nella pagina. Una regola rimasta indietro rispetto al codice è peggio di una regola che manca.

### Quando fermarsi

L'insieme minimo dipende dalla prima applicazione:

- **un sito con un form**: pulsante, campo, card;
- **un'applicazione con dati**: aggiungi griglia, combo box, tabella e casella di spunta, che seleziona le righe;
- **un'applicazione che modifica o elimina dati**: aggiungi la notifica; la conferma è una card.

Paginazione, segnaposto di caricamento e messaggio di errore con un'azione per riprovare non sono in questa appendice né nella cartella di riferimento. Servono appena i dati arrivano da un server. Si aggiungono con la stessa procedura: proposta, token, le quattro parti, storie. Fino ad allora la regola 16 di `CLAUDE.md` chiede che ogni schermata dichiari quali stati non gestisce.

Ogni componente in più è codice da mantenere in ogni lingua e in ogni tema. Aggiungine uno quando compare in tre schermate con lo stesso comportamento, come chiede `CLAUDE.md`, non prima.

### L'applicazione di prova

Scrivi due pagine. La prima, `example-app/index.html` con `main.tsx`, usa tutti i componenti, come quella di riferimento. La seconda è una schermata vera: nel riferimento è `example-app/enterprise.html` con `enterprise.tsx`, l'elenco degli ordini del capitolo 15, con filtri, selezione, azioni di gruppo e pannello di dettaglio. Servono a due cose: mostrano i componenti insieme, e `npm run build:app` fallisce se un componente non compila in una pagina vera.

Ogni pagina HTML va elencata in `vite.config.ts`, alla voce `rollupOptions.input`: una pagina senza voce funziona in sviluppo e manca nella build.

La schermata è anche un modello: `docs/schermate-enterprise.md` dice quali componenti usa, in che ordine, con quali stati, e i casi da evitare. È il testo che l'assistente legge prima di scrivere la schermata successiva.

### Verifica

```bash
npm run check
```

```bash
npm run storybook
```

Il primo comando esegue tutti i controlli. Il secondo apre il catalogo su `http://localhost:6006`: per ogni storia, prova la tastiera a mano e guarda il pannello Accessibility.

Sulla copia di prova, con la notifica aggiunta:

- `npm run check` passa, con 52 token e 61 chiavi in tre lingue, e con il tetto dei `px` a 25;
- le quattro storie nuove non hanno violazioni nel pannello Accessibility, compresa quella nel tema scuro;
- la regione vuota è nella pagina e non occupa spazio; quando riceve il testo, il lettore di schermo lo annuncia: subito per il tono `errore`, senza interrompere per quello informativo.

Riferimenti: [capitolo 3](03-componenti-base.md) per pulsante, campo e card; [capitolo 4](04-componenti-avanzati.md) per griglia, combo box e tabella; [capitolo 8](08-componenti-react.md) per i tipi e l'applicazione di esempio; [capitolo 9](09-storybook.md) per le storie; [capitolo 10](10-traduzioni.md) per le chiavi e il wrapper delle storie; [capitolo 14](14-temi-multi-brand.md) per le storie nel tema scuro; [capitolo 15](15-schermate-enterprise.md) per la casella di spunta, il modello di conferma, la regione di stato e i componenti mancanti.

## Passo 4: lingue e temi

Lingue e temi toccano tutti i componenti. Per questo il meccanismo c'è dal primo giorno: la cartella di riferimento lo contiene già, e nel passo 3 le storie lo usano. In questo passo lo adatti alle tue scelte: le tue lingue, il tuo tema scuro, i tuoi marchi. Il codice è spiegato nei capitoli 10 e 14; qui c'è l'ordine dei lavori.

![Tre lingue per due temi: tre celle da aprire sempre nel catalogo, le altre solo quando cambia un ruolo o un testo](images/b-06-lingue-e-temi-in-storybook.svg)

*Figura B.6: tre lingue per due temi; le celle da aprire sempre e quelle da aprire quando cambia un ruolo o un testo.*

### Le lingue

1. **Scegli la lingua di partenza.** È l'unica che una persona scrive a mano. Nel riferimento è l'italiano: il dizionario `it` di `src/i18n/messaggi.ts`. Le altre lingue hanno le stesse chiavi, e il tipo `Dizionario` non compila se ne manca una.
2. **Dichiara le tue lingue.** In `src/i18n/index.tsx` sono tre punti: il tipo `Lingua`, l'elenco `lingue` e l'oggetto `dizionari`. Il selettore di Storybook legge l'elenco, e il controllo trova i dizionari da solo. Per togliere una lingua si tolgono le stesse tre voci e il suo dizionario.
3. **Scrivi il glossario prima di tradurre.** È `src/i18n/glossario.md`: i termini del prodotto con una traduzione fissa, e il tono di ogni lingua.
4. **Dai un contesto a ogni chiave.** Il commento sopra la chiave, nel dizionario di partenza, dice dove compare il testo, chi lo legge e quanto può essere lungo. Il nome della chiave dice il ruolo (`azione.salva`), non il contenuto.
5. **Traduci con l'AI, rivedi a mano.** Scrivi solo la lingua di partenza; `npm run check:i18n` elenca le chiavi che mancano nelle altre; l'assistente le traduce con il glossario e i commenti; una persona rivede i testi legali, gli errori critici e il tono. Il prompt è nel capitolo 10.
6. **Non concatenare.** Una frase con un numero è una chiave con una variabile, e il plurale passa da `plurale()`. Date, numeri e valute si formattano con `useFormati()`, mai con `Intl` nella pagina (regola 17). Uno stato nei dati è un codice (`'spedito'`), e il testo viene da una chiave (`stato.spedito`): così filtri e azioni non dipendono dalla lingua.
7. **Cerca i testi rimasti nel codice.** I componenti che ricevono il testo come proprietà sono a posto: `Button`, `Input`, e la notifica di questa appendice. Nel riferimento restano in italiano i testi interni di `ComboBox` ("Nessun risultato." e le etichette dei chip), le storie di `Card`, `Grid`, `Table` e `ComboBox`, ed `example-app/main.tsx`. La schermata `example-app/enterprise.tsx` è già convertita: è il modello da seguire. Sono il debito `testi` di `docs/debiti.md`, a cui rimanda la regola 12 di `CLAUDE.md`. In un sistema che nasce ora conviene chiuderli prima della seconda lingua. Per `ComboBox` servono proprietà nuove: è la segnalazione dell'esercizio del capitolo 10.

Con una sola lingua tieni comunque le chiavi, e lascia un solo dizionario. La seconda lingua sarà un file in più, non una ricerca in ogni schermata.

Le librerie di traduzione (il capitolo 10 presenta i18next e FormatJS) sono dipendenze nuove: si decidono, non si aggiungono di passaggio. Il capitolo elenca i segnali che dicono quando servono.

### Formati, date e fusi orari

La cartella di riferimento separa la lingua dei testi dal formato dell'utente (capitolo 11), salva le date in ISO (capitolo 12) e gli istanti in UTC (capitolo 13). Il codice si copia senza modifiche; le scelte da adattare sono tre:

1. **Le regioni di formato.** L'elenco `regioni` in `src/i18n/formati.ts` dice quali formati l'utente può scegliere. Il selettore Formato di Storybook lo legge.
2. **I fusi di prova.** L'elenco `fusiDemo` in `.storybook/preview.tsx` dice quali fusi prova il catalogo. Mettici quelli dei tuoi utenti, più uno lontano.
3. **Le festività.** I calcoli sui giorni lavorativi ricevono le festività come lista: la lista è dell'applicazione, non del design system.

I controlli sono `check:formati`, `check:date` e `check:fusi`, già dentro `check`. Le regole 17 e le sezioni "Date" e "Fusi orari" di `CLAUDE.md` si copiano come sono.

### I temi

1. **Elenca i ruoli che cambiano**, non i colori. Nel riferimento il tema scuro dichiara dieci ruoli: superfici, testi, bordi e focus. Otto cambiano valore; due bordi restano uguali, ma sono dichiarati perché il loro contrasto sul fondo scuro sia scritto. Le azioni non cambiano.
2. **Scrivi il tema in `tokens.json`**, nel gruppo `themes`. Ogni voce sostituisce un ruolo che esiste già in `semantic`, con un riferimento a un primitivo: mai un valore fisso, mai un altro ruolo. Il tema dichiara in `$extensions` se è chiaro o scuro. La validazione controlla ognuna di queste cose.
3. **Rigenera** con `npm run build:tokens`. La build del riferimento scrive già un blocco `[data-theme="dark"]` in `tokens/tokens.css` e in `tokens/theme.css`: non va estesa.
4. **Controlla il contrasto in ogni tema** con `npm run check:tokens`, che esegue lo script del passo 2. Un ruolo che non passa si corregge nel tema, non nel componente. Se nessun primitivo va bene, se ne propone uno nuovo: nel capitolo 14 è la storia di `color.neutral.800`.
5. **Non toccare i componenti.** Se un componente cambia colore solo dopo una modifica al suo CSS, conteneva un valore fisso o un primitivo. Nel codice non ci sono condizioni sul tema, e con Tailwind non si usa la variante `dark:`: `npm run lint:css` la rifiuta.
6. **Aggiungi una storia scura per componente**, sugli stati più a rischio. Si fissa con `parameters: { tema: 'scuro' }`, come nelle storie del passo 3.
7. **Attiva il tema nell'applicazione.** Il tema è l'attributo `data-theme="dark"` su `<html>` o su un contenitore. L'attributo cambia le variabili, non dipinge niente: il contenitore deve avere `surface.default` come sfondo e `text.default` come colore del testo. Senza, nel tema scuro la pagina prende lo sfondo scuro predefinito del browser: sembra funzionare, ma le card hanno un colore diverso dalla pagina (capitolo 15). Lo script che ricorda la scelta dell'utente è descritto nel capitolo 14, e non è nel repository.

### I marchi

Un marchio in più è una voce in `brands`, non una copia dei componenti. Sostituisce pochi ruoli con primitivi suoi: nel riferimento `marchio-2` cambia `action.primary`, `action.primaryHover` e `focus`. La build lo scrive come blocco `[data-brand="marchio-2"]`.

Tre cose da sapere prima di aggiungerne uno:

- **Dagli il nome vero.** `marchio-2` è un nome da esempio.
- **Se tema e marchio sostituiscono lo stesso ruolo, vince il tema**, anche quando stanno su elementi diversi. Lo garantisce un blocco generato dalla build.
- **Un marchio ha gli stessi valori in ogni tema.** Se un marchio chiede colori diversi nel tema scuro, questo meccanismo non basta: il capitolo 14 spiega il limite e la strada del Resolver.

Con un solo marchio togli `brands` e i primitivi `brand2`: la validazione passa anche senza.

### La densità

Nel capitolo 14 la densità compatta è una proposta, non codice: servirebbero token nuovi e una validazione estesa. Nella cartella di riferimento non c'è niente da copiare. Se ti serve, la proposta del capitolo è il punto di partenza.

### Verifica

- `npm run check:i18n` stampa il numero di chiavi e di lingue, senza errori;
- `npm run check:tokens` valida temi e marchi e controlla i file generati;
- `npm run check:tokens` non trova coppie sotto la soglia fuori dai limiti noti, in nessuna combinazione;
- `npm run check:formati`, `npm run check:date` e `npm run check:fusi` passano;
- nel catalogo i selettori Lingua, Formato, Fuso, Tema e Marchio cambiano le storie senza cambiare i componenti.

Non serve aprire tutte le combinazioni. Il criterio del capitolo 14: si verifica una combinazione quando cambia un ruolo che il componente usa. Per le lingue, guarda le storie `TestoLungo` nella lingua con le parole più lunghe: nel riferimento è il tedesco.

Sulla copia di prova: togliendo il tedesco dai tre punti e dal file dei dizionari, `tsc` e `check:i18n` passano con due lingue, schermata compresa; togliendo `brands` e i primitivi `brand2`, oppure anche `themes`, `tokens/validate.mjs` passa.

Riferimenti: [capitolo 10](10-traduzioni.md) per chiavi, plurali, formati, lingue da destra a sinistra, librerie e traduzione con l'AI; [capitolo 14](14-temi-multi-brand.md) per tema scuro, marchi e densità; [capitolo 15](15-schermate-enterprise.md) per testi e temi in una schermata intera.

## Passo 5: regole e controlli

### Il `CLAUDE.md` completo

Il file del passo 1 cresce insieme al sistema: ogni capitolo del libro chiude con le regole che aggiunge. Alla fine ha queste sezioni, come quello nella radice del repository del libro:

| Sezione | Che cosa contiene |
| --- | --- |
| Indice per argomento | le regole raggruppate per argomento, e quali azioni si chiedono prima |
| Fonti di verità | dove stanno token, componenti, regole d'uso, testi e glossario; quali file sono generati; qual è la versione attiva |
| Regole da rispettare | le regole numerate: token, riuso, varianti, accessibilità, testi, dipendenze, Tailwind, React, storie, traduzioni, temi, marchi, contrasto per tema, schermate e formati |
| Sezioni per argomento | date, fusi orari, responsive, che cosa entra nel design system |
| Come lavorare | che cosa leggere prima di una modifica; come si propone un token; che cosa non fare senza richiesta |
| Esempio | una richiesta, con il codice da fare e quello da non fare |

*Tabella B.5: le sezioni del file di istruzioni.*

Quattro criteri per scriverlo:

- **Ogni regola ha un controllo o un esempio.** "Usa solo token" è verificata da `check:tokens`; "testi chiari" ha l'esempio "Salva", non "OK". Una regola senza l'uno né l'altro viene ignorata. Nel riferimento la regola 15, sul contrasto per tema, ha il suo controllo dal capitolo 17: lo script del passo 2. Le regole responsive invece non ne hanno, e lo dicono.
- **Dice anche quello che non è finito.** La regola 12 rimanda al debito `testi` di `docs/debiti.md`, che elenca i file con i testi ancora in italiano: così l'assistente non li prende per un modello da copiare. La regola 16 nomina i componenti che mancano, e chiede di segnalarli invece di crearli.
- **I percorsi sono veri.** Se il file dice `src/ui/`, la cartella esiste. Un percorso sbagliato fa perdere fiducia in tutto il resto.
- **Corto.** Il dettaglio sta in `docs/regole-d-uso.md` e nei README dei componenti; `CLAUDE.md` li indica.

Il metodo completo, con gli esempi di cosa fare e cosa non fare, è il tema del capitolo 16.

### I controlli

| Comando | Che cosa controlla | Nella cartella di riferimento |
| --- | --- | --- |
| `npm run check:tokens` | token validi, file generati aggiornati, variabili esistenti, nessun colore scritto a mano, contrasto delle coppie di ruoli in ogni tema e marchio | sì |
| `npm run check:i18n` | stesse chiavi e stesse variabili in ogni lingua | sì |
| `npm run check:formati` | nessun `Intl` né codice di lingua fuori dal modulo dei formati; test dei formattatori | sì |
| `npm run check:date` | nessuna forma che sposta il giorno; test delle date ISO | sì |
| `npm run check:fusi` | test dei fusi, dei cambi d'ora e delle ricorrenze | sì |
| `npm run lint:css` | le classi esistono nel tema, nessun valore arbitrario, nessuna variante `dark:` | sì |
| `npm run typecheck` | tipi di componenti, storie e applicazione di prova | sì |
| `npm run build:app` | le pagine dell'applicazione di prova compilano, schermata compresa | sì |
| `npm run build:storybook` | il catalogo si costruisce | sì |

*Tabella B.6: i comandi di controllo e che cosa verificano.*

`npm run check` li esegue in sequenza e si ferma al primo che fallisce. Usalo prima di ogni commit e prima di ogni pubblicazione.

Due cose che `check` non fa:

- **Non esegue le funzioni `play` delle storie.** Girano quando apri la storia nel catalogo. Per eseguirle tutte insieme serve l'addon di Storybook per Vitest, con Vitest e un browser di prova: sono dipendenze nuove, descritte nel capitolo 9.
- **Non confronta l'aspetto.** Un test visivo salva un'immagine di ogni storia e la confronta con la precedente. Il capitolo 17 elenca le scelte da fare prima di aggiungerlo, e lo lascia come decisione aperta.

### La pipeline di integrazione continua

La cartella di riferimento non ha una pipeline. Questo file è **da aggiungere**, ed è un esempio per GitHub Actions: salvalo come `.github/workflows/check.yml`. Non è stato eseguito per questa appendice; i due comandi che lancia sì. I numeri dopo la chiocciola (`@v7`) sono le versioni principali delle due azioni (verificato a dicembre 2026 sulle pagine delle azioni su GitHub): prima di salvarlo, controlla qual è l'ultima. Un'etichetta come `@v7` può essere spostata da chi pubblica l'azione; fissare l'azione all'identificativo completo di un commit è la prassi più sicura. Il repository del libro ha un esempio più ampio, `.github/workflows/check.yml`, con un lavoro per ogni cartella.

```yaml
name: check
on:
  pull_request:
  push:
    branches: [main]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run check
```

Con un altro servizio cambia il file, non i comandi: `npm ci` in un ambiente pulito, poi `npm run check`. La regola da impostare nel servizio è una: una modifica non entra nel ramo principale se `check` fallisce.

Finché la pipeline non c'è, il controllo prima del commit del capitolo 17 copre il lavoro di ogni giorno: copia `.githooks/pre-commit`, togli la riga `node ai/controlla-regole.mjs` (il tuo repository non ha quello script), adatta la cartella in cui esegue `npm run check`, e attivalo con `git config core.hooksPath .githooks`. Si può saltare con `--no-verify`, e per questo non sostituisce la pipeline.

Riferimenti: [capitolo 6](06-dai-token-al-codice.md) per i controlli sui token; [capitolo 7](07-tailwind-css.md) per `lint:css`; [capitolo 9](09-storybook.md) per i quattro livelli di test; [capitolo 10](10-traduzioni.md) per `check:i18n`; [capitolo 14](14-temi-multi-brand.md) per le regole 13, 14 e 15; [capitolo 15](15-schermate-enterprise.md) per la regola 16; [capitolo 16](16-regole-per-ai.md) per le regole; [capitolo 17](17-verifica.md) per test visivi e lista di verifica.

## Passo 6: pubblicare

Tutto questo passo è **da aggiungere**: il `package.json` di riferimento ha `"private": true` e non dichiara che cosa esporre. La configurazione che segue è stata provata su una copia della cartella: il pacchetto si costruisce, si impacchetta e si installa in un'applicazione nuova.

![Dalle sorgenti al pacchetto, e dal codice al catalogo Storybook](images/b-07-pacchetto-e-catalogo.svg)

*Figura B.7: dalle sorgenti al pacchetto, e dal codice al catalogo Storybook.*

### Che cosa entra nel pacchetto

| Contenuto | File | A chi serve |
| --- | --- | --- |
| Componenti compilati, traduttore e dizionari | `dist-lib/index.js` | all'applicazione |
| Tipi | `dist-lib/types/` | a TypeScript e all'AI, che ci legge le proprietà |
| Stili dei componenti | `dist-lib/components.css` | all'applicazione |
| Variabili dei token, con i blocchi di temi e marchi | `tokens/tokens.css` | ai componenti |
| Tema di Tailwind, con gli stessi blocchi | `tokens/theme.css` | alle utility dell'applicazione |
| Token sorgente | `tokens/tokens.json` | all'AI, che ci legge le descrizioni |
| Regole d'uso, soglie di pagina e modello di schermata | `docs/regole-d-uso.md`, `docs/breakpoint.md`, `docs/schermate-enterprise.md` | alle persone e all'AI |
| Glossario | `src/i18n/glossario.md` | a chi traduce i testi dell'applicazione |

*Tabella B.7: il contenuto del pacchetto pubblicato.*

Restano fuori le storie, l'applicazione di prova e gli script, compresi quelli di `docs/`: per questo `files` elenca i documenti uno per uno, invece della cartella.

I dizionari entrano nel pacchetto perché `src/index.ts` esporta `LinguaProvider` e `useTraduttore`. È il meccanismo del capitolo 10, con un limite che qui si vede: il dizionario è uno solo, dentro il design system. I testi di prodotto di un'applicazione vivono nell'applicazione, con le stesse regole. Il `t()` del pacchetto però accetta solo le chiavi del design system: un'applicazione non può aggiungerne. Le serve un dizionario suo, con un traduttore suo. Le strade sono due: copiare `src/i18n/index.tsx` e `controlla.mjs` nell'applicazione, con un file `messaggi.ts` dei testi di prodotto, oppure una libreria. Il capitolo 10 elenca i segnali che dicono quando conviene la seconda.

Nel pacchetto entra anche `src/i18n/glossario.md`: chi traduce i testi dell'applicazione usa gli stessi termini del design system.

### La build della libreria

Vite è già tra le dipendenze e ha una modalità per le librerie: non serve uno strumento nuovo. Crea `vite.lib.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Build della libreria: un file JavaScript e un file CSS con gli stili dei componenti.
// React non entra nel pacchetto: lo porta l'applicazione che installa il design system.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'components' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] },
  },
});
```

I tipi li scrive `tsc`, con una configurazione a parte che esclude le storie. Crea `tsconfig.lib.json`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "declaration": true,
    "emitDeclarationOnly": true,
    "rootDir": "src",
    "outDir": "dist-lib/types"
  },
  "include": ["src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["src/**/*.stories.tsx"]
}
```

Aggiungi `dist-lib/` al `.gitignore`.

### Il `package.json`

Togli `"private": true` e aggiungi questi campi. Il nome è quello deciso in apertura: `@federicovecce/design-system` è il nome scelto per il pacchetto.

```json
{
  "name": "@federicovecce/design-system",
  "version": "1.0.0",
  "files": ["dist-lib", "tokens/tokens.css", "tokens/theme.css", "tokens/tokens.json", "docs/regole-d-uso.md", "docs/breakpoint.md", "docs/schermate-enterprise.md", "src/i18n/glossario.md"],
  "types": "./dist-lib/types/index.d.ts",
  "exports": {
    ".": { "types": "./dist-lib/types/index.d.ts", "import": "./dist-lib/index.js", "default": "./dist-lib/index.js" },
    "./components.css": "./dist-lib/components.css",
    "./tokens.css": "./tokens/tokens.css",
    "./theme.css": "./tokens/theme.css"
  },
  "sideEffects": ["*.css"],
  "peerDependencies": { "react": "^19.0.0", "react-dom": "^19.0.0", "tailwindcss": "^4.0.0" },
  "peerDependenciesMeta": { "tailwindcss": { "optional": true } }
}
```

- `files` dice che cosa entra nel pacchetto. Senza, entrerebbe tutto il repository.
- `exports` dice che cosa si può importare e con quale nome. Tutto il resto è privato: un'applicazione non può importare un file interno, e tu puoi spostarlo senza rompere nessuno.
- `types`, accanto a quello dentro `exports`, serve agli strumenti che non leggono `exports`.
- `peerDependencies` dice che React lo porta l'applicazione. Così non ce ne sono due copie. Tailwind è una dipendenza facoltativa (`peerDependenciesMeta`): serve solo all'applicazione che importa `theme.css`, e chi la usa deve avere la versione 4.

Il pacchetto è **solo ESM**: `dist-lib/index.js` usa `import` ed `export`, e non c'è una versione CommonJS. Va bene per applicazioni con un bundler, come quella con Vite dell'Appendice C. La condizione `"default"` accanto a `"import"` aiuta gli strumenti che non chiedono la condizione `import`, ma non trasforma il file: un ambiente CommonJS, come Jest nella sua configurazione predefinita, non lo carica.

Il pacchetto è anche **per applicazioni client**. I componenti usano lo stato e gli effetti di React, e in un framework con componenti server, come Next.js, il file va segnato con la direttiva `"use client"` in testa: si aggiunge con un'opzione della build di Vite, e il pacchetto del repository non lo fa.

Due scelte sul CSS vanno fatte ora, perché dopo la prima versione cambiarle rompe:

- **Il livello.** Il CSS dei componenti non sta in un `@layer`, quindi vince sulle utility di Tailwind, che stanno nel livello `utilities`. È una scelta: un componente non cambia aspetto per una classe aggiunta da fuori. `className` serve a posizionarlo nella pagina (margini, allineamento in una griglia), non a cambiarne colori o spaziature: per un aspetto diverso serve una variante. Scrivilo nei README dei componenti che accettano `className`, come fanno quelli di `Button` e `Checkbox`.
- **Il prefisso.** Le classi della cartella di riferimento non hanno prefisso, e due collidono con le utility di Tailwind: `.grid` (`display: grid`) e `.table` (`display: table`). In un'applicazione con Tailwind, la classe del componente e la utility diventano una sola regola, decisa dall'ordine dei file. Il pacchetto del repository le ha rinominate in `.ds-grid` e `.ds-table`, con tutto il loro blocco (`ds-grid__item`, `ds-table-wrap`, `ds-table__caption` e le altre): CSS, HTML di esempio, README e i componenti `Grid` e `Table`. Se il tuo sistema servirà più applicazioni, prefissa tutte le classi; se no, almeno quelle che collidono.

E due script:

```json
"build:lib": "vite build -c vite.lib.config.ts && tsc -p tsconfig.lib.json",
"prepack": "npm run build:lib",
"prepublishOnly": "npm run check"
```

`prepack` gira da solo prima di ogni `npm pack` e di ogni `npm publish`: l'archivio contiene sempre una build appena fatta, anche se ti sei dimenticato di lanciarla. `prepublishOnly` gira solo prima di `npm publish`: un pacchetto che non passa i controlli non esce.

### Le istruzioni per le applicazioni

Il `CLAUDE.md` nella radice del repository parla a chi modifica il design system: non entra nel pacchetto, e infatti non è nel campo `files`. A chi usa il sistema serve un file diverso, con percorsi diversi: lo scrive ogni applicazione, nella propria radice, e rimanda ai file del pacchetto installato. Come si scrive è il passo C2 dell'[Appendice C](appendice-c-applicazione.md).

### Controlla prima di pubblicare

```bash
npm run build:lib
```

```bash
npm pack --dry-run
```

Il secondo comando elenca i file che entrerebbero nel pacchetto, senza pubblicare nulla. Sulla copia di prova sono 26 file, 28 kB compressi: i componenti, i tipi (anche quelli dei moduli di formati, date e fusi), i tre file dei token, i documenti di `docs/`, il glossario e `package.json`. Se nell'elenco compaiono le storie, `example-app/` o uno script, correggi `files`.

Leggere l'elenco a occhio trova i file in più, ma non quelli che mancano. Il pacchetto del repository ha un controllo per questo, `scripts/controlla-pacchetto.mjs`, dentro il suo `npm run check` (`check:pacchetto`): esegue la build, chiede a `npm pack --dry-run --json` l'elenco dei file, e verifica che ogni file promesso da `types` ed `exports` ci sia. Un file uscito da `files`, o rinominato dalla build, non dà errori a chi sviluppa il pacchetto: rompe l'import nell'applicazione. Copia lo script nella cartella `scripts/` e aggiungilo a `check`. Lo script funziona anche su Windows, dove `npm` è un file `.cmd`: nella pipeline del repository il pacchetto ha per questo un lavoro anche su Windows. Per controlli più ampi esistono `publint`, che legge il `package.json`, e `@arethetypeswrong/cli`, che prova i tipi nei vari modi di risolvere i moduli: sono dipendenze nuove, da decidere. La prova d'installazione vera resta un'applicazione: nel repository del libro è il lavoro della pipeline che installa il pacchetto nell'applicazione dell'Appendice C ed esegue il suo `npm run check`.

### Il registro

- **Registro pubblico.** Chiunque può installare il pacchetto. Un pacchetto con scope si pubblica con `npm publish --access public`.
- **Registro privato.** Solo chi ha accesso può installarlo. L'indirizzo del registro si scrive nel file `.npmrc` del repository e delle applicazioni, per lo scope scelto. L'indirizzo e le credenziali li fornisce chi gestisce il registro: le credenziali non vanno mai nel repository.

La pubblicazione è un'azione che non si annulla del tutto: una versione pubblicata non si può sovrascrivere. Per questo si fa a mano, o da una pipeline che parte solo da un'etichetta di versione, e mai da un assistente AI senza una richiesta esplicita.

### Versioni e registro delle modifiche

Il numero di versione è una promessa a chi usa il pacchetto. Ha tre parti, e ogni modifica ne fa salire una.

![Tre domande in fila decidono il numero: rompe il codice di chi lo usa, aggiunge qualcosa, oppure corregge](images/b-08-quale-numero-di-versione.svg)

*Figura B.8: tre domande in fila decidono quale parte del numero di versione sale.*

| Modifica | Esempio | Sale |
| --- | --- | --- |
| Rompe il codice di chi lo usa | un componente, una proprietà o un token tolti o rinominati; un valore predefinito cambiato | la prima parte: 1.4.2 diventa 2.0.0 |
| Aggiunge senza rompere | un componente, una variante o un token nuovi | la seconda: 1.4.2 diventa 1.5.0 |
| Corregge senza cambiare il contratto | un errore di focus, un refuso in una descrizione | la terza: 1.4.2 diventa 1.4.3 |

*Tabella B.8: quale parte del numero di versione sale.*

Un caso tipico dei design system: cambiare il valore di un token, per esempio un verde più scuro per `action.primary`. Il codice delle applicazioni non si rompe, ma l'aspetto cambia ovunque. Trattalo come un'aggiunta (seconda parte) e scrivilo in evidenza nel registro delle modifiche.

Il comando che aggiorna il numero e crea l'etichetta Git:

```bash
npm version minor
```

Il registro delle modifiche è il file `CHANGELOG.md`, nella radice. Una voce per versione, scritta per chi usa il sistema:

```markdown
## 1.5.0

### Aggiunto
- Componente `Notifica`, con i toni `informativo` ed `errore`.

### Modificato
- `action.primary` ora punta a `brand.700`: i pulsanti primari sono più scuri.

### Da fare nelle applicazioni
- Niente. Se hai test visivi, le immagini dei pulsanti primari cambiano.
```

L'ultima sezione è la più utile: dice a chi aggiorna che cosa deve fare, anche quando la risposta è "niente".

### Il catalogo

```bash
npm run build:storybook
```

Il risultato è la cartella `storybook-static/`: un sito statico, da pubblicare su qualunque servizio che ospita file. Pubblicalo a ogni versione, allo stesso indirizzo: è il posto dove designer, sviluppatori e chi fa i test guardano i componenti senza installare nulla. Chi ha l'indirizzo vede il catalogo: se i componenti sono riservati, serve un servizio con accesso controllato.

Riferimenti: [capitolo 9](09-storybook.md) per il catalogo; [capitolo 10](10-traduzioni.md) per il confine tra i testi del design system e quelli dell'applicazione; [capitolo 18](18-evoluzione.md) per l'evoluzione del sistema.

## Passo 7: installarlo in una nuova applicazione

Questo passo è stato provato con il pacchetto del passo 6, installato dal file prodotto da `npm pack` in un'applicazione Vite nuova: `tsc` e la build passano.

Il passo dimostra due cose: che il pacchetto si installa, e che il tema arriva. Un'applicazione intera, con più pagine, dati, form, lingue e preferenze, è l'Appendice C.

### Installa

Nell'applicazione, con React, Vite e Tailwind già installati:

```bash
npm install @federicovecce/design-system
```

Il comando funziona se il pacchetto è su un registro. Il repository del libro tiene invece il file prodotto da `npm pack`, nella cartella `pacchetto/`, e l'Appendice C lo installa da lì (`npm install ../pacchetto/federicovecce-design-system-1.1.0.tgz`): serve al libro, che deve funzionare senza un registro. Con più applicazioni il pacchetto si pubblica su un registro, privato (npm con un'organizzazione, GitHub Packages) o pubblico, e lo pubblica la pipeline, non una persona dal suo computer. Sul registro pubblico di npm, da un repository pubblico e da GitHub Actions o GitLab, il pacchetto può portare anche la prova di quale workflow e quale commit l'hanno costruito (*provenance*): la aggiunge `npm publish --provenance`, oppure la pubblicazione attendibile (*trusted publishing*), che non chiede di salvare un token nella pipeline. Con un registro privato, o da un repository privato, questa prova non c'è.

### Importa il tema e gli stili

Nel CSS di ingresso dell'applicazione, per esempio `src/app.css`:

```css
/* Tailwind con il tema del design system: le utility nascono dai token. */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";
```

Nel file di avvio, per esempio `src/main.tsx`, prima dei componenti:

```tsx
import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';
```

I tre file fanno cose diverse: `theme.css` dà a Tailwind i nomi delle utility (`p-md`, `bg-action-primary`), `tokens.css` definisce le variabili che i componenti leggono, `components.css` contiene gli stili dei componenti. Se un componente appare senza stile, manca uno degli ultimi due. I blocchi del tema scuro e dei marchi sono dentro i primi due: non c'è un file in più da importare.

### Una pagina di prova

Il resto di `src/main.tsx`, sotto gli import degli stili: un pulsante primario con il testo preso dal dizionario del design system.

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, LinguaProvider, useTraduttore } from '@federicovecce/design-system';

function Prova() {
  const { t } = useTraduttore();
  return (
    <main className="p-lg">
      <Button variant="primary">{t('azione.salva')}</Button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LinguaProvider lingua="it">
      <Prova />
    </LinguaProvider>
  </StrictMode>,
);
```

Il passo è finito quando il pulsante appare con il colore dell'azione principale del tema, e non con lo stile predefinito del browser, e lo spazio intorno corrisponde a `p-lg`. Se il pulsante ha lo stile giusto ma lo spazio manca, manca `theme.css` in `app.css`. La build non lo segnala: Tailwind ignora in silenzio le classi che non conosce. Per accorgersene serve un controllo delle classi, come `lint:css` del design system, che l'Appendice C porta nell'applicazione (passo C3).

### Che cosa resta fuori

Pagine, dati, form, testi propri dell'applicazione, preferenze, temi di prodotto e il file di istruzioni per l'assistente dell'applicazione non sono in questo passo. Sono nell'Appendice C, passo per passo.

## Mantenerlo nel tempo

### Aggiornare le applicazioni

Ogni applicazione dichiara la versione che usa. L'intervallo predefinito di npm (`^1.4.2`) ammette correzioni e aggiunte, e mai una versione che rompe. Ammettere non è ricevere: la versione installata è quella scritta in `package-lock.json`, e resta quella finché qualcuno non esegue `npm update @federicovecce/design-system`. Un'applicazione che nessuno aggiorna resta ferma anche con l'intervallo giusto.

Per una versione che rompe, la sequenza è questa:

1. **Annuncia prima di togliere.** Nella versione precedente, segna come deprecato ciò che sparirà: nel README del componente, nel registro delle modifiche e, per un token, nella sua `$description`.
2. **Tieni il vecchio e il nuovo insieme** per almeno una versione, quando è possibile.
3. **Scrivi i passi di migrazione** nel registro delle modifiche: che cosa cercare nel codice e con che cosa sostituirlo. Sono istruzioni che si possono dare così come sono a un assistente AI.
4. **Togli**, e fai salire la prima parte del numero.

Prima di cambiare un token esistente, cerca dove è usato: nel design system con una ricerca del nome della variabile, nelle applicazioni chiedendo a chi le mantiene.

### Chi decide che cosa entra

Una richiesta passa per tre domande, in quest'ordine:

1. **Esiste già qualcosa che lo fa?** Spesso sì, con un altro nome. La risposta è un rimando alla documentazione, e forse una descrizione da migliorare.
2. **Serve a più di una schermata?** Se serve una volta sola, resta nell'applicazione, costruito con i token. Un componente entra quando compare in tre schermate con lo stesso comportamento, come dice `CLAUDE.md`; un token o una variante costano meno, e possono entrare prima.
3. **È un token, una variante o un componente?** Il token è la modifica più piccola; il componente nuovo la più grande.

Una proposta ha quattro righe: il problema, con la schermata in cui nasce; che cosa si aggiunge; perché quello che c'è non basta; che cosa cambia per chi già usa il sistema. La cartella di riferimento ha la procedura in `docs/regole-d-uso.md`, nella sezione "Come cambiare il design system".

Un'eccezione, cioè una schermata che per una buona ragione non segue il sistema, non si nasconde: si scrive nel codice con un commento che dice perché e fino a quando. Un'eccezione senza scadenza è una variante non documentata.

### I segnali che il sistema non viene usato

| Segnale | Causa probabile | Che cosa fare |
| --- | --- | --- |
| Colori e misure fissi nelle applicazioni | manca un token, o il controllo non gira nell'applicazione | aggiungi il token; porta `lint:css` nell'applicazione |
| Pulsanti e campi ricreati nelle pagine | il componente non copre un caso, o non si trova | guarda il caso: è una variante da aggiungere o una pagina da correggere |
| L'AI ignora i componenti | l'applicazione non ha il file di istruzioni, o i percorsi sono sbagliati | controlla `CLAUDE.md` e i percorsi che cita |
| Applicazioni ferme a una versione vecchia | l'aggiornamento costa troppo | scrivi meglio i passi di migrazione; rompi meno spesso |
| Le richieste smettono di arrivare | chi sviluppa ha smesso di chiedere e fa da sé | parla con chi sviluppa; guarda che cosa hanno costruito senza il sistema |

*Tabella B.9: segnali che il sistema non viene usato, cause e rimedi.*

L'ultimo è il più serio, ed è l'unico che nessuno script trova.

Riferimenti: [capitolo 18](18-evoluzione.md) per l'evoluzione del sistema senza rompere ciò che esiste.

## Lista di controllo finale

Prima di iniziare:

- [ ] Decisioni scritte: nome, marchio, lingue, temi, applicazioni, registro, responsabile.

Passo 1, il repository:

- [ ] Dipendenze installate, script in `package.json`, struttura creata.
- [ ] Primo `CLAUDE.md` nella radice.

Passo 2, i token:

- [ ] `tokens.json` in formato DTCG, con una `$description` per ogni ruolo.
- [ ] `npm run validate:tokens` e `npm run build:tokens` passano.
- [ ] `tokens/contrast.mjs` non trova coppie sotto la soglia fuori dai limiti noti, in nessun tema e con nessun marchio.

Passo 3, i componenti:

- [ ] Ogni componente ha README, CSS, tipi e una storia per variante e stato, più una nel tema scuro.
- [ ] I testi delle storie sono chiavi, presenti in ogni lingua.
- [ ] Ogni componente si usa da tastiera, con il focus visibile.
- [ ] Il pannello Accessibility non segnala violazioni.
- [ ] L'applicazione di prova usa tutti i componenti, e ha almeno una schermata vera con il suo modello in `docs/`.
- [ ] I documenti dicono quali componenti mancano.

Passo 4, lingue e temi:

- [ ] Lingue dichiarate, glossario scritto, un commento per ogni chiave.
- [ ] `npm run check:i18n` passa; i testi ancora nel codice sono un debito di `docs/debiti.md`, a cui `CLAUDE.md` rimanda.
- [ ] Ogni tema e ogni marchio è nei token, con riferimenti a primitivi.
- [ ] Il contrasto è verificato per ogni tema e per ogni marchio.
- [ ] Nessun componente è stato modificato per un tema.

Passo 5, regole e controlli:

- [ ] `CLAUDE.md` completo, con percorsi veri.
- [ ] `npm run check` passa.
- [ ] La pipeline esegue `npm ci` e `npm run check` a ogni modifica; finché non c'è, il controllo prima del commit è attivo.

Passo 6, pubblicare:

- [ ] `npm run build:lib` passa, `npm pack --dry-run` elenca solo i file previsti, e ogni file promesso da `exports` è nell'archivio.
- [ ] Le classi che collidono con le utility di Tailwind hanno un prefisso; `className` è documentato come posizionamento.
- [ ] Versione e `CHANGELOG.md` aggiornati.
- [ ] Pacchetto pubblicato sul registro scelto; catalogo pubblicato.

Passo 7, la prova di installazione:

- [ ] Il pacchetto è installato; tema, token e stili sono importati.
- [ ] La pagina di prova mostra il pulsante con il colore dell'azione principale del tema.

Manutenzione:

- [ ] C'è un responsabile, e un posto dove arrivano le richieste.
- [ ] Ogni versione che rompe ha i suoi passi di migrazione.
