<!--
Niveau: Experte
Abhängigkeiten: Kapitel 2, 16 und 17, Anhänge A und B
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 18: Weiterentwicklung

**Niveau: Experte.** Am Ende dieses Kapitels weißt du, wie du das Designsystem änderst, ohne die Anwendungen kaputt zu machen: wie du hinzufügst, umbenennst, zurückziehst, Bescheid gibst und festlegst, wer genehmigt.

Ein Designsystem ist nie fertig. Eine Markenfarbe ändert sich, eine Komponente entsteht, die niemand vorgesehen hatte, ein am Anfang gewählter Name passt nicht mehr, eine neue Version eines Werkzeugs erscheint, von dem das System abhängt. Jede Änderung trifft Anwendungen, die man vom Repository des Systems aus nicht sieht, und manche dieser Anwendungen aktualisiert monatelang niemand.

Dies ist vor allem ein Kapitel über Methode. Es fügt keine Komponenten oder Token hinzu und ändert nicht die aktive Version des Designsystems, die `design-system/chapter-15/` bleibt. Es erklärt, wie man ändert, ohne kaputt zu machen: wie man hinzufügt, wie man umbenennt, wie man zurückzieht, wie man allen Bescheid gibt, die das System verwenden, und wer entscheidet, was hineinkommt.

Das Kapitel hat keine neuen Komponenten, also legt es in `design-system/` keinen Ordner chapter-18 an: Das sagt auch `design-system/README.md`, und ebenso der folgende Text. Stattdessen fügt es der aktiven Version drei Prüfungen hinzu, damit die Regeln für Änderungen, die sich prüfen lassen, nicht auf dem Papier bleiben: das Lesen von `$deprecated` in `tokens/validate.mjs` und in `tokens/usage.mjs` und die Datei der dokumentierten Schulden, `docs/debts.md`, mit ihrer Prüfung. Die konkreten Regeln für Änderungen stehen schon an anderer Stelle, im Repository und in Anhang B. Hier werden sie mit ihrem Namen und ihrem Grund genannt, ohne sie zu kopieren.

## Einzulösende Versprechen

Andere Kapitel haben auf dieses verwiesen:

- Kapitel 2: wie man einen Token umbenennt, ohne die Ansichten kaputt zu machen, die ihn verwenden. Kapitel 2 sagt, dass Umbenennen die Änderung ist, die die meisten Ansichten kaputt macht, und dass es in drei Schritten geschehen muss. Der Abschnitt "Drei Schritte" später in diesem Kapitel ist die Fortsetzung.
- Anhang A: die Verwendung von `$deprecated`, dem Feld des Standards, das einen Token kennzeichnet, der nicht mehr verwendet werden soll.
- Anhang B: Versionen, Changelog und Wartung. Der Anhang gibt die Schritte vor; dieses Kapitel sagt, warum es diese sind.

## Was Kaputtmachen bedeutet

Ein Designsystem hat einen Vertrag: die Menge der Namen und Verhaltensweisen, auf die sich die Anwendungen verlassen. Im Repository des Buchs besteht der Vertrag aus diesen Teilen:

- den Namen der Token, die zu CSS-Variablen werden: `semantic.color.action.primary` ist `--color-action-primary` und wird in jeder Komponente und jeder Seite verwendet;
- den Namen der Komponentenklassen und ihrer Varianten, etwa `button--danger`;
- den Eigenschaften und Varianten der React-Komponenten: Der Typ von `Button` ist ein Vertrag, wie Regel 10 von `CLAUDE.md` sagt;
- den Textschlüsseln wie `action.save`, die sich die Sprachen teilen;
- den Tailwind-Utility-Klassen, die das Theme bereitstellt, etwa `bg-action-primary`.

Eine Änderung fällt in eine von drei Familien. Anhang B listet sie mit einem Beispiel dafür auf, wie sich die Versionsnummer ändert; hier zählt die Unterscheidung:

- **fügt hinzu**: ein neuer Token, eine neue Variante oder Komponente. Wer das System verwendet, muss nichts ändern;
- **behebt**: ein Fehler, der den Vertrag nicht berührt, etwa ein Tippfehler oder ein Fokus, der nicht zu sehen war;
- **bricht**: ein entfernter oder umbenannter Name, eine Eigenschaft, die es nicht mehr gibt, ein geänderter Standardwert.

Die dritte Familie ist die, mit der du vorsichtig umgehen musst, aber die Grenze ist nicht immer scharf. Eine Farbe, die ihren Wert ändert, berührt niemandes Code: Es ist eine sichtbare Änderung, aber sie berührt den Vertrag nicht. Wer visuelle Tests hat, sieht den Unterschied allerdings in jeder Ansicht. Es gibt nur einen Fall, in dem eine Farbänderung unbestreitbar etwas kaputt macht: wenn sie ein Paar unter den Mindestkontrast drückt, weil sie damit einen Text oder einen Rahmen unlesbar macht. Dieser Fall erreicht die Anwendungen nicht, denn `tokens/contrast.mjs` hält ihn vor dem Build an. Alle anderen Farbänderungen trägt das Buch, wie Anhang B, als Ergänzungen in den Changelog ein und hebt sie deutlich hervor; eine andere Organisation kann das anders entscheiden. Das ist keine technische Regel: Es ist eine Entscheidung, die einmal in einem Dokument festgehalten wird, das sich nicht mit jeder Version ändert, und die jedes Mal angewandt wird (siehe "Versionen und Changelog").

### Wer den Bruch bemerkt

Ein Bruch wird an verschiedenen Orten entdeckt, und je weiter weg der Ort, desto mehr kostet er.

Im Referenz-Repository fangen die Prüfungen von `npm run check` viele Brüche vor dem Commit ab. Als Erstes hält, wenn eine Rolle entfernt wird, `tokens/validate.mjs` an: Wenn ein Theme oder eine Marke diese Rolle noch ersetzt, stoppt die Validierung vor dem Build. Innerhalb von `check:tokens` gibt es außerdem `tokens/fixed-colors.mjs`, das von Hand geschriebene Farben findet, und `tokens/contrast.mjs`, das den Kontrast neu berechnet, wenn eine Rolle ihren Wert ändert. Der TypeScript-Compiler (`npm run typecheck`) meldet eine aus einer Komponente entfernte Eigenschaft. `tokens/usage.mjs` meldet eine CSS-Variable, die es in den Komponenten nicht mehr gibt: Der Browser allein würde die Regel stillschweigend ignorieren, wie der Kommentar des Skripts erklärt. `styles/lint.mjs` (`npm run lint:css`) meldet eine Tailwind-Klasse, die das Theme nicht hat. `src/i18n/check.mjs` (`npm run check:i18n`) meldet einen Textschlüssel, der in einer Sprache fehlt. Diese Prüfungen laufen nur innerhalb des Repositorys des Systems.

In den Anwendungen kommt der Bruch später an: bei einem Build, bei einem visuellen Test, falls es einen gibt, oder über eine Person, die die Anwendung nutzt. Deshalb ist der erste Punkt des Verfahrens nicht technisch, sondern eine Ankündigung, und der Abschnitt über inkompatible Änderungen behandelt sie. Kapitel 17 listet auf, was das System noch nicht prüft.

Im Buch sind Versionen Ordner `chapter-NN`. In einem echten Projekt sind es Versionsnummern, und die Nummer sagt allen, die das Paket verwenden, worauf sie sich einstellen müssen, wie Anhang B erklärt.

## Hinzufügen

Hinzufügen ist die häufigste und die am wenigsten gefährliche Änderung, sofern sie an der richtigen Stelle geschieht.

- **Ein neuer Token.** Du folgst dem Verfahren "Der fehlende Token" aus Kapitel 2: zuerst der primitive Token, dann die semantische Rolle, die ihn verwendet, dann die Dokumentation. Im Repository wird er nur in `tokens/tokens.json` hinzugefügt, mit der `$description`, und mit `npm run build:tokens` neu generiert. Die generierten Dateien werden nicht von Hand angefasst, wie der Abschnitt "Sources of truth" von `CLAUDE.md` sagt.
- **Eine neue Variante oder Eigenschaft.** Sie wird zu einem Typ: Ein String, den der Typ nicht erlaubt, kompiliert nicht. Auch die Story muss hinzukommen, denn eine Variante ohne Story ist nicht fertig (Regel 11).
- **Eine neue Komponente.** Die Regel für die Aufnahme ins System steht in "What goes into the design system" von `CLAUDE.md`: Eine Struktur wird zur Komponente, wenn sie in drei Ansichten mit demselben Verhalten vorkommt. Bis dahin bleibt sie in der Seite, die sie verwendet, gebaut aus den vorhandenen Komponenten. Der Referenzfall ist das Kontrollkästchen aus Kapitel 15: Die Listenseite brauchte es, die Komponente fehlte, und wir haben sie nach Bestätigung hinzugefügt, wie Regel 10 verlangt. Es ist eine erklärte Ausnahme von der Drei-Ansichten-Regel: Ein Grundelement wie das Kontrollkästchen lässt sich nicht in der Seite aus den vorhandenen Komponenten bauen, und es in jeder Ansicht neu zu bauen wäre schlimmer, als es hinzuzufügen.
- **Nein sagen.** Eine Anfrage kann eine Ausnahme sein, keine neue Rolle. Eine Ausnahme, die aus einer einzigen Ansicht entsteht, mit einem Bedarf, der sich nicht wiederholt, verdient keinen Token. Sie wird in der Seite gelöst, mit einem Kommentar, der sagt, warum und bis wann (siehe den Abschnitt "Ausnahmen" später in diesem Kapitel).

## Umbenennen und zurückziehen

Umbenennen und Zurückziehen sind die Änderungen, die etwas kaputt machen. Sie haben ein einziges Verfahren, und der Grund ist, dass sich ein verwendeter Name nicht in einem Durchgang ändern lässt, ohne dass irgendjemand irgendwo es zu spät bemerkt.

### Drei Schritte

Das Verfahren hat drei Schritte, wie Kapitel 2 erklärt und Anhang B wiederholt:

![Drei Kästen in einer Reihe: den neuen Namen neben dem alten hinzufügen, die Ansichten migrieren, den alten erst entfernen, wenn ihn niemand mehr verwendet](images/18-01-three-step-rename.svg)

*Abbildung 18.1: Umbenennen in drei Schritten. Der alte Name wird erst entfernt, wenn die Suche keine Verwendungen mehr findet.*

1. **Den neuen hinzufügen.** Der neue Token oder die neue Eigenschaft kommt neben den alten, mit demselben Wert in jedem Theme und mit jeder Marke. Nichts geht kaputt: Die Ansichten verwenden weiter den alten Namen. Bei einem Token hat "derselbe Wert" eine Falle, die der Abschnitt "Der alte Name in Themes und Marken" erklärt.
2. **Migrieren.** Die Ansichten wechseln zum neuen Namen, eine nach der anderen oder mit einer wiederholten Änderung, wie im Abschnitt "Automatisierte Änderungen für wiederholte Änderungen" beschrieben. Während dieses Schritts gibt es den alten und den neuen Namen gleichzeitig.
3. **Den alten entfernen.** Erst wenn die Suche keine Verwendungen mehr findet und die Anwendungen umgestellt sind, wird der alte Name entfernt, und die Version, die ihn entfernt, ist eine inkompatible Version (Breaking Change).

Der dritte Schritt geschieht nicht im selben Commit wie der erste. Die drei Schritte zusammenzulegen ist der häufigste Fehler bei diesem Verfahren, denn damit verschwindet jede Möglichkeit, eine vergessene Verwendung zu bemerken.

### Der alte Name in Themes und Marken

Der erste Schritt scheint der einfachste: Du kopierst den Token unter dem neuen Namen. In diesem System genügt das nicht, weil eine Rolle für jedes Theme und jede Marke einen Wert hat.

Nimm eine Rolle namens `action.main`, die du in `action.primary` umbenennen willst. Marke 2 ersetzt die Rolle: Nach der Umbenennung ersetzt der Eintrag in `brands` `action.primary`, und der Build schreibt die violette Farbe nur für `--color-action-primary`. Der alte Name bleibt beim Grün der Basis. Jede noch nicht migrierte Ansicht verliert die Markenfarbe, und zwar genau in dem Schritt, in dem "nichts kaputt geht".

Den alten Namen auf den neuen zeigen zu lassen, mit `"$value": "{semantic.color.action.primary}"`, hilft nur teilweise. Die Validierung akzeptiert es, und der Build schreibt `--color-action-main: var(--color-action-primary)`. Aber der Browser löst eine Variable nur einmal auf, in dem Element, in dem sie deklariert ist, und die Kindelemente erben den schon berechneten Wert. Wir haben das in einer Testseite mit derselben CSS-Regel ausprobiert: Mit `data-brand` auf dem Element `html` folgt der alte Name der Marke; mit `data-brand` auf einem Container, wie es die Storybook-Story macht (der Wrapper in `.storybook/preview.tsx`) und wie es Seiten mit einer verschachtelten Marke machen, bleibt er grün.

Die Regel, die funktioniert, ist diese: Während der Migration ersetzt jedes Theme und jede Marke, die den neuen Namen ersetzen, auch den alten, mit demselben primitiven Token. Der Eintrag `brand-2` hat zwei zusätzliche Zeilen, solange der alte Name existiert, und verliert sie im dritten Schritt. `tokens/validate.mjs` prüft das, unter einer Bedingung: dass der alte Name mit `$deprecated` gekennzeichnet ist (nächster Abschnitt). Wenn ein Theme oder eine Marke den neuen Namen ersetzt und den alten nicht, stoppt die Validierung mit einer Meldung, die beide nennt.

### `$deprecated`

Der DTCG-Standard sieht `$deprecated` vor, um einen Token zu kennzeichnen, der nicht mehr verwendet werden soll. Anhang A beschreibt es: Sein Wert ist `true` oder ein String, der sagt, was statt des Tokens zu verwenden ist; `false` sagt, dass der Token nicht veraltet ist, und dient dazu, ein auf der Gruppe geschriebenes `$deprecated` aufzuheben. Der Wert bleibt, also gehen Referenzen nicht kaputt. Ein Beispiel mit einem erfundenen Namen:

```json
"action": {
  "main": {
    "$value": "{semantic.color.action.primary}",
    "$type": "color",
    "$description": "Primary button. Replaced by action.primary: see the changelog. Every theme and every brand that replaces action.primary also replaces this role, as long as it exists.",
    "$deprecated": "Use semantic.color.action.primary"
  }
}
```

Der Standard sagt, was das Feld bedeutet, nicht, was ein Werkzeug damit tun muss. Im Repository lesen es zwei Skripte des Ordners `tokens/`, innerhalb von `npm run check:tokens`:

- `validate.mjs` stoppt den Build in drei Fällen: `$deprecated` ist weder `true` noch `false` noch ein String; der String nennt einen Token, den es nicht gibt (im Beispiel muss `semantic.color.action.primary` vorhanden sein); ein Theme oder eine Marke ersetzt den neuen Namen und den alten nicht. Den neuen Namen entnimmt es dem String oder der Referenz in `$value`. Es lehnt außerdem ein `$deprecated` ab, das innerhalb von `themes` oder `brands` steht: Das Feld gehört an den Token selbst, nicht an eine Ersetzung. Bei einer Gruppe prüft es nur, dass der Wert eine dieser drei Formen hat: Die anderen Prüfungen und die Warnung von `usage.mjs` lesen das Feld, das am Token steht.
- `usage.mjs` warnt, wenn das CSS einer Komponente die Variable eines veralteten Tokens verwendet, und wiederholt den String mit der Ersetzung. Es ist eine Warnung, kein Fehler: Der alte Name bleibt bis zum dritten Schritt gültig.

`build.mjs` liest das Feld nicht: Ein veralteter Token erzeugt dieselben Variablen wie ein normaler Token, weil die noch nicht migrierten Ansichten sie brauchen. Heute ist kein Token im Repository veraltet, also sagen die beiden Prüfungen nichts: Wir haben sie an Kopien von `tokens.json` ausprobiert, mit einem veralteten Token, den eine Komponente verwendet, mit einer nicht existierenden Ersetzung und mit einer Marke, die nur den neuen Namen ersetzte.

Das Feld sagt, dass der Name geht, nicht wann. Die Frist gehört in `docs/debts.md`, wie jede andere Schuld (Abschnitt "Dokumentierte Schulden"): eine Zeile mit dem Token und dem Datum, an dem der alte Name entfernt wird. Die Fristprüfung erledigt den Rest, und wenn das Datum verstrichen ist, stoppt `npm run check`.

### Eine Eigenschaft oder eine Komponente zurückziehen

Bei einer React-Eigenschaft oder -Komponente ist der Mechanismus derselbe, mit den Werkzeugen, die der Code hat. Der Schritt der Ankündigung (Anhang B, Schritt 1 der Abfolge für inkompatible Versionen) sagt, was verschwinden wird: im README der Komponente, im Changelog und, wenn möglich, im Code. TypeScript hat eine Annotation `@deprecated`, die Editoren durchgestrichen anzeigen: Sie wird im Repository nicht verwendet, steht aber ohne neue Abhängigkeiten zur Verfügung.

Die alte Komponente oder Eigenschaft bleibt in der Version exportiert, die das Zurückziehen ankündigt. Entfernt wird sie in der nächsten Version, der inkompatiblen.

### Wie lange das Alte bleibt

Anhang B sagt, dass Altes und Neues mindestens eine Version lang zusammen bleiben, wenn möglich. Er legt keine Zahl von Monaten fest, und dieses Kapitel tut es auch nicht. Die Dauer wird in Versionen gemessen, nicht in Kalenderzeit: Eine Version, die nie erscheint, gibt nichts frei. Wie lange das Alte bleibt, entscheidet, wer das System verantwortet, und schreibt es in den Changelog, mit dem Datum oder der Version, in der das Alte entfernt wird.

## Versionen und Changelog

Die Versionsnummer hat drei Teile, und das Kriterium, um den einen oder den anderen zu erhöhen, steht in "Versionen und Changelog" von Anhang B: drei Fragen nacheinander, in einer festen Reihenfolge. Es wird hier nicht wiederholt.

Was dieses Kapitel hinzufügt, ist die Arbeit rund um die Nummer:

- **Der Changelog**, geschrieben für alle, die das System verwenden. Ein Eintrag pro Version, mit drei Abschnitten: was hinzugekommen ist, was sich geändert hat, und der Abschnitt "To do in applications" (in den Anwendungen zu tun). Der letzte ist der meistgenutzte, und es lohnt sich, ihn auch dann zu schreiben, wenn die Antwort "nichts" lautet.
- **Das Kriterium für den Wert einer Farbe.** Wie im Abschnitt "Was Kaputtmachen bedeutet" gesagt, behandelt das Buch ihn als Ergänzung und hebt ihn im Changelog deutlich hervor. Wer visuelle Tests hat oder eine Marke, die jedes Pixel kontrolliert, kann entscheiden, dass es ein Bruch ist. Die Entscheidung gehört nicht in den Changelog, der einen Eintrag pro Version hat: Sie wird einmal in einem Dokument festgehalten, das bleibt, zum Beispiel in den Anfangsentscheidungen von Anhang B oder in `docs/usage-rules.md`, und immer auf dieselbe Weise angewandt. In den Changelog gehört die Folge: in welchem Abschnitt jede Farbänderung landet.
- **Mehr Pakete, mehr Changelogs.** Bei einem einzigen Paket wird der Changelog von Hand geschrieben. Wenn es mehr als ein Paket im selben Repository gibt, lohnt sich ein Werkzeug wie Changesets, das zu jeder Änderung eine Notiz sammelt und die Versionen berechnet, oder Conventional Commits, die die Nummer aus der Commit-Nachricht ableiten. Das Repository verwendet keines von beiden.
- **Die Vorabversion (Prerelease).** Vor einer inkompatiblen Version lohnt es sich, eine Vorabversion zu veröffentlichen, um die Migrationsanleitung an einer echten Anwendung zu prüfen. npm erlaubt das ohne neue Werkzeuge: eine Nummer mit Suffix, etwa `2.0.0-beta.0`, veröffentlicht mit `npm publish --tag next`. Das Tag `next` verhindert, dass `npm install` sie statt der neuesten stabilen Version wählt: Nur wer sie ausdrücklich beim Namen anfordert, installiert sie. Das Suffix zählt auch bei Bereichen: Eine Vorabversion wie `1.5.0-beta.0` liegt außerhalb von `^1.4.2`, obwohl die Nummer passen würde, weil npm Versionen mit Suffix aus einem Bereich ausschließt, der sie nicht nennt. Bei `2.0.0-beta.0` genügt schon die erste Zahl. Anhang B beschreibt das nicht, und das Repository sieht es nicht vor: Wenn eine Organisation es nutzt, muss sie es als Verfahren aufschreiben.

Im Repository gibt es Changelog und Versionsnummer nur für das Paket der Anhänge, im Ordner `package/`. Seine `package.json` steht auf Version 1.1.0, und `package/CHANGELOG.md` hat zwei Einträge: 1.0.0, das Paket, das in Schritt 6 von Anhang B entstanden ist, und 1.1.0, mit den Komponenten, die in Schritt C4 von Anhang C hinzugekommen sind. Der Eintrag 1.1.0 hat die drei Abschnitte dieses Kapitels, und der Abschnitt "To do in applications" ist da, obwohl er "Nothing" sagt. Die Ordner `design-system/chapter-NN/` haben dagegen keinen Changelog: Die `package.json` von `design-system/chapter-15/` trägt eine Nummer (`0.15.0`), die nicht dem Kriterium dieses Kapitels folgt, weil sie eine Ordnernummer ist, kein Versprechen an alle, die ein Paket verwenden.

## Die Anwendungen migrieren

Ein Designsystem, das sich ändert, hat Anwendungen, die sich unterschiedlich schnell ändern. Das ist das praktische Problem.

### Mehrere Anwendungen auf verschiedenen Versionen

Anhang B weist darauf hin, dass der Standardbereich von npm (`^1.4.2`) Korrekturen und Ergänzungen erlaubt und nie eine inkompatible Version. Erlauben heißt nicht erhalten: Die installierte Version ist die in `package-lock.json`, und sie bleibt es, bis jemand aktualisiert. Eine Anwendung, die auf einer alten Version feststeckt, ist normal und muss als Tatsache behandelt werden, nicht als Fehler.

Wie viele Versionen gleichzeitig unterstützt werden, steht nirgends. Das entscheidet, wer das System verantwortet, und es hängt davon ab, wie viel die Wartung kostet. Ein einfaches Kriterium ist, die aktuelle Version und eine vorige zu unterstützen und klar zu sagen, wann die vorige keine Korrekturen mehr bekommt. Das ist ein Vorschlag: Das Referenz-Repository unterstützt nicht mehr als eine Version.

### Die Migrationsanleitung

Die Anleitung steht im Changelog, im Abschnitt mit den Migrationsschritten, und Anhang B sagt, wie man sie schreibt: was im Code zu suchen ist und womit es zu ersetzen ist. Eine gute Anleitung ist eine Liste von Suchen und Ersetzungen, keine Erzählung. Ein Beispiel für die Form:

- suche `--color-action-main` im ganzen Code und ersetze es durch `--color-action-primary`;
- suche `variant="primary-old"` und verwende `variant="primary"`;
- nach den Änderungen das `npm run check` der Anwendung und eine Durchsicht der Ansichten mit primären Buttons.

So geschrieben kannst du die Anleitung einem KI-Assistenten geben, ohne sie umzuschreiben.

### Die Migration dem Assistenten überlassen

Eine Migration ist eine Arbeit, die der Assistent gut macht, wenn er klare Regeln hat, und schlecht, wenn du ihn bittest, "alles zu aktualisieren". Die empfohlene Methode folgt den Regeln, die schon in `CLAUDE.md` stehen, ohne neue hinzuzufügen:

1. **Zuerst die Liste.** Bitte den Assistenten, die zu ändernden Stellen zu suchen und eine Liste zurückzugeben, ohne etwas zu ändern. Es ist dasselbe Muster wie beim Review-Prompt in `ai/example-prompts.md`, der liest und nichts anfasst.
2. **Dann die Änderungen, in kleinen Gruppen.** Eine Ansicht oder ein Ordner nach dem anderen, mit der Prüfung nach jeder Gruppe.
3. **Die Prüfungen.** Die Prüfung der Arbeit ist das `npm run check` der Anwendung: die TypeScript-Kompilierung, der Build und `lint:css`, falls die Anwendung es übernommen hat. Das Paket aus Anhang B bringt die Prüfskripte des Systems nicht mit, also meldet in einer Anwendung niemand eine CSS-Variable, die es nicht mehr gibt: Deshalb bleibt die Suche aus dem nächsten Schritt nötig. Eine Prüfung, die scheitert, wird an der Quelle korrigiert, nicht umgangen (Regel des Abschnitts "How to work").
4. **Die Durchsicht.** Eine Person liest das Ergebnis, mit der Checkliste aus Kapitel 17. Für Texte und Tonfall bleibt die Durchsicht durch einen Menschen Pflicht, wie Kapitel 10 verlangt.

Die Regeln sind keine technische Einschränkung des Systems: Sie sind der Weg, auf dem die Arbeit wiederholbar wird.

### Automatisierte Änderungen für wiederholte Änderungen

Eine Umbenennung, die hundert Dateien betrifft, erledigt man mit einem kontrollierten Suchen und Ersetzen oder mit einem Skript, das sucht und umschreibt. Das Risiko ist immer dasselbe: Die Ersetzung findet auch, was sie nicht hätte finden sollen. Die Abhilfe ist, zuerst zu suchen und zu zählen, dann zu ersetzen, dann erneut zu suchen: Der alte Name muss bei null bleiben. Ein Name, der auch in einem String, in einem Kommentar oder in einer generierten Datei steht, muss gesondert behandelt werden. Im Repository findet `tokens/usage.mjs` die CSS-Variablen, die ohne passenden Token zurückgeblieben sind; die Anwendungen brauchen eine entsprechende Prüfung, die das System noch nicht bereitstellt.

## Alles im Einklang halten

Eine Änderung am System betrifft fast immer fünf Stellen im Repository: den Token oder die Komponente, die Storys, die Dokumentation, die Texte, die Regeln. Wenn sich der Vertrag ändert, gibt es eine sechste außerhalb des Repositorys: die Anwendungen, die davon aus dem Changelog erfahren.

![Fünf Stellen im Repository, jede mit ihrer Prüfung oder nur mit Lesen, und eine sechste außerhalb: die Anwendungen, die der Changelog erreicht](images/18-02-five-places-of-a-change.svg)

*Abbildung 18.2: die fünf Stellen, die eine Änderung im Repository betrifft, jede mit ihrer Prüfung, und die sechste außerhalb: die Anwendungen.*

Im Repository hat jede ihre eigene Datei:

| Stelle | Wo sie liegt | Was das System prüft |
|---|---|---|
| Token oder Komponente | `tokens/tokens.json`, `components/`, `src/ui/` | Build, `validate.mjs`, `usage.mjs`, `typecheck` |
| Storys | `src/ui/*.stories.tsx` | `build:storybook`, Panel Accessibility |
| Dokumentation | das `README.md` der Komponente, `docs/usage-rules.md` | nichts: Sie wird gelesen |
| Texte | `src/i18n/messages.ts` | `check:i18n` |
| Regeln | `CLAUDE.md` | `ai/check-rules.mjs`, für die Pfade |

*Tabelle 18.1: wo jeder Teil des Systems liegt und was ihn prüft.*

Die letzte Spalte sagt das Wichtigste. Dokumentation und Regeln haben keine Prüfung, die weiß, ob sie die Wahrheit sagen. Deshalb muss die Checkliste für eine Änderung am Vertrag die Punkte haben, die die Prüfungen nicht abdecken:

- steht es im Changelog, mit dem Abschnitt "To do in applications"?
- decken die Storys die neue Variante oder den neuen Namen ab, im dunklen Theme und in Marke 2?
- sagt das `README.md` der Komponente, welche Namen zurückgezogen sind und was sie ersetzt?
- stehen die neuen Texte in allen fünf Sprachen, mit dem Kommentar über dem Schlüssel?
- sind die Regeln von `CLAUDE.md` aktualisiert, die den alten Namen nennen?

Diese Liste ist ein Vorschlag: Sie steht weder in `CLAUDE.md` noch in einer anderen Datei des Repositorys.

### Dokumentierte Schulden

Ein lebendiges System hat Schulden, und die Art, mit ihnen umzugehen, ist, sie zu dokumentieren. Eine dokumentierte Schuld lässt sich begleichen; eine nicht dokumentierte bleibt. Bis Kapitel 17 standen die Schulden in den Regeln von `CLAUDE.md`, jede mit ihrer eigenen Liste, und Kapitel 16 hat gezeigt, dass eine Liste in einer Regel altert, ohne dass es jemand merkt.

Ab diesem Kapitel stehen sie in einer einzigen Datei, `design-system/chapter-15/docs/debts.md`: eine Tabelle mit einer Kennung, worin die Schuld besteht, wo sie liegt, wer sie begleicht (eine Rolle, kein Name), bis wann und einer Obergrenze, wenn sich die Schuld zählen lässt. Die Regeln 1, 12 und 15 von `CLAUDE.md` verweisen auf die Datei. Heute gibt es drei Einträge:

| Id | Schuld | Wie sie gemessen wird |
|---|---|---|
| `texts` | Storys und interne Texte, die noch nicht in Textschlüsseln stehen (Regel 12) | nicht gezählt: Es ist eine Liste von Dateien |
| `contrast` | die Formen der primären und der Danger-Buttons unter 3:1 auf dem dunklen Hintergrund (Regel 15) | in `tokens/contrast.mjs`, Paar für Paar |
| `px` | die festen Pixelgrößen im CSS der Komponenten (Regel 1) | `check:debts` zählt sie: heute 24, und die Obergrenze ist 24 |

*Tabelle 18.2: die dokumentierten Schulden und wie sie gemessen werden.*

Die Prüfung ist `npm run check:debts` (`docs/check-debts.mjs`), innerhalb von `npm run check` direkt nach `check:tokens`. Sie liest die Tabelle und scheitert in drei Fällen:

- ein Datum in "Due" ist verstrichen: Die Schuld wird beglichen, oder wer das System verantwortet, verschiebt das Datum und hält das fest. Die Prüfung hängt vom Kalender ab: Am Tag nach der Frist scheitert sie auch auf `main` und bei Pull Requests, die nichts damit zu tun haben, ohne dass jemand Code geändert hat. Das ist so gewollt, aber du musst es wissen;
- die Pixelwerte in den CSS-Dateien von `components/` überschreiten die Obergrenze: Jemand hat einen hinzugefügt;
- die Werte fallen unter die Obergrenze, und die Obergrenze bleibt, wo sie ist: Jemand hat einen entfernt, ohne sie zu senken.

Der dritte Fall wirkt kleinlich, und er ist der nützlichste. Eine Obergrenze, die nicht sinkt, lässt Spielraum: Wer zwei `px` entfernt und wer am nächsten Tag zwei hinzufügt, käme durch, ohne dass es jemand merkt. So folgt die Obergrenze dem Messwert, und eine Schuld kann nur sinken. Eine Schuld ohne Datum lässt nichts scheitern: Das Skript erinnert mit einer Warnung daran, und das Datum legt fest, wer das System verantwortet. Heute haben die drei Einträge kein Datum, und die Warnung erscheint bei jedem Lauf.

Bei den festen Größen hat Kapitel 17 eine Wahl offengelassen: entweder Token für die Linienstärke oder eine Ausnahmeliste. Die Obergrenze für `px` ist ein leichterer Weg, der die Schuld in der Zwischenzeit festhält: Solange die Werte innerhalb der 24 dokumentierten bleiben, akzeptiert die Prüfung sie, und wer die Obergrenze überschreitet, lässt sie scheitern. Sie in Token umzuwandeln bleibt eine offene Entscheidung.

Der Kontrast folgt demselben Muster in einer anderen Datei. `KNOWN_LIMITS` in `tokens/contrast.mjs` listet die fünf Paare auf, die unter der Schwelle liegen, jedes mit dem heutigen Verhältnis als Minimum. Wenn sich ein Paar verschlechtert, stoppt das Skript; wenn es sich so weit verbessert, dass es die Schwelle besteht, stoppt es ebenfalls und verlangt, den Eintrag zu entfernen. `debts.md` nennt die Liste, ohne die Zahlen zu kopieren: So gibt es eine einzige Quelle. Eine Farbe, die sich verbessert, hebt das Minimum in dem Commit, der sie ändert, und die Zeile `Check-modified` aus Kapitel 17 macht das sichtbar.

Bevor du eine Schuld hinzufügst oder eine Obergrenze anhebst, fragst du nach, wie bei jeder Ausnahmeliste: `CLAUDE.md` sagt das und setzt `docs/check-debts.mjs` auf die Liste der geschützten Skripte. Die Tabellendatei steht nicht auf der Liste, und eine Änderung an ihr braucht keine Zeile `Check-modified`: Wer das Review der Änderung macht, sieht sie, und mit `CODEOWNERS` (Abschnitt "Wer das System verantwortet") kann das eine bestimmte Person sein. Wer eine Schuld ganz oder teilweise begleicht, entfernt die Zeile oder senkt die Obergrenze im selben Commit.

## Die Werkzeuge aktualisieren

Das Designsystem hängt von Werkzeugen ab, die sich ändern: Tailwind, React, Storybook, TypeScript, Vite. Ihre Versionen stehen in den `devDependencies` von `package.json`, mit dem Bereich `^`, also kommt ein Minor-Update von selbst, wenn du `npm update` ausführst.

Das Repository sagt nicht, wann aktualisiert wird. Dieses Kapitel schlägt zwei Regeln vor, die noch nicht in `CLAUDE.md` stehen:

- **Eine Abhängigkeit nach der anderen.** Ein Update von Tailwind und eines von React zusammen machen es unmöglich zu sagen, welches was kaputt gemacht hat. Die Abhilfe ist ein Commit pro Abhängigkeit.
- **Mit den Prüfungen als Sicherheitsnetz.** Jedes Update geht durch `npm run check`. Kapitel 17 erklärt, welche Prüfungen es gibt und welche nicht: Ein Update, das `check` besteht, aber das Aussehen einer Ansicht ändert, muss von Hand gelesen werden.

Eine neue Abhängigkeit hinzuzufügen ist etwas anderes: Regel 7 von `CLAUDE.md` verlangt dafür vorher die Bestätigung der Person, mit der der Assistent arbeitet.

### Der Token-Standard entwickelt sich weiter

Der DTCG-Standard steht nicht still. Das Resolver-Modul, beschrieben in Anhang A und in Kapitel 14 vorweggenommen, ist das Format des Standards für Themes und Modi. Das Repository verwendet es nicht: Themes und Marken stehen in `themes` und `brands` innerhalb von `tokens.json`, eine Konvention des Projekts, die Kapitel 14 erklärt. Der Wechsel zum Resolver ist eine Formatänderung, und er sollte stattfinden, wenn die Zahl der Themes und Marken die einzelne Datei unhandlich macht, nicht vorher. Kapitel 14 nennt den Zeitpunkt: wenn die Marken im dunklen Theme andere Farben verlangen, genügt ein Eintrag für jedes Paar nicht mehr.

## Wer entscheidet

Ein Designsystem ohne jemanden, der entscheidet, wird zu einer Sammlung von Ausnahmen. Das Buch sagt, was entschieden werden muss, und es kann nicht sagen, wer es tut: Das hängt von der Organisation ab.

### Wer das System verantwortet

Jedes System hat eine verantwortliche Person, und ihr Name muss in den Anfangsentscheidungen stehen, wie die Checkliste von Anhang B vorsieht. Das Buch kann sie nicht nennen. Ein fehlender Name erzeugt Anfragen ohne Antworten, und die erste Folge ist, dass die Teams eigene Wege gehen.

Auf GitHub lässt sich die verantwortliche Person auch in einer Datei festhalten, `CODEOWNERS`, im Wurzelverzeichnis des Repositorys oder in `.github/`. Jede Zeile ordnet einem Pfad eine Person oder ein Team zu:

```text
/design-system/chapter-15/tokens/  @acme/design-system
/design-system/chapter-15/docs/    @acme/design-system
/ai/                               @acme/design-system
/.githooks/                        @acme/design-system
/.github/                          @acme/design-system
```

Allein fordert die Datei ein Review von diesen Personen an. Mit der Regel für den Branch `main`, die Kapitel 17 für die Pipeline empfiehlt, und mit der Option, die die Genehmigung der Code-Owner verlangt, wird eine Änderung an den Token, an den dokumentierten Schulden oder an den Prüfungen nicht ohne ihr Ja gemergt. Die letzten drei Zeilen sind wichtiger, als sie scheinen: Bei einem Pull Request läuft der Workflow, der im Pull Request selbst steht, und wer ihn ohne Genehmigung ändern könnte, könnte genau die Prüfung entfernen, die ihn betrifft. Das ist die Ergänzung zur Zeile `Check-modified`: Die Zeile macht die Änderung sichtbar, `CODEOWNERS` sagt, wer sie genehmigen muss. Das Repository des Buchs hat die Datei nicht, weil es nur einen Autor hat; `@acme/design-system` ist ein erfundener Name.

### Wie eine Anfrage ankommt und wie sie bewertet wird

Anhang B listet drei Fragen auf, in dieser Reihenfolge:

1. **Gibt es schon etwas, das das tut?** Oft ja, unter einem anderen Namen. Die Antwort ist ein Verweis auf die Dokumentation und vielleicht eine Beschreibung, die zu verbessern ist.
2. **Brauchen es mehrere Ansichten?** Wenn es nur einmal gebraucht wird, bleibt es in der Anwendung, gebaut mit den Token. Eine Komponente kommt hinzu, wenn sie in drei Ansichten vorkommt, wie `CLAUDE.md` sagt; ein Token oder eine Variante kann früher kommen, weil sie weniger kosten.
3. **Ist es ein Token, eine Variante oder eine Komponente?** Der Token ist die kleinste Änderung, die Komponente die größte.

Eine Anfrage kommt in vier Zeilen geschrieben an: das Problem, mit der Ansicht, in der es auftritt; was hinzukommt; warum das Vorhandene nicht genügt; was sich für alle ändert, die das System schon verwenden. Die vierte Zeile ist die, die viele Anfragen weglassen, und ohne sie lässt sich die Bewertung nicht machen.

### Beiträge von Teams

Ein Team, das eine Ansicht baut, kann eine Komponente oder einen Token vorschlagen. Damit der Vorschlag angenommen wird, braucht er: die Anfrage in vier Zeilen; die Ansicht, die ihn begründet; die Storys des neuen Teils, im hellen und im dunklen Theme; die Dokumentation, mit den zu vermeidenden Fällen; und für Texte die Schlüssel in allen fünf Sprachen. Ein Beitrag ohne diese Teile ist ein Entwurf und muss als solcher behandelt werden.

### Ausnahmen

Eine Ausnahme ist eine Ansicht, die aus gutem Grund dem System nicht folgt. Anhang B sagt, wie man mit ihr umgeht: Sie wird nicht versteckt, sondern im Code mit einem Kommentar festgehalten, der sagt, warum und bis wann. Eine Ausnahme ohne Frist ist eine undokumentierte Variante.

Die Ausnahme gewährt, wer das System verantwortet, oder eine von dieser Person beauftragte Person. Die Gewährung wird in einer Zeile von `docs/debts.md` festgehalten, mit dem Datum, an dem sie abläuft: Die Fristprüfung erinnert alle daran, wenn es verstrichen ist. Wenn sie abläuft, kehrt die Ausnahme zur Regel zurück oder wird zu einer Anfrage.

### Die Rolle des Assistenten

Der Assistent schlägt vor, er entscheidet nicht. `CLAUDE.md` sagt das an mehreren Stellen: fragen, wenn ein Token den Fall nicht abdeckt, keine Varianten ohne Nachfrage hinzufügen, keine Komponenten bauen, die das System nicht hat, nicht ohne ausdrückliche Aufforderung veröffentlichen, committen oder pushen. Die Entscheidungen dieses Kapitels bleiben in den Händen dessen, der das System verantwortet, und der Assistent macht sie sichtbar: Er listet auf, was sich ändert, wo, und was kaputt geht.

## Wissen, ob das System verwendet wird

Ein Designsystem hat Wert, wenn es verwendet wird. Das Repository misst die Verwendung nicht: Kein Skript des Systems zählt, wie viele Komponenten in den Anwendungen vorkommen. Das ist die erste Grenze, die man sich eingestehen muss.

Die Zeichen schwacher Verwendung sind die aus Anhang B: feste Farben und Größen in den Anwendungen, in den Seiten nachgebaute Buttons und Felder, ein Assistent, der die Komponenten ignoriert, Anwendungen, die auf einer alten Version feststecken, Anfragen, die nicht mehr ankommen. Das letzte ist das ernsteste, und kein Skript findet es.

Um zu messen, ohne daraus eine Rangliste zu machen, lohnt es sich, pro Anwendung im Lauf der Zeit drei Dinge zu zählen: die Werte außerhalb der Token, die nachgebauten Komponenten, die installierte Version des Systems. Eine Zahl, die steigt oder sinkt, sagt dir, ob sich das System von den Anwendungen entfernt. Ein öffentlich geschriebener Vergleich zwischen Teams drängt sie dazu, Probleme zu verstecken, statt sie zu lösen.

Eine erste Messung braucht keine Werkzeuge. Diese Zeilen, im Ordner einer Anwendung ausgeführt, zählen die Dateien, die das Paket importieren, die Zeilen mit einer festen Farbe (dieselben Suchen wie in `tokens/fixed-colors.mjs`, für Hexadezimalwerte und Farbfunktionen) und die installierte Version:

```bash
package='@federicovecce/design-system'
total=$(find src -name '*.tsx' | wc -l)
using=$(grep -rl --include='*.tsx' "from '$package'" src | wc -l)
echo "TSX files that import the package: $using of $total"
colors=$(grep -rEn --include='*.css' --include='*.ts' --include='*.tsx' \
  -e '#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b' \
  -e '\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(' src | wc -l)
echo "Lines with a fixed color: $colors"
node -p "'Installed version: ' + require('./package-lock.json').packages['node_modules/$package'].version"
```

Auf der Anwendung aus Anhang C ergibt das 8 Dateien von 11, keine feste Farbe und Version 1.1.0. Die drei Dateien, die das Paket nicht importieren, sind der Einstiegspunkt, das Logo und der Seitentitel, und keine der drei sollte es tun: Die Zahl darf nicht für sich allein gelesen werden. Was zählt, ist, wie sie sich im Lauf der Zeit ändert, bei jeder Version gespeichert. Die nachgebauten Komponenten, die dritte Messung, lassen sich nicht mit einer Suche zählen: Man findet sie, indem man die Ansichten noch einmal durchsieht.

Denen zuzuhören, die das System verwenden, ist die Prüfung, die in jeder Liste fehlt. Vier Fragen genügen für den Anfang: Was fehlt dir; was ist dir umständlich; was baust du jedes Mal von Grund auf neu; was hast du ohne das System gebaut, und warum.

## Wann man neu anfängt

Es gibt Momente, in denen eine grundlegende Überarbeitung weniger kostet als viele kleine Änderungen. Die Zeichen sind erkennbar:

- die Ausnahmen sind zahlreicher als die Ansichten, die dem System folgen, oder sie laufen ab, ohne dass jemand sie erneuert;
- die dokumentierten Schulden wachsen schneller, als sie beglichen werden;
- die Migrationen kosten mehr als die Änderungen, die sie ausgelöst haben, und die Anwendungen bleiben aus Entscheidung auf alten Versionen, nicht aus Versehen;
- viele Rollennamen beschreiben ihre Verwendung nicht mehr, und Umbenennungen in drei Schritten häufen sich schneller an, als die Anwendungen migrieren können.

Wenn eine grundlegende Überarbeitung nötig ist, existieren eine Zeit lang zwei Hauptversionen nebeneinander. Das Buch macht es mit den Ordnern `chapter-NN`: Der vorige Ordner bleibt, wie er ist, und der neue beginnt als Kopie. In einem echten Projekt geht das mit zwei Paketen mit verschiedenen Namen oder mit zwei Ordnern; die Regel ist dieselbe: Die alte Version wird nicht mehr geändert, und die neue wird parallel gebaut. Wer migriert, tut es, sobald es passt, mit der eigenen Anleitung.

## Regeln für die KI

`CLAUDE.md` enthält die Regeln dieses Kapitels noch nicht. Das Kapitel schlägt sie hier vor, ohne sie der Datei hinzugefügt zu haben:

- einen Token, eine Komponente oder eine Eigenschaft nicht ohne das Verfahren in drei Schritten umbenennen oder entfernen;
- jede Änderung am Vertrag aktualisiert Storys und Dokumentation und den Changelog, wenn es einen gibt;
- ein zurückgezogener Name wird in neuem Code nicht verwendet.

Sie hinzuzufügen ist eine Änderung an `CLAUDE.md`, die dieses Kapitel nicht vornimmt: Sie muss entschieden und umgesetzt werden wie jede andere Regel, und wenn der neue Text Pfade oder Befehle nennt, prüft sie die Prüfung der Verweise, `node ai/check-rules.mjs`.

Ein Beispiel-Prompt, um eine semantische Rolle im ganzen Repository umzubenennen, wäre ein Fall für `ai/example-prompts.md`. Dieses Kapitel fügt ihn nicht hinzu: Die richtige Anfrage ist dieselbe wie im Schritt "Zuerst die Liste" des Abschnitts "Die Migration dem Assistenten überlassen", mit der Liste der Vorkommen als erstem Ergebnis und der Änderung erst nach Bestätigung.

## Das Repository nach diesem Kapitel

Diese Dateien ändern sich:

- 18-evolution.md, dieses Kapitel;
- images/18-01-three-step-rename.svg und images/18-02-five-places-of-a-change.svg, neu;
- `design-system/chapter-15/docs/debts.md` und `design-system/chapter-15/docs/check-debts.mjs`, neu, und das Skript `check:debts` in der `package.json` der aktiven Version, innerhalb von `check`;
- `design-system/chapter-15/tokens/validate.mjs` und `tokens/usage.mjs`: das Lesen von `$deprecated`, mit derselben Änderung in `package/tokens/`;
- `CLAUDE.md`: Die Regeln 1, 12 und 15 verweisen auf `docs/debts.md`, und `docs/check-debts.mjs` kommt auf die Liste der geschützten Skripte;
- `design-system/README.md`: eine Zeile in der Tabelle und ein Absatz für Kapitel 18, ohne Ordner;
- appendix-b-design-system-from-scratch.md: In der Frage "Brauchen es mehrere Ansichten?" ist das Kriterium für eine Komponente das aus `CLAUDE.md`, drei Ansichten mit demselben Verhalten;
- `ai/example-prompts.md`: Die Prompts, die `npm run check` verlangen, verweisen auf die aktive Version;
- das `README.md` im Wurzelverzeichnis: der Eintrag für Kapitel 18, abgehakt und mit dem Link zum Kapitel.

Die Token, die Komponenten und Anhang C ändern sich nicht. Die Testanfragen in `ai/test-requests.md` bleiben, wie sie sind.

## Ausprobieren

Diese Übung verlangt keine Änderung am System. Sie zeigt, an wie vielen Stellen ein Name vorkommt.

1. Wähle eine semantische Rolle aus `design-system/chapter-15/tokens/tokens.json`, zum Beispiel `action.primary`.
2. Stell dir vor, du benennst sie um. Schreib vor der Suche von Hand die Liste der Dateien auf, die sich ändern würden.
3. Suche ihre CSS-Variable im Ordner `design-system/chapter-15/`, mit einer Textsuche: `--color-action-primary`. Durchsuche nicht das ganze Repository: Du würdest auch die historischen Versionen finden, die nicht angefasst werden, und den Text des Buchs. Zähle die Vorkommen pro Ordner: Komponenten, Seiten, Storys, Dokumentation. Suche auch nach der Tailwind-Utility-Klasse, `action-primary`, und nach der Rolle in `tokens.json`. Die generierten Dateien (`tokens.css`, `tokens.ts`, `theme.css`) und die Skripte von `tokens/` werden gesondert behandelt: Die ersten werden neu generiert, die zweiten gelesen.
4. Vergleiche deine Liste mit der Suche. In der Referenz kommt die Rolle an mehr Stellen vor, als irgendjemand im Kopf hat: im CSS des Buttons und des Kontrollkästchens, im README des Kontrollkästchens und in einem Kommentar seiner Storys, in `docs/usage-rules.md`, in der Utility-Klasse `bg-action-primary` in `examples/button-tailwind.html`, im Token-Namen in `tokens/example.ts`, im Eintrag `brand-2` und seiner Beschreibung in `tokens.json` und in der Liste der Paare von `tokens/contrast.mjs`. Das Letzte ist ein Prüfskript: `CLAUDE.md` verlangt, seine Listen nicht ohne Nachfrage zu ändern, also geht auch eine Umbenennung über eine ausdrückliche Anfrage.
5. Sieh dir jetzt an, was die Prüfungen sagen würden. Kopiere den Ordner von Kapitel 15 in einen eigenen Ordner, führe `npm install` aus und entferne in der Kopie die Rolle `action.primary` aus `tokens.json`. `npm run check:tokens` stoppt sofort, bei der Validierung: Marke 2 ersetzt eine Rolle, die es nicht mehr gibt. Führe dann `node tokens/usage.mjs` aus: Es listet die fünf Zeilen von `button.css` und `checkbox.css` auf, die die Variable noch verwenden. Das Repository des Buchs ändert sich nicht.

Der Vergleich zwischen deiner Liste und der Suche ist die Lektion: Wer aus dem Gedächtnis umbenennt, vergisst immer etwas. Die zweite Lektion ist die Reihenfolge der Prüfungen: Als Erstes stoppt die Marke, nicht die Komponente.

## Häufige Fragen

**Kann ich einen Token direkt umbenennen?**
Nur innerhalb des Referenz-Repositorys, und nur, wenn keine Anwendung ihn verwendet. Die Prüfungen decken einen Teil der Verwendungen ab: `validate.mjs` stoppt ein Theme oder eine Marke, die den entfernten Namen ersetzen, `usage.mjs` meldet die im CSS von `components/` zurückgebliebenen Variablen, `lint:css` die Tailwind-Utility-Klassen, die es nicht mehr gibt. Nichts prüft die Dokumentation: `docs/usage-rules.md` und die READMEs nennen die Variablen beim Namen und müssen von Hand durchsucht werden. Für die Anwendungen bleiben der Schritt der Ankündigung und die Migration nötig, weil die Prüfungen sie nicht sehen.

**Ist eine Farbe, die ihren Wert ändert, ein Bruch?**
Das Buch behandelt sie als Ergänzung und hebt sie im Changelog deutlich hervor. Wenn deine Organisation visuelle Tests hat, die sie als Bruch sehen, schreib sie als Bruch. Die Entscheidung zählt weniger als ihre konsequente Anwendung: Halte sie einmal in einem Dokument fest, das bleibt, nicht in einem Eintrag des Changelogs.

**Wie lange behalte ich den alten Namen?**
Mindestens eine Version, wenn möglich. Die genaue Zahl steht nicht im Buch: Wer das System verantwortet, legt sie fest und schreibt sie in den Changelog.

**Soll ich `$deprecated` verwenden, oder genügt die Dokumentation?**
Verwende beides, plus eine Zeile in `docs/debts.md`. Das Feld des Standards informiert die Maschine und alle, die den Token lesen: Im Repository prüft `validate.mjs` Themes und Marken, und `usage.mjs` warnt alle, die ihn verwenden. Die Dokumentation sagt, warum und wie migriert wird, und die Zeile der Schuld sagt, wann der alte Name entfernt wird.

**Wer schreibt den Changelog?**
Wer das System verantwortet, mit einem Beitrag derer, die die Änderung gemacht haben. Der Changelog wird für die geschrieben, die das System verwenden, nicht für die, die es bauen.

## Zusammenfassung

Ein Designsystem entwickelt sich weiter, ohne Bestehendes kaputt zu machen, wenn jede Änderung eingeordnet wird (fügt hinzu, behebt, bricht), wenn jeder, der etwas bricht, dem Verfahren in drei Schritten folgt, und wenn alle, die das System verwenden, wissen, was sich ändert, bevor es sich ändert. Das Repository hat die Prüfungen, die viele Brüche im System selbst abfangen, darunter einen zurückgezogenen Namen, der in einem Theme vergessen wurde, und eine Schuld, die wächst; die Anwendungen sehen sie später. Die konkreten Regeln für Änderungen stehen in `design-system/chapter-15/docs/usage-rules.md`, im Abschnitt "How to change the design system"; Versionsnummern, Changelog und Migrationsschritte stehen in Anhang B. Dieses Kapitel sagt, warum, und überlässt die Entscheidungen denen, die das System verantworten.

## Häufige Fehler

- **Das Alte im selben Commit entfernen, der das Neue hinzufügt.** Für die Migration bleibt keine Zeit, und eine vergessene Verwendung geht in der Produktion kaputt.
- **Den Token unter dem neuen Namen kopieren und Themes und Marken vergessen.** Der alte Name bleibt beim Basiswert, und die nicht migrierten Ansichten verlieren die Markenfarbe. Während der Migration ersetzt jedes Theme und jede Marke beide Namen.
- **Den Wert einer Rolle ändern, ohne zu suchen, wo sie verwendet wird.** `CLAUDE.md` verlangt das in "How to work": zuerst suchen, dann ändern.
- **Einen Token nur im README als zurückgezogen kennzeichnen.** Das Signal muss dort stehen, wo die Person liest, die den Code schreibt: in der `$description`, im `$deprecated` und im Changelog.
- **Eine Ausnahme ohne Frist.** Sie wird zu einer undokumentierten Variante, und früher oder später kopiert sie jemand.
- **`$deprecated` ins JSON schreiben und glauben, das genüge.** `usage.mjs` warnt nur beim CSS der Komponenten und nur innerhalb des Repositorys des Systems: Die Anwendungen bekommen die Warnung nicht und lesen sie im Changelog. Und ohne eine Zeile in `docs/debts.md` hat der alte Name kein Entfernungsdatum.
- **Die Obergrenze einer Schuld anheben, damit die Prüfung besteht.** Die Prüfung wurde nicht erfüllt, sondern halb abgeschaltet. Eine Obergrenze wird nur nach Nachfrage angehoben, und wer das Review der Änderung macht, muss es in der Commit-Nachricht sehen können.
- **Den Assistenten bitten, "alles zu aktualisieren".** Ohne Liste und ohne Prüfungen ist die Änderung ein Ratespiel, keine Arbeit.
- **Die vierte Zeile der Anfrage nicht schreiben.** Ohne die Änderung für alle, die das System verwenden, lässt sich nichts bewerten.

## Kontrollfragen

- Geht ein umbenannter Name durch die drei Schritte, in drei getrennten Commits oder Versionen?
- Ersetzt während der Migration jedes Theme und jede Marke, die den neuen Namen ersetzen, auch den alten?
- Kommt der alte Name noch im Code, in den Storys oder in der Dokumentation vor? Sagt die Suche null?
- Hat der Changelog den Abschnitt "To do in applications", auch wenn die Antwort "nichts" ist?
- Hat der alte Name `$deprecated`, und besteht `npm run check:tokens`?
- Hat jede Ausnahme und jeder veraltete Token eine Zeile in `docs/debts.md`, mit einem Datum?
- Besteht `npm run check:debts`, und ist die Obergrenze für `px` gleich dem Messwert?
- Ist die verantwortliche Person des Systems irgendwo festgehalten?

## Übung

Nimm einen Namen im Referenz-Repository, den du gern ändern würdest, zum Beispiel eine Rolle aus `tokens.json`. Schreib auf, ohne etwas zu ändern:

1. den neuen Namen und den Grund;
2. die Liste der Stellen, die sich ändern, mit der Suche, die sie findet;
3. die `$description` und das `$deprecated` des alten Namens und die Zeilen, die jedes Theme und jede Marke hinzufügen muss, damit `validate.mjs` nicht stoppt;
4. den Abschnitt "To do in applications" der nächsten Version;
5. die Zeile in `docs/debts.md`, mit dem Datum, an dem der alte Name entfernt wird.

Um die Prüfungen bei der Arbeit zu sehen, wiederhole die Übung in einer Kopie des Ordners von Kapitel 15, wie in Schritt 5 von "Ausprobieren": Schreib den neuen Namen und den alten mit `$deprecated` und sieh dir an, was `npm run check:tokens` und `node tokens/usage.mjs` sagen. Entferne dann eine der Zeilen von Marke 2 und sieh dir die Meldung an.

Wenn Schritt 3 keine Antwort hat, ist der Name noch nicht bereit, geändert zu werden.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Semantic Versioning* (semver.org), `https://semver.org/`.
- *node-semver*, die Versionsbereiche von npm (npm), `https://github.com/npm/node-semver`.
- *npm publish* und *npm dist-tag* (npm), `https://docs.npmjs.com/cli/commands/npm-publish/` und `https://docs.npmjs.com/cli/commands/npm-dist-tag/`.
- *Changesets* (Changesets), `https://github.com/changesets/changesets`.
- *Conventional Commits* (Conventional Commits), `https://www.conventionalcommits.org/`.
- *About code owners* (GitHub), `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners`.
- *About rulesets* und *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` und `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
