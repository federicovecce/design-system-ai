# Appendice B: un design system da zero

I capitoli costruiscono il design system un pezzo alla volta, spiegando ogni scelta. Questa appendice fa il percorso inverso: parte da una cartella vuota, copia dalla versione di riferimento quello che è già pronto, e arriva, passo dopo passo, a un design system funzionante, con un catalogo Storybook e un pacchetto installato in una nuova applicazione.

Niente spiegazioni lunghe. Per ogni passo ci sono tre cose: che cosa fare, come verificare che sia fatto, e il rimando al capitolo che lo motiva.

Riferimento: `design-system/capitolo-15/`, la versione attiva dopo il capitolo 15: ha già tre lingue, il tema scuro, un secondo marchio e una schermata di esempio. Questa appendice non introduce una versione nuova del design system. I file e i comandi di quella cartella sono citati con il loro nome. Tutto ciò che in quella cartella non esiste, e che scrivi tu, è segnato con la dicitura **da aggiungere**: il codice è riportato per intero ed è stato provato su una copia della cartella, ma non è nel repository del libro.

![I sette passi, dalla cartella vuota al design system, con la manutenzione in fondo](images/b01-sette-passi.svg)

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

Sullo stack: il libro usa React, TypeScript e Tailwind. I passi 2 e 5, cioè token, regole e controlli, valgono per qualunque stack. Gli altri no: il passo 1 installa React e Storybook per React, il passo 3 scrive componenti React, il passo 6 costruisce una libreria React. Con un altro stack resta l'ordine dei lavori, e cambiano gli strumenti.

### Strumenti

- **Node.js 22.18 o superiore**: è il valore di `engines` nel `package.json` di riferimento;
- **npm**, che arriva con Node;
- **Git** e un editor.

### Che cosa c'è già e che cosa aggiungi

La cartella di riferimento copre i primi quattro passi, tranne due componenti. Il resto si aggiunge, e questa appendice dice come.

| Che cosa | In `design-system/capitolo-15/` | In questa appendice |
| --- | --- | --- |
| Token in formato DTCG, build e controlli | sì, in `tokens/` | passo 2 |
| Controllo automatico dei contrasti | sì: `tokens/contrast.mjs`, dentro `check:tokens` (capitolo 17) | script da copiare o adattare, passo 2 |
| Button, Input, Checkbox, Card, Grid, ComboBox, Table | sì, con storie, in `src/ui/` | passo 3 |
| Dialogo e notifica | no: il capitolo 15 li elenca tra i componenti mancanti | codice da aggiungere, passo 3 |
| Paginazione, segnaposto di caricamento, errore con azione per riprovare | no: mancanti anche nel capitolo 15 | non coperti: vanno proposti (passo 3) |
| Modello di schermata | sì: `docs/schermate-enterprise.md` ed `example-app/enterprise.tsx` (capitolo 15) | passi 3 e 7 |
| Lingue | sì: italiano, inglese e tedesco, in `src/i18n/` (capitolo 10) | passi 3 e 4 |
| Tema scuro e secondo marchio | sì: `themes.dark` e `brands.marchio-2` in `tokens.json` (capitolo 14) | passo 4 |
| Densità compatta | no: nel capitolo 14 resta una proposta | passo 4 |
| Istruzioni per l'AI | sì, `CLAUDE.md` nella radice del repository | modelli nel passo 5 e nel passo 7 |
| Controlli con un solo comando | sì, `npm run check` | passo 5 |
| Pipeline di integrazione continua | no | file da aggiungere, passo 5 |
| Pacchetto pubblicabile | no: `"private": true`, nessun `exports` | configurazione da aggiungere, passo 6 |
| Test di interazione eseguiti in automatico | no: l'addon di Vitest non è installato (capitolo 9) | passo 5 |
| Test visivi | no: il capitolo 17 li lascia come decisione aperta | passo 5 |

Una nota sulla licenza. Il codice del repository del libro è distribuito con la licenza GPL v3 (file `LICENSE`). Se copi gli script nel tuo repository e poi lo distribuisci, valgono i termini di quella licenza. Se il tuo design system deve avere una licenza diversa, usa gli script come esempio e riscrivili.

## Passo 1: il repository

### Crea la cartella

```powershell
mkdir mio-design-system
```

```powershell
cd mio-design-system
```

```powershell
git init
```

```powershell
npm init -y
```

### Installa le dipendenze

Sono le stesse del `package.json` di riferimento, tutte di sviluppo:

```powershell
npm install --save-dev typescript vite react react-dom @types/react @types/react-dom @vitejs/plugin-react tailwindcss @tailwindcss/cli @tailwindcss/vite storybook @storybook/react-vite @storybook/addon-a11y
```

### Completa `package.json`

Apri `package.json`. Metti il nome deciso in apertura, aggiungi `"type": "module"` e `"private": true` (si toglie nel passo 6), poi il blocco `engines` e gli script. Sono gli script della cartella di riferimento, copiati senza modifiche:

```json
{
  "type": "module",
  "private": true,
  "engines": { "node": ">=22.18" },
  "scripts": {
    "validate:tokens": "node tokens/validate.mjs",
    "build:tokens": "node tokens/validate.mjs && node tokens/build.mjs",
    "check:tokens": "node tokens/validate.mjs && node tokens/build.mjs --check && node tokens/usage.mjs",
    "build:css": "tailwindcss -i styles/app.css -o dist/app.css",
    "lint:css": "npm run build:css && node styles/lint.mjs",
    "dev": "vite",
    "build:app": "vite build",
    "storybook": "storybook dev -p 6006",
    "build:storybook": "storybook build -o storybook-static",
    "typecheck": "tsc",
    "check": "npm run check:tokens && npm run check:i18n && npm run lint:css && npm run typecheck && npm run build:app && npm run build:storybook",
    "check:i18n": "node src/i18n/controlla.mjs"
  }
}
```

### Crea la struttura

![Le cartelle del repository di riferimento: CLAUDE.md, tokens, components, src con ui e i18n, docs, example-app, styles e .storybook](images/b02-struttura-repository.svg)

| Cartella o file | Contenuto | Da dove parte |
| --- | --- | --- |
| `tokens/` | `tokens.json` e gli script `lib.mjs`, `validate.mjs`, `build.mjs`, `usage.mjs` | gli script si copiano; `tokens.json` si scrive nel passo 2 |
| `components/` | per ogni componente: `README.md`, CSS, HTML di esempio | vuota, si riempie nel passo 3 |
| `src/ui/` | i componenti React e le storie | vuota, si riempie nel passo 3 |
| `src/i18n/` | `index.tsx` (traduttore e contesto della lingua), `controlla.mjs`, `messaggi.ts`, `glossario.md` | i primi due si copiano; dizionari e glossario partono da quelli di riferimento e si completano nei passi 3 e 4 |
| `src/index.ts` | il solo punto da cui le applicazioni importano | si scrive nel passo 3 |
| `docs/` | `regole-d-uso.md`, `breakpoint.md`, `schermate-enterprise.md` | si copiano e si adattano |
| `example-app/` | due pagine di prova: `index.html` con `main.tsx`, ed `enterprise.html` con `enterprise.tsx` | si scrivono nel passo 3 |
| `styles/` | `app.css` (ingresso di Tailwind) e `lint.mjs` (controllo delle classi) | si copiano |
| `.storybook/` | `main.ts` e `preview.tsx`, con i selettori Lingua, Tema e Marchio | si copiano |
| `tsconfig.json`, `vite.config.ts` | TypeScript e Vite; `vite.config.ts` elenca le pagine da compilare | si copiano |
| `.gitignore`, `.gitattributes` | file esclusi e file generati | si copiano |

Il `.gitignore` di riferimento esclude `node_modules/`, `dist/`, `dist-app/` e `storybook-static/`. Il `.gitattributes` segna i tre file generati dai token, così nei confronti compaiono compressi.

Il `package.json` di riferimento non configura un linter né un formattatore per il codice TypeScript: il controllo del codice è `tsc`, quello delle classi è `styles/lint.mjs`. Se ne vuoi uno, è una dipendenza in più: va decisa e scritta tra le regole, non aggiunta di passaggio (regola 7 di `CLAUDE.md`).

### Scrivi il primo `CLAUDE.md`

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

```powershell
npm run validate:tokens
```

```powershell
npm run build:tokens
```

- `validate:tokens` controlla il file prima della build: tipi ammessi, riferimenti che esistono, colori coerenti, una `$description` per ogni ruolo, nomi CSS non duplicati. Per temi e marchi controlla che ogni sostituzione riguardi un ruolo esistente e punti a un primitivo.
- `build:tokens` valida, poi scrive `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css`.

Il terzo comando, `npm run check:tokens`, verifica anche che i file generati siano aggiornati e che i componenti usino solo variabili esistenti. Legge la cartella `components/`: funziona dal passo 3, quando c'è il primo componente.

![La catena dei token: il file validato, costruito e controllato; sotto, i controlli che girano dentro npm run check](images/b03-pipeline-token-e-controlli.svg)

I file generati non si modificano a mano. Se un controllo fallisce, correggi `tokens.json` o il componente.

### Controlla il contrasto

Nei capitoli 2 e 14 il contrasto è calcolato a mano. Il capitolo 17 ha aggiunto alla cartella di riferimento `tokens/contrast.mjs`, dentro `check:tokens`: ha più coppie di questo, ed elenca le forme dei pulsanti come limiti noti invece di lasciarle fuori. Lo script qui sotto è la versione più corta, **da aggiungere** al tuo design system. Usa le funzioni di `tokens/lib.mjs`, senza dipendenze nuove, e ripete il calcolo per ogni combinazione di marchio e tema. Salvalo come `tokens/contrast.mjs`:

```js
// Controlla il contrasto delle coppie di ruoli che vanno insieme (WCAG 2.2, livello AA),
// in ogni tema e con ogni marchio.
// Uso: node tokens/contrast.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { collectTokens, collectOverrides, indexByPath, resolveValue } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const base = collectTokens(root);

// Primo piano, sfondo e soglia: 4.5 per il testo, 3 per bordi e focus necessari a capire l'interfaccia.
// Le coppie esentate (per esempio il testo di un controllo disabilitato) non stanno in questa lista.
const PAIRS = [
  ['text.onAction', 'action.primary', 4.5],
  ['text.onAction', 'action.primaryHover', 4.5],
  ['text.onAction', 'action.danger', 4.5],
  ['text.onAction', 'action.dangerHover', 4.5],
  ['text.default', 'surface.default', 4.5],
  ['text.secondary', 'surface.default', 4.5],
  ['text.secondary', 'surface.subtle', 4.5],
  ['text.muted', 'surface.default', 4.5],
  ['text.danger', 'surface.default', 4.5],
  ['border.input', 'surface.default', 3],
  // Il campo in sola lettura: bordo del campo sopra la superficie attenuata
  ['border.input', 'surface.subtle', 3],
  ['border.danger', 'surface.default', 3],
  ['focus', 'surface.default', 3],
];

// Ogni combinazione: nessun marchio o un marchio, tema chiaro (i valori di base) o un tema.
// Le sostituzioni del tema si applicano dopo quelle del marchio: sullo stesso ruolo vince il tema.
const brands = [{ name: 'predefinito', tokens: [] }, ...collectOverrides(root, 'brands')];
const themes = [{ name: 'chiaro', tokens: [] }, ...collectOverrides(root, 'themes')];

// Luminanza relativa di un colore sRGB, dai componenti tra 0 e 1.
function luminance(byPath, path) {
  const { components } = resolveValue(byPath, `semantic.color.${path}`);
  const [r, g, b] = components.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

let failed = 0;
let checked = 0;
for (const brand of brands) {
  for (const theme of themes) {
    const byPath = indexByPath([...base, ...brand.tokens, ...theme.tokens]);
    console.log(`\nMarchio ${brand.name}, tema ${theme.name}`);
    for (const [fg, bg, min] of PAIRS) {
      const [hi, lo] = [luminance(byPath, fg), luminance(byPath, bg)].sort((a, b) => b - a);
      const ratio = (hi + 0.05) / (lo + 0.05);
      const ok = ratio >= min;
      checked++;
      if (!ok) failed++;
      console.log(`${ok ? 'passa    ' : 'NON PASSA'} ${ratio.toFixed(2)}:1 (soglia ${min}:1)  ${fg} su ${bg}`);
    }
  }
}

if (failed) {
  console.error(`\n${failed} coppie sotto la soglia: correggi il ruolo in tokens.json, nel tema o nel marchio, non il componente.`);
  process.exit(1);
}
console.log(`\nContrasto: ${checked} coppie sopra la soglia, in ${brands.length * themes.length} combinazioni di marchio e tema.`);
```

Aggiungi lo script a `package.json` e mettilo dentro `check`, dopo `check:tokens`:

```json
"check:contrast": "node tokens/contrast.mjs"
```

Sui token di riferimento lo script stampa 52 coppie sopra la soglia: tredici per ognuna delle quattro combinazioni di marchio e tema. I rapporti sono quelli dei capitoli 2 e 14: 5,83:1 per il testo bianco su `action.primary`, 6,45:1 per `text.danger` sul fondo scuro, 3,07:1 per il bordo del campo in sola lettura nel tema scuro, 7,38:1 per il testo bianco sul colore del secondo marchio.

La lista `PAIRS` è la parte da tenere aggiornata: ogni volta che un componente accosta due ruoli nuovi, la coppia entra nella lista. Un tema o un marchio nuovo entra nel controllo da solo.

Tre casi restano fuori dalla lista:

- il testo dei controlli disabilitati, che le WCAG esentano (capitolo 2);
- il bordo `border.default`, che non è necessario a riconoscere il pulsante (capitolo 2);
- la forma dei pulsanti e del riquadro della casella selezionata contro il fondo. Nel tema scuro di riferimento è vicina ai 3 a 1 o sotto, e si regge sul testo o sulla spunta: è un limite dichiarato nei capitoli 14 e 15. Con quelle coppie nella lista, lo script fallirebbe sui token di riferimento.

### Verifica

- `npm run validate:tokens` stampa il numero dei token validi;
- `npm run build:tokens` scrive i tre file generati;
- `node tokens/contrast.mjs` termina senza coppie sotto la soglia.

Riferimenti: [capitolo 2](02-token-di-design.md) per primitivi, ruoli, nomi e contrasto; [capitolo 14](14-temi-multi-brand.md) per il contrasto nel tema scuro; [appendice A](appendice-a-dtcg.md) per il formato, tipo per tipo; [capitolo 5](05-responsive.md) per le unità e le soglie; [capitolo 6](06-dai-token-al-codice.md) per la build e i file generati; [capitolo 7](07-tailwind-css.md) per il tema di Tailwind.

## Passo 3: i componenti

### L'ordine

Costruisci un componente alla volta, in quest'ordine: i primi servono agli ultimi. I primi sette sono nella cartella di riferimento: per ciascuno copia il file in `src/ui/`, le sue storie e la sua cartella in `components/`, poi adattalo ai tuoi token. Gli ultimi due li scrivi con il codice di questa appendice.

![I nove componenti in ordine. Verdi: presenti nella cartella di riferimento, con il capitolo che li spiega. Tratteggiati: dialogo e notifica, con il codice in questa appendice](images/b04-ordine-componenti.svg)

| Componente | Nome React | Dove si spiega |
| --- | --- | --- |
| Pulsante | `Button` | capitoli 3 e 8 |
| Campo | `Input` | capitoli 3 e 8 |
| Casella di spunta | `Checkbox` | capitolo 15 |
| Card | `Card` | capitoli 3 e 8 |
| Griglia | `Grid` | capitoli 4 e 8 |
| Combo box | `ComboBox` | capitoli 4 e 8 |
| Tabella | `Table` | capitoli 4, 8 e 15 |
| Dialogo | `Dialog` | questa appendice |
| Notifica | `Notice` | questa appendice |

### Le quattro parti di un componente

1. **CSS e README** in `components/<nome>/`, più una pagina HTML di esempio dove un esempio statico basta. Il `README.md` dice quando usare il componente, quali varianti e stati ha, e le regole. Il CSS usa solo variabili di `tokens.css`. L'HTML mostra le varianti senza React: nel riferimento lo hanno i componenti dei capitoli 3 e 4, non `Checkbox`, che ha uno stato impostabile solo dal codice. Anche dialogo e notifica ne fanno a meno: il primo si apre con `showModal()`, la seconda ha senso solo quando il testo cambia. I loro esempi sono le storie.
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

Prima o poi un componente ha bisogno di un valore che i token non hanno. Il dialogo ne chiede due: una larghezza massima, e un colore per il velo che copre la pagina. La procedura è sempre la stessa: non scrivere il valore nel CSS, proponi il token, e dopo la conferma aggiungilo a `tokens.json` con la sua descrizione.

Il primo va nel gruppo `layout`:

```json
"dialog": {
  "max": {
    "$value": { "value": 30, "unit": "rem" },
    "$type": "dimension",
    "$description": "Larghezza massima di una finestra di dialogo. Oltre questa larghezza le righe di testo diventano troppo lunghe da leggere."
  }
}
```

Il secondo è un ruolo nuovo, in `semantic.color.surface`:

```json
"overlay": {
  "$value": "{color.neutral.900}",
  "$type": "color",
  "$description": "Velo sopra la pagina quando è aperta una finestra di dialogo. Si usa con opacità. Resta scuro in ogni tema: nessun tema lo sostituisce."
}
```

Perché un ruolo nuovo, e non uno esistente? Il candidato più vicino è `text.default`, scuro nel tema chiaro. Ma nel tema scuro diventa quasi bianco, e il velo schiarirebbe la pagina invece di scurirla. È l'errore tipico del capitolo 14 visto dal lato dei ruoli: un ruolo si sceglie per quello che significa, non per il colore che ha oggi.

Dopo `npm run build:tokens` esistono le variabili `--layout-dialog-max` e `--color-surface-overlay`.

### Il dialogo (da aggiungere)

Il dialogo chiede una decisione e blocca il resto della pagina. Si usa per le conferme delle azioni distruttive, non per i messaggi.

Nel capitolo 15 la conferma è una card dentro la pagina, perché il sistema non ha un dialogo. La card ha un prezzo, che il capitolo dichiara: il resto della pagina resta attivo, e la pagina deve chiudere la card da sola quando la selezione si svuota. Il dialogo toglie quel lavoro. `docs/schermate-enterprise.md` lo elenca tra i componenti mancanti, da proporre: in questa appendice la proposta è accettata, e il componente segue le regole della card.

![A sinistra il dialogo: titolo, testo con il conteggio, azioni, con il focus sulla conferma. A destra la notifica nelle due varianti, che resta nella pagina](images/b05-dialogo-e-notifica.svg)

Si costruisce sull'elemento nativo `<dialog>`. Aperto con `showModal()`, il browser fa tre cose che altrimenti andrebbero scritte a mano: tiene il focus dentro la finestra, la chiude con Esc, e alla chiusura riporta il focus sul pulsante che l'aveva aperta.

`components/dialog/dialog.css`:

```css
/*
 * Componente: Dialog (finestra di dialogo modale, sull'elemento nativo <dialog>).
 * Colori: solo token semantici da tokens.css. Spaziature, raggi e tipografia: token di scala.
 * Stati: chiusa, aperta. Il focus e il tasto Esc sono gestiti dal browser.
 */
/* margin: auto la tiene al centro: il reset di Tailwind azzera il margine del browser */
.dialog {
  margin: auto;
  /* Mai più larga dello schermo: resta un margine ai lati */
  width: calc(100% - 2 * var(--space-lg));
  max-width: var(--layout-dialog-max);
  padding: var(--space-lg);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background-color: var(--color-surface-default);
  color: var(--color-text-secondary);
  font-family: var(--font-family-sans);
  font-size: var(--font-size-md);
  line-height: var(--line-height-body);
}

/* Il velo sopra la pagina: un ruolo che resta scuro in ogni tema, reso trasparente */
.dialog::backdrop {
  background-color: var(--color-surface-overlay);
  opacity: 0.5;
}

.dialog__title {
  margin: 0;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-default);
}

.dialog__body {
  margin-top: var(--space-sm);
}

/* Le azioni stanno in fondo, allineate alla fine della riga */
.dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
}
```

`src/ui/Dialog.tsx`:

```tsx
import { useEffect, useId, useRef, type ReactNode } from 'react';
import '../../components/dialog/dialog.css';

type DialogProps = {
  open: boolean;
  title: string;
  // Il testo sotto il titolo: lo screen reader lo legge all'apertura, insieme al titolo
  children: ReactNode;
  // I pulsanti della finestra. Il primo riceve il focus all'apertura.
  actions: ReactNode;
  // Chiamata quando la finestra si chiude, anche con il tasto Esc
  onClose: () => void;
};

// showModal() blocca la pagina sotto, tiene il focus dentro la finestra e la chiude con Esc.
// Alla chiusura il browser riporta il focus sul pulsante che l'aveva aperta, se esiste ancora.
export function Dialog({ open, title, children, actions, onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} aria-describedby={bodyId} onClose={onClose}>
      <h2 className="dialog__title" id={titleId}>
        {title}
      </h2>
      <div className="dialog__body" id={bodyId}>
        {children}
      </div>
      <div className="dialog__actions">{actions}</div>
    </dialog>
  );
}
```

Le scelte da scrivere nel README del componente vengono dal modello del capitolo 15:

- **Il titolo è una domanda, il testo dice quanti elementi e che cosa succede.** "Verranno eliminati 3 ordini selezionati. L'azione non si può annullare."
- **Il pulsante di conferma dice che cosa fa**: "Elimina 3 ordini", non "Sì". È `danger`, mai `primary`.
- **Il primo pulsante riceve il focus.** Lo decide il browser. Nel modello del capitolo 15 il focus va sulla conferma, e qui la conferma è il primo pulsante. Se preferisci che un Invio premuto due volte non elimini nulla, metti prima "Annulla": è una scelta da scrivere nel README e da tenere uguale in tutte le schermate.
- **Il testo viene letto all'apertura.** `aria-describedby` collega la finestra al testo, come nella card del capitolo 15: senza, lo screen reader leggerebbe il titolo e il pulsante, e l'avviso resterebbe un paragrafo mai letto.
- **Dopo la conferma il focus è compito della pagina.** Alla chiusura il browser lo riporta sul pulsante che ha aperto la finestra. Se quel pulsante è sparito o si è disabilitato, la pagina porta il focus sul titolo dell'elenco: mai sul `body`.
- **Nessun testo suo.** Titolo, testo e pulsanti arrivano come proprietà, già tradotti: il componente non ha frasi predefinite da tradurre.
- **Nessuna variante.** Il dialogo ha un solo aspetto. Se serve un pannello laterale o una finestra a tutto schermo, è un componente diverso, da proporre.

Il file `components/dialog/README.md`, per intero:

```markdown
# Dialog

Finestra di dialogo modale: chiede una decisione e blocca il resto della pagina finché non arriva.

## Quando usarla

- Per confermare un'azione distruttiva: eliminare, annullare un ordine.

Non usarla per dire che cosa è successo: per quello c'è `Notice`. Non usarla per un form lungo o per un pannello di dettaglio: sono componenti diversi, da proporre.

## Anatomia

1. **Finestra** (`dialog.dialog`): l'elemento nativo, aperto con `showModal()`.
2. **Titolo** (`.dialog__title`): una domanda. Dà il nome alla finestra (`aria-labelledby`).
3. **Testo** (`.dialog__body`): quanti elementi e che cosa succede. Viene letto all'apertura (`aria-describedby`).
4. **Azioni** (`.dialog__actions`): prima la conferma, poi "Annulla".

## Stati

| Stato | Come si riconosce | Note |
|---|---|---|
| Chiusa | non si vede | la proprietà `open` è `false` |
| Aperta | finestra al centro, velo sulla pagina | il focus va sul primo pulsante; Esc la chiude |

Nessuna variante.

## Regole

- **Il pulsante di conferma dice che cosa fa**: "Elimina 3 ordini", non "Sì". È `danger`, mai `primary`.
- **La conferma è il primo pulsante**, e riceve il focus. Vale per tutte le schermate.
- **Titolo, testo e pulsanti arrivano già tradotti.** Il componente non ha testi suoi.
- **`onClose` è obbligatoria**: la finestra si chiude anche con Esc, e la pagina deve saperlo.
- **Dopo la conferma il focus è compito della pagina**, se il pulsante che ha aperto la finestra è sparito o disabilitato.
- **Limite noto.** Nel tema scuro la finestra ha lo stesso colore della pagina, e si distingue per il bordo e per il velo.

## Storie

`src/ui/Dialog.stories.tsx`: aperta, chiusa, un solo ordine, schermo stretto, tema scuro. I testi sono chiavi di `src/i18n/messaggi.ts`.
```

I testi delle storie sono chiavi. Quelle della conferma esistono già in `src/i18n/messaggi.ts`: sono le chiavi `elenco.*` della schermata del capitolo 15, con i plurali per i conteggi. Ne serve una sola nuova, per il messaggio di errore della notifica. In italiano, con il commento che dà il contesto:

```ts
  // Messaggio di errore nella regione di stato: dice che cosa non è successo e che cosa fare.
  'elenco.eliminaErrore': "L'eliminazione non è riuscita. Controlla la connessione e riprova.",
```

In inglese e in tedesco, con la forma di cortesia che chiede il glossario:

```ts
  'elenco.eliminaErrore': 'The deletion failed. Check your connection and try again.',
```

```ts
  'elenco.eliminaErrore': 'Das Löschen ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
```

Le due traduzioni passano `npm run check:i18n`, ma non le ha riviste una persona madrelingua: è il passo che il capitolo 10 lascia a chi parla la lingua.

Le storie usano un wrapper, come quelle di `Button` e di `Checkbox`: traduce le chiavi e tiene lo stato aperto o chiuso, come farebbe l'applicazione. Il componente `Dialog` non cambia. `src/ui/Dialog.stories.tsx`:

```tsx
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { useTraduttore } from '../i18n';

type Argomenti = {
  // Quanti ordini sono selezionati: decide la forma del plurale
  n: number;
  iniziale: boolean;
};

// Wrapper di storia. La finestra vive con il suo stato, come nell'applicazione: un pulsante la apre,
// la conferma, Annulla e il tasto Esc la chiudono. I testi sono le chiavi della conferma del capitolo 15.
function DialogoTradotto({ n, iniziale }: Argomenti) {
  const { t, plurale } = useTraduttore();
  const [aperta, setAperta] = useState(iniziale);
  const chiudi = () => setAperta(false);
  return (
    <>
      <Button variant="danger" onClick={() => setAperta(true)}>
        {t('elenco.eliminaSelezionati', { n })}
      </Button>
      <Dialog
        open={aperta}
        title={t('elenco.confermaTitolo')}
        onClose={chiudi}
        actions={
          <>
            <Button variant="danger" onClick={chiudi}>
              {plurale('elenco.confermaElimina', n)}
            </Button>
            <Button variant="secondary" onClick={chiudi}>
              {t('azione.annulla')}
            </Button>
          </>
        }
      >
        {plurale('elenco.confermaTesto', n)}
      </Dialog>
    </>
  );
}

const meta = {
  title: 'Componenti/Dialog',
  component: DialogoTradotto,
  args: { n: 3, iniziale: true },
  argTypes: {
    n: { control: 'number' },
    iniziale: { control: 'boolean' },
  },
} satisfies Meta<typeof DialogoTradotto>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Aperta: Story = {};

export const Chiusa: Story = { args: { iniziale: false } };

// Un solo ordine: testo e pulsante usano la forma singolare.
export const UnSoloOrdine: Story = { args: { n: 1 } };

// Schermo stretto: la finestra lascia un margine ai lati e i pulsanti vanno a capo. Da guardare in tedesco.
export const SchermoStretto: Story = { globals: { viewport: { value: 'stretta' } } };

// Tema scuro: la finestra legge gli stessi ruoli, con i valori del tema.
export const TemaScuro: Story = { parameters: { tema: 'scuro' } };
```

La storia `TemaScuro` non contiene nulla che riguardi i colori: fissa il tema con `parameters`, e il decoratore di `.storybook/preview.tsx` mette l'attributo `data-theme` sul contenitore. `SchermoStretto` usa la larghezza di 360 px del selettore Viewport: lì i due pulsanti vanno a capo.

### La notifica (da aggiungere)

La notifica dice che cosa è successo e non chiede nulla. Resta nella pagina: non è un riquadro che compare e sparisce dopo qualche secondo. Un messaggio a tempo non è accessibile da solo, perché chi usa uno screen reader può non arrivarci in tempo.

È la regione di stato del capitolo 15, `<p role="status">`, diventata componente: stesso comportamento, con un aspetto e una variante per gli errori. Lo screen reader la annuncia quando il testo cambia. Per questo esiste sempre nella pagina, anche vuota: una regione creata insieme al testo spesso non viene annunciata.

Ne eredita anche il limite. Due esiti uguali di seguito producono lo stesso testo, e il secondo non viene letto. Non è la notifica temporanea (toast) che il capitolo 15 elenca tra i componenti mancanti, e non la sostituisce.

`components/notice/notice.css`:

```css
/*
 * Componente: Notice (messaggio che resta nella pagina e viene annunciato dallo screen reader).
 * Colori: solo token semantici da tokens.css. Spaziature, raggi e tipografia: token di scala.
 * Varianti: neutral, danger. Nessuno stato interattivo.
 */
.notice {
  margin: 0;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background-color: var(--color-surface-default);
  color: var(--color-text-default);
  font-family: var(--font-family-sans);
  font-size: var(--font-size-md);
  line-height: var(--line-height-body);
}

.notice--danger {
  border-color: var(--color-border-danger);
  color: var(--color-text-danger);
}

/* Senza testo la regione resta nella pagina, ma non occupa spazio */
.notice:empty {
  padding: 0;
  border: 0;
}
```

`src/ui/Notice.tsx`:

```tsx
import type { ReactNode } from 'react';
import '../../components/notice/notice.css';

export type NoticeTone = 'neutral' | 'danger';

type NoticeProps = {
  tone?: NoticeTone;
  // Senza testo la regione resta nella pagina, vuota: così lo screen reader annuncia il testo quando arriva
  children?: ReactNode;
};

// neutral conferma un'azione (role="status", annunciato senza interrompere);
// danger segnala un problema (role="alert", annunciato subito).
export function Notice({ tone = 'neutral', children }: NoticeProps) {
  const classes = ['notice', `notice--${tone}`].join(' ');
  return (
    <p className={classes} role={tone === 'danger' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
```

`src/ui/Notice.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notice, type NoticeTone } from './Notice';
import { useTraduttore } from '../i18n';

type Argomenti = {
  tone: NoticeTone;
  // Quanti ordini ha toccato l'azione. Con zero la regione resta vuota.
  n: number;
};

// Wrapper di storia: sceglie la chiave dal tono e passa il testo al componente Notice, che non cambia.
function NotificaTradotta({ tone, n }: Argomenti) {
  const { t, plurale } = useTraduttore();
  if (n === 0) return <Notice tone={tone} />;
  return <Notice tone={tone}>{tone === 'danger' ? t('elenco.eliminaErrore') : plurale('elenco.eliminati', n)}</Notice>;
}

const meta = {
  title: 'Componenti/Notice',
  component: NotificaTradotta,
  args: { tone: 'neutral', n: 3 },
  argTypes: {
    tone: { control: 'inline-radio', options: ['neutral', 'danger'] },
    n: { control: 'number' },
  },
} satisfies Meta<typeof NotificaTradotta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutra: Story = {};

// Il testo dell'errore è il più lungo: va a capo dentro il riquadro, in ogni lingua.
export const Errore: Story = { args: { tone: 'danger' } };

// Senza testo la regione esiste ma non si vede.
export const Vuota: Story = { args: { n: 0 } };

// Tema scuro: le due varianti insieme. Il rosso del testo viene dal tema.
export const TemaScuro: Story = {
  parameters: { tema: 'scuro' },
  render: (args) => (
    <div className="flex flex-col gap-sm">
      <NotificaTradotta tone="neutral" n={args.n} />
      <NotificaTradotta tone="danger" n={args.n} />
    </div>
  ),
};
```

Il file `components/notice/README.md`, per intero:

```markdown
# Notice

Messaggio che resta nella pagina e dice che cosa è successo. Lo screen reader lo annuncia quando il testo cambia.

## Quando usarla

- Per l'esito di un'azione: "3 ordini eliminati."
- Per un errore che riguarda la pagina, non un campo: "L'eliminazione non è riuscita."

Non usarla per chiedere una decisione: per quello c'è `Dialog`. Non usarla per l'errore di un campo: lo mostra `Input`. Non è una notifica temporanea (toast): non sparisce da sola.

## Varianti

| Variante | Aspetto | Ruolo |
|---|---|---|
| `neutral` | bordo e testo normali | `role="status"`: annunciata senza interrompere |
| `danger` | bordo e testo di pericolo | `role="alert"`: annunciata subito |

Nessuno stato interattivo. Senza testo la regione resta nella pagina e non occupa spazio.

## Regole

- **La regione esiste sempre**, anche vuota: mettila nella pagina dall'inizio e cambia solo il testo.
- **Una regione per variante.** Non cambiare `tone` a una regione che ha già un testo: cambia anche il ruolo, e l'annuncio non è garantito.
- **Il testo arriva già tradotto**, con il plurale giusto. Il componente non ha testi suoi.
- **Un errore dice che cosa non è successo e che cosa fare.**
- **Limite noto.** Due testi uguali di seguito non vengono riannunciati.

## Storie

`src/ui/Notice.stories.tsx`: neutra, errore, vuota, tema scuro. I testi sono chiavi di `src/i18n/messaggi.ts`.
```

Le varianti sono due perché i token di riferimento hanno due ruoli adatti: il testo normale e `text.danger`. Una variante di successo chiede un colore che non c'è: è la prova "aggiungi un colore di successo" del capitolo 2, e segue la procedura del token che non c'è.

Poi le due righe in `src/index.ts`, accanto agli altri componenti:

```ts
export { Dialog } from './ui/Dialog';
export { Notice, type NoticeTone } from './ui/Notice';
```

Infine la documentazione, che è parte del componente. `docs/schermate-enterprise.md` dice ancora che la conferma è una `Card` e che i messaggi sono un `<p role="status">`. Con i due componenti nuovi vanno aggiornate tre cose: la riga "Conferma" e la riga "Messaggi" della tabella dei componenti, e l'elenco dei componenti mancanti, da cui esce la finestra di dialogo. La notifica temporanea resta nell'elenco.

Va aggiornata anche la regola 16 di `CLAUDE.md`. Oggi nomina "il messaggio di notifica" tra i componenti che mancano, e chiede di segnalarlo e di non crearlo: un assistente che la legge rifiuterebbe di usare `Notice`. Dopo la modifica nomina solo la paginazione, il segnaposto di caricamento e la notifica temporanea, e dice che le conferme usano `Dialog` e gli esiti `Notice`. Una regola rimasta indietro rispetto al codice è peggio di una regola che manca.

### Quando fermarsi

L'insieme minimo dipende dalla prima applicazione:

- **un sito con un form**: pulsante, campo, card;
- **un'applicazione con dati**: aggiungi griglia, combo box, tabella e casella di spunta, che seleziona le righe;
- **un'applicazione che modifica o elimina dati**: aggiungi dialogo e notifica.

Paginazione, segnaposto di caricamento e messaggio di errore con un'azione per riprovare non sono in questa appendice né nella cartella di riferimento. Servono appena i dati arrivano da un server. Si aggiungono con la stessa procedura: proposta, token, le quattro parti, storie. Fino ad allora la regola 16 di `CLAUDE.md` chiede che ogni schermata dichiari quali stati non gestisce.

Ogni componente in più è codice da mantenere in ogni lingua e in ogni tema. Aggiungine uno quando due schermate ne hanno bisogno, non prima.

### L'applicazione di prova

Scrivi due pagine. La prima, `example-app/index.html` con `main.tsx`, usa tutti i componenti, come quella di riferimento. La seconda è una schermata vera: nel riferimento è `example-app/enterprise.html` con `enterprise.tsx`, l'elenco degli ordini del capitolo 15, con filtri, selezione, azioni di gruppo e pannello di dettaglio. Servono a due cose: mostrano i componenti insieme, e `npm run build:app` fallisce se un componente non compila in una pagina vera.

Ogni pagina HTML va elencata in `vite.config.ts`, alla voce `rollupOptions.input`: una pagina senza voce funziona in sviluppo e manca nella build.

La schermata è anche un modello: `docs/schermate-enterprise.md` dice quali componenti usa, in che ordine, con quali stati, e i casi da evitare. È il testo che l'assistente legge prima di scrivere la schermata successiva.

### Verifica

```powershell
npm run check
```

```powershell
npm run storybook
```

Il primo comando esegue tutti i controlli. Il secondo apre il catalogo su `http://localhost:6006`: per ogni storia, prova la tastiera a mano e guarda il pannello Accessibility.

Sulla copia di prova, con dialogo e notifica aggiunti:

- `npm run check` passa, con 54 token e 55 chiavi in tre lingue;
- le nove storie nuove non hanno violazioni nel pannello Accessibility, comprese le due nel tema scuro e quella a 360 px in tedesco;
- il dialogo porta il focus sulla conferma, "Elimina 3 ordini"; il tasto Esc lo chiude e riporta il focus su "Elimina i selezionati (3)"; titolo e testo sono collegati alla finestra con `aria-labelledby` e `aria-describedby`;
- a 360 px in tedesco i due pulsanti vanno a capo dentro la finestra;
- nel tema scuro il velo resta scuro e attenua la pagina. C'è un limite: `surface.overlay` e il fondo scuro sono lo stesso primitivo, `neutral.900`, quindi la finestra ha il colore della pagina che copre e si distingue per il bordo. Per staccarla di più servirebbe un ruolo di superficie rialzata, che i token non hanno: è una proposta, non una correzione da fare nel CSS.

Riferimenti: [capitolo 3](03-componenti-base.md) per pulsante, campo e card; [capitolo 4](04-componenti-avanzati.md) per griglia, combo box e tabella; [capitolo 8](08-componenti-react.md) per i tipi e l'applicazione di esempio; [capitolo 9](09-storybook.md) per le storie; [capitolo 10](10-traduzioni.md) per le chiavi e il wrapper delle storie; [capitolo 14](14-temi-multi-brand.md) per le storie nel tema scuro; [capitolo 15](15-schermate-enterprise.md) per la casella di spunta, il modello di conferma, la regione di stato e i componenti mancanti.

## Passo 4: lingue e temi

Lingue e temi toccano tutti i componenti. Per questo il meccanismo c'è dal primo giorno: la cartella di riferimento lo contiene già, e nel passo 3 le storie lo usano. In questo passo lo adatti alle tue scelte: le tue lingue, il tuo tema scuro, i tuoi marchi. Il codice è spiegato nei capitoli 10 e 14; qui c'è l'ordine dei lavori.

![Tre lingue per due temi: tre celle da aprire sempre nel catalogo, le altre solo quando cambia un ruolo o un testo](images/b06-lingue-e-temi-in-storybook.svg)

### Le lingue

1. **Scegli la lingua di partenza.** È l'unica che una persona scrive a mano. Nel riferimento è l'italiano: il dizionario `it` di `src/i18n/messaggi.ts`. Le altre lingue hanno le stesse chiavi, e il tipo `Dizionario` non compila se ne manca una.
2. **Dichiara le tue lingue.** In `src/i18n/index.tsx` sono tre punti: il tipo `Lingua`, l'elenco `lingue` e l'oggetto `dizionari`. Il selettore di Storybook legge l'elenco, e il controllo trova i dizionari da solo. Per togliere una lingua si tolgono le stesse tre voci e il suo dizionario.
3. **Scrivi il glossario prima di tradurre.** È `src/i18n/glossario.md`: i termini del prodotto con una traduzione fissa, e il tono di ogni lingua.
4. **Dai un contesto a ogni chiave.** Il commento sopra la chiave, nel dizionario di partenza, dice dove compare il testo, chi lo legge e quanto può essere lungo. Il nome della chiave dice il ruolo (`azione.salva`), non il contenuto.
5. **Traduci con l'AI, rivedi a mano.** Scrivi solo la lingua di partenza; `npm run check:i18n` elenca le chiavi che mancano nelle altre; l'assistente le traduce con il glossario e i commenti; una persona rivede i testi legali, gli errori critici e il tono. Il prompt è nel capitolo 10.
6. **Non concatenare.** Una frase con un numero è una chiave con una variabile, e il plurale passa da `plurale()`. Date, numeri e valute si formattano con `Intl`. Uno stato nei dati è un codice (`'spedito'`), e il testo viene da una chiave (`stato.spedito`): così filtri e azioni non dipendono dalla lingua.
7. **Cerca i testi rimasti nel codice.** I componenti che ricevono il testo come proprietà sono a posto: `Button`, `Input`, e il dialogo e la notifica di questa appendice. Nel riferimento restano in italiano i testi interni di `ComboBox` ("Nessun risultato." e le etichette dei chip), la lingua di ordinamento di `Table`, le storie di `Card`, `Grid`, `Table` e `ComboBox`, ed `example-app/main.tsx`. La schermata `example-app/enterprise.tsx` è già convertita: è il modello da seguire. La regola 12 di `CLAUDE.md` li elenca come non ancora convertiti. In un sistema che nasce ora conviene chiuderli prima della seconda lingua. Per `ComboBox` servono proprietà nuove: è la segnalazione dell'esercizio del capitolo 10.

Con una sola lingua tieni comunque le chiavi, e lascia un solo dizionario. La seconda lingua sarà un file in più, non una ricerca in ogni schermata.

Le librerie di traduzione (il capitolo 10 presenta i18next e FormatJS) sono dipendenze nuove: si decidono, non si aggiungono di passaggio. Il capitolo elenca i segnali che dicono quando servono.

### I temi

1. **Elenca i ruoli che cambiano**, non i colori. Nel riferimento il tema scuro dichiara dieci ruoli: superfici, testi, bordi e focus. Otto cambiano valore; due bordi restano uguali, ma sono dichiarati perché il loro contrasto sul fondo scuro sia scritto. Le azioni non cambiano.
2. **Scrivi il tema in `tokens.json`**, nel gruppo `themes`. Ogni voce sostituisce un ruolo che esiste già in `semantic`, con un riferimento a un primitivo: mai un valore fisso, mai un altro ruolo. Il tema dichiara in `$extensions` se è chiaro o scuro. La validazione controlla ognuna di queste cose.
3. **Rigenera** con `npm run build:tokens`. La build del riferimento scrive già un blocco `[data-theme="dark"]` in `tokens/tokens.css` e in `tokens/theme.css`: non va estesa.
4. **Controlla il contrasto in ogni tema** con `npm run check:contrast`, lo script del passo 2. Un ruolo che non passa si corregge nel tema, non nel componente. Se nessun primitivo va bene, se ne propone uno nuovo: nel capitolo 14 è la storia di `color.neutral.800`.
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
- `npm run check:contrast` non trova coppie sotto la soglia, in nessuna combinazione;
- nel catalogo i selettori Lingua, Tema e Marchio cambiano le storie senza cambiare i componenti.

Non serve aprire tutte le combinazioni. Il criterio del capitolo 14: si verifica una combinazione quando cambia un ruolo che il componente usa. Per le lingue, guarda le storie `TestoLungo` nella lingua con le parole più lunghe: nel riferimento è il tedesco.

Sulla copia di prova: togliendo il tedesco dai tre punti e dal file dei dizionari, `tsc` e `check:i18n` passano con due lingue, schermata compresa; togliendo `brands` e i primitivi `brand2`, oppure anche `themes`, `tokens/validate.mjs` passa.

Riferimenti: [capitolo 10](10-traduzioni.md) per chiavi, plurali, formati, lingue da destra a sinistra, librerie e traduzione con l'AI; [capitolo 14](14-temi-multi-brand.md) per tema scuro, marchi e densità; [capitolo 15](15-schermate-enterprise.md) per testi e temi in una schermata intera.

## Passo 5: regole e controlli

### Il `CLAUDE.md` completo

Il file del passo 1 cresce insieme al sistema: ogni capitolo del libro chiude con le regole che aggiunge. Alla fine ha quattro sezioni, come quello nella radice del repository del libro:

| Sezione | Che cosa contiene |
| --- | --- |
| Fonti di verità | dove stanno token, componenti, regole d'uso, testi e glossario; quali file sono generati; qual è la versione attiva |
| Regole da rispettare | le regole numerate: token, riuso, varianti, accessibilità, testi, dipendenze, Tailwind, React, storie, traduzioni, temi, marchi, contrasto per tema e schermate |
| Come lavorare | che cosa leggere prima di una modifica; come si propone un token; che cosa non fare senza richiesta |
| Esempio | una richiesta, con il codice da fare e quello da non fare |

Quattro criteri per scriverlo:

- **Ogni regola ha un controllo o un esempio.** "Usa solo token" è verificata da `check:tokens`; "testi chiari" ha l'esempio "Salva", non "OK". Una regola senza l'uno né l'altro viene ignorata. Nel riferimento la regola 15, sul contrasto per tema, non ha un controllo: con lo script del passo 2 lo ottiene.
- **Dice anche quello che non è finito.** La regola 12 elenca i file con i testi ancora in italiano: così l'assistente non li prende per un modello da copiare. La regola 16 nomina i componenti che mancano, e chiede di segnalarli invece di crearli.
- **I percorsi sono veri.** Se il file dice `src/ui/`, la cartella esiste. Un percorso sbagliato fa perdere fiducia in tutto il resto.
- **Corto.** Il dettaglio sta in `docs/regole-d-uso.md` e nei README dei componenti; `CLAUDE.md` li indica.

Il metodo completo, con gli esempi di cosa fare e cosa non fare, è il tema del capitolo 16.

### I controlli

| Comando | Che cosa controlla | Nella cartella di riferimento |
| --- | --- | --- |
| `npm run check:tokens` | token validi, file generati aggiornati, variabili esistenti | sì |
| `npm run check:contrast` | contrasto delle coppie di ruoli, in ogni tema e marchio | da aggiungere (passo 2) |
| `npm run check:i18n` | stesse chiavi e stesse variabili in ogni lingua | sì |
| `npm run lint:css` | le classi esistono nel tema, nessun valore arbitrario, nessuna variante `dark:` | sì |
| `npm run typecheck` | tipi di componenti, storie e applicazione di prova | sì |
| `npm run build:app` | le pagine dell'applicazione di prova compilano, schermata compresa | sì |
| `npm run build:storybook` | il catalogo si costruisce | sì |

`npm run check` li esegue in sequenza e si ferma al primo che fallisce. Usalo prima di ogni commit e prima di ogni pubblicazione.

Due cose che `check` non fa:

- **Non esegue le funzioni `play` delle storie.** Girano quando apri la storia nel catalogo. Per eseguirle tutte insieme serve l'addon di Storybook per Vitest, con Vitest e un browser di prova: sono dipendenze nuove, descritte nel capitolo 9.
- **Non confronta l'aspetto.** Un test visivo salva un'immagine di ogni storia e la confronta con la precedente. È argomento del capitolo 17.

### La pipeline di integrazione continua

La cartella di riferimento non ha una pipeline. Questo file è **da aggiungere**, ed è un esempio per GitHub Actions: salvalo come `.github/workflows/check.yml`. Non è stato eseguito per questa appendice; i due comandi che lancia sì. I numeri dopo la chiocciola (`@v4`) sono le versioni delle due azioni: prima di salvarlo, controlla nelle loro pagine qual è l'ultima.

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
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run check
```

Con un altro servizio cambia il file, non i comandi: `npm ci` in un ambiente pulito, poi `npm run check`. La regola da impostare nel servizio è una: una modifica non entra nel ramo principale se `check` fallisce.

Riferimenti: [capitolo 6](06-dai-token-al-codice.md) per i controlli sui token; [capitolo 7](07-tailwind-css.md) per `lint:css`; [capitolo 9](09-storybook.md) per i quattro livelli di test; [capitolo 10](10-traduzioni.md) per `check:i18n`; [capitolo 14](14-temi-multi-brand.md) per le regole 13, 14 e 15; [capitolo 15](15-schermate-enterprise.md) per la regola 16; capitolo 16 per le regole; capitolo 17 per test visivi e lista di verifica.

## Passo 6: pubblicare

Tutto questo passo è **da aggiungere**: il `package.json` di riferimento ha `"private": true` e non dichiara che cosa esporre. La configurazione che segue è stata provata su una copia della cartella: il pacchetto si costruisce, si impacchetta e si installa in un'applicazione nuova.

![Dalle sorgenti al pacchetto, e dal codice al catalogo Storybook](images/b07-pacchetto-e-catalogo.svg)

### Che cosa entra nel pacchetto

| Contenuto | File | A chi serve |
| --- | --- | --- |
| Componenti compilati, traduttore e dizionari | `dist-lib/index.js` | all'applicazione |
| Tipi | `dist-lib/types/` | a TypeScript e all'AI, che ci legge le proprietà |
| Stili dei componenti | `dist-lib/components.css` | all'applicazione |
| Variabili dei token, con i blocchi di temi e marchi | `tokens/tokens.css` | ai componenti |
| Tema di Tailwind, con gli stessi blocchi | `tokens/theme.css` | alle utility dell'applicazione |
| Token sorgente | `tokens/tokens.json` | all'AI, che ci legge le descrizioni |
| Regole, modello di schermata e istruzioni per le applicazioni | `docs/` | alle persone e all'AI |
| Glossario | `src/i18n/glossario.md` | a chi traduce i testi dell'applicazione |

Restano fuori le storie, l'applicazione di prova e gli script.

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

Togli `"private": true` e aggiungi questi campi. Il nome è quello deciso in apertura; `@mia-azienda/design-system` è un esempio.

```json
{
  "name": "@mia-azienda/design-system",
  "version": "1.0.0",
  "files": ["dist-lib", "tokens/tokens.css", "tokens/theme.css", "tokens/tokens.json", "docs", "src/i18n/glossario.md"],
  "exports": {
    ".": { "types": "./dist-lib/types/index.d.ts", "import": "./dist-lib/index.js" },
    "./components.css": "./dist-lib/components.css",
    "./tokens.css": "./tokens/tokens.css",
    "./theme.css": "./tokens/theme.css"
  },
  "sideEffects": ["*.css"],
  "peerDependencies": { "react": "^19.0.0", "react-dom": "^19.0.0" }
}
```

- `files` dice che cosa entra nel pacchetto. Senza, entrerebbe tutto il repository.
- `exports` dice che cosa si può importare e con quale nome. Tutto il resto è privato: un'applicazione non può importare un file interno, e tu puoi spostarlo senza rompere nessuno.
- `peerDependencies` dice che React lo porta l'applicazione. Così non ce ne sono due copie.

E due script:

```json
"build:lib": "vite build -c vite.lib.config.ts && tsc -p tsconfig.lib.json",
"prepublishOnly": "npm run check && npm run build:lib"
```

`prepublishOnly` gira da solo prima di ogni pubblicazione: un pacchetto che non passa i controlli non esce.

### Le istruzioni per le applicazioni

Il `CLAUDE.md` nella radice del repository parla a chi modifica il design system: non entra nel pacchetto, e infatti non è nel campo `files`. A chi usa il sistema serve un file diverso, con percorsi diversi. Scrivilo come `docs/istruzioni-applicazione.md`: il testo è nel passo 7. Entra nel pacchetto insieme al resto di `docs/`, e ogni applicazione lo copia nella propria radice con il nome `CLAUDE.md`.

### Controlla prima di pubblicare

```powershell
npm run build:lib
```

```powershell
npm pack --dry-run
```

Il secondo comando elenca i file che entrerebbero nel pacchetto, senza pubblicare nulla. Sulla copia di prova sono 23 file per circa 21 kB: i componenti, i tipi, i tre file dei token, i quattro documenti e il glossario. Se nell'elenco compaiono le storie o `example-app/`, correggi `files`.

### Il registro

- **Registro pubblico.** Chiunque può installare il pacchetto. Un pacchetto con scope si pubblica con `npm publish --access public`.
- **Registro privato.** Solo chi ha accesso può installarlo. L'indirizzo del registro si scrive nel file `.npmrc` del repository e delle applicazioni, per lo scope scelto. L'indirizzo e le credenziali li fornisce chi gestisce il registro: le credenziali non vanno mai nel repository.

La pubblicazione è un'azione che non si annulla del tutto: una versione pubblicata non si può sovrascrivere. Per questo si fa a mano, o da una pipeline che parte solo da un'etichetta di versione, e mai da un assistente AI senza una richiesta esplicita.

### Versioni e registro delle modifiche

Il numero di versione è una promessa a chi usa il pacchetto. Ha tre parti, e ogni modifica ne fa salire una.

![Tre domande in fila decidono il numero: rompe il codice di chi lo usa, aggiunge qualcosa, oppure corregge](images/b08-quale-numero-di-versione.svg)

| Modifica | Esempio | Sale |
| --- | --- | --- |
| Rompe il codice di chi lo usa | un componente, una proprietà o un token tolti o rinominati; un valore predefinito cambiato | la prima parte: 1.4.2 diventa 2.0.0 |
| Aggiunge senza rompere | un componente, una variante o un token nuovi | la seconda: 1.4.2 diventa 1.5.0 |
| Corregge senza cambiare il contratto | un errore di focus, un refuso in una descrizione | la terza: 1.4.2 diventa 1.4.3 |

Un caso tipico dei design system: cambiare il valore di un token, per esempio un verde più scuro per `action.primary`. Il codice delle applicazioni non si rompe, ma l'aspetto cambia ovunque. Trattalo come un'aggiunta (seconda parte) e scrivilo in evidenza nel registro delle modifiche.

Il comando che aggiorna il numero e crea l'etichetta Git:

```powershell
npm version minor
```

Il registro delle modifiche è il file `CHANGELOG.md`, nella radice. Una voce per versione, scritta per chi usa il sistema:

```markdown
## 1.5.0

### Aggiunto
- Componente `Notice`, con le varianti `neutral` e `danger`.

### Modificato
- `action.primary` ora punta a `brand.700`: i pulsanti primari sono più scuri.

### Da fare nelle applicazioni
- Niente. Se hai test visivi, le immagini dei pulsanti primari cambiano.
```

L'ultima sezione è la più utile: dice a chi aggiorna che cosa deve fare, anche quando la risposta è "niente".

### Il catalogo

```powershell
npm run build:storybook
```

Il risultato è la cartella `storybook-static/`: un sito statico, da pubblicare su qualunque servizio che ospita file. Pubblicalo a ogni versione, allo stesso indirizzo: è il posto dove designer, sviluppatori e chi fa i test guardano i componenti senza installare nulla. Chi ha l'indirizzo vede il catalogo: se i componenti sono riservati, serve un servizio con accesso controllato.

Riferimenti: [capitolo 9](09-storybook.md) per il catalogo; [capitolo 10](10-traduzioni.md) per il confine tra i testi del design system e quelli dell'applicazione; capitolo 18 per l'evoluzione del sistema.

## Passo 7: usarlo in una nuova applicazione

Questo passo è stato provato con il pacchetto del passo 6, installato dal file prodotto da `npm pack` in un'applicazione Vite nuova: `tsc` e la build passano.

### Installa

Nell'applicazione, con React, Vite e Tailwind già installati:

```powershell
npm install @mia-azienda/design-system
```

### Importa il tema e gli stili

Nel CSS di ingresso dell'applicazione, per esempio `src/app.css`:

```css
/* Tailwind con il tema del design system: le utility nascono dai token. */
@import "tailwindcss";
@import "@mia-azienda/design-system/theme.css";
```

Nel file di avvio, per esempio `src/main.tsx`, prima dei componenti:

```tsx
import './app.css';
import '@mia-azienda/design-system/tokens.css';
import '@mia-azienda/design-system/components.css';
```

I tre file fanno cose diverse: `theme.css` dà a Tailwind i nomi delle utility (`p-md`, `bg-action-primary`), `tokens.css` definisce le variabili che i componenti leggono, `components.css` contiene gli stili dei componenti. Se un componente appare senza stile, manca uno degli ultimi due. I blocchi del tema scuro e dei marchi sono dentro i primi due: non c'è un file in più da importare.

### Usa i componenti

Il resto di `src/main.tsx`, sotto gli import degli stili. È la conferma del capitolo 15 ridotta all'osso: un pulsante, la finestra, l'esito.

```tsx
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Dialog, LinguaProvider, Notice, useTraduttore } from '@mia-azienda/design-system';

function Ordini({ selezionati }: { selezionati: number }) {
  const { t, plurale } = useTraduttore();
  const [aperta, setAperta] = useState(false);
  const [eliminati, setEliminati] = useState(0);
  const titoloRef = useRef<HTMLHeadingElement>(null);
  const restano = selezionati - eliminati;
  const chiudi = () => setAperta(false);

  // Dopo l'eliminazione il pulsante che ha aperto la finestra è disabilitato:
  // il focus va al titolo, non al body.
  useEffect(() => {
    if (eliminati > 0) titoloRef.current?.focus();
  }, [eliminati]);

  return (
    <main className="mx-auto flex max-w-(--container-sm) flex-col gap-lg p-lg">
      <h1 className="text-xl font-semibold" ref={titoloRef} tabIndex={-1}>
        {t('elenco.titolo')}
      </h1>
      <Notice>{eliminati > 0 ? plurale('elenco.eliminati', eliminati) : null}</Notice>
      <div>
        <Button variant="danger" disabled={restano === 0} onClick={() => setAperta(true)}>
          {t('elenco.eliminaSelezionati', { n: restano })}
        </Button>
      </div>
      <Dialog
        open={aperta}
        title={t('elenco.confermaTitolo')}
        onClose={chiudi}
        actions={
          <>
            <Button
              variant="danger"
              onClick={() => {
                chiudi();
                setEliminati(selezionati);
              }}
            >
              {plurale('elenco.confermaElimina', restano)}
            </Button>
            <Button variant="secondary" onClick={chiudi}>
              {t('azione.annulla')}
            </Button>
          </>
        }
      >
        {plurale('elenco.confermaTesto', restano)}
      </Dialog>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LinguaProvider lingua="it">
      <Ordini selezionati={3} />
    </LinguaProvider>
  </StrictMode>,
);
```

La pagina non contiene colori, misure, font né frasi: le classi di layout vengono dal tema, i testi dal dizionario, tutto il resto dai componenti. La regione `Notice` esiste dall'inizio, vuota, e riceve il testo dopo l'eliminazione.

Quattro cose legano la pagina ai capitoli 10, 14 e 15:

- **La lingua** arriva da `LinguaProvider`. L'attributo `lang` va sull'elemento `<html>`, e cambia insieme alla lingua.
- **Il tema** è un attributo: `<html data-theme="dark">`. Perché si veda, il `<body>` ha `class="bg-surface-default text-text-default"`.
- **I testi** sono le chiavi `elenco.*` della schermata del capitolo 15, già nel dizionario del design system, con `plurale()` per i conteggi. In un prodotto vero i testi di prodotto stanno nel dizionario dell'applicazione, con il suo traduttore: è il limite detto nel passo 6.
- **Il focus** non si perde. Dopo l'eliminazione il pulsante che ha aperto la finestra si disabilita, e la pagina porta il focus sul titolo.

### Porta le istruzioni per l'AI

Senza un file di istruzioni nella radice dell'applicazione, l'assistente non sa che il design system esiste, e scrive pulsanti suoi. Il file per chi usa il sistema è diverso da quello per chi lo modifica: indica i file dentro il pacchetto installato. È il file `docs/istruzioni-applicazione.md` del passo 6: copialo da `node_modules/@mia-azienda/design-system/docs/` nella radice dell'applicazione, con il nome `CLAUDE.md`.

```markdown
# Istruzioni per l'assistente AI

Questa applicazione usa il design system `@mia-azienda/design-system`.

## Fonti di verità

- Componenti: si importano da `@mia-azienda/design-system`. Le proprietà di ciascuno sono in
  `node_modules/@mia-azienda/design-system/dist-lib/types/`. Prima di creare un elemento nuovo,
  controlla se esiste già.
- Token: `node_modules/@mia-azienda/design-system/tokens/tokens.json`, con la descrizione di ogni ruolo.
- Regole d'uso: `node_modules/@mia-azienda/design-system/docs/regole-d-uso.md`.
- Modelli di schermata: `node_modules/@mia-azienda/design-system/docs/schermate-enterprise.md`.
- Non modificare nulla dentro `node_modules/`. Se un componente non fa quello che serve, segnalalo:
  la modifica va chiesta a chi mantiene il design system.

## Regole

1. Usa solo token: nessun valore fisso di colore, spaziatura o font. Nelle pagine usa le utility
   del tema (`p-md`, `gap-sm`, `bg-surface-default`), mai valori arbitrari.
2. Riusa i componenti: non ricreare pulsanti, campi o finestre con `div` e stili propri.
3. Non inventare varianti: se serve un aspetto non previsto, chiedi prima.
4. Un pulsante primario per schermata, quando possibile.
5. Le azioni distruttive chiedono conferma con `Dialog`; l'esito di un'azione va in `Notice`.
6. Niente dipendenze nuove per stili o componenti senza conferma.
7. Nessun testo nel codice: ogni testo è una chiave, tradotta con `t()`. Mai unire pezzi di frase.
   I testi di prodotto stanno nel dizionario dell'applicazione, non in quello del design system.
   Per tradurre usa i termini di `node_modules/@mia-azienda/design-system/src/i18n/glossario.md`.
8. Nessun colore legato a un tema o a un marchio, nessuna condizione sul tema nel codice, nessuna
   variante `dark:`: il tema è l'attributo `data-theme`, il marchio è `data-brand`.
9. Ogni schermata che carica dati gestisce caricamento, vuoto ed errore, oppure dichiara quali non
   gestisce e perché. Segue i modelli di schermata. Se manca un componente, segnalalo e non crearlo.
```

Le regole di accessibilità, dei testi e di Tailwind del `CLAUDE.md` del libro valgono anche qui: copiale e togli quelle che parlano di file che l'applicazione non ha.

### Un modello di progetto

Quando la prima applicazione funziona, tienine una copia ridotta all'essenziale: `package.json` con il design system tra le dipendenze, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/app.css`, `src/main.tsx` con una pagina di esempio, e `CLAUDE.md`. È il punto di partenza di ogni applicazione successiva. Nella cartella di riferimento il pezzo più vicino è `example-app/`, che però importa i componenti da `src/` e non dal pacchetto.

### La prima schermata generata dall'AI

Una richiesta completa dice quattro cose: i dati, le azioni, gli stati, i permessi. E chiude con la frase che evita le invenzioni. È il prompt del capitolo 15, con il dialogo e la notifica al posto della card e della regione di stato:

> Crea la schermata di elenco degli ordini, seguendo il modello di `docs/schermate-enterprise.md`. Dati: numero, cliente, stato, data, totale. Filtri: ricerca per cliente e stato a scelta multipla. Ordinamento sulle colonne dei dati. Selezione: una casella per riga e "Seleziona tutti" nell'intestazione. Azione principale: "Segna come spediti" sulle righe selezionate. Azione distruttiva: "Elimina i selezionati", con conferma in un `Dialog` e l'esito in un `Notice`. Stati: pieno, nessun risultato; caricamento ed errore non hanno un componente, dichiaralo. Ogni testo è una chiave, in tutte le lingue, con i plurali per i conteggi. Usa solo i componenti di `@mia-azienda/design-system` e le utility del tema. Se manca un componente, dimmelo e non crearlo.

Poi rileggi il risultato con la lista di controllo:

- [ ] ogni colore, spaziatura e font viene da un token o da una utility del tema;
- [ ] ogni testo è una chiave, e nessuna frase è costruita unendo pezzi;
- [ ] la schermata si legge anche nel tema scuro, senza classi `dark:`;
- [ ] c'è un solo pulsante `primary`;
- [ ] i pulsanti distruttivi chiedono conferma e dicono che cosa eliminano;
- [ ] le tabelle hanno una didascalia e intestazioni `th`, con `aria-sort` sulle colonne ordinabili;
- [ ] i filtri hanno un'etichetta e un testo di aiuto, e dicono che cosa succede senza scelte;
- [ ] il focus va dove l'utente se lo aspetta dopo ogni azione, mai sul `body`;
- [ ] gli stati vuoto ed errore esistono, o sono segnalati come mancanti;
- [ ] nessun componente è stato ricreato nella pagina.

Altri prompt di esempio sono nel file `ai/prompt-di-esempio.md` del repository del libro.

Riferimenti: [capitolo 7](07-tailwind-css.md) per il tema e le utility; [capitolo 8](08-componenti-react.md) per l'applicazione di esempio; [capitolo 10](10-traduzioni.md) per `LinguaProvider` e `lang`; [capitolo 14](14-temi-multi-brand.md) per `data-theme` e la scelta dell'utente; [capitolo 15](15-schermate-enterprise.md) per le schermate con filtri, tabelle e azioni di gruppo.

## Mantenerlo nel tempo

### Aggiornare le applicazioni

Ogni applicazione dichiara la versione che usa. L'intervallo predefinito di npm (`^1.4.2`) ammette correzioni e aggiunte, e mai una versione che rompe. Ammettere non è ricevere: la versione installata è quella scritta in `package-lock.json`, e resta quella finché qualcuno non esegue `npm update @mia-azienda/design-system`. Un'applicazione che nessuno aggiorna resta ferma anche con l'intervallo giusto.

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

L'ultimo è il più serio, ed è l'unico che nessuno script trova.

Riferimenti: capitolo 18 per l'evoluzione del sistema senza rompere ciò che esiste.

## Lista di controllo finale

Prima di iniziare:

- [ ] Decisioni scritte: nome, marchio, lingue, temi, applicazioni, registro, responsabile.

Passo 1, il repository:

- [ ] Dipendenze installate, script in `package.json`, struttura creata.
- [ ] Primo `CLAUDE.md` nella radice.

Passo 2, i token:

- [ ] `tokens.json` in formato DTCG, con una `$description` per ogni ruolo.
- [ ] `npm run validate:tokens` e `npm run build:tokens` passano.
- [ ] `node tokens/contrast.mjs` non trova coppie sotto la soglia, in nessun tema e con nessun marchio.

Passo 3, i componenti:

- [ ] Ogni componente ha README, CSS, tipi e una storia per variante e stato, più una nel tema scuro.
- [ ] I testi delle storie sono chiavi, presenti in ogni lingua.
- [ ] Ogni componente si usa da tastiera, con il focus visibile.
- [ ] Il pannello Accessibility non segnala violazioni.
- [ ] L'applicazione di prova usa tutti i componenti, e ha almeno una schermata vera con il suo modello in `docs/`.
- [ ] I documenti dicono quali componenti mancano.

Passo 4, lingue e temi:

- [ ] Lingue dichiarate, glossario scritto, un commento per ogni chiave.
- [ ] `npm run check:i18n` passa; i testi ancora nel codice sono elencati in `CLAUDE.md`.
- [ ] Ogni tema e ogni marchio è nei token, con riferimenti a primitivi.
- [ ] Il contrasto è verificato per ogni tema e per ogni marchio.
- [ ] Nessun componente è stato modificato per un tema.

Passo 5, regole e controlli:

- [ ] `CLAUDE.md` completo, con percorsi veri.
- [ ] `npm run check` passa.
- [ ] La pipeline esegue `npm ci` e `npm run check` a ogni modifica.

Passo 6, pubblicare:

- [ ] `npm run build:lib` passa, e `npm pack --dry-run` elenca solo i file previsti.
- [ ] Versione e `CHANGELOG.md` aggiornati.
- [ ] Pacchetto pubblicato sul registro scelto; catalogo pubblicato.

Passo 7, la prima applicazione:

- [ ] Il pacchetto è installato; tema, token e stili sono importati.
- [ ] `CLAUDE.md` dell'applicazione nella radice.
- [ ] La prima schermata generata dall'AI supera la lista di controllo.

Manutenzione:

- [ ] C'è un responsabile, e un posto dove arrivano le richieste.
- [ ] Ogni versione che rompe ha i suoi passi di migrazione.
