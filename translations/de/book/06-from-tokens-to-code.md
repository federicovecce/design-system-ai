<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 2 und 5
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 6: von den Tokens zum Code

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du `tokens.css` und `tokens.ts` mit einem Build-Skript aus `tokens.json` generierst und wie du prüfst, dass sie synchron bleiben.

Bis hierher besteht das Designsystem aus HTML- und CSS-Dateien und einer `tokens.json`. Zum Lernen reichen sie, in einem Unternehmen nicht. Es gibt mehrere Teams, mehrere Anwendungen, mehrere Menschen, die dieselben Tokens anfassen, und niemand will eine Farbe von Hand von einer Datei in die andere kopieren.

Dieses Kapitel eröffnet den zweiten Teil des Buches. Das Designsystem lässt die von Hand geschriebenen Dateien hinter sich und wird ein Code-Paket. Der erste Schritt betrifft die Tokens: `tokens.json` bleibt die maßgebliche Quelle, und alles andere wird daraus generiert.

Der Code liegt in `design-system/chapter-06/`. Gegenüber Kapitel 5 ändern sich weder die Komponenten noch die Werte der Tokens: Was sich ändert, ist, wie die Werte ins CSS und in den Code gelangen.

## Die Grenze der Kopie von Hand

![Vorher und nachher: tokens.json und tokens.css von Hand kopiert, jede Änderung zweimal gemacht; nachher tokens.json als einzige Quelle und die beiden Dateien mit npm run build:tokens generiert](images/06-01-hand-copy-vs-generated.svg)

*Abbildung 6.1: vorher zwei von Hand synchron gehaltene Dateien; nachher eine einzige von Hand geschriebene Quelle und die von `npm run build:tokens` generierten Dateien.*

In den Kapiteln 2 und 5 haben wir zwei Dateien synchron gehalten: `tokens.json` und `tokens.css`. Jede Änderung musste in beiden gemacht werden, und Disziplin war die einzige Prüfung. Kapitel 5 ist ein Beispiel: Wir haben vier Schriftwerte geändert, drei Breakpoints und einen Höhen-Token hinzugefügt, und jede Änderung war eine Gelegenheit mehr für einen Fehler.

Wenn es mehr als ein Team gibt, reicht Disziplin nicht. Eine Person aktualisiert die Farbe im JSON und vergisst das CSS. Eine andere kopiert das CSS in ein Projekt, das es nie bekommen hat. Nach sechs Monaten weiß niemand, welche der beiden Dateien die richtige ist.

Die Lösung ist nicht, sorgfältiger zu sein. Sie besteht darin, die Kopie abzuschaffen: eine einzige von Hand geschriebene Datei, und alle anderen daraus generiert.

Was aus dem ersten Teil gültig bleibt: die Tokens, ihre Struktur aus primitiven Tokens und Rollen, die Komponenten und die Nutzungsregeln. Nur die Art, wie die Werte in den Code gelangen, ändert sich.

## TypeScript

Der Code, der die Tokens aus JavaScript verwendet, ist in TypeScript geschrieben. Die Wahl hat einen konkreten Grund: Ein Typ ist eine Regel, die der Compiler prüft. Wenn der Token `semantic.color.action.primary` als `semantic.color.action.primay` geschrieben wird, meldet der Compiler den Fehler, bevor die Seite fertig ist, nicht erst, wenn ein Nutzer den Button ohne Farbe sieht.

Den Compiler muss man allerdings ausführen. Node.js kann eine `.ts`-Datei ausführen, entfernt dabei aber die Typen, ohne sie zu prüfen: Die Datei mit dem Tippfehler läuft problemlos und gibt den Wert aus. Nur `tsc`, der TypeScript-Compiler, macht die Prüfung.

Um dem Buch zu folgen, musst du kein TypeScript-Experte werden. Drei Dinge reichen:

- ein Typ wird nach dem Doppelpunkt geschrieben, wie in `name: string`;
- ein Objekt `as const` sagt, dass sich seine Werte nicht ändern;
- ein Typ kann aus den Werten eines Objekts gebildet werden, wie in `keyof typeof tokens`.

Das Projekt verlangt eine LTS-Version von Node.js, 22.18 oder neuer. Die Skripte, die die Tokens lesen und generieren, sind `.mjs`-Dateien, JavaScript ohne Bibliotheken: Sie funktionieren, sobald du das Repository geklont hast, ohne etwas zu installieren. Die einzige Abhängigkeit ist eine Entwicklungsabhängigkeit, `typescript`, und sie dient einem einzigen Befehl, `npm run typecheck`. Du installierst sie einmal mit `npm install`. Die `tsconfig.json` schaltet die strengsten Prüfungen ein.

### Das Repository dieses Kapitels

```text
design-system/chapter-06/
├── package.json       # scripts: validate:tokens, build:tokens, check:tokens, typecheck, check
├── tsconfig.json      # TypeScript checks
├── .gitattributes     # line endings of the generated files
└── tokens/
    ├── tokens.json    # source of truth, written by hand
    ├── lib.mjs        # reading and resolving the tokens
    ├── validate.mjs   # checks on tokens.json
    ├── build.mjs      # generates tokens.css and tokens.ts
    ├── usage.mjs      # checks the CSS variables used by the components
    ├── example.ts     # example of using tokens.ts, written by hand
    ├── tokens.css     # generated
    └── tokens.ts      # generated
```

## Generieren statt kopieren

![Generierungskette: tokens.json durchläuft validate und build; build schreibt tokens.css und tokens.ts; usage prüft die Komponenten, typecheck prüft die Typen](images/06-02-token-generation-pipeline.svg)

*Abbildung 6.2: die Generierungskette, von `tokens.json` zu den generierten Dateien und den Prüfungen.*

Die Kette ist einfach. Die Datei `tokens.json` im DTCG-Format, dem Standard aus Anhang A, durchläuft ein Build-Skript. Das Skript erzeugt die Dateien, die der Code verwendet.

### Die Kette in Kürze

```text
tokens.json (DTCG)  →  validate  →  build  →  tokens.css  →  usage (components)
                                          →  tokens.ts   →  typecheck
```

Für diesen Build gibt es fertige Werkzeuge. **Style Dictionary** ist das verbreitetste: Es liest DTCG-Tokens, wandelt sie mit konfigurierbaren Regeln um und erzeugt CSS, JavaScript, TypeScript und mehr. **Terrazzo** ist neuer und folgt demselben Muster. Ein eigenes Skript, wie das in diesem Kapitel, hat andere Kosten: null Abhängigkeiten und ein Verhalten, das man in einer Stunde lesen kann, aber es muss gepflegt werden.

Dieses Buch verwendet ein eigenes Skript, aus zwei Gründen. Erstens siehst du jeden Schritt, und es ist leichter zu verstehen, was mit einer Referenz passiert. Zweitens ist die Version 2025.10 des Standards, die aus Anhang A, stabil, aber die Werkzeuge holen noch auf. Farben, die als Objekte mit `components` geschrieben sind, und Größen mit `value` und `unit` sind die Neuerungen, die ein Werkzeug vielleicht noch nicht liest. Wenn das Projekt wächst, ist Style Dictionary die natürliche Wahl: Bevor du es oder ein anderes Werkzeug einführst, prüfe, dass es 2025.10 unterstützt.

### Die erste Ausgabe: tokens.css

Das Skript liest alle Tokens und schreibt sie als CSS-Variablen. Der Name der Variablen wird mit zwei Regeln aus dem DTCG-Pfad abgeleitet:

- die Gruppen `semantic.` und `typography.` fallen weg: Im JSON helfen sie beim Ordnen, im CSS wären sie Rauschen;
- Punkte werden zu Bindestrichen, und camelCase wird zu Bindestrichen: `primaryHover` wird `primary-hover`.

So wird `semantic.color.action.primaryHover` zu `--color-action-primary-hover`. Das ist die Regel aus Kapitel 2, die bisher nur aufgeschrieben war: Jetzt steckt sie im Code.

Eine Farbe wird hexadezimal geschrieben, berechnet aus `components`. Im Standard ist der echte Wert einer Farbe ihre Komponenten; `hex` ist optional, eine Bequemlichkeit für den Leser. Wenn es da ist, prüft der Validator, dass es dieselbe Farbe beschreibt.

Eine Referenz wie `{color.brand.700}` wird zu `var(--color-brand-700)`. Das CSS bleibt lesbar: Wer die Variable ansieht, erkennt, dass sie eine Rolle ist, die auf einen primitiven Token zeigt, und eine Änderung des primitiven Tokens ändert alle Rollen, die ihn verwenden.

Die generierte Datei hat dieselben Namen und dieselben Werte wie die in Kapitel 5 von Hand geschriebene `tokens.css`: insgesamt 48 Variablen, keine fehlt, keine weicht ab. Nur die Reihenfolge der Zeilen ändert sich, weil die generierte Version der Reihenfolge von `tokens.json` folgt und nicht der, in der wir sie von Hand geschrieben haben. Du kannst es selbst prüfen: Sortiere die Zeilen der beiden Dateien und vergleiche sie (das ist einer der Schritte im Abschnitt "Ausprobieren").

Unter den 48 sind die drei Breakpoints aus Kapitel 5, `--layout-breakpoint-sm`, `-md` und `-lg`. Als CSS-Variablen bleiben sie in `@media` unbrauchbar, wegen der Grenze der Sprache aus Kapitel 5: Die Datei `docs/breakpoint.md` bleibt die Referenz für Media Queries. In `tokens.ts` dagegen werden die Breakpoints nützlich: JavaScript-Code kann sie an `matchMedia` übergeben.

### Die zweite Ausgabe: tokens.ts

Die zweite Datei ist `tokens.ts`. Sie hat drei Dinge:

- `tokens`: ein flaches Objekt, mit dem vollständigen Pfad des Tokens als Schlüssel und dem schon aufgelösten Wert, als String, der fertig für CSS ist. Eine Referenz wird durch den Endwert ersetzt: `semantic.color.action.primary` ist `"#1f6f78"`, kein Verweis. Größen sind `"16px"` oder `"1rem"`, die Schriftfamilie ist dieselbe Liste wie im CSS, und das Gewicht ist `"400"`.
- `TokenName`: der Union-Typ aller Namen. Ein Name, der nicht existiert, kompiliert nicht.
- `cssVar`: der Name der CSS-Variablen jedes Tokens, ohne `var()`: `cssVar['semantic.color.action.primary']` ist `"--color-action-primary"`.

```ts
import { tokens, type TokenName } from './tokens.ts';

const name: TokenName = 'semantic.color.action.primary'; // compiles
const typo: TokenName = 'semantic.color.action.primay'; // error with npm run typecheck
```

Der Import hat die Endung `.ts`. Node verlangt sie, und die `tsconfig.json` erlaubt sie mit der Option `allowImportingTsExtensions`.

In diesem Kapitel importiert keine Seite `tokens.ts`: Der Browser liest kein TypeScript. Die Beispielanwendung und die React-Komponenten werden die Datei ab Kapitel 8 verwenden, über ihr Build-Werkzeug. In der Zwischenzeit zeigt die Datei `tokens/example.ts`, wie man sie verwendet, und dient als Test für den Compiler: Sie enthält genau die Zeile mit dem Tippfehler, markiert mit `// @ts-expect-error`. Wenn der Compiler den Fehler nicht mehr sähe, würde `npm run typecheck` fehlschlagen.

### Wie Referenzen aufgelöst werden

![Derselbe Token in zwei Ausgaben: tokens.css behält die Referenz var(--color-brand-600), tokens.ts enthält den schon aufgelösten hexadezimalen Wert](images/06-03-references-css-vs-ts.svg)

*Abbildung 6.3: derselbe Token in `tokens.css`, wo die Referenz bleibt, und in `tokens.ts`, wo sie schon aufgelöst ist.*

Eine Referenz kann auf einen Token zeigen, der seinerseits auf einen anderen zeigt. Das Skript folgt der Kette bis zum Endwert und bricht in zwei Fällen mit einem Fehler ab: Die Referenz existiert nicht, oder die Kette führt im Kreis.

Für `tokens.css` wird die Kette nicht aufgelöst: Die Referenz bleibt `var(...)`, und der Browser löst sie auf. Für `tokens.ts` wird sie aufgelöst, weil der Code einen Wert braucht, keinen Verweis. Die beiden Versionen sind konsistent, weil sie aus derselben Lesefunktion stammen.

## Die generierten Dateien

Die Dateien `tokens.css` und `tokens.ts` werden nicht von Hand bearbeitet. Jede beginnt mit einem Kopf, der das sagt:

```css
/*
 * Generated by tokens/build.mjs from tokens.json. Do not edit by hand.
 */
```

Die Regel gilt auch für den KI-Assistenten, und sie muss in der `CLAUDE.md` stehen: Um einen Wert zu ändern, bearbeitest du `tokens.json` und generierst dann neu. Ein Assistent, der `tokens.css` liest und von Hand korrigiert, erzeugt genau die Abweichung, die das Kapitel beseitigen will.

Bleibt eine praktische Frage: Werden die generierten Dateien im Repository gespeichert oder nicht?

- **Sie speichern**: Der Code lässt sich importieren, ohne den Build auszuführen, und im Review sieht man sofort, wie sich ein Wert geändert hat. Der Preis ist, dass das Repository Dateien enthält, die sich neu generieren lassen, und eine Änderung an `tokens.json` erzeugt auch einen Diff in den generierten Dateien.
- **Sie nicht speichern**: Das Repository ist sauberer, aber wer das Projekt klont, muss den Build ausführen, bevor er es verwendet, und wer ihn nicht ausführt, sieht seltsame Fehler.

Dieses Buch speichert sie. Der Diff einer Farbänderung zeigt den alten und den neuen Wert, in `tokens.json` und in den generierten Dateien: Das ist leichter zu prüfen. Die Prüfung, dass die Dateien aktuell sind, steckt im Skript selbst, wie du später im Kapitel siehst.

### Mit mehreren Personen an derselben Datei

Wenn zwei Personen in verschiedenen Branches Tokens ändern, zeigt sich der Konflikt auch in den generierten Dateien, die niemand von Hand geschrieben hat. Er wird nicht dort gelöst: Er wird in `tokens.json` gelöst, dann generierst du neu, und die generierten Dateien sind von selbst wieder konsistent. Wenn jemand vergisst, neu zu generieren, schlägt `npm run check:tokens` fehl, und in der CI-Pipeline aus Kapitel 17 blockiert es die Änderung, bevor sie in den Haupt-Branch kommt. Mit vielen Teams am selben System ist die Alternative, die generierten Dateien nicht zu speichern und sie in der Pipeline oder beim Veröffentlichen zu erzeugen. Kapitel 18 erklärt, wer entscheidet, welcher Weg genommen wird, und wer eine Token-Änderung freigibt.

Der Build-Befehl lautet:

```bash
npm run build:tokens
```

Er muss nach jeder Änderung an `tokens.json` ausgeführt werden, vor dem Commit. Er führt zuerst die Validierung aus: Wenn `tokens.json` einen Fehler hat, generiert er nichts. Das Skript `check:tokens` macht dieselbe Arbeit, ohne zu schreiben: Es endet mit einem Fehler, wenn die generierten Dateien nicht zu `tokens.json` passen.

Unter Windows gibt es ein Detail. Git kann Dateien mit Windows-Zeilenenden neu schreiben, und ein Vergleich Byte für Byte würde sagen, dass die generierten Dateien veraltet sind, auch wenn sie es nicht sind. Die Prüfung ignoriert Zeilenenden, und die Datei `.gitattributes` des Ordners bittet Git, sie für die generierten Dateien im Unix-Format zu halten. Dieselbe Datei markiert sie als `linguist-generated`: GitHub klappt ihren Diff im Review zu, sodass jemand, der eine Änderung prüft, zuerst auf `tokens.json` schaut.

## Prüfungen

Das Kopieren von Hand aus den Kapiteln 2 und 5 verschwindet. Die Notwendigkeit zu prüfen verschwindet nicht: Sie verlagert sich auf `tokens.json` und auf den Build.

![Die vier Prüfungen von npm run check: validate an tokens.json, check:tokens an den generierten Dateien, usage an den Komponenten, typecheck an den Typen](images/06-04-four-checks.svg)

*Abbildung 6.4: die vier Prüfungen, die `npm run check` ausführt, lokal und in der Pipeline.*

Bevor die Dateien generiert werden, liest `validate.mjs` die `tokens.json` und prüft:

- jeder Token hat einen Typ, geschrieben am Token oder an der Gruppe, die ihn enthält, wie es der Standard vorsieht, und der Typ ist einer von denen, die das System verwendet (`color`, `dimension`, `fontFamily`, `fontWeight`, `number`). Der Standard hat weitere, wie `duration` oder `shadow`: Sie kommen in den Validator, wenn sie gebraucht werden;
- jede Referenz existiert, hat denselben Typ wie der Token, der sie verwendet, und erzeugt keine Zyklen;
- jede Farbe hat `colorSpace: "srgb"` und drei `components` zwischen 0 und 1; wenn sie auch ein `hex` hat, muss es zu den `components` passen, innerhalb der Rundungstoleranz (jede Komponente mal 255, höchstens einen halben Punkt vom Byte entfernt);
- jede Größe hat einen numerischen Wert und eine Einheit, `px` oder `rem`;
- jede semantische Rolle hat eine `$description`;
- zwei verschiedene Tokens erzeugen nicht denselben CSS-Namen.

Ab Kapitel 15 prüft der Validator auch die Form der Datei (in diesem Kapitel noch nicht): Ein Name mit `.`, `{` oder `}` ist ein Fehler, weil er die Referenzen zerstören würde; ein Schlüssel mit `$`, den der Standard nicht vorsieht, ist eine "unbekannte Eigenschaft"; ein Token, der auch Kinder hat, ist ein Fehler. Anhang A sagt, welche Schlüssel des Standards das Repository ablehnt, weil der Build sie nicht unterstützt.

Das Skript listet alle Probleme auf, mit dem Pfad jedes Tokens. Die Meldung ist die, die du zum Beheben brauchst: `color.brand.600: hex #1f6f79 does not match components`.

Die Farbprüfung ist die nützlichste. Ein von Hand geschriebenes `hex` passt vielleicht nicht zu den Komponenten: Wer die Datei liest, sieht eine Farbe, während das aus den Komponenten berechnete CSS eine andere verwendet. Und ein anderes Werkzeug, zum Beispiel ein Figma-Plugin, das `tokens.json` liest, könnte die eine oder die andere verwenden. Der Validator findet den Unterschied in einer Zeile.

### Verwenden die Komponenten Tokens, die existieren?

Der häufigste Tippfehler steckt nicht in `tokens.json` und nicht im TypeScript. Er steckt im CSS der Komponenten, und es ist der, den der KI-Assistent am häufigsten macht: `var(--color-action-primay)`. Der Browser meldet keinen Fehler: Er ignoriert die Regel, und der Button bleibt ohne Farbe.

Das Skript `usage.mjs` liest die CSS-, HTML- und JavaScript-Dateien unter `components/` und prüft, dass jedes `var(--…)` ein Token ist. Eine in der Komponente selbst deklarierte Variable ist erlaubt. Die Meldung nennt Datei und Zeile:

```text
components/button/button.css:28: --color-action-primay is not a token
```

`check:tokens` führt es nach der Prüfung der generierten Dateien aus.

### Der Build in der Pipeline

In einem Unternehmen wird der Build nicht von Hand ausgeführt. Derselbe Befehl läuft in der Continuous Integration, bei jeder Änderung:

```bash
npm ci
npm run check
```

`npm run check` führt `check:tokens` aus (Validierung, generierte Dateien aktuell, von den Komponenten verwendete Variablen) und dann `typecheck`.

Wenn es fehlschlägt, wird die Änderung nicht zusammengeführt. Die Prüfung ist dieselbe, die man lokal ausführt, also gibt es keinen Unterschied zwischen dem eigenen Rechner und dem Server. Das Buch fügt keine Pipeline-Datei hinzu, weil sie vom Werkzeug abhängt, das jedes Unternehmen verwendet. Der Befehl aber ist dieser.

## Regeln für die KI

Die Regeln dieses Kapitels kommen in die `CLAUDE.md`, weil der Assistent sie jedes Mal befolgen muss:

- bearbeite nur `tokens/tokens.json`;
- führe nach der Änderung `npm run build:tokens` aus und dann `npm run check`;
- bearbeite nie `tokens.css` oder `tokens.ts`: Sie sind generiert. Wenn eine Prüfung fehlschlägt, gehört die Korrektur in `tokens.json` oder in die Komponente;
- wenn eine Komponente einen neuen Token braucht, schlage ihn zuerst vor; nach der Bestätigung füge ihn mit der `$description` zu `tokens.json` hinzu und generiere neu.

Eine Regel in der `CLAUDE.md` muss geändert werden, nicht nur ergänzt. Bis Kapitel 5 sagte sie, einen neuen Token "in `tokens.json` und `tokens.css` zusammen" vorzuschlagen. Wenn das bleibt, hat der Assistent zwei Anweisungen, die sich widersprechen, und früher oder später folgt er der falschen. Wenn eine Anweisung falsch wird, muss sie entfernt werden.

Der Beispiel-Prompt des Buches ändert sich entsprechend. Statt "ändere die Farbe des Buttons im CSS" lautet er:

> Der primäre Button muss dunkler sein. Ändere die Referenz von `semantic.color.action.primary` in `tokens/tokens.json`, ohne die primitiven Tokens anzufassen, generiere dann mit `npm run build:tokens` neu und prüfe mit `npm run check`. Fass die generierten Dateien nicht an.

Der Prompt sagt, dass die Referenz geändert werden soll, nicht der primitive Token: `color.brand.600` wird auch von anderen Rollen verwendet, und ihn zu ändern würde sie alle verschieben. Das ist die Unterscheidung aus Kapitel 2, und es lohnt sich, sie in den Prompt zu schreiben.

## Das Repository nach diesem Kapitel

```text
design-system/chapter-06/
├── package.json       # new, with typescript as the only development dependency
├── tsconfig.json      # new
├── .gitattributes     # new
├── .gitignore         # new: excludes node_modules/
├── tokens/
│   ├── tokens.json    # values unchanged from chapter 5
│   ├── lib.mjs        # new
│   ├── validate.mjs   # new
│   ├── build.mjs      # new
│   ├── usage.mjs      # new
│   ├── example.ts     # new
│   ├── tokens.css     # generated, same 48 variables as chapter 5
│   └── tokens.ts      # generated, new
├── components/        # unchanged from chapter 5
└── docs/              # breakpoint.md: the step for changing a breakpoint now regenerates the files
```

Die Komponenten ändern sich nicht: Sie verwenden weiter die CSS-Variablen, die dieselben Namen haben wie vorher. Eine in Kapitel 3 geschriebene Komponente funktioniert unverändert genauso.

## Ausprobieren: vom JSON zum CSS

Öffne ein Terminal im Ordner `design-system/chapter-06/`.

1. Führe `npm install` aus, nur einmal: Es installiert den TypeScript-Compiler.
2. Führe `npm run check` aus. Es muss sagen, dass die 48 Tokens gültig sind, dass die generierten Dateien aktuell sind und dass die Komponenten nur Tokens verwenden, und die Typprüfung darf keine Fehler ausgeben.
3. Öffne `tokens/tokens.json` und suche `semantic.color.action.primary`. Ändere die Referenz in `{color.brand.700}`.
4. Führe `npm run check:tokens` erneut aus. Es muss fehlschlagen und sagen, dass `tokens.css` und `tokens.ts` veraltet sind.
5. Führe `npm run build:tokens` aus. Die generierten Dateien ändern sich.
6. Öffne `tokens/tokens.css` und suche `--color-action-primary`. Es ist jetzt `var(--color-brand-700)`. Achte auf etwas, das kein Skript meldet: Jetzt haben `primary` und `primaryHover` dieselbe Farbe, und der Button ändert sich beim Überfahren mit der Maus nicht mehr.
7. Setze die Referenz wieder auf `{color.brand.600}` und generiere neu.

Probiere jetzt drei Fehler aus, einen nach dem anderen, und stelle jedes Mal den Ausgangszustand wieder her:

- Ändere in `tokens.json` das `hex` von `color.brand.600` in `#1f6f79` und lass die `components` unverändert, dann führe `npm run build:tokens` aus. Es muss `color.brand.600: hex #1f6f79 does not match components` melden, ohne etwas zu generieren.
- Schreibe in `components/button/button.css` `--color-action-primay` statt `--color-action-primary`, dann führe `npm run check:tokens` aus. Es muss Datei und Zeile des Tippfehlers nennen.
- Lösche in `tokens/example.ts` die Zeile `// @ts-expect-error`, dann führe `npm run typecheck` aus. Der Compiler meldet den Tippfehler und schlägt den richtigen Namen vor.

Wenn du den Ordner von Kapitel 5 noch hast, vergleiche zum Schluss die Variablen: Sortiert müssen sie identisch sein. Unter Linux oder macOS, und unter Windows in der Git Bash, die mit Git installiert wird, gibt `diff <(grep -o -- '--[a-z0-9-]*:.*' ../chapter-05/tokens/tokens.css | sort) <(grep -o -- '--[a-z0-9-]*:.*' tokens/tokens.css | sort)` nichts aus.

## Häufige Fragen

**Warum nicht einfach Style Dictionary verwenden?** Das kannst du, und für ein großes Projekt ist es eine gute Wahl. In diesem Buch zeigt das eigene Skript jeden Schritt, vom Lesen der Referenzen bis zum Schreiben des CSS. Wenn das Projekt wächst, ist der Wechsel einfach: Die Benennungsregeln bleiben dieselben.

**Brauche ich `tokens.ts`, wenn ich nur CSS verwende?** Du brauchst es, wenn JavaScript- oder TypeScript-Code einen Wert lesen muss, zum Beispiel für ein Diagramm, das die Markenfarbe verwendet, oder einen Breakpoint, den man an `matchMedia` übergibt. Ohne diesen Bedarf kann die Datei bleiben: Sie kostet wenig, und der Typ `TokenName` verhindert Tippfehler. Für CSS ist die entsprechende Prüfung `usage.mjs`.

**Warum eine Abhängigkeit, wenn die Skripte keine haben?** Weil nur der Compiler die Typprüfung macht, und es ergibt keinen Sinn, selbst einen zu schreiben. Die Abhängigkeit ist eine Entwicklungsabhängigkeit: Sie landet nicht im Code, der den Browser erreicht, und sie dient nur `npm run typecheck`. Alles andere funktioniert auch ohne `npm install`.

**Kann ich die Namen der Variablen ändern?** Ja, aber das ist eine Änderung, die jede Komponente bricht, die sie verwendet. Der Name kommt aus dem DTCG-Pfad: Wenn du den Pfad änderst, änderst du die Variable. Deshalb hat Kapitel 2 gesagt, man solle die Namen sorgfältig wählen, bevor man darauf aufbaut.

**Ändert sich der Typ `TokenName`, wenn ich einen Token hinzufüge?** Ja, und das ist das gewollte Verhalten: Code, der den neuen Namen verwendet, kompiliert, Code, der einen alten, gelöschten Namen verwendet, nicht.

## Zusammenfassung

- `tokens.json` ist die maßgebliche Quelle: `tokens.css` und `tokens.ts` werden daraus generiert und nicht von Hand bearbeitet.
- Das Build-Skript hat keine Abhängigkeiten: Es liest DTCG, löst die Referenzen auf und schreibt das CSS und das TypeScript. Die einzige Abhängigkeit, eine Entwicklungsabhängigkeit, ist der TypeScript-Compiler.
- Der Validator prüft das JSON vor dem Build, und `check:tokens` schlägt fehl, wenn die generierten Dateien veraltet sind oder eine Komponente eine Variable verwendet, die nicht existiert.
- Die generierte `tokens.css` hat dieselben 48 Variablen wie in Kapitel 5, mit denselben Werten.
- Mit `npm run typecheck` macht TypeScript es unmöglich, einen Token-Namen zu verwenden, der nicht existiert. Node allein führt die Datei aus, indem es die Typen entfernt, ohne sie zu prüfen.
- Die Regeln für die KI kommen in die `CLAUDE.md`: `tokens.json` bearbeiten, neu generieren, die generierten Dateien nicht anfassen.

Im nächsten Kapitel werden die Tokens zum Tailwind-Theme, generiert aus derselben `tokens.json`. Typisierte Komponenten kommen in Kapitel 8, mit React.

## Häufige Fehler

**Das generierte CSS bearbeiten.** Es scheint schneller, aber der nächste Build löscht die Änderung, und niemand merkt es, bis der Wert wieder der alte ist. Bearbeite immer `tokens.json`.

**Ein `hex`, das nicht zu den Komponenten passt.** Das CSS wird aus den Komponenten generiert, während der Leser der Datei auf das `hex` schaut. Wenn sie nicht übereinstimmen, sagen zwei Teile des Systems Verschiedenes. Der Validator meldet es.

**Ein Tippfehler in einer CSS-Variablen.** `var(--color-action-primay)` erzeugt im Browser keinen Fehler: Die Regel verschwindet still. `check:tokens` findet ihn in den Komponenten; für Seiten, die außerhalb von `components/` geschrieben sind, muss die Prüfung auch auf sie ausgedehnt werden.

**Eine Referenz, die auf den falschen Token zeigt.** `{color.brand.700}` statt `{color.brand.600}` besteht die Validierung, weil die Referenz existiert. Deshalb bleibt eine visuelle Prüfung nötig, auch wenn alle Skripte grün sind.

**Den Build vor dem Commit vergessen.** Der `check` in der Pipeline meldet es, aber es ist besser, es früher zu merken: Führe `npm run build:tokens` lokal aus.

**Eine semantische Rolle ohne `$description` hinzufügen.** Der Validator lehnt sie ab. Das ist keine Laune: Ohne Beschreibung sagt der Token nicht, wo er verwendet wird, und der KI-Assistent wird ihn überall verwenden, wo er gerade passt.

## Kontrollfragen

- [ ] `tokens.json` ist unter den Token-Dateien die einzige von Hand geschriebene.
- [ ] `npm run check` läuft durch: gültige Tokens, aktuelle generierte Dateien, Komponenten, die nur Tokens verwenden, korrekte Typen.
- [ ] Kein `hex` widerspricht seinen `components`.
- [ ] Jede semantische Rolle hat eine `$description`.
- [ ] Die `CLAUDE.md` sagt, dass `tokens.css` und `tokens.ts` nicht bearbeitet werden, und enthält die Regel nicht mehr, `tokens.css` von Hand zu aktualisieren.
- [ ] Die generierten Dateien haben Unix-Zeilenenden (`.gitattributes`).
- [ ] Die Komponenten verwenden noch dieselben CSS-Variablen wie in Kapitel 5.

## Übung

Der Button `button--danger` verwendet für seinen Text `text.onAction`, also Weiß. Heute ist das in Ordnung, aber in Kapitel 14, mit dem dunklen Theme, müssen der Text auf Rot und der Text auf Petrol vielleicht verschieden sein. Bereite die Rolle vor: Füge einen Token `semantic.color.text.onDanger` hinzu, der `{color.white}` verwendet, mit einer `$description`, die sagt, wo er verwendet wird und warum er nicht mit `onAction` zusammenfällt. Dann:

1. führe `npm run build:tokens` aus und prüfe, dass `tokens.css` `--color-text-on-danger` enthält;
2. versuche, einen Token zu schreiben, der auf `{color.brand.999}` zeigt, und prüfe, dass der Validator ihn meldet;
3. füge in `tokens/example.ts` eine Zeile hinzu, die `cssVar['semantic.color.text.onDanger']` verwendet, und prüfe mit `npm run typecheck`, dass der Typ sie akzeptiert;
4. verwende `--color-text-on-danger` im CSS von `button--danger` und prüfe mit `npm run check:tokens`, dass der Name stimmt.

Eine neue Rolle mit demselben Wert wie eine andere ist keine Dublette, wenn die beiden verschiedenen Zwecken dienen: Die `$description` ist der Ort, um das zu sagen.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
