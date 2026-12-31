<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 10
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 11: Formate und Benutzereinstellungen

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du die Sprache vom Format trennst, die Einstellungen des Benutzers sammelst und Zahlen, Beträge und Datumsangaben nach der Region formatierst und einliest.

Kapitel 10 hat alles an die Sprache gebunden: War eine Sprache gewählt, folgten auch Datum, Zahlen und Währungen dieser Sprache. In Enterprise-Anwendungen reicht das nicht. Wer von Mailand aus auf Englisch arbeitet, will die Texte auf Englisch, aber das Datum mit dem Tag vor dem Monat, das Dezimalkomma und die Uhrzeit im 24-Stunden-Format. Wer in New York auf Italienisch arbeitet, will das Gegenteil. Dieses Kapitel trennt die Sprache vom Format, sammelt die Einstellungen des Benutzers an einer einzigen Stelle und bringt die Funktionen ins Designsystem, die Daten formatieren, und die, die lesen, was der Benutzer tippt.

Version des Designsystems: `design-system/chapter-11/`.

![Zwei getrennte Entscheidungen, Sprache und Format, die in dieselbe Ansicht führen: Die Sprache entscheidet die Texte, das Format entscheidet Zahlen, Datum und Uhrzeit](images/11-01-language-and-format-two-choices.svg)

*Abbildung 11.1: Die Sprache entscheidet die Texte, das Format entscheidet Zahlen, Datum und Uhrzeit; der Datenwert bleibt in neutraler Form.*

## Sprache und Format sind zwei Entscheidungen

Die Sprache entscheidet die Wörter: "Offene Bestellungen", "Betrag", "Datum". Das Format entscheidet, wie die Daten geschrieben werden: das Dezimaltrennzeichen, das Tausendertrennzeichen, die Reihenfolge von Tag und Monat, 12- oder 24-Stunden-Uhrzeit, das Währungssymbol und seine Stellung. Es sind zwei verschiedene Entscheidungen, und oft treffen sie verschiedene Personen.

Der häufigste Fall ist eine Person, die in einer Sprache arbeitet und in einem anderen Land lebt. Eine Schweizer Beraterin, die die Anwendung auf Englisch liest, aber die Zahlen so geschrieben haben will, wie man sie in Zürich schreibt. Eine Angestellte in Wien, die die Anwendung auf Deutsch verwendet und das Datum im österreichischen Format will. Der zweite Fall ist das Unternehmen: ein Konzern, der allen Mitarbeitenden ein einheitliches Format vorgibt, auch wenn sich die Sprache von einer Niederlassung zur anderen ändert.

In Kapitel 10 war das nicht möglich. Ein einziger Wert, `Language`, steuerte Texte und Formate zusammen: Englisch zu wählen hieß amerikanisches Datum, und es gab keinen Weg, Englisch mit italienischem Datum zu behalten. Das Designsystem hat jetzt zwei getrennte Kontexte:

- `LanguageProvider` entscheidet die Texte, aus den Wörterbüchern in `src/i18n/messages.ts`;
- `FormatProvider` entscheidet Region, Uhrzeit, Währung und ersten Wochentag, mit den Werten in `src/i18n/formats.ts`.

Wer was entscheidet, kurz gefasst:

| Was | Entschieden von |
| --- | --- |
| Texte und Plurale | der Sprache |
| die Zahl in einem Plural ("12.345 Bestellungen") | dem Format: Mit einem `FormatProvider` schreibt `plural` die Zahl mit der Region des Benutzers |
| Zahlen, Beträge, Datum, Monatsnamen, relative Zeit, Sortierung | der Region |
| 12- oder 24-Stunden-Uhrzeit, Währung, erster Wochentag | der Einstellung, mit der Region als Standardwert |
| Zeitzone | der Einstellung, nur für Zeitpunkte (Kapitel 13) |

*Tabelle 11.1: was die Sprache, die Region und die Einstellung entscheiden.*

Die Tabelle bringt einen überraschenden Fall ans Licht: Eine Seite auf Englisch mit dem Format `it-IT` zeigt die relative Zeit auf Italienisch, "ieri" (gestern), weil die relative Zeit zur Region gehört und die Region eine Sprache mit sich trägt. Der nächste Abschnitt erklärt, warum.

Der Wert von `region` ist ein Sprachcode im Format BCP 47, derselbe, den Intl erhält: eine Sprache und ein Land. `en-US` ist das Englisch der Vereinigten Staaten, `en-GB` das des Vereinigten Königreichs, `it-IT` das Italienisch Italiens, `it-CH` das der Schweiz, `de-AT` das Deutsch Österreichs. Das Buch nennt ihn "Region", weil er hier nur den Formaten dient, aber er enthält auch eine Sprache, und der nächste Abschnitt erklärt, warum das zählt. Das Repository unterstützt sechs Regionen (`en-US`, `en-GB`, `it-IT`, `de-DE`, `es-ES`, `fr-FR`), und die Liste steht in `regions`. Eine hinzuzufügen heißt, den Eintrag und seinen Standardwert hinzuzufügen, nicht die Komponenten neu zu schreiben.

### Das Format trägt eine Sprache

Sprache und Format zu trennen hat einen Preis, den man gleich nennen sollte. Mit der Sprache Englisch und dem Format `it-IT` ist das Datum im Stil `medium` `13 dic 2026`: Der abgekürzte Monat ist italienisch, mitten in einer englischen Seite. Das passiert, weil der Monatsname Teil des Formats ist, nicht des Textes, und Intl ihn aus der Sprache des Regionscodes nimmt.

Es gibt drei Wege, mit dem Problem umzugehen, und keiner ist perfekt:

- **Es hinnehmen.** Wer ein italienisches Format wählt, liest meist auch Italienisch, und `dic` verwirrt ihn nicht. Das ist die Wahl des Repositorys.
- **Die numerischen Stile verwenden, wenn die beiden Sprachen verschieden sind.** `13/12/2026` hat keine Wörter und also keine Sprache. Es kostet die Lesbarkeit des ausgeschriebenen Monats, und die ist der Grund, warum `medium` der Standard ist.
- **Einen Code mit der Sprache der Texte und dem Land des Formats zusammensetzen**, etwa `en-IT`. Intl akzeptiert ihn, aber das Ergebnis hängt von den Daten ab, die der Browser für diese Kombination kennt: In Node schreibt `en-IT` `13 Dec 2026`, aber auch `€1,234.50`, mit den englischen Trennzeichen. Das italienische Zahlenformat geht verloren, und genau das hatte der Benutzer verlangt.

Deshalb bleibt die Einstellung ein ganzer Code, und das Designsystem versucht nicht, sie mit der Sprache der Texte zu kombinieren. Will das Produkt die Monate in der Sprache der Texte, ist der richtige Weg der numerische Stil, gewählt von der Ansicht und nicht vom Formatierer.

## Woher die Einstellungen kommen

Eine Anwendung erfährt die Einstellungen des Benutzers aus drei Quellen, und sie müssen in dieser Reihenfolge verwendet werden:

1. **Die ausdrückliche Wahl des Benutzers**, getroffen in der Ansicht der Einstellungen oder in der Auswahl der Anwendung. Sie hat Vorrang vor allem.
2. **Die Einstellung des Unternehmens**, wenn der Mitarbeiter nichts gewählt hat, die Organisation aber ein Format vorgibt. Das Unternehmensprofil liefert sie bei der Anmeldung.
3. **Der Browser**, der die bevorzugten Sprachen mit `navigator.languages` angibt und den Code, den er für die Formate verwendet, mit `Intl.DateTimeFormat().resolvedOptions().locale`. Er ist der nützlichste Ausgangspunkt, aber er ist eine Vermutung, und schwächer, als er aussieht. In den meisten Browsern folgt dieser Code der Sprache der Browseroberfläche, nicht den Regionaleinstellungen des Betriebssystems: Wer Chrome auf Englisch auf einem für Italien eingerichteten Windows-PC hat, bekommt meist `en-US`. Ein Computer auf Englisch kann einer Person gehören, die italienisches Datum will, und der Browser weiß es nicht.

Der Wert des Browsers muss dann einer unterstützten Region zugeordnet werden. `navigator.languages` kann `it-CH`, `en-IE` oder nur `pt` enthalten, das das Repository nicht unterstützt. Die einfachste Regel ist, die erste unterstützte Region mit derselben Sprache zu suchen (`it-CH` wird zu `it-IT`) und sonst den Standard des Unternehmens zu verwenden. Es ist keine perfekte Regel: Ein Schweizer Benutzer bekommt den italienischen Tausenderpunkt und nicht den Schweizer Apostroph. Deshalb bleibt die ausdrückliche Wahl die erste Quelle, und die Ansicht der Einstellungen muss leicht zu finden sein.

Das in der Anwendung gespeicherte Profil enthält die ausdrückliche Wahl und die Einstellung des Unternehmens. Der Browser wird nicht gespeichert: Er wird jedes Mal gelesen, weil er sich ändert, wenn der Benutzer Computer oder System wechselt. Ein Fall, den man vermeiden muss, ist, die Region des Browsers im Profil zu speichern, als wäre sie eine Wahl: Beim ersten Besuch von einem anderen Computer ändert sich das Datum ohne sichtbaren Grund.

Für das Designsystem zählt dieser Schritt wenig, weil die Komponente nicht weiß, woher der Wert kommt. Der Code, der die Quelle entscheidet, lebt in der Anwendung, und der Provider erhält das Ergebnis, so wie er die Sprache erhält.

## Die Liste der Einstellungen

Anzubieten sind nur wenige Einstellungen. Jede zusätzliche Einstellung ist eine Entscheidung, die der Benutzer verstehen muss, und ein Panel mit zwanzig Optionen liest niemand. Im Repository hat der Typ `Preferences` vier:

| Einstellung | Werte | Beispiel |
| --- | --- | --- |
| `region` | `en-US`, `en-GB`, `it-IT`, `de-DE`, `es-ES`, `fr-FR` | Trennzeichen, Reihenfolge im Datum, Währungssymbol |
| `hourCycle` | `'24'` oder `'12'` | 17:05 oder 5:05 PM |
| `currency` | Code nach ISO 4217 | `EUR`, `USD`, `GBP` |
| `firstDay` | `'monday'` oder `'sunday'` | die erste Spalte des Kalenders |

*Tabelle 11.2: die Einstellungen des Benutzers und ihre Werte.*

Die Uhrzeit ist eine eigene Einstellung, weil sie nicht immer der Region folgt. Ein amerikanischer Benutzer, der für ein europäisches Unternehmen arbeitet, will vielleicht alle Formate der Vereinigten Staaten, aber die 24-Stunden-Uhrzeit, die er schon für Schichten oder Flugzeiten verwendet. Ein Benutzer in London will vielleicht das Gegenteil, die 12-Stunden-Uhr, die er im Gespräch verwendet. Der Sprachcode kann dieselbe Wahl mit einer Unicode-Erweiterung ausdrücken, etwa `en-GB-u-hc-h23` (Stunden von 0 bis 23) oder `de-DE-u-fw-mon` (Montag als erster Tag). Das Repository verwendet statt der Erweiterung die Option `hourCycle` von Intl, weil sie im Code lesbarer ist. Für die Uhrzeit liefern beide Formen dasselbe Ergebnis: `de-DE-u-hc-h12` und `hourCycle: 'h12'` schreiben beide `5 PM`. Die Erweiterung `-u-fw-` ändert dagegen nur den ersten Tag, den `Intl.Locale` zurückgibt, weil kein Formatierer ihn verwendet.

Der Standardwert der Währung ist keine Meinung: Er hängt vom Land ab, in dem die Anwendung verwendet wird, nicht von der Sprache. Wer von Mailand aus auf Englisch arbeitet, braucht wahrscheinlich den Euro.

## Das Designsystem: ein Kontext für die Einstellungen

Der Code von `src/i18n/formats.ts` hält drei Dinge zusammen: den Typ `Preferences`, die Funktion `createFormatters`, die aus einem Satz Einstellungen alle Formatierer baut, und die Funktionen, die lesen, was der Benutzer tippt. Der Provider lebt in `src/i18n/index.tsx`, neben `LanguageProvider`:

```tsx
<LanguageProvider language="en">
  <FormatProvider region="it-IT">
    <Orders />
  </FormatProvider>
</LanguageProvider>
```

Hier ist die Seite auf Englisch, aber Zahlen, Beträge und Datum folgen Italien. Eine Komponente, die einen Wert formatieren will, verwendet `useFormatters()`:

```tsx
function Amount({ value }: { value: number }) {
  return <>{useFormatters().amount(value, 'EUR')}</>;
}
```

Die verfügbaren Formatierer sind `number`, `amount`, `percent`, `compact`, `date`, `time`, `range`, `relativeTime` und `compare`. Sie werden einmal pro Änderung der Einstellungen erzeugt, mit `useMemo`, und nicht für jede Zeile einer Tabelle: Ein `Intl.NumberFormat`, das für jede Zelle von tausend Zeilen erzeugt wird, ist ein unnötiger Aufwand. Die Formatierer, die von einem Argument abhängen, wie `amount` mit seiner Währung oder `number` mit seinen Dezimalstellen, werden bei der ersten Verwendung erzeugt und in `createFormatters` im Speicher gehalten: Eine Tabelle mit tausend Beträgen in Dollar erzeugt einen einzigen Formatierer für den Dollar.

Die Regel lautet, dass keine Komponente, keine Story und keine Seite `Intl` direkt aufruft. Kapitel 10 hatte schon solche Fälle: `Formats.stories.tsx` rief `Intl` mit der aktuellen Sprache auf, während `Table.stories.tsx` und `example-app/main.tsx` verstreute Aufrufe `new Intl.NumberFormat('it-IT', …)` hatten. Das Problem ist nicht das Ergebnis, das für Italienisch richtig war, sondern dass der Code das Format an mehreren Stellen festschrieb: Die Region zu ändern hieß, sie alle zu finden. Die Prüfung `npm run check:formats` sucht jetzt nach vier Dingen: der Verwendung von `Intl.` außerhalb des Formatmoduls, den Methoden `toLocaleString`, `toLocaleDateString` und `toLocaleTimeString`, die hinter den Kulissen Intl verwenden, von Hand geschriebenen Sprachcodes wie `'it-IT'` und `localeCompare`, das Texte außerhalb des Vergleichs der Region sortiert. Das Formatmodul und der Übersetzer (`src/i18n/translator.ts`, für den Plural) sind die einzigen Ausnahmen, und sie stehen in der Prüfung; Kapitel 13 fügt das Modul der Zeitzonen hinzu.

Der Plural des Übersetzers verdient eine Zeile. "12,345 open orders" hat einen Text, der der Sprache folgt, und eine Zahl, die dem Format folgt. Deshalb verlässt der Übersetzer `index.tsx` und zieht in eine eigene Datei, `src/i18n/translator.ts`, die die Sprache erhält und, falls es eine gibt, die Region. Innerhalb eines `FormatProvider` liest auch `useTranslator()` die Region, und `plural` schreibt die Zahl damit: Texte auf Englisch mit dem italienischen Format ergeben "12.345 open orders". Ohne `FormatProvider`, wie in Kapitel 10, folgt die Zahl der Sprache. Ein Test in `formats.test.mjs` hält die drei Fälle fest.

Das Designsystem liefert die Funktionen, die Anwendung wählt die Einstellungen. Die Komponente `Table` weiß nicht, ob der Benutzer amerikanisches Datum will: Sie erhält einen Wert `Date` und den Formatierer aus dem Kontext. Das ist die Grenze: Das Designsystem sagt, wie man formatiert, die Anwendung sagt, was der Benutzer will.

## Zahlen und Beträge

Das Dezimaltrennzeichen und das Tausendertrennzeichen sind nicht auf der ganzen Welt gleich. Auf Deutsch und auf Italienisch schreibt man `1.234,56`, auf Englisch `1,234.56`, im Schweizer Deutsch `1'234.56` und auf Französisch `1 234,56`, mit einem schmalen Leerzeichen, das nicht umbricht. Intl kennt diese Regeln, und der Code darf sie nicht schreiben. Die Regeln ändern sich auch mit der Zeit: Der Schweizer Apostroph war in früheren Versionen der Unicode-Daten typografisch (`’`) und ist zu dem der Tastatur (`'`) geworden. Eine Anwendung, die die Trennzeichen von Hand schreibt, bleibt zurück; eine, die Intl verwendet, aktualisiert sich mit dem Browser.

Die Überraschungen sind echt. Im Italienischen erscheint nach den Unicode-Daten, die Intl verwendet, das Tausendertrennzeichen erst ab 10.000: `1120,00 €`, aber `12.500,00 €`. Im Deutschen nicht: `1.120,00 €`. Und das Englisch Indiens gruppiert die Ziffern nach den ersten drei zu je zwei: `en-IN` schreibt `12,34,567.5`. Das ist eine Regel, die wenige kennen und die jeder sicher falsch macht, der die Trennzeichen von Hand schreibt. Ein Test im Repository hält sie fest (`it.amount(1120)`): nicht, um Intl zu prüfen, sondern um zu bemerken, wenn sie sich eines Tages ändert, wie es beim Schweizer Apostroph geschehen ist. Die Regel gilt auch beim Einlesen: `1234,5` und `1.234,5` sind im Italienischen beide gültig, und `parseNumber` akzeptiert beide.

Feste Dezimalstellen sind für Beträge da, nicht für Mengen. Der Formatierer `number(n, decimals)` akzeptiert sie; ohne Dezimalstellen zeigt Intl höchstens drei. Die Rundung ist die von Intl, halbe Werte werden von null weg gerundet: `number(2.345, 2)` ergibt `2,35` auf Italienisch.

Große Zahlen kürzt man mit der kompakten Schreibweise: `compact(1200000)` ergibt `1.2M` auf Englisch und `1,2 Mln` auf Italienisch. Das ist nützlich in Diagrammen, Übersichts-Cards und Spaltenköpfen. Man verwendet sie nicht für Beträge, die der Benutzer vergleichen muss: 1,2 Mio. und 1,25 Mio. verwechselt man leicht.

Prozente übergibt man als Brüche, wie Intl es tut: `percent(0.125)` ergibt `12.5%` in `en-US`. Hast du einen Wert schon in Prozent, also 12,5, teile ihn vorher durch hundert.

### Die Währung gehört zu den Daten, das Format zum Benutzer

Ein Betrag hat zwei getrennte Eigenschaften: die Währung, die aus den Daten kommt (eine Bestellung in Dollar bleibt in Dollar), und das Format, das vom Benutzer kommt (dieser Dollar wird so gelesen, wie ihn die Person liest, die ihn ansieht). Deshalb nimmt `amount(value, currency)` die Währung als Argument und verwendet die Standardwährung der Einstellung nur, wenn sie fehlt.

Derselbe Betrag, 1.120 Euro, wird `€1,120.00` geschrieben für einen Benutzer in den Vereinigten Staaten oder im Vereinigten Königreich (mit der Währung EUR), `1120,00 €` für einen italienischen Benutzer und `1.120,00 €` für einen deutschen. Der Zahlenwert ändert sich nicht, und in der Datenbank bleibt er `1120` mit der Währung `EUR`. Kein gespeicherter Wert enthält den formatierten Text.

Mehrere Währungen in derselben Tabelle sind ein normaler Fall: eine Spalte mit Bestellungen in Euro und in Dollar. Jede Zeile trägt ihre eigene Währung, und der Formatierer verwendet sie. Die Summe pro Währung muss pro Währung berechnet werden, nicht durch Addieren von Euro und Dollar.

### Nicht alle Währungen haben zwei Dezimalstellen

Man denkt leicht, ein Betrag habe immer zwei Dezimalstellen. Das stimmt nicht: Der japanische Yen hat keine, der kuwaitische Dinar hat drei. Mit der Region `en-US` schreibt `amount(1500, 'JPY')` `¥1,500` und `amount(1500, 'KWD')` `KWD 1,500.000`, weil Intl die Dezimalstellen jeder Währung kennt. Deshalb akzeptiert `amount` keine Anzahl von Dezimalstellen: Ein `toFixed(2)` oder ein `number(n, 2)`, für einen Betrag verwendet, ist falsch, sobald sich die Währung ändert.

Dasselbe gilt für das Symbol. Auf Italienisch schreibt man einen Betrag in Dollar `38,50 USD`, nicht `$38,50`: Das Symbol `$` verwenden viele Währungen (US-amerikanischer, kanadischer und australischer Dollar), und Intl zeigt es nur dort, wo es keine Mehrdeutigkeit gibt. Für einen amerikanischen Benutzer ist ein Betrag in kanadischen Dollar `CA$38.50`. Da ist nichts zu korrigieren: Das ist die Regel, die verhindert, zwei verschiedene Währungen mit demselben Zeichen zu verwechseln.

### Rechnen mit Beträgen

Das Format löst das Schreiben, nicht das Rechnen. In JavaScript ist `0.1 + 0.2` gleich `0.30000000000000004`: `amount` schreibt es in Euro als `€0.30`, und der Fehler verschwindet vom Bildschirm, aber er bleibt in den Daten. Tausendmal addiert oder mit `===` verglichen, erzeugt er einen Cent Differenz, den niemand erklären kann.

Die Regel des Designsystems ist einfach: Das Designsystem zeigt Beträge, es berechnet sie nicht. Summen, Rabatte und Steuern werden auf dem Server berechnet oder in der Anwendung mit Beträgen in der kleinsten Einheit (Cent, als ganze Zahlen) oder mit einer Dezimalbibliothek. Diese Entscheidung gehört dem Produkt, und das Kapitel weist nur darauf hin: Der Formatierer erhält eine Zahl, die schon richtig ist.

### Negative Beträge

Ein negativer Betrag hat zwei gängige Formen: mit dem Minuszeichen (`-$38.50`) und, in Buchhaltungsunterlagen, in Klammern (`($38.50)`). Intl kennt beide, mit der Option `currencySign: 'accounting'`. Das Repository verwendet nur das Minuszeichen, das sich in jeder Sprache lesen lässt; die Buchhaltungsform fügt man hinzu, wenn ein Produkt sie verlangt, als Option von `amount`, nicht als von Hand in einer Seite geschriebener Formatierer. Manche Regionen, etwa Schweden und Norwegen, schreiben das typografische Minus (`−`, ein anderes Zeichen als der Bindestrich): ein Grund mehr, nicht von Hand das erste Zeichen eines Betrags zu vergleichen, um herauszufinden, ob er negativ ist.

### In einer Tabelle

Eine Zahl in einer Tabelle wird rechtsbündig ausgerichtet, mit Ziffern fester Breite, weil man die Spalte von oben nach unten liest und die Trennzeichen untereinander stehen müssen. Das Repository tut das schon: Die Spalte mit `align: 'end'` fügt die Klasse `table__cell--num` hinzu, die Tabellenziffern verwendet. Eine negative Zahl muss auch ohne Farbe lesbar bleiben: Das Minuszeichen ist da, und es ist das, das Intl schreibt.

Die Sortierung ist ein eigener Fall, und der Abschnitt über die Sortierung behandelt ihn.

## Datum und Uhrzeit in der Anzeige

Ein Datum lässt sich in drei Stilen schreiben, und jeder hat seinen Zweck. Im Repository sind es `short`, `medium` und `long`, hier mit der Region `en-US`, dem Standard des Repositorys:

- `short`, wie `12/13/26`: für dichte Tabellen, wo der Platz knapp ist. Es ist aber auch das mehrdeutigste Format.
- `medium`, wie `Dec 13, 2026`: der Standard. Es gibt keinen Zweifel über Tag und Monat, und es passt in eine Spalte.
- `long`, wie `December 13, 2026`: für ein Detailpanel, einen Brief, einen Titel.

Das kurze Format ist das, das die meisten Fehler erzeugt, und es ist der Grund, warum `03/04/2026` nicht überall gleich gelesen wird: Für einen Amerikaner ist es der 4. März, für einen Italiener der 3. April. Keine Tabelle sollte den Leser raten lassen. Ist der Platz knapp, ist der ausgeschriebene Monat kürzer, als er scheint: `Dec 13` gegen `12/13`, mit nur einem Zeichen mehr.

Die Uhrzeit folgt derselben Logik. `time(d)` schreibt `17:05` im 24-Stunden-Format und `5:05 PM` im 12-Stunden-Format und fügt Sekunden nur hinzu, wenn sie gebraucht werden: in einem Log oder bei einer Frist. In einer normalen Oberfläche sind Sekunden Rauschen. Im 24-Stunden-Format hat die Stunde immer zwei Ziffern (`09:05`), im 12-Stunden-Format nicht (`9:05 AM`): Das sind die Gewohnheiten derer, die die eine oder die andere Form verwenden, und die Funktion folgt ihnen. Vorsicht mit AM und PM: Im 12-Stunden-Format wissen Leser vielleicht nicht, dass halb eins nach Mitternacht `12:30 AM` ist. Für eine Frist um Mitternacht ist es am sichersten, die Uhrzeit zu vermeiden und den Tag zu schreiben: "bis Ende des 13. Dezember", nicht "bis 12:00 AM am 14.".

### Relative Zeit

"Gestern", "morgen", "in 3 Tagen" sind für kürzliche Dinge lesbarer als ein Datum: eine Benachrichtigung, die letzte Anmeldung, eine erwartete Lieferung. `relativeTime(d, reference)` erzeugt sie mit `Intl.RelativeTimeFormat` und verwendet Kalendertage, nicht genaue Stunden: Die Benachrichtigung von gestern um 23:50 ist auch heute um 00:10 "gestern" und nicht "in 0 Tagen".

Ab sieben Tagen gibt die Funktion das vollständige Datum zurück. Das ist eine bewusste Entscheidung: "in 40 Tagen" zwingt den Leser zu rechnen, und das Datum sagt sofort, welcher Tag es ist. Die Grenze steht im Code von `relativeTime` (über sechs Tage, das Datum) und wird dort geändert, wenn das Produkt andere Anforderungen hat. Mit der Option `numeric: 'auto'` haben manche Sprachen auch für zwei Tage einen Namen: Italienisch schreibt "dopodomani" und Deutsch "übermorgen". Das Englische hat in Intl kein solches Wort: `en-US` schreibt "in 2 days" und "2 days ago".

Die relative Zeit hat ein Problem, das das Datumsformat nicht hat: Sie ändert sich von selbst. Eine um 10 Uhr geöffnete Seite sagt "heute", und um 18 Uhr sagt sie immer noch "heute", aber am nächsten Tag sagt dieselbe Benachrichtigung nur dann "gestern", wenn die Seite neu gezeichnet wird. Für Ansichten, die lange offen bleiben, muss die relative Zeit in Abständen neu berechnet oder beim Überfahren mit der Maus vom genauen Datum begleitet werden.

### Zeiträume

Einen Zeitraum schreibt man in kompakter Form, in `en-US` "Dec 3 – 5, 2026" statt "Dec 3, 2026 – Dec 5, 2026". `range(from, to)` verwendet `formatRange` von Intl, das auch weiß, wann die beiden Enden in denselben Monat oder dasselbe Jahr fallen. Ein Zeitraum, der den Jahreswechsel überschreitet, bleibt vollständig: "Dec 28, 2026 – Jan 3, 2027". Die Form ändert sich stark von einer Region zur anderen: Im britischen Englisch ist derselbe Dezemberzeitraum "3 – 5 Dec 2026", auf Deutsch "03.–05.12.2026". Das ist ein Fall, in dem es fast immer zu einem Fehler führt, ihn von Hand zu schreiben.

### Der erste Wochentag

In Kalendern ändert sich der erste Tag mit der Region: In den meisten Ländern Europas (zum Beispiel Italien und Deutschland) ist es der Montag, in den Vereinigten Staaten der Sonntag. Das Repository hält ihn in der Einstellung `firstDay`, und `firstDay` der Formatierer gibt die Zahl von Intl zurück (1 für Montag, 7 für Sonntag), bereit für eine Kalenderkomponente. Das Designsystem hat noch keinen Kalender: Wenn es einen hat, verwendet die Komponente diesen Wert und entscheidet nicht selbst. Die Standardwerte von `preferencesFor` sind für die sechs Regionen von Hand geschrieben. Der Standard stellt sie mit der Methode `getWeekInfo()` von `Intl.Locale` bereit, ab Chrome 130, Firefox 153, Safari 17 und Node 24; Node 22 hat nur die alte Eigenschaft `weekInfo` (geprüft im Dezember 2026 anhand der Daten von MDN und mit Node 22.23). Wenn du sie heute liest, probiere beide: `locale.getWeekInfo?.() ?? locale.weekInfo`. Für sechs Regionen ist der im Code geschriebene Wert sicherer, und der Test hält ihn fest. Vorsicht bei einem Unterschied in der Nummerierung: Intl und `firstDay` zählen wie ISO, 1 für Montag und 7 für Sonntag; `src/date/iso.ts` zählt wie `getDay()` von JavaScript, 0 für Sonntag. Von ISO zu `getDay()` kommst du mit `n % 7`, in die andere Richtung mit `n === 0 ? 7 : n`.

## Lesen, was der Benutzer tippt

Das umgekehrte Problem ist schwieriger. Ein Benutzer tippt `1.234,5` und ein anderer `1,234.5`: Es ist dieselbe Zahl, nach zwei verschiedenen Konventionen geschrieben. Der Code, der sie erhält, muss wissen, welche Konvention der Schreibende verwendet, weil derselbe String zwei verschiedene Dinge bedeuten kann.

Der richtige Weg ist, den Text nach dem Format des Benutzers zu deuten und das Ergebnis dann in neutraler Form zu speichern: eine Zahl mit dem Dezimalpunkt, `1234.5`, die die Datenbank und die APIs ohne Mehrdeutigkeit lesen. Das Format wird nie in den Daten gespeichert.

`parseNumber(text, region)` tut das. Es leitet die Trennzeichen aus Intl ab (`separatorsFor`) und prüft, dass der Text die richtige Gestalt hat: Eine Tausendergruppe muss genau drei Ziffern haben, und das Dezimalzeichen muss das der Region sein. Leerzeichen, das Währungssymbol und das typografische Minus sind erlaubt, weil eine aus einer Tabellenkalkulation eingefügte Zahl sie mitbringt. Das Ergebnis ist dieses:

| Text | Region | Ergebnis |
| --- | --- | --- |
| `1.234,5` | `it-IT` | `1234.5` |
| `1,234.5` | `en-US` | `1234.5` |
| `1,234.5` | `it-IT` | `null`: Es ist keine Zahl auf Italienisch |
| `1.234,5` | `en-US` | `null`: Die Gruppe `,` muss vor dem Dezimalzeichen `.` stehen |
| `1.5` | `it-IT` | `null`: Im Italienischen ist der Punkt eine Tausendergruppe, und `1.5` hat darin keine drei Ziffern |
| `1.234,50 €` | `it-IT` | `1234.5`: Das Währungssymbol wird ignoriert |
| `1.234` | `it-IT` | `1234` |
| `1.234` | `en-US` | `1.234`: derselbe Text, eine tausendmal kleinere Zahl |

*Tabelle 11.3: wie `parseNumber` einen Text abhängig von der Region deutet.*

Der Fall `1.5` ist der wichtigste. Ein Italiener, der `1.5` schreibt, meint wahrscheinlich einen Dezimalwert, aber das System kann nicht wissen, ob er anderthalb oder fünfzehn meint. Die Wahl des Repositorys ist, den Text abzulehnen und eine Meldung zu zeigen, nicht zu raten. Eine Anwendung, die rät, erzeugt falsche Beträge, ohne dass es jemand bemerkt.

Die letzten zwei Zeilen zeigen die Grenze dieser Verteidigung. `1.234` ist sowohl auf Italienisch als auch auf Englisch eine gültige Zahl, und es bedeutet zwei verschiedene Dinge: 1234 für einen Italiener, etwas mehr als eins für einen Amerikaner. Der Text hat in beiden Regionen die richtige Gestalt, und keine Regel über die Gestalt kann ihn ablehnen. Das passiert wirklich, zum Beispiel, wenn ein Benutzer mit dem Format `en-US` eine aus einem italienischen Dokument kopierte Zahl einfügt.

Die Verteidigung liegt in diesem Fall in der Oberfläche: Das Feld zeigt den gelesenen Wert, im Format des Benutzers neu geschrieben, sobald der Benutzer das Feld verlässt. Wer das Format `en-US` hat und `1.234` in ein Betragsfeld einfügt, in der Annahme, es seien eintausendzweihundertvierunddreißig Dollar, sieht `1.23` erscheinen: Der Unterschied fällt auf. Bei großen Beträgen oder bei Vorgängen, die sich nicht rückgängig machen lassen, fasst die Bestätigung den Wert in Worten oder mit der Währung zusammen, bevor er gespeichert wird.

### Eingefügter Text und andere Ziffern

Eine getippte Zahl und eine eingefügte Zahl sind nicht dasselbe. Wer aus einer Tabellenkalkulation kopiert, bringt geschützte Leerzeichen mit, manchmal einen Apostroph als Tausendertrennzeichen, das typografische Minuszeichen oder das Währungssymbol. `parseNumber` entfernt Leerzeichen jeder Art, das Symbol und das typografische Minus; nicht den Apostroph, weil keine der sechs Regionen ihn verwendet. Mit einer Schweizer Region müsste man ihn hinzufügen, und Intl würde es über `separatorsFor` sagen.

Nicht alle Regionen schreiben lateinische Ziffern. Im ägyptischen Arabisch schreibt man `1234.5` als `١٬٢٣٤٫٥`, mit anderen Ziffern und Trennzeichen. Das Repository unterstützt keine Regionen mit nicht lateinischen Ziffern, und `parseNumber` würde sie ablehnen. Fügt das Produkt sie hinzu, muss das Einlesen die Ziffern umwandeln, bevor es die Gestalt prüft; beim Schreiben kümmert sich Intl schon darum, und ein Code wie `ar-EG-u-nu-latn` verlangt lateinische Ziffern für die, die sie bevorzugen. Kapitel 10 hat die Sprachen von rechts nach links behandelt; die Ziffern sind ein anderes Problem, und eine Anwendung kann das eine ohne das andere haben.

![Derselbe Text, nach der Region gelesen: 1.234,5 auf Italienisch ist 1234.5; 1,234.5 auf Englisch ist dieselbe Zahl; 1,234.5 auf Italienisch wird mit einer Meldung abgelehnt](images/11-02-parse-number-two-regions.svg)

*Abbildung 11.2: derselbe Text, nach der Region des Benutzers gelesen: eine gültige Zahl, dieselbe Zahl oder ein Fehler.*

Getippte Datumsangaben folgen derselben Regel. `parseDate(text, region)` akzeptiert `dd/mm/yyyy` mit Punkt, Schrägstrich, Bindestrich oder Leerzeichen und leitet die Reihenfolge von Tag und Monat aus Intl ab: `03/04/2026` ist der 3. April in `it-IT` und der 4. März in `en-US`. Ein Datum, das es nicht gibt, wie `02/31/2026` in `en-US`, gibt `null` zurück: Es wird nicht zum 3. März, wie es `new Date()` mit einem falschen Text tun würde.

`parseDate` gibt ein `Date` um Mitternacht Ortszeit zurück, und hier entsteht der häufigste Fehler mit Datumsangaben: es mit `toISOString()` zu speichern. In Italien ist Mitternacht am 13. Dezember in UTC der 12. Dezember um 23 Uhr, und `toISOString()` schreibt `2026-12-12T23:00:00.000Z`: Der gespeicherte Tag ist der Vortag. Das passiert östlich von Greenwich, also sieht es ein amerikanischer Leser auf seinem eigenen Computer nicht; dort zeigt sich der Fehler an anderer Stelle, mit `new Date('YYYY-MM-DD')` (Kapitel 12). Kapitel 12 behandelt die neutrale Form von Datumsangaben und die Funktionen, die von einem `Date` zu einem Kalendertag führen; hier genügt es zu wissen, dass `parseDate` einen Wert zum Anzeigen oder Umwandeln erzeugt, keinen String zum Speichern.

Das akzeptierte Format ist bewusst streng. Das Repository liest weder eine zweistellige Jahreszahl (`13.12.26`) noch "3. April 2026" noch "gestern", und nicht einmal das von Hand getippte ISO-Datum `2026-12-13`: Dafür braucht es eine Datumsauswahl, und die ist eine Komponente, die man vorschlägt, nicht in der Seite erfindet. Die Grenze muss in der Fehlermeldung stehen, mit einem Beispiel im Format des Benutzers: "Schreiben Sie das Datum so: 13.12.2026."

### Das Zahlenfeld

Das Feld `<input type="number">` sieht nach der Lösung aus, ist es aber für dieses Problem nicht. Das Format, das es akzeptiert, hängt vom Browser und von der Sprache des Browsers ab, nicht von den Einstellungen der Anwendung: Der eine akzeptiert das Komma, der andere nur den Punkt, keiner akzeptiert Tausendertrennzeichen. Ein italienischer Benutzer, der `1.234,5` schreibt, sieht vielleicht, wie das Feld den Text ablehnt, und der Wert, den der Code liest, ist leer, ohne Meldung. Das Zahlenfeld hat für Beträge noch andere Mängel: Das Mausrad ändert den Wert, und die Pfeiltasten erhöhen ihn um eins. Das Attribut `inputmode="decimal"` öffnet auf dem Telefon die Zifferntastatur, ändert aber nicht das akzeptierte Format.

Deshalb ist ein Betragsfeld ein Textfeld, mit `inputmode="decimal"` und mit dem Einlesen des Textes im richtigen Moment. Wann? Während der Benutzer tippt, darf der Wert nicht neu formatiert werden: Das würde den Cursor unter seinen Fingern verschieben. Wenn er das Feld verlässt, wird der Text mit dem Zahlenformatierer normalisiert, mit den Dezimalstellen der Währung des Feldes (zwei für den Euro) und ohne Symbol: In `de-DE` wird `12345,5` zu `12.345,50`, und der neutrale Wert, `12345.5`, kommt in den Zustand der Anwendung. Kehrt der Benutzer ins Feld zurück, wird der Text mit Trennzeichen ohne Fehler wieder eingelesen. Die Währung steht nicht im Feld: Sie ist eine Beschriftung daneben, mit dem Formatierer geschrieben, oder steht im Hinweistext, wie es das Bestellformular in Anhang C tut ("Amount in euro"). So arbeitet der Kreislauf "verlassen, zurückkehren, wieder einlesen" nur mit der Zahl und hängt nicht davon ab, wie jede Region das Symbol oder den Code der Währung schreibt. `parseNumber` akzeptiert das Symbol trotzdem, aber für eingefügten Text, nicht für den Kreislauf des Feldes. Lässt sich der Text nicht einlesen, zeigt das Feld den Fehler und löscht nicht, was der Benutzer geschrieben hat. Der Fehler kommt, wie jeder Text, aus den Wörterbüchern und enthält ein mit dem Formatierer geschriebenes Beispiel, nicht ein von Hand geschriebenes: "Schreiben Sie den Betrag so: 1.234,50" in `de-DE`, oder `1234,50` in `it-IT`, das, wie gesehen, keinen Tausenderpunkt hat.

Das Designsystem hat noch kein Zahlenfeld und kein Betragsfeld. Das Kapitel benennt den Bedarf: Eine Komponente, die diesen Kreislauf (tippen, verlassen, Fehler, neutraler Wert) behandelt, ist sicherer als zehn Seiten, die ihn neu erfinden. Sie aber ohne Nachfrage zu erstellen verstößt gegen Regel 10, und das Repository lässt sie als Vorschlag stehen.

## Sortierung und Suche

Kapitel 10 hatte eine Notiz hinterlassen: Die `Table` sortierte Text mit der festen Sprache `'en'`. Ein Benutzer, der auf Deutsch oder Italienisch arbeitete, sah dieselbe Reihenfolge wie jemand, der Englisch spricht, nach den Regeln des Englischen und nicht seiner eigenen Sprache. In Kapitel 11 verwendet die Tabelle `compare` aus dem Kontext und folgt der aktuellen Region.

Der Vergleich hat drei Regeln, und alle drei müssen zusammen eingehalten werden:

- **Zahlen werden nach Wert sortiert**, nicht als Text. Sonst kommt `999` nach `1100`, weil das erste Zeichen `9` ist.
- **Datumsangaben werden nach Zeitpunkt sortiert**, nicht nach dem formatierten String. `12/13/2026` sortiert sich als Text nicht gut: `01/02/2027` käme vor `12/13/2026`.
- **Texte werden nach der Region sortiert**, mit `Intl.Collator` und `numeric: true`. So kommt `10` nach `9`, auch innerhalb eines Textes wie "Order 10", und `è` steht nahe bei `e`, nicht nach `z`.

Den ersten und den zweiten Punkt macht man am häufigsten falsch: Eine als Text sortierte Datumsspalte scheint zu funktionieren, solange die Datumsangaben alle im selben Jahr und im selben Format sind. Der dritte ist der, den Kapitel 10 nicht gesehen hat.

Der dritte Punkt verbirgt eine Entscheidung: Die alphabetische Reihenfolge hängt von der Sprache ab, nicht vom Land. Im Deutschen wird `ä` mit `a` sortiert, im Schwedischen nach `z`. Das Repository sortiert mit der Region des Formats, weil sie der einzige vollständige Code ist, den der Formatierer hat; für die sechs unterstützten Regionen stimmt das Ergebnis mit dem der Sprache überein. Hat das Produkt eines Tages Schwedisch, muss der Collator die Sprache der Texte erhalten, also die, in der der Benutzer die Namen liest.

Zwei Details vervollständigen die Regel. Der Collator verwendet nicht `sensitivity: 'base'`, das `e` und `è` gleich machen würde: Mit dieser Option hinge in einer Spalte mit beiden Wörtern die Reihenfolge der beiden von der Reihenfolge der Daten ab. Ohne sie entscheiden zuerst die Grundbuchstaben, und bei gleichen Buchstaben entscheiden die Akzente und dann die Großbuchstaben, wie in einem Wörterbuch: `perche`, `Perche`, `perché`, `pèrche` (das italienische Wort für "warum", mit und ohne Akzente) kommen immer in dieser Reihenfolge heraus, egal in welcher Reihenfolge sie beginnen, und ein Test prüft das. Leere Zellen müssen eigens behandelt werden: Heute sortiert `compare` sie als Text, und ein Wert `null` wird zum Wort "null". Eine Tabelle mit vielen leeren Feldern sollte sie alle nach unten setzen, in beiden Richtungen; das Repository tut das noch nicht, und es ist eine Grenze, die man in der Dokumentation der `Table` angeben muss.

Die Suche folgt einer ähnlichen Regel. `normalizeForSearch` entfernt Akzente und Großbuchstaben vor dem Vergleich, sodass "perche" "perché" findet und "Muller" "Müller". Der Vergleich geschieht auf beiden Seiten mit dem normalisierten Text, nicht nur bei der Suchanfrage: Ein Name mit Akzent in der Datenbank und einer ohne müssen sich mit derselben Anfrage finden.

Die Funktion entfernt die Zeichen, aber sie transliteriert nicht. Im Deutschen schreibt man "Müller" ohne Umlaut "Mueller", mit dem `e`, und "Mueller" findet "Müller" nicht: Die beiden normalisierten Texte sind `mueller` und `muller`. Dasselbe gilt für `ß`, das man `ss` schreibt. Eine Suche nach deutschen Namen braucht eine Regel mehr, die auf beiden Seiten `ü` durch `ue` ersetzt; das ist eine Regel der Sprache, und man fügt sie nur hinzu, wenn das Produkt sie verlangt, mit einem Test.

Andere Fälle, die die Normalisierung nicht abdeckt und die man kennen sollte, bevor man eine Suche "ohne Rücksicht auf Akzente" verspricht: `ł`, `ø`, `đ` und `ß` ändern sich nicht, weil sie keine Buchstaben mit Akzent sind, sondern andere Buchstaben, und "Lodz" findet "Łódź" nicht; im Japanischen entfernt sie das Zeichen, das die Silbe ändert, und `ガ` wird zu `カ`, einer anderen Silbe; im Türkischen findet das punktlose `ı` kein `i`. All das braucht Transliteration, die das Kapitel unter den Vorschlägen lässt.

Eine weitere Grenze muss man angeben: Die Normalisierung entfernt Akzente, aber in manchen Sprachen ändert ein Akzent die Bedeutung. Im Deutschen sind `schön` und `schon` verschiedene Wörter, und bei dieser Suche muss man hinnehmen, dass beide gefunden werden. Wer einen Eigennamen sucht, ist mit dem breiteren Ergebnis fast immer zufrieden; wer einen Fachbegriff sucht, vielleicht nicht.

## Die Ansicht der Einstellungen

Wer Sprache oder Format ändert, muss das Ergebnis sofort sehen. Eine gut gemachte Ansicht der Einstellungen hat drei Teile: die Wahl der Sprache, die Wahl des Formats und eine Live-Vorschau, die dasselbe Datum, denselben Betrag und dieselbe Zahl mit den beiden Entscheidungen geschrieben zeigt. Die Vorschau hilft, die Folgen vor dem Bestätigen zu verstehen: Eine Person, die `en-GB` wählt, muss sehen, wie sich das Datum von `Dec 13, 2026` zu `13 Dec 2026` und die Uhrzeit von `5:05 PM` zu `17:05` ändert.

Die Wahl muss gelten, ohne die Seite neu zu laden: Die zwei Provider stehen weit oben im Komponentenbaum, und den Wert zu ändern zeichnet sie alle neu. Das Speichern im Profil geschieht nach der Bestätigung, nicht bei jedem Klick, weil eine Vorschau, die bei jedem Tastendruck speichert, eine Falle ist: Der Benutzer, der aus Neugier `de-DE` ausprobiert, hat am Ende ein geändertes Profil.

Die Namen der Regionen in der Auswahl sind Text der Oberfläche, und sie gehören in die Sprache der Texte. Im Repository hat die Liste `regions` sie auf Englisch ("Germany (de-DE)"), im Code geschrieben: Das ist in Ordnung für die Werkzeugleiste von Storybook, die Entwickler verwenden, aber in einer Ansicht für den Benutzer würde es gegen Regel 12 verstoßen. Es braucht keine Schlüssel in den Wörterbüchern: `Intl.DisplayNames` kennt die Namen von Ländern, Sprachen und Währungen in jeder Sprache (`DE` ist auf Englisch "Germany" und auf Deutsch "Deutschland", `USD` ist auf Deutsch "US-Dollar"). Wie jede Verwendung von Intl gehört es in `formats.ts`, nicht in die Ansicht.

Das Repository enthält diese Ansicht noch nicht. Sie muss mit den vorhandenen Komponenten gebaut werden: `Card` für das Panel, `ComboBox` für die Wahl der Region, `Button` zum Bestätigen und zum Abbrechen. Kapitel 15 führt die Ansichtsmuster ein, und das wird eine Bearbeitungsansicht. Fehlt eine Komponente für eine Auswahl mit Vorschau, muss man sie vorschlagen, nicht erstellen.

## Aufzählungen, Einheiten und Namen

Zahlen und Datumsangaben sind die häufigsten Formate, aber nicht die einzigen. Drei Fälle tauchen in jeder Anwendung früh auf, und Intl deckt sie alle ab. Das Repository hat sie noch nicht; wenn man sie braucht, fügt man sie nach derselben Regel zu `formats.ts` hinzu.

- **Aufzählungen.** "rot, grün und blau" auf Deutsch, "red, green, and blue" im amerikanischen Englisch, mit dem Komma vor der Konjunktion. `Intl.ListFormat` schreibt sie nach der Regel der Sprache, auch mit "oder" statt "und". Eine mit `join(', ')` und einem von Hand geschriebenen `' und '` zusammengesetzte Aufzählung ist Text im Code, und sie macht die Zeichensetzung in der Hälfte der Sprachen falsch.
- **Maßeinheiten.** `12,5 kg`, `60 Meilen pro Stunde`, `1 Kilometer`: `Intl.NumberFormat` mit `style: 'unit'` schreibt die Einheit in der richtigen Sprache, abgekürzt oder ausgeschrieben, und mit dem Plural. Man darf das Schreiben nicht mit der Umrechnung verwechseln: Intl schreibt Meilen, aber es rechnet Kilometer nicht in Meilen um. Das metrische oder das imperiale System ist eine weitere Einstellung, die das Repository nicht hat und die man nicht ohne Nachfrage aus der Region ableitet.
- **Namen von Ländern, Sprachen und Währungen.** `Intl.DisplayNames` kennt sie in jeder Sprache, wie bei der Ansicht der Einstellungen gesehen. Das ist der Weg, "US-Dollar" in einer Fußnote einer Tabelle zu zeigen, ohne den Wörterbüchern Dutzende Schlüssel hinzuzufügen.

Aufzählungen und Namen folgen der Sprache der Texte, nicht dem Format: Es sind Wörter, keine Daten. Das ist dieselbe Trennung wie im Rest des Kapitels, an der Grenze angewendet. Ein Formatierer für Aufzählungen muss also mit der Sprache von `LanguageProvider` erzeugt werden, und das Formatmodul muss sie erhalten.

## Außerhalb des Bildschirms

Die Einstellungen des Benutzers gelten nicht nur im Browser. Eine Enterprise-Anwendung erzeugt E-Mails, PDFs, Exporte und Benachrichtigungen, und jedes davon wird anderswo geschrieben, oft auf dem Server. Formatiert der Server ein Datum mit seinem eigenen Standardformat, erhält der Benutzer, der `en-GB` gewählt hat, in der E-Mail amerikanisches Datum, und die Ansicht der Einstellungen scheint nicht zu funktionieren.

Es gibt drei Regeln:

- **Die Einstellungen leben im Profil, nicht nur im Browser.** Der Server liest sie von dort, wenn er eine E-Mail oder ein PDF schreibt, und verwendet dieselben Funktionen oder Funktionen mit denselben Tests. `createFormatters` hängt nicht von React ab und läuft auch in Node.
- **Ein Dokument für eine Person verwendet die Einstellungen dieser Person.** Eine für einen Kunden gedruckte Rechnung verwendet die Einstellungen des Kunden, nicht die des Mitarbeiters, der sie druckt.
- **Eine Datei für ein Programm verwendet die neutrale Form.** Ein Export, der in einem anderen System landet, schreibt Zahlen mit dem Punkt und Datumsangaben in ISO und gibt das in der Kopfzeile oder in der Dokumentation an.

Der schwierige Fall ist die CSV-Datei, die in Excel geöffnet wird. Excel liest die CSV mit den Einstellungen des Computers: In Italien und in vielen europäischen Ländern erwartet es das Semikolon als Spaltentrennzeichen und das Komma als Dezimalzeichen. Eine CSV in neutraler Form, mit Kommas zwischen den Spalten und dem Punkt in den Dezimalstellen, öffnet sich in einer einzigen Spalte oder mit den Zahlen in Datumsangaben verwandelt. Mit amerikanischen oder britischen Einstellungen öffnet sich dieselbe CSV richtig, und genau deshalb kommt der Fehler meist von den europäischen Kollegen. Es gibt keine Lösung, die für alle funktioniert: Entweder man erzeugt zwei Exporte, einen für Programme und einen für Menschen, oder man exportiert in einem Format, das die Typen mitträgt, wie eine echte Excel-Datei. In beiden Fällen muss die Entscheidung getroffen und dokumentiert werden, nicht dem Zufall überlassen.

Zwei Details der CSV für Menschen. Excel erkennt die Kodierung UTF-8 nur, wenn die Datei mit der BOM beginnt, drei unsichtbaren Bytes (`EF BB BF`): Ohne sie wird "Müller" zu "MÃ¼ller". Und eine Zelle, die mit `=`, `+`, `-` oder `@` beginnt, wird als Formel gelesen: Ein Kundenname wie `=HYPERLINK(...)` wird zu einem Link, den niemand geschrieben hat. Die Verteidigung ist, diesen Zellen einen Apostroph voranzustellen, und Excel zeigt sie dann als Text.

## Barrierefreiheit der Formate

Ein Screenreader liest, was geschrieben steht, und manche Formate lesen sich schlecht. `1,2 Mio.` wird vielleicht Buchstabe für Buchstabe gelesen; `13. Dez.` als "13. Dez.", ohne zu verstehen, dass der Dezember gemeint ist. Für kompakte Zahlen bietet Intl die lange Form (`compactDisplay: 'long'` schreibt `1,2 Millionen`), geeignet, wenn der Platz es erlaubt. Für Datumsangaben führt Kapitel 12 das Element `time` mit dem Datum in ISO-Form im Attribut `datetime` ein.

Die relative Zeit hat dasselbe Problem in anderer Form: "gestern" ist für den, der es liest, klar, aber der genaue Wert muss auch ohne Maus erreichbar sein. Ein Tooltip, der nur beim Überfahren mit der Maus erscheint, reicht nicht: Das vollständige Datum muss auch für die Tastatur und den Screenreader verfügbar sein, zum Beispiel als versteckter Text oder im Attribut des Elements `time`.

## Im Katalog und in den Tests

Der Storybook-Katalog hat jetzt zwei Auswahlen in der Werkzeugleiste: Language, die es schon gab, und Format, die die Region wählt. Der Wert von Format erreicht jede Story aus dem globalen Kontext, wie die Sprache, und eine Story kann ihn mit `globals` festlegen. Die Story `Translations/Formats` zeigt eine Bestellzahl mit ihrem Plural, eine Zahl, einen Betrag, einen Prozentsatz, ein Datum, eine Uhrzeit und eine relative Zeit; die Storys `UnitedStatesFormat` und `GermanLanguageAndFormat` setzen sie auf eine andere Kombination aus Sprache und Format.

Die Tests vergleichen die Strings, die Intl erzeugt, mit einer Vorsicht: Intl verwendet geschützte Leerzeichen, und vor dem Eurosymbol steht ein Leerzeichen, das nicht das der Tastatur ist. `formats.test.mjs` normalisiert die Leerzeichen vor dem Vergleich und prüft die Werte, die zählen: das Trennzeichen, die Stellung des Symbols, die Gestalt des Datums, das Einlesen von Zahlen und Datumsangaben.

Diese Tests hängen von den Daten von Intl ab, die sich mit der Version von Node und des Browsers ändern. Das ist beim Schweizer Apostroph passiert, und es kann bei der Abkürzung eines Monats oder beim Leerzeichen vor dem Prozentzeichen passieren. Ein Test, der nach einem Update fehlschlägt, ist nicht unbedingt ein Fehler im Code: Man muss ihn lesen, und wenn das neue Format richtig ist, wird der Test aktualisiert. Für die Fälle, in denen nur ein Teil zählt, etwa das Trennzeichen, lässt `formatToParts` dich diesen Teil prüfen, ohne vom Rest des Strings abzuhängen. Auch der Browser des Benutzers kann andere Daten haben als Node: Ein auf dem Server geschriebenes PDF und eine im Browser gezeigte Seite können sich um ein Leerzeichen unterscheiden.

Die Tests laufen mit `node --test`, ohne neue Abhängigkeiten: Node liest die TypeScript-Datei direkt, wie es die Prüfung der Wörterbücher tut. Du brauchst Node 22.18 oder neuer, wie `package.json` angibt. Das Repository fügt keine Testbibliothek hinzu: Regel 7 verlangt, das mit dem Benutzer zu bestätigen, und diese Prüfungen brauchen keine.

Eine Grenze der Tests: Sie prüfen die Funktionen, nicht die Darstellung im Browser. Die Prüfung von Storybook (`build:storybook`) sagt, dass die Storys kompilieren, aber nicht, dass die Auswahl Format sichtbar und lesbar ist. Das prüft man, indem man den Katalog öffnet, wie bei jeder neuen Story.

## Prüfungen

`npm run check:formats` tut zwei Dinge. Das erste durchsucht die Dateien des Designsystems und der Anwendung nach der Verwendung von `Intl.` und nach von Hand geschriebenen Sprachcodes und meldet jede Zeile mit Datei und Zeilennummer. Das zweite führt die Tests aus. Beides steckt in `npm run check`, nach der Prüfung der Wörterbücher.

Die Prüfung ist nicht perfekt. Sie sucht nach Text, nicht nach Bedeutung: Ein String `'it-IT'` in einem Kommentar wird gemeldet, und ein in Stücken gebautes Format (`'it' + '-IT'`) kommt durch. Die Prüfung ist da, um Gewohnheiten zu stoppen, nicht um zu beweisen, dass der Code richtig ist. Dafür gibt es die Tests und die Durchsicht.

## Regeln für die KI

Ein KI-Assistent, der eine Oberfläche schreibt, neigt dazu, `toFixed(2)` für einen Betrag zu schreiben, `new Date(text)` für ein getipptes Datum und `'it-IT'` für die Region. Das sind drei verschiedene Gewohnheiten, und alle drei zerbrechen das System. Die `CLAUDE.md` des Repositorys hat jetzt eine Regel für die Formate, Nummer 17. Kurz gefasst sagt sie drei Dinge. Zahlen, Beträge, Prozente, Datum und Uhrzeit werden nur mit den Funktionen aus `src/i18n/formats.ts` (`useFormatters()`) formatiert und eingelesen, nie mit `Intl`, mit `toLocaleString` oder mit von Hand geschriebenen Sprachcodes (`'it-IT'`), und Texte werden mit `compare` sortiert. Die Sprache der Texte und das Format des Benutzers sind zwei getrennte Entscheidungen: Man leitet das eine nicht aus dem anderen ab. Eine vom Benutzer getippte Zahl oder ein getipptes Datum liest man mit `parseNumber` oder `parseDate` ein, nicht mit `parseFloat` oder `new Date(text)`, und speichert sie in neutraler Form.

Jeder Teil der Regel antwortet auf einen Fehler, den das Kapitel gezeigt hat. Das Verbot von direktem `Intl` verhindert feste, im Code verstreute Formate. Die Trennung von Sprache und Format verhindert, dass man das Datum aus dem Englischen ableitet. Das Einlesen mit `parseNumber` verhindert, dass aus `1.234,5` `1.234` wird, also eine Zahl, die um den Faktor tausend falsch ist.

Der Beispielprompt im Repository verlangt eine Tabelle mit Beträgen und Datumsangaben im Format des Benutzers. Er steht in `ai/example-prompts.md` und sagt dem Assistenten, über die Formatierer zu gehen, ohne Regionen von Hand zu schreiben.

Regel 17 kommt mit diesem Kapitel in die `CLAUDE.md` und gilt von hier an für jede aktive Version: Alle folgenden Versionen, bis 15, enthalten `formats.ts` und die Prüfung `check:formats`.

## Das Repository nach diesem Kapitel

Das Repository hat eine neue Version, `design-system/chapter-11/`, eine Kopie der Version aus Kapitel 10 mit dem Formatmodul. Für die, die die Komponenten verwenden, ändert sich wenig: `Table` sortiert mit der aktuellen Region, und `Table.stories.tsx` und `example-app/main.tsx` formatieren Beträge mit `useFormatters()` statt mit `Intl`. Keine neuen Komponenten, keine neuen Abhängigkeiten.

Nicht enthalten, vom Kapitel als Vorschläge genannt: das Betragsfeld, der Kalender, die Ansicht der Einstellungen, Aufzählungen, Einheiten und Namen mit `Intl.DisplayNames`, die Transliteration für die deutsche Suche, leere Zellen unten in der Sortierung.

Das neue Modul ist `src/i18n/formats.ts`. Der Übersetzer zieht nach `src/i18n/translator.ts` um, weil die Zahl im Plural der Region folgt; die Provider und die Hooks bleiben in `src/i18n/index.tsx`, und die Prüfung lebt in `src/i18n/check-formats.mjs`. Die Abbildungen des Kapitels stehen im Ordner `images/` neben den Kapiteln, mit Namen, die mit `11-` beginnen.

## Ausprobieren

Aus dem Ordner `design-system/chapter-11/`:

```bash
npm ci
npm run check:formats
npm run storybook
```

Öffne im Katalog `Translations/Formats`. Mit der Auswahl Language auf English und Format auf `de-DE` muss das Datum als `13.12.2026` erscheinen und die Zahl mit dem Komma. Stelle dann Format auf `en-US`: Das Datum wird zu `Dec 13, 2026` und die Uhrzeit zu `5:05 PM`, während die Texte auf Englisch bleiben. Setze schließlich Format auf `it-IT` mit der Sprache Englisch: Das Datum ist `13 dic 2026`, mit dem Monat auf Italienisch, wie der Abschnitt über das Format, das eine Sprache trägt, erklärt.

## Häufige Fragen

**Warum wird `1.5` auf Italienisch abgelehnt und nicht als anderthalb gelesen?** Weil das System nicht wissen kann, ob der Schreibende anderthalb oder fünfzehn meint. Eine Fehlermeldung mit einem Beispiel ist besser als ein falscher Betrag.

**Kann ich das Format des Benutzers ohne den Provider haben?** Ja: `createFormatters(preferencesFor('en-US'))` liefert die Formatierer außerhalb von React, zum Beispiel in einem Export oder einem Skript. In einer Komponente ist der Provider der richtige Weg, weil er die Einstellungen an einer einzigen Stelle hält.

**Warum steht die Währung nicht im Format?** Weil die Währung zu den Daten gehört. Eine Bestellung in Dollar bleibt auch für einen italienischen Benutzer in Dollar. Das Format sagt, wie dieser Dollar geschrieben wird.

**Warum sind die Monate mit der Sprache Englisch und dem italienischen Format auf Italienisch?** Weil der Monatsname Teil des Formats ist und das Format ein ganzer Code ist. Will das Produkt die Monate in der Sprache der Texte, verwendet es den numerischen Stil des Datums; einen Code wie `en-IT` zusammenzusetzen ändert auch die Zahlentrennzeichen.

**Wenn `1.234` in zwei Regionen gültig ist, wie vermeidet man den Fehler?** Nicht beim Einlesen, das nicht wissen kann, was der Benutzer meinte, sondern mit der Oberfläche: Das Feld schreibt den gelesenen Wert im Format des Benutzers neu, und wichtige Vorgänge zeigen vor der Bestätigung eine Zusammenfassung.

**Brauche ich eine Datumsbibliothek?** Nicht in diesem Kapitel. `Intl` deckt das Formatieren, das Einlesen nach den Regeln der Region und die relative Zeit ab. Die Berechnungen (Arbeitstage, Zeitzonen, Wiederholungen) sind das Thema der Kapitel 12 und 13, die statt einer Bibliothek einige eigene Funktionen wählen und sagen, wann man die Entscheidung überdenken sollte.

## Zusammenfassung

- Sprache und Format sind zwei getrennte Entscheidungen, mit zwei getrennten Providern: `LanguageProvider` und `FormatProvider`. Das Format bringt die Monatsnamen seiner Sprache mit.
- Die Formateinstellungen sind Region, Uhrzeit, Währung und erster Tag; sie werden in einer festen Reihenfolge gewählt und nicht aus dem Browser gespeichert.
- Zahlen, Beträge, Datum und Uhrzeit laufen über `formats.ts`, das Intl verwendet und keine Formate von Hand schreibt.
- Beträge werden als Zahl und Währung gespeichert, mit den Dezimalstellen der Währung; das Designsystem zeigt sie, es berechnet sie nicht.
- Getippte Datumsangaben und Zahlen werden mit der Region des Benutzers eingelesen, und wenn sie sich nicht einlesen lassen, werden sie abgelehnt. Ist ein Text in zwei Regionen gültig, zeigt die Oberfläche den gelesenen Wert.
- Die relative Zeit funktioniert für die Woche; darüber hinaus das Datum.
- Die Sortierung folgt bei Zahlen und Datumsangaben dem Wert und bei Texten der Region.
- Die Einstellungen gelten auch außerhalb des Bildschirms: in E-Mails, PDFs und Exporten.
- `npm run check:formats` prüft die Verwendung von Intl und führt die Formattests aus.

## Häufige Fehler

- **Ein `Intl.NumberFormat('it-IT')` in der Komponente.** Das Format steht fest im Code, und die Region zu ändern verlangt, es zu suchen. Verwende `useFormatters()` oder übergib den Formatierer als Eigenschaft, wenn die Komponente nicht unter einem Provider steht.
- **Ein als Text sortiertes Datum.** Es funktioniert, solange die Datumsangaben im selben Jahr und im selben Format sind. Sortiere den Wert `Date`, wie es `compare` tut.
- **Ein als formatierter Text gespeicherter Betrag.** `"1.120,00 €"` lässt sich nicht addieren, vergleichen oder in einer anderen Region lesen. Speichere `1120` und die Währung.
- **`parseFloat` auf italienischer Eingabe.** `parseFloat('1.234,5')` ist `1.234`, ohne Fehler: eine um den Faktor tausend falsche Zahl, die keine Prüfung meldet. Verwende `parseNumber`.
- **Das Format aus der Sprache gewählt.** Ein Code `en`, der amerikanisches Datum mitbringt: Die Sprache sagt das Format nicht, und der Provider existiert gerade, um sie zu trennen.
- **Zwei Dezimalstellen für jeden Betrag.** `toFixed(2)` oder `number(n, 2)` sind mit dem Yen und mit dem kuwaitischen Dinar falsch. Verwende `amount`, das die Dezimalstellen der Währung kennt.
- **Mit den Dezimalzahlen von JavaScript berechnete Beträge.** `0.1 + 0.2` ist nicht `0.3`. Das Format verbirgt den Fehler, aber die Daten bleiben falsch. Gerechnet wird in Cent oder auf dem Server.
- **Die E-Mail mit dem Format des Servers.** Die Einstellungen gelten für alles, was der Benutzer liest, nicht nur für die Seite.
- **`toISOString()` auf einem von `parseDate` gelesenen Datum.** Östlich von Greenwich (zum Beispiel in Italien) ist der gespeicherte Tag der Vortag. Kapitel 12 erklärt, wie man einen Kalendertag speichert.
- **Relative Zeit in einer Seite, die lange offen bleibt.** "Heute" bleibt "heute", bis die Seite neu gezeichnet wird. Berechne sie in Abständen neu oder zeige das genaue Datum.

## Kontrollfragen

- Jedes Datum, jede Uhrzeit, jeder Betrag und jede Zahl der Komponente läuft über `useFormatters()` oder `formats.ts`.
- Außerhalb des Moduls ist kein Regionscode von Hand geschrieben, außer als Standardwert.
- Beträge werden als Zahl und Währung gespeichert, nie als Text.
- Eine getippte Zahl wird mit `parseNumber` eingelesen, und ein ungültiger Wert zeigt einen Fehler mit einem Beispiel.
- `Table` sortiert Zahlen und Datumsangaben nach Wert und Texte nach Region.
- Kein Betrag verwendet eine feste Anzahl von Dezimalstellen: Die Dezimalstellen kommen von der Währung.
- E-Mails, PDFs und Exporte für Menschen verwenden die Einstellungen des Benutzers; Dateien für andere Programme verwenden die neutrale Form.
- `npm run check:formats` läuft durch.

## Übung

Füge der Bestelltabelle eine Spalte "Lieferung" hinzu, mit einem Datum pro Zeile. Zeige sie im Format `medium`, und wenn das Datum innerhalb von sechs Tagen liegt, zeige es als relative Zeit. Sortiere die Spalte nach Datum, nicht nach Text, und prüfe, dass die Tabelle mit `Language` auf Deutsch und `Format` auf `en-US` funktioniert. Füge dann in `formats.test.mjs` einen Test für den Zeitraum hinzu, der den Jahreswechsel überschreitet (28. Dezember – 3. Januar): Was gibt `range` aus?

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
