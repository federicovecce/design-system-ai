# Capitolo 7: Tailwind CSS

Tailwind CSS è la libreria di classi di utilità più diffusa, e gli assistenti AI la conoscono molto bene. Proprio per questo va guidata. Senza un tema, un assistente che scrive `bg-blue-500` e `p-4` produce interfacce con i colori e le spaziature predefinite di Tailwind, non i nostri. È il problema del capitolo 1, di nuovo, in una forma più veloce.

Questo capitolo collega Tailwind ai token. Il tema non lo scriviamo a mano: lo genera la build del capitolo 6, e Tailwind legge i nomi dei token come nomi di utility.

Versione del design system: `design-system/capitolo-07/`.

## Che cos'è Tailwind

Tailwind non dà componenti. Dà classi di utilità, una per proprietà CSS:

```html
<p class="mt-md text-sm text-text-secondary">Testo di supporto.</p>
```

Ogni classe fa una cosa sola: `mt-md` imposta un margine, `text-sm` una dimensione di font, `text-text-secondary` un colore. Nei capitoli 3 e 4 abbiamo usato classi di componente, `button button--primary`, che nascondono lo stile dietro un nome. Le utility lo mostrano direttamente nel markup.

Le due strade non si escludono, e il capitolo le confronta alla fine. Qui il punto è un altro: perché l'AI le ama, e perché senza un tema diventano un problema. Le utility di Tailwind sono scritte in modo semplice e ripetitivo, quindi un modello le produce bene. Ma i nomi predefiniti (`blue-500`, `gray-200`, `p-4`) non sono i nostri. Un'interfaccia costruita con quei nomi funziona, e non assomiglia al design system.

## Installazione

Questo libro usa Tailwind 4 con la sua CLI. Non serve un bundler: basta un file di ingresso e un comando.

```
npm install -D tailwindcss @tailwindcss/cli
```

Il file di ingresso è `styles/app.css`:

```css
@import "tailwindcss";
@import "../tokens/theme.css";

@source "../examples";
@source "../components";
```

Tre righe, con due differenze rispetto a Tailwind 3. La prima: la configurazione non sta in un file JavaScript, `tailwind.config.js`, ma nel CSS. Il tema si scrive con la direttiva `@theme`. La seconda: `@source` dice dove cercare le classi usate. Tailwind genera solo le utility che trova in quei file, e il resto non entra nel CSS finale.

Il comando di build è:

```
npm run build:css
```

Produce `dist/app.css`. La cartella `dist/` non si salva nel repository: si genera.

> Il libro avrebbe potuto usare Vite, che è il modo più comune di integrare Tailwind in un progetto con framework. Per un capitolo sul tema, la CLI basta e mostra meno cose da imparare. Vite si aggiunge quando il progetto ha un bundler, per esempio con i componenti React.

## Il tema generato dai token

Dentro `@theme`, Tailwind legge variabili con un nome speciale. Il prefisso decide quale utility la usa:

| Variabile nel tema | Utility |
|---|---|
| `--color-*` | `bg-*`, `text-*`, `border-*` |
| `--spacing-*` | `p-*`, `m-*`, `gap-*`, `min-h-*` |
| `--radius-*` | `rounded-*` |
| `--text-*` | `text-*` (dimensione del font) |
| `--font-*` | `font-*` (famiglia) |
| `--font-weight-*` | `font-*` (peso) |
| `--leading-*` | `leading-*` |
| `--breakpoint-*` | `md:`, `lg:` (media query) |
| `--container-*` | `max-w-*`, `@md:` (contenitori) |

Il file `tokens/theme.css` è un terzo output della build del capitolo 6, accanto a `tokens.css` e `tokens.ts`. Ogni token diventa una variabile del tema con il nome giusto, secondo la tabella di corrispondenza che lo script applica:

| Token in `tokens.json` | Variabile nel tema | Utility |
|---|---|---|
| `semantic.color.action.primary` | `--color-action-primary` | `bg-action-primary` |
| `space.md` | `--spacing-md` | `p-md` |
| `radius.md` | `--radius-md` | `rounded-md` |
| `typography.fontSize.md` | `--text-md` | `text-md` |
| `typography.fontFamily.sans` | `--font-sans` | `font-sans` |
| `typography.fontWeight.medium` | `--font-weight-medium` | `font-medium` |
| `typography.lineHeight.body` | `--leading-body` | `leading-body` |
| `layout.breakpoint.md` | `--breakpoint-md` e `--container-md` | `md:`, `@md:` |
| `target.min` | `--spacing-target-min` | `min-h-target-min` |

Due scelte della tabella meritano una spiegazione.

**Solo i semantici.** Il tema contiene `color.action.primary` (il semantico), non `color.brand.600` (il primitivo). Lo script esclude i primitivi: un'utility `bg-brand-600` non esiste, perché il nome del primitivo non è nel tema. È la regola del capitolo 2, ora imposta dalla build.

**Le soglie sono anche contenitori.** Il capitolo 5 ha definito `sm`, `md` e `lg` per la pagina. Tailwind li usa per `md:` (la finestra) e per `@md:` (il contenitore). Lo script scrive lo stesso valore in entrambi i namespace: così il contenitore e la pagina usano la stessa soglia.

### Togliere la palette predefinita

Tailwind arriva con una palette di colori, spaziature, raggi, ombre e larghezze. Se la lasciamo, `bg-blue-500` compila, e l'AI la userà. Il tema toglie quei namespace prima di aggiungere i nostri:

```css
@theme {
  --color-*: initial;
  --spacing-*: initial;
  --radius-*: initial;
  --text-*: initial;
  --font-*: initial;
  --leading-*: initial;
  --breakpoint-*: initial;
  --container-*: initial;
  --shadow-*: initial;

  --color-action-primary: #1f6f78;
  /* ...il resto dei token... */
}
```

La prima parte svuota i namespace. La seconda riempie solo con i token. Il risultato si verifica nel CSS compilato: non ci sono colori in formato `oklch`, che è il formato della palette predefinita di Tailwind 4. `shadow-sm` non esiste più, perché le ombre non fanno parte del sistema.

Un dettaglio sulle soglie. Il valore predefinito di `sm` è 40rem; il nostro è 30rem. `md` e `lg` coincidono con i predefiniti (48rem e 64rem). Li scriviamo lo stesso, perché il sistema deve dire da sé quali soglie usa, senza affidarsi a un default.

### Il tema non contiene riferimenti

`tokens.css` usa `var(--color-brand-600)` per i riferimenti, perché il browser li risolve. Il tema non può fare lo stesso: Tailwind copia i valori nelle sue utility e non segue la catena. Per questo `theme.css` contiene valori finali, come `#1f6f78`, calcolati dalla stessa funzione di lettura di `tokens.ts`. Le due versioni non possono divergere, perché `npm run check:tokens` le confronta entrambe con `tokens.json`.

## Responsive

Il capitolo 5 ha messo le soglie di pagina in `docs/breakpoint.md`. Con il tema, le classi responsive usano quelle soglie:

```html
<main class="mx-auto flex min-h-screen max-w-column-min flex-col justify-center p-lg md:p-xl">
```

`md:p-xl` si applica da 48rem in su, come la soglia `md` del capitolo 5. Il limite del capitolo 5 era che una variabile CSS non funziona dentro `@media`. Tailwind risolve il problema alla build: `md:` viene trasformato in una media query con il valore numerico.

Per i componenti, Tailwind 4 usa le container query. La variante `@md:` guarda la larghezza del contenitore, non della finestra:

```html
<div class="@container rounded-md border border-border-default p-md">
  <p class="text-sm text-text-secondary @md:text-md">Testo che cambia con la larghezza del contenitore.</p>
</div>
```

Il contenitore deve dichiarare `@container`. Il testo cambia quando il contenitore supera 48rem, anche se la finestra è più stretta. È la scelta del capitolo 5: il componente decide in base allo spazio che ha, la pagina in base alla finestra.

## Utility o classi dei componenti?

Ci sono tre strade:

1. **Solo utility**: ogni elemento porta le sue classi, nel markup.
2. **Classi di componente con `@apply`**: il CSS del componente richiama le utility, così il markup resta semplice.
3. **Uso misto**: le utility per il layout e la composizione della pagina, i componenti per tutto ciò che ha stati e varianti.

Il libro sceglie la terza. Le utility servono a disporre gli elementi: margini, colonne, allineamenti. I componenti servono a ciò che ha stati e varianti: un pulsante ha `primary`, `danger`, `hover`, `focus-visible`, `disabled`. Scriverli con sole utility vuol dire ripetere la stessa lista di classi in ogni pulsante della pagina, e cambiare il pulsante diventa una modifica in cento posti.

Ecco il pulsante del capitolo 3, con Tailwind. Lo stesso aspetto, con le utility del tema:

```html
<button type="button"
  class="inline-flex min-h-target-min items-center justify-center gap-sm rounded-md border border-transparent bg-action-primary px-md py-sm text-md font-medium text-text-on-action hover:bg-action-primary-hover focus-visible:outline-2 focus-visible:outline-focus disabled:opacity-50">
  Salva
</button>
```

Sono diciotto classi, contro una classe di componente. Il file `examples/bottone-tailwind.html` lo mostra accanto al login. Per un pulsante unico è accettabile. Per un sistema con centinaia di pulsanti, il componente vince: è un solo punto da cambiare.

### Stati e varianti

Le varianti di Tailwind coprono gli stati del capitolo 3:

- `hover:` per il puntatore sopra l'elemento;
- `focus-visible:` per il focus da tastiera, come nel componente;
- `disabled:` per i controlli disabilitati;
- `aria-invalid:` per i campi con errore, collegato all'attributo `aria-invalid="true"` del capitolo 4.

Tutte e quattro compaiono nel CSS compilato. Il focus visibile non va mai tolto: `focus-visible:outline-2 focus-visible:outline-focus` usa il colore di focus del sistema, quindi resta riconoscibile in ogni tema.

## I valori arbitrari

Tailwind permette di scrivere un valore direttamente nella classe, tra parentesi quadre:

```html
<button class="bg-[#1f6f78] p-[13px]">Salva</button>
```

È comodo, ed è il primo errore che un assistente AI fa. Il valore `#1f6f78` è il colore del token, ma non è collegato al token: se il token cambia, il pulsante resta com'è. `p-[13px]` non è nemmeno nella scala del sistema.

Lo stesso vale per le spaziature numeriche: `p-4` e `gap-2` sono valori della scala predefinita di Tailwind, non i nostri. Con il tema, `p-4` non compare nel CSS compilato: la scala numerica passa per i namespace di spaziatura, che abbiamo svuotato. Il controllo resta come seconda linea: se qualcuno ripristina la scala, la regola sul testo delle classi continua a valere. Il sistema usa i nomi dei token, `p-md` e `gap-sm`.

Il controllo è in `styles/lint.mjs`. Legge le classi dei file HTML in `examples/` e `components/` e segnala due cose:

- ogni classe con una parentesi quadra, cioè un valore arbitrario;
- ogni spaziatura numerica (`p-4`, `gap-2`, `mx-3`).

Il controllo dà un messaggio per ogni problema, con il file e la riga. Per provarlo, abbiamo scritto una pagina con `bg-[#1f6f78] p-4 gap-2`: il controllo ha trovato tre errori e ha esito 1. La pagina corretta ha esito 0.

Il controllo non sostituisce la revisione. Non sa se una classe è giusta nel contesto: `p-md` passa, ma può essere la spaziatura sbagliata per quella riga. Garantisce solo che la classe appartenga al sistema.

## Regole per l'AI

Le regole entrano in `CLAUDE.md`, perché l'assistente le deve seguire ogni volta:

- usa solo le utility del tema: `bg-action-primary`, `text-text-danger`, `p-md`, `text-md`;
- non scrivere valori arbitrari (`bg-[...]`, `p-[...]`) né spaziature numeriche (`p-4`, `gap-2`);
- dopo una modifica al CSS, esegui `npm run build:css`, poi `npm run lint:css`;
- per i pulsanti usa il componente `button` con una variante, non le utility.

Il prompt di esempio cambia di conseguenza:

> Crea una pagina di login. Usa il componente `button` (variante `primary`) per l'invio. Per il resto usa solo le utility del tema in `design-system/capitolo-07/` (es. `p-md`, `bg-surface-subtle`, `text-text-secondary`). Non scrivere valori arbitrari né spaziature numeriche.

Il prompt non chiede "rendila bella": chiede di usare i nomi del sistema. È la differenza tra un'interfaccia che assomiglia al design system e una che lo è.

## Il repository dopo questo capitolo

```
design-system/capitolo-07/
├── package.json        # script: build:tokens, build:css, lint:css, check
├── tsconfig.json
├── styles/
│   ├── app.css         # entrata di Tailwind: @import e @source
│   └── lint.mjs        # controllo delle utility
├── tokens/
│   ├── tokens.json     # fonte di verità, invariata nei valori rispetto al capitolo 6
│   ├── build.mjs       # genera tokens.css, tokens.ts e theme.css
│   ├── theme.css       # nuovo, generato per @theme
│   └── ...
├── examples/
│   ├── pagina-login.html      # pagina con utility e componente button
│   └── bottone-tailwind.html  # pulsante e varianti con sole utility
├── components/         # invariati rispetto al capitolo 6
├── dist/               # generato da build:css, non nel repository
└── docs/               # invariato
```

I componenti non cambiano. Continuano a usare `tokens.css` con le stesse variabili, e funzionano anche senza Tailwind.

## Prova

Apri un terminale nella cartella `design-system/capitolo-07/`.

1. Esegui `npm install`, poi `npm run build:css`. Deve comparire `dist/app.css`.
2. Cerca `.bg-action-primary` in `dist/app.css`. La regola deve usare `var(--color-action-primary)`.
3. Cerca `oklch`: non deve comparire. Se compare, la palette predefinita è ancora nel tema.
4. Esegui `npm run lint:css`. Deve dire che non ci sono valori arbitrari.
5. In `examples/pagina-login.html`, sostituisci `p-lg` con `p-4` e rilancia `npm run lint:css`. Deve segnalare la riga.
6. Riporta la classe e rilancia il controllo: deve passare.

Poi cambia un token. In `tokens/tokens.json`, porta `semantic.color.action.primary` a `{color.brand.700}`, rigenera con `npm run build:tokens`, rilancia `npm run build:css`, e controlla che `.bg-action-primary` in `dist/app.css` usi il nuovo colore. Ripristina il valore originale.

## Errori tipici

**Usare la palette predefinita.** `bg-blue-500` non esiste più nel tema. Se l'assistente lo scrive, la regola non compare nel CSS e il pulsante non ha colore. Il controllo lo segnala, ma l'errore si vede subito anche nel browser.

**Copiare il valore nella classe.** `bg-[#1f6f78]` sembra funzionare, ma non segue il token. Il controllo lo vieta.

**Dimenticare `build:css`.** Dopo una modifica al tema, il CSS compilato è vecchio. Il sintomo è un colore che non cambia. Esegui sempre la build prima di guardare la pagina.

**Scrivere `md:` pensando al contenitore.** `md:` guarda la finestra, `@md:` guarda il contenitore. Il contenitore deve avere `@container`, altrimenti `@md:` non fa nulla.

**Spezzare il componente in utility.** Il pulsante con diciotto classi copiate in quaranta punti è il sintomo: il componente andava usato.

## Domande frequenti

**Perché non lasciare la palette predefinita e usare solo i nostri nomi?** Perché l'AI la userebbe. Un modello che vede `blue-500` in tutti i suoi esempi lo scrive, anche se nel progetto non esiste. Toglierla rende l'errore impossibile.

**Il tema deve contenere tutti i token?** No. Entrano solo i token che diventano utility: colori semantici, spaziature, raggi, font, soglie. `layout.column` e `layout.list` sono in `--container-*`, perché servono a `max-w-*`. Le variabili che non sono utility restano nel `tokens.css`.

**Posso aggiungere una utility che il sistema non ha?** Non nel codice di un componente o di una pagina. Il token va aggiunto a `tokens.json`, con la sua `$description`, dopo la conferma prevista dal capitolo 2 e dal `CLAUDE.md`.

**Cosa cambia se passo a Vite?** Il tema non cambia: `theme.css` e `app.css` restano uguali. Cambia solo il comando di build, che diventa il plugin di Vite. È il passo naturale quando il progetto ha un bundler.

## Verifica

- [ ] `theme.css` è generato dalla build e contiene solo token, senza primitivi.
- [ ] `dist/app.css` non contiene `oklch`.
- [ ] `.bg-action-primary` usa `var(--color-action-primary)`.
- [ ] `md:` e `@md:` usano le soglie del capitolo 5.
- [ ] `npm run lint:css` passa sulle pagine di esempio.
- [ ] `npm run check` passa: token, componenti, utility e TypeScript.

## Esercizio

Scrivi una pagina con un titolo, un paragrafo e due pulsanti: "Salva" (primario) e "Annulla" (secondario). Usa solo utility del tema per il layout, e il componente `button` per i pulsanti. Poi:

1. esegui `npm run build:css` e `npm run lint:css`;
2. aggiungi una classe `p-[13px]` a un elemento e controlla che il lint la segnali;
3. aggiungi una variante `md:` che cambia la spaziatura e controlla in `dist/app.css` che sia dentro una media query da 48rem.

## Riepilogo

- Tailwind 4 si configura nel CSS, con `@theme`: non serve un file JavaScript.
- `tokens/theme.css` è generato dalla build del capitolo 6: ogni token diventa una variabile del tema con il nome che la utility usa.
- Il tema toglie la palette, le ombre e le larghezze predefinite: resta solo il sistema.
- Le soglie di pagina diventano anche soglie di contenitore, così `md:` e `@md:` usano gli stessi valori.
- I valori arbitrari e le spaziature numeriche sono vietati, e `npm run lint:css` lo controlla.
- Le utility servono al layout; il componente `button` resta per ciò che ha stati e varianti.

Nel prossimo capitolo i componenti diventano React, e il tema di questo capitolo entra nell'applicazione.
