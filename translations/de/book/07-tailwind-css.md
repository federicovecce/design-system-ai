<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 5 und 6
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 7: Tailwind CSS

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du Tailwind über ein generiertes Theme mit den Token verbindest und wie du entscheidest, wann du Utility-Klassen und wann du Komponenten verwendest.

Tailwind CSS ist die am weitesten verbreitete Bibliothek von Utility-Klassen (utility classes), und KI-Assistenten kennen sie sehr gut. Genau deshalb braucht sie Führung. Ohne Theme erzeugt ein Assistent, der `bg-blue-500` und `p-4` schreibt, Oberflächen mit den Standardfarben und -abständen von Tailwind, nicht mit denen des Systems. Es ist wieder das Problem aus Kapitel 1, nur schneller.

Dieses Kapitel verbindet Tailwind mit den Token. Das Theme wird nicht von Hand geschrieben: Der Build aus Kapitel 6 generiert es, und Tailwind liest die Token-Namen als Namen der Utility-Klassen.

Version des Designsystems: `design-system/chapter-07/`.

## Was Tailwind ist

Tailwind liefert keine Komponenten. Es liefert Utility-Klassen, eine pro CSS-Eigenschaft:

```html
<p class="mt-md text-sm text-text-secondary">Supporting text.</p>
```

Jede Klasse macht nur eine Sache: `mt-md` setzt einen Außenabstand, `text-sm` eine Schriftgröße, `text-text-secondary` eine Farbe. In den Kapiteln 3 und 4 haben wir Komponentenklassen verwendet, `button button--primary`, die den Stil hinter einem Namen verbergen. Utility-Klassen zeigen ihn direkt im Markup.

Eine Utility-Klasse liest du so:

- der erste Teil nennt die Eigenschaft: `m` steht für margin, `p` für padding, `gap` für den Abstand zwischen den Kindelementen, `rounded` für die Ecken, `bg` für den Hintergrund, `text` für Farbe oder Größe des Textes;
- der zweite Teil nennt den Wert, und das Theme entscheidet, welche Werte es gibt: `mt-md` verwendet `--spacing-md`, `mt-lg` verwendet `--spacing-lg`, `mt-7` gibt es im System nicht;
- ein Minuszeichen kehrt den Wert um: `-mt-xs` verschiebt das Element um 4 px nach oben;
- Präfixe für Varianten ändern, wann die Klasse gilt: `hover:`, `md:`, `@md:`, `focus-visible:`.

Eine Seite ist also eine Liste von Klassen, jede mit einer einzigen Aufgabe. Um das Aussehen eines Elements zu ändern, änderst du seine Klassen im Markup, ohne eine CSS-Datei zu öffnen. Das ist der Vorteil für alle, die den Code schreiben, und auch für die KI: Das Markup sagt alles, was das Element tut.

Der Preis ist die Länge des Markups. Ein Element mit zehn Utility-Klassen hat zehn Namen zum Lesen. Deshalb zeigt das Kapitel, wann eine Komponente besser ist als eine lange Reihe von Utility-Klassen.

Die beiden Ansätze schließen sich nicht aus, und das Kapitel vergleicht sie am Ende. Hier geht es um etwas anderes: warum die KI Utility-Klassen liebt und warum sie ohne Theme zum Problem werden. Utility-Klassen von Tailwind werden einfach und gleichförmig geschrieben, also erzeugt ein Modell sie gut. Aber die Standardnamen (`blue-500`, `gray-200`, `p-4`) sind nicht die des Systems. Eine Oberfläche mit diesen Namen funktioniert und sieht trotzdem nicht aus wie das Designsystem.

## Wie Tailwind funktioniert

Tailwind ist keine Bibliothek fertiger Stile, die man einbindet. Es ist ein Compiler: Es liest deine Dateien, findet die Klassen, die du verwendest, und schreibt eine CSS-Datei, die nur diese enthält. Um es zu verstehen, musst du vier Aspekte betrachten: das Durchsuchen, die Generierung, das Theme als Variablen und die Layer.

![Vier Schritte in einer Reihe: Seiten und Komponenten, Durchsuchen, Generierung und dist/app.css. theme.css, aus den Token generiert, speist die Generierung von unten](images/07-01-tailwind-pipeline.svg)

*Abbildung 7.1: von den Klassen im Markup bis zu `dist/app.css`, mit dem aus den Token generierten Theme.*

### 1. Durchsuchen

Tailwind durchsucht die mit `@source` angegebenen Dateien (und standardmäßig das Projekt) nach jeder Zeichenkette, die wie eine Klasse aussieht. Es führt weder HTML noch JavaScript aus: Es ist eine Textsuche. Daraus folgen zwei Dinge:

- Eine zur Laufzeit zusammengesetzte Klasse wie `'text-' + color` wird nicht gefunden: Tailwind sieht `text-` und weiß nicht, welche Farbe es wird. Klassen müssen vollständig geschrieben werden, auch in einer JavaScript- oder TypeScript-Datei;
- ein Kommentar oder eine Zeichenkette, die `p-4` enthält, wird trotzdem gefunden. Das Durchsuchen unterscheidet nicht zwischen Markup und Text.

Wenn die Klasse von Daten abhängt, ist die sichere Form eine Zuordnung mit den vollständigen Klassen, die das Durchsuchen findet:

```ts
const textColor = {
  shipped: 'text-text-default',
  late: 'text-text-danger',
} as const;

<span className={textColor[status]}>…</span>
```

Tailwind hat auch die Direktive `@source inline()`, die im CSS Klassen auflistet, die in jedem Fall generiert werden: Mit der Zuordnung braucht man sie nicht, denn die Klassen stehen schon im Code. Die Klassenprüfung, die später in diesem Kapitel beschrieben wird, liest allerdings nur die Attribute `class` und `className`: Die Werte in einer Zuordnung werden im Review geprüft, nicht vom Skript.

### 2. Generierung

Für jede gefundene Zeichenkette prüft Tailwind, ob sie zu einer Utility-Klasse und einem vorhandenen Wert passt. Wenn ja, schreibt es die CSS-Regel. Wenn nein, schreibt es nichts. Die Datei `dist/app.css` des Repositorys enthält `.bg-action-primary` und `.bg-surface-subtle`, weil es diese Werte im Theme gibt. Sie enthält kein `.bg-blue-500`: Den Wert gibt es nicht, und die Klasse erzeugt nichts. Ein Tippfehler bricht den Build nicht: Die Regel fehlt einfach, und das Element hat keinen Stil.

### 3. Das Theme als Variablen

Der Block `@theme` erzeugt nicht nur Utility-Klassen: Er schreibt auch CSS-Variablen in den Layer `theme`, innerhalb von `:root`:

```css
@layer theme {
  :root, :host {
    --color-action-primary: #1f6f78;
  }
}
```

`:host` ist die Wurzel einer Komponente mit Shadow DOM: Tailwind fügt es hinzu, damit die Variablen auch dort gelten.

Die Utility-Klasse `bg-action-primary` wird zu einer Regel, die diese Variable liest:

```css
.bg-action-primary {
  background-color: var(--color-action-primary);
}
```

Der Wert wird nicht in die Regel kopiert: Die Regel verweist auf die Variable. Deshalb lässt sich das Theme in einem Kontext ändern, zum Beispiel in einem Block `[data-theme="dark"]`, ohne das CSS neu zu kompilieren. Theme und Utility-Klassen bleiben ein einziges System.

### 4. Layer

Tailwind 4 legt die Reihenfolge der Layer am Anfang des kompilierten CSS fest:

```css
@layer properties;
@layer theme, base, components, utilities;
```

Der Layer `properties` enthält nur Ersatzwerte für einige interne Variablen von Tailwind und spielt hier keine Rolle. Die anderen vier sind die wichtigen:

- `theme` enthält die Variablen;
- `base` enthält den Reset (preflight): Er entfernt Außen- und Innenabstände, setzt `box-sizing: border-box` und ist der Grund, warum ein `<h1>` seinen Standardabstand nicht mehr hat;
- `components` steht für Komponenten-CSS bereit, das du in einem Layer halten willst;
- `utilities` enthält Klassen wie `.p-md`.

![Fünf Prioritätsbänder: oben das CSS außerhalb jedes Layers, etwa tokens.css und button.css, das jeden Layer schlägt; darunter utilities, components, base und theme](images/07-02-layer-cascade.svg)

*Abbildung 7.2: die Prioritätsbänder der Kaskade, vom CSS außerhalb jedes Layers, das alle schlägt, bis zum Layer `theme`.*

Wenn zwei Regeln auf demselben Element konkurrieren, gewinnt die aus dem Layer, der in der Reihenfolge später kommt. Deshalb schlägt `utilities` den Layer `base`: `p-md` hat Vorrang vor dem Reset.

Achte auf einen Fall, den es im System des Buches schon gibt. CSS, das in keinem Layer steht, wie `components/button/button.css` und `tokens/tokens.css`, schlägt nach der CSS-Spezifikation **jeden** Layer. Wenn `.button` einen Innenabstand hat und du dem Button `p-md` hinzufügst, gewinnt der Innenabstand der Komponente, nicht die Utility-Klasse. Das ist kein Fehler, den man in Tailwind beheben müsste: Es ist die Folge von zwei Stilsystemen. Deshalb empfiehlt das Kapitel, Utility-Klassen für das Layout um die Komponente herum zu verwenden und den Innenabstand der Komponente nicht mit einer Utility-Klasse zu überschreiben.

### Varianten

Ein Präfix wie `hover:` oder `md:` ändert nicht die Klasse: Es ändert die Regel, die Tailwind schreibt. Hier einige Fälle aus dem kompilierten CSS:

```css
/* hover:bg-action-primary-hover, only where a pointer exists */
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

/* @md:text-md, inside a container with @container */
@container (width >= 48rem) {
  .\@md\:text-md {
    font-size: var(--text-md);
  }
}
```

Die Variante `hover:` steckt in `@media (hover: hover)`: Auf einem Smartphone, wo es keinen Zeiger gibt, greift der Effekt nicht, und er bleibt nach einem Tippen nicht "hängen". Die Komponente `button` aus Kapitel 3 macht das nicht; diesen Unterschied solltest du kennen.

Varianten gibt es also in drei Arten: ein Zustand (`hover:`, `focus-visible:`, `disabled:`), ein ARIA-Attribut (`aria-invalid:`, das das Attribut `aria-invalid="true"` liest) oder ein Breakpoint (`md:` für das Fenster, `@md:` für den Container). Tailwind kombiniert sie, und ihre Reihenfolge im CSS ist fest: Ein `hover:` hat Vorrang vor einer einfachen Utility-Klasse.

### Die Reihenfolge im Markup zählt nicht

Wenn ein Element zwei Klassen hat, die dieselbe Eigenschaft setzen, etwa `p-md p-lg`, gewinnt die, die Tailwind im CSS später schreibt. Es ist nicht die, die im Attribut `class` zuletzt steht. Die Reihenfolge im CSS hängt von Eigenschaft und Wert ab, nicht vom Markup. Das ist ein häufiger Fehler: Wer `p-lg p-md` schreibt, glaubt, dass `p-md` gilt, und in Wirklichkeit hängt das Ergebnis vom kompilierten CSS ab. Die Regel ist einfach: Setze nicht zwei Utility-Klassen auf dieselbe Eigenschaft. Wenn du beides brauchst, nimm eine einzige Klasse mit der richtigen Variante.

## Installation

Dieses Buch verwendet Tailwind 4 mit seiner CLI. Ein Bundler ist nicht nötig: Eine Einstiegsdatei und ein Befehl genügen.

```bash
npm install -D tailwindcss @tailwindcss/cli
```

Die Einstiegsdatei ist `styles/app.css`:

```css
@import "tailwindcss";
@import "../tokens/theme.css";

@source "../examples";
@source "../components";
```

Vier Zeilen, mit zwei Unterschieden zu Tailwind 3.

Die erste Zeile, `@import "tailwindcss"`, bringt drei Dinge mit: das Standard-Theme (Variablen für Farben, Abstände, Schriften, Schatten und vieles mehr), den Reset und die Utility-Klassen. Das Standard-Theme wird im nächsten Schritt geleert; der Reset bleibt, weil jedes Element ihn braucht.

Die zweite Zeile, `@import "../tokens/theme.css"`, fügt das Theme des Systems hinzu. Sie kommt nach dem Standard-Theme: Ihre erste Anweisung leert es, und der Rest ersetzt es durch die Token.

Die Zeilen mit `@source` sagen, wo nach Klassen gesucht wird. Tailwind generiert nur die Utility-Klassen, die es in diesen Dateien findet: Alles andere bleibt aus dem fertigen CSS draußen. Das ist der zweite Punkt im Abschnitt "Wie Tailwind funktioniert".

Die zwei Unterschiede zu Tailwind 3 sind diese. Die Konfiguration steht nicht in einer JavaScript-Datei, `tailwind.config.js`, sondern im CSS, innerhalb von `@theme`. Und die Einstiegsdatei ist eine gewöhnliche CSS-Datei, die andere CSS-Dateien importieren kann.

Der Befehl für den Build ist:

```bash
npm run build:css
```

Er erzeugt `dist/app.css`. Der Ordner `dist/` wird nicht im Repository gespeichert: Er wird generiert.

> Das Buch hätte Vite verwenden können, den gängigsten Weg, Tailwind in ein Projekt mit Framework einzubinden. Für ein Kapitel über das Theme genügt die CLI, und es gibt weniger zu lernen. Vite kommt ins Spiel, wenn das Projekt einen Bundler hat, zum Beispiel mit den React-Komponenten.

## Das aus den Token generierte Theme

Innerhalb von `@theme` liest Tailwind Variablen mit besonderem Namen. Das Präfix entscheidet, welche Utility-Klasse sie verwendet:

| Theme-Variable | Utility-Klasse |
|---|---|
| `--color-*` | `bg-*`, `text-*`, `border-*` |
| `--spacing-*` | `p-*`, `m-*`, `gap-*`, `min-h-*` |
| `--radius-*` | `rounded-*` |
| `--text-*` | `text-*` (Schriftgröße) |
| `--font-*` | `font-*` (Schriftfamilie) |
| `--font-weight-*` | `font-*` (Schriftstärke) |
| `--leading-*` | `leading-*` |
| `--breakpoint-*` | `md:`, `lg:` (Media Query) |
| `--container-*` | `max-w-*`, `min-w-*`, `@md:` (Container) |

*Tabelle 7.1: Präfixe der Theme-Variablen und die passenden Utility-Klassen.*

Die Datei `tokens/theme.css` ist eine dritte Ausgabe des Builds aus Kapitel 6, neben `tokens.css` und `tokens.ts`. Jeder Token wird zu einer Theme-Variable mit dem richtigen Namen, nach der Zuordnungstabelle, die das Skript anwendet:

| Token in `tokens.json` | Theme-Variable | Utility-Klasse |
|---|---|---|
| `semantic.color.action.primary` | `--color-action-primary` | `bg-action-primary` |
| `space.md` | `--spacing-md` | `p-md` |
| `radius.md` | `--radius-md` | `rounded-md` |
| `typography.fontSize.md` | `--text-md` | `text-md` |
| `typography.fontFamily.sans` | `--font-sans` | `font-sans` |
| `typography.fontWeight.medium` | `--font-weight-medium` | `font-medium` |
| `typography.lineHeight.body` | `--leading-body` | `leading-body` |
| `layout.breakpoint.md` | `--breakpoint-md` und `--container-md` | `md:`, `@md:` |
| `layout.column.min` | `--container-column-min` | `min-w-column-min` |
| `target.min` | `--spacing-target-min` | `min-h-target-min` |

*Tabelle 7.2: von den Token zu den Theme-Variablen und den Utility-Klassen.*

![Drei Beispiele der Zuordnung: Der Token semantic.color.action.primary wird zur Variable --color-action-primary und zur Utility-Klasse bg-action-primary; space.md wird zu --spacing-md und p-md; layout.breakpoint.md wird zu --breakpoint-md und --container-md, die md: und @md: verwenden](images/07-03-token-theme-utility.svg)

*Abbildung 7.3: vom Token zur Theme-Variable und zur Utility-Klasse, in drei Beispielen.*

Zwei Entscheidungen in der Tabelle verdienen eine Erklärung.

**Nur semantische Token.** Das Theme enthält `color.action.primary` (den semantischen Token), nicht `color.brand.600` (den primitiven Token). Das Skript schließt primitive Token aus: Eine Utility-Klasse `bg-brand-600` gibt es nicht, weil der Name des primitiven Tokens nicht im Theme steht. Es ist die Regel aus Kapitel 2, jetzt durch den Build erzwungen.

**Breakpoints sind auch Container.** Kapitel 5 hat `sm`, `md` und `lg` für die Seite definiert. Tailwind verwendet sie für `md:` (das Fenster) und für `@md:` (den Container). Das Skript schreibt denselben Wert in beide Namensräume: So hat das System eine einzige Skala von Breiten, und eine Oberfläche, die sich bei 48rem ändert, ändert sich an derselben Stelle in der Seite und in einem Container. Die einheitliche Skala ist für die Seite gedacht. Für einen Container sind 48rem viel: Eine Card in einer Seitenspalte erreicht das nie, und der nützliche Breakpoint ist oft `@sm:`. Eine Komponente, die einen eigenen Breakpoint braucht, schreibt ihn in ihr eigenes CSS, wie Kapitel 5 sagt.

Die Entscheidung hat einen Preis, und man muss es der KI sagen. Im Standard-Tailwind greift `@md:` bei 28rem; hier bei 48rem.

Bei den Breiten ist die Überraschung größer. `max-w-md` ist weder 28rem noch 48rem, sondern 16px: Bei Utility-Klassen für Größen sucht Tailwind den Namen zuerst in der Abstandsskala, und dort gibt es `md` schon (`--spacing-md`). Dasselbe gilt für `max-w-sm`, `w-lg`, `min-w-xs`. Ein Assistent, der `max-w-md` für ein schmales Formular schreibt, bekommt eine fingerbreite Spalte, ganz ohne Fehlermeldung. Um eine Breite aus der Container-Skala zu verwenden, schreibst du die Variable: `max-w-(--container-md)`. Der Lint meldet Größen-Utility-Klassen mit Abstandsnamen, und die Regel steht in `CLAUDE.md` und in `docs/breakpoint.md`. Breakpoints im CSS einer Komponente, wie Kapitel 5 sie beschreibt, bleiben, wo sie sind: `@md:` ist für die Seiten, die die Komponenten mit Utility-Klassen zusammensetzen.

**Nicht jeder Token kommt hinein.** `layout.list.max` ist die maximale Höhe der Liste der Combobox. Im Namensraum `--container-*` würde daraus eine Breite, `max-w-list-max`: Das Skript schließt ihn aus. `layout.column.min` kommt hinein, als `min-w-column-min`, weil es wirklich eine Breite ist.

### Das Standard-Theme entfernen

Tailwind bringt ein vollständiges Theme mit: Farben, Abstände, Radien, Schatten, Breiten, aber auch Schriftstärken, Zeichenabstände, Weichzeichner, Animationen. Wenn es bleibt, kompiliert `bg-blue-500`, und die KI wird es verwenden. Das generierte Theme leert es vollständig, bevor es die Token des Systems hinzufügt:

```css
@theme {
  --*: initial;

  --color-action-primary: #1f6f78;
  /* ...the rest of the tokens... */
}
```

Die erste Zeile leert das ganze Standard-Theme, und der zweite Teil füllt es nur mit den Token.

Einen Namensraum nach dem anderen zu leeren (`--color-*: initial`, `--font-*: initial` und so weiter) wirkt gleichwertig, ist es aber nicht: Mit neun geleerten Namensräumen kompilierten `font-bold`, `tracking-wide`, `drop-shadow-md`, `blur-sm` und `animate-spin` immer noch. `--font-*` deckt `--font-weight-*` nicht ab, und innere Schatten, Weichzeichner und Animationen haben eigene Namensräume. Die Liste ist lang und ändert sich von einer Tailwind-Version zur nächsten: `--*: initial` hängt nicht von der Liste ab.

Das Ergebnis prüfst du im kompilierten CSS: Es gibt keine Farben im Format `oklch`, dem Format der Standardpalette von Tailwind 4, und `shadow-sm` oder `font-bold` erzeugen nichts. (`oklab` erscheint einmal: Es ist die Farbe der Platzhalter im Reset, nicht die Palette.)

Die Utility-Klassen, die das Theme nicht lesen, bleiben: `flex`, `items-center`, `rounded-full`, `cursor-pointer`, `outline-offset-2`. Sie haben keine Werte zur Auswahl, also können sie nicht aus dem System herausführen.

Ein Detail zu den Breakpoints. Der Standardwert von `sm` ist 40rem; der des Systems ist 30rem. `md` und `lg` stimmen mit den Standardwerten überein (48rem und 64rem). Sie werden trotzdem geschrieben, weil das System alle seine Breakpoints selbst festlegen muss.

### Das Theme enthält keine Referenzen

`tokens.css` verwendet `var(--color-brand-600)` für Referenzen, weil der Browser sie auflöst. Das Theme könnte dasselbe tun, denn `@theme` akzeptiert `var()`. Aber primitive Token stehen nicht im Theme: `var(--color-brand-600)` würde nur auf Seiten funktionieren, die auch `tokens.css` laden, und anderswo würde die Farbe verschwinden. Deshalb enthält `theme.css` Endwerte wie `#1f6f78`, berechnet von derselben Lesefunktion wie `tokens.ts`. Die Versionen können nicht auseinanderlaufen, weil `npm run check:tokens` `tokens.css`, `tokens.ts` und `theme.css` mit `tokens.json` vergleicht.

Eine Folge solltest du kennen. Eine Seite, die sowohl das CSS von Tailwind als auch `tokens.css` lädt, wie die Login-Seite, hat zwei Definitionen von `--color-action-primary`: die des Themes im Layer `theme` und die von `tokens.css` außerhalb der Layer. Die zweite gewinnt, nach der Layer-Regel aus dem Abschnitt über die Layer. Beide ergeben immer dieselbe Farbe: Der Build schreibt sie aus derselben `tokens.json`, und `npm run check:tokens` schlägt fehl, wenn sie auseinanderlaufen. Ein Grund mehr, keine der beiden von Hand zu ändern.

### Zwei Namen für denselben Token

Einige Token haben zwei Variablennamen: einen in `tokens.css` und einen im Theme.

| Token | In `tokens.css` (Komponenten) | Im Theme (Utility-Klassen) |
|---|---|---|
| `space.md` | `--space-md` | `--spacing-md` |
| `typography.fontSize.md` | `--font-size-md` | `--text-md` |
| `typography.lineHeight.body` | `--line-height-body` | `--leading-body` |

*Tabelle 7.3: Token mit unterschiedlichem Namen in `tokens.css` und im Theme.*

Die Namen im Theme gibt Tailwind vor: Das Präfix entscheidet, welche Utility-Klasse sie verwendet. Komponenten-CSS verwendet immer die Namen aus `tokens.css`, weil die Komponenten auch ohne Tailwind funktionieren. Eine Komponente, die `var(--spacing-md)` schreibt, funktioniert nur auf Seiten, die Tailwind laden; `npm run check:tokens` meldet sie, weil `--spacing-md` keine Variable von `tokens.css` ist. Die Regel steht auch in `CLAUDE.md`.

## Responsive

Kapitel 5 hat die Seiten-Breakpoints in `docs/breakpoint.md` festgehalten. Mit dem Theme verwenden die responsiven Klassen diese Breakpoints:

```html
<main class="mx-auto flex min-h-screen max-w-(--container-sm) flex-col justify-center p-lg md:p-xl">
```

`md:p-xl` gilt ab 48rem, wie der Breakpoint `md` aus Kapitel 5. `max-w-(--container-sm)` begrenzt die Seite auf 30rem, den Breakpoint `sm`. Die runden Klammern übergeben Tailwind den Namen einer Theme-Variable: Der Wert bleibt der Token, und der Lint akzeptiert ihn. Eckige Klammern enthalten dagegen einen von Hand geschriebenen Wert. Die Grenze in Kapitel 5 war, dass eine CSS-Variable in `@media` nicht funktioniert. Tailwind löst das Problem beim Build: `md:` wird in eine Media Query mit dem Zahlenwert umgewandelt.

Für Komponenten verwendet Tailwind 4 Container Queries. Die Variante `@md:` schaut auf die Breite des Containers, nicht des Fensters:

```html
<div class="@container rounded-md border border-border-default p-md">
  <p class="text-sm text-text-secondary @md:text-md">Text that changes with the width of the container.</p>
</div>
```

Der Container muss `@container` deklarieren. Der Text ändert sich, wenn der Container breiter als 48rem wird, auch wenn das Fenster schmaler ist. Es ist die Entscheidung aus Kapitel 5: Die Komponente entscheidet nach dem Platz, den sie hat, die Seite nach dem Fenster.

## Utility-Klassen oder Komponentenklassen?

Es gibt drei Ansätze:

1. **Nur Utility-Klassen**: Jedes Element trägt seine eigenen Klassen im Markup.
2. **Komponentenklassen mit `@apply`**: Das CSS der Komponente ruft die Utility-Klassen auf, so bleibt das Markup einfach.
3. **Gemischte Verwendung**: Utility-Klassen für Layout und Aufbau der Seite, Komponenten für alles, was Zustände und Varianten hat.

Das Buch wählt den dritten. Utility-Klassen dienen dazu, Elemente anzuordnen: Abstände, Spalten, Ausrichtung. Komponenten dienen dem, was Zustände und Varianten hat: Ein Button hat `primary`, `danger`, `hover`, `focus-visible`, `disabled`. Das nur mit Utility-Klassen zu schreiben heißt, dieselbe Liste von Klassen in jedem Button der Seite zu wiederholen, und eine Änderung am Button wird zu einer Änderung an hundert Stellen.

Der zweite Ansatz, `@apply`, scheidet aus einem bestimmten Grund aus: Die Komponenten müssen auch ohne Tailwind funktionieren, nur mit `tokens.css`, wie auf der Login-Seite. Komponenten-CSS, das mit `@apply` geschrieben ist, existiert erst, nachdem Tailwind es kompiliert hat. Die React-Komponenten aus Kapitel 8 verwenden dieselben Klassen, also gilt die Entscheidung auch dort.

Hier ist der Button aus Kapitel 3 mit Tailwind. Dasselbe Aussehen, mit den Utility-Klassen des Themes:

```html
<button type="button"
  class="inline-flex min-h-target-min items-center justify-center gap-sm
         rounded-md border border-transparent bg-action-primary px-md py-sm
         font-sans text-md leading-body font-medium text-text-on-action cursor-pointer
         hover:bg-action-primary-hover
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
         disabled:cursor-not-allowed disabled:border-border-default
         disabled:bg-surface-subtle disabled:text-text-muted">
  Save
</button>
```

![Button vorher und nachher: links zwei Komponentenklassen, rechts fünfundzwanzig Utility-Klassen auf zwölf Zeilen, mit demselben Button Save](images/07-04-button-before-after.svg)

*Abbildung 7.4: derselbe Button mit zwei Komponentenklassen und mit fünfundzwanzig Utility-Klassen.*

Das sind fünfundzwanzig Klassen gegen die zwei der Komponente. Es ist leicht, weniger zu schreiben und zu glauben, man habe denselben Button. Mit siebzehn Klassen sieht er gleich aus, aber nur im normalen Zustand: Es fehlen Schrift und Zeilenhöhe, ebenso der Cursor (der Reset von Tailwind setzt ihn auf den Standard zurück), der Abstand zwischen Fokusrahmen und Rand und der deaktivierte Zustand. Und die häufigste Abkürzung für den deaktivierten Zustand, `disabled:opacity-50`, ist nicht die der Komponente: Sie macht das Weiß auf Petrol halbtransparent, statt die drei Farben des Systems zu verwenden. Jedes Detail, das die Komponente schon entschieden hat, muss mit Utility-Klassen neu gesagt werden, und wer eines vergisst, bekommt keinen Fehler.

Die Datei `examples/button-tailwind.html` zeigt den normalen und den deaktivierten Button. Für einen einzelnen Button ist das akzeptabel. Für ein System mit Hunderten von Buttons gewinnt die Komponente: Sie ist eine einzige Stelle zum Ändern, und man muss sich kein Detail merken.

### Zustände und Varianten

Die Varianten von Tailwind decken die Zustände aus Kapitel 3 ab:

- `hover:` für den Zeiger über dem Element;
- `focus-visible:` für den Tastaturfokus, wie in der Komponente;
- `disabled:` für deaktivierte Bedienelemente;
- `aria-invalid:` für Felder mit Fehler, verbunden mit dem Attribut `aria-invalid="true"` aus Kapitel 3.

Alle vier erscheinen im kompilierten CSS. Der sichtbare Fokus darf nie entfernt werden: `focus-visible:outline-2 focus-visible:outline-focus` verwendet die Fokusfarbe des Systems, also bleibt er in jedem Theme erkennbar.

## Beliebige Werte

Tailwind erlaubt, einen Wert direkt in die Klasse zu schreiben, in eckigen Klammern:

```html
<button class="bg-[#1f6f78] p-[13px]">Save</button>
```

Das ist bequem, und es ist der erste Fehler, den ein KI-Assistent macht. Der Wert `#1f6f78` ist die Farbe des Tokens, aber nicht mit dem Token verbunden: Wenn sich der Token ändert, bleibt der Button, wie er ist. `p-[13px]` liegt nicht einmal auf der Skala des Systems.

Dasselbe gilt für numerische Abstände: `p-4` und `gap-2` sind Werte aus der Standardskala von Tailwind, nicht aus der des Systems. Mit dem Theme erscheint `p-4` nicht im kompilierten CSS: Die numerische Skala läuft über die Abstands-Namensräume, die wir geleert haben. Die Prüfung bleibt als zweite Verteidigungslinie: Wenn jemand die Skala wiederherstellt, gilt die Regel auf den Klassentext weiterhin. Das System verwendet die Token-Namen, `p-md` und `gap-sm`.

Die Prüfung steht in `styles/lint.mjs`. Sie liest die Klassen in den HTML- und JavaScript-Dateien in `examples/` und `components/`, geschrieben als `class="…"`, `class='…'` oder `className`, und meldet vier Dinge:

- jede Klasse mit einer eckigen Klammer, also einem beliebigen Wert;
- jeden Wert der numerischen Skala (`p-4`, `gap-2`, `w-8`, `top-2`);
- jede Größe mit einem Abstandsnamen (`max-w-md`, `w-sm`), die nur wenige Pixel beträgt;
- jede Klasse, die es nicht gibt: Sie ist weder eine in `dist/app.css` generierte Utility-Klasse noch eine Klasse einer Komponente.

Die vierte Regel ist die wichtigste. Tailwind ignoriert eine Klasse, die es nicht kennt, ohne Meldung: `bg-blue-500`, `shadow-sm` oder ein Tippfehler wie `bg-action-primay` erzeugen keinen Fehler, und das Element bleibt ohne Stil. Die Prüfung vergleicht jede Klasse mit dem kompilierten CSS und findet sie deshalb alle. Darum führt `npm run lint:css` zuerst `build:css` aus.

Die Prüfung gibt eine Meldung pro Problem aus, mit Datei und Zeile:

```text
examples/login-page.html:16: "shadow-sm" — class that exists neither in the theme nor in the components
```

`shadow-sm` ist der Fehler, den man am leichtesten übersieht: Er steht in fast jedem Tailwind-Beispiel, also schreibt ein Assistent ihn oft, und auf der Seite gibt er überhaupt kein Zeichen. Eine Prüfung, die nur auf eckige Klammern und Zahlen schaut, würde ihn durchlassen.

![Prüfung der Utility-Klassen: links drei abgelehnte Klassen, bg-[#1f6f78], p-4 und gap-2; rechts die erlaubten Entsprechungen, bg-action-primary, p-md und gap-sm](images/07-05-utility-lint.svg)

*Abbildung 7.5: drei Klassen, die die Prüfung ablehnt, und ihre Entsprechungen mit den Token-Namen.*

Die Prüfung ersetzt kein Review. Sie weiß nicht, ob eine Klasse im Kontext richtig ist: `p-md` geht durch, kann aber der falsche Abstand für diese Zeile sein. Sie garantiert nur, dass die Klasse zum System gehört.

## Regeln für die KI

Die Regeln kommen in `CLAUDE.md`, weil der Assistent sie jedes Mal befolgen muss:

- verwende nur die Utility-Klassen des Themes: `bg-action-primary`, `text-text-danger`, `p-md`, `text-md`;
- schreibe keine beliebigen Werte (`bg-[...]`, `p-[...]`) und keine numerischen Abstände (`p-4`, `gap-2`);
- führe nach der Änderung einer Seite `npm run lint:css` aus, das das CSS kompiliert und die Klassen prüft;
- verwende für Buttons und Felder die Komponenten, keine Utility-Klassen;
- `@md:` verwendet den Breakpoint des Systems, 48rem; für eine Container-Breite schreibe `max-w-(--container-md)`, nie `max-w-md`, das 16px beträgt;
- verwende im Komponenten-CSS die Namen aus `tokens.css` (`--space-md`), nicht die des Themes (`--spacing-md`).

Der Beispiel-Prompt ändert sich entsprechend:

> Erstelle eine Login-Seite. Verwende die Komponente `button` (Variante `primary`) zum Absenden. Verwende für alles andere nur die Utility-Klassen des Themes in `design-system/chapter-07/` (z. B. `p-md`, `bg-surface-subtle`, `text-text-secondary`). Schreibe keine beliebigen Werte, keine numerischen Abstände und keine Klassen der Standardpalette.

Der Prompt verlangt nicht, es "schön zu machen": Er verlangt, die Namen des Systems zu verwenden. Das ist der Unterschied zwischen einer Oberfläche, die wie das Designsystem aussieht, und einer, die das Designsystem ist.

## Das Repository nach diesem Kapitel

```text
design-system/chapter-07/
├── package.json        # scripts: build:tokens, check:tokens, build:css, lint:css, typecheck, check
├── tsconfig.json
├── styles/
│   ├── app.css         # Tailwind entry point: @import and @source
│   └── lint.mjs        # class check: they exist, no arbitrary values
├── tokens/
│   ├── tokens.json     # source of truth, values unchanged from chapter 6
│   ├── build.mjs       # generates tokens.css, tokens.ts, and theme.css
│   ├── theme.css       # new, generated for @theme
│   └── ...
├── examples/
│   ├── login-page.html        # layout with utilities, fields and button as components
│   └── button-tailwind.html   # button, container, and field with utilities only
├── components/         # unchanged from chapter 6
├── dist/               # generated by build:css, not in the repository
└── docs/               # usage rules and breakpoints updated for Tailwind
```

Die Komponenten ändern sich nicht. Sie verwenden weiter `tokens.css` mit denselben Variablen und funktionieren auch ohne Tailwind. Eine Seite, die Tailwind und die Komponenten zusammen verwendet, lädt `dist/app.css`, dann `tokens.css` und die CSS-Dateien der Komponenten, wie die Login-Seite.

## Ausprobieren

Öffne ein Terminal im Ordner `design-system/chapter-07/`.

1. Führe `npm install` aus, dann `npm run build:css`. `dist/app.css` muss erscheinen.
2. Suche in `dist/app.css` nach `.bg-action-primary`. Die Regel muss `var(--color-action-primary)` verwenden.
3. Suche nach `oklch`: Es darf nicht vorkommen. Wenn doch, ist die Standardpalette noch im Theme. Suche auch nach `@layer`: Unter den ersten Zeilen der Datei musst du `@layer theme, base, components, utilities;` finden.
4. Führe `npm run lint:css` aus. Es muss melden, dass alle Klassen existieren.
5. Ersetze in `examples/login-page.html` `p-lg` durch `p-4` und führe `npm run lint:css` erneut aus. Es muss die Zeile melden.
6. Ersetze jetzt `p-4` durch `shadow-sm p-lg`. Die Prüfung meldet `shadow-sm`: Es ist weder ein beliebiger Wert noch eine Zahl, aber es existiert nicht im Theme.
7. Stelle die Klasse wieder her und führe die Prüfung erneut aus: Sie muss durchlaufen.
8. Öffne `examples/button-tailwind.html` im Browser und drücke Tab, um durch die zwei Buttons zu gehen: Der erste zeigt den Fokusrahmen mit Abstand zum Rand, der zweite ist deaktiviert und erhält keinen Fokus.

Ändere dann einen Token. Setze in `tokens/tokens.json` `semantic.color.action.primary` auf `{color.brand.700}`, generiere mit `npm run build:tokens` neu, führe `npm run build:css` erneut aus und prüfe, dass in `dist/app.css` die Variable `--color-action-primary` den neuen Wert hat (die Regel `.bg-action-primary` ändert sich nicht). Stelle den ursprünglichen Wert wieder her.

## Häufige Fragen

**Warum nicht die Standardpalette behalten und nur die Namen des Systems verwenden?** Weil die KI sie verwenden würde. Ein Modell, das in all seinen Beispielen `blue-500` sieht, schreibt es, auch wenn es im Projekt nicht existiert. Sie zu entfernen macht den Fehler unmöglich.

**Muss das Theme alle Token enthalten?** Nein. Es kommen nur die Token hinein, die zu Utility-Klassen werden: semantische Farben, Abstände, Radien, Schriften, Breakpoints. `layout.column.min` steht in `--container-*`, weil es eine Breite ist. `layout.list.max` bleibt draußen: Es ist eine Höhe, und der Container-Namensraum würde daraus eine Breite machen. Primitive Token bleiben bewusst draußen. Alle bleiben in `tokens.css`.

**Kann ich eine Utility-Klasse hinzufügen, die das System nicht hat?** Nicht im Code einer Komponente oder einer Seite. Der Token muss in `tokens.json` hinzugefügt werden, mit seiner `$description`, nach der Bestätigung, die Kapitel 2 und `CLAUDE.md` verlangen.

**Was ändert sich, wenn ich zu Vite wechsle?** Das Theme ändert sich nicht: `theme.css` bleibt gleich, und `app.css` bekommt nur `@source`-Zeilen für die neuen Ordner, die gelesen werden sollen. Das Vite-Plugin kommt neben den Build über die Kommandozeile: Kapitel 8 macht das. Es ist der natürliche Schritt, wenn das Projekt einen Bundler hat.

## Zusammenfassung

- Tailwind 4 wird im CSS konfiguriert, mit `@theme`: Eine JavaScript-Datei ist nicht nötig.
- `tokens/theme.css` wird vom Build aus Kapitel 6 generiert: Jeder Token wird zu einer Theme-Variable mit dem Namen, den die Utility-Klasse verwendet.
- Das Theme leert das Standard-Theme mit `--*: initial` vollständig: Nur das System bleibt. Einen Namensraum nach dem anderen zu leeren lässt vieles übrig.
- Die Seiten-Breakpoints werden auch Container-Breakpoints, also verwenden `md:` und `@md:` dieselben Werte, die von den Standardwerten von Tailwind abweichen. `max-w-md` ist dagegen ein Abstandswert: Für Breiten schreibst du `max-w-(--container-md)`.
- Einige Token haben zwei Namen: die aus `tokens.css` für Komponenten, die des Themes für Utility-Klassen.
- Beliebige Werte, die numerische Skala und nicht existierende Klassen sind verboten, und `npm run lint:css` prüft das gegen das kompilierte CSS.
- Utility-Klassen sind für das Layout; Buttons und Felder bleiben Komponenten, weil sie Zustände und Varianten haben, die man mit Utility-Klassen einzeln neu angeben müsste.

Im nächsten Kapitel werden die Komponenten zu React-Komponenten, und das Theme aus diesem Kapitel kommt in die Anwendung.

## Häufige Fehler

**Die Standardpalette verwenden.** `bg-blue-500` gibt es im Theme nicht mehr. Wenn der Assistent es schreibt, erscheint die Regel nicht im CSS, und der Button hat keine Farbe. `npm run lint:css` meldet es als nicht existierende Klasse. Dasselbe gilt für `shadow-sm` und `font-bold`, die harmlos wirken, weil sie in Tailwind-Beispielen überall stehen.

**Das Theme einen Namensraum nach dem anderen leeren.** `--color-*: initial` und Verwandte lassen alles drin, was sie nicht aufführen: Schriftstärken, innere Schatten, Weichzeichner, Animationen. `--*: initial` leert alles.

**`max-w-md` für eine Breite schreiben.** Es beträgt 16px, nicht 28rem: Siehe den Abschnitt über die Breiten. Der Lint meldet es.

**Den Wert in die Klasse kopieren.** `bg-[#1f6f78]` scheint zu funktionieren, folgt aber nicht dem Token. Die Prüfung verbietet es.

**`build:css` vergessen.** Nach einer Änderung am Theme ist das kompilierte CSS veraltet. Das Symptom ist eine Farbe, die sich nicht ändert. Führe immer den Build aus, bevor du dir die Seite ansiehst.

**`md:` schreiben und an den Container denken.** `md:` schaut auf das Fenster, `@md:` auf den Container. Der Container muss `@container` haben, sonst bewirkt `@md:` nichts.

**Zwei Utility-Klassen auf derselben Eigenschaft.** Es gewinnt die, die im CSS später steht, nicht die weiter rechts im Markup: Siehe den Abschnitt über die Reihenfolge.

**Eine Komponente mit einer Utility-Klasse überschreiben.** Das CSS der Komponente schlägt die Utility-Klassen, nach der Layer-Regel. Ändere die Komponente, nicht den Button.

**Zur Laufzeit zusammengesetzte Klassen.** `'text-' + color` wird beim Durchsuchen nicht gefunden: Die Klasse erscheint nicht im CSS. Schreibe die Klasse vollständig.

**Die Komponente in Utility-Klassen zerlegen.** Der Button mit fünfundzwanzig Klassen, an vierzig Stellen kopiert, ist das Symptom: Man hätte die Komponente verwenden sollen. Und wenn es weniger als fünfundzwanzig Klassen sind, fehlt etwas, meist der deaktivierte Zustand.

**Die Theme-Namen im Komponenten-CSS verwenden.** Siehe den Abschnitt über zwei Namen für denselben Token.

## Kontrollfragen

- [ ] `theme.css` wird vom Build generiert und enthält nur Token, ohne primitive Token.
- [ ] `theme.css` beginnt mit `--*: initial`, und `dist/app.css` enthält kein `oklch`.
- [ ] `font-bold`, `shadow-sm` und `bg-blue-500` erzeugen nichts, und `npm run lint:css` meldet sie.
- [ ] Seiten verwenden Komponenten für Buttons und Felder und Utility-Klassen für das Layout.
- [ ] Komponenten-CSS verwendet nicht die Theme-Namen (`--spacing-*`, `--text-*`, `--leading-*`).
- [ ] `.bg-action-primary` verwendet `var(--color-action-primary)`.
- [ ] `md:` und `@md:` verwenden die Breakpoints aus Kapitel 5.
- [ ] `npm run lint:css` läuft auf den Beispielseiten durch: Alle Klassen existieren.
- [ ] `npm run check` läuft durch: Token, Komponenten, Utility-Klassen und TypeScript.

## Übung

Schreibe eine Seite mit einer Überschrift, einem Absatz und zwei Buttons: "Speichern" (primär) und "Abbrechen" (sekundär). Verwende für das Layout nur Utility-Klassen des Themes und für die Buttons die Komponente `button`. Dann:

1. führe `npm run build:css` und `npm run lint:css` aus;
2. füge einem Element eine Klasse `p-[13px]` hinzu und prüfe, dass der Lint sie meldet;
3. füge eine Variante `md:` hinzu, die den Abstand ändert, und prüfe in `dist/app.css`, dass sie in einer Media Query mit 48rem steht;
4. füge der Überschrift `font-bold` hinzu, was einem Assistenten als naheliegende Wahl erscheinen würde: Prüfe, dass der Lint es meldet, und ersetze es durch die Schriftstärke des Systems, `font-semibold`.
