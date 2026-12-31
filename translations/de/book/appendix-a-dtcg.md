<!--
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Anhang A: der DTCG-Standard

Dieser Anhang erklärt das Token-Format, das im Repository verwendet wird, Typ für Typ. Du musst ihn nicht lesen, um dem Buch zu folgen: Die Kapitel 2 und 3 führen die Begriffe ein, die hier vertieft werden. Er ist nützlich, wenn du einen neuen Token schreiben, eine von der KI erzeugte Datei prüfen oder einen Fehler eines Transformationswerkzeugs verstehen musst.

Die Quelle ist die Spezifikation der Design Tokens Community Group (DTCG), Version 2025.10. Die DTCG hat sie am 28. Oktober 2025 als *Final Community Group Report* veröffentlicht, und die Spezifikation selbst erklärt sich für stabil. Sie wird vom W3C gehostet, ist aber kein W3C-Standard, wie Kapitel 2 erklärt. Die Adresse ist `https://www.designtokens.org/TR/2025.10/`, aufgeteilt in drei Module: das Format (`/format/`), die Farben (`/color/`) und den Resolver für Themes und Modi (`/resolver/`). Wenn eine Regel hier nicht mit der Spezifikation übereinstimmt, gilt die Spezifikation.

## Die Typen im Überblick

| Typ | Form des Werts | Beispiel |
|---|---|---|
| `color` | Objekt mit `colorSpace`, `components` und, optional, `alpha` und `hex` | `{ "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588], "hex": "#1f6f78" }` |
| `dimension` | Objekt mit `value` und `unit` (`px` oder `rem`) | `{ "value": 16, "unit": "px" }` |
| `fontFamily` | ein String oder eine Liste von Strings | `["system-ui", "sans-serif"]` |
| `fontWeight` | eine Zahl von 1 bis 1000 oder ein fester Name | `500` oder `"medium"` |
| `duration` | Objekt mit `value` und `unit` (`ms` oder `s`) | `{ "value": 200, "unit": "ms" }` |
| `cubicBezier` | vier Zahlen | `[0.4, 0, 0.2, 1]` |
| `number` | eine Zahl ohne Einheit | `1.5` |
| `strokeStyle`, `border`, `transition`, `shadow`, `gradient`, `typography` | zusammengesetzte Typen: ein Objekt (oder eine Liste) von Werten der anderen Typen dieser Tabelle | siehe "Zusammengesetzte Typen" |

*Tabelle A.1: die DTCG-Typen, mit der Form des Werts und einem Beispiel.*

## Die Datei als Baum

Eine Token-Datei ist ein JSON-Objekt. Jeder Knoten ist entweder eine **Gruppe**, also ein Objekt, das andere Knoten enthält, oder ein **Token**, also ein Objekt, das `$value` hat.

```json
{
  "color": {
    "brand": {
      "600": {
        "$value": { "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588], "hex": "#1f6f78" },
        "$type": "color"
      }
    }
  }
}
```

Der Pfad des Tokens ist die Kette der Namen: `color.brand.600`. Der Pfad ist auch der Name, der in Referenzen verwendet wird, und, mit den Transformationen aus Kapitel 2, im CSS.

![Die Datei als Baum: color und brand sind Gruppen ohne Wert, 600 ist ein Token mit $value und $type; rechts der Pfad color.brand.600 und die zwei Regeln zu $value und Kindern](images/a-01-dtcg-token-tree.svg)

*Abbildung A.1: die Datei als Baum. Gruppen haben keinen Wert; der Token hat `$value` und `$type`, und sein Pfad ist der Name, der in Referenzen verwendet wird.*

### Regeln für Namen

- Ein Name darf nicht mit `$` beginnen: Schlüssel mit `$` sind der Spezifikation vorbehalten.
- Ein Name darf weder `.` noch `{` oder `}` enthalten, weil das die Zeichen der Referenzen sind. `1.5` als Name eines Tokens ist ein Fehler: Schreib ihn zum Beispiel als `1-5`.
- Namen unterscheiden Groß- und Kleinschreibung: `primaryHover` und `primaryhover` sind zwei verschiedene Token. Das ist gültig, aber eine Fehlerquelle, und manche Werkzeuge melden es.

Diese Regeln prüfst du als Erstes in einer Datei, die die KI erzeugt hat.

### Gruppen und Token

Ein Objekt kann nicht zugleich `$value` und Kinder haben: Das ist ein Fehler. Wenn eine Gruppe einen eigenen Wert braucht, sieht die Spezifikation den reservierten Namen `$root` vor:

```json
"accent": {
  "$root": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588] } },
  "light": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.4, 0.6, 0.62] } }
}
```

Auf den eigenen Token der Gruppe verweist du mit `{accent.$root}`. `{accent}` zu schreiben ist ein Fehler, weil `accent` eine Gruppe ist und kein Token.

Eine Gruppe kann mit `$extends` auch die Token einer anderen Gruppe erben und dann nur das hinzufügen oder überschreiben, was sich ändert. `$extends` kann nur auf eine Gruppe zeigen, nie auf einen Token, und zirkuläre Ketten sind verboten. Im Repository verwenden wir es nicht.

## Reservierte Eigenschaften

| Eigenschaft | Wo | Wozu sie dient |
|---|---|---|
| `$value` | Token | Der Wert. Pflicht. |
| `$type` | Token oder Gruppe | Der Typ des Werts. Auf einer Gruppe gilt er für alle Kinder, die ihn nicht überschreiben. |
| `$description` | Token oder Gruppe | Lesbarer Text darüber, was es ist und wozu es dient. |
| `$deprecated` | Token oder Gruppe | Kennzeichnet einen Token, der nicht mehr verwendet werden soll: `true` oder ein String, der erklärt, was stattdessen zu verwenden ist. `false` sagt, dass er nicht veraltet ist, und hebt auf einem Token den von der Gruppe geerbten Wert auf. Der Wert bleibt, also gehen Referenzen nicht kaputt. |
| `$extensions` | Token oder Gruppe | Daten eines bestimmten Werkzeugs. Werkzeuge, die sie nicht kennen, ignorieren sie. |
| `$root` | innerhalb einer Gruppe | Der eigene Token der Gruppe. |
| `$extends` | Gruppe | Erbt die Token einer anderen Gruppe. |
| `$ref` | statt `$value` oder eines Teils des Werts | Referenz im Format JSON Pointer (siehe "Referenzen"). |

*Tabelle A.2: die reservierten Eigenschaften des DTCG-Formats.*

Im Repository verwenden wir `$value`, `$type` und `$description`, und ab Kapitel 14 `$extensions`, um anzugeben, ob ein Theme hell oder dunkel ist. `$deprecated` ist erlaubt und wird ab Kapitel 18 von zwei Prüfungen gelesen: `tokens/validate.mjs` prüft, dass der Wert `true`, `false` oder ein String ist, dass der genannte Ersatz existiert und dass während der Migration jedes Theme und jede Marke auch den alten Namen ersetzen; `tokens/usage.mjs` warnt, wenn eine Komponente ihn verwendet. Heute ist kein Token veraltet. `$root`, `$extends` und `$ref` gehören zum Standard, aber der Build des Repositorys unterstützt sie nicht: `validate.mjs` lehnt sie mit einer Meldung ab, die das sagt, statt sie stillschweigend zu überspringen.

### Wie der Typ bestimmt wird

Der Typ eines Tokens wird in dieser Reihenfolge bestimmt:

1. wenn der Wert eine Referenz ist, ist der Typ der des Tokens, auf den sie zeigt;
2. sonst gilt der `$type` des Tokens oder der der nächsten Gruppe, die ihn angibt;
3. sonst ist der Token **nicht gültig**.

Die Spezifikation verbietet den Werkzeugen, den Typ anhand des Werts zu erraten: `{ "value": 16, "unit": "px" }` ohne `$type` wird nicht durch Ableitung zu einer Abmessung.

![Der Typ eines Tokens in drei Schritten: Wenn der Wert eine Referenz ist, ist der Typ der des Tokens, auf den sie zeigt; sonst der $type des Tokens oder der Gruppe; sonst ist der Token nicht gültig. Darunter eine Abmessung ohne $type, die nicht zu einer Abmessung wird](images/a-02-token-type.svg)

*Abbildung A.2: wie der Typ eines Tokens bestimmt wird, in drei Schritten. Der Typ wird nie aus dem Wert abgeleitet.*

## Referenzen

Ein Wert kann eine Referenz auf einen anderen Token sein, geschrieben als Pfad in geschweiften Klammern:

```json
"semantic": {
  "color": {
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$type": "color"
      }
    }
  }
}
```

Die Referenz ist in jeder Hinsicht ein Wert: Wenn sich `color.brand.600` ändert, ändert sich auch `semantic.color.action.primary`. Eine Referenz, die auf einen Token zeigt, den es nicht gibt, ist ein Fehler, und eine zirkuläre Referenz ebenso. Ein Validierungswerkzeug meldet beides.

Geschweifte Klammern haben zwei Grenzen:

- **Sie zeigen nur auf ganze Token.** `{color.brand.600}` liefert die ganze Farbe; mit geschweiften Klammern gibt es keine Möglichkeit, nur eine ihrer Komponenten zu nehmen.
- **Sie nehmen den ganzen Wert ein.** `"{color.brand.600}"` ist gültig. Die Spezifikation sieht keine Strings vor, die eine Referenz mit anderem Text mischen, wie `"rgba({color.brand.600}, 0.5)"` oder `"{space.md} + 4px"`: Das sind keine Referenzen, und Werkzeuge müssen sie nicht auflösen.

Um auf einen Teil eines Werts zu zeigen, verwendet die Spezifikation ein zweites Format, `$ref`, mit einem JSON-Pointer-Pfad. Hier nimmt eine Farbe den Rot- und den Grünkanal von `color.brand.600` und ändert nur den Blaukanal:

```json
"brand-variant": {
  "$type": "color",
  "$value": {
    "colorSpace": "srgb",
    "components": [
      { "$ref": "#/color/brand/600/$value/components/0" },
      { "$ref": "#/color/brand/600/$value/components/1" },
      0.7
    ]
  }
}
```

Dasselbe Format kann auch einen ganzen Token ersetzen: `"$ref": "#/color/brand/600/$value"`, statt `$value` geschrieben, ist gleichwertig mit `"$value": "{color.brand.600}"`.

Die nächste Abbildung vergleicht die beiden Formate: Geschweifte Klammern nehmen den ganzen Wert ein, `$ref` kann auf einen Teil davon zeigen.

![Vergleich zwischen geschweiften Klammern und $ref: "{color.brand.600}" ist gültig, weil es den ganzen Wert einnimmt, der rgba-String mit geschweiften Klammern darin ist es nicht; $ref erreicht die erste Komponente der Farbe mit einem JSON-Pointer-Pfad](images/a-03-braces-vs-ref.svg)

*Abbildung A.3: Geschweifte Klammern zeigen auf einen ganzen Token und nehmen den ganzen Wert ein; `$ref` kann einen Teil des Werts erreichen.*

Werkzeuge müssen beide Formate unterstützen. Im Repository verwenden wir nur geschweifte Klammern, die lesbarer sind und für unsere Referenzen auf ganze Token genügen.

Innerhalb eines zusammengesetzten Typs kann jedes Feld ein Wert oder eine Referenz mit geschweiften Klammern sein: Ein Schatten kann seine Farbe von `{color.neutral.900}` nehmen und seinen Versatz von `{space.xs}`.

## Einfache Typen

### `color`

Eine Farbe ist ein Objekt mit diesen Feldern:

- `colorSpace` (Pflicht): der Farbraum. Neben `"srgb"` erlaubt die Spezifikation unter anderem `"display-p3"`, `"oklch"`, `"oklab"`, `"hsl"`, `"lab"` und `"lch"`.
- `components` (Pflicht): eine Liste von Zahlen, eine pro Kanal. Im Raum `srgb` sind es drei Werte zwischen 0 und 1. Ein Kanal kann auch `"none"` sein, wie in CSS, wenn er keine Bedeutung hat (zum Beispiel der Farbton eines Graus in `oklch`).
- `alpha` (optional): die Transparenz, zwischen 0 und 1. Fehlt sie, ist sie 1, also eine deckende Farbe.
- `hex` (optional): die sechsstellige hexadezimale Darstellung. Wir verwenden sie, weil sie die Datei lesbar macht, aber sie muss zu den `components` passen.

Um einen Hexadezimalwert in Komponenten umzuwandeln, teilst du jedes Ziffernpaar durch 255:

```js
"1f6f78".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
// [0.121569, 0.435294, 0.470588]
```

Ein häufiger Fehler: die Farbe als String zu schreiben, `"#1f6f78"`. Viele Werkzeuge akzeptieren das aus Gewohnheit, aber die Spezifikation definiert eine Farbe nur als Objekt.

### `dimension`

Eine Abmessung ist eine Zahl mit einer Einheit, die immer Pflicht ist, auch wenn die Zahl null ist:

```json
"$value": { "value": 16, "unit": "px" }
```

Die einzigen erlaubten Einheiten sind `px` und `rem`. Unser Repository verwendet `px` für Abstände und Radien. Bis Kapitel 4 verwendet es sie auch für Schriften, und das hat einen Preis: Ein Nutzer, der die Standardschriftgröße des Browsers erhöht, sieht in `px` gesetzten Text nicht wachsen. Deshalb rechnet Kapitel 5 die Schriftgrößen in `rem` um (16 px = 1 rem).

Ab Kapitel 4 sind die Layout-Token (`layout.column.min`, `layout.list.max`) dagegen in `rem`. Dort ist der Grund genau der eben genannte: Wenn der Nutzer den Text vergrößert, müssen auch die Spalten und die Liste breiter werden, sonst passt der größere Text nicht hinein.

Ein häufiger Fehler: `"16px"` als String zu schreiben. Das ist das Format von CSS, nicht das der Spezifikation.

### `fontFamily`

Eine Schriftfamilie ist ein String mit einem einzigen Namen oder eine Liste von Namen in der Reihenfolge der Präferenz:

```json
"$value": ["Inter", "system-ui", "sans-serif"]
```

Ein Name mit Leerzeichen wird so geschrieben, wie er ist, ohne CSS-Anführungszeichen: `"Helvetica Neue"` ist ein einziges Element der Liste.

### `fontWeight`

Eine Schriftstärke ist eine Zahl von 1 bis 1000 oder einer dieser Namen:

| Zahl | Erlaubte Namen |
|---|---|
| 100 | `thin`, `hairline` |
| 200 | `extra-light`, `ultra-light` |
| 300 | `light` |
| 400 | `normal`, `regular`, `book` |
| 500 | `medium` |
| 600 | `semi-bold`, `demi-bold` |
| 700 | `bold` |
| 800 | `extra-bold`, `ultra-bold` |
| 900 | `black`, `heavy` |
| 950 | `extra-black`, `ultra-black` |

*Tabelle A.3: erlaubte Namen für Schriftstärken.*

Ein Name ist genau gleichwertig mit seiner Zahl. Jeder andere String ist nicht gültig, auch wenn sich nur ein Großbuchstabe unterscheidet (`"Bold"`), und Werkzeuge müssen ihn ablehnen. Im Repository verwenden wir nur Zahlen, die unverändert ins CSS übernommen werden.

### `number`

Eine reine Zahl, ohne Einheit. Wir verwenden sie für Werte, die keine Abmessungen sind, etwa die Zeilenhöhe: `"$value": 1.5`.

### `duration`

Eine Dauer ist eine Zahl mit einer Einheit, `ms` oder `s`:

```json
"$value": { "value": 200, "unit": "ms" }
```

### `cubicBezier`

Eine Animationskurve ist eine Liste von vier Zahlen: die x- und y-Koordinaten der beiden Kontrollpunkte, `[P1x, P1y, P2x, P2y]`. Die beiden x-Werte müssen zwischen 0 und 1 liegen; die y-Werte können jeden Wert haben, auch außerhalb dieses Bereichs, um einen Federeffekt zu erzielen.

```json
"$value": [0.4, 0, 0.2, 1]
```

Dauern und Kurven verwenden wir noch nicht, weil das Repository keine Animationen hat. Das Format steht schon bereit, wenn es gebraucht wird.

## Zusammengesetzte Typen

Die Spezifikation definiert auch Typen, die mehrere Werte in einem einzigen Token zusammenfassen. Jedes Feld ist ein Wert des angegebenen Typs oder eine Referenz auf einen Token dieses Typs.

| Typ | Felder |
|---|---|
| `strokeStyle` | ein Wort (`solid`, `dashed`, `dotted`, `double`, `groove`, `ridge`, `outset`, `inset`) oder ein Objekt mit `dashArray` (Liste von Abmessungen) und `lineCap` (`round`, `butt` oder `square`) |
| `border` | `color`, `width` (Abmessung), `style` (Linienstil) |
| `transition` | `duration`, `delay` (Dauern), `timingFunction` (kubische Bézierkurve) |
| `shadow` | `color`, `offsetX`, `offsetY`, `blur`, `spread` (Abmessungen) und, optional, `inset`. Der Wert kann auch eine Liste übereinanderliegender Schatten sein. |
| `gradient` | eine Liste von Farbstopps, jeder mit `color` und `position` (eine Zahl zwischen 0 und 1) |
| `typography` | `fontFamily`, `fontSize` (Abmessung), `fontWeight`, `letterSpacing` (Abmessung), `lineHeight` (Zahl, Vielfaches von `fontSize`) |

*Tabelle A.4: die zusammengesetzten Typen und ihre Felder.*

Ein Beispiel für einen Schatten, der Referenzen verwendet:

```json
"shadow": {
  "card": {
    "$type": "shadow",
    "$value": {
      "color": "{color.neutral.900}",
      "offsetX": { "value": 0, "unit": "px" },
      "offsetY": "{space.xs}",
      "blur": "{space.sm}",
      "spread": { "value": 0, "unit": "px" }
    }
  }
}
```

Das Repository verwendet keine zusammengesetzten Typen: Wir halten jede Eigenschaft als eigenen Token. Der Grund ist praktisch: Ein einfacher Token lässt sich an mehreren Stellen wiederverwenden und an einer einzigen ändern. Ein zusammengesetzter Token lässt sich nur als Ganzes wiederverwenden. Wenn eine Gruppe von Werten immer zusammen verwendet werden muss, etwa die Ebenen einer Überschrift, wird ein `typography`-Token praktisch.

Wenn du einen zusammengesetzten Token schreibst, prüfe den Abschnitt der Spezifikation zu diesem Typ, bevor du die Felder schreibst: Die Namen sind genau festgelegt, und ein falsches Feld kann die Transformation ohne klare Meldung scheitern lassen.

## Themes und Modi: das Resolver-Modul

Kapitel 2 erklärt, dass man ein dunkles Theme erhält, indem man die Zuordnung zwischen semantischen und primitiven Token ändert. Die Spezifikation 2025.10 hat ein eigenes Modul, um diese Zuordnung zu beschreiben: den **Resolver**.

Eine Resolver-Datei mit der Endung `.resolver.json` ist keine Token-Datei. Sie sagt, welche Token-Sätze in welcher Reihenfolge zu kombinieren sind, abhängig von einem oder mehreren *Modifikatoren*, etwa einem hellen oder dunklen Theme oder einer normalen oder kompakten Dichte. Ein Werkzeug liest den Resolver, wählt die richtigen Sätze für die angeforderte Kombination und erzeugt die vollständigen Token für diesen Kontext.

Im Repository verwenden wir ihn nicht. Kapitel 14 fügt ein dunkles Theme und eine zweite Marke mit einer einfacheren Konvention hinzu, innerhalb derselben `tokens.json`: die Gruppen `themes` und `brands`. Wenn es viele Themes und Marken werden, ist der Resolver das Format, das du verwenden solltest, statt eines selbst zu erfinden.

## Dateinamen und Dateitypen

Die Spezifikation empfiehlt die Endung `.tokens.json` (oder `.tokens`) und den Medientyp `application/design-tokens+json`. Werkzeuge müssen auch das einfache `application/json` akzeptieren. Das Repository verwendet `tokens.json`, was funktioniert, aber nicht der Konvention folgt: Ein Name wie `design.tokens.json` würde manchen Werkzeugen helfen, die Datei von selbst zu erkennen.

## Wie das Repository den Standard verwendet

Ab der Version `chapter-02/` folgt die Datei `tokens/tokens.json` diesen Regeln:

- primitive Farben sind Objekte mit `colorSpace`, `components` und `hex`;
- Abmessungen sind Objekte mit `value` und `unit`: Abstände und Radien in `px`, Layout-Token (ab Kapitel 4) und Schriftgrößen (ab Kapitel 5) in `rem`;
- Schriftstärken sind Zahlen;
- semantische Rollen sind Referenzen mit geschweiften Klammern, etwa `"{color.neutral.500}"`;
- jede Rolle hat eine `$description`, die sagt, wo sie verwendet wird.

Die Version für neue Arbeit ist die, die in `CLAUDE.md` angegeben ist.

Bis Kapitel 5 ist die Datei `tokens.css` eine von Hand geschriebene Kopie, die synchron gehalten werden muss: Wenn du einen Token zum JSON hinzufügst, fügst du ihn auch zum CSS hinzu. Ab Kapitel 6 wird sie aus dem JSON erzeugt und nicht mehr von Hand bearbeitet.

## Wie du eine Datei validierst

Eine minimale Prüfung mit einem Skript sucht nach diesen Dingen:

1. Die Datei ist gültiges JSON.
2. Kein Name beginnt mit `$` (außer den Eigenschaften der Spezifikation) oder enthält `.`, `{` oder `}`.
3. Kein Objekt hat zugleich `$value` und Kinder.
4. Jeder Token hat einen Typ: seinen eigenen, von der Gruppe geerbt oder vom Token übernommen, auf den er zeigt.
5. Jeder Wert hat die Form seines Typs: Eine `color` hat `colorSpace` und `components`, eine `dimension` hat `value` und eine erlaubte `unit`, und so weiter.
6. Jede Referenz `{...}` zeigt auf einen Token, den es gibt, ohne Zyklen.
7. Wo es einen `hex` gibt, passt er zu den `components`.

![Die sieben Prüfungen einer Token-Datei, jede mit einem Kästchen zum Abhaken: gültiges JSON, Namen, Struktur aus Token und Gruppen, Typen, Form der Werte, Referenzen und Hex](images/a-04-seven-token-checks.svg)

*Abbildung A.4: die sieben minimalen Prüfungen einer Token-Datei.*

Du brauchst kein komplexes Werkzeug: Es ist ein kurzes Skript, `tokens/validate.mjs`, eingeführt in Kapitel 6. Bei Punkt 2 ist das Skript strenger als die Spezifikation: Es akzeptiert nur die Schlüssel `$value`, `$type`, `$description`, `$extensions`, `$deprecated` und `$schema`. Ein erfundener Schlüssel wie `$color` ist eine unbekannte Eigenschaft ("unknown property"); für `$root`, `$extends` und `$ref` sagt die Meldung, dass der Schlüssel vom Standard definiert ist, aber von diesem Repository nicht unterstützt wird ("is defined by the standard, but is not supported by this repository"). Das Skript prüft auch die Regeln des Repositorys, die der Standard nicht hat: die Themes und Marken aus Kapitel 14 und `$deprecated`, wie in "Reservierte Eigenschaften" beschrieben.

## Häufige Fehler

**Der Wert als String.** `"$value": "#1f6f78"` statt des Farbobjekts oder `"16px"` statt des Abmessungsobjekts. Transformationen funktionieren manchmal trotzdem, aber die Datei entspricht nicht der Spezifikation, und eine Prüfung lehnt sie ab.

**Der vergessene `$type`.** Wenn der Wert keine Referenz ist und keine Gruppe den Typ angibt, ist der Token nicht gültig. Werkzeuge dürfen ihn nicht erraten.

**Der Punkt im Namen.** Ein Token namens `1.5` innerhalb von `space` sieht harmlos aus, aber der Punkt zerbricht den Pfad: `{space.1.5}` zeigt nicht auf diesen Token. Verwende einen Bindestrich.

**Die Referenz auf eine Gruppe.** `{color.brand}` ist keine gültige Referenz, weil `brand` eine Gruppe ist. Wenn die Gruppe einen eigenen Wert braucht, verwende `$root`.

**Die Referenz auf einen umbenannten Token.** Wenn du `color.brand.600` umbenennst, ohne die Referenzen anzupassen, zeigen die semantischen Token ins Leere. Bevor du umbenennst, suche, wo der Token verwendet wird, oder kennzeichne den alten Namen mit `$deprecated`, bis die Migration abgeschlossen ist.

**Ein erfundener `$`-Schlüssel.** `$color` oder `$note` sind keine Eigenschaften der Spezifikation. Für eine Notiz verwende `$description`; für die Daten eines Werkzeugs `$extensions`. Im Repository lehnt `validate.mjs` ihn als unbekannte Eigenschaft ab.

**Die Referenz in einem String.** `"rgba({color.brand.600}, 0.5)"` ist keine Referenz: Geschweifte Klammern müssen den ganzen Wert einnehmen. Wenn du eine transparente Farbe brauchst, definiere einen eigenen Token mit dem Feld `alpha`.

**`hex` und `components`, die nicht übereinstimmen.** Wenn du den Hex-Wert von Hand korrigierst und die `components` vergisst, zeigen verschiedene Werkzeuge verschiedene Farben, je nachdem, welches Feld sie lesen. Berechne die `components` immer neu aus dem Hex-Wert.

## Zusammenfassung

- Ein Token ist ein Objekt mit `$value` und einem Typ, angegeben, geerbt oder von der Referenz übernommen. Eine Gruppe ist ein Objekt ohne `$value`; wenn sie einen Wert braucht, verwendet sie `$root`.
- Namen enthalten weder `.` noch `{` oder `}` und beginnen nicht mit `$`.
- Referenzen mit geschweiften Klammern zeigen auf ganze Token und nehmen den ganzen Wert ein; für Teile eines Werts gibt es `$ref`.
- Jeder Typ hat eine genaue Form: Farben und Abmessungen sind Objekte, keine CSS-Strings.
- Themes und Modi haben ein eigenes Modul, den Resolver.
- Das Format ist dafür gedacht, von verschiedenen Werkzeugen gelesen zu werden: Die Spezifikation entscheidet über die Form der Daten, nicht die Gewohnheiten eines Projekts.
