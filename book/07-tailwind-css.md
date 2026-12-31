<!--
Livello: intermedio
Dipendenze: capitoli 5 e 6
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 7: Tailwind CSS

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai collegare Tailwind ai token con un tema generato, e decidere quando usare le utility e quando i componenti.

Tailwind CSS è la libreria di classi di utilità più diffusa, e gli assistenti AI la conoscono molto bene. Proprio per questo va guidata. Senza un tema, un assistente che scrive `bg-blue-500` e `p-4` produce interfacce con i colori e le spaziature predefinite di Tailwind, non quelli del sistema. È il problema del capitolo 1, di nuovo, in una forma più veloce.

Questo capitolo collega Tailwind ai token. Il tema non si scrive a mano: lo genera la build del capitolo 6, e Tailwind legge i nomi dei token come nomi di utility.

Versione del design system: `design-system/capitolo-07/`.

## Che cos'è Tailwind

Tailwind non dà componenti. Dà classi di utilità, una per proprietà CSS:

```html
<p class="mt-md text-sm text-text-secondary">Testo di supporto.</p>
```

Ogni classe fa una cosa sola: `mt-md` imposta un margine, `text-sm` una dimensione di font, `text-text-secondary` un colore. Nei capitoli 3 e 4 abbiamo usato classi di componente, `button button--primary`, che nascondono lo stile dietro un nome. Le utility lo mostrano direttamente nel markup.

Una utility si legge così:

- la prima parte dice la proprietà: `m` sta per margine, `p` per padding, `gap` per lo spazio tra figli, `rounded` per gli angoli, `bg` per lo sfondo, `text` per il colore o la dimensione del testo;
- la seconda parte dice il valore, e il tema decide quali valori esistono: `mt-md` usa `--spacing-md`, `mt-lg` usa `--spacing-lg`, `mt-7` non esiste nel sistema;
- il segno meno nega il valore: `-mt-xs` alza l'elemento di 4 px;
- i prefissi di variante cambiano quando la classe si applica: `hover:`, `md:`, `@md:`, `focus-visible:`.

Una pagina è quindi un elenco di classi, ognuna con un'unica responsabilità. Per cambiare l'aspetto di un elemento si cambiano le sue classi, nel markup, senza aprire un file CSS. È il vantaggio per chi scrive, e anche per l'AI: il markup dice tutto ciò che l'elemento fa.

Il costo è la lunghezza del markup. Un elemento con dieci utility ha dieci nomi da leggere. Per questo il capitolo indica quando usare un componente invece di un'utility lunga.

Le due strade non si escludono, e il capitolo le confronta alla fine. Qui il punto è un altro: perché l'AI le ama, e perché senza un tema diventano un problema. Le utility di Tailwind sono scritte in modo semplice e ripetitivo, quindi un modello le produce bene. Ma i nomi predefiniti (`blue-500`, `gray-200`, `p-4`) non sono quelli del sistema. Un'interfaccia costruita con quei nomi funziona, e non assomiglia al design system.

## Come funziona Tailwind

Tailwind non è una libreria di stili pronti da includere. È un compilatore: legge i tuoi file, trova le classi che usi, e scrive un CSS che contiene solo quelle. Per capirlo servono quattro aspetti: la scansione, la generazione, il tema come variabili e i layer.

![Quattro passi in fila: pagine e componenti, scansione, generazione e dist/app.css. Sotto la generazione arriva theme.css, generato dai token](images/07-01-pipeline-tailwind.svg)

*Figura 7.1: dalle classi scritte nel markup a `dist/app.css`, con il tema generato dai token.*

### 1. La scansione

Tailwind cerca nei file indicati con `@source` (e, per impostazione, nel progetto) ogni stringa che assomiglia a una classe. Non esegue l'HTML né il JavaScript: è una ricerca di testo. Ne seguono due conseguenze:

- una classe costruita a runtime, come `'text-' + colore`, non viene trovata: Tailwind vede `text-` e non sa quale colore sarà. Le classi vanno scritte per intero, anche in un file JavaScript o TypeScript;
- un commento o una stringa che contiene `p-4` viene trovato lo stesso. La scansione non distingue il markup dal testo.

Quando la classe dipende da un dato, la forma sicura è una mappa con le classi intere, che la scansione trova:

```ts
const coloreTesto = {
  spedito: 'text-text-default',
  in_ritardo: 'text-text-danger',
} as const;

<span className={coloreTesto[stato]}>…</span>
```

Tailwind ha anche la direttiva `@source inline()`, che elenca nel CSS classi da generare comunque: con la mappa non serve, perché le classi sono già scritte nel codice. Il controllo delle classi descritto più avanti, però, legge solo gli attributi `class` e `className`: i valori di una mappa li verifica la revisione, non lo script.

### 2. La generazione

Per ogni stringa trovata, Tailwind verifica se corrisponde a una utility e a un valore esistente. Se sì, scrive la regola CSS. Se no, non scrive nulla. Nel `dist/app.css` del repository compaiono `.bg-action-primary` e `.bg-surface-subtle`, perché i valori esistono nel tema. Non compare `.bg-blue-500`: il valore non esiste, e la classe non genera niente. Un errore di battitura non rompe la build: la regola semplicemente manca, e l'elemento non ha lo stile.

### 3. Il tema come variabili

Il blocco `@theme` non genera solo utility: scrive anche variabili CSS nel layer `theme`, dentro `:root`:

```css
@layer theme {
  :root, :host {
    --color-action-primary: #1f6f78;
  }
}
```

`:host` è la radice di un componente con Shadow DOM: Tailwind la aggiunge perché le variabili valgano anche lì.

L'utility `bg-action-primary` diventa una regola che legge quella variabile:

```css
.bg-action-primary {
  background-color: var(--color-action-primary);
}
```

Il valore non è copiato dentro la regola: la regola punta alla variabile. È il motivo per cui il tema può essere cambiato in un contesto, per esempio in un blocco `[data-theme="dark"]`, senza ricompilare il CSS. Il tema e le utility restano un unico sistema.

### 4. I layer

Tailwind 4 dichiara l'ordine dei layer all'inizio del CSS compilato:

```css
@layer properties;
@layer theme, base, components, utilities;
```

Il layer `properties` contiene solo valori di riserva per alcune variabili interne di Tailwind, e qui non ci riguarda. Gli altri quattro sono quelli che contano:

- `theme` contiene le variabili;
- `base` contiene il reset (preflight): azzera margini e padding, imposta `box-sizing: border-box`, ed è la ragione per cui un `<h1>` non ha più il margine predefinito;
- `components` è disponibile per i CSS di componente da tenere in un layer;
- `utilities` contiene le classi come `.p-md`.

![Cinque fasce di priorità: in cima il CSS senza layer, come tokens.css e button.css, che batte tutti i layer; sotto utilities, components, base e theme](images/07-02-layer-cascata.svg)

*Figura 7.2: le fasce di priorità della cascata, dal CSS senza layer, che vince su tutti, al layer `theme`.*

Quando due regole competono sullo stesso elemento, vince quella del layer più in fondo nell'ordine. Per questo `utilities` batte `base`: `p-md` vince sul reset.

Attenzione a un caso che nel sistema del libro esiste già. Il CSS che non sta in nessun layer, come `components/button/button.css` e `tokens/tokens.css`, batte **tutti** i layer, per la regola della specifica CSS. Se `.button` ha un padding e aggiungi `p-md` al pulsante, vince il padding del componente, non l'utility. Non è un difetto da correggere in Tailwind: è la conseguenza di avere due sistemi di stile. Per questo il capitolo consiglia di usare le utility per il layout esterno al componente e di non sovrascrivere il padding del componente con un'utility.

### Le varianti

Un prefisso come `hover:` o `md:` non cambia la classe: cambia la regola che Tailwind scrive. Ecco alcuni casi, presi dal CSS compilato:

```css
/* hover:bg-action-primary-hover, solo dove esiste un puntatore */
@media (hover: hover) {
  .hover\:bg-action-primary-hover:hover {
    background-color: var(--color-action-primary-hover);
  }
}

/* md:p-xl */
@media (width >= 48rem) {
  .md\:p-xl {
    padding: var(--spacing-xl);
  }
}

/* @md:text-md, dentro un contenitore con @container */
@container (width >= 48rem) {
  .\@md\:text-md {
    font-size: var(--text-md);
  }
}
```

La variante `hover:` è avvolta in `@media (hover: hover)`: su un telefono, dove non c'è un puntatore, l'effetto non si applica, e non resta "bloccato" dopo un tocco. Il componente `button` del capitolo 3 non lo fa; è una differenza da conoscere.

Le varianti sono quindi di tre tipi: uno stato (`hover:`, `focus-visible:`, `disabled:`), un attributo ARIA (`aria-invalid:`, che legge l'attributo `aria-invalid="true"`), o una soglia (`md:` per la finestra, `@md:` per il contenitore). Tailwind le combina, e il loro ordine nel CSS è fisso: un `hover:` vince su una utility base.

### L'ordine nel markup non conta

Se un elemento ha due classi che impostano la stessa proprietà, come `p-md p-lg`, vince quella che Tailwind scrive più avanti nel CSS. Non vince quella scritta per ultima nell'attributo `class`. L'ordine nel CSS dipende dalla proprietà e dal valore, non dal markup. È un errore comune: chi scrive `p-lg p-md` pensa che valga `p-md`, e in realtà il risultato dipende dal CSS compilato. La regola è semplice: non mettere due utility sulla stessa proprietà. Se servono, usa una sola classe con la variante giusta.

## Installazione

Questo libro usa Tailwind 4 con la sua CLI. Non serve un bundler: basta un file di ingresso e un comando.

```bash
npm install -D tailwindcss @tailwindcss/cli
```

Il file di ingresso è `styles/app.css`:

```css
@import "tailwindcss";
@import "../tokens/theme.css";

@source "../examples";
@source "../components";
```

Quattro righe, con due differenze rispetto a Tailwind 3.

La prima riga, `@import "tailwindcss"`, porta tre cose: il tema predefinito (variabili per colori, spaziature, font, ombre e molto altro), il reset (preflight) e le utility. Il tema predefinito si svuota nel passo successivo; il reset resta, perché serve a tutti gli elementi.

La seconda riga, `@import "../tokens/theme.css"`, aggiunge il tema del sistema. Arriva dopo il tema predefinito: la sua prima istruzione lo svuota, e il resto lo sostituisce con i token.

Le righe `@source` dicono dove cercare le classi. Tailwind genera solo le utility che trova in quei file: il resto non entra nel CSS finale. È il secondo punto della sezione "Come funziona Tailwind".

Le due differenze con Tailwind 3 sono queste. La configurazione non sta in un file JavaScript, `tailwind.config.js`, ma nel CSS, dentro `@theme`. E il file di ingresso è un normale file CSS, che può importare altri CSS.

Il comando di build è:

```bash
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
| `--container-*` | `max-w-*`, `min-w-*`, `@md:` (contenitori) |

*Tabella 7.1: prefissi delle variabili del tema e utility corrispondenti.*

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
| `layout.column.min` | `--container-column-min` | `min-w-column-min` |
| `target.min` | `--spacing-target-min` | `min-h-target-min` |

*Tabella 7.2: dai token alle variabili del tema e alle utility.*

![Tre esempi di corrispondenza: il token semantic.color.action.primary diventa la variabile --color-action-primary e la utility bg-action-primary; space.md diventa --spacing-md e p-md; layout.breakpoint.md diventa --breakpoint-md e --container-md, usate da md: e @md:](images/07-03-token-tema-utility.svg)

*Figura 7.3: dal token alla variabile del tema e alla utility, in tre esempi.*

Due scelte della tabella meritano una spiegazione.

**Solo i semantici.** Il tema contiene `color.action.primary` (il semantico), non `color.brand.600` (il primitivo). Lo script esclude i primitivi: un'utility `bg-brand-600` non esiste, perché il nome del primitivo non è nel tema. È la regola del capitolo 2, ora imposta dalla build.

**Le soglie sono anche contenitori.** Il capitolo 5 ha definito `sm`, `md` e `lg` per la pagina. Tailwind li usa per `md:` (la finestra) e per `@md:` (il contenitore). Lo script scrive lo stesso valore in entrambi i namespace: così il sistema ha una sola scala di larghezze, e un'interfaccia che cambia a 48rem cambia allo stesso punto sia nella pagina sia in un contenitore. La scala unica è pensata per la pagina. Per un contenitore 48rem è grande: una card in una colonna laterale non ci arriva mai, e la soglia utile è spesso `@sm:`. Un componente che ha bisogno di una soglia sua la scrive nel proprio CSS, come dice il capitolo 5.

La scelta ha un prezzo, e va detto all'AI. In Tailwind standard `@md:` scatta a 28rem; qui a 48rem.

Con le larghezze la sorpresa è più grande. `max-w-md` non vale né 28rem né 48rem, ma 16px: per le utility di dimensione Tailwind cerca il nome prima nella scala di spaziatura, e lì `md` esiste già (`--spacing-md`). Lo stesso vale per `max-w-sm`, `w-lg`, `min-w-xs`. Un assistente che scrive `max-w-md` per un modulo stretto ottiene una colonna larga un dito, senza nessun errore. Per usare una larghezza della scala dei contenitori si scrive la variabile: `max-w-(--container-md)`. Il lint segnala le utility di dimensione con i nomi della spaziatura, e la regola è in `CLAUDE.md` e in `docs/breakpoint.md`. Le soglie scritte nel CSS di un componente, come dice il capitolo 5, restano dove sono: `@md:` serve alle pagine che compongono i componenti con le utility.

**Non tutti i token entrano.** `layout.list.max` è l'altezza massima dell'elenco della combo box. Nel namespace `--container-*` diventerebbe una larghezza, `max-w-list-max`: lo script lo esclude. `layout.column.min` entra, come `min-w-column-min`, perché è davvero una larghezza.

### Togliere il tema predefinito

Tailwind arriva con un tema completo: colori, spaziature, raggi, ombre, larghezze, ma anche pesi del font, spaziatura tra le lettere, sfocature, animazioni. Se resta, `bg-blue-500` compila, e l'AI lo userà. Il tema generato lo svuota per intero prima di aggiungere i token del sistema:

```css
@theme {
  --*: initial;

  --color-action-primary: #1f6f78;
  /* ...il resto dei token... */
}
```

La prima riga svuota tutto il tema predefinito, la seconda parte lo riempie solo con i token.

Svuotare un namespace alla volta (`--color-*: initial`, `--font-*: initial` e così via) sembra equivalente, ma non lo è: con nove namespace svuotati, `font-bold`, `tracking-wide`, `drop-shadow-md`, `blur-sm` e `animate-spin` compilavano ancora. `--font-*` non copre `--font-weight-*`, e le ombre interne, le sfocature, le animazioni hanno namespace propri. L'elenco è lungo e cambia da una versione all'altra di Tailwind: `--*: initial` non dipende dall'elenco.

Il risultato si verifica nel CSS compilato: non ci sono colori in formato `oklch`, che è il formato della palette predefinita di Tailwind 4, e `shadow-sm` o `font-bold` non generano nulla. (Una volta compare `oklab`: è il colore dei placeholder nel reset, non la palette.)

Restano le utility che non leggono il tema: `flex`, `items-center`, `rounded-full`, `cursor-pointer`, `outline-offset-2`. Non hanno valori da scegliere, quindi non possono portare fuori dal sistema.

Un dettaglio sulle soglie. Il valore predefinito di `sm` è 40rem; quello del sistema è 30rem. `md` e `lg` coincidono con i predefiniti (48rem e 64rem). Si scrivono lo stesso, perché il sistema deve dichiarare da sé tutte le sue soglie.

### Il tema non contiene riferimenti

`tokens.css` usa `var(--color-brand-600)` per i riferimenti, perché il browser li risolve. Il tema potrebbe fare lo stesso, perché `@theme` accetta `var()`. Ma i primitivi non sono nel tema: `var(--color-brand-600)` funzionerebbe solo nelle pagine che caricano anche `tokens.css`, e altrove il colore sparirebbe. Per questo `theme.css` contiene valori finali, come `#1f6f78`, calcolati dalla stessa funzione di lettura di `tokens.ts`. Le versioni non possono divergere, perché `npm run check:tokens` confronta `tokens.css`, `tokens.ts` e `theme.css` con `tokens.json`.

Una conseguenza da sapere. Una pagina che carica sia il CSS di Tailwind sia `tokens.css`, come la pagina di login, ha due definizioni di `--color-action-primary`: quella del tema, nel layer `theme`, e quella di `tokens.css`, fuori dai layer. Vince la seconda, per la regola dei layer vista sopra. Le due danno sempre lo stesso colore: la build le scrive dallo stesso `tokens.json`, e `npm run check:tokens` fallisce se divergono. È un'altra ragione per non modificarne una a mano.

### Due nomi per lo stesso token

Alcuni token hanno due nomi di variabile: uno in `tokens.css` e uno nel tema.

| Token | In `tokens.css` (componenti) | Nel tema (utility) |
|---|---|---|
| `space.md` | `--space-md` | `--spacing-md` |
| `typography.fontSize.md` | `--font-size-md` | `--text-md` |
| `typography.lineHeight.body` | `--line-height-body` | `--leading-body` |

*Tabella 7.3: token con un nome diverso in `tokens.css` e nel tema.*

I nomi del tema li impone Tailwind: è il prefisso che decide quale utility li usa. Il CSS dei componenti usa sempre i nomi di `tokens.css`, perché i componenti funzionano anche senza Tailwind. Un componente che scrive `var(--spacing-md)` funziona solo nelle pagine che caricano Tailwind; `npm run check:tokens` lo segnala, perché `--spacing-md` non è una variabile di `tokens.css`. La regola è anche in `CLAUDE.md`.

## Responsive

Il capitolo 5 ha messo le soglie di pagina in `docs/breakpoint.md`. Con il tema, le classi responsive usano quelle soglie:

```html
<main class="mx-auto flex min-h-screen max-w-(--container-sm) flex-col justify-center p-lg md:p-xl">
```

`md:p-xl` si applica da 48rem in su, come la soglia `md` del capitolo 5. `max-w-(--container-sm)` limita la pagina a 30rem, la soglia `sm`. Le parentesi tonde passano a Tailwind il nome di una variabile del tema: il valore resta il token, e il lint lo accetta. Le parentesi quadre, invece, sono un valore scritto a mano. Il limite del capitolo 5 era che una variabile CSS non funziona dentro `@media`. Tailwind risolve il problema alla build: `md:` viene trasformato in una media query con il valore numerico.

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

La seconda strada, `@apply`, è scartata per una ragione precisa: i componenti devono funzionare anche senza Tailwind, con il solo `tokens.css`, come nella pagina di login. Un CSS di componente scritto con `@apply` esiste solo dopo la compilazione di Tailwind. I componenti React del capitolo 8 usano le stesse classi, quindi la scelta vale anche lì.

Ecco il pulsante del capitolo 3, con Tailwind. Lo stesso aspetto, con le utility del tema:

```html
<button type="button"
  class="inline-flex min-h-target-min items-center justify-center gap-sm
         rounded-md border border-transparent bg-action-primary px-md py-sm
         font-sans text-md leading-body font-medium text-text-on-action cursor-pointer
         hover:bg-action-primary-hover
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
         disabled:cursor-not-allowed disabled:border-border-default
         disabled:bg-surface-subtle disabled:text-text-muted">
  Salva
</button>
```

![Pulsante prima e dopo: a sinistra due classi di componente, a destra venticinque utility elencate su dodici righe, con lo stesso pulsante Salva](images/07-04-pulsante-prima-dopo.svg)

*Figura 7.4: lo stesso pulsante con due classi di componente e con venticinque utility.*

Sono venticinque classi, contro le due del componente. È facile scriverne meno e credere di avere lo stesso pulsante. Con diciassette classi sembra uguale, ma solo nello stato normale: mancano il font e l'interlinea, il cursore (il reset di Tailwind lo riporta a quello predefinito), lo spazio tra il contorno di focus e il bordo, e lo stato disabilitato. E la scorciatoia più comune per il disabilitato, `disabled:opacity-50`, non è quella del componente: rende semitrasparente il bianco sul verde petrolio, invece di usare i tre colori del sistema. Ogni dettaglio che il componente ha già deciso, con le utility va ridetto, e dimenticarne uno non dà errori.

Il file `examples/bottone-tailwind.html` mostra il pulsante normale e quello disabilitato. Per un pulsante unico è accettabile. Per un sistema con centinaia di pulsanti, il componente vince: è un solo punto da cambiare, e nessun dettaglio da ricordare.

### Stati e varianti

Le varianti di Tailwind coprono gli stati del capitolo 3:

- `hover:` per il puntatore sopra l'elemento;
- `focus-visible:` per il focus da tastiera, come nel componente;
- `disabled:` per i controlli disabilitati;
- `aria-invalid:` per i campi con errore, collegato all'attributo `aria-invalid="true"` del capitolo 3.

Tutte e quattro compaiono nel CSS compilato. Il focus visibile non va mai tolto: `focus-visible:outline-2 focus-visible:outline-focus` usa il colore di focus del sistema, quindi resta riconoscibile in ogni tema.

## I valori arbitrari

Tailwind permette di scrivere un valore direttamente nella classe, tra parentesi quadre:

```html
<button class="bg-[#1f6f78] p-[13px]">Salva</button>
```

È comodo, ed è il primo errore che un assistente AI fa. Il valore `#1f6f78` è il colore del token, ma non è collegato al token: se il token cambia, il pulsante resta com'è. `p-[13px]` non è nemmeno nella scala del sistema.

Lo stesso vale per le spaziature numeriche: `p-4` e `gap-2` sono valori della scala predefinita di Tailwind, non quelli del sistema. Con il tema, `p-4` non compare nel CSS compilato: la scala numerica passa per i namespace di spaziatura, che abbiamo svuotato. Il controllo resta come seconda linea: se qualcuno ripristina la scala, la regola sul testo delle classi continua a valere. Il sistema usa i nomi dei token, `p-md` e `gap-sm`.

Il controllo è in `styles/lint.mjs`. Legge le classi dei file HTML e JavaScript in `examples/` e `components/`, scritte come `class="…"`, `class='…'` o `className`, e segnala quattro cose:

- ogni classe con una parentesi quadra, cioè un valore arbitrario;
- ogni valore della scala numerica (`p-4`, `gap-2`, `w-8`, `top-2`);
- ogni dimensione con il nome di una spaziatura (`max-w-md`, `w-sm`), che vale pochi pixel;
- ogni classe che non esiste: non è una utility generata in `dist/app.css` e non è una classe di un componente.

La quarta regola è la più importante. Tailwind ignora in silenzio una classe che non conosce: `bg-blue-500`, `shadow-sm` o un refuso come `bg-action-primay` non danno errori, e l'elemento resta senza stile. Il controllo confronta ogni classe con il CSS compilato, quindi le trova tutte. Per questo `npm run lint:css` esegue prima `build:css`.

Il controllo dà un messaggio per ogni problema, con il file e la riga:

```text
examples/pagina-login.html:16: "shadow-sm" — classe che non esiste nel tema né nei componenti
```

`shadow-sm` è l'errore più facile da non vedere: compare in quasi ogni esempio di Tailwind, quindi un assistente lo scrive spesso, e nella pagina non dà nessun segnale. Un controllo che guardasse solo parentesi quadre e numeri lo lascerebbe passare.

![Controllo delle utility: a sinistra tre classi bocciate, bg-[#1f6f78], p-4 e gap-2; a destra le equivalenti ammesse, bg-action-primary, p-md e gap-sm](images/07-05-lint-utility.svg)

*Figura 7.5: tre classi che il controllo rifiuta e le equivalenti con i nomi dei token.*

Il controllo non sostituisce la revisione. Non sa se una classe è giusta nel contesto: `p-md` passa, ma può essere la spaziatura sbagliata per quella riga. Garantisce solo che la classe appartenga al sistema.

## Regole per l'AI

Le regole entrano in `CLAUDE.md`, perché l'assistente le deve seguire ogni volta:

- usa solo le utility del tema: `bg-action-primary`, `text-text-danger`, `p-md`, `text-md`;
- non scrivere valori arbitrari (`bg-[...]`, `p-[...]`) né spaziature numeriche (`p-4`, `gap-2`);
- dopo una modifica a una pagina, esegui `npm run lint:css`, che compila il CSS e controlla le classi;
- per i pulsanti e i campi usa i componenti, non le utility;
- `@md:` usa la soglia del sistema, 48rem; per una larghezza di contenitore scrivi `max-w-(--container-md)`, mai `max-w-md`, che vale 16px;
- nel CSS dei componenti usa i nomi di `tokens.css` (`--space-md`), non quelli del tema (`--spacing-md`).

Il prompt di esempio cambia di conseguenza:

> Crea una pagina di login. Usa il componente `button` (variante `primary`) per l'invio. Per il resto usa solo le utility del tema in `design-system/capitolo-07/` (es. `p-md`, `bg-surface-subtle`, `text-text-secondary`). Non scrivere valori arbitrari, spaziature numeriche o classi della palette predefinita.

Il prompt non chiede "rendila bella": chiede di usare i nomi del sistema. È la differenza tra un'interfaccia che assomiglia al design system e una che lo è.

## Il repository dopo questo capitolo

```text
design-system/capitolo-07/
├── package.json        # script: build:tokens, check:tokens, build:css, lint:css, typecheck, check
├── tsconfig.json
├── styles/
│   ├── app.css         # entrata di Tailwind: @import e @source
│   └── lint.mjs        # controllo delle classi: esistono, senza valori arbitrari
├── tokens/
│   ├── tokens.json     # fonte di verità, invariata nei valori rispetto al capitolo 6
│   ├── build.mjs       # genera tokens.css, tokens.ts e theme.css
│   ├── theme.css       # nuovo, generato per @theme
│   └── ...
├── examples/
│   ├── pagina-login.html      # layout con utility, campi e pulsante come componenti
│   └── bottone-tailwind.html  # pulsante, contenitore e campo con sole utility
├── components/         # invariati rispetto al capitolo 6
├── dist/               # generato da build:css, non nel repository
└── docs/               # regole d'uso e soglie aggiornate per Tailwind
```

I componenti non cambiano. Continuano a usare `tokens.css` con le stesse variabili, e funzionano anche senza Tailwind. Una pagina che usa insieme Tailwind e i componenti carica `dist/app.css`, poi `tokens.css` e i CSS dei componenti, come la pagina di login.

## Prova

Apri un terminale nella cartella `design-system/capitolo-07/`.

1. Esegui `npm install`, poi `npm run build:css`. Deve comparire `dist/app.css`.
2. Cerca `.bg-action-primary` in `dist/app.css`. La regola deve usare `var(--color-action-primary)`.
3. Cerca `oklch`: non deve comparire. Se compare, la palette predefinita è ancora nel tema. Cerca anche `@layer`: tra le prime righe del file devi trovare `@layer theme, base, components, utilities;`.
4. Esegui `npm run lint:css`. Deve dire che tutte le classi esistono.
5. In `examples/pagina-login.html`, sostituisci `p-lg` con `p-4` e rilancia `npm run lint:css`. Deve segnalare la riga.
6. Ora sostituisci `p-4` con `shadow-sm p-lg`. Il controllo segnala `shadow-sm`: non è un valore arbitrario né un numero, ma non esiste nel tema.
7. Riporta la classe e rilancia il controllo: deve passare.
8. Apri `examples/bottone-tailwind.html` nel browser e passa con Tab sui due pulsanti: il primo mostra il contorno di focus staccato dal bordo, il secondo è disabilitato e non riceve il focus.

Poi cambia un token. In `tokens/tokens.json`, porta `semantic.color.action.primary` a `{color.brand.700}`, rigenera con `npm run build:tokens`, rilancia `npm run build:css`, e controlla che in `dist/app.css` la variabile `--color-action-primary` abbia il nuovo valore (la regola `.bg-action-primary` non cambia). Ripristina il valore originale.

## Domande frequenti

**Perché non lasciare la palette predefinita e usare solo i nomi del sistema?** Perché l'AI la userebbe. Un modello che vede `blue-500` in tutti i suoi esempi lo scrive, anche se nel progetto non esiste. Toglierla rende l'errore impossibile.

**Il tema deve contenere tutti i token?** No. Entrano solo i token che diventano utility: colori semantici, spaziature, raggi, font, soglie. `layout.column.min` è in `--container-*`, perché è una larghezza. `layout.list.max` resta fuori: è un'altezza, e il namespace dei contenitori lo trasformerebbe in una larghezza. I primitivi restano fuori per scelta. Tutti restano nel `tokens.css`.

**Posso aggiungere una utility che il sistema non ha?** Non nel codice di un componente o di una pagina. Il token va aggiunto a `tokens.json`, con la sua `$description`, dopo la conferma prevista dal capitolo 2 e dal `CLAUDE.md`.

**Cosa cambia se passo a Vite?** Il tema non cambia: `theme.css` resta uguale, e ad `app.css` si aggiungono solo le righe `@source` per le nuove cartelle da leggere. Alla build da riga di comando si affianca il plugin di Vite: lo fa il capitolo 8. È il passo naturale quando il progetto ha un bundler.

## Riepilogo

- Tailwind 4 si configura nel CSS, con `@theme`: non serve un file JavaScript.
- `tokens/theme.css` è generato dalla build del capitolo 6: ogni token diventa una variabile del tema con il nome che la utility usa.
- Il tema svuota per intero il tema predefinito con `--*: initial`: resta solo il sistema. Svuotare un namespace alla volta ne lascia fuori molti.
- Le soglie di pagina diventano anche soglie di contenitore, così `md:` e `@md:` usano gli stessi valori, diversi da quelli predefiniti di Tailwind. `max-w-md` invece è una spaziatura: per le larghezze si scrive `max-w-(--container-md)`.
- Alcuni token hanno due nomi: quelli di `tokens.css` per i componenti, quelli del tema per le utility.
- I valori arbitrari, la scala numerica e le classi che non esistono sono vietati, e `npm run lint:css` lo controlla sul CSS compilato.
- Le utility servono al layout; pulsanti e campi restano componenti, perché hanno stati e varianti che le utility devono ridire una per una.

Nel prossimo capitolo i componenti diventano React, e il tema di questo capitolo entra nell'applicazione.

## Errori comuni

**Usare la palette predefinita.** `bg-blue-500` non esiste più nel tema. Se l'assistente lo scrive, la regola non compare nel CSS e il pulsante non ha colore. `npm run lint:css` lo segnala come classe che non esiste. Lo stesso vale per `shadow-sm` e `font-bold`, che sembrano innocui perché sono ovunque negli esempi di Tailwind.

**Svuotare il tema un namespace alla volta.** `--color-*: initial` e i suoi simili lasciano dentro tutto ciò che non elencano: pesi del font, ombre interne, sfocature, animazioni. `--*: initial` svuota tutto.

**Scrivere `max-w-md` per una larghezza.** Vale 16px, non 28rem: vedi la sezione sulle larghezze. Il lint lo segnala.

**Copiare il valore nella classe.** `bg-[#1f6f78]` sembra funzionare, ma non segue il token. Il controllo lo vieta.

**Dimenticare `build:css`.** Dopo una modifica al tema, il CSS compilato è vecchio. Il sintomo è un colore che non cambia. Esegui sempre la build prima di guardare la pagina.

**Scrivere `md:` pensando al contenitore.** `md:` guarda la finestra, `@md:` guarda il contenitore. Il contenitore deve avere `@container`, altrimenti `@md:` non fa nulla.

**Due utility sulla stessa proprietà.** Vince quella scritta più avanti nel CSS, non quella più a destra nel markup: vedi la sezione sull'ordine.

**Sovrascrivere un componente con un'utility.** Il CSS del componente batte le utility, per la regola dei layer. Cambia il componente, non il pulsante.

**Classi costruite a runtime.** `'text-' + colore` non viene trovato dalla scansione: la classe non compare nel CSS. Scrivi la classe per intero.

**Spezzare il componente in utility.** Il pulsante con venticinque classi copiate in quaranta punti è il sintomo: il componente andava usato. E se le classi sono meno di venticinque, manca qualcosa, di solito lo stato disabilitato.

**Usare i nomi del tema nel CSS dei componenti.** Vedi la sezione sui due nomi per lo stesso token.

## Verifica

- [ ] `theme.css` è generato dalla build e contiene solo token, senza primitivi.
- [ ] `theme.css` comincia con `--*: initial`, e `dist/app.css` non contiene `oklch`.
- [ ] `font-bold`, `shadow-sm` e `bg-blue-500` non generano nulla, e `npm run lint:css` li segnala.
- [ ] Le pagine usano i componenti per pulsanti e campi, e le utility per il layout.
- [ ] Il CSS dei componenti non usa i nomi del tema (`--spacing-*`, `--text-*`, `--leading-*`).
- [ ] `.bg-action-primary` usa `var(--color-action-primary)`.
- [ ] `md:` e `@md:` usano le soglie del capitolo 5.
- [ ] `npm run lint:css` passa sulle pagine di esempio: tutte le classi esistono.
- [ ] `npm run check` passa: token, componenti, utility e TypeScript.

## Esercizio

Scrivi una pagina con un titolo, un paragrafo e due pulsanti: "Salva" (primario) e "Annulla" (secondario). Usa solo utility del tema per il layout, e il componente `button` per i pulsanti. Poi:

1. esegui `npm run build:css` e `npm run lint:css`;
2. aggiungi una classe `p-[13px]` a un elemento e controlla che il lint la segnali;
3. aggiungi una variante `md:` che cambia la spaziatura e controlla in `dist/app.css` che sia dentro una media query da 48rem;
4. aggiungi `font-bold` al titolo, che a un assistente sembrerebbe la scelta ovvia: controlla che il lint la segnali, e sostituiscila con il peso del sistema, `font-semibold`.
