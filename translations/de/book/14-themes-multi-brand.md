<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 2, 6 und 9
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 14: Themes und Multi-Brand

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du ein dunkles Theme und mehrere Marken hinzufügst, indem du die Werte der semantischen Rollen änderst, ohne die Komponenten anzufassen.

Kapitel 2 hat primitive Token von semantischen Token getrennt, mit einem Versprechen: das Aussehen ändern, ohne die Komponenten anzufassen. Bis hierher wurde das Versprechen nicht auf die Probe gestellt. Alle Komponenten lesen eine einzige Menge von Werten, die helle. Dieses Kapitel stellt es auf zwei Arten auf die Probe: Dasselbe Designsystem zeigt ein dunkles Theme, und es gestaltet mehrere Marken desselben Unternehmens.

Wenn das Versprechen hält, zeigt sich die Arbeit nur an wenigen Stellen. Die Komponenten der Kapitel 8 und 12 ändern keine Zeile. Die Werte der semantischen Rollen ändern sich, und der Rest folgt. Wenn dagegen etwas kaputtgeht, ist das Problem fast immer eine Komponente, die eine feste Farbe enthielt: Der Abschnitt "Häufige Fehler" sagt, wie man sie erkennt.

Version des Designsystems: `design-system/chapter-14/`.

## Was ein Theme ist

Ein Theme ist eine Menge anderer Werte für dieselben semantischen Token. Das helle Theme weist `semantic.color.surface.default` Weiß zu; das dunkle Theme weist ihm ein fast schwarzes Blau zu. Der Name der Rolle ändert sich nicht, und auch die Komponente nicht, die sie verwendet: Der sekundäre Button sagt weiterhin `background-color: var(--color-surface-default)`, und der Browser wählt den Wert nach dem aktiven Theme.

Drei unabhängige Achsen bestimmen das Aussehen einer Ansicht:

- das **Theme**, hell oder dunkel, das Farben und Flächen ändert;
- die **Marke**, die die Farbe der primären Aktion und des Fokus ändert und, wenn die Marke es verlangt, auch Schriften und Radien;
- die **Dichte**, komfortabel oder kompakt, die die Abstände ändert.

Jede lässt sich mit den anderen kombinieren: Eine Marke im dunklen Theme und in kompakter Dichte ist eine gültige Kombination. Die Komponente muss nicht wissen, welche Kombination sie verwendet.

![Drei Kästen, einer pro Achse (Theme, Marke, Dichte), mit Pfeilen, die zu einer einzigen Komponente hinunterführen: Button, Textfeld und Tabelle bleiben gleich](images/14-01-three-axes-theme-brand-density.svg)

*Abbildung 14.1: drei unabhängige Achsen, Theme, Marke und Dichte. Die Komponente ist in jeder Kombination dieselbe: Es ändern sich die Token, die sie liest.*

In diesem Kapitel ist die Dichte die dritte Achse nur in Worten. Das Repository setzt sie nicht um: Der Abschnitt über die Dichte erklärt, warum sie einen neuen Token bräuchte und warum wir ihn nicht hinzugefügt haben, ohne zu fragen.

## Das dunkle Theme

Die Farben umzukehren genügt nicht. Ein mechanisch umgekehrtes Theme, in dem Weiß zu Schwarz und Schwarz zu Weiß wird, wirkt meist falsch: Schatten, wo es welche gibt, verschwinden, Ränder werden zu stark oder zu schwach, der Fehlerzustand verliert Kontrast, und die Markenfarbe ändert grundlos ihren Ton. Das dunkle Theme muss entworfen werden, Wert für Wert.

Die Methode ist dieselbe wie in Kapitel 2: Jeder Wert kommt aus einer Rolle. Für das dunkle Theme zählt die Liste der Rollen, die sich ändern, nicht die der Farben, die sich ändern.

### Welche Rollen sich ändern

Im Repository ändert das dunkle Theme acht der fünfzehn Rollen von `semantic`. Die anderen bleiben gleich. Zwei Rand-Rollen (`border.input` und `border.danger`) haben in beiden Themes denselben Wert, werden aber auch im dunklen Theme deklariert: So ist ihr Kontrast auf dem dunklen Hintergrund aufgeschrieben und geprüft, nicht vorausgesetzt.

| Rolle | Helles Theme | Dunkles Theme |
| --- | --- | --- |
| `surface.default` | Weiß | neutral 900 |
| `surface.subtle` | neutral 100 | neutral 800 |
| `text.default` | neutral 900 | neutral 50 |
| `text.secondary` | neutral 700 | neutral 100 |
| `text.muted` | neutral 500 | neutral 300 |
| `text.danger` | danger 700 | danger 400 |
| `border.default` | neutral 300 | neutral 700 |
| `border.input` | neutral 500 | neutral 500 |
| `border.danger` | danger 600 | danger 600 |
| `focus` | brand 700 | neutral 50 |

*Tabelle 14.1: die semantischen Rollen, die sich im dunklen Theme ändern.*

Was gleich bleibt: die primäre Aktion (`action.primary`, `action.danger` und ihre Zustände beim Überfahren mit der Maus), `text.onAction` sowie Abstände, Radien und Schriften. Der primäre Button ist im dunklen Theme dasselbe Petrol, mit demselben weißen Text, der auf dem Petrol 5,8:1 ergibt.

Es gibt eine Grenze, und sie muss gesagt werden. Die Form des primären Buttons ergibt auf dem dunklen Hintergrund 3,06:1, knapp über der Schwelle von 3:1; beim Überfahren mit der Maus sinkt sie auf 2,3:1. Der Button bleibt erkennbar, weil er lesbaren Text hat, und die automatische Prüfung meldet ihn nicht. Ein ausgefeilteres dunkles Theme hätte ein helleres Grün für `action.primary`: Das wäre ein neuer primitiver Token, der vorzuschlagen ist.

Eine zweite Grenze wurde dagegen behoben, und wie sie behoben wurde, ist erzählenswert. Die erste Version des dunklen Themes wies `surface.subtle` neutral 700 zu, denselben Wert wie `border.default`. Das Panel Accessibility meldete nichts, aber eine Berechnung Paar für Paar zeigte zwei Mängel:

- wo ein Rand auf einer dezenten Fläche lag, verschwand der Rand: in den Chips der Combobox, im deaktivierten Feld, im sekundären Button beim Überfahren mit der Maus;
- das schreibgeschützte Feld, das den Hintergrund `surface.subtle` und den Rand `border.input` hat, ergab 2,2:1, unter den 3:1, die für den Rand eines Feldes verlangt werden. Es ist ein aktives Feld, das den Fokus erhält; im hellen Theme ergibt dasselbe Paar 4,3:1.

Es gab eine einzige Ursache: Zwischen neutral 700 und neutral 900 fehlte eine Stufe. Mit den vorhandenen primitiven Token blieb nur, alle Ränder aufzuhellen, auch dort, wo sie schon passten. Die Korrektur war also ein neuer primitiver Token, `color.neutral.800`, vorgeschlagen und genehmigt, wie `CLAUDE.md` es verlangt, und im dunklen Theme `surface.subtle` zugewiesen. Jetzt ergibt der Rand des schreibgeschützten Feldes 3,07:1, und `border.default` hebt sich vom dezenten Hintergrund ab. Die Komponente `Input` hat sich nicht geändert. Das ist die Regel dieses Kapitels, auf uns selbst angewendet: Eine Rolle, die nicht besteht, wird im Theme korrigiert.

Die Korrektur hat einen Preis. Neutral 800 liegt näher am Hintergrund als 700: Die dezente Fläche hebt sich weniger von der Seite ab, 1,2:1 gegen 1,7. Das Überfahren des sekundären Buttons mit der Maus und die aktive Option der Combobox sind deshalb weniger deutlich; die aktive Option bleibt dank des seitlichen Balkens in der Fokusfarbe erkennbar. Und 3,07 ist ein knapper Spielraum, wie der des primären Buttons.

Schließlich gibt es den Danger-Button beim Überfahren mit der Maus: 2,8:1 gegen den dunklen Hintergrund. Wie der primäre verlässt er sich auf seinen Text.

Auch die Hierarchie der Texte wird flacher. Im hellen Theme ergeben die drei Texte auf dem Hintergrund 18, 10 und 4,8:1; im dunklen Theme 17, 16 und 12. Alle bestehen, aber sekundärer Text und Fließtext lassen sich kaum noch unterscheiden: ein weiteres Zeichen, dass die neutrale Skala für das helle Theme entworfen wurde.

Es war keine neue Rolle nötig. Die fünfzehn vorhandenen Rollen genügen auch für das dunkle Theme: Nötig waren zwei weitere primitive Token, `color.danger.400` und `color.neutral.800`.

Die Komponente `Input` zeigt den Unterschied deutlich: Der Code ist derselbe, die Werte, die sie liest, ändern sich.

![Zwei Panels nebeneinander mit demselben primären Button und demselben Textfeld: links das helle Theme, rechts das dunkle Theme. Darunter drei Rollen mit ihren Werten in den beiden Themes: Fläche, Fließtext und Fokus](images/14-02-same-component-two-themes.svg)

*Abbildung 14.2: derselbe Button und dasselbe Feld in den beiden Themes. Der Code ändert sich nicht; die Werte von Fläche, Text und Fokus schon.*

### Der Kontrast wird pro Theme geprüft

Der Kontrast aus Kapitel 2 ist eine Eigenschaft eines Farbpaares, nicht einer Farbe. Dasselbe Rot, das auf weißem Hintergrund besteht, besteht auf einem dunklen vielleicht nicht. Deshalb wird die Prüfung für jedes Theme wiederholt, und für jedes Paar, das die Komponente verwendet.

Der lehrreichste Fall ist der Fehlertext. Das Rot `danger 600`, das für den Rand verwendet wird, ergibt auf dem dunklen Hintergrund 3,7:1: genug für einen Rand, der 3:1 erreichen muss, aber nicht für Text, der 4,5:1 erreichen muss. Das hellere Rot `danger 400` ergibt 6,5:1. Deshalb sind Fehlertext und Fehlerrand zwei getrennte Rollen, `text.danger` und `border.danger`: Im dunklen Theme nimmt die erste `danger 400`, die zweite bleibt `danger 600`.

![Tabelle mit sieben Paaren im dunklen Theme, jedes mit seinem Kontrastverhältnis und der WCAG-Schwelle: Der Fließtext besteht mit 17,1:1, das Rot des Randes fällt als Text mit 3,7:1 durch, das hellere Rot besteht mit 6,5:1](images/14-03-dark-theme-contrast.svg)

*Abbildung 14.3: sieben Paare des dunklen Themes mit ihrem Kontrast. Das Rot des Randes genügt nicht für Text: Deshalb sind Fehlertext und Fehlerrand zwei Rollen.*

Die praktische Regel passt in einen Satz: Eine Rolle, die nicht besteht, wird im Theme korrigiert, nicht in der Komponente. Wenn `text.danger` auf dem dunklen Hintergrund nicht besteht, änderst du den Wert von `text.danger` im dunklen Theme, und die Komponente `Input` bleibt, wie sie ist.

### Bilder, Abbildungen und Symbole

Ein Symbol ändert sich mit dem Theme nur, wenn es mit `currentColor` oder mit einer Rolle gezeichnet ist: Mit der festen Farbe `#0f172a` wird es auf dem dunklen Hintergrund unsichtbar. Das Repository hat keine Symbole; die Regel gilt für den Fall, dass du welche hinzufügst.

Für Fotos und Illustrationen gibt es keine automatische Regel. Eine Abbildung mit transparentem Hintergrund und dunklem Text lässt sich nur auf einer hellen Seite lesen: Entweder hat sie einen eigenen Hintergrund, oder es gibt sie in zwei Versionen. Die Abbildungen dieses Buches haben einen weißen Hintergrund, der in der Datei selbst gezeichnet ist, und bleiben deshalb lesbar, auch wenn die Seite, die sie zeigt, dunkel ist.

## Themes in den Token

Ein Theme ist eine Ersetzung: Es sagt, welchen Wert eine Rolle annimmt, wenn ein bestimmtes Theme aktiv ist. Das Repository schreibt es in `tokens/tokens.json`, in die Gruppe `themes`, in derselben Form wie die Rollen von `semantic`:

```json
"themes": {
  "dark": {
    "semantic": {
      "color": {
        "surface": {
          "default": { "$type": "color", "$value": "{color.neutral.900}" }
        }
      }
    }
  }
}
```

Der Wert ist eine Referenz auf einen primitiven Token, wie in Kapitel 2: Ein Theme schreibt nie direkt `#0f172a`. So bleibt die Regel aus Kapitel 2 auch im dunklen Theme wahr: Einen primitiven Token zu ändern ändert alle Rollen, die ihn verwenden, in allen Themes.

Die Gruppen `themes` und `brands` sind eine Konvention dieses Projekts, nicht des DTCG-Standards. Ein allgemeines Werkzeug würde sie als normale Token lesen, mit dem Pfad `themes.dark.semantic.color.surface.default`; nur der Build des Repositorys weiß, dass es Ersetzungen sind. Der Weg des Standards ist das Resolver-Modul, das in Anhang A vorgestellt wird: gemeinsame primitive Token in einer Datei, eine Datei mit Rollen pro Theme und ein Dokument, das sagt, wie sie zu kombinieren sind. Es lohnt sich, wenn es viele Themes und Marken gibt und die Dateien sich vervielfachen. Hier gibt es ein Theme und eine Marke, und eine einzige Datei liest sich besser. Der Preis ist dokumentiert: Wer diese Token in ein anderes Werkzeug überträgt, muss die beiden Gruppen übersetzen.

### Von der Datei zur CSS-Variablen

Der Build aus Kapitel 6 wurde erweitert, ohne zu ändern, wie er für die Basis-Token arbeitet. Für jedes Theme und jede Marke schreibt er einen CSS-Block mit einem Attributselektor:

```css
[data-theme="dark"] {
  color-scheme: dark;
  --color-surface-default: var(--color-neutral-900);
  --color-text-default: var(--color-neutral-50);
  /* ... */
}
```

Der Selektor ist ein Attribut, nicht `:root`. Ein Theme gilt deshalb für die ganze Seite, aber auch für einen einzelnen Container:

```html
<html data-theme="dark">
  <body class="bg-surface-default text-text-default">...</body>
</html>
```

Die Storys verwenden die zweite Möglichkeit: Jede sitzt in einem Container mit eigenem Theme.

Das Attribut hat zwei Grenzen. Die erste: Es ändert die Variablen, es malt nichts. Der Container, der es erhält, muss `surface.default` als Hintergrund und `text.default` als Textfarbe verwenden, wie das `<body>` des Beispiels; ohne sie werden die Komponenten dunkel auf einer Seite, die weiß bleibt. Die zweite: Das helle Theme ist der Ausgangswert, und es hat keinen Block, der seine Werte zurücksetzt; `:root` deklariert nur `color-scheme: light`, wie später gezeigt. Innerhalb eines dunklen Containers kann man nicht zu Hell zurückkehren. Das ist kein Versehen. Eine helle Insel in einem dunklen Container würde den Block für die Kombination von Theme und Marke brechen, der später beschrieben wird, `[data-theme="dark"] [data-brand]`: Dieser Block gilt für jede Marke innerhalb des dunklen Containers, auch innerhalb der Insel, und dort würde er einen fast weißen Fokus auf einen weißen Hintergrund setzen. Wenn ein Produkt eine helle Insel verlangt, führt der Weg über einen expliziten hellen Block und eine Regel, nach der das Theme des nächstgelegenen Elements gewinnt, mit `@scope`: eine Änderung am Build, die vorzuschlagen ist.

Die dritte Grenze betrifft Inhalte, die über der Seite gezeigt werden. Ein React-Portal (`createPortal`) hängt den Inhalt ans Ende von `<body>`, außerhalb des Containers, der `data-theme` trägt: Ein Fenster, das aus einem dunklen Bereich geöffnet wird, erschiene hell. Deshalb setzt die Anwendung das Theme auf `<html>`, das alles enthält. Ein `<dialog>`, der mit `showModal()` geöffnet wird, oder ein Element mit dem Attribut `popover` wird über der Seite gezeigt, ohne sich im DOM zu bewegen: Der Browser zeichnet es im *Top Layer*, als wäre es ein Geschwister der Wurzel des Dokuments, aber das Element bleibt, wo es ist, und erbt weiterhin die Variablen des Themes von seinem Container (geprüft im Dezember 2026 an der Spezifikation CSS Positioned Layout 4 und an Chromium). Wenn ein Portal wirklich nötig ist, muss es innerhalb des Theme-Containers eingehängt werden, oder es muss dessen Attribute kopieren.

Der Build schreibt dieselben Blöcke auch in `tokens/theme.css`, mit den endgültigen Werten statt der Referenzen. Eine Seite, die nur das CSS von Tailwind lädt, ohne `tokens.css`, hat so das dunkle Theme für Utility-Klassen wie `bg-surface-default`.

Der Build prüft die Themes, wie er die Basis-Token prüft. `tokens/validate.mjs` stellt sicher, dass jede Ersetzung:

- eine Rolle betrifft, die in `semantic` existiert;
- denselben Typ hat wie die Rolle;
- auf einen vorhandenen primitiven Token zeigt und nicht auf einen festen Wert oder eine andere Rolle;
- wenn es ein Theme ist, deklariert, ob es hell oder dunkel ist (der Abschnitt über `color-scheme` erklärt, warum).

Ein Theme, das `#0f172a` statt `{color.neutral.900}` schreibt, besteht die Validierung nicht: Der feste Wert entginge der Regel der primitiven Token, und keine Kontrastprüfung würde ihn sehen.

Auch ein Theme, das auf eine andere Rolle zeigt, besteht nicht, zum Beispiel `surface.default` mit dem Wert `{semantic.color.text.default}`. Die Referenz existiert und hat den richtigen Typ, aber die Rolle, auf die sie zeigt, kann sich ihrerseits mit dem Theme oder der Marke ändern, und der endgültige Wert hinge von der Reihenfolge der Blöcke ab. Ein Theme wählt primitive Token, die sich nie ändern.

![Vier Schritte von links nach rechts: die primitiven Token mit den festen Werten, die semantischen Rollen, der Theme-Block, der nur die Rollen ersetzt, die sich ändern, und die Komponente, die die Rolle liest, ohne das aktive Theme zu kennen](images/14-04-cascade-primitives-roles-theme.svg)

*Abbildung 14.4: vom primitiven Token zur Komponente. Der Theme-Block ersetzt nur die Rollen, die sich ändern; die Komponente liest die Rolle und weiß nicht, welches Theme aktiv ist.*

## Themes im CSS

Ein Theme muss irgendwie gewählt werden. Es gibt drei Wege, und das Repository verwendet nur einen.

**`prefers-color-scheme`** folgt der Einstellung des Betriebssystems. Es ist der richtige Ausgangspunkt, lässt aber allein keine Wahl zu: Wer das System auf Hell eingestellt hat, die Anwendung aber dunkel möchte, hat keine Möglichkeit, das anzugeben.

**`light-dark()`** ist eine CSS-Funktion, die nach der Eigenschaft `color-scheme` des Elements zwischen zwei Werten wählt. Der Build könnte jede Rolle als `light-dark(light, dark)` schreiben, in einem einzigen Block. Das funktioniert für zwei Themes und nur für Farben: Ein drittes Theme, etwa hoher Kontrast, oder eine Marke passt nicht hinein.

**Das Attribut `data-theme`** ist der Weg des Repositorys. Das Theme ist ein Wert, den die Anwendung setzt, und das CSS liest ihn mit einem Selektor. Das erlaubt die Wahl des Benutzers und lässt die Storys jeweils ein Theme festlegen.

### `color-scheme` und native Bedienelemente

Die Eigenschaft `color-scheme: dark` im Theme-Block ändert die Farben des Designsystems nicht: Sie sagt dem Browser, dass native Bedienelemente, etwa Bildlaufleisten und die Felder, die das System nicht zeichnet, die dunkle Version verwenden müssen. Ohne diese Zeile erscheint eine weiße Bildlaufleiste auf einer schwarzen Seite.

Der Wert ist nicht der Name des Themes. `color-scheme` akzeptiert nur `light` und `dark`, und ein Theme kann `high-contrast` oder `night` heißen. Deshalb deklariert jedes Theme den Wert in der Token-Datei, mit der Eigenschaft `$extensions`, die der DTCG-Standard für die eigenen Daten eines Werkzeugs reserviert:

```json
"dark": {
  "$extensions": { "design-system-ai.color-scheme": "dark" },
  "semantic": { "...": "..." }
}
```

Der Build kopiert diesen Wert in den CSS-Block, und die Validierung lehnt ein Theme ab, das ihn nicht deklariert. Ohne diese Regel würde ein Theme `high-contrast` die Zeile `color-scheme: high-contrast` erzeugen, die der Browser stillschweigend ignoriert.

Auch das Ausgangstheme deklariert seinen Wert: Der Build schreibt `color-scheme: light` in `:root`, vor die Theme-Blöcke, die ihn ersetzen, weil sie später in der Datei kommen. Die Zeile zählt, wenn die Seite dem Browser sagt, dass sie zwei Themes unterstützt, wie im Skript des nächsten Abschnitts. Ohne sie hätte die Seite bei dunklem Betriebssystem und gespeicherter Wahl "hell" die hellen Farben des Designsystems und dunkle Bildlaufleisten und native Bedienelemente.

Der Name des Schlüssels folgt einer Empfehlung des DTCG-Standards: Die Schlüssel von `$extensions` sollten die umgekehrte Domain-Schreibweise verwenden, wie die Namen von Java-Paketen, damit sie nicht mit denen anderer Werkzeuge kollidieren. Das System eines Unternehmens würde seine eigene Domain verwenden, zum Beispiel `com.company.color-scheme`; dieses Projekt, das keine hat, verwendet seinen Namen als Präfix.

### Die Wahl des Benutzers

Das Designsystem speichert die Wahl nicht, und die Beispielanwendung hat keine Theme-Auswahl: Das Theme wird im Katalog ausprobiert. Eine echte Anwendung geht von der Systemeinstellung aus, speichert die Wahl des Benutzers, zum Beispiel in `localStorage`, und setzt sie beim Laden wieder als Attribut. Dafür braucht es JavaScript: CSS kann kein Attribut schreiben.

Das Risiko ist ein Aufblitzen: Die Seite erscheint für einen Sekundenbruchteil hell und wird dann dunkel. Du vermeidest es, indem du das Attribut setzt, bevor der Body der Seite gezeichnet wird, mit einem kleinen Skript im `<head>`:

```html
<meta name="color-scheme" content="light dark">
<script>
  (function () {
    var allowed = ['light', 'dark'];
    var theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      var saved = localStorage.getItem('theme');
      if (allowed.indexOf(saved) !== -1) theme = saved;
    } catch (e) {
      // Blocked storage (private mode, company policies): the system theme stays.
    }
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
```

Jede Zeile hat einen Grund. Das `meta` sagt dem Browser, noch vor dem CSS, dass die Seite zwei Themes hat: Der anfängliche Hintergrund folgt dem System, statt weiß zu bleiben. Sobald Attribut und CSS da sind, entscheidet die Zeile `color-scheme` des gewählten Themes, auch die des hellen Themes in `:root`: So folgen Bildlaufleisten und native Bedienelemente der Wahl des Benutzers, nicht der des Systems. Die Funktion, die sofort ausgeführt wird, hinterlässt keine globalen Namen. `localStorage` kann einen Fehler werfen, und ohne `try` würde das Skript anhalten und die Seite hell lassen. Die Liste der erlaubten Werte verwirft einen alten oder von Hand geschriebenen Wert. Und die Systemeinstellung ist der Rückfallwert, wenn es keine gespeicherte Wahl gibt. Die Anwendung aus Anhang C verwendet dieses Muster, mit dem Schlüssel und dem JSON ihrer Einstellungen (Schritt C12).

Drei Fälle bleiben außerhalb dieses Musters. Bei mehreren offenen Tabs erreicht eine Wahl, die in einem getroffen wird, die anderen erst, wenn sie neu geladen werden: Das Ereignis `storage` erreicht sie. Beim serverseitigen Rendern wird das Theme aus einem Cookie gelesen, und der Server schreibt das Attribut direkt ins HTML. Mit einer strengen Content Security Policy läuft ein Inline-Skript nicht ohne `nonce` oder seinen Hash in der Policy.

### Systemeinstellungen

Das dunkle Theme ist nicht die einzige Einstellung, die das Betriebssystem an die Seite weitergibt. Drei Media Queries zählen für ein Designsystem:

- **`forced-colors: active`**: Der hohe Kontrast von Windows ersetzt die Farben der Seite durch die des Benutzers. Es ist kein Theme, das man entwirft: Es ist eine Prüfung, die man besteht, mit Signalen aus Rändern und nicht aus Hintergründen (Kapitel 3, Kasten "Bekannte Grenzen").
- **`prefers-contrast: more`**: Der Benutzer verlangt mehr Kontrast. Es ist der natürliche Zugang zu einem Theme mit hohem Kontrast, das das System nicht hat (die häufigen Fragen besprechen es): Das Theme würde durch diese Einstellung aktiviert, wie das dunkle Theme durch `prefers-color-scheme`.
- **`prefers-reduced-motion: reduce`**: Der Benutzer verlangt weniger Bewegung. Heute ist keine Komponente animiert: Im CSS der Komponenten gibt es kein `transition`, kein `animation` und kein `@keyframes`. Deshalb hat `CLAUDE.md` eine Regel für die Zukunft: Eine neue Animation oder ein neuer Übergang respektiert `prefers-reduced-motion`.

### Tailwind und die Variante `dark:`

Wenn sich die Token von selbst ändern, braucht es dann noch `dark:`? Nein, und deshalb steht das Theme in den Token und nicht in den Klassen. Eine Utility-Klasse wie `bg-surface-default` liest `--color-surface-default` beim Zeichnen, also ändert sie sich mit dem Theme ohne zweite Klasse.

Die Variante `dark:` würde die Wahl des Themes in jede Seite zurückbringen, Klasse für Klasse: Jedes Element müsste zwei Werte wiederholen, und ein drittes Theme bräuchte eine dritte Variante. Es gibt auch ein technisches Risiko. Standardmäßig folgt `dark:` in Tailwind der Einstellung des Betriebssystems, nicht dem Attribut `data-theme`: Eine Seite könnte die Hälfte ihrer Farben vom Benutzer und die Hälfte vom System gewählt haben. Man kann `dark:` mit `@custom-variant` an das Attribut binden, aber das erste Problem bleibt. Die Prüfung `npm run lint:css` hat deshalb eine Regel mehr: Eine Klasse mit der Variante `dark:` ist ein Fehler, auch wenn die Utility-Klasse existiert.

## Mehr Marken

Eine Marke ist eine andere Identität für ein Produkt desselben Unternehmens oder für einen Kunden, der das Designsystem als White Label verwendet. Was sich zwischen zwei Marken ändert, hängt vom Vertrag ab, den das Unternehmen mit seinen Produkten hat. Meist ändern sich:

- die Markenfarben, insbesondere die primäre Aktion;
- die Schrift, wenn die Marke eine eigene Schriftart hat;
- die Radien, wenn die Marke weicher oder kantiger ist.

Was sich nicht ändert:

- die Abstände, die eine Frage der Lesbarkeit und der Touch-Ziele sind (Kapitel 5);
- das Verhalten der Komponenten: Tastatur, Fokus, Fehlermeldungen;
- die Kontrastprüfungen, die die des Themes bleiben.

Das Repository zeigt die einfachste Form: eine Marke, `brand-2`, die drei Rollen ersetzt, nämlich die primäre Aktion, ihren Zustand beim Überfahren mit der Maus und den Fokusrahmen. Die Markenfarben stehen in zwei neuen primitiven Token, `color.brand2.600` und `color.brand2.700`, und die Gruppe `brands` verbindet sie mit den Rollen. In einem echten Projekt trägt die Gruppe den Namen der Marke, keine Nummer.

```json
"brands": {
  "brand-2": {
    "semantic": {
      "color": {
        "action": {
          "primary": { "$type": "color", "$value": "{color.brand2.600}" },
          "primaryHover": { "$type": "color", "$value": "{color.brand2.700}" }
        },
        "focus": { "$type": "color", "$value": "{color.brand2.700}" }
      }
    }
  }
}
```

Der Build schreibt die Marke als Block `[data-brand="brand-2"]`. Der Selektor ist ein Attribut, wie beim Theme: Ein Container kann eine andere Marke haben als der Rest der Seite.

![Zwei Reihen von Buttons: In der Standardmarke ist der primäre Button petrolfarben, in Marke 2 violett; sekundärer und Danger-Button bleiben gleich. Rechts die drei Rollen, die die Marke ersetzt, und die Liste dessen, was sich nicht ändert](images/14-05-brand-two-action-and-focus.svg)

*Abbildung 14.5: Marke 2 ersetzt drei Rollen, primäre Aktion, ihren Zustand beim Überfahren mit der Maus und Fokus. Abstände, Schriften, Radien und die anderen Varianten bleiben die des Systems.*

Der Fokus gehört zur Marke, weil er im hellen Theme eine Markenfarbe ist: Ohne die Ersetzung hätte das violette Produkt den grünen Rahmen der ersten Marke.

Auch die Marke durchläuft die Kontrastprüfung. Weiß auf dem Violett `color.brand2.600` ergibt 7,4:1, also ändert sich `text.onAction` nicht. Das Violett `color.brand2.700` auf Weiß ergibt 9,6:1, mehr als die 3:1, die für den Fokus verlangt werden.

### Marke und Theme zusammen

Marke und Theme ersetzen beide `focus`. Auf demselben Element haben die beiden Selektoren dieselbe Spezifität, und der Block, der später in der Datei steht, gewinnt. Der Build schreibt zuerst die Marken und dann die Themes: Das Theme gewinnt. Im dunklen Theme bleibt der Fokus von Marke 2 deshalb fast weiß, weil dunkles Violett auf dem dunklen Hintergrund nicht sichtbar wäre. Die allgemeine Regel: Eine Marke schlägt vor, das Theme hat das letzte Wort bei den Rollen, deren Kontrast es geprüft hat.

Die Reihenfolge in der Datei genügt jedoch nicht. In einer Anwendung ist der häufigste Fall ein anderer: das Theme auf `<html>`, die Marke auf einem Bereich der Seite. Eine CSS-Variable gilt von der Stelle an, wo sie definiert ist, nach unten, und das nächstgelegene Element gewinnt: Innerhalb dieses Bereichs würde der Fokus wieder violett, mit 1,9:1 auf dem dunklen Hintergrund, also unsichtbar. Deshalb schreibt der Build einen dritten Block, nur mit den Rollen, die Theme und Marke beide ersetzen:

```css
[data-theme="dark"] [data-brand] {
  --color-focus: var(--color-neutral-50);
}
```

Der Selektor sagt "ein Element mit einer Marke, innerhalb eines dunklen Themes": Er definiert `focus` direkt auf dem Element der Marke neu, und er hat zwei Attribute gegen eines, also gewinnt er. So ist "das Theme gewinnt" in allen drei Fällen wahr: dasselbe Element, Marke innerhalb des Themes, Theme innerhalb der Marke. Der Block wird erzeugt: Wenn morgen eine Marke eine weitere Rolle ersetzt, die auch das Theme berührt, erscheint er von selbst.

Die Grenze des Mechanismus ist, dass eine Marke keine unterschiedlichen Werte pro Theme haben kann. Das Violett ist in Hell und Dunkel dasselbe, und auf dem dunklen Hintergrund ergibt die Form des Buttons 2,4:1, beim Überfahren mit der Maus 1,85:1: Er verlässt sich auf seinen Text, wie das Grün. Diese Paare unter der Schwelle werden nicht versteckt: Sie sind die Liste der bekannten Grenzen von `tokens/contrast.mjs` (Kapitel 17), jede mit ihrem Minimum, und eine dokumentierte Schuld des Systems (Kapitel 18). Eine Marke mit eigenen dunklen Farben braucht einen Eintrag für jedes Paar aus Marke und Theme. Bei vielen Marken ist das der Punkt, an dem sich der Resolver lohnt.

### Wenn eine Marke eine Ausnahme verlangt

Früher oder später verlangt eine Marke eine Komponente, die es im Designsystem nicht gibt, oder eine Farbe, die keine Rolle ist. Die Antwort ist nicht, eine Ausnahme für diese Marke hinzuzufügen. Es gibt drei Fragen zu stellen:

1. Gibt es den Bedarf auch für die anderen Marken? Wenn ja, ist es eine neue Rolle, und sie wird allen hinzugefügt.
2. Ändert der Bedarf das Verhalten oder nur das Aussehen? Wenn er das Verhalten ändert, ist es eine neue Komponente oder eine neue Variante, mit denen zu besprechen, die das Designsystem pflegen, keine Ausnahme.
3. Ist der Wert ein neuer primitiver Token? Dann wird er als Token vorgeschlagen, wie `CLAUDE.md` sagt, bevor er in die Datei kommt.

Ein begründetes Nein ist eine gültige Antwort. Ein Ja wird gegeben, wenn der Bedarf von derselben Art ist wie die anderen, und die Ausnahme wird zu einer Rolle.

> **Wenn eine dritte Ebene nötig ist.** Das System hat zwei Ebenen von Token, primitive und semantische (Kapitel 2). Viele große Systeme haben eine dritte, Komponenten-Token, etwa `button.primary.background`. Sie ist nötig, wenn diese Signale auftauchen:
>
> - eine Marke will eine Komponente ändern, ohne die gemeinsame Rolle zu ändern: der violette Button, aber die Links in der bisherigen Farbe;
> - zwei Teams überschreiben dieselbe Komponente auf unterschiedliche Weise;
> - eine Rolle wird nur von einer Komponente verwendet und ist damit schon ein Komponenten-Token unter anderem Namen.
>
> Die Entscheidung trifft, wem das System gehört, wie in Kapitel 18, nicht wer das Problem hat. Und die Regel ist dieselbe wie bei den Themes: Ein Komponenten-Token zeigt immer auf einen semantischen Token, nie auf einen primitiven oder einen festen Wert, damit Theme und Kontrast weiter funktionieren.

## Dichte

Die Dichte ist die dritte Achse, und in diesem Kapitel bleibt sie ein Vorschlag. Eine Unternehmensanwendung zeigt viele Daten, und eine komfortable Tabelle zeigt zu wenige Zeilen für jemanden, der Hunderte davon lesen muss. Eine kompakte Darstellung verringert die Abstände und mit ihnen die Höhe von Zeilen und Feldern.

Die Beschränkung ist die Mindesthöhe der Touch-Ziele, festgelegt in Kapitel 5. Der Token `target.min` (2,75 rem, also 44 px) wird in der kompakten Darstellung nicht verringert: Ein kleinerer Button ließe sich auf einem Touchscreen nicht mehr antippen. Die Dichte ändert also die Abstände, aber nicht die Mindesthöhe der Bedienelemente.

Um sie hinzuzufügen, bräuchte es denselben Mechanismus wie beim Theme, auf die Abstände angewendet: eine Gruppe `densities` in der Token-Datei und einen Block `[data-density="compact"]`, der den Variablen, die die Komponenten schon lesen, etwa `--space-md`, kleinere Werte zuweist. Die Komponente schreibt weiter `var(--space-md)` und weiß nicht, in welcher Dichte sie ist. Die kompakten Werte wären neue primitive Token, zum Beispiel `space.compact.sm` und `space.compact.md`, die nur der Dichte-Block verwendet, wie `color.brand2.600` nur von der Marke verwendet wird. Eine Komponente, die direkt `--space-compact-md` läse, müsste die Dichte kennen: Das ist der Fehler, den es zu vermeiden gilt.

Wir haben sie nicht hinzugefügt: Es sind neue Token, und `CLAUDE.md` verlangt, dass sie zuerst vorgeschlagen werden. Außerdem müsste die Validierung erweitert werden, da sie heute Ersetzungen nur innerhalb von `semantic` akzeptiert, während die Abstandswerte primitive Token sind. Der Vorschlag ist das Ergebnis dieses Abschnitts; die Übung verlangt, dass du ihn schreibst.

## Themes im Katalog

Das Theme wird auf zwei Ebenen geprüft: im Token-Build, der die Ersetzungen validiert, und im Storybook-Katalog, der sie zeigt.

Neben den Auswahlen Language, Format und Time zone aus den Kapiteln 10, 11 und 13 hat Storybook zwei neue Auswahlen in der Werkzeugleiste: **Theme** (Light oder Dark) und **Brand** (Default oder Brand 2). Es sind zwei `globalTypes` in `.storybook/preview.tsx`, und ein Decorator macht daraus Attribute auf dem Container jeder Story:

```tsx
const themeDecorator: Decorator = (Story, context) => {
  const theme = context.parameters.theme ?? context.globals.theme;
  const brand = context.parameters.brand ?? context.globals.brand;
  return (
    <div
      data-theme={theme === 'dark' ? 'dark' : undefined}
      data-brand={brand === 'brand-2' ? 'brand-2' : undefined}
      className="bg-surface-default text-text-default p-md"
    >
      <Story />
    </div>
  );
};
```

Der Container tut die zwei Dinge, die der Abschnitt "Von der Datei zur CSS-Variablen" verlangt: Er trägt die Attribute, und er malt den Hintergrund mit `surface.default`. Es gibt kein `if`, das eine Farbe wählt: Der Decorator schreibt ein Attribut, und das CSS erledigt den Rest.

Die Auswahl in der Werkzeugleiste gilt für alle Storys. Eine Story kann ihr eigenes Theme mit `parameters` festlegen, das Vorrang vor der Werkzeugleiste hat:

```tsx
export const DarkTheme: Story = { parameters: { theme: 'dark' } };
```

So bleibt eine dunkle Story dunkel, auch wenn die Werkzeugleiste auf Light steht, und die Prüfung der Barrierefreiheit prüft sie immer in ihrem eigenen Theme.

Der Theme-Decorator arbeitet mit dem Sprach-Decorator zusammen: Einer umschließt den anderen, und keiner weiß vom anderen. Die Theme-Storys von `Button` und `Input` nehmen ihre Texte aus den Schlüsseln, wie Regel 12 verlangt, sodass jedes Theme in jeder Sprache zu sehen ist. Die Storys von `Card`, `Grid`, `Table` und `ComboBox` haben ihre Texte noch auf Englisch im Code stehen, wie ihre Storys aus Kapitel 10: Sie bleiben auf Englisch, welche Sprache du auch wählst.

Jede Komponente hat mindestens eine Story im dunklen Theme:

- `Button/VariantsLightTheme` und `Button/VariantsDarkTheme`: die drei Varianten und der deaktivierte Zustand;
- `Button/PrimaryBrandTwo` und `Button/VariantsBrandTwoDarkTheme`: die zweite Marke, allein und zusammen mit dem dunklen Theme;
- `Input/StatesLightTheme` und `Input/StatesDarkTheme`: Standard, mit Hinweistext, mit Fehler, deaktiviert und schreibgeschützt;
- `Card/DarkTheme`, `Grid/DarkTheme` und `Table/DarkTheme`;
- `ComboBox/OpenListDarkTheme`, `ComboBox/SingleErrorDarkTheme` und `ComboBox/MultipleDarkTheme`: Die offene Liste ist der riskanteste Zustand, weil die Liste über dem Hintergrund liegt und eine aktive Option hat;
- `DateText/InstantDarkTheme`: `DateText` hat keine eigenen Farben und erbt die Textfarbe seines Containers. Die Story prüft genau das: Datum und Name der Zeitzone sind hell auf dem dunklen Hintergrund, ohne eine Zeile CSS.

Keine der sieben Komponenten wurde für diese Storys geändert. Alle Storys des Katalogs, alte und neue, bestehen die Prüfung der Barrierefreiheit ohne Verstöße.

Die automatische Prüfung hat Grenzen, und im dunklen Theme wiegen sie schwerer. Sie misst nicht den Kontrast von Zuständen, die die Story nicht zeigt, etwa beim Überfahren mit der Maus und im Fokus, und sie beurteilt nicht die Form eines Buttons gegen den Hintergrund. Die Zahlen dieses Kapitels für diese Fälle stammen aus einer getrennten Berechnung, nicht aus dem Panel.

### Wie viele Kombinationen

Zwei Themes, zwei Marken und zwei Dichten ergeben acht Kombinationen für jede Story. Mit den fünf Sprachen aus Kapitel 10 werden es vierzig, und mit den sechs Formatregionen aus Kapitel 11 zweihundertvierzig, ohne die Zeitzonen zu zählen. Der Katalog hat etwa fünfzig Storys: etwa zwölftausend Ansichten, und jede neue Achse vervielfacht die Zahl. Du musst nicht alle ausprobieren. Das Kriterium: Du prüfst eine Kombination, wenn sich eine Rolle ändert, die die Komponente verwendet.

- Das dunkle Theme ändert Flächen, Texte und Ränder, die alle Komponenten verwenden: eine dunkle Story pro Komponente, auf den riskantesten Zuständen.
- Marke 2 ändert `action.primary` und `focus`: Der primäre Button genügt, plus eine Story mit Marke und Theme zusammen, um zu prüfen, welche gewinnt.

Visuelle Tests, die das Aussehen über die Zeit vergleichen, bleiben Kapitel 17 überlassen.

## Regeln für die KI

`CLAUDE.md` hat drei neue Regeln:

- **Regel 13, Themes und Marken in den Komponenten.** In den Komponenten erscheint keine Farbe, die an ein Theme oder eine Marke gebunden ist, und im Code gibt es keine Bedingungen wie `if (theme === 'dark')`: Das Theme ist ein Attribut, das das CSS liest. Mit Tailwind wird die Variante `dark:` nicht verwendet.
- **Regel 14, Themes und Marken in den Token.** Ein Theme oder eine Marke ersetzt nur Rollen, die schon in `semantic` vorhanden sind, mit Referenzen auf primitive Token, und ein Theme deklariert, ob es hell oder dunkel ist. Eine neue Marke ist ein Eintrag in `brands`, keine Kopie der Komponenten. Wenn Theme und Marke dieselbe Rolle ersetzen, gewinnt das Theme, auch wenn sie auf verschiedenen Elementen stehen.
- **Regel 15, Kontrast pro Theme.** Eine im dunklen Theme geänderte Farbe wird auf dem dunklen Hintergrund geprüft: 4,5:1 für Text, 3:1 für Feldränder und Fokus. Eine Rolle, die nicht besteht, wird im Theme korrigiert. Die Regel verlangt außerdem, die Paare zu berechnen, die das Panel nicht sieht, etwa einen Rand auf `surface.subtle`.

Die ersten beiden haben eine automatische Prüfung: `lint:css` lehnt `dark:` ab, und `validate.mjs` lehnt ein Theme ab, das einen festen Wert, eine Referenz auf eine andere Rolle oder eine Rolle hat, die nicht existiert, oder das kein `color-scheme` deklariert. Die dritte hat in diesem Kapitel keine: Der Kontrast der Themes wird von Hand berechnet. Kapitel 17 automatisiert ihn mit `tokens/contrast.mjs`, und Regel 15 der `CLAUDE.md` am Ende des Buches nennt diese Prüfung.

Ein Beispiel-Prompt zum Hinzufügen einer Marke steht in `ai/example-prompts.md`. Er bittet den Assistenten, die primitiven Token und den Eintrag in `brands` hinzuzufügen und keine Komponente anzufassen. Er verlangt außerdem drei Kontraste: Weiß auf der Farbe des Buttons, den Fokus auf Weiß und die Farbe des Buttons auf dem dunklen Hintergrund, die für Marke 2 der Schwachpunkt ist. Die Regel, keine Token zu erfinden, bleibt dieselbe wie immer: Der Prompt verlangt, dass die primitiven Token vorgeschlagen werden, bevor sie geschrieben werden.

## Das Repository nach diesem Kapitel

Die aktive Version des Designsystems ist `design-system/chapter-14/`. Sie geht von der Version aus Kapitel 13 aus: Sie hat schon die Texte über Schlüssel aus Kapitel 10, die Benutzerformate aus Kapitel 11, die Datumsangaben aus Kapitel 12 und die Zeitzonen aus Kapitel 13, mit ihren Prüfungen.

Gegenüber Kapitel 13 ändert sich Folgendes:

- `tokens/tokens.json`: vier neue primitive Token (`color.danger.400`, `color.neutral.800`, `color.brand2.600` und `color.brand2.700`), die Gruppen `themes` und `brands`, die `$description`, die sie erklärt, und das vom Theme deklarierte `color-scheme`;
- `tokens/lib.mjs`, `tokens/build.mjs`, `tokens/validate.mjs`: Lesen, Erzeugen und Validieren von Themes und Marken;
- `tokens/tokens.css` und `tokens/theme.css`: `color-scheme: light` in `:root` für das Ausgangstheme, dann die Blöcke `[data-brand="brand-2"]`, `[data-theme="dark"]` und `[data-theme="dark"] [data-brand]`, in dieser Reihenfolge, erzeugt und nicht von Hand bearbeitet; auch `tokens/tokens.ts` wird neu erzeugt, mit den neuen primitiven Token;
- `.storybook/preview.tsx`: die Auswahlen Theme und Brand in der Werkzeugleiste, neben Language, Format und Time zone, und der Decorator, der die Attribute anwendet;
- `styles/app.css`: liest auch `.storybook/`, damit die Klassen des Containers erzeugt werden;
- `styles/lint.mjs`: die Regel, die die Variante `dark:` ablehnt;
- `src/ui/*.stories.tsx`: die Storys im dunklen Theme für alle sieben Komponenten, `DateText` eingeschlossen, und die Storys von Marke 2 für `Button`;
- `docs/usage-rules.md` und die `README.md`-Dateien von `button` und `input`: der Abschnitt über Themes und Marken;
- `package.json`: Name und Version des Kapitels.

Außerhalb des Ordners ändern sich: `CLAUDE.md` (aktive Version und Regeln 13, 14 und 15), `ai/example-prompts.md` (der Prompt für eine neue Marke und der Übersetzungs-Prompt, der jetzt auf das Glossar verweist) und die Verzeichnisse der beiden `README.md`-Dateien.

Das CSS in `components/` und die React-Komponenten in `src/ui/` ändern sich nicht. Das ist die wichtigste Prüfung des Kapitels: Wenn sich eine Komponente für das Theme ändern muss, liegt das Problem in der Komponente, nicht im Theme.

Der Ordner `design-system/chapter-13/` ändert sich nicht: Er bleibt die historische Version.

## Ausprobieren

1. Wechsle in den Ordner des Designsystems und installiere die Abhängigkeiten, falls du es noch nicht getan hast:

   ```bash
   cd design-system/chapter-14
   npm ci
   ```

2. Prüfe die Token und die erzeugten Dateien:

   ```bash
   npm run check:tokens
   ```

   Der Befehl muss sagen, dass die Token gültig und die erzeugten Dateien aktuell sind. Wenn du `tokens.json` bearbeitest, ohne neu zu erzeugen, meldet `check:tokens` es.

3. Starte den Katalog:

   ```bash
   npm run storybook
   ```

4. Öffne `Components/Input` und wähle die Story **States Dark Theme**. Das Feld mit Fehler zeigt die Meldung in hellem Rot. Im Panel Accessibility muss der Reiter Violations null Verstöße melden.

5. Wähle in der Werkzeugleiste **Theme: Dark** und öffne eine Story, die das Theme nicht festlegt, zum Beispiel `Components/Button` > **Primary**. Der Button bleibt petrolfarben, und der Hintergrund wird dunkel. Wähle dann **Brand: Brand 2**: Der Button wird violett.

6. Öffne `Components/ComboBox` > **Open List Dark Theme**: Die Liste öffnet sich von selbst, und die aktive Option hebt sich von den anderen ab.

7. Führe die vollständige Prüfung aus:

   ```bash
   npm run check
   ```

   Die Prüfung muss ohne Fehler enden, Storybook-Build eingeschlossen.

## Häufige Fragen

**Brauche ich für jede Marke ein dunkles Theme?**
Nein, solange die Marke in beiden Themes dieselben Farben akzeptiert: Marke 2 verwendet das dunkle Theme des Designsystems, wie es ist. Wenn eine Marke im dunklen Theme andere Farben verlangt, genügt der Mechanismus dieses Kapitels nicht, weil ein Eintrag von `brands` für alle Themes gilt. Du brauchst einen Eintrag für jedes Paar aus Marke und Theme, oder den Resolver.

**Wird das dunkle Theme von Hand geschrieben, oder erzeugt es das Designsystem?**
Es wird von Hand geschrieben: Ein Theme entscheidet, welche Rollen sich ändern und mit welchen primitiven Token, und die Wahl gehört dem, der entwirft. Der Build erzeugt aus dieser Wahl das CSS, und die Kontrastprüfung sagt, ob sie gut ist.

**Warum ist das Theme ein Attribut und keine Klasse `.dark-theme`?**
Aus demselben Grund, aus dem die Komponente das Theme nicht kennt: Ein Attribut auf einem Container gilt für alles darin, und derselbe Selektor funktioniert für die ganze Seite und für eine Story.

**Kann ich `prefers-color-scheme` zusammen mit den Themes verwenden?**
Ja, und es ist das empfohlene Verhalten: Die Systemeinstellung ist der Ausgangswert, und die Wahl des Benutzers überschreibt sie. Du brauchst ein Skript, das beides liest und `data-theme` schreibt, wie das im Abschnitt "Die Wahl des Benutzers". Das Designsystem enthält es nicht; die Anwendung aus Anhang C schon.

**Brauche ich ein Theme mit hohem Kontrast?**
Es ist ein Theme wie die anderen: eine Menge von Ersetzungen der Rollen. Es deklariert in `$extensions`, ob es von Hell oder Dunkel ausgeht, und muss wie das dunkle Theme geprüft werden, mit dem höheren Kontrast, den der Anwendungsfall verlangt. Es ist in diesem Kapitel nicht enthalten.

## Zusammenfassung

Ein Theme ist eine Menge von Werten für dieselben semantischen Rollen. Das dunkle Theme ändert acht Rollen, und jede wird für einen Zweck gewählt, nicht durch Umkehrung. Der Kontrast wird pro Theme und pro Paar geprüft, und eine Rolle, die nicht besteht, wird im Theme korrigiert. Themes und Marken sind Ersetzungen der Rollen, geschrieben in der Token-Datei, mit Referenzen auf primitive Token, und der Build macht daraus CSS-Blöcke mit einem Attributselektor. Es ist eine Konvention des Projekts, nicht des Standards. Wenn Theme und Marke dieselbe Rolle berühren, gewinnt das Theme, auf demselben Element oder verschachtelt. Die Komponente weiß nicht, welches Theme oder welche Marke aktiv ist: Sie liest eine Rolle, wie in den vorigen Kapiteln, und keine der sieben Komponenten wurde geändert. Die dunklen Storys und die Auswahlen in der Werkzeugleiste von Storybook machen das Ergebnis sichtbar, und die Prüfung der Barrierefreiheit prüft es, innerhalb ihrer Grenzen. Die Dichte bleibt ein Vorschlag, weil sie neue Token einführt, und deshalb wird sie zuerst vorgeschlagen.

## Häufige Fehler

- **Im dunklen Theme bleibt ein Teil einer Komponente hell, oder er verschwindet.** Dieser Teil hat eine feste Farbe, etwa `#0f172a`, oder verwendet einen primitiven Token wie `--color-neutral-900`: Er geht nicht über eine Rolle, also erreicht ihn das Theme nicht. Suche im CSS der Komponente nach Werten, die mit `#` beginnen, und nach Variablen, die keine Rollen sind, und ersetze sie durch die semantische Rolle.
- **Die Komponenten werden dunkel, aber die Seite bleibt weiß.** Das Attribut ändert die Variablen, es malt den Hintergrund nicht. Der Container mit `data-theme` muss `surface.default` als Hintergrund und `text.default` als Textfarbe haben.
- **Ein Fenster oder ein Menü erscheint hell auf einer dunklen Seite.** Der Inhalt wird mit einem Portal ans Ende von `<body>` gehängt, außerhalb des Containers mit `data-theme`. Verwende `<dialog>` oder `popover`, die an ihrem Platz im DOM bleiben, oder setze das Theme auf `<html>`.
- **Das dunkle Theme gilt nicht für einen Container.** Der Selektor ist `[data-theme="dark"]`, nicht `:root`: Das Attribut gehört auf den Container oder einen seiner Vorfahren, und es gilt für alles darin.
- **Im dunklen Theme ist der Fokus von Marke 2 nicht violett.** Das ist beabsichtigt: Theme und Marke ersetzen beide `focus`, und das Theme gewinnt, auch wenn die Marke auf einem Element innerhalb des Theme-Elements steht.
- **`lint:css` lehnt eine Klasse ab, die mit `dark:` beginnt.** Die Variante wird nicht verwendet: Schreibe die Utility-Klasse der Rolle, etwa `bg-surface-subtle`, die sich schon mit dem Theme ändert.
- **Der Fehlertext ist im dunklen Theme unlesbar.** Die Rolle `text.danger` verwendet ein zu dunkles Rot. Der richtige Wert ist `danger.400`; die Kontrastprüfung in der Tabelle erklärt, warum.
- **`check:tokens` meldet eine Rolle, die nicht existiert.** Ein Eintrag von `themes` oder `brands` ersetzt eine Rolle, die nicht in `semantic` steht, zum Beispiel `surface.defualt`. Die Meldung nennt den genauen Pfad.
- **Die Werkzeugleiste zeigt Dark, aber die Story bleibt hell.** Die Story legt das Theme mit `parameters.theme` fest, und der Parameter hat Vorrang vor der Werkzeugleiste. Das ist beabsichtigt: Diese Story dokumentiert ein bestimmtes Theme. Um die Auswahl auszuprobieren, öffne eine Story ohne den Parameter.
- **Der Build sagt "the value must be a reference to a primitive".** Ein Theme hat eine feste Farbe statt eines primitiven Tokens geschrieben. Schreibe `{color.neutral.900}`, nicht `#0f172a`.
- **Die Validierung sagt "reference to another role".** Ein Theme hat auf eine Rolle von `semantic` gezeigt statt auf einen primitiven Token. Wähle den primitiven Token, den diese Rolle in dem Theme verwendet, das du schreibst.
- **Die Validierung sagt, dass `$extensions` fehlt.** Ein neues Theme hat nicht deklariert, ob es hell oder dunkel ist. Füge `"$extensions": { "design-system-ai.color-scheme": "dark" }` hinzu, oder `"light"`.
- **Im dunklen Theme verschwindet ein Rand auf einer dezenten Fläche.** Zwei Rollen haben denselben primitiven Token bekommen, wie es `border.default` und `surface.subtle` passieren würde, wenn beide `neutral.700` verwendeten. Korrigiere es nicht in der Komponente: Ändere den Wert einer der beiden Rollen im Theme, und wenn kein primitiver Token passt, schlage einen neuen vor.

## Kontrollfragen

Das Kapitel ist abgeschlossen, wenn:

- `npm run check:tokens` ohne Fehler endet, mit aktuellen erzeugten Dateien;
- `tokens/tokens.json` `themes.dark` und `brands.brand-2` enthält und jede Ersetzung auf einen primitiven Token zeigt;
- `tokens/tokens.css` `color-scheme: light` in `:root` deklariert und den Block `[data-brand="brand-2"]` enthält und danach die Blöcke `[data-theme="dark"]` und `[data-theme="dark"] [data-brand]`;
- die Auswahl Theme und die Auswahl Brand in der Werkzeugleiste von Storybook erscheinen;
- jede der sieben Komponenten mindestens eine Story im dunklen Theme hat und sich keine CSS-Datei in `components/` und keine Komponente in `src/ui/*.tsx` (Storys ausgenommen) gegenüber Kapitel 13 geändert hat;
- alle Storys im Panel Accessibility null Verstöße zeigen;
- eine Klasse mit `dark:` `npm run lint:css` scheitern lässt;
- `npm run check` ohne Fehler endet, Storybook-Build eingeschlossen.

## Übung

Schreibe den Vorschlag für die kompakte Dichte, als würdest du ihn denen vorlegen, die das Designsystem pflegen, ohne Token hinzuzufügen. Liste die neuen primitiven Token auf, die nötig wären (zum Beispiel `space.compact.sm` und `space.compact.md`), welche Variablen sie im Block `[data-density="compact"]` ersetzen würden und warum sich `target.min` nicht ändert. Erkläre auch, warum keine Komponente diese primitiven Token direkt lesen sollte. Bitte dann um Genehmigung, wie die Token-Regel von `CLAUDE.md` sagt.

Als Code-Übung füge die Story `Table/ManyRowsDarkTheme` nach dem Vorbild von `Table/DarkTheme` hinzu: Lege das Theme mit `parameters.theme` fest, verwende die vierzig Zeilen von `ManyRows` und prüfe, dass das Panel Accessibility keine Verstöße meldet. Versuche dann, das Theme kaputtzumachen: Ersetze in `components/table/table.css` eine Rolle durch eine feste Farbe, sieh dir die dunkle Story an und setze die Rolle wieder ein. Schreibe schließlich einen zweiten Vorschlag nach dem Vorbild von neutral 800: ein helleres Grün für `action.primary` im dunklen Theme, mit den Kontrasten, die sich für die Form des Buttons und für den weißen Text ändern würden.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
