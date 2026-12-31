<!--
Niveau: Experte
Abhängigkeiten: Kapitel 6-16, Anhang B
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 17: Verifikation

**Niveau: Experte.** Am Ende dieses Kapitels weißt du, was die automatischen Prüfungen wirklich prüfen, wie du sie testest, indem du etwas kaputt machst, und wie du von Hand durchsiehst, was sie nicht abdecken.

Regeln verringern Fehler, sie beseitigen sie nicht. Ein Assistent, der `CLAUDE.md` gelesen hat, schreibt trotzdem hin und wieder eine feste Farbe oder einen Text in den Code. Viele Prüfungen sind schon mit den Kapiteln gekommen: Token, Klassen, Übersetzungen, Formate, Datumsangaben, Zeitzonen, Typen. Dieses Kapitel bringt sie in eine Ordnung, sagt genau, was sie wirklich prüfen, fügt die zwei Prüfungen hinzu, die sich ohne neue Abhängigkeiten schreiben ließen, und sagt, was du mit eigenen Augen ansehen musst.

Der Code dieses Kapitels liegt in der aktiven Version, `design-system/chapter-15/`: zwei Skripte in `tokens/`, eines für von Hand geschriebene Farben und eines für den Kontrast. Andere Dateien liegen im Wurzelverzeichnis der Codebasis: die beiden Git-Hooks, `.githooks/pre-commit` und `.githooks/commit-msg`, und das Skript `ai/check-guards.mjs`, das der zweite ausführt. Die Pipeline, `.github/workflows/check.yml`, liegt im Wurzelverzeichnis des Repositorys. In `design-system/` gibt es keinen Ordner `chapter-17/`: Die beiden Skripte kommen in die Version, die verwendet wird, und `design-system/README.md` sagt das.

Eine Regel der Methode gilt für das ganze Kapitel: Jede beschriebene Prüfung ist ein Befehl, den du selbst ausgeführt hast. Wo eine Prüfung fehlt, sagt der Text das. Ein visueller Test, den es im Repository nicht gibt, ist ein visueller Test, der *noch zu machen* ist, kein Test, der existiert.

![Zehn Schritte in einer Reihe in einem Kasten mit der Beschriftung npm run check: Token, Schulden, Übersetzungen, Formate, Datumsangaben, Zeitzonen, Klassen, Typen, Anwendung, Katalog; der Token-Schritt umfasst auch von Hand geschriebene Farben und den Kontrast, und der Schulden-Schritt prüft Fristen und Obergrenzen der dokumentierten Schulden. Darunter listet ein gestrichelter Kasten auf, was der Befehl nicht oder nur teilweise ansieht: play-Funktionen, Barrierefreiheit, visuelle Tests, feste Größen im CSS (von check:debts gezählt, aber nicht als Token erfasst) und die Verweise von CLAUDE.md, die eine eigene Prüfung haben](images/17-01-npm-run-check-steps.svg)

*Abbildung 17.1: die zehn Schritte von `npm run check` in der Reihenfolge, in der sie laufen, und darunter, was der Befehl nicht oder nur teilweise prüft.*

## Einzulösende Versprechen

Andere Kapitel haben auf dieses verwiesen. Die Tabelle sagt, was geliefert wurde und was nicht.

| Verweis | Wo es versprochen wurde | Stand |
|---|---|---|
| Prüfungen der Werte, die außerhalb der Token geschrieben sind | Kapitel 1 | Teilweise: Token, CSS-Variablen und Farben werden geprüft; feste Größen im CSS der Komponenten nicht |
| Automatische Kontrastprüfung | Kapitel 2, Anhang B | Erledigt: `tokens/contrast.mjs`, innerhalb von `check:tokens` |
| Test mit der Tastatur, als Checkliste | Kapitel 3 | Erledigt: Es ist die Checkliste dieses Kapitels |
| Von Hand in Media Queries geschriebene Breakpoints | Kapitel 5 | Gibt es nicht. Das CSS der Komponenten hat keine Media Queries mit Bildschirm-Breakpoints (nur `forced-colors`), also gibt es heute nichts zu prüfen |
| Automatische visuelle Tests und Interaktionstests | Kapitel 9 | Gibt es nicht. Die `play`-Funktionen laufen nur, wenn du die Story öffnest |
| Kontrast pro Theme | Kapitel 14 | Erledigt: Dasselbe Skript wiederholt die Berechnung für jedes Theme und jede Marke |
| Visuelle Tests pro Theme und Marke | Kapitel 14 | Gibt es nicht |
| CI-Pipeline | Anhang B | Erledigt: `.github/workflows/check.yml`, bei jedem Pull Request und bei jedem Push auf `main`. Um den Merge wirklich zu blockieren, brauchst du eine Regel für den Branch, die auf GitHub eingestellt wird |

*Tabelle 17.1: in den vorigen Kapiteln versprochene Prüfungen und ihr Stand.*

Die Einträge "gibt es nicht" sind keine Versäumnisse des Kapitels, und sie haben nicht alle denselben Grund. Visuelle Tests und Interaktionstests brauchen eine neue Abhängigkeit, und das Repository fügt keine ohne Bestätigung hinzu. Feste Größen brauchen eine Projektentscheidung. Die offenen Entscheidungen sind am Ende des Kapitels in einer Tabelle gesammelt. Die Pipeline dagegen gibt es, und der Abschnitt "Wann die Prüfungen laufen" beschreibt sie.

## Was das System schon prüft

Der eine Befehl ist `npm run check`, aus dem Ordner `design-system/chapter-15/`. Er führt zehn Schritte nacheinander aus. Der erste besteht eigentlich aus fünf Befehlen, und die Schritte zu Formaten und Datumsangaben bestehen aus je zwei, einer Suche im Code und den Tests:

1. **`check:tokens`**:
   - `tokens/validate.mjs` prüft, dass jeder Token gültig ist, dass die Referenzen auf vorhandene Token zeigen und dass der Wert `hex` zu den `components` passt.
   - `tokens/build.mjs --check` prüft, dass `tokens.css`, `tokens.ts` und `theme.css` mit denen identisch sind, die du aus dem JSON erhalten würdest.
   - `tokens/usage.mjs` prüft, dass jedes in `components/` verwendete `var(--...)` ein Token oder eine in derselben Datei deklarierte Variable ist.
   - `tokens/fixed-colors.mjs`, neu, sucht von Hand geschriebene Farben in `components/`, `src/` und `example-app/`.
   - `tokens/contrast.mjs`, neu, berechnet den Kontrast der Rollenpaare in jedem Theme und jeder Marke.
2. **`check:debts`**: `docs/check-debts.mjs` liest die in `docs/debts.md` dokumentierten Schulden und prüft, dass die Fristen nicht abgelaufen sind und dass die Pixelwerte im CSS der Komponenten die Obergrenze nicht überschreiten. Eine Schuld ohne Datum lässt die Prüfung nicht scheitern: Das Skript erinnert mit einer Warnung daran. Der Schritt kommt mit Kapitel 18; er steht hier, weil er schon in der Reihenfolge steht, in der `npm run check` läuft.
3. **`check:i18n`**: `src/i18n/check.mjs` vergleicht die Wörterbücher der anderen Sprachen mit dem der Ausgangssprache, Englisch. Jeder englische Schlüssel muss in den anderen Sprachen vorhanden sein, Variablen wie `{n}` müssen übereinstimmen, und ein zusätzlicher Schlüssel ist ein Fehler.
4. **`check:formats`**: `src/i18n/check-formats.mjs` sucht `Intl`, die Methoden `toLocaleString`, `toLocaleDateString` und `toLocaleTimeString` und von Hand geschriebene Sprachcodes (`'it-IT'`) außerhalb der wenigen Dateien, die sie verwenden dürfen, allen voran das Formatmodul; danach prüft `formats.test.mjs` die Formatierer und das Lesen eingegebener Zahlen und Datumsangaben.
5. **`check:dates`**: `src/date/check-dates.mjs` sucht die Formen, die den Tag oder die Zeitzone verschieben: `new Date` und `Date.parse` mit einem in Anführungszeichen geschriebenen Datum, `toISOString()`, um einen Tag zu gewinnen, `valueAsDate`, `getTimezoneOffset`, einen von Hand geschriebenen Offset wie `+01:00`, einen Tag in Millisekunden. Danach prüft `iso.test.mjs` die Umwandlungen und die Kalenderberechnungen.
6. **`check:timezones`**: nur Tests, `timezones.test.mjs`: Umrechnungen zwischen Zeitzonen, Zeitumstellungen, Namen der Zeitzonen, Wiederholungen. Die Formen, die im Code zu vermeiden sind, findet schon `check:dates`.
7. **`lint:css`**: Zuerst baut es das CSS mit Tailwind, dann prüft `styles/lint.mjs` die Klassen, die in `examples/`, `components/`, `src/` und `example-app/` verwendet werden. Es lehnt beliebige Werte (`bg-[#1f6f78]`), die numerische Skala (`p-4`), aus den Abständen genommene Größen (`max-w-md`), die Variante `dark:` und Klassen ab, die es nicht gibt.
8. **`typecheck`**: `tsc` prüft die Typen von Komponenten, Storys und Anwendung. Die Storys sind dabei, weil sie in `src/` liegen.
9. **`build:app`**: `vite build` baut die Beispielanwendung.
10. **`build:storybook`**: baut den Katalog. Ein Fehler in einer Story blockiert die Prüfung, auch wenn die Anwendung in Ordnung ist.

Im Lauf für dieses Kapitel ist `npm run check` durchgelaufen. Die Antworten waren:

- `52 valid tokens`;
- `Components: all the CSS variables used are tokens`;
- `Colors: no color written by hand in components and pages`;
- `Contrast: 76 pairs in 4 theme and brand combinations, none below the threshold outside the known limits`, davor die Liste der fünf bekannten Grenzen;
- `Debts: 3 declared in docs/debts.md; px: 24 out of a cap of 24.`, davor drei Warnungen, eine für jede Schuld ohne Datum;
- `Translations: 60 keys, 5 languages, no problems`;
- `Formats: no use of Intl or of language codes outside the formats module`;
- `Dates: no direct use that shifts the day and no hand-written offset`;
- `Utilities: all classes exist, no arbitrary values or numeric scale`.

Die Tests ergaben 17 von 17 für die Formate, 20 von 20 für die Datumsangaben und 25 von 25 für die Zeitzonen. Der Katalog wurde ohne Fehler gebaut.

Die Tabelle sagt, welche Prüfung welchen Fehler findet. Die letzten sieben Zeilen sind die, die `check` nicht oder nur teilweise abdeckt.

| Fehler | Prüfung, die ihn findet | Kapitel |
|---|---|---|
| Ein Token mit ungültigem Wert oder kaputter Referenz | `check:tokens`, `validate.mjs` | 6 |
| `tokens.css` nach einer Änderung an `tokens.json` nicht aktualisiert | `check:tokens`, `build.mjs --check` | 6 |
| `var(--color-action-primay)`, ein Tippfehler, den der Browser ignoriert | `check:tokens`, `usage.mjs` | 6 |
| Eine feste Farbe im CSS einer Komponente, etwa `#1f6f78` oder `rgb(…)` | `check:tokens`, `fixed-colors.mjs` | 1 und 17 |
| Eine Rolle, die im dunklen Theme unter 4,5:1 fällt | `check:tokens`, `contrast.mjs` | 2, 14 und 17 |
| `bg-[#1f6f78]`, `p-4`, `max-w-md`, `dark:` | `lint:css`, `styles/lint.mjs` | 7 und 14 |
| `bg-blue-500`, eine Klasse, die Tailwind stillschweigend ignoriert | `lint:css`, `styles/lint.mjs` | 7 |
| Ein fehlender übersetzter Schlüssel oder `{n}` in nur einer Sprache | `check:i18n` | 10 |
| `new Intl.NumberFormat('it-IT', …)` in einer Seite | `check:formats` | 11 |
| `total.toLocaleString()`, das hinter den Kulissen Intl verwendet | `check:formats` | 11 und 17 |
| `new Date('2026-03-29')`, `toISOString().slice(0, 10)`, `valueAsDate` | `check:dates` | 12 |
| `getTimezoneOffset()`, von Hand geschriebenes `'+01:00'`, `86_400_000` | `check:dates` | 13 |
| Eine schlecht behandelte Zeitumstellung in `timezones.ts` | `check:timezones`, die Tests | 13 |
| Eine Story, die eine Eigenschaft übergibt, die die Komponente nicht akzeptiert | `typecheck` und `build:storybook` | 8 und 9 |
| Eine feste Größe im CSS einer Komponente, etwa `2px` | teilweise: `check:debts` zählt die `px` gegen eine Obergrenze (Kapitel 18), sagt aber nicht, ob jeder davon ein Token sein sollte | 17 und 18 |
| Ein Verstoß gegen die Barrierefreiheit in einer Story | keine in `check`: Das Panel sieht nur die geöffnete Story | 9 |
| Eine Tastenfolge, die nicht mehr funktioniert | keine in `check`: Die `play`-Funktion läuft nur im Katalog | 9 |
| Ein um zwei Pixel verschobener Button | keine | — |
| Ein Text in der Ausgangssprache, direkt in eine Komponente geschrieben | keine: `check:i18n` sieht nur die Wörterbücher an | 10 |
| `new Date(order.date)`, mit einer Variablen | keine: `check:dates` sieht nur Datumsangaben in Anführungszeichen; die Typen helfen, weil ein `IsoDate` kein `Date` ist | 12 |
| `a.name.localeCompare(b.name)` in einer Seite statt `compare` | keine: Es ist eine Methode der Strings, und danach zu suchen ergäbe Fehlalarme | 11 |

*Tabelle 17.2: welche Prüfung welchen Fehler findet.*

`new Date(year, month, day)` steht aus einem anderen Grund nicht in der Tabelle: Es ist in Tests, in Storys und in `formats.ts` legitim, wo es einen Tag baut, ohne über einen Text zu gehen, und die Prüfungen suchen nicht danach.

### Außerhalb von `check`: die Verweise von `CLAUDE.md`

Kapitel 16 hat eine Prüfung hinzugefügt, die nicht in `npm run check` steckt: `node ai/check-rules.mjs`, auszuführen aus dem Wurzelverzeichnis der Codebasis. Sie prüft, dass jeder Pfad und jedes `npm run`, die in `CLAUDE.md`, in den Dateien von `ai/` und seit Anhang C in `app/CLAUDE.md` und in den Dateien von `app/ai/` genannt werden, existieren, und dass die aktive Version nur an einer Stelle vollständig ausgeschrieben ist. Sie gehört nicht zu `check`, weil `CLAUDE.md` außerhalb des Versionsordners liegt. Du führst sie aus, wenn sich `CLAUDE.md` ändert oder wenn du eine Datei verschiebst, die dort genannt wird: Eine verschobene Datei macht den Build nicht kaputt, aber sie hinterlässt eine Regel, die ins Leere zeigt. Die Prüfung vor dem Commit, die später in diesem Kapitel beschrieben wird, führt sie zusammen mit `check` aus.

## Kaputt machen und zusehen

Eine grüne Prüfung sagt, dass sie nichts gefunden hat. Sie sagt nicht, dass sie etwas finden kann. Um das zu wissen, machst du genau eine Sache kaputt, führst die Prüfung aus und siehst dir die Meldung an. Die Tabelle listet für jede Prüfung die kleinste Änderung und die Meldung, die im Lauf für dieses Kapitel wirklich kam. Mach jede Änderung gleich danach rückgängig.

| Prüfung | Änderung | Meldung |
|---|---|---|
| `validate.mjs` | in `tokens.json` wird `{color.brand.600}` zu `{color.brand.650}` | `semantic.color.action.primary: reference {color.brand.650}, which does not exist` |
| `build.mjs --check` | in `tokens.css` wird `#1f6f78` zu `#1f6f79` | `Generated files out of date (run npm run build:tokens):` und der Pfad von `tokens.css` |
| `usage.mjs` | in `button.css` wird `--color-action-primary` zu `--color-action-primay` | `components/button/button.css:28: --color-action-primay is not a token` |
| `fixed-colors.mjs` | in `button.css` wird `var(--color-action-primary)` zu `#1f6f78` | `components/button/button.css:28: hexadecimal color "#1f6f78" — use a semantic variable, e.g. var(--color-action-primary)` |
| `contrast.mjs` | im dunklen Theme geht `text.danger` zurück auf `{color.danger.600}` | `dark + default: text.danger on surface.default gives 3.70 to 1, threshold 4.50 (field error message)` |
| `check:i18n` | in `messages.ts` die italienische Zeile von `action.save` entfernen | `it: missing key "action.save"` |
| `check:i18n` | im Deutschen wird `'Speichern'` zu `'Speichern {n}'` | `de: different variables in "action.save" (en: {}, de: {n})` |
| `check:formats` | in `enterprise.tsx` eine Zeile mit `new Intl.NumberFormat('it-IT')` | `example-app/enterprise.tsx:1: Intl outside the formats module` und `fixed language code (for example "it-IT")` |
| `check:formats` | in `enterprise.tsx` eine Zeile mit `(5).toLocaleString()` | `example-app/enterprise.tsx:1: toLocaleString, toLocaleDateString or toLocaleTimeString outside the formats module` |
| `check:dates` | in `enterprise.tsx` eine Zeile mit `new Date('2026-03-29')` | `example-app/enterprise.tsx:1: new Date with a hand-written ISO date: use dateFromIsoDate` |
| `lint:css` | in `examples/button-tailwind.html` wird `bg-action-primary` zu `bg-blue-500` | `examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components` |
| `typecheck` | in `enterprise.tsx` wird `variant="primary"` zu `variant="main"` | `error TS2322: Type '"main"' is not assignable to type 'ButtonVariant \| undefined'` |

*Tabelle 17.3: Änderungen, um jede Prüfung zu testen, und die erwarteten Meldungen.*

Die Tests für Formate, Datumsangaben und Zeitzonen stehen nicht in der Tabelle: Ein fehlschlagender Test gibt `not ok` mit dem Namen des Falls aus und am Ende `fail 1`. Du testest sie, indem du die Funktion kaputt machst, nicht den Test.

Die Tabelle ist auch eine Art, die Meldungen zu lesen. Jede Zeile sagt, wo du hinsehen musst: ein Pfad mit Zeilennummer, ein Schlüssel, ein Rollenpaar. Der nächste Abschnitt liest die Meldung des letzten Tests im Kapitel vollständig.

### Ein Fehler, Zeile für Zeile gelesen

Der Assistent hat in einem Beispiel einen Button mit der Klasse `bg-blue-500` geschrieben. `npm run check` hält bei Schritt sieben an:

```text
Done in 88ms
1 class not allowed:
  examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components
```

- `Done in 88ms` ist Tailwind: Das Bauen des CSS hat geklappt. Der Fehler liegt nicht im gebauten CSS, sondern in der Datei, die es verwendet.
- `1 class not allowed` ist die Anzahl. Bei zehn Fehlern korrigierst du alle, bevor du die Prüfung erneut ausführst.
- `examples/button-tailwind.html:15` sind Datei und Zeile, relativ zum Versionsordner.
- `"bg-blue-500"` ist der gefundene Wert.
- `class that exists neither in the theme nor in the components` ist der Grund. Er sagt nicht, welche Klasse du verwenden sollst: Die suchst du im Theme (`styles/app.css`, `@theme`), ausgehend von der Rolle, hier `action.primary`, also `bg-action-primary`.

Eine falsche Korrektur ist, `blue-500` zum Theme hinzuzufügen: Damit wird der Fehler gültig. Eine andere ist, `bg-[#2563eb]` zu schreiben: Die Prüfung lehnt das als beliebigen Wert ab.

## Was fehlt

Vier Dinge, die eine Person im Review prüft und das System nicht:

- **Feste Größen im CSS der Komponenten.** Farben haben jetzt eine Prüfung, Größen nicht. Seit Kapitel 18 zählt `check:debts` die `px` gegen eine Obergrenze, aber kein Befehl prüft, dass jeder davon über einen Token oder eine schriftlich festgehaltene Ausnahme läuft.
- **Interaktionstests in `check`.** Die Datei `ComboBox.stories.tsx` enthält drei Storys mit einer `play`-Funktion. Das Repository hat keinen Test-Runner: `check` führt sie nicht aus, und die Szenen laufen nur, wenn jemand die Story im Katalog öffnet.
- **Die Barrierefreiheit aller Storys zusammen.** Das Panel Accessibility prüft die geöffnete Story. Kein Befehl öffnet sie alle.
- **Visuelle Tests.** Es gibt sie nicht. Das Repository hat keinen Bildvergleich, und kein Befehl fotografiert die Storys.

### Wann der Wechsel zu ESLint lohnt

Die Prüfungen des Repositorys sind Textsuchen ohne Abhängigkeiten: ein regulärer Ausdruck für `Intl`, einer für `new Date('…')`, einer für die Klassen. Sie funktionieren, haben aber zwei Schwächen. Sie lassen sich leicht umgehen (`const I = Intl; new I.NumberFormat()` wird nicht gefunden), und sie geben Fehlalarme bei einem Kommentar oder einem String. Ein Linter wie ESLint liest den Code als Syntaxbaum: Er weiß, was ein Aufruf ist, was ein Kommentar ist, woher ein Name kommt. Dieselben Regeln, als ESLint-Regeln geschrieben, sind viel schwerer zu umgehen und schlagen bei Kommentaren nicht an.

Der Preis ist eine Abhängigkeit mit ihren Plug-ins, eine Konfiguration, die gepflegt werden muss, und eigene Regeln, die in einer anderen Form zu schreiben sind. Das Signal für die Entscheidung ist praktisch: wenn Umgehungen oder Fehlalarme tatsächlich in der Tabelle des Abschnitts "Messen" auftauchen, nicht vorher. Heute ist das nicht passiert, und das Repository übernimmt ESLint nicht.

## Werte außerhalb der Token

Die Farbprüfung ist `tokens/fixed-colors.mjs`. Sie sucht drei Formen:

- eine hexadezimale Farbe wie `#1f6f78`;
- eine Farbfunktion wie `rgb(…)`, `hsl(…)` oder `oklch(…)`;
- im CSS einen Farbnamen als Wert einer Eigenschaft, etwa `color: white`.

`transparent` und `currentColor` sind erlaubt: Sie sind keine Markenfarben, und `button.css` verwendet `border: 1px solid transparent`, damit die Varianten mit und ohne Rahmen dieselbe Höhe haben. Die Prüfung hat keine Ausnahmeliste, weil heute keine nötig ist: In den Dateien von `components/`, `src/` und `example-app/` gibt es keine einzige von Hand geschriebene Farbe. Ein Farbname in einem Inline-Stil einer `.tsx`-Datei wird nicht gesucht: Das ist eine Grenze, die im Kommentar des Skripts genannt ist.

Bei den Größen sieht es anders aus. Das CSS der Komponenten hat 24 Werte in `px`, in sechs Dateien, und fast alle sind Linienstärken:

- 8 sind Rahmen von `1px`: Felder, Cards, Tabellen, Comboboxen, Buttons und das Kästchen des Kontrollkästchens;
- 10 sind der Fokusumriss und sein Abstand zum Element, `2px` und `2px`, in fünf Komponenten;
- 1 ist der `3px`-Balken der aktiven Option der `ComboBox`;
- 5 stecken im Kontrollkästchen: das Häkchen, gezeichnet mit zwei Rahmen von `2px`, der Strich des unbestimmten Zustands, `2px` hoch, und das für Screenreader versteckte Eingabefeld, `1px` breit und hoch.

Keiner davon ist ein Abstand oder eine Textgröße; die laufen schon über die Token. Die Zählung zeigt, worin die Entscheidung besteht: Entweder du fügst Token für die Linienstärke hinzu (zum Beispiel `border.width.default` und `focus.width`), und die Prüfung lehnt jedes `px` ab, oder du schreibst im Repository eine Ausnahmeliste, mit dem Grund für jede Ausnahme. Der erste Weg fügt Token hinzu, die zuerst vorgeschlagen werden, wie jeder Token. Der zweite lässt die Prüfung schwächer. Wir haben diese Entscheidung nicht selbst getroffen: Sie steht in der Tabelle der Entscheidungen.

## Kontrast

Der Kontrast aus Kapitel 2 ist eine Eigenschaft eines Farbpaars, und Kapitel 14 hat ihn für das dunkle Theme von Hand geprüft. Jetzt berechnet ihn `tokens/contrast.mjs`, ohne Abhängigkeiten, mit der Formel von WCAG 2.2. Das Skript tut drei Dinge:

- **Es berechnet die Paare, die die Komponenten wirklich verwenden.** Es sind neunzehn, in einer Liste am Anfang der Datei, jedes mit der Angabe, wo es vorkommt. Texte müssen 4,5:1 erreichen: Haupttext, sekundärer und gedämpfter Text, Fehlertext, weißer Text auf den vier Buttonfarben. Rahmen von Feldern, Fokus und die Form der Buttons müssen 3:1 erreichen.
- **Es wiederholt die Berechnung für jedes Theme und jede Marke.** Es gibt vier Kombinationen: hell und dunkel, Standardmarke und Marke 2. Wenn ein Theme und eine Marke dieselbe Rolle ersetzen, gewinnt das Theme, wie im Build.
- **Es nennt die bekannten Grenzen, statt sie zu verstecken.** Die Form der primären und der Danger-Buttons auf dem dunklen Hintergrund liegt in fünf Fällen unter 3:1 und stützt sich auf den Text: Regel 15 von `CLAUDE.md` sagt das. Die fünf Fälle sind eine genaue Liste, `KNOWN_LIMITS`: für jeden Fall Theme, Marke, die beiden Farben des Paars, der Grund und ein Minimum, das heutige Verhältnis. Das Skript gibt sie bei jedem Lauf aus und scheitert in drei Fällen: ein Paar unter der Schwelle, das nicht in der Liste steht; ein Paar aus der Liste, das unter sein Minimum fällt, mit einem Spielraum von 0,01 für die Rundung; ein Eintrag, der nicht mehr gebraucht wird, weil das Paar wieder über der Schwelle liegt, und dann sagt die Meldung, dass der Eintrag zu entfernen ist. Die Liste setzt eine Untergrenze: Eine Grenze kann sich nur verbessern, und wenn sie sich ganz verbessert, verlässt sie die Liste.

Die Zahlen stimmen, gerundet, mit denen überein, die in Kapitel 14 von Hand berechnet wurden: 2,28:1 für den primären Button beim Überfahren mit der Maus, 2,76 für Danger beim Überfahren mit der Maus, 2,42 für das Violett von Marke 2. Wenn sich ein Token ändert, kann die Tabelle in Kapitel 14 veralten; das Skript nicht.

Die Liste der Paare ist der Teil, den du aktuell halten musst: Eine Komponente, die zwei neue Rollen nebeneinandersetzt, fügt ein Paar hinzu. Anhang B hat eine Version desselben Skripts für alle, die ein Designsystem von Grund auf bauen, mit weniger Paaren und ohne die Formen der Buttons. Dies hier ist die Version des Repositorys.

## Interaktionstests

Eine `play`-Funktion ist eine Folge von Aktionen, etwa wie eine Person, die die Liste mit der Tastatur öffnet, gefolgt von Prüfungen. Kapitel 9 hat gezeigt, wie man das Panel Interactions liest. Der nächste Schritt ist, alle `play`-Funktionen mit einem einzigen Befehl in einem Testbrowser auszuführen. Dafür brauchst du einen Runner, etwa das Vitest-Addon, das das Repository heute nicht hat.

Kapitel 9 hat eine Grenze dieser Art zu testen gezeigt: Die Story der Combobox verwendet `userEvent.type`, und das simulierte Tippen erreicht React nur, wenn die Vorschauseite den Fokus hat. Das grundlegende Problem bleibt: Die Story besteht, wenn jemand sie im Katalog öffnet, und kein Befehl führt sie selbstständig aus.

## Visuelle Tests

Ein visueller Test macht ein Bild jeder Story und vergleicht es mit dem Bild der vorigen Version. Ändert sich ein Pixel, meldet der Test den Unterschied. Er schützt vor ungewollten Änderungen an Farbe, Abstand und Schrift: genau die Art Fehler, die ein KI-Assistent machen kann, ohne es zu bemerken.

Nichts davon gibt es im Repository. Die Entscheidungen, die vor dem Schreiben zu treffen sind:

- **Die feste Umgebung.** Betriebssystem, Browser und Schriften müssen immer dieselben sein, sonst sind die Pixelunterschiede Rauschen. Die Arbeit auf dem eigenen Rechner genügt nicht.
- **Wie viele Kombinationen.** Kapitel 14 zählt acht Kombinationen aus Theme, Marke und Dichte für jede Story, und mit den fünf Sprachen werden es vierzig. Der Katalog hat 61 Storys. Besser ist es, wenige Kombinationen zu wählen und den Grund zu nennen: hell und dunkel, Standardmarke und Marke 2, Englisch als Ausgangssprache und Deutsch wegen der Länge der Texte.
- **Einen gewollten Unterschied genehmigen.** Eine absichtliche Farbänderung lässt den Test scheitern. Du brauchst einen ausdrücklichen Schritt, um das neue Bild anzunehmen, und wer ihn macht, muss sagen können, warum.
- **Kosten und Alternativen.** Ein externer Dienst hat laufende Kosten und schickt die Bilder aus dem Repository hinaus. Ein eigenes Werkzeug hat Wartungskosten. Beide Wege fügen Abhängigkeiten hinzu.

## Barrierefreiheit

Das Panel Accessibility von Storybook verwendet axe, über das Addon `@storybook/addon-a11y`, das in `.storybook/main.ts` deklariert ist. Die Prüfung läuft auf jeder geöffneten Story. Sie hat keine Einstellung, die etwas scheitern lässt: Sie meldet, und das ist alles. Kein Befehl führt sie auf allen Storys zusammen aus: `npm run check` baut den Katalog, öffnet aber die Seiten nicht.

Regel 11 von `CLAUDE.md` sagt, dass das Panel frei von Verstößen bleiben muss. Für dieses Kapitel haben wir das einmal geprüft, mit einem vorläufigen Skript, das nicht im Repository liegt: Es öffnet die 61 Storys des gebauten Katalogs in einem Testbrowser und führt darauf axe 4.14.1 aus, die Version, die das Addon schon installiert hatte. Das Ergebnis waren 61 Storys und keine Verstöße. Das ist eine Momentaufnahme, keine Prüfung: Um eine zu werden, braucht sie einen Testbrowser im Repository, also eine neue Abhängigkeit, dieselbe wie der Runner für die `play`-Funktionen. Die beiden Entscheidungen triffst du besser zusammen.

Axe sieht die Regeln: ein Feld ohne Beschriftung, unzureichenden Kontrast bei Text, ein Icon ohne zugänglichen Namen. Den Rest sieht es nicht. Es weiß nicht, ob der Text eines Buttons klar ist, ob die Tab-Reihenfolge sinnvoll ist, ob die Ansage für den Screenreader das Richtige sagt. Deshalb gibt es drei Tests von Hand, für jede neue Ansicht:

- **Tastatur.** Verwende nur Tab, Umschalt+Tab, Eingabetaste, Leertaste und die Pfeiltasten. Jedes interaktive Element muss den Fokus bekommen, der Fokus muss sichtbar sein, und die Reihenfolge muss der Lesereihenfolge folgen.
- **Screenreader.** Hör dir den Namen jedes Buttons und jedes Felds an. Ein Button, der nur ein Icon hat, muss seine Aktion nennen.
- **Zoom auf 200 %.** Der Inhalt darf nicht abgeschnitten werden oder sich überlagern, und die Aktionen müssen erreichbar bleiben.

## Die Checkliste für das Review

Manche Dinge prüft kein Werkzeug: klare Texte, die Fokusreihenfolge, die Wahl der richtigen Komponente. Dafür brauchst du eine Person mit einer Liste vor sich. Die Checkliste hat zwei Teile, für eine Komponente und für eine Ansicht. Der zweite folgt den Mustern von `design-system/chapter-15/docs/enterprise-screens.md`. Jeder Punkt nennt in Klammern die Regel von `CLAUDE.md`, die er prüft.

**Für eine Komponente**

- [ ] Jede Farbe, jeder Abstand und jede Schrift ist eine semantische Variable (`var(--color-...)`, `var(--space-...)`), kein fester Wert, und keine Größe in `px` ist neu (Regeln 1 und 9).
- [ ] Die Komponente ist die des Systems: Buttons sind `Button` mit einer Variante, Felder sind `Input`, Auswahlen sind `ComboBox` oder `Checkbox` (Regeln 2 und 10).
- [ ] Keine Eigenschaft und keine Variante wurde hinzugefügt, ohne zu fragen (Regeln 3 und 10).
- [ ] Der Fokus ist mit der Tastatur sichtbar und wurde nicht entfernt (Regel 5).
- [ ] Jeder Button, der nur ein Icon hat, hat `aria-label`, übersetzt wie der Text (Regeln 5 und 12).
- [ ] Jede Variante und jeder Zustand hat eine Story (Regel 11).
- [ ] Der neue Text steht in einem Schlüssel von `messages.ts`, in den fünf Sprachen (Regel 12).
- [ ] Es gibt keine Bedingung auf Theme oder Marke und keine Variante `dark:` (Regel 13).
- [ ] Es gibt kein `Intl`, keinen von Hand geschriebenen Sprachcode und kein `new Date(text)` (Regel 17 und Abschnitt "Dates").
- [ ] Es gibt keinen Bildschirm-Breakpoint: Wenn sich die Komponente mit dem Platz ändert, verwendet sie eine Container Query (Abschnitt "Responsive").
- [ ] Eine neue Rolle neben einer anderen hat ihr Paar in `tokens/contrast.mjs` (Regel 15).
- [ ] Das Panel Accessibility meldet keine Verstöße (Regel 11).
- [ ] `npm run check` ist durchgelaufen, und das Ergebnis wurde berichtet ("How to work").

**Für eine Ansicht**

- [ ] Die Ansicht behandelt Laden, leer und Fehler, oder sie gibt an, welche Fälle sie nicht behandelt und warum (Regel 16).
- [ ] Sie verwendet nur Komponenten aus `src/`: Wenn eine Komponente fehlt (Paginierung, Ladeplatzhalter, Hinweis), wurde das gemeldet und die Komponente nicht gebaut (Regel 16).
- [ ] Ein einziger primärer Button, wenn möglich (Regel 4).
- [ ] Die Tab-Reihenfolge folgt der Lesereihenfolge, und die Massenaktionen sind mit der Tastatur erreichbar (Regel 5).
- [ ] Datumsangaben und Zahlen stehen im Format der Person, die die Anwendung nutzt (`useFormatters()`, die Komponente `DateText`), und gespeicherte Datumsangaben sind in ISO, mit dem deklarierten Typ (`IsoDate`, `IsoInstant`, `LocalDateTime`) (Regel 17 und Abschnitt "Dates").
- [ ] Eine Uhrzeit an einem anderen Ort zeigt den Namen der Zeitzone; eine Uhrzeit in der Zeitzone der Person nennt sie in der Beschriftung (Abschnitt "Time zones").
- [ ] Die im Browser schmaler gemachte Seite geht nicht kaputt, und die von Hand geschriebenen Media Queries verwenden die Breakpoints aus den Token (Abschnitt "Responsive").
- [ ] Ein Screenreader sagt das Ergebnis einer Aktion an, die die Liste verändert.

### Die Arbeit des Assistenten durchsehen

Du musst nicht alles mit derselben Aufmerksamkeit durchsehen. Fang dort an, wo der Assistent am häufigsten Fehler macht, in dieser Reihenfolge. Die Befehle laufen aus dem Ordner `design-system/chapter-15/`.

1. **Größen.** `check` findet Farben, aber keine Größen. Dieser Befehl listet jeden Wert in `px` oder `rem` im CSS und in den `.tsx`-Dateien auf:

   ```bash
   grep -rnE "[0-9.]+(px|rem)\b" components src example-app --include=*.css --include=*.tsx
   ```

   Heute gibt er nur 23 Zeilen aus, mit den 24 Linienstärken aus dem Abschnitt "Werte außerhalb der Token" (eine Zeile des Kontrollkästchens hat zwei). Jede zusätzliche Zeile musst du dir ansehen.
2. **Texte.** `check:i18n` sieht die Strings nicht, die in den Komponenten stehen. Dieser Befehl sucht Text zwischen zwei Tags und in den Attributen, die vorgelesen werden:

   ```bash
   grep -rnE ">[^<>{}]*[A-Za-zÀ-ù]{3,}[^<>{}]*<|(placeholder|title|aria-label|alt)=\"[^\"]+\"" src/ui example-app --include=*.tsx | grep -v "\.stories\.tsx"
   ```

   Heute findet er `example-app/main.tsx`, das zu den noch nicht umgestellten Dateien der Schuld `texts` in `docs/debts.md` gehört (Regel 12), und `example-app/error-examples.tsx`, das absichtliche Fehler für den Compiler enthält. Jede andere Datei in der Liste ist ein Text, der nach `messages.ts` gehört.
3. **Die Komponente.** Ein `div` mit `onClick` statt eines `button` besteht die Typen, den Build und die Stile: Du erkennst es nur beim Lesen. Eine Hilfe ist, die Klick-Handler aufzulisten, `grep -rn "onClick" src/ui example-app --include=*.tsx`, und dir das Element anzusehen, das jeden davon trägt. Nach `<div` in derselben Zeile zu suchen genügt nicht: Ein Element, das über mehrere Zeilen geschrieben ist, rutscht durch. Nicht alle Treffer sind Fehler: In der `ComboBox` folgt ein `li` mit `role="option"` und `onClick` dem Muster der Optionsliste, und die Tastatur behandelt das Feld.
4. **Storys.** Eine neue Variante ohne Story ist nicht fertig, und die Prüfung sagt das nicht.

Die beiden Suchbefehle sind keine Prüfungen: Sie finden Kandidaten, und die Entscheidung bleibt bei der Person.

### Ein zweites Review durch einen anderen Assistenten

Ein zweites Review kann ein anderer Assistent übernehmen, mit der Checkliste als Anweisung. Der Reviewer arbeitet in einer neuen Sitzung, ohne das Gespräch dessen, der den Code geschrieben hat: Sonst übernimmt er dessen Begründungen und neigt dazu, ihm recht zu geben. Wenn die beiden bei einem Punkt nicht übereinstimmen, entscheidet eine Person; und wie oft sie übereinstimmen, sagt etwas über die Checkliste, denn ein Punkt, bei dem zwei Reviews nie übereinstimmen, ist schlecht geschrieben. Der Prompt in `ai/example-prompts.md` verlangt eine Antwort Punkt für Punkt mit ja, nein oder nicht prüfbar, mit der Codezeile. Ein Assistent, der liest, korrigiert nicht: Die Liste muss danach eine Person lesen. Der Prompt hat keinen Zugriff auf deinen Browser, also bleiben die Punkte zur Tastatur nicht prüfbar, bis jemand sie ausprobiert.

## Wann die Prüfungen laufen

Die Prüfungen laufen zu drei Zeitpunkten, und jeder hat eine andere Aufgabe.

- **Während du arbeitest.** Du führst die Prüfung aus, die die angefasste Datei betrifft: `check:tokens` nach einem Token, `check:i18n` nach einem Text, `lint:css` nach einer Klasse. Das verhindert, dass sich Fehler anhäufen.
- **Vor dem Commit.** Das vollständige `npm run check`, einschließlich des Katalog-Builds, und die Prüfung der Verweise von `CLAUDE.md`. Die Datei `.githooks/pre-commit`, die später in diesem Kapitel beschrieben wird, erledigt das selbst.
- **In der Pipeline.** `.github/workflows/check.yml` führt die Prüfungen auf GitHub aus, bei jedem Pull Request und bei jedem Push auf `main`, mit sechs parallelen Jobs: die Prüfung der Verweise von `CLAUDE.md`; `npm ci` und `npm run check` in der aktiven Version, im Paket (Anhang B), noch einmal im Paket, aber unter Windows, wo sich npm und die Shell anders verhalten, und in der Anwendung (Anhang C); und bei Pull Requests die Prüfung der Commits, die die Prüfungen anfassen, die später in diesem Kapitel beschrieben wird. Die Datei ist klein, braucht keine Abhängigkeiten und läuft auf einer eigenen Maschine, sodass niemand sie überspringen kann. Die Jobs verwenden Node 22, die in `package.json` angegebene Mindestversion: So testet die Pipeline den strengsten Fall. Allein blockiert sie aber nichts: Sie markiert den Pull Request als fehlgeschlagen. Um den Merge zu verhindern, brauchst du eine Regel für den Branch `main` (ein *Ruleset* oder *Branch Protection* von GitHub), die die Jobs von `check.yml` verlangt, und die stellt die Person, der das Repository gehört, in den Einstellungen von Hand ein.

### Was sie kosten

Im Lauf für dieses Kapitel haben wir jeden Schritt einmal auf einem Entwicklungsrechner gemessen:

| Schritt | Zeit |
|---|---|
| `check:tokens` (fünf Befehle) | 0,3 s |
| `check:debts` | 0,2 s |
| `check:i18n` | 0,2 s |
| `check:formats` | 0,4 s |
| `check:dates` | 0,3 s |
| `check:timezones` | 0,3 s |
| `lint:css` | 0,5 s |
| `typecheck` | 0,6 s |
| `build:app` | 0,6 s |
| `build:storybook` | 2,1 s |

*Tabelle 17.4: gemessene Zeiten der Schritte von `npm run check`.*

Das ganze `npm run check` mit der Prüfung der Verweise (0,2 s) dauerte etwa 5,7 Sekunden. Die Zahlen ändern sich von Rechner zu Rechner, aber das Verhältnis bleibt: Der Katalog ist der langsamste Schritt, etwa zwei Fünftel der Gesamtzeit. Heute gibt es keinen Grund, einen Schritt zu überspringen. Wenn der Katalog wächst, kommt die Versuchung, und die Antwort bleibt dieselbe: Die langsamen Prüfungen bleiben in `check`. Wenn du sie wegen der Geschwindigkeit entfernst, überspringt sie zuerst, wer es eilig hat, also wer sie am meisten braucht.

### Die Prüfung vor dem Commit

Git kann vor jedem Commit ein Skript ausführen und den Commit anhalten, wenn das Skript scheitert. Die Datei ist `.githooks/pre-commit`, im Wurzelverzeichnis der Codebasis, und sie verwendet keine Pakete:

```sh
#!/bin/sh
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
node ai/check-rules.mjs
cd design-system/chapter-15
npm run check --silent
```

Die Datei liegt im Repository, aber Git verwendet sie erst, wenn du es ihm sagst. Du aktivierst sie einmal für jede Kopie des Repositorys, aus dem Wurzelverzeichnis der Codebasis:

```bash
git config core.hooksPath .githooks
```

Im Repository dieses Buchs, in dem die englische Codebasis in `translations/code/` liegt, führst du den Befehl stattdessen aus dem Wurzelverzeichnis des Repositorys aus: Die Hooks dort führen auch die englischen Prüfungen aus.

Drei Grenzen muss man nennen. Erstens: Wer den Aktivierungsbefehl nicht ausführt, hat die Prüfung nicht. Zweitens: `git commit --no-verify` überspringt sie. Drittens: Die Prüfung liest die Dateien so, wie sie im Ordner liegen, nicht nur die Änderungen, die zum Commit hinzugefügt wurden; eine Korrektur, die nicht im Commit ist, lässt sie also trotzdem bestehen. Deshalb hilft die Prüfung vor dem Commit der Person, die gerade arbeitet, ersetzt aber nicht die Pipeline, die genau die Commits prüft, die gepusht werden.

### Wer die Prüfungen anfasst

Eine geschwächte Prüfung ist der am schwersten sichtbare Fehler: `npm run check` bleibt grün, und niemand merkt, dass es weniger ansieht als vorher. `CLAUDE.md` sagt, dass ein Prüfskript, eine Schwelle oder eine Ausnahmeliste nicht ohne Nachfrage geändert wird, aber das ist eine Regel, keine Sperre. Um sie sichtbar zu machen, hat derselbe Ordner `.githooks/` eine zweite Datei, `commit-msg`, die Git ausführt, nachdem die Commit-Nachricht geschrieben wurde. Sie startet `ai/check-guards.mjs`: Wenn der Commit eines der Skripte aus der Liste von `CLAUDE.md` anfasst (die Skripte von `tokens/`, `styles/lint.mjs`, die Prüfungen für Texte, Formate, Datumsangaben und Schulden, die Tests, die Skripte `check-*.mjs` von `ai/` und die des Pakets und der Anwendung, die Hooks und den Workflow der Prüfungen), muss die Nachricht eine Zeile wie diese haben:

```text
Check-modified: die bekannte Grenze von action.primary verbessert sich auf 2,61, das Minimum steigt
```

Ohne die Zeile hält der Commit an. Dasselbe Skript läuft in der Pipeline, auf den Commits jedes Pull Requests, sodass auch auffällt, wer den Hook übersprungen hat. Die Zeile verhindert nichts: Auch ein Assistent kann sie schreiben. Und ein Pull Request kann das Skript selbst oder den Workflow ändern, der es ausführt: Deshalb müssen die Prüfdateien einer verantwortlichen Person anvertraut werden, die genehmigt. Die Zeile macht die Änderung für die Person sichtbar, die das Review macht, und darum geht es: Die Entscheidung bleibt bei einer Person, und Kapitel 18 sagt, bei welcher, mit `CODEOWNERS`.

**Der Assistent führt die Prüfungen selbst aus, bevor er sagt, dass er fertig ist.** Er berichtet das Ergebnis, auch wenn es grün ist. Diese Regel kommt in `CLAUDE.md` hinzu, und sie steht im Abschnitt "Regeln für die KI" später in diesem Kapitel. Der Assistent verwendet `--no-verify` nicht: Eine Prüfung zu überspringen ist, als würde man sie abschalten.

## Wenn eine Prüfung scheitert

Bevor du etwas anfasst, lies die ganze Meldung. Nicht alle Prüfungen sagen dasselbe:

| Prüfung | Was die Meldung sagt |
|---|---|
| `validate.mjs` | den Pfad des Tokens und das Problem |
| `build.mjs --check` | welche generierte Datei nicht übereinstimmt, und den auszuführenden Befehl |
| `usage.mjs`, `fixed-colors.mjs`, `lint:css` | Datei, Zeile und gefundenen Wert; `fixed-colors.mjs` und `lint:css` auch den Grund |
| `contrast.mjs` | die Kombination aus Theme und Marke, das Paar, das Verhältnis, die Schwelle und wo das Paar vorkommt |
| `check:i18n` | Sprache und Schlüssel, ohne die Zeile |
| `check:formats`, `check:dates` | Datei, Zeile und den Namen der Regel, mit einem allgemeinen Hinweis am Ende |
| die Tests `*.test.mjs` | den Namen des Falls, den erwarteten und den erhaltenen Wert |
| `typecheck` | Datei, Zeile, Spalte, den erwarteten und den gefundenen Typ |

*Tabelle 17.5: was die Meldung jeder Prüfung sagt.*

Die Prüfung, die scheitert, hat fast immer recht. Die Korrektur gehört in die Quelle, nie in die generierte Datei:

- `tokens.css` passt nicht zu `tokens.json`: Du änderst `tokens.css` nicht. Du führst `npm run build:tokens` aus, nachdem du das JSON korrigiert hast, und danach `npm run check`.
- `contrast.mjs` meldet ein Paar: Du korrigierst die Rolle im Theme oder in der Marke, nicht die Komponente. Wenn kein primitiver Token passt, schlägst du einen neuen vor.
- `lint:css` meldet `dist/app.css is missing`: Du führst `npm run build:css` aus, weil die Prüfung das gebaute CSS liest.
- Eine Tailwind-Klasse existiert nicht: Du suchst den richtigen Namen im Theme oder meldest, dass das Theme ihn nicht hat.
- `check:formats` meldet `Intl` in einer Seite: Du fügst die Seite nicht zu den erlaubten Dateien hinzu. Du verwendest `useFormatters()`, und wenn die Funktion, die du brauchst, nicht da ist, meldest du das.

Es gibt Fälle, in denen die Prüfung falsch liegt: eine Regel, die einen legitimen Fall meldet, oder eine Datei, die nicht gelesen werden sollte. Dann betrifft die Änderung die Prüfung, und darüber entscheidet eine Person, nicht der Assistent. `CLAUDE.md` sagt das: Eine Prüfung, eine ihrer Schwellen oder eine ihrer Ausnahmelisten wird nicht ohne Nachfrage geändert. Für `contrast.mjs` gilt das auch für die Liste der bekannten Grenzen. Du schaltest keine Prüfung ab, um eine Änderung durchzulassen, auch nicht ein einziges Mal.

## Messen

Wie viele Fehler findet jede Prüfung im Lauf der Zeit? Der Befehl schreibt das Ergebnis auf den Bildschirm, mehr nicht. Um es zu messen, brauchst du einen Ort, an dem du die Ergebnisse notierst. Das einfachste Format ist eine Tabelle in einer Datei, eine Zeile für jeden gefundenen Fehler:

| Datum | Anfrage | Fehler | Gefunden von | Fehlende Regel oder Prüfung |
|---|---|---|---|---|
| 2026-12-14 | "füge einen Button hinzu, um die Bestellung zu bestätigen" | `bg-blue-500` in einem Beispiel | `lint:css` | — |
| 2026-12-14 | dieselbe | Text "Bestätigen" in die Komponente geschrieben | Review | Prüfung der Texte in `.tsx`-Dateien |

*Tabelle 17.6: Format eines Protokolls der gefundenen Fehler.*

Die beiden Zeilen sind ein Beispiel für das Format, keine erfassten Fehler. Die Anfragen in `ai/test-requests.md` aus Kapitel 16 sind ein guter Ausgangspunkt: Es sind zehn, immer dieselben, und sie lassen sich nach jeder Änderung an Regeln oder Prüfungen wiederholen. Es gelten die Bedingungen, die in der Datei stehen: mindestens fünf Wiederholungen pro Anfrage, Modell und Version notiert, Kriterien im Voraus festgelegt und eine Schwelle, ab der eine Verschlechterung eine Regression ist.

Zwei Dinge lohnt es sich zu messen. Erstens: welche Fehler es bis ins Review schaffen, also die Zeilen mit "Review" in der vierten Spalte. Ein Fehler, der `check` entgeht und den eine Person findet, ist der Beweis, dass eine Regel oder eine Prüfung fehlt, und die fünfte Spalte sagt, welche. Zweitens: welche Prüfungen nie anschlagen. Eine Prüfung, die monatelang nichts findet, kann gut gemacht sein oder an der falschen Stelle suchen. Die Tabelle "Kaputt machen und zusehen" hilft, die beiden Fälle zu unterscheiden.

## Die offenen Entscheidungen

Drei Dinge fehlen, weil sie auf eine Entscheidung warten, nicht weil niemand sie geschrieben hat. Keine der drei wird ohne eine Person getroffen.

| Entscheidung | Was du gewinnst | Was es kostet | Abhängigkeit | Alternative |
|---|---|---|---|---|
| Feste Größen im CSS | jedes `px` läuft über einen Token oder eine schriftliche Ausnahme | Token für die Linienstärke, die vorzuschlagen sind, oder eine Ausnahmeliste, die zu pflegen ist | keine | weiter mit dem Suchbefehl und dem Review |
| Runner für die `play`-Funktionen und für axe auf allen Storys | die drei Storys der `ComboBox` und die Barrierefreiheit aller Storys kommen in `check` | ein Testbrowser, der zu installieren ist; ein langsameres `check` | ja, zum Beispiel das Vitest-Addon mit seinem Browser | die Storys von Hand öffnen, wie heute |
| Visuelle Tests | ungewollte Änderungen am Aussehen werden sichtbar | feste Umgebung, Referenzbilder, die zu genehmigen sind, Wartung | ja: ein Vergleichswerkzeug oder ein externer Dienst | die Checkliste und der von Hand geöffnete Katalog |

*Tabelle 17.7: offene Entscheidungen zu den Prüfungen, mit Nutzen und Kosten.*

Die CI-Pipeline steht nicht in der Tabelle, weil es sie gibt: `.github/workflows/check.yml` führt die Prüfungen bei jedem Pull Request aus, wie der Abschnitt "Wann die Prüfungen laufen" beschreibt. Es bleibt nur eine Aktion, und sie liegt nicht im Repository: die Regel für den Branch `main`, die die Jobs verpflichtend macht und auf GitHub eingestellt wird.

## Regeln für die KI

Drei Änderungen an den Dateien für den Assistenten.

**In `CLAUDE.md`** steht im Abschnitt "How to work" der Punkt dieses Kapitels: Bevor eine Arbeit abgeschlossen wird, die Code anfasst, `npm run check` aus dem Ordner `design-system/chapter-15/` ausführen, das Ergebnis berichten, auch wenn es grün ist, die Quelle korrigieren, wenn eine Prüfung scheitert, und kein Prüfskript, keine seiner Schwellen und keine seiner Ausnahmelisten ohne Nachfrage ändern. Die neuen Skripte liegen in `tokens/`, das schon in der Liste steht. Der Punkt sagt auch, dass die Prüfung vor dem Commit nicht mit `--no-verify` übersprungen wird.

**Ebenfalls in `CLAUDE.md`** nennen die Regeln 1 und 15 ihre Prüfung: `tokens/fixed-colors.mjs` für die Farben, `tokens/contrast.mjs` für den Kontrast, mit der Liste der bekannten Grenzen, die nicht ohne Nachfrage geändert wird.

**In `ai/example-prompts.md`** steht der Prompt für das Review: Er folgt der Checkliste und verlangt eine Liste ohne Änderungen, mit einer Zeile pro Punkt.

## Das Repository nach diesem Kapitel

Diese Dateien ändern sich:

- `design-system/chapter-15/tokens/fixed-colors.mjs` und `tokens/contrast.mjs`, neu;
- `design-system/chapter-15/package.json`: `check:tokens` führt die beiden Skripte nach `usage.mjs` aus (der Schritt `check:debts`, der die zehn Schritte von `check` vervollständigt, gehört zu Kapitel 18);
- `.githooks/pre-commit` und `.githooks/commit-msg`, neu, im Wurzelverzeichnis, mit `ai/check-guards.mjs`;
- `.github/workflows/check.yml`, neu: die Prüfungen bei jedem Pull Request und auf `main`;
- `CLAUDE.md`: der Punkt zum Ausführen von `check` und zu `--no-verify` und der Name der Prüfung in den Regeln 1 und 15;
- `design-system/README.md`: Es sagt, dass das Kapitel keinen eigenen Ordner hat und dass seine beiden Skripte in Version 15 liegen;
- der Text von Anhang B: Er sagt, dass der Referenzordner jetzt das Kontrastskript hat.

Die Komponenten, die Token und die Storys ändern sich nicht. Alle aufgeführten Prüfungen, einschließlich derer aus den Kapiteln 11–13, liegen in `design-system/chapter-15/`; die Prüfung der Verweise liegt in `ai/`.

## Ausprobieren

Führe aus dem Ordner `design-system/chapter-15/` den Befehl `npm run check` aus. Das erwartete Ergebnis ist dieses:

- `tokens.json`: `52 valid tokens`, mit aktuellen generierten Dateien;
- `Colors: no color written by hand in components and pages`;
- die fünf bekannten Grenzen des Kontrasts, alle im dunklen Theme, und danach `Contrast: 76 pairs in 4 theme and brand combinations, none below the threshold outside the known limits`;
- `check:debts` scheitert nicht und gibt drei Warnungen aus, eine für jede der Schulden `texts`, `contrast` und `px`: `warning: texts: no date in "Due": the system owner decides it`, und dasselbe für die anderen beiden, und danach `Debts: 3 declared in docs/debts.md; px: 24 out of a cap of 24.`. Keine der drei hat bisher ein Datum; Kapitel 18 erklärt, warum die Warnung erwartet ist;
- `Translations: 60 keys, 5 languages, no problems`;
- `Formats: no use of Intl or of language codes outside the formats module`, und die Formattests mit `fail 0`;
- `Dates: no direct use that shifts the day and no hand-written offset`, und die Tests für Datumsangaben und Zeitzonen mit `fail 0`;
- `Utilities: all classes exist, no arbitrary values or numeric scale`;
- `tsc` ohne Meldungen;
- der Build der Anwendung endet mit `✓ built in` und der Zeit, der Build des Katalogs mit `Storybook build completed successfully`. Dazwischen erscheint die Storybook-Warnung zu TypeScript 7, die in Kapitel 9 beschrieben ist: Sie ist erwartet und kein Fehler.

Versuche dann, eine Prüfung kaputt zu machen, um zu sehen, dass sie anschlägt. Ändere in `examples/button-tailwind.html` `bg-action-primary` in `bg-blue-500`, führe `npm run lint:css` aus und erwarte diesen Fehler:

```text
examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components
```

Setze die Klasse wieder auf den alten Wert. Wähle dann eine andere Zeile der Tabelle "Kaputt machen und zusehen" und wiederhole das.

Führe aus dem Wurzelverzeichnis der Codebasis `node ai/check-rules.mjs` aus: Es muss sagen, dass alle Verweise von `CLAUDE.md` existieren. Führe zum Schluss `sh .githooks/pre-commit` aus (unter Windows aus Git Bash): Es muss dasselbe tun und ohne Fehler enden.

## Häufige Fragen

**Wenn `check` durchläuft, ist die Arbeit dann fertig?**
Nein. `check` sieht weder die Barrierefreiheit zur Laufzeit noch die `play`-Funktionen, das Aussehen oder die Texte, die direkt in den Komponenten stehen; bei den festen Größen zählt es die `px` gegen eine Obergrenze (Kapitel 18), prüft aber nicht, dass jeder davon über einen Token läuft. Es läuft durch, und die Checkliste bleibt nötig.

**Warum besteht der Kontrast, wenn fünf Paare unter der Schwelle liegen?**
Weil diese fünf dokumentierte Grenzen sind: die Form des Buttons auf dem dunklen Hintergrund, die sich auf den weißen Text stützt. Das Skript gibt sie bei jedem Lauf aus, damit niemand sie vergisst, und scheitert, wenn eine unter ihr Minimum fällt oder nicht mehr gebraucht wird. Sie zu beheben heißt, hellere Farben für das dunkle Theme zu wählen: ein Grün für den primären Button, ein Rot für Danger und ein Violett für Marke 2. Das sind neue primitive Token, die vorzuschlagen sind.

**Warum fügst du den visuellen Test nicht gleich hinzu?**
Weil er eine neue Abhängigkeit braucht, und das Repository fügt keine ohne Bestätigung hinzu. Er braucht außerdem eine feste Umgebung und eine Entscheidung, wie viele Kombinationen fotografiert werden.

**Warum scheitert eine Prüfung, wenn der Code richtig aussieht?**
Weil die Prüfung auf die Form achtet, nicht auf die Absicht. `dark:bg-surface-subtle` sieht korrekt aus, aber die Regel lehnt es ab, weil das Theme die Rollen schon ändert.

**Wer entscheidet, wann eine Prüfung geändert wird?**
Eine Person. Die Prüfung ist eine Regel des Projekts, und wer sie ändert, ändert die Qualität von allem, was danach kommt.

## Zusammenfassung

Die Verifikation hat drei Ebenen. Die erste sind die automatischen Prüfungen von `npm run check`: Token, von Hand geschriebene Farben, Kontrast pro Theme und Marke, dokumentierte Schulden, Übersetzungen, Formate, Datumsangaben, Zeitzonen, Klassen, Typen und Builds, in etwa fünf Sekunden. Die Prüfung vor dem Commit führt sie selbst aus, lässt sich aber überspringen; die Pipeline auf GitHub wiederholt sie bei jedem Pull Request, und die lässt sich nicht überspringen. Die zweite sind die Werkzeuge, die es gibt, die aber nicht zu `check` gehören, etwa das Panel für Barrierefreiheit, die `play`-Funktionen und die Prüfung der Verweise von `CLAUDE.md`. Die dritte ist die Person, die mit der Checkliste liest, unterstützt von zwei Suchbefehlen. Eine Prüfung testest du, indem du etwas kaputt machst, und ihre Meldungen liest du vollständig. Was fehlt, also feste Größen, visuelle Tests und das automatische Ausführen der `play`-Funktionen und von axe, ist als offene Arbeit angegeben, mit der Entscheidung, auf die es wartet.

## Häufige Fehler

- **Die Token-Prüfung scheitert nach einer Änderung an `tokens.json`.** Die generierte Datei ist veraltet. Führe `npm run build:tokens` aus, danach `npm run check`.
- **Der Kontrast scheitert nach einer neuen Marke.** Die Markenfarbe besteht in einer der vier Kombinationen nicht, oft im dunklen Theme. Du wählst einen anderen primitiven Token für die Marke; du fügst das Paar nicht ohne Nachfrage zu den bekannten Grenzen hinzu.
- **`lint:css` findet die Klassen nicht, die du gerade hinzugefügt hast.** Die Prüfung liest `dist/app.css`. Führe `npm run build:css` oder den vollständigen Befehl aus.
- **Der Katalog baut nicht, die Anwendung schon.** Eine Story übergibt eine Eigenschaft, die die Komponente nicht akzeptiert. Korrigiere die Story, nicht die Komponente.
- **Ein Interaktionstest zeigt FAIL nur im Katalog.** Die `play`-Funktion läuft nicht in `check`. Das Problem liegt in der Story oder in der Komponente, nicht im Befehl.
- **Der Commit geht ohne Prüfungen durch.** Die Prüfung vor dem Commit ist in dieser Kopie des Repositorys nicht aktiv. Führe `git config core.hooksPath .githooks` aus.
- **Der Commit hält an mit "the commit modifies 1 check files".** Der Commit fasst ein Prüfskript an, und die Nachricht hat keine Zeile `Check-modified:`. Wenn die Änderung verlangt war, füge der Nachricht die Zeile mit dem Grund hinzu; wenn nicht, nimm sie aus dem Commit heraus und frag nach.
- **Der Pull Request ist rot, lässt sich aber trotzdem mergen.** Es fehlt die Regel für den Branch `main`, die die Jobs von `check.yml` verlangt: Du stellst sie in den Einstellungen des Repositorys auf GitHub ein.
- **Die Prüfung sagt, alles sei in Ordnung, aber ein Button ist falsch.** Die Prüfung sieht das Aussehen nicht. Du brauchst die Checkliste.

## Kontrollfragen

- [ ] `npm run check` endet aus dem Ordner `design-system/chapter-15/` ohne Fehler.
- [ ] `fixed-colors.mjs` und `contrast.mjs` sind innerhalb von `check:tokens` durchgelaufen, und es wurden fünf bekannte Grenzen ausgegeben.
- [ ] Jede in der Tabelle aufgeführte Prüfung wurde ausgeführt, oder die Zeile sagt, dass es sie nicht gibt.
- [ ] Mindestens eine Zeile der Tabelle "Kaputt machen und zusehen" wurde ausprobiert, und die Meldung war die erwartete.
- [ ] `node ai/check-rules.mjs` läuft aus dem Wurzelverzeichnis der Codebasis durch.
- [ ] `sh .githooks/pre-commit` endet ohne Fehler.
- [ ] Auf GitHub ist der letzte Lauf von `check.yml` grün, und eine Regel für den Branch `main` verlangt ihn.
- [ ] Die Checkliste wurde auf eine Ansicht angewandt, und jeder Punkt hat ein Ja, ein Nein oder ein Nicht prüfbar.

## Übung

Wähle eine Ansicht der aktiven Version, zum Beispiel die Listenansicht von `example-app/enterprise.tsx`. Wende die Checkliste für das Review Punkt für Punkt an. Schreib für jeden Punkt mit "nein" die Codezeile auf und die Prüfung, die den Fehler hätte finden sollen. Wenn keine Prüfung ihn findet, hast du eine Lücke gefunden: Notiere sie in der Tabelle des Abschnitts "Messen", ohne die Prüfung zu korrigieren.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *Accessibility tests* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Vitest addon* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
- *githooks*, mit `pre-commit`, `commit-msg` und `core.hooksPath` (Git), `https://git-scm.com/docs/githooks`.
- *About rulesets* und *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` und `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
