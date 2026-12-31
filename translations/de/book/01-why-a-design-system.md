<!--
Niveau: Einstieg
Abhängigkeiten: keine
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 1: warum ein Designsystem der KI hilft

**Niveau: Einstieg.** Am Ende dieses Kapitels weißt du, wie du erklärst, warum ein KI-Assistent generische Oberflächen erzeugt, und welche drei Teile eines Designsystems ihm den fehlenden Kontext geben.

Bitte einen KI-Assistenten: "Mach mir eine Login-Seite." Du bekommst fast sicher eine funktionierende Seite, mit einem E-Mail-Feld, einem Passwortfeld, einem Button und einem Link "Passwort vergessen?". Aber das Blau des Buttons stammt aus dem verbreitetsten Framework, nicht aus deinem Produkt. Der Eckenradius weicht von dem der anderen Buttons ab, die Schrift ist die, die das Modell bevorzugt, nicht deine, und vielleicht wurde der Fokusrahmen für die Tastatur mit `outline: none` entfernt, weil das "sauberer" aussieht.

Das ist kein Fehler des Assistenten. Es ist das Ergebnis, das du erwarten musst, wenn du ihm keine Information über dein Produkt gibst. Er hat eine durchschnittliche Wahl getroffen, also eine generische.

Dieses Kapitel zeigt das Problem und warum ein Designsystem die Lösung ist.

## Bevor du anfängst

Um dem Buch zu folgen, brauchst du:

- einen Texteditor, zum Beispiel Visual Studio Code;
- einen modernen Browser, um die Beispielseiten zu öffnen;
- Node.js 22.18 oder neuer (eine LTS-Version genügt), das du ab Kapitel 6 für den Build der Token und dann für die Beispielanwendung brauchst;
- Grundkenntnisse in HTML und CSS. JavaScript und TypeScript brauchst du ab Kapitel 6, React ab Kapitel 8, und das Buch erklärt so viel, wie du brauchst.

Für dieses Kapitel musst du nichts installieren. Der Browser genügt.

Browser, Standards und Werkzeuge ändern sich schneller als ein Buch. Wo eine Aussage von einer Version abhängt (die Unterstützung einer Funktion in den Browsern, das Verhalten eines Werkzeugs), findest du sie in der Form "(geprüft im Dezember 2026 mit …)" mit der Quelle oder der getesteten Version. Das heißt: An diesem Datum galt die Aussage so, wie sie dasteht. Wenn du viel später liest, prüfe die Quelle erneut, bevor du dich darauf verlässt.

## Das Problem: generischer Code, uneinheitliche Oberflächen

Wenn du mit einem KI-Assistenten an mehreren Ansichten arbeitest, passiert oft Folgendes:

- jede Seite verwendet ein leicht anderes Blau;
- der Abstand zwischen den Elementen ändert sich von einer Ansicht zur nächsten;
- es gibt drei verschiedene Arten, einen Button "Speichern" zu schreiben;
- manche Buttons haben einen sichtbaren Fokus, andere nicht.

Jede einzelne Änderung wirkt vernünftig. Das Gesamtergebnis nicht. Das Produkt sieht aus, als hätten es verschiedene Leute gebaut, die nie miteinander gesprochen haben, denn praktisch ist genau das passiert: Jede Anfrage wurde wie ein leeres Blatt behandelt.

Das Problem wächst mit der Zeit. Je mehr Code du erzeugst, desto mehr verstreute Werte findest du im Projekt, und desto teurer wird es, sie einzeln zu korrigieren.

![Vergleich zwischen vier Buttons ohne Regeln, mit unterschiedlichen Farben, Formen und Schriften, und vier einheitlichen Buttons, die dieselben Token verwenden](images/01-01-without-vs-with-rules.svg)

*Abbildung 1.1: links Buttons, die ohne Vorgaben erzeugt wurden. Rechts Buttons, die dieselben Token und Komponenten verwenden.*

## Warum die KI deinen Stil nicht errät

Ein Sprachmodell hat aus riesigen Mengen öffentlichen Codes gelernt. Dieser Code ist vielfältig: Firmenwebsites, Vorlagen, Tutorials, schnell geschriebene Beispiele. Ohne Vorgaben erzeugt das Modell die wahrscheinlichste Kombination, nicht die richtige für dich.

Das heißt nicht, dass die KI für Oberflächen nutzlos ist. Es heißt, dass die Informationen über deinen Stil an einem Ort stehen müssen, den die KI lesen kann. Wenn du sie nicht aufschreibst, kann sie sie nicht nutzen.

## Was ein Designsystem ist

Ein Designsystem ist die Gesamtheit der Regeln und Komponenten, die festlegen, wie eine Oberfläche gebaut wird. Dieses Buch betrachtet drei Teile davon:

1. **Design-Token**: die Grundwerte, etwa Farben, Abstände, Schriften und Radien. Sie sind Daten, kein Code. Kapitel 2 stellt sie vor.
2. **Komponenten**: wiederverwendbare Elemente wie Buttons, Felder und Cards, mit dokumentierten Varianten und Zuständen. Kapitel 3 stellt sie vor.
3. **Nutzungsregeln**: was zu tun ist, was nicht, und wie man Token und Komponenten verwendet. Sie wachsen Kapitel für Kapitel in `CLAUDE.md`; Kapitel 16 ordnet sie neu und erklärt, wie man sie in einer Form schreibt, die die KI lesen kann.

![Drei verbundene Blöcke: Token, Komponenten und Nutzungsregeln, jeweils mit dem Kapitel, das sie behandelt](images/01-02-three-parts-design-system.svg)

*Abbildung 1.2: die drei Teile eines Designsystems und die Kapitel, die sie behandeln.*

Das Designsystem muss nicht vollständig sein, damit du anfangen kannst. Ein kleines, klares System, das aktuell gehalten wird, funktioniert besser als ein großes, mehrdeutiges, und es wächst mit dem Produkt.

Das Buch folgt von Anfang bis Ende einem Prinzip: Das Designsystem muss sowohl für einen Menschen als auch für einen KI-Assistenten lesbar sein. Deshalb:

- stehen die Werte in einfachen Dateien (JSON, Markdown, CSS), nicht in einer Datenbank oder einem proprietären Werkzeug;
- hat jede Regel einen Grund und ein Beispiel;
- haben die Komponenten eine Dokumentation neben dem Code.

Wenn eine Datei für einen Kollegen klar ist, ist sie wahrscheinlich auch für die KI klar.

## Was sich mit Regeln ändert

Vergleiche zwei Anfragen.

**Ohne Regeln:**

> Mach mir eine Login-Seite.

**Mit Regeln:**

> Mach mir eine Login-Seite. Verwende die Komponente `button` aus `design-system/chapter-01/components/button` mit der Variante `primary` zum Absenden. Verwende keine Farben oder Schriften außerhalb der Token in `design-system/chapter-01/tokens/`. Der Tastaturfokus muss sichtbar bleiben.

In der zweiten Anfrage hat die KI drei genaue Bezugspunkte: eine Komponente zum Wiederverwenden, eine Variante zum Einsetzen und eine Menge von Werten, die einzuhalten sind. Das Ergebnis liegt näher an deinem Produkt, und die Unterschiede zu den anderen Ansichten werden seltener und leichter zu bemerken.

Diese Anweisungen bei jeder Anfrage neu zu schreiben, ist allerdings mühsam, und früher oder später vergisst du eine. Deshalb schreibst du sie einmal auf, in eine Datei, die der Assistent liest, bevor er arbeitet: In diesem Buch ist das `CLAUDE.md`, im Wurzelverzeichnis der Codebasis.

**Claude Code oder Codex.** Die Beispiele im Buch verwenden Claude Code, den Assistenten von Anthropic, der `CLAUDE.md` liest. Wenn du mit Codex arbeitest, dem Programmierassistenten von OpenAI, den du auch aus ChatGPT heraus nutzen kannst, ist die Methode dieselbe: Nur die Dateinamen ändern sich. Codex liest `AGENTS.md`, wo Claude Code `CLAUDE.md` liest, mit demselben Inhalt, am selben Ort. Immer wenn das Buch `CLAUDE.md` sagt, lies `AGENTS.md`, falls du Codex verwendest. Die vollständige Zuordnungstabelle steht in Kapitel 16, im Abschnitt "Wenn du Codex verwendest". Andere Werkzeuge haben gleichwertige Dateien, etwa die Projektregeln des Editors: Inhalt und Überlegung ändern sich nicht.

![Ablauf in vier Schritten: die Anfrage, das Lesen von CLAUDE.md, die Verwendung von Token und Komponenten, Code, der zum Produkt passt](images/01-03-ai-request-flow.svg)

*Abbildung 1.3: mit Regeln geht die Anfrage über CLAUDE.md und die Token, bevor sie beim Code ankommt.*

Beachte: Das Designsystem macht die KI nicht intelligenter. Es gibt ihr Kontext. Es ist der Unterschied zwischen einem neuen Kollegen, der das Projekt noch nie gesehen hat, und einem, der es kennt.

### Code vorher und nachher

So ändert sich derselbe Button. Zuerst so, wie ihn ein Assistent ohne Vorgaben oft erzeugt:

```html
<button style="background:#3b82f6;color:white;padding:10px 20px;border-radius:9999px;font-family:Inter,sans-serif;outline:none" onclick="save()">Save</button>
```

Es ist ein `button`, also funktioniert er mit der Tastatur. Aber Farbe, Form und Schrift hat das Modell gewählt, und `outline: none` entfernt die Fokusanzeige: Wer die Tastatur benutzt, sieht nicht mehr, wo er sich befindet. Mit einem Framework wie Tailwind ist das Problem dasselbe, nur mit Klassen wie `bg-blue-500 rounded-full` geschrieben.

Nachher, mit der Komponente und den Token:

```html
<button class="button button--primary" type="button" onclick="save()">Save</button>
```

Im zweiten Beispiel ist keine Farbe, keine Schrift und kein Abstand von Hand geschrieben: Diese Werte kommen aus der Komponente, die ihrerseits die Token verwendet. Auch der sichtbare Fokus ist in der Komponente festgelegt, ein für alle Mal, und keine Ansicht kann ihn vergessen. Beim Designsystem geht es nicht nur um das Aussehen: Es bringt auch grundlegende Barrierefreiheit mit. In Europa ist Barrierefreiheit nicht nur gute Praxis: Die Richtlinie (EU) 2019/882, der European Accessibility Act, gilt seit dem 28. Juni 2025, mit einigen längeren Fristen, für die Produkte und Dienstleistungen, die in ihrem Anhang aufgeführt sind. Für digitale Inhalte ist die technische Referenz die europäische Norm EN 301 549. Die im Amtsblatt zitierte Fassung, also die rechtliche Referenz, ist V3.2.1. Sie verweist auf die WCAG 2.1 Stufe AA und ist für die Richtlinie (EU) 2016/2102 über Websites und Anwendungen öffentlicher Stellen harmonisiert. ETSI hat am 2. September 2026 die V4.1.1 veröffentlicht, die an die WCAG 2.2 angepasst ist, aber ihre Zitierung im Amtsblatt steht noch aus (geprüft im Dezember 2026; die Adressen stehen in Anhang D). Bevor du dich darauf verlässt, prüfe, welche Fassung gilt. Andere Rechtsräume haben eigene Regeln zur Barrierefreiheit: Wenn dein Produkt außerhalb der Europäischen Union verkauft wird, prüfe die Regeln, die dafür gelten.

## Was Uneinheitlichkeit kostet

Stell dir vor, die Farbe deiner Marke ändert sich. Wenn die Farben von Hand geschrieben sind, musst du jedes Vorkommen von `#1f6f78` in Dutzenden Dateien finden, ändern und hoffen, dass du keines übersehen hast. Meist fehlen ein paar, und die Seite hat am Ende zwei Farben, an deren Auswahl sich niemand erinnert.

Mit Token steht jede Farbe an einem einzigen Ort. Du änderst die Token der Marke, und alle Ansichten, die `var(--color-brand-600)` verwenden, ändern sich gemeinsam, ohne dass du die Komponenten oder die Seiten anfasst.

Das ist der konkrete Vorteil eines Designsystems: Es geht nicht darum, schneller zu schreiben, sondern darum, eine Entscheidung an nur einer Stelle ändern zu können. Das gilt für Menschen, und es gilt noch mehr für die KI, die Code in großen Mengen erzeugt und sich nicht an die Entscheidungen aus früheren Ansichten erinnert.

## Was ein Designsystem nicht leistet

Ein Designsystem gibt der KI den richtigen Kontext, aber es garantiert nicht, dass sie ihn einhält. Der Assistent kann immer noch eine Farbe von Hand schreiben, eine Variante erfinden oder eine Regel ignorieren, vor allem bei langen Anfragen.

Deshalb brauchen Regeln immer eine Prüfung: das Ergebnis mit einer Checkliste nachlesen und, in Kapitel 17, automatische Prüfungen ergänzen, die Werte außerhalb der Token melden. Das Designsystem verringert Fehler und macht sie leicht erkennbar. Allein beseitigt es sie nicht.

## Wo du anfängst

Dieses Buch ist für alle, die mit KI Oberflächen bauen wollen: für Leute, die gerade erst angefangen haben, Code zu schreiben, für Leute, die jeden Tag Software entwickeln, und für Leute, die Systeme entwerfen und dafür sorgen müssen, dass ein Team ihre Entscheidungen einhält. Sie starten an sehr verschiedenen Punkten, aber sie landen beim selben Problem.

**Wenn du Einsteiger bist** und vielleicht vor allem baust, indem du die KI nach Code fragst und das Ergebnis ausprobierst (das sogenannte *Vibe Coding*), bekommst du in wenigen Minuten etwas Sichtbares. Aber jede neue Anfrage kann das Aussehen dessen ändern, was schon funktioniert, und ohne einen Bezugspunkt kannst du nicht sagen, ob eine Ansicht "richtig" oder nur anders ist. Das Designsystem ist dieser Bezugspunkt: Es lässt dich das Ergebnis beurteilen und gezielte Korrekturen verlangen.

**Wenn du schon Software entwickelst** (Frontend, Backend oder Full Stack), weißt du, dass Einheitlichkeit eine Qualitätsanforderung ist, genau wie Performance und Sicherheit. Mit KI ist das Risiko ein anderes: Das Modell erzeugt schnell und lokal. Jede Datei kann für sich korrekt sein, während das System als Ganzes uneinheitlich wird. Das Designsystem ist die Vorgabe, die die KI einhalten muss, mit einer klaren Grenze zwischen dem, was wiederverwendbar ist, und dem, was von Fall zu Fall erfunden werden muss.

**Wenn du das System entwirfst** (Architekt, Tech Lead, Product Builder), hast du eine Verantwortung mehr: die Regeln festzulegen, denen das Team und die KI folgen müssen. Der Kasten am Ende dieses Abschnitts listet die ersten Entscheidungen auf.

In allen drei Fällen ist die Reihenfolge dieselbe:

1. **Lege die Token fest**: Farben, Abstände, Schriften. Sie sind das visuelle Fundament des Produkts.
2. **Erstelle die Basiskomponenten**: mindestens Buttons und Felder, mit ihren Varianten.
3. **Schreibe die Regeln für die KI**: eine Datei wie `CLAUDE.md`, die sagt, was wiederzuverwenden und was zu vermeiden ist.
4. **Erst dann fordere Funktionen an**: Jede neue Ansicht geht von diesen Bezugspunkten aus.

Wer die ersten drei Schritte überspringt, um gleich zu den Funktionen zu kommen, baut auf einem Fundament, das sich ständig ändert. Uneinheitlichkeit später zu korrigieren, Ansicht für Ansicht, kostet viel mehr, als die Dinge am Anfang festzulegen.

> **Für alle, die das System entwerfen: die ersten Entscheidungen**
>
> - **Wem das Designsystem gehört.** Eine Person oder ein kleines Team ist für Token und Komponenten verantwortlich; sonst fügt jeder Entwickler und jeder Assistent eine eigene Variante hinzu.
> - **Wie es versioniert wird.** Einen Token oder eine Variante hinzuzufügen, macht nichts kaputt. Einen umzubenennen oder zu entfernen, macht die Ansichten kaputt, die ihn verwenden, und muss auch so behandelt werden.
> - **Wann ein Muster zur Komponente wird.** Eine einfache Regel: wenn dieselbe Struktur in drei Ansichten mit demselben Verhalten vorkommt.
> - **Was draußen bleibt.** Das Designsystem deckt Aussehen und Verhalten der Oberfläche ab. Die Geschäftslogik bleibt im Code der Anwendung.
>
> Die Kapitel 16 (die Regeln) und 18 (wer entscheidet, wie eine Anfrage ankommt) greifen diese Entscheidungen wieder auf.

## Was du im Repository findest

Das Buch und das Designsystem liegen im selben Repository, `design-system-ai`, unter `github.com/federicovecce/design-system-ai`. Du brauchst kein separates Repository: Das Designsystem ist ein Ordner des Projekts, und die Beispielanwendung verwendet ihn. Der italienische Code liegt im Wurzelverzeichnis des Repositorys. Die englische Codebasis, die diese Ausgabe verwendet, ist der Ordner `translations/code/`: Er hat dieselbe Struktur, mit englischen Namen. Jeder Pfad in diesem Buch ist relativ zu diesem Ordner, den das Buch das Wurzelverzeichnis der Codebasis nennt. Der Code des Repositorys und seine Beispiele (Seiten, Storys, die Anwendung) sind standardmäßig auf Englisch, und die Oberfläche lässt sich auf Deutsch umstellen: Die Codebasis hat ein Wörterbuch `de` und die Region `de-DE`. Deshalb zeigen Codeblöcke und Beschreibungen von Ansichten englische Texte, während die allgemeinen Beispiele des Buchs Deutsch verwenden.

> **Das Repository ist das vom Ende des Buchs.** Wenn du es herunterlädst, enthält das Repository bereits alle Kapitel, alle Versionen des Designsystems (von `chapter-01/` bis `chapter-15/`), das Paket und die Anwendung aus Anhang C. Auch `CLAUDE.md` ist die endgültige Fassung: Sie nennt `design-system/chapter-15/` als aktive Version und enthält Regeln, die das Buch erst später erklärt. Wenn ein Kapitel sagt, dass `CLAUDE.md` "jetzt" seine Version nennt, oder zeigt, wie das Repository "nach diesem Kapitel" aussieht, beschreibt es den Stand an dieser Stelle des Buchs. Um diesen Stand zu sehen, öffne den Ordner `design-system/chapter-NN/` des Kapitels: Die früheren Versionen bleiben, wie sie waren.

Hier ist der Teil der Codebasis, den dieses Kapitel braucht.

### Der Teil des Repositorys für dieses Kapitel

```text
translations/code/
├── README.md
├── CLAUDE.md                 # Regeln, die der Assistent vor dem Schreiben von Code liest
├── design-system/
│   ├── README.md             # Versionen des Designsystems, eine pro Kapitel
│   └── chapter-01/           # vollständige Version am Ende von Kapitel 1
│       ├── tokens/
│       │   ├── tokens.json   # maßgebliche Quelle: Farben, Abstände, Typografie, Radien
│       │   └── tokens.css    # Kopie derselben Werte als CSS-Variablen
│       ├── components/
│       │   └── button/       # erste Komponente: CSS, HTML-Beispiel, Dokumentation
│       └── docs/
│           └── usage-rules.md  # Nutzungsregeln und zu vermeidende Fälle
└── ai/
    └── example-prompts.md    # Beispiel-Prompts für den Assistenten
```

Der Baum zeigt nur, was du jetzt brauchst: die Version des Designsystems mit der ersten Komponente, die Regeln und die Beispiel-Prompts. Die Kapitel dieser deutschen Ausgabe liegen nicht in diesem Ordner: Sie liegen im Ordner `translations/de/book/` desselben Repositorys, in Markdown, mit ihren Abbildungen in `images/`. Auch der Verweis auf die Beispielanwendung des italienischen Repositorys liegt nicht in diesem Ordner. Die anderen Ordner der Codebasis (die späteren Versionen des Designsystems, `package/`, `app/` und die übrigen) stellen die Kapitel vor, die sie verwenden.

Jeder Ordner hat eine genaue Aufgabe:

- `design-system/chapter-01/tokens/`: die Grundwerte. Die maßgebliche Quelle (Source of Truth) ist `tokens.json`; `tokens.css` ist eine Kopie davon, die der Browser direkt verwenden kann. Vorerst wird die Kopie von Hand gepflegt, und beide Fassungen müssen gemeinsam geändert werden. Ab Kapitel 6 wird die zweite mit einem Skript aus der ersten erzeugt, sodass sie nicht auseinanderlaufen können.
- `design-system/chapter-01/components/`: die wiederverwendbaren Komponenten, jede in ihrem eigenen Ordner, mit der Dokumentation neben dem Code.
- `design-system/chapter-01/docs/`: die Nutzungsregeln, die Kapitel 16 in einer Form wieder aufgreift, die die KI lesen kann.
- `design-system/README.md`: Das Designsystem entwickelt sich mit dem Buch. Jedes Kapitel hat seine vollständige Version in einem Ordner `chapter-NN`, sodass du zwei Kapitel vergleichen und sehen kannst, was sich geändert hat. Die späteren Versionen kommen mit den Kapiteln, die sie einführen.
- `ai/`: Beispiel-Prompts für die Arbeit mit dem Assistenten.
- `CLAUDE.md`: die Regeln, die der Assistent liest, bevor er an dieser Codebasis arbeitet.
- `design-system/chapter-NN/example-app/`: die Beispielanwendung. Ab Kapitel 8 liegt sie in jeder Version des Designsystems.

## Glossar

Einige Begriffe kommen im ganzen Buch immer wieder vor:

- **Token**: ein Designwert, der über einen Namen angegeben wird, etwa `color-brand-600`, `color-focus` oder `space-md`. Der Name kann eine Stufe auf einer Skala bezeichnen (`brand-600`, `space-md`) oder eine Rolle (`focus`); Kapitel 2 erklärt, warum es sich lohnt, die beiden Arten zu unterscheiden.
- **Komponente**: ein wiederverwendbares Element der Oberfläche, etwa ein Button, mit seinem Aussehen und Verhalten.
- **Variante**: eine Version einer Komponente mit anderem Aussehen oder Zweck, etwa `primary` oder `danger` beim Button.
- **Zustand**: die Lage eines Elements in einem bestimmten Moment, etwa das Überfahren mit der Maus (*Hover*), *Fokus* oder *deaktiviert*.
- **Maßgebliche Quelle**: die Datei, in der ein Wert verbindlich festgelegt ist. Alles andere kopiert oder verwendet ihn.
- **Sichtbarer Fokus**: die visuelle Anzeige, welches Element mit der Tastatur ausgewählt ist. Sie darf nie entfernt werden.
- **Nutzungsregel**: eine Anweisung, wie das Designsystem zu verwenden ist, mit einem Grund und einem Beispiel.
- **CLAUDE.md**: die Anweisungsdatei, die Claude Code liest, bevor es an einem Repository arbeitet. Andere Werkzeuge verwenden gleichwertige Dateien mit anderen Namen.
- **AGENTS.md**: die Anweisungsdatei von Codex, das Gegenstück zu `CLAUDE.md`. Gleicher Inhalt, gleicher Ort.

## Gleich ausprobieren

Du kannst das Designsystem in Aktion sehen, ohne etwas zu installieren.

1. Öffne `design-system/chapter-01/components/button/button.html` im Browser. Du siehst alle Varianten des Buttons und ihre Zustände.
2. Öffne `design-system/chapter-01/tokens/tokens.css` im Editor und ändere `--color-brand-600` von `#1f6f78` auf `#7c3aed` (ein Violett). Du änderst das CSS statt des JSON nur deshalb, weil der Browser diese Datei liest: Es ist ein Test, und am Ende machst du ihn rückgängig.
3. Lade die Seite neu. Der Button `primary` wird violett, ohne dass du die Komponente anfasst.
4. Fahre mit der Maus über den Button: Die Farbe beim Überfahren mit der Maus bleibt die ursprüngliche, weil sie einen eigenen Token verwendet, `--color-brand-700`. Das meinte "du änderst die Token der Marke": Eine Markenfarbe besteht aus mehreren Token, und sie müssen gemeinsam geändert werden. Kapitel 2 zeigt, wie du sie so organisierst, dass das einfach ist.
5. Setze den ursprünglichen Wert zurück, bevor du weitermachst, damit `tokens.css` wieder mit `tokens.json` übereinstimmt.

## Zusammenfassung

- Ohne Informationen über deinen Stil erzeugt die KI generischen Code.
- Das Problem wächst mit jeder erzeugten Ansicht, und ohne Token kostet es immer mehr, eine Entscheidung zu ändern.
- Ein Designsystem gibt der KI Token, Komponenten und Regeln zum Wiederverwenden.
- Das Designsystem kommt vor den Funktionen: Token, Komponenten, Regeln, dann alles andere.
- Regeln müssen in Dateien stehen, die die KI lesen kann, nicht nur in einem Chat.
- Regeln verringern Fehler, aber das Ergebnis muss immer geprüft werden.

Das nächste Kapitel legt die Design-Token fest: Farben, Abstände und Typografie als Daten.

## Häufige Fehler

Wer zum ersten Mal mit einem KI-Assistenten arbeitet, wiederholt oft einige Fehler. Hier sind sie, mit der Korrektur.

- **Die erste Fassung annehmen, ohne sie nachzulesen.** Das Ergebnis wirkt fertig, weil es funktioniert. Prüfe mindestens Farben, Schriften, Zustände und Fokus mit der Checkliste aus Kapitel 17.
- **"Mach es schöner" verlangen, ohne Bezugspunkte.** Ohne Regeln bedeutet "schöner" bei jeder Anfrage etwas anderes. Nenne die Komponente und die Variante, die verwendet werden sollen.
- **Den Stil nur im Chat festhalten.** Regeln, die in einem Gespräch erklärt wurden, erreichen das nächste nicht: Eine neue Sitzung beginnt bei null. Schreibe sie in `CLAUDE.md`, wo sie für jede Sitzung erhalten bleiben.
- **Eine Komponente neu bauen, statt sie wiederzuverwenden.** Jede Kopie ist eine Stelle, an der der Stil abweichen kann. Wenn es die Komponente gibt, verwende sie.
- **Einen Token mitten im Projekt ändern, ohne zu prüfen, wo er verwendet wird.** Die Änderung breitet sich auf die ganze Oberfläche aus. Prüfe zuerst die Auswirkungen, dann ändere.

## Kontrollfragen

Bevor du zu Kapitel 2 übergehst: Kannst du diese Fragen beantworten?

- Warum hilft ein Designsystem einer KI, die dein Produkt nicht kennt?
- Was ist der Unterschied zwischen einem Token und einer Komponente?
- Welche Datei ist in diesem Repository die maßgebliche Quelle für die Farben, und welche ist eine Kopie davon?
- Warum gehören Regeln in eine Datei und nicht in einen Chat?
- Was kann ein Designsystem allein nicht garantieren?

## Übung

Nimm eine Ansicht, die du vor Kurzem mit einem KI-Assistenten erzeugt hast. Notiere:

1. wie viele verschiedene Farben sie verwendet;
2. wie viele verschiedene Schriftgrößen;
3. ob alle Buttons gleich aussehen;
4. ob der Tastaturfokus sichtbar ist.

Du musst noch nichts korrigieren. Deine Antworten sind das Maß des Problems, und die nächsten Kapitel verkleinern es.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *Richtlinie (EU) 2019/882 über die Barrierefreiheitsanforderungen für Produkte und Dienstleistungen (European Accessibility Act)* (Europäische Union, 2019), `https://eur-lex.europa.eu/eli/dir/2019/882/oj`.
- *Web Content Accessibility Guidelines (WCAG) 2.1* (W3C, 2018), `https://www.w3.org/TR/WCAG21/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *EN 301 549 V3.2.1* (ETSI, CEN und CENELEC, 2021), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`.
- *EN 301 549 V4.1.1* (ETSI, CEN und CENELEC, 2026), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`.
- *OpenAI Codex, `AGENTS.md`* (OpenAI), `https://learn.chatgpt.com/docs/agent-configuration/agents-md`.
