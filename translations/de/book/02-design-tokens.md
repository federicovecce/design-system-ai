<!--
Niveau: Einstieg
Abhängigkeiten: Kapitel 1
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 2: Design-Token

**Niveau: Einstieg.** Am Ende dieses Kapitels weißt du, wie du Token im DTCG-Format festlegst, primitive von semantischen Token unterscheidest, ihnen einen Namen gibst und den Kontrast von Farbpaaren prüfst.

Kapitel 1 hat gesagt, dass Farben, Abstände und Schriften Daten sein müssen, keine im Code verstreuten Werte. Dieses Kapitel legt sie fest: wie man sie schreibt, wie man sie benennt und wie man sie organisiert, damit ein Markenwechsel an nur einer Stelle passiert.

## Was ein Token ist

Ein Token ist ein Designwert mit einem Namen. Den Namen lesen Menschen, Komponenten und die KI; der Wert ist das, was sich ändert, wenn sich die Marke ändert.

In der Datei `design-system/chapter-02/tokens/tokens.json` hat jeder Token einen Wert und einen Typ, geschrieben nach einem Standard: dem Format der Design Tokens Community Group, das der nächste Abschnitt beschreibt. Hier eine Farbe:

```json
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
```

Im CSS ist derselbe Token eine Variable:

```css
--color-brand-600: #1f6f78;
```

## Der Standard: das DTCG-Format

### Was es ist

Die Design Tokens Community Group (DTCG) ist eine offene Arbeitsgruppe beim W3C, in der Leute zusammenkommen, die an den wichtigsten Design- und Entwicklungswerkzeugen arbeiten. Ihre Aufgabe ist es, ein gemeinsames Format festzulegen, um Token in eine JSON-Datei zu schreiben. Die erste stabile Version der Spezifikation ist 2025.10, und diese verwendet das Buch.

Eine Klarstellung: Eine Community Group des W3C erstellt keine offiziellen W3C-Standards, wie es HTML und CSS sind. Die DTCG-Spezifikation ist eine Vereinbarung zwischen denen, die die Werkzeuge bauen. Sie ist aber das einzige gemeinsame Format für Token, und auf dieses Format laufen die Werkzeuge zu.

### Was es festlegt

Die Spezifikation legt wenige Regeln fest, alle sichtbar in der `tokens.json` des Repositorys:

- **Token und Gruppen.** Ein Token ist ein Objekt mit `$value`. Ein Objekt ohne `$value` ist eine Gruppe, die die Namen ordnet: `color` → `brand` → `600`.
- **Das Zeichen `$`.** Die Eigenschaften der Spezifikation beginnen mit `$` (`$value`, `$type`, `$description`), damit sie nicht mit Token-Namen verwechselt werden.
- **Explizite Typen.** `$type` sagt, was der Wert ist: `color`, `dimension`, `fontFamily`, `fontWeight`, `number` und weitere, etwa `duration` oder `shadow`.
- **Strukturierte Werte.** Eine Farbe ist ein Objekt mit dem Farbraum (`colorSpace`), den numerischen Komponenten und optional dem `hex`. Eine Abmessung hat eine Zahl und eine Einheit: `{ "value": 16, "unit": "px" }`. Eine Schriftfamilie ist eine Liste von Namen; ein Schriftgewicht ist eine Zahl, etwa `500`.
- **Referenzen.** Ein Token kann mit seinem Pfad in geschweiften Klammern auf einen anderen verweisen: `"{color.brand.600}"`. So schreibt man semantische Token.
- **Beschreibungen.** `$description` erklärt, wofür ein Token da ist. Für die KI ist das, wie der Rest des Kapitels zeigt, der nützlichste Teil.

Der Standard hat viele Typen und Regeln, die dieses Kapitel nur zum Teil verwendet. Zu jedem davon, mit Beispielen und den häufigsten Fehlern, siehe [Anhang A: der DTCG-Standard](appendix-a-dtcg.md).

### Warum man es verwendet

Du könntest ein eigenes, kürzeres Format erfinden. Es gibt vier gute Gründe, das nicht zu tun.

1. **Du musst das Format niemandem erklären.** Ein Werkzeug oder ein Kollege, der die Spezifikation kennt, liest die Datei ohne Anleitung. Dasselbe gilt für die KI: Die Spezifikation ist öffentlich und dokumentiert, also kennt das Modell ihre Struktur und hält sie ein, wenn es einen Token hinzufügt.
2. **Typen machen Prüfungen möglich.** Wenn ein Token `"$type": "color"` angibt, kann ein Skript prüfen, ob der Wert wirklich eine Farbe ist und ob jede Referenz auf einen existierenden Token zeigt. Bei einem freien Format muss jede Prüfung von Grund auf geschrieben werden. Kapitel 6 verwendet genau diese Typen.
3. **Eine Datei, mehrere Ziele.** Transformationswerkzeuge wie Style Dictionary oder Terrazzo lesen das DTCG-Format und erzeugen CSS, Code für iOS- und Android-Apps oder Variablen für Designwerkzeuge. Die Token-Datei bleibt die maßgebliche Quelle, und die Kopien werden erzeugt, statt von Hand geschrieben.
4. **Das Format veraltet nicht.** Wenn du das Werkzeug wechselst, bleiben die Token gültig. Ein für ein Projekt erfundenes Format muss jedes Mal migriert werden.

### Was es kostet

Der Standard hat auch einen Preis, und es ist fair, ihn anzusehen.

- **Er ist lang.** Eine Farbe braucht etwa zehn Zeilen statt einer. Auf einen Blick ist die Datei weniger bequem zu lesen als eine Liste von CSS-Variablen.
- **Man schreibt ihn nicht aus dem Kopf.** Die `components` einer Farbe sind die Rot-, Grün- und Blauwerte geteilt durch 255. Niemand rechnet sie im Kopf aus: Der nächste Abschnitt, "Wie man eine Farbe schreibt", zeigt, wie du sie ermittelst.
- **Das `hex` ist eine zweite Kopie.** Es bleibt, weil es lesbar ist und fast jedes Werkzeug es versteht, aber es muss zu den `components` passen. Die Prüfung in Kapitel 6 wird auch das kontrollieren.
- **Die Unterstützung ist noch im Aufbau.** Die Werkzeuge übernehmen die Neuerungen der Version 2025.10, etwa Farben als Objekte, ein Release nach dem anderen. Bevor du ein Transformationswerkzeug wählst, prüfe, welche Version der Spezifikation es liest.

Warum es dann akzeptieren, in einem Buch, das in Kapitel 1 einfache Dateien verlangt hat? Weil "einfach" nicht "kurz" bedeutet. Ein bekanntes Format mit expliziten Typen und Beschreibungen ist für jemanden, der neu dazukommt, und für die KI leichter zu verstehen als ein kurzes Format, das nur du kennst. Die Länge ist ein Kostenfaktor beim Schreiben; ein erfundenes Format ist ein Kostenfaktor beim Verstehen, der jedes Mal anfällt, wenn jemand die Datei liest.

### Wie man eine Farbe schreibt

Um eine Farbe hinzuzufügen, gehst du am besten vom Hex-Wert aus und leitest die `components` ab. Öffne die Konsole des Browsers (F12, Reiter Console) und füge diese Zeile ein, mit deiner Farbe anstelle von `16a34a`:

```js
"16a34a".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
```

Das Ergebnis, `[0.086275, 0.639216, 0.290196]`, kommt in das Feld `components`, der Hex-Wert in das Feld `hex`. Wenn du mit einem KI-Assistenten arbeitest, kannst du ihn auch bitten, den Token hinzuzufügen: Er kennt die Spezifikation und rechnet selbst. Prüfe aber, ob der Hex-Wert der ist, den du verlangt hast.

## Zwei Token-Ebenen: primitiv und semantisch

Für Farben hat das System zwei Token-Ebenen.

| Ebene | Beispiel | Frage, die sie beantwortet | Wer sie verwendet |
|---|---|---|---|
| **Primitiv** | `color.brand.600` = `#1f6f78` | Welche Farbe ist es? | Nur semantische Token |
| **Semantisch** | `semantic.color.action.primary` → `color.brand.600` | Wofür ist sie da? | Komponenten und Seiten |

*Tabelle 2.1: die zwei Ebenen der Farb-Token.*

Der semantische Token verweist auf einen primitiven Token. Die Komponente `button` weiß nicht, dass `action.primary` petrolfarben ist: Sie weiß nur, dass es die Farbe der primären Aktion ist.

Das trennt zwei Dinge, die sich aus verschiedenen Gründen ändern:

- Wenn die Marke ihre Farbe ändert, änderst du den primitiven Token. Alle Rollen, die auf diesen Wert verweisen, ändern sich gemeinsam, und die Komponenten werden nicht angefasst.
- Wenn sich die Rolle einer Farbe ändert (zum Beispiel wechselt die primäre Aktion von der Markenfarbe zu einer dunkleren Farbe), änderst du den semantischen Token. Der primitive Token bleibt, wie er ist.

Derselbe Mechanismus macht ein dunkles Theme möglich: Die häufigen Fragen gehen darauf ein.

### Und Abstände, Radien und Schriften?

Abstände, Radien und Typografie haben nur eine Ebene: Die Komponente verwendet `--space-md`, `--radius-md` oder `--font-size-md` direkt. Das ist eine bewusste Entscheidung. Bei einer Farbe hat die Frage "wofür ist sie da?" sehr unterschiedliche Antworten (Aktion, Text, Rahmen, Fehler), und der Wert ändert sich oft mit der Marke. Ein Abstand `md` dagegen bedeutet schon "der mittlere Abstand", und ein Markenwechsel berührt ihn selten.

Eine semantische Ebene auch für Abstände (zum Beispiel `space.inset.button`) wird nützlich, wenn das System wächst und mehrere Komponenten sich gemeinsam ändern müssen. Vorerst würde sie Namen hinzufügen, ohne Bedeutung hinzuzufügen. Die Regel des Systems lautet daher: **Für Farben verwenden Komponenten nur semantische Token; für alles andere verwenden sie die Skalen-Token.**

Im Repository hat `tokens.json` zwei Teile: die primitiven Token, in `color`, `space`, `radius` und `typography`, und die semantischen Farb-Token, in `semantic.color`. Die semantischen Token sind alle Referenzen, zum Beispiel `"{color.brand.600}"`, und jeder hat eine `$description`, die sagt, wo er verwendet wird.

![Drei mit Pfeilen verbundene Blöcke: primitive Token, semantische Token und Komponenten. Primitive Token sagen, welche Farbe es ist, semantische Token, wofür sie da ist, und Komponenten verwenden für Farben semantische Token](images/02-01-two-token-levels.svg)

*Abbildung 2.1: die zwei Token-Ebenen und wer sie verwendet. Die Pfeile folgen dem Weg des Werts: vom primitiven zum semantischen Token, vom semantischen Token zur Komponente.*

### Von der Datei zum Button: der Weg einer Farbe

Eine Farbe durchläuft vier Schritte, bevor sie auf einer Seite erscheint. Verfolge sie für die primäre Aktion des Buttons.

1. **`tokens.json`**: `color.brand.600` enthält die Farbe `#1f6f78`, als Objekt nach der Spezifikation geschrieben. `semantic.color.action.primary` enthält die Referenz `{color.brand.600}`.
2. **`tokens.css`**: `--color-brand-600: #1f6f78;` und `--color-action-primary: var(--color-brand-600);`.
3. **`button.css`**: `.button--primary { background-color: var(--color-action-primary); }`.
4. **Der Browser** wendet die Farbe auf das Element `<button class="button button--primary">` an.

Wenn sich die Marke eines Tages ändert, bleibt der Weg derselbe. Du änderst Schritt 1, der Wert ändert sich am Ende der Kette, und der Button wird nicht angefasst.

Der Name ändert sich leicht vom JSON zum CSS. Diese Tabelle zeigt die Zuordnungen im System:

| Im JSON | Im CSS |
|---|---|
| `color.brand.600` | `--color-brand-600` |
| `semantic.color.action.primary` | `--color-action-primary` |
| `semantic.color.action.primaryHover` | `--color-action-primary-hover` |
| `space.md` | `--space-md` |
| `radius.md` | `--radius-md` |
| `typography.fontSize.md` | `--font-size-md` |
| `typography.fontWeight.medium` | `--font-weight-medium` |
| `typography.lineHeight.body` | `--line-height-body` |

*Tabelle 2.2: wie Token-Namen vom JSON ins CSS gelangen.*

Es gibt drei Regeln: Die Gruppen `semantic` und `typography` verschwinden, Punkte werden zu Bindestrichen, und Namen in *Camel Case* (`primaryHover`, `fontSize`) werden zu *Kebab Case* (`primary-hover`, `font-size`). In dieser Version wird die Zuordnung von Hand angewendet: Ab Kapitel 6 übernimmt das ein Skript.

## Wie man einen Token benennt

Der Name ist der wichtigste Teil und der am meisten unterschätzte. Vier Regeln:

1. **Benenne nach Rolle oder nach Skala, nie nach Aussehen.** `action.primary` (Rolle) und `brand.600` (Skala) sind in Ordnung. `dark-blue` nicht: Das Blau kann grün werden, und der Name bliebe falsch.
2. **Verwende eine regelmäßige Struktur:** Kategorie, Rolle und gegebenenfalls Zustand. Zum Beispiel ergeben die Kategorie `color`, die Rolle `action.primary` und der Zustand beim Überfahren mit der Maus (daher *Hover* im Namen) den Namen `semantic.color.action.primaryHover`. Der Zustand (Überfahren mit der Maus, *Fokus*, *deaktiviert*) ist keine Variante: Die Variante ist eine Version der Komponente, etwa `primary` oder `danger`.
3. **Verwende eine regelmäßige Nummerierung.** Die Zahlen 50, 100, 300, 500, 700, 900 geben die Helligkeit an: Je höher die Zahl, desto dunkler die Farbe. Nicht jede Stufe muss existieren: Die Nummerierung lässt Platz, um bei Bedarf eine Stufe dazwischen einzufügen, ohne die anderen umzubenennen.
4. **Halte die Zahl der Token klein.** Wenn zwei Token dieselbe Rolle und denselben Wert haben, behalte einen. Hunderte Token, die niemand verwendet, sind schlechter als zwanzig, die alle verwenden.

| Vermeiden | Besser | Warum |
|---|---|---|
| `dark-blue` | `action.primaryHover` | Der Name sagt, wofür er da ist, nicht wie er aussieht |
| `gray2` | `text.muted` | Der Name sagt, wann man ihn verwendet |
| `color1` | `brand.600` | Eine Skala hat eine Bedeutung in ihrer Reihenfolge |
| `button-bg` | `action.primary` | In einem kleinen System gilt eine gemeinsame Rolle für alle Komponenten und nicht nur für den Button. Wenn eine dritte Ebene nötig wird, die der Komponenten-Token, behandelt sie Kapitel 14 |

*Tabelle 2.3: zu vermeidende Token-Namen und bessere Alternativen.*

## Die Skalen des Systems

Jede Token-Familie hat eine kleine, klare Skala.

- **Neutrale Farben**: 50, 100, 300, 500, 700, 900. Sie dienen für Text, Rahmen und Flächen. Die Stufen 200, 400, 600 und 800 fehlen, weil vorerst keine Rolle sie verwendet: Eine Stufe wird hinzugefügt, wenn sie gebraucht wird, nicht um die Reihe zu vervollständigen.
- **Markenfarben**: 600 und 700. Die Stufe 600 ist die Grundfarbe. Die Stufe 700, dunkler, dient dem Zustand beim Überfahren mit der Maus und dem Fokusrahmen.
- **Statusfarben**: `danger` mit 600 und 700, für destruktive Aktionen. Für Erfolgs- oder Warnmeldungen kommt eine ähnliche Skala hinzu: Das ist die Übung dieses Kapitels.
- **Abstände**: xs 4px, sm 8px, md 16px, lg 24px, xl 32px. Die Grundstufe ist 4 px: Alle Werte sind Vielfache davon und leicht zu merken.
- **Radien**: sm 4px und md 8px. Zwei Werte genügen für ein einheitliches System.
- **Typografie**: Systemschrift, vier Größen (von 14 bis 24 px), drei Schriftgewichte und eine Zeilenhöhe von 1,5. Die Systemschrift vermeidet Downloads und externe Abhängigkeiten.

Die Zahl der Werte ist bewusst niedrig. Jeder zusätzliche Wert ist eine Wahl mehr, die die KI zufällig treffen kann.

## Der fehlende Token

Manchmal braucht eine Ansicht eine Farbe, die das System nicht hat. Die Versuchung ist, sie direkt in die Komponente zu schreiben. Das richtige Vorgehen ist ein anderes:

1. Frag dich, ob es schon eine passende Rolle gibt. Fast immer gibt es sie. Wenn der Fall nur eine Ansicht betrifft, frag dich auch, ob diese Ansicht wirklich anders sein muss als die anderen.
2. Wenn du wirklich eine neue Rolle brauchst, füge zuerst den primitiven Token hinzu, falls ein neuer Wert nötig ist.
3. Füge dann den semantischen Token hinzu, der ihn verwendet, mit seiner `$description`, und übertrage beide in `tokens.css`.
4. Erst dann verwende ihn in der Komponente.

So bleibt die neue Farbe im System, und die nächste Ansicht findet sie.

Wenn du mit einem KI-Assistenten arbeitest, ändert sich das Vorgehen in einem Punkt: Der Assistent fügt nicht selbst Token hinzu. `CLAUDE.md` verlangt von ihm, den Fall zu melden und die Ergänzung vorzuschlagen, und du entscheidest. So verhinderst du, dass jede Anfrage einen neuen Token im System hinterlässt.

## Kontrast ist eine Eigenschaft der Token

Eine Farbe wird nicht für sich bewertet: Sie wird neben der Farbe bewertet, auf der sie steht. Das am weitesten verbreitete Kriterium ist die Stufe AA der WCAG, der internationalen Richtlinien für die Barrierefreiheit von Webinhalten. Sie verlangt mindestens:

- **4,5:1** für normalen Text;
- **3:1** für großen Text (ab 24 px oder ab 18,7 px fett);
- **3:1** für die Nicht-Text-Elemente, die man zum Verständnis der Oberfläche braucht, etwa den Fokusrahmen oder den Rahmen eines Felds.

Für die Farben des Systems:

| Paar | Verhältnis | Schwelle | Ergebnis |
|---|---|---|---|
| Weißer Text auf `action.primary` | 5,83:1 | 4,5:1 | Besteht |
| Weißer Text auf `action.danger` | 4,83:1 | 4,5:1 | Besteht |
| Text `text.secondary` auf Weiß | 10,35:1 | 4,5:1 | Besteht |
| Text `text.muted` auf Weiß | 4,76:1 | 4,5:1 | Besteht |
| Text `text.muted` auf `surface.subtle` | 4,34:1 | 4,5:1 | Besteht nicht |
| Rahmen `focus` auf Weiß | 7,84:1 | 3:1 | Besteht |
| Rahmen `border.default` auf Weiß | 1,48:1 | 3:1 | Hängt von der Verwendung ab |

*Tabelle 2.4: Kontrastverhältnisse der Farbpaare des Systems.*

Das fünfte Paar ist ein lehrreicher Fall. Die Farbe `text.muted` auf `surface.subtle` wird in der Komponente nur für den deaktivierten Zustand verwendet, den die WCAG von der Anforderung ausnehmen. Würde dieselbe Kombination aber in normalem Text vorkommen, wäre die Seite nicht barrierefrei. Deshalb sagt die `$description` von `text.muted` das ausdrücklich.

Das letzte Paar zeigt eine weitere Feinheit. Der Rahmen des sekundären Buttons erreicht 3:1 nicht, aber er ist nicht das, woran man den Button erkennt: Das leistet schon der Text, und der hat einen hohen Kontrast. Die Anforderung gilt für die Elemente, die man zum Verständnis der Oberfläche *braucht*. Wäre derselbe Rahmen das einzige Zeichen für ein Textfeld, würde er nicht genügen.

Die Lehre: Wähle die Rollen mit Blick darauf, wo sie zusammen verwendet werden, und schreib die zu vermeidenden Kombinationen in die Beschreibung. Kapitel 17 zeigt, wie man diese Verhältnisse automatisch prüft. Die Prüfung geht von einer Liste von Paaren aus: Wer eine Rolle hinzufügt, fügt auch die Paare hinzu, in denen sie vorkommt, denn eine Rolle ohne Paare wird nicht geprüft.

## Das Repository nach diesem Kapitel

Dieses Kapitel hat seine eigene Version des Designsystems, in `design-system/chapter-02/`. Sie ist eine vollständige Kopie der Version aus Kapitel 1, mit einigen Änderungen. Der Ordner `chapter-01/` bleibt, wie er war, sodass du die beiden Versionen vergleichen kannst.

Das sind die Änderungen:

- `tokens/tokens.json`: Die primitiven Token sind die aus Kapitel 1, schon nach der DTCG-Spezifikation geschrieben (Farben als Objekte `colorSpace`/`components`, Abmessungen als `value`/`unit`). Neu ist der Abschnitt `semantic`, mit einer `$description` für jede Rolle. Die Fokusfarbe, die in Kapitel 1 ein eigener Wert war, ist jetzt der semantische Token `focus` und verweist auf `brand.700`.
- `tokens/tokens.css`: enthält dieselben Variablen, mit den semantischen Token als Referenzen auf die primitiven Token.
- `components/button/button.css`: verwendet für Farben jetzt nur semantische Token, zum Beispiel `var(--color-action-primary)`.
- `docs/usage-rules.md`: Die Tabelle der zu vermeidenden Fälle hat eine Zeile, die primitive Farb-Token in Komponenten verbietet.
- `CLAUDE.md`, im Wurzelverzeichnis der Codebasis: nennt jetzt `chapter-02/` als aktive Version und erklärt dem Assistenten den Unterschied zwischen primitiven und semantischen Token.

Die Komponente `button` hat ihr Aussehen nicht geändert. Nur die Art, wie sie nach Farben fragt, ändert sich: Vorher sagte sie "verwende brand 600", jetzt sagt sie "verwende die Farbe der primären Aktion".

Das erklärt auch den Test aus Kapitel 1. Eine Markenfarbe besteht aus mehreren primitiven Token: `brand.600` für die Grundfarbe und `brand.700` für den Zustand beim Überfahren mit der Maus und den Fokus. Um die Marke wirklich zu ändern, musst du beide primitiven Token ändern, gemeinsam. Die semantischen Token werden nicht angefasst.

Die Datei `tokens.css` ist noch eine Kopie von `tokens.json`, von Hand aktualisiert. Ab Kapitel 6 wird sie automatisch erzeugt, und die beiden Fassungen können nicht mehr auseinanderlaufen.

## Ausprobieren: eine Erfolgsfarbe hinzufügen

Füge jetzt eine Rolle hinzu, die das System noch nicht hat: Erfolg, zum Beispiel die Bestätigung einer Bestellung. Ändere `chapter-02/` nicht: Kopiere den Ordner in einen eigenen (zum Beispiel `exercise-02/`, daneben in `design-system/`) und arbeite dort, damit die Version des Kapitels unverändert bleibt.

1. Füge in `tokens.json` im Abschnitt `color` eine Skala `green` mit dem Wert 600 `#16a34a` hinzu. Leite die `components` mit der Konsolenzeile aus dem Abschnitt "Wie man eine Farbe schreibt" ab.
2. Füge im Abschnitt `semantic.color` den Token `feedback.success` mit der Referenz `{color.green.600}` und einer `$description` hinzu.
3. Übertrage die beiden Variablen in `tokens.css`: `--color-green-600: #16a34a;` zu den primitiven Token und `--color-feedback-success: var(--color-green-600);` zu den semantischen Token.
4. Lege in `button.css` eine Klasse `.button--success` an, die `var(--color-feedback-success)` als Hintergrund und `var(--color-text-on-action)` als Textfarbe verwendet.
5. Prüfe den Kontrast von weißem Text auf dieser Farbe mit einem Online-Rechner. Das Verhältnis muss mindestens 4,5:1 betragen.

Wenn du Schritt 5 gemacht hast, hast du 3,3:1 gefunden: Das gewählte Grün besteht nicht. Das ist Absicht. Ein so leuchtendes Grün wirkt wie die naheliegende Wahl, und es wirkt perfekt, bis du es misst. Korrigiere es dort, wo es korrigiert werden muss, also im primitiven Token: Füge der Skala ein dunkleres `green.700` hinzu, `#15803d` (5,02:1), und lass `feedback.success` auf `{color.green.700}` verweisen. Die Komponente ändert sich nicht.

Prüfe am Ende, ob alles übereinstimmt: Der Wert im JSON und im CSS muss derselbe sein, und keine Komponente darf einen Hex-Wert enthalten.

## Häufige Fragen

**Darf ich einen primitiven Farb-Token direkt auf einer Seite verwenden?**
Technisch ja, aber es ist nicht zu empfehlen. Eine Seite, die `--color-brand-600` verwendet, sagt "das ist die Marke", nicht "das ist die primäre Aktion". Wenn sich die Rolle ändert, muss die Seite gefunden und korrigiert werden. Mit dem semantischen Token genügt es, die Zuordnung zu ändern.

**Wie viele Token brauche ich?**
So viele, wie du tatsächlich verwendest. Das System im Buch hat einige Dutzend Werte, und jeder hat eine Rolle. Ein Designsystem mit Hunderten Token ist fast immer ein System, in dem niemand mehr weiß, welchen er wählen soll. Füge einen Token hinzu, wenn eine neue Rolle entsteht, nicht für die Ausnahme einer einzelnen Ansicht.

**Und das dunkle Theme?**
Mit semantischen Token ist es eine Frage der Zuordnung, aber die ganze Zuordnung muss sich gemeinsam ändern. In einem dunklen Theme würde `surface.default` auf `neutral.900` verweisen und `text.default` auf `neutral.50`: Nur den Text zu ändern, ergäbe hellen Text auf weißem Hintergrund. Du bräuchtest auch neue Stufen in der neutralen Skala und eine neue Kontrastprüfung. Die Komponenten ändern sich jedoch nicht. Kapitel 14 setzt es um: Die Struktur macht es möglich, ohne eine Komponente neu zu schreiben.

**Muss ich bestehende Token umbenennen, wenn ich meine Meinung ändere?**
Mit Vorsicht. Einen Token umzubenennen, ist eine Änderung, die alle Ansichten kaputt macht, die ihn verwenden. Wenn der Name nicht mehr passt, füge den neuen Namen hinzu, migriere die Ansichten und entferne den alten erst am Schluss. Kapitel 18 erklärt, wie man diese Schritte steuert.

**Muss ich das DTCG-Format verwenden?**
Nein. Der Rest des Kapitels funktioniert auch mit einem einfacheren JSON oder nur mit CSS-Variablen. Das Standardformat lohnt sich, wenn du automatische Prüfungen willst, mehrere Ziele (Web, Apps, Designwerkzeuge) oder eine Datei, die Werkzeuge und KI ohne Erklärung verstehen. In diesem Buch brauchen wir alle drei.

## Zusammenfassung

- Ein Token ist ein Designwert mit einem Namen. Der Name beschreibt die Rolle oder die Stufe auf einer Skala, nie das Aussehen.
- Token folgen dem DTCG-Format: explizite Typen, Referenzen und Beschreibungen, in einer Datei, die Werkzeuge und KI lesen können. Es kostet zusätzliche Zeilen, und die sind es wert.
- Für Farben gibt es zwei Ebenen: Primitive Token sagen, welche Farbe es ist, semantische Token, wofür sie da ist. Abstände, Radien und Schriften haben nur eine Ebene.
- Komponenten verwenden nur semantische Farb-Token: So berührt ein Markenwechsel die Komponenten nicht.
- Kontrast ist eine Eigenschaft des Farbpaars, nicht der einzelnen Farbe.

Das nächste Kapitel baut die Basiskomponenten: Buttons, Felder und Cards, mit Varianten und Zuständen.

## Häufige Fehler

- **Ein Token für jede Ausnahme.** Wenn jede Ansicht ihre eigene Farbe hat, gibt es das System nicht mehr. Suche zuerst nach einer bestehenden Rolle.
- **Namen, die am Aussehen hängen.** `dark-blue` wird beim ersten Markenwechsel falsch.
- **Die Komponente, die den primitiven Farb-Token verwendet.** `var(--color-brand-600)` in einem Button bindet den Button an die Marke: Wenn sich die Rolle ändert, musst du jede Stelle suchen.
- **Eine Kopie, die nicht übereinstimmt.** Wenn `tokens.css` und `tokens.json` auseinanderlaufen, folgt der Assistent der falschen Datei. Dasselbe gilt für `hex` und `components` im JSON. Prüfe immer beide.
- **Farbe als einzige Bedeutung.** Rot allein reicht nicht, um einen Fehler anzuzeigen: Wer Farben nicht unterscheiden kann, sieht ihn nicht. Die Rolle `action.danger` braucht einen Text oder ein Symbol dazu. Der Token sagt, *welche* Farbe, nicht, *wie* die Botschaft ankommt.
- **Token ohne Beschreibung.** Ein Token, bei dem niemand weiß, wie man ihn verwendet, ist ein nutzloser Token. Jeder semantische Token hat eine `$description`, die sagt, wo er verwendet wird und wo nicht. Zum Beispiel wird `action.primary` für einen einzigen Button pro Ansicht verwendet, nicht für Links. Das ist auch die Information, die die KI liest, um den richtigen Token zu wählen.
- **Semantische Token, die auf semantische Token verweisen.** Eine Rolle, die auf eine andere Rolle verweist, die ihrerseits auf einen primitiven Token verweist, ist schwer nachzuvollziehen. Ein semantischer Token verweist direkt auf einen primitiven Token.

## Kontrollfragen

- Was ist die DTCG, und warum ist es besser, ihr Format zu verwenden als ein erfundenes?
- Was ist der Unterschied zwischen einem primitiven und einem semantischen Token?
- Warum verwendet die Komponente `button` für die Farbe `action.primary`, für den Abstand aber direkt `space.md`?
- Warum ist `dark-blue` ein schlechter Name für einen Token?
- Welches Kontrastverhältnis ist nach WCAG-Stufe AA mindestens nötig, für normalen Text und für den Fokusrahmen?

## Übung

Wähle eine Ansicht, die du schon erzeugt hast, und liste jede Farbe auf, die sie verwendet. Gib für jede die Rolle an: Aktion, Text, Fläche, Rahmen oder Status. Wenn du einer Farbe keine Rolle geben kannst, ist es wahrscheinlich eine Farbe, die dem System fehlt oder die es nicht braucht.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
