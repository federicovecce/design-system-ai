<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 2, 3 und 4
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 5: responsives Designsystem

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du zwischen einer Container Query, einem Seiten-Breakpoint und keinem von beiden wählst, und wie Texte und Bedienelemente mit Zoom und Touch funktionieren.

In Kapitel 4 hat sich das Grid von selbst angepasst: Die Spalten haben eine Mindestbreite, und wenn der Platz nicht reicht, wechseln sie auf eine Spalte. Ohne einen einzigen von Hand geschriebenen Breakpoint. Das ist ein guter Anfang, aber es deckt nicht alles ab. Ein Bildschirm ist nie nur eine Art von Bildschirm: ein Smartphone im Hochformat, ein Tablet, ein Laptop mit halb geöffnetem Fenster, ein Monitor mit auf 200 % vergrößertem Text. Und nicht alles, was sich mit der Breite ändert, lässt sich mit einem Grid lösen.

Dieses Kapitel bringt responsives Verhalten ins System. Nicht als Liste von Media Queries, sondern als Reihe von Entscheidungen: wo der Breakpoint lebt, welche Tokens sich ändern, wann sich die Struktur ändern muss und wie man das Ergebnis prüft. Die Regeln, die daraus folgen, stehen am Ende des Kapitels; Kapitel 16 greift sie zusammen mit den anderen Regeln für die KI wieder auf.

Der Code liegt in `design-system/chapter-05/`. Gegenüber Kapitel 4 ändern sich die Typografie-Tokens (von `px` zu `rem`), und das Kapitel fügt den Token `target.min`, die drei Breakpoints `layout.breakpoint.sm`, `md` und `lg` und die Datei `docs/breakpoint.md` hinzu. Die Komponenten bleiben die aus Kapitel 4, mit einer einzigen Änderung: Der Button hat eine Mindesthöhe von 44 px statt einer Höhe, die nur vom Text abhängt.

## Dieselbe Komponente an verschiedenen Orten

![Dieselbe Card in zwei Containern: In einem breiten Bereich hat sie Bild und Text nebeneinander, in einer schmalen Seitenspalte übereinander](images/05-01-card-in-two-places.svg)

*Abbildung 5.1: dieselbe Card in einem breiten Bereich und in einer Seitenspalte. Sie reagiert auf den Platz ihres Containers, nicht auf den Bildschirm.*

Eine Card kann auf einem Laptop die ganze Seite einnehmen oder in einer 280 px breiten Seitenspalte stehen. Im ersten Fall ist es sinnvoll, Bild und Text nebeneinander zu setzen. Im zweiten nicht. Der Bildschirm ist derselbe, aber der Platz, den die Card hat, ist ein anderer.

Media Queries schauen auf die Breite des Fensters (den `viewport`). **Container Queries** schauen auf die Breite des Containers, in dem die Komponente steht. Für eine wiederverwendbare Komponente sind sie die richtige Wahl: Die Komponente entscheidet, wie sie sich ändert, je nach dem Platz, den sie hat, nicht je nach dem Bildschirm, der sie anzeigt.

```css
.card-slot {
  container-type: inline-size;
}

.card {
  display: grid;
  gap: var(--space-md);
}

@container (min-width: 28rem) {
  .card {
    grid-template-columns: 8rem 1fr;
  }
}
```

Der Container (`.card-slot`) deklariert `container-type: inline-size`: Der Browser misst seine Breite. Die Regel `@container` steht am Kind und greift, wenn die Breite des Containers den Breakpoint überschreitet. Die Card weiß nicht, welcher Bildschirm sie anzeigt, und sie kann überall stehen, ohne neu geschrieben zu werden.

Container Queries gibt es seit 2023 in allen großen Browsern: Chrome 105, Firefox 110, Safari 16 (geprüft im Dezember 2026 anhand der MDN-Daten). Für ein System, das jahrelang halten soll, solltest du trotzdem die Unterstützung bei deinem tatsächlichen Publikum prüfen und eine einfache Version als Rückfallebene behalten: Eine einzige Spalte funktioniert immer.

## Ein Breakpoint passt nicht in eine Media Query

Hier stößt das Buch auf eine konkrete Grenze. Kapitel 2 hat gesagt, dass Werte in Tokens stehen müssen. Versuche, einen Breakpoint als Token zu schreiben:

```css
:root {
  --bp-md: 48rem;
}

@media (min-width: var(--bp-md)) {
  /* this rule is not applied */
}
```

Das funktioniert nicht. CSS-Variablen können nicht in `@media` verwendet werden: Der Browser wertet die Bedingung aus, bevor er die Werte einsetzt. Das ist eine Grenze der Sprache, kein Fehler in deiner Schreibweise, und der KI-Assistent stößt oft darauf, weil es logisch aussieht.

![Zwei Wege für einen Breakpoint: in Komponenten eine Container Query mit dem Breakpoint in ihrem CSS, in Seiten eine Media Query mit dem aus docs/breakpoint.md kopierten Breakpoint](images/05-02-breakpoints-components-pages.svg)

*Abbildung 5.2: die zwei Wege für einen Breakpoint. In Komponenten eine Container Query, in Seiten eine Media Query mit dem aus `docs/breakpoint.md` kopierten Wert.*

Das System hat also zwei Wege und nutzt beide, jeden in seinem Fall.

1. **Container Queries, in Komponenten.** Die Breakpoints von Komponenten sind keine Media Queries: Es sind Container-Breakpoints, geschrieben im CSS der Komponente neben ihrer README. Die Komponente bleibt eigenständig. Der Breakpoint einer Komponente ist lokal: Er wird in `rem` in ihr CSS geschrieben, mit einem Kommentar, der sagt, warum dieser Wert, und er wird kein Token. Auch hier können CSS-Variablen nicht in die Bedingung: `@container (min-width: var(--x))` funktioniert nicht, aus demselben Grund wie bei `@media`.
2. **Media Queries, in Seiten und im Layout.** Für die Struktur der Seite (zum Beispiel die Navigation) brauchst du Media Queries. Die Breakpoints sind Tokens in `tokens.json`; die Referenz für alle, die eine Media Query schreiben, ist eine einzige Datei, `docs/breakpoint.md`, und im CSS wird der Wert mit einem Kommentar kopiert, der auf diese Datei verweist.

```css
/* breakpoint: layout.breakpoint.md, see docs/breakpoint.md */
@media (min-width: 48rem) {
  .site-nav__toggle {
    display: none;
  }
}
```

Die Datei `docs/breakpoint.md` hat eine Tabelle mit den Breakpoints des Systems. So weiß jeder, der einen Breakpoint ändert, wo er alle findet, und die KI liest eine einzige Referenz:

| Name | Wert | Verwendung |
|---|---|---|
| `layout.breakpoint.sm` | 30rem (480 px) | Vom Smartphone zum breiten Smartphone: Nur die Reihenfolge einiger Elemente ändert sich |
| `layout.breakpoint.md` | 48rem (768 px) | Navigation, Seitenspalten |
| `layout.breakpoint.lg` | 64rem (1024 px) | Mehrspaltiges Seitenlayout |

*Tabelle 5.1: die Seiten-Breakpoints des Systems und ihre Verwendung.*

Die Breakpoints sind trotzdem Tokens: Sie stehen in `tokens.json` als `layout.breakpoint.sm`, `md` und `lg`, jeder mit einer `$description`, und werden zu Variablen in `tokens.css`. Name und Wert haben also eine einzige Quelle, `tokens.json`; `docs/breakpoint.md` wiederholt die Tabelle und erklärt, wie man sie verwendet. Was der Token nicht kann, ist in eine `@media` zu gelangen: Dort wird der Wert von Hand ins CSS kopiert, wie die Farben in `tokens.css` bis Kapitel 6. Ab Kapitel 7 nehmen die mit Tailwind geschriebenen Seiten die Breakpoints aus den Tokens. Für von Hand geschriebene Media Queries gibt es keine Prüfung: Kapitel 17 stellt fest, dass das CSS der Komponenten keine mit Bildschirm-Breakpoints enthält, und die Regel wird im Review geprüft. Das ist keine elegante Lösung, aber eine ehrliche: Die Sprache erlaubt nichts Besseres.

## Die Grenze des Standards: keine fließenden Werte

Fließende Typografie, die mit der Breite des Fensters wächst, schreibt man in CSS mit `clamp()`:

```css
font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem);
```

Der DTCG-Standard (Anhang A) hat dafür keinen Typ. Eine `dimension` hat eine Zahl und eine Einheit, `px` oder `rem`, und sonst nichts. Eine Funktion wie `clamp()` ist kein Wert des Formats.

![Diagramm: Die Textgröße wächst entlang einer stetigen gestrichelten Kurve oder in festen Stufen, die sich nur an einem Breakpoint ändern](images/05-03-font-steps-vs-clamp.svg)

*Abbildung 5.3: fließender Text mit `clamp()` gegen feste Stufen an einem Breakpoint. Nur die Stufen bleiben im DTCG-Format.*

Es gibt drei Wege, und keiner ist perfekt:

- **Eine Skala mit festen Stufen.** Der Token hat einen Wert pro Bildschirm: Zum Beispiel wäre `typography.fontSize.md` auf dem Smartphone 1 rem und auf dem Desktop 1,125 rem, mit dem Wechsel an einem Breakpoint, in einem Block der CSS-Token-Datei. Das ist der Weg, den dieses Buch empfiehlt, wenn er gebraucht wird: Die JSON-Datei bleibt gültig, und das Verhalten ist lesbar.
- **Eine Erweiterung.** `$extensions` kann die Daten des Werkzeugs aufnehmen, aber der fließende Wert bliebe außerhalb des Formats, und kein Werkzeug würde ihn auf standardisierte Weise lesen.
- **`clamp()` von Hand geschrieben.** Das bricht die Regel "nur Tokens verwenden", und jede Seite kann ihre eigene Kurve erfinden.

Wenn eines Tages fließender Text gebraucht wird, kombiniert die barrierefreie Form einen Wert in `rem` mit einem in `cqi` oder `vw`, wie im Beispiel mit `clamp()` am Anfang dieses Abschnitts: Nur mit `vw` folgt der Text dem Fenster und nicht dem Zoom, und wer den Text vergrößert, sieht keine Änderung (WCAG 1.4.4). Vorerst braucht das System das nicht: Es gibt eine einzige Schriftskala für jede Breite, und wer größeren Text will, bekommt ihn mit der Schriftgröße des Browsers oder mit Zoom, weil die Schriften in `rem` sind (dazu gleich mehr). Wenn es so weit ist, haben feste Stufen ihren Preis: Sie ändern sich sprunghaft, und die Skala muss sorgfältig durchdacht werden. Aber sie halten die Regel des Systems ein, und die Token-Datei bleibt die maßgebliche Quelle.

## Von px zu rem

In Kapitel 2 haben wir `px` für alle Größen verwendet, und Anhang A hat auf die Grenze hingewiesen: Ein Nutzer, der die Standardschriftgröße des Browsers erhöht, sieht in `px` gesetzten Text nicht wachsen. Dieses Kapitel klärt den Punkt.

Die Schriftgrößen wechseln zu `rem`, wobei 16 px gleich 1 rem sind. Ein Token wie `typography.fontSize.md` wird zu:

```json
"fontSize": {
  "md": {
    "$type": "dimension",
    "$value": { "value": 1, "unit": "rem" },
    "$description": "Body text. Do not use px: text must grow with the user's preferences."
  }
}
```

Die Abstände bleiben in `px`. Sie sind eine Skala von Seitenmaßen, kein Text, und sie wachsen zu lassen hilft dem Lesen nicht. Der Zeilenabstand (`lineHeight`) ist eine Zahl, also ändert er sich nicht.

Die Umstellung ist eine Änderung an Tokens: Bevor du sie machst, musst du suchen, wo `--font-size-*` verwendet wird, und prüfen, dass keine Komponente eine feste Größe in `px` hat. Wenn eine Komponente `font-size: 14px` von Hand geschrieben hat, ist das schon in Kapitel 3 ein Fehler, der zuerst behoben werden muss.

## Text, der wächst

Zwei WCAG-Kriterien schützen Menschen, die den Text vergrößern oder Zoom verwenden:

- **1.4.4 Resize Text (AA)**: Text muss sich bis auf 200 % vergrößern lassen, ohne Verlust von Inhalt oder Funktion.
- **1.4.10 Reflow (AA)**: Bei einer Breite von 320 px (das entspricht einem Zoom von 400 % auf einem Laptop mit 1280 px) muss der Inhalt in eine Spalte umbrechen, ohne horizontales Scrollen. Tabellen, Landkarten und Inhalte, die zwei Dimensionen brauchen, sind Ausnahmen.

Das erste Kriterium wird auch mit dem Zoom des Browsers erfüllt, der auch `px` vergrößert; Schriften in `rem` erlauben es dem Nutzer zusätzlich, nur den Text zu vergrößern, in den Einstellungen des Browsers, ohne etwas zu verlieren. Das zweite hängt von den Komponenten ab: Das Grid aus Kapitel 4 erfüllt es, weil es auf eine Spalte wechselt. Die Tabelle erfüllt es nur, weil sie in `.table-wrap` steht: Das ist eine erlaubte Ausnahme, aber sie muss in ihrer README deklariert werden. Das Feld, die Card und der Button müssen umbrechen können, ohne den Text abzuschneiden.

Ein Button mit langem Text, zum Beispiel "Änderungen am Profil speichern", kann bei 320 px zwei Zeilen brauchen. Die Komponente darf keine feste Breite haben und keine feste Höhe, die den Text abschneidet. Innenabstand und Mindesthöhe sind da, aber die Höhe wächst mit dem Inhalt.

## Wenn sich die Struktur ändert

Das Grid ändert die Zahl der Spalten. Aber manche Dinge sind keine Spalten: Es sind Strukturen. Das Navigationsmenü ist der klassische Fall. Auf einem Laptop stehen seine Einträge nebeneinander in einer Leiste. Auf einem Smartphone passen sie nicht hinein, und die Seite muss einen Button "Menü" zeigen, der die Liste öffnet.

Hier reicht das Grid nicht, und du brauchst eine Media Query, mit dem Breakpoint des Systems:

```html
<header class="site-header">
  <a class="site-header__brand" href="/">Orders</a>
  <button class="button button--secondary site-nav__toggle" type="button"
          aria-expanded="false" aria-controls="site-nav">
    Menu
  </button>
  <nav class="site-nav" id="site-nav" aria-label="Main">
    <a href="/orders">Orders</a>
    <a href="/customers">Customers</a>
  </nav>
</header>
```

Der Button `Menu` ist nur unterhalb des Breakpoints `layout.breakpoint.md` sichtbar. Darüber ist die Navigation immer sichtbar, und der Button ist versteckt. Der Button verwendet `aria-expanded` und `aria-controls`: Der Screenreader weiß, ob das Menü offen ist. Das Öffnungsverhalten ist Code der Seite, nicht Code der Komponente `button`.

Dieselbe Überlegung gilt für eine Datentabelle, die auf einem Smartphone zu einer Liste von Cards wird. Kapitel 4 hat das Scrollen in `.table-wrap` gewählt. Das ist die einfachste Lösung und die, die man vorziehen sollte, weil die Tabelle für den Screenreader eine Tabelle bleibt. Sie in Cards umzuwandeln ist möglich, aber das wird eine neue Komponente, und sie muss in der Form vorgeschlagen werden, die in Kapitel 3 gezeigt wurde.

![Entscheidung: Wenn sich ändert, wie viele Elemente, ein Grid ohne Breakpoints; wenn sich ändert, wo ein Element steht, ein Layout-Breakpoint; wenn sich ändert, was es ist, eine neue Komponente](images/05-04-decision-grid-breakpoint-component.svg)

*Abbildung 5.4: was man wählt, je nachdem, was sich mit dem Platz ändert: wie viele Elemente, wo sie stehen oder was sie sind.*

Ein praktisches Kriterium für die Entscheidung:

- wenn sich ändert, **wie viele** Elemente nebeneinander stehen (Spalten, Cards, Chips): das Grid oder `flex-wrap`, ohne Breakpoints;
- wenn sich ändert, **wo** ein Element steht (Menü, Seitenspalte, Leiste): ein Layout-Breakpoint aus `docs/breakpoint.md`;
- wenn sich ändert, **was** das Element ist (eine Tabelle, die zu Cards wird): eine neue Komponente, mit ihrer README.

## Touch-Ziele

Kapitel 3 hat die Mindestgröße von Bedienelementen eingeführt, die man berührt. Der Button ist 42 px hoch. WCAG 2.2 verlangt auf Stufe AA (Kriterium 2.5.8) mindestens 24 × 24 px. Das AAA-Kriterium (2.5.5) verlangt 44 × 44 px, und viele mobile Plattformen empfehlen es als Referenzgröße.

Das System ist nicht verpflichtet, 44 px zu verwenden, aber es lohnt sich, ausdrücklich zu wählen. Dieses Kapitel schlägt vor, einen Token für die Mindestgröße von Touch-Zielen hinzuzufügen:

```json
"target": {
  "min": {
    "$type": "dimension",
    "$value": { "value": 2.75, "unit": "rem" },
    "$description": "Minimum height of touch targets (44 px). Use it as the min-height of buttons and controls, not as a fixed height."
  }
}
```

Der Button bekommt `min-height: var(--target-min)`. Der Wert wird 44 px, der Text bleibt zentriert, und der Button wächst nur, wenn der Inhalt es verlangt. Die Änderung betrifft jeden Button, also muss sie wie jede Token-Änderung geprüft werden: suchen, wo die Komponente verwendet wird, und die Ansichten mit einem primären Button kontrollieren.

Der Token gilt nicht für alles, und das solltest du wissen. In dieser Version verwendet ihn nur der Button. Nicht verwendet wird er vom Feld und vom `select` mit der Klasse des Feldes, die 42 px hoch sind; vom Button, der einen Chip in der Combobox entfernt, 24 px, das AA-Minimum, bewusst so, weil er im Feld sitzt; und vom Sortier-Button der Tabelle, der den Spaltenkopf ausfüllt. In späteren Kapiteln verwendet ihn auch das Kontrollkästchen (Kapitel 15).

Auch die anderen auf 44 px zu bringen ist eine Entscheidung, die von Fall zu Fall getroffen wird, kein Fehler, den man stillschweigend behebt.

## Die Regeln, die daraus folgen

Diese Regeln kommen in Kapitel 16 in die `CLAUDE.md`. Sie werden hier vorweggenommen, weil sie die Entscheidungen des Kapitels erklären:

- Eine Komponente schreibt keine Bildschirm-Breakpoints. Wenn sie sich ändern muss, verwendet sie eine Container Query, mit dem Breakpoint in ihrem CSS.
- Eine Seite verwendet die Breakpoints aus `docs/breakpoint.md`, nie zufällig gewählte Zahlen.
- Prüfe vor einer Media Query, ob ein Grid oder ein `flex-wrap` reicht.
- Textgrößen sind Tokens in `rem`. Kein `font-size` in `px` in Komponenten.
- Ein Button hat keine feste Breite oder Höhe, und sein Text kann umbrechen.

## Das Repository nach diesem Kapitel

```text
design-system/chapter-05/
├── tokens/
│   ├── tokens.json     # fonts in rem, added target.min and layout.breakpoint.sm, md, lg
│   └── tokens.css      # --font-size-* in rem, --target-min, --layout-breakpoint-*
├── components/
│   ├── button/         # min-height: var(--target-min)
│   ├── input/          # unchanged
│   ├── card/           # unchanged
│   ├── grid/           # unchanged: already without breakpoints
│   ├── combo-box/      # behavior unchanged, one comment corrected
│   └── table/          # README with reflow on narrow screens, declared exception
└── docs/
    ├── breakpoint.md   # new: the page breakpoints and how to change them
    └── usage-rules.md
```

Zwei Beispiele aus dem Kapitel sind nicht im Repository: die Card mit der Container Query und das Menü mit dem Button "Menu". Das sind Seitenbeispiele, und das Repository hat bis Kapitel 8 keine Seite. Der Code steht im Text, damit du ihn in einer eigenen Datei ausprobieren kannst.

Die Abstände bleiben in `px`, wie im Abschnitt "Von px zu rem" erklärt. Die Versionen der vorherigen Kapitel bleiben, wie sie sind.

## Ausprobieren: Text, der wächst

Öffne `design-system/chapter-05/components/button/button.html` im Browser.

1. Wähle in den Einstellungen des Browsers bei der Schriftgröße "Sehr groß" (oder stelle 24 px ein). Der Text der Buttons wächst, und die Buttons mit ihm: Die Mindesthöhe ist ein Minimum, keine Grenze.
2. Setze die Schrift auf ihren Standardwert zurück und verwende den Zoom auf 200 % (`Strg +`). Die Buttons wachsen zusammen mit dem Text, und keine Beschriftung wird abgeschnitten.
3. Jetzt bring das System zum Brechen. Ändere in `tokens/tokens.css` `--font-size-md: 1rem` in `--font-size-md: 16px`, lade neu und wiederhole Schritt 1. Der Text der Buttons wächst nicht mehr: Wer eine große Schrift gewählt hat, sieht es nicht.

Setze am Ende `1rem` wieder so ein, wie es war.

Öffne dann `components/grid/grid.html` und verkleinere das Fenster auf 320 px, oder verwende die Geräteansicht des Browsers. Die Cards wechseln auf eine Spalte, und es gibt kein horizontales Scrollen. Öffne `components/table/table.html` in derselben Breite: Die Tabelle scrollt in ihrem Container, der mit Tab den Fokus erhält. Das ist die in der README deklarierte Ausnahme.

## Häufige Fragen

**Warum verwenden die Breakpoints `min-width`?** Weil die schmale Version der Ausgangspunkt ist und die Breakpoints Struktur hinzufügen, wenn der Platz wächst. Es ist einfacher, einer Seite, die in einer Spalte funktioniert, Spalten hinzuzufügen, als sie einer breit entworfenen Seite wegzunehmen.

**Warum 44 px und nicht 48?** Beide Größen sind im Umlauf: 44 kommt aus dem WCAG-Kriterium 2.5.5 und aus den Richtlinien vieler Plattformen, 48 aus anderen. Das System wählt eine und deklariert sie in einem Token, mit ihrer Beschreibung. Sie zu ändern bedeutet, einen einzigen Wert zu ändern.

**Funktionieren Container Queries auch mit Tailwind?** Ja: Ab Kapitel 7 verwenden die Varianten `@sm:`, `@md:` und `@lg:` die Breakpoints des Systems, wie `sm:`, `md:` und `lg:` für Media Queries.

**Brauchst du eine Tabelle, die auf Smartphones zu Cards wird?** Nur wenn die Nutzer sie wirklich vom Smartphone aus verwenden, und dann ist es eine neue Komponente, die vorgeschlagen werden muss. Das Scrollen in `.table-wrap` bleibt die Standardwahl, weil die Tabelle für den Screenreader eine Tabelle bleibt.

## Zusammenfassung

- Eine Komponente reagiert auf den Platz, den sie hat, nicht auf den Bildschirm: Deshalb verwendet sie Container Queries.
- Media Queries lesen keine CSS-Variablen. Die Seiten-Breakpoints stehen in `docs/breakpoint.md` und werden von Hand kopiert, wie die Farben.
- Der DTCG-Standard hat keine fließenden Werte. Heute gibt es eine einzige Schriftskala; wenn je eine Skala pro Bildschirm gebraucht wird, werden es feste Stufen an einem Breakpoint sein, an einer einzigen Stelle.
- Textgrößen sind in `rem`, um die Einstellungen des Nutzers und den Zoom zu respektieren.
- Wenn sich die Struktur ändert (Menü, Seitenspalte), brauchst du einen Breakpoint. Wenn sich nur die Zahl der Elemente ändert, reicht das Grid.
- Touch-Ziele haben eine Mindestgröße, die als Token deklariert ist.

Im nächsten Kapitel beginnt der zweite Teil des Buches: Das Designsystem wird Code, und `tokens.css` ist keine von Hand gemachte Kopie mehr. Kapitel 16 greift die Regeln für die KI auf, mit diesen bereits getroffenen Entscheidungen: Der Assistent weiß, wann er eine Container Query verwendet, wann einen Seiten-Breakpoint und wann keines von beiden nötig ist.

## Häufige Fehler

**Eine Variable in `@media`.** `@media (min-width: var(--bp-md))` sieht nach der konsequenten Wahl aus, aber der Browser ignoriert die Regel, ohne einen Fehler zu melden. Der Breakpoint wird kopiert, mit dem Kommentar, der den Token nennt.

**Eine Media Query in einer Komponente.** Die Komponente funktioniert in der Seite, in der sie entstanden ist, und bricht, wenn du sie in eine schmale Spalte verschiebst. Komponenten verwenden Container Queries.

**Eine Container Query ohne Container.** Eine Regel `@container` greift nie, wenn kein Vorfahre `container-type: inline-size` deklariert. Die Komponente scheint nicht zu reagieren, und der Fehler zeigt sich nirgends.

**Der Container, der zusammenfällt.** `container-type: inline-size` lässt den Browser den Inhalt ignorieren, wenn er die Breite des Containers berechnet. In einem Element, das seine Breite vom Inhalt nimmt, wie einem Flex-Kind ohne Breite oder einem `inline-block`, schrumpft der Container auf null, und der Inhalt läuft heraus. Der Container muss eine Breite haben, die von außen kommt: ein normaler Block oder ein Flex-Element mit `flex: 1`.

**Ein nach Augenmaß gewählter Breakpoint.** `@media (max-width: 767px)` funktioniert, aber es ist ein Breakpoint, der nicht in `docs/breakpoint.md` steht. Wenn sich die Breakpoints ändern, findet ihn niemand.

**Text in `px`.** Ein in einer Komponente geschriebenes `font-size: 14px` wächst nicht mit der vom Nutzer gewählten Schriftgröße. In Tests mit Zoom scheint alles in Ordnung, weil der Zoom auch `px` vergrößert: Um den Fehler zu sehen, brauchst du Schritt 1 des Abschnitts "Ausprobieren".

**Eine feste Höhe des Buttons.** `height: 44px` schneidet den Text ab, wenn er umbricht. Der Button hat `min-height` und wächst.

**Verstecktes Scrollen.** `overflow-x: hidden` auf der Seite entfernt die Bildlaufleiste, nicht das Problem: Der Inhalt jenseits des Randes wird unerreichbar.

## Kontrollfragen

Prüfe das Ergebnis mit dieser Liste, in drei Breiten: 320 px, 768 px und 1280 px.

- [ ] Bei 320 px gibt es kein horizontales Scrollen, außer in der Tabelle in `.table-wrap`.
- [ ] Text bei 200 % Browser-Zoom schneidet keine Elemente ab und überlagert keine.
- [ ] Das Menü ist in jeder Breite mit der Tastatur erreichbar, und der Button `Menu` kündigt an, ob es offen ist.
- [ ] Der sichtbare Fokus bleibt in jeder Breite auf Buttons, Feldern und Links.
- [ ] Keine Komponente hat ein `font-size` in `px` oder einen Breakpoint, der außerhalb von `docs/breakpoint.md` geschrieben ist.
- [ ] Touch-Ziele sind mindestens 24 px groß, die Haupt-Buttons 44 px.
- [ ] Das Grid aus Cards hat bei 320 px eine einzige Spalte und bei 1280 px mehrere.

Für den Zoomtest reicht der Browser: `Strg +` bis 200 % oder 400 %, oder das Fenster auf 320 px verkleinert. Für den Menütest versuche, es nur mit Tab und der Eingabetaste zu bedienen.

## Übung

Nimm die Card aus Kapitel 3 und setze sie in zwei Container: eine Seitenspalte von 16 rem und einen Bereich von 40 rem. Schreibe die Container Query, die sie von einer Spalte auf zwei umstellt. Versuche es dann mit einer Media Query und notiere den Unterschied: Welcher der beiden Codes funktioniert, wenn die Card auf eine andere Seite verschoben wird?

Setze dann das Formular aus Kapitel 3 (den Abschnitt "Komponenten zusammensetzen: ein Formular") und die Card in eine eigene Datei und prüfe sie mit Zoom auf 200 %. Notiere jede Stelle, an der der Text abgeschnitten wird oder sich überlagert.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *Container queries* (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries`.
- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
