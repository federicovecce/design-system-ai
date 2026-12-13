# Appendice B: un design system da zero

I capitoli costruiscono il design system un pezzo alla volta, spiegando ogni scelta. Questa appendice fa il percorso inverso: parte da una cartella vuota e arriva, passo dopo passo, a un design system funzionante, con un catalogo Storybook e un pacchetto installato in una nuova applicazione.

Niente spiegazioni lunghe. Per ogni passo ci sono tre cose: che cosa fare, come verificare che sia fatto, e il rimando al capitolo che lo motiva.

Riferimento: `design-system/capitolo-09/`. Questa appendice non introduce una versione nuova del design system. I file e i comandi di quella cartella sono citati con il loro nome. Tutto ciò che in quella cartella non esiste, e che scrivi tu, è segnato con la dicitura **da aggiungere**: il codice è riportato per intero ed è stato provato su una copia della cartella, ma non è nel repository del libro.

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
| Lingue | Quali lingue, e qual è quella di partenza? | passo 4 |
| Temi | Serve il tema scuro? Ci sono più marchi? | passo 4 |
| Applicazioni | Quante applicazioni lo useranno, e con quale stack? | passi 3 e 7 |
| Registro | Il pacchetto va su un registro privato o pubblico? | passo 6 |
| Responsabile | Chi approva un token o un componente nuovo? | manutenzione |

Sullo stack: il libro usa React, TypeScript e Tailwind. I passi 1, 2, 5 e 6 valgono per qualunque stack; il passo 3 cambia se i componenti non sono in React.

### Strumenti

- **Node.js 22.18 o superiore**: è il valore di `engines` nel `package.json` di riferimento;
- **npm**, che arriva con Node;
- **Git** e un editor.

### Che cosa c'è già e che cosa aggiungi

La cartella di riferimento copre i primi tre passi. Il resto si aggiunge, e questa appendice dice come.

| Che cosa | In `design-system/capitolo-09/` | In questa appendice |
| --- | --- | --- |
| Token in formato DTCG, build e controlli | sì, in `tokens/` | passo 2 |
| Controllo automatico dei contrasti | no | script da aggiungere, passo 2 |
| Button, Input, Card, Grid, ComboBox, Table | sì, con storie, in `src/ui/` | passo 3 |
| Dialogo e notifica | no | codice da aggiungere, passo 3 |
| Lingue | no: arrivano con il capitolo 10 | passo 4 |
| Tema scuro e marchi | no: arrivano con il capitolo 11 | passo 4 |
| Istruzioni per l'AI | sì, `CLAUDE.md` nella radice del repository | modelli nel passo 5 e nel passo 7 |
| Controlli con un solo comando | sì, `npm run check` | passo 5 |
| Pipeline di integrazione continua | no | file da aggiungere, passo 5 |
| Pacchetto pubblicabile | no: `"private": true`, nessun `exports` | configurazione da aggiungere, passo 6 |
| Test di interazione eseguiti in automatico | no: l'addon di Vitest non è installato (capitolo 9) | passo 5 |
| Test visivi | no: sono argomento del capitolo 14 | passo 5 |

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
    "check": "npm run check:tokens && npm run lint:css && npm run typecheck && npm run build:app && npm run build:storybook"
  }
}
```

### Crea la struttura

![Le cartelle del repository di riferimento: CLAUDE.md, tokens, components, src, docs, example-app, styles e .storybook](images/b02-struttura-repository.svg)

| Cartella o file | Contenuto | Da dove parte |
| --- | --- | --- |
| `tokens/` | `tokens.json` e gli script `lib.mjs`, `validate.mjs`, `build.mjs`, `usage.mjs` | gli script si copiano; `tokens.json` si scrive nel passo 2 |
| `components/` | per ogni componente: `README.md`, CSS, HTML di esempio | vuota, si riempie nel passo 3 |
| `src/` | `index.ts` e `ui/` con i componenti React e le storie | vuota, si riempie nel passo 3 |
| `docs/` | `regole-d-uso.md`, `breakpoint.md` | si copiano e si adattano |
| `example-app/` | `index.html` e `main.tsx`: l'applicazione di prova | si scrive nel passo 3 |
| `styles/` | `app.css` (ingresso di Tailwind) e `lint.mjs` (controllo delle classi) | si copiano |
| `.storybook/` | `main.ts` e `preview.tsx` | si copiano |
| `tsconfig.json`, `vite.config.ts` | TypeScript e Vite | si copiano |
| `.gitignore`, `.gitattributes` | file esclusi e file generati | si copiano |

Il `.gitignore` di riferimento esclude `node_modules/`, `dist/`, `dist-app/` e `storybook-static/`. Il `.gitattributes` segna i tre file generati dai token, così nei confronti compaiono compressi.

Il `package.json` di riferimento non configura un linter né un formattatore per il codice TypeScript: il controllo del codice è `tsc`, quello delle classi è `styles/lint.mjs`. Se ne vuoi uno, è una dipendenza in più: va decisa e scritta tra le regole, non aggiunta di passaggio (regola 7 di `CLAUDE.md`).

### Scrivi il primo `CLAUDE.md`

All'inizio è corto. Dice dove stanno le cose e fissa le due regole che valgono dal primo giorno:

```markdown
# Istruzioni per l'assistente AI

## Fonti di verità

- Token: `tokens/tokens.json`. I file `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css`
  sono generati: non si modificano a mano.
- Componenti: `src/ui/`. Prima di creare un elemento nuovo, controlla se esiste già.

## Regole

1. Usa solo token: nessun valore fisso di colore, spaziatura o font.
2. Niente dipendenze nuove senza conferma.

## Come lavorare

- Dopo una modifica a `tokens.json` esegui `npm run build:tokens`.
- Non committare e non pubblicare senza una richiesta esplicita.
```

### Verifica

In questo passo non c'è ancora nulla da controllare: `tsc` si ferma se non trova file, e `check:tokens` legge la cartella `components/`, che è vuota. I primi controlli arrivano nel passo 2. Fai il primo commit.

Riferimenti: [capitolo 1](01-perche-un-design-system.md) per il ruolo del file di istruzioni; [capitolo 6](06-dai-token-al-codice.md) per gli script dei token; [capitolo 7](07-tailwind-css.md) per `styles/`; [capitolo 8](08-componenti-react.md) per TypeScript, Vite e la cartella `src/`.

## Passo 2: i token

### Scegli i valori

Il primo lavoro non è di codice. Servono tre elenchi:

1. **I primitivi**: i colori del marchio e una scala di grigi, la scala delle spaziature, i raggi, il font con dimensioni, pesi e altezza di riga. Il file di riferimento ha undici colori, cinque spaziature (da `xs` a `xl`), due raggi (`sm`, `md`) e quattro dimensioni di font.
2. **I ruoli semantici**: a che cosa serve ogni colore. Non "blu" ma `action.primary`. Il file di riferimento ne ha quindici, in quattro gruppi: `action`, `text`, `surface`, `border`, più `focus`.
3. **Le coppie**: quale testo sta su quale sfondo. Servono subito per il contrasto.

Parti dai ruoli di riferimento e cambia i primitivi a cui puntano: è il modo più rapido per avere un sistema completo con il tuo marchio.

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

- `validate:tokens` controlla il file prima della build: tipi ammessi, riferimenti che esistono, colori coerenti, una `$description` per ogni ruolo, nomi CSS non duplicati.
- `build:tokens` valida, poi scrive `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css`.

Il terzo comando, `npm run check:tokens`, verifica anche che i file generati siano aggiornati e che i componenti usino solo variabili esistenti. Legge la cartella `components/`: funziona dal passo 3, quando c'è il primo componente.

![La catena dei token: il file validato, costruito e controllato; sotto, i controlli che girano dentro npm run check](images/b03-pipeline-token-e-controlli.svg)

I file generati non si modificano a mano. Se un controllo fallisce, correggi `tokens.json` o il componente.

### Controlla il contrasto

Nella cartella di riferimento il contrasto è calcolato nel capitolo 2 ma non è verificato da uno script. Questo script è **da aggiungere**. Usa le funzioni di `tokens/lib.mjs`, senza dipendenze nuove. Salvalo come `tokens/contrast.mjs`:

```js
// Controlla il contrasto delle coppie di ruoli che vanno insieme (WCAG 2.2, livello AA).
// Uso: node tokens/contrast.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { collectTokens, indexByPath, resolveValue } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const tokens = collectTokens(JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8')));
const byPath = indexByPath(tokens);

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
  ['border.danger', 'surface.default', 3],
  ['focus', 'surface.default', 3],
];

// Luminanza relativa di un colore sRGB, dai componenti tra 0 e 1.
function luminance(path) {
  const { components } = resolveValue(byPath, `semantic.color.${path}`);
  const [r, g, b] = components.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

let failed = 0;
for (const [fg, bg, min] of PAIRS) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  const ratio = (hi + 0.05) / (lo + 0.05);
  const ok = ratio >= min;
  if (!ok) failed++;
  console.log(`${ok ? 'passa    ' : 'NON PASSA'} ${ratio.toFixed(2)}:1 (soglia ${min}:1)  ${fg} su ${bg}`);
}

if (failed) {
  console.error(`${failed} coppie sotto la soglia: correggi il ruolo in tokens.json, non il componente.`);
  process.exit(1);
}
console.log(`Contrasto: ${PAIRS.length} coppie sopra la soglia.`);
```

Aggiungi lo script a `package.json` e mettilo dentro `check`, dopo `check:tokens`:

```json
"check:contrast": "node tokens/contrast.mjs"
```

Sui token di riferimento lo script stampa dodici coppie sopra la soglia, con gli stessi rapporti della tabella del capitolo 2 (per esempio 5,83:1 per il testo bianco su `action.primary` e 4,76:1 per `text.muted` su bianco). La lista `PAIRS` è la parte da tenere aggiornata: ogni volta che un componente accosta due ruoli nuovi, la coppia entra nella lista.

Due casi restano fuori dalla lista, per le ragioni spiegate nel capitolo 2: il testo dei controlli disabilitati, che le WCAG esentano, e il bordo `border.default`, che non è necessario a riconoscere il pulsante.

### Verifica

- `npm run validate:tokens` stampa il numero dei token validi;
- `npm run build:tokens` scrive i tre file generati;
- `node tokens/contrast.mjs` termina senza coppie sotto la soglia.

Riferimenti: [capitolo 2](02-token-di-design.md) per primitivi, ruoli, nomi e contrasto; [appendice A](appendice-a-dtcg.md) per il formato, tipo per tipo; [capitolo 5](05-responsive.md) per le unità e le soglie; [capitolo 6](06-dai-token-al-codice.md) per la build e i file generati; [capitolo 7](07-tailwind-css.md) per il tema di Tailwind.

## Passo 3: i componenti

### L'ordine

Costruisci un componente alla volta, in quest'ordine: i primi servono agli ultimi.

![Gli otto componenti in ordine. Verdi: presenti nella cartella di riferimento, con il capitolo che li spiega. Tratteggiati: dialogo e notifica, con il codice in questa appendice](images/b04-ordine-componenti.svg)

| Componente | Nome React | Dove si spiega |
| --- | --- | --- |
| Pulsante | `Button` | capitoli 3 e 8 |
| Campo | `Input` | capitoli 3 e 8 |
| Card | `Card` | capitoli 3 e 8 |
| Griglia | `Grid` | capitoli 4 e 8 |
| Combo box | `ComboBox` | capitoli 4 e 8 |
| Tabella | `Table` | capitoli 4 e 8 |
| Dialogo | `Dialog` | questa appendice |
| Notifica | `Notice` | questa appendice |

### Le quattro parti di un componente

1. **CSS, HTML e README** in `components/<nome>/`. Il `README.md` dice quando usare il componente, quali varianti e stati ha, e le regole. Il CSS usa solo variabili di `tokens.css`. L'HTML mostra tutte le varianti.
2. **Il componente React** in `src/ui/<Nome>.tsx`. Le varianti sono tipi: una stringa non prevista non compila. Dove l'accessibilità chiede un attributo, il tipo lo rende obbligatorio: in `Button`, `iconOnly` senza `aria-label` non compila.
3. **Le storie** in `src/ui/<Nome>.stories.tsx`: una per variante e per stato, più i casi difficili (testo lungo, nessun dato, errore). Una variante senza storia non è finita.
4. **L'esportazione** in `src/index.ts`, il solo punto da cui le applicazioni importano.

Per ogni componente, il lavoro si chiude con questa lista:

- [ ] il README elenca varianti e stati;
- [ ] il CSS non contiene valori fissi di colore, spaziatura o font;
- [ ] si usa da tastiera, e il focus è visibile;
- [ ] c'è una storia per ogni variante e stato;
- [ ] il pannello Accessibility di Storybook non segnala violazioni;
- [ ] `npm run check:tokens`, `npm run lint:css` e `npm run typecheck` passano.

### Il token che non c'è

Prima o poi un componente ha bisogno di un valore che i token non hanno. Il dialogo ne è un esempio: serve una larghezza massima. La procedura è sempre la stessa: non scrivere il valore nel CSS, proponi il token, e dopo la conferma aggiungilo a `tokens.json` con la sua descrizione. Nel gruppo `layout`:

```json
"dialog": {
  "max": {
    "$value": { "value": 30, "unit": "rem" },
    "$type": "dimension",
    "$description": "Larghezza massima di una finestra di dialogo. Oltre questa larghezza le righe di testo diventano troppo lunghe da leggere."
  }
}
```

Dopo `npm run build:tokens` esiste la variabile `--layout-dialog-max`.

### Il dialogo (da aggiungere)

Il dialogo chiede una decisione e blocca il resto della pagina. Si usa per le conferme delle azioni distruttive, non per i messaggi.

![A sinistra il dialogo: titolo, testo, azioni, con il focus su Annulla. A destra la notifica nelle due varianti, che resta nella pagina](images/b07-dialogo-e-notifica.svg)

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

/* Il velo sopra la pagina: stesso colore del testo, reso trasparente */
.dialog::backdrop {
  background-color: var(--color-text-default);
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
  children: ReactNode;
  // I pulsanti della finestra. Il primo riceve il focus all'apertura: metti prima "Annulla".
  actions: ReactNode;
  // Chiamata quando la finestra si chiude, anche con il tasto Esc
  onClose: () => void;
};

// showModal() blocca la pagina sotto, tiene il focus dentro la finestra e la chiude con Esc.
// Alla chiusura il browser riporta il focus sul pulsante che l'aveva aperta.
export function Dialog({ open, title, children, actions, onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onClose={onClose}>
      <h2 className="dialog__title" id={titleId}>
        {title}
      </h2>
      <div className="dialog__body">{children}</div>
      <div className="dialog__actions">{actions}</div>
    </dialog>
  );
}
```

Tre scelte da scrivere nel README del componente:

- **Il titolo è una domanda che nomina l'oggetto**: "Eliminare l'ordine 1042?", non "Sei sicuro?".
- **Il primo pulsante è quello che non fa danni.** Il browser porta il focus sul primo elemento attivabile: con "Annulla" per primo, un Invio premuto per errore non elimina nulla.
- **Nessuna variante.** Il dialogo ha un solo aspetto. Se serve un pannello laterale o una finestra a tutto schermo, è un componente diverso, da proporre.

Le storie usano un piccolo componente di appoggio con `useState`, come quelle di `ComboBox` nel capitolo 9: lo stato aperto o chiuso vive nella storia, come nell'applicazione.

```tsx
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { Dialog } from './Dialog';

const meta = {
  title: 'Componenti/Dialog',
  component: Dialog,
  args: {
    open: true,
    title: "Eliminare l'ordine 1042?",
    children: "L'ordine viene eliminato per sempre. L'azione non si può annullare.",
    actions: null,
    onClose: () => {},
  },
  argTypes: {
    title: { control: 'text' },
    children: { control: 'text' },
    open: { control: 'boolean' },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// La finestra vive con il suo stato, come nell'applicazione: un pulsante la apre,
// Annulla, Elimina e il tasto Esc la chiudono.
function ConPulsante({ title, children, iniziale }: { title: string; children: string; iniziale: boolean }) {
  const [aperta, setAperta] = useState(iniziale);
  const chiudi = () => setAperta(false);
  return (
    <>
      <Button variant="danger" onClick={() => setAperta(true)}>
        Elimina ordine
      </Button>
      <Dialog
        open={aperta}
        title={title}
        onClose={chiudi}
        actions={
          <>
            <Button variant="secondary" onClick={chiudi}>
              Annulla
            </Button>
            <Button variant="danger" onClick={chiudi}>
              Elimina
            </Button>
          </>
        }
      >
        {children}
      </Dialog>
    </>
  );
}

export const Aperta: Story = {
  render: (args) => <ConPulsante title={args.title} children={String(args.children)} iniziale />,
};

export const Chiusa: Story = {
  render: (args) => <ConPulsante title={args.title} children={String(args.children)} iniziale={false} />,
};

// Titolo e testo lunghi: la finestra non deve uscire dallo schermo.
export const TestoLungo: Story = {
  args: {
    title: 'Eliminare tutti gli ordini del cliente Rossi Srl ancora da confermare?',
    children:
      "Gli ordini vengono eliminati per sempre, insieme alle note e agli allegati. Il cliente non riceve un avviso. L'azione non si può annullare.",
  },
  render: (args) => <ConPulsante title={args.title} children={String(args.children)} iniziale />,
};
```

### La notifica (da aggiungere)

La notifica dice che cosa è successo e non chiede nulla. Resta nella pagina: non è un riquadro che compare e sparisce dopo qualche secondo. Un messaggio a tempo non è accessibile da solo, perché chi usa uno screen reader può non arrivarci in tempo.

Il componente è una regione che lo screen reader annuncia quando il testo cambia. Per questo esiste sempre nella pagina, anche vuota: una regione creata insieme al testo spesso non viene annunciata.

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

Le storie sono quattro: `Neutra`, `Errore`, `Vuota` e `TestoLungo`. Hanno la stessa forma di quelle di `Button`, con `tone` come `inline-radio` e `children` come testo.

Le varianti sono due perché i token di riferimento hanno due ruoli adatti: il testo normale e `text.danger`. Una variante di successo chiede un colore che non c'è: è l'esercizio "aggiungi un colore di successo" del capitolo 2, e segue la procedura del token che non c'è.

Infine le due righe in `src/index.ts`:

```ts
export { Dialog } from './ui/Dialog';
export { Notice, type NoticeTone } from './ui/Notice';
```

### Quando fermarsi

L'insieme minimo dipende dalla prima applicazione:

- **un sito con un form**: pulsante, campo, card;
- **un'applicazione con dati**: aggiungi griglia, combo box e tabella;
- **un'applicazione che modifica o elimina dati**: aggiungi dialogo e notifica.

Ogni componente in più è codice da mantenere in ogni lingua e in ogni tema. Aggiungine uno quando due schermate ne hanno bisogno, non prima.

### L'applicazione di prova

Scrivi `example-app/index.html` ed `example-app/main.tsx` con una pagina che usa tutti i componenti, come quella di riferimento. Serve a due cose: mostra i componenti insieme, e `npm run build:app` fallisce se un componente non compila in una pagina vera.

### Verifica

```powershell
npm run check
```

```powershell
npm run storybook
```

Il primo comando esegue tutti i controlli. Il secondo apre il catalogo su `http://localhost:6006`: per ogni storia, prova la tastiera a mano e guarda il pannello Accessibility.

Sulla copia di prova, con dialogo e notifica aggiunti, `npm run check` passa, le storie del dialogo e tre delle quattro della notifica, aperte nel catalogo, non hanno violazioni nel pannello Accessibility, il dialogo porta il focus su "Annulla" all'apertura e lo riporta su "Elimina ordine" alla chiusura.

Riferimenti: [capitolo 3](03-componenti-base.md) per pulsante, campo e card; [capitolo 4](04-componenti-avanzati.md) per griglia, combo box e tabella; [capitolo 8](08-componenti-react.md) per i tipi e l'applicazione di esempio; [capitolo 9](09-storybook.md) per le storie; capitolo 12 per la regola su conferme e notifiche nelle schermate.

## Passo 4: lingue e temi

Questo passo viene dopo i componenti perché lingue e temi li toccano tutti. La cartella di riferimento non ha né le une né gli altri: arrivano con le versioni dei capitoli 10 e 11, che contengono il codice completo. Qui c'è l'ordine dei lavori.

![Ogni lingua va controllata in ogni tema. Le celle tratteggiate sono il tema scuro, da creare nei token](images/b05-lingue-e-temi-in-storybook.svg)

### Le lingue

1. **Scegli la lingua di partenza.** È l'unica che una persona scrive a mano. Le altre hanno le stesse chiavi.
2. **Sposta i testi in un dizionario.** Nel capitolo 10 è il file `src/i18n/messaggi.ts`: una chiave per testo, con un nome che dice il ruolo (`azione.salva`), non il contenuto.
3. **Dai un tipo al dizionario.** Le altre lingue sono dichiarate con il tipo della lingua di partenza: una chiave mancante non compila.
4. **Cerca i testi dentro i componenti.** I componenti che ricevono il testo come proprietà (`Button`, `Input`) sono già a posto. Quelli con un testo predefinito scritto dentro vanno segnalati: nella cartella di riferimento è il caso di `ComboBox`, con "Nessun risultato." e le etichette dei chip. Il dialogo e la notifica di questa appendice ricevono tutti i testi come proprietà.
5. **Aggiungi il selettore di lingua a Storybook**, in `.storybook/preview.tsx`, così ogni storia si vede in ogni lingua senza scrivere una storia per lingua.
6. **Aggiungi il controllo** delle chiavi e delle variabili. Nel capitolo 10 è lo script `check:i18n`, che entra in `check`.

Le librerie di traduzione (il capitolo 10 ne cita due) sono dipendenze nuove: si decidono, non si aggiungono di passaggio.

### I temi

1. **Elenca i ruoli che cambiano**, non i colori. Nel capitolo 11 il tema scuro cambia le superfici, i testi, i bordi e il focus, e lascia uguali le azioni.
2. **Scrivi il tema nei token** come sostituzione di ruoli esistenti, con riferimenti a primitivi e mai con valori fissi. Nel capitolo 11 è il gruppo `themes` di `tokens.json`.
3. **Estendi la build**: per ogni tema un blocco CSS con un selettore di attributo, `[data-theme="dark"]`. Gli script estesi sono nella versione del capitolo 11.
4. **Ripeti il controllo del contrasto per ogni tema.** Un colore che passa sul bianco può non passare sul fondo scuro. Nello script del passo 2 significa una seconda lista di coppie, calcolata con i valori del tema.
5. **Non toccare i componenti.** Se un componente cambia colore solo dopo una modifica al suo CSS, conteneva un valore fisso o un primitivo.
6. **Un marchio in più è un altro gruppo di sostituzioni**, non una copia dei componenti.

### Verifica

Non serve aprire tutte le combinazioni. Il criterio del capitolo 11: si verifica ogni combinazione che cambia un ruolo usato dal componente. Per le lingue, guarda le storie `TestoLungo` nella lingua con le parole più lunghe.

Riferimenti: capitolo 10 per chiavi, plurali, formati, lingue da destra a sinistra e traduzione con l'AI; capitolo 11 per tema scuro, marchi e densità.

## Passo 5: regole e controlli

### Il `CLAUDE.md` completo

Il file del passo 1 cresce insieme al sistema: ogni capitolo del libro chiude con le regole che aggiunge. Alla fine ha quattro sezioni, come quello nella radice del repository del libro:

| Sezione | Che cosa contiene |
| --- | --- |
| Fonti di verità | dove stanno token, componenti e regole d'uso; quali file sono generati |
| Regole da rispettare | le regole numerate: token, riuso, varianti, accessibilità, testi, dipendenze, Tailwind, React, storie |
| Come lavorare | che cosa leggere prima di una modifica; come si propone un token; che cosa non fare senza richiesta |
| Esempio | una richiesta, con il codice da fare e quello da non fare |

Tre criteri per scriverlo:

- **Ogni regola ha un controllo o un esempio.** "Usa solo token" è verificata da `check:tokens`; "testi chiari" ha l'esempio "Salva", non "OK". Una regola senza l'uno né l'altro viene ignorata.
- **I percorsi sono veri.** Se il file dice `src/ui/`, la cartella esiste. Un percorso sbagliato fa perdere fiducia in tutto il resto.
- **Corto.** Il dettaglio sta in `docs/regole-d-uso.md` e nei README dei componenti; `CLAUDE.md` li indica.

Il metodo completo, con gli esempi di cosa fare e cosa non fare, è il tema del capitolo 13.

### I controlli

| Comando | Che cosa controlla | Nella cartella di riferimento |
| --- | --- | --- |
| `npm run check:tokens` | token validi, file generati aggiornati, variabili esistenti | sì |
| `npm run check:contrast` | contrasto delle coppie di ruoli | da aggiungere (passo 2) |
| `npm run lint:css` | le classi esistono nel tema, nessun valore arbitrario | sì |
| `npm run typecheck` | tipi di componenti, storie e applicazione di prova | sì |
| `npm run build:app` | l'applicazione di prova compila | sì |
| `npm run build:storybook` | il catalogo si costruisce | sì |

`npm run check` li esegue in sequenza e si ferma al primo che fallisce. Usalo prima di ogni commit e prima di ogni pubblicazione.

Due cose che `check` non fa:

- **Non esegue le funzioni `play` delle storie.** Girano quando apri la storia nel catalogo. Per eseguirle tutte insieme serve l'addon di Storybook per Vitest, con Vitest e un browser di prova: sono dipendenze nuove, descritte nel capitolo 9.
- **Non confronta l'aspetto.** Un test visivo salva un'immagine di ogni storia e la confronta con la precedente. È argomento del capitolo 14.

### La pipeline di integrazione continua

La cartella di riferimento non ha una pipeline. Questo file è **da aggiungere**, ed è un esempio per GitHub Actions: salvalo come `.github/workflows/check.yml`. Non è stato eseguito per questa appendice; i due comandi che lancia sì.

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

Riferimenti: [capitolo 6](06-dai-token-al-codice.md) per i controlli sui token; [capitolo 7](07-tailwind-css.md) per `lint:css`; [capitolo 9](09-storybook.md) per i quattro livelli di test; capitolo 13 per le regole; capitolo 14 per test visivi e lista di verifica.

## Passo 6: pubblicare

Tutto questo passo è **da aggiungere**: il `package.json` di riferimento ha `"private": true` e non dichiara che cosa esporre. La configurazione che segue è stata provata su una copia della cartella: il pacchetto si costruisce, si impacchetta e si installa in un'applicazione nuova.

![Dalle sorgenti al pacchetto, e dal codice al catalogo Storybook](images/b06-pacchetto-e-catalogo.svg)

### Che cosa entra nel pacchetto

| Contenuto | File | A chi serve |
| --- | --- | --- |
| Componenti compilati | `dist-lib/index.js` | all'applicazione |
| Tipi | `dist-lib/types/` | a TypeScript e all'AI, che ci legge le proprietà |
| Stili dei componenti | `dist-lib/components.css` | all'applicazione |
| Variabili dei token | `tokens/tokens.css` | ai componenti |
| Tema di Tailwind | `tokens/theme.css` | alle utility dell'applicazione |
| Token sorgente | `tokens/tokens.json` | all'AI, che ci legge le descrizioni |
| Regole | `docs/`, `CLAUDE.md` | alle persone e all'AI |

Restano fuori le storie, l'applicazione di prova e gli script.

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
  "files": ["dist-lib", "tokens/tokens.css", "tokens/theme.css", "tokens/tokens.json", "docs", "CLAUDE.md"],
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

### Il `CLAUDE.md` del pacchetto

Il `CLAUDE.md` del repository parla a chi modifica il design system. Quello che entra nel pacchetto parla a chi lo usa, e ha percorsi diversi. Nel repository conviene tenerli separati: quello per chi modifica resta nella radice, quello per chi usa si scrive nel passo 7 e si copia nelle applicazioni. Nel campo `files` metti il secondo.

### Controlla prima di pubblicare

```powershell
npm run build:lib
```

```powershell
npm pack --dry-run
```

Il secondo comando elenca i file che entrerebbero nel pacchetto, senza pubblicare nulla. Sulla copia di prova sono diciotto file per circa 12 kB: i componenti, i tipi, i tre file dei token, i due documenti e `CLAUDE.md`. Se nell'elenco compaiono le storie o `example-app/`, correggi `files`.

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

Riferimenti: [capitolo 9](09-storybook.md) per il catalogo; capitolo 15 per l'evoluzione del sistema.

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

I tre file fanno cose diverse: `theme.css` dà a Tailwind i nomi delle utility (`p-md`, `bg-action-primary`), `tokens.css` definisce le variabili che i componenti leggono, `components.css` contiene gli stili dei componenti. Se un componente appare senza stile, manca uno degli ultimi due.

### Usa i componenti

```tsx
import { useState } from 'react';
import { Button, Card, Dialog, Notice } from '@mia-azienda/design-system';

export function Ordine() {
  const [aperta, setAperta] = useState(false);
  const [messaggio, setMessaggio] = useState('');
  const chiudi = () => setAperta(false);

  return (
    <main className="mx-auto flex max-w-(--container-sm) flex-col gap-lg p-lg">
      <h1 className="text-xl font-semibold">Ordini</h1>
      <Card
        title="Ordine 1042"
        level={2}
        actions={
          <Button variant="danger" onClick={() => setAperta(true)}>
            Elimina ordine
          </Button>
        }
      >
        <p>Rossi Srl, spedito.</p>
      </Card>
      <Notice>{messaggio}</Notice>
      <Dialog
        open={aperta}
        title="Eliminare l'ordine 1042?"
        onClose={chiudi}
        actions={
          <>
            <Button variant="secondary" onClick={chiudi}>
              Annulla
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                chiudi();
                setMessaggio('Ordine 1042 eliminato.');
              }}
            >
              Elimina
            </Button>
          </>
        }
      >
        L'azione non si può annullare.
      </Dialog>
    </main>
  );
}
```

La pagina non contiene colori, misure o font: le classi di layout vengono dal tema, tutto il resto dai componenti. La regione `Notice` esiste dall'inizio, vuota, e riceve il testo dopo l'eliminazione.

### Porta le istruzioni per l'AI

Senza un file di istruzioni nella radice dell'applicazione, l'assistente non sa che il design system esiste, e scrive pulsanti suoi. Il file per chi usa il sistema è diverso da quello per chi lo modifica: indica i file dentro il pacchetto installato.

```markdown
# Istruzioni per l'assistente AI

Questa applicazione usa il design system `@mia-azienda/design-system`.

## Fonti di verità

- Componenti: si importano da `@mia-azienda/design-system`. Le proprietà di ciascuno sono in
  `node_modules/@mia-azienda/design-system/dist-lib/types/`. Prima di creare un elemento nuovo,
  controlla se esiste già.
- Token: `node_modules/@mia-azienda/design-system/tokens/tokens.json`, con la descrizione di ogni ruolo.
- Regole d'uso: `node_modules/@mia-azienda/design-system/docs/regole-d-uso.md`.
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
```

Le regole di accessibilità, dei testi e di Tailwind del `CLAUDE.md` del libro valgono anche qui: copiale e togli quelle che parlano di file che l'applicazione non ha.

### Un modello di progetto

Quando la prima applicazione funziona, tienine una copia ridotta all'essenziale: `package.json` con il design system tra le dipendenze, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/app.css`, `src/main.tsx` con una pagina di esempio, e `CLAUDE.md`. È il punto di partenza di ogni applicazione successiva. Nella cartella di riferimento il pezzo più vicino è `example-app/`, che però importa i componenti da `src/` e non dal pacchetto.

### La prima schermata generata dall'AI

Una richiesta completa dice quattro cose: i dati, le azioni, gli stati, i permessi. E chiude con la frase che evita le invenzioni:

> Crea la schermata di elenco degli ordini. Dati: numero, cliente, stato, totale. Azione principale: "Nuovo ordine". Azione distruttiva: "Elimina", con conferma in un `Dialog` e l'esito in un `Notice`. Stati: elenco pieno, nessun ordine. Usa solo i componenti di `@mia-azienda/design-system` e le utility del tema. Se manca un componente, dimmelo e non crearlo.

Poi rileggi il risultato con la lista di controllo:

- [ ] ogni colore, spaziatura e font viene da un token o da una utility del tema;
- [ ] c'è un solo pulsante `primary`;
- [ ] i pulsanti distruttivi chiedono conferma e dicono che cosa eliminano;
- [ ] il focus va dove l'utente se lo aspetta dopo ogni azione;
- [ ] gli stati vuoto ed errore esistono, o sono segnalati come mancanti;
- [ ] nessun componente è stato ricreato nella pagina.

Altri prompt di esempio sono nel file `ai/prompt-di-esempio.md` del repository del libro.

Riferimenti: [capitolo 7](07-tailwind-css.md) per il tema e le utility; [capitolo 8](08-componenti-react.md) per l'applicazione di esempio; capitolo 12 per le schermate con filtri, tabelle e azioni di gruppo.

## Mantenerlo nel tempo

### Aggiornare le applicazioni

Ogni applicazione dichiara la versione che usa. Con l'intervallo predefinito di npm (`^1.4.2`) riceve da sola correzioni e aggiunte, e mai una versione che rompe.

Per una versione che rompe, la sequenza è questa:

1. **Annuncia prima di togliere.** Nella versione precedente, segna come deprecato ciò che sparirà: nel README del componente, nel registro delle modifiche e, per un token, nella sua `$description`.
2. **Tieni il vecchio e il nuovo insieme** per almeno una versione, quando è possibile.
3. **Scrivi i passi di migrazione** nel registro delle modifiche: che cosa cercare nel codice e con che cosa sostituirlo. Sono istruzioni che si possono dare così come sono a un assistente AI.
4. **Togli**, e fai salire la prima parte del numero.

Prima di cambiare un token esistente, cerca dove è usato: nel design system con una ricerca del nome della variabile, nelle applicazioni chiedendo a chi le mantiene.

### Chi decide che cosa entra

Una richiesta passa per tre domande, in quest'ordine:

1. **Esiste già qualcosa che lo fa?** Spesso sì, con un altro nome. La risposta è un rimando alla documentazione, e forse una descrizione da migliorare.
2. **Serve a più di una schermata?** Se serve una volta sola, resta nell'applicazione, costruito con i token. Diventa parte del sistema quando torna una seconda volta.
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

Riferimenti: capitolo 15 per l'evoluzione del sistema senza rompere ciò che esiste.

## Lista di controllo finale

Prima di iniziare:

- [ ] Decisioni scritte: nome, marchio, lingue, temi, applicazioni, registro, responsabile.

Passo 1, il repository:

- [ ] Dipendenze installate, script in `package.json`, struttura creata.
- [ ] Primo `CLAUDE.md` nella radice.

Passo 2, i token:

- [ ] `tokens.json` in formato DTCG, con una `$description` per ogni ruolo.
- [ ] `npm run validate:tokens` e `npm run build:tokens` passano.
- [ ] `node tokens/contrast.mjs` non trova coppie sotto la soglia.

Passo 3, i componenti:

- [ ] Ogni componente ha README, CSS, tipi e una storia per variante e stato.
- [ ] Ogni componente si usa da tastiera, con il focus visibile.
- [ ] Il pannello Accessibility non segnala violazioni.
- [ ] L'applicazione di prova usa tutti i componenti.

Passo 4, lingue e temi (se previsti):

- [ ] Nessun testo scritto dentro i componenti; dizionari con le stesse chiavi.
- [ ] Ogni tema è nei token, e il contrasto è verificato per ogni tema.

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
