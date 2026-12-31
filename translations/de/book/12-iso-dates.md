<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 10 und 11
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 12: Datumsangaben, ISO-Format und Anzeigeformat

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du für jedes Datum den richtigen Datentyp wählst, es im ISO-Format speicherst und es anzeigst und einliest, ohne den Tag zu verschieben.

Ein Datum lebt in zwei Formen. In den Daten ist es ein genauer Wert, immer gleich geschrieben: `2026-12-13`. Auf dem Bildschirm ist es ein Text für einen Menschen: "13. Dezember 2026", "13.12.26", "nächsten Sonntag". Fehler entstehen, wenn die beiden Formen verwechselt werden: Man speichert den Text, sortiert nach dem angezeigten Format, konvertiert mit einer Funktion, die den Tag verschiebt. Dieses Kapitel legt die Form der Daten fest, die Anzeigeform und die Umwandlungen zwischen beiden, in beide Richtungen.

Kapitel 11 hat schon die allgemeine Regel festgelegt: Daten werden in neutraler Form gespeichert, und das Format dient nur dazu, sie anzuzeigen und einzulesen. Hier gilt die Regel für Datumsangaben, bei denen ein Fehler am meisten kostet. Ein Datum, das sich um einen Tag verschiebt, macht keinen Lärm: Es erscheint in der Tabelle, in der E-Mail, im PDF, und niemand bemerkt es, bis eine Beschwerde kommt.

Version des Designsystems: `design-system/chapter-12/`. Sie geht von der Version aus Kapitel 11 aus, weil Datumsangaben die Formatierer und die Einstellungen verwenden, die Kapitel 11 einführt.

## Zwei Formen desselben Datums

Die Form in den Daten dient dem Programm: Sie wird verglichen, sortiert, in einer Datenbank gespeichert, an eine API geschickt. Die Form auf dem Bildschirm dient einem Menschen: Sie muss in seiner Sprache und in seiner Art, Datumsangaben zu schreiben, lesbar sein.

Die erste Form wählst du einmal. Die zweite ändert sich mit dem Benutzer. Eine Bestellung vom 13. Dezember 2026 ist derselbe Tag für einen deutschen Benutzer, der ihn als "13.12.2026" liest, und für einen amerikanischen Benutzer, der ihn als "12/13/2026" liest. In der Datenbank ist es ein einziges Datum.

![Zwei Spalten nebeneinander: In den Daten ist das Datum 2026-12-13, eine einzige Form; auf dem Bildschirm wird dasselbe Datum je nach Region zu 13. Dezember 2026 oder 13.12.26](images/12-01-two-forms-of-the-date.svg)

*Abbildung 12.1: In den Daten hat das Datum eine einzige Form, ISO; auf dem Bildschirm nimmt es das Format des Benutzers an und wird immer aus den Daten neu erzeugt.*

Die Regel des Repositorys passt in einen Satz: in Daten und beim Austausch eine einzige Form, auf dem Bildschirm die des Benutzers. Der Text wird immer aus den Daten abgeleitet. Den umgekehrten Weg, vom Text zu den Daten, gibt es nur an einer Stelle: wenn der Benutzer ein Datum eintippt, und dort läuft es durch eine Einlesefunktion, die den Text ablehnen kann.

Was passiert, wenn du den angezeigten Text speicherst? Drei Probleme, eines nach dem anderen. Das erste ist die Sortierung: Als Text sortiert landen die Datumsangaben `01/12/2026`, `02/01/2026` und `13/12/2025` in der falschen Reihenfolge, und Januar 2026 erscheint vor Dezember 2025. Das zweite ist das Einlesen: Mit einer anderen Region wird dieselbe Zeichenkette zu einem anderen Datum. Das dritte ist die Umwandlung: Jedes Umschreiben der Zeichenkette in ein anderes Format riskiert, Tag und Monat zu vertauschen. `"03/12/2026"` sagt allein nicht, ob es der 3. Dezember oder der 12. März ist.

## Das Format ISO 8601

ISO 8601 ist der internationale Standard, um Datum und Uhrzeit zu schreiben. Das Format des Tages ist das einfachste: `YYYY-MM-DD`, mit vierstelligem Jahr und zweistelligem Monat und Tag.

```text
2026-12-13
```

Es hat eine Eigenschaft, die mehr wert ist als jede andere: Die alphabetische Reihenfolge entspricht der chronologischen. `2026-02-01` kommt vor `2026-12-01`, auch wenn man als Text sortiert, ohne es zu lesen und ohne die Sprache des Betrachters zu kennen. Jede Datenbank, jede Tabellenkalkulation und jede Programmiersprache sortiert es so.

Die Eigenschaft gilt nur, wenn die Form immer dieselbe ist: vier Ziffern für das Jahr, zwei für Monat und Tag. `2026-1-3` bricht sie, ebenso ein Jahr mit fünf Ziffern oder mit Vorzeichen, das ISO für historische Datumsangaben erlaubt. Das Repository akzeptiert nur Jahre von `0000` bis `9999`.

Das Format hängt weder von der Zeitzone noch von der Sprache ab. `2026-12-13` ist derselbe Tag in Rom, in New York und in Tokio.

### Die Uhrzeit, das Datum mit Uhrzeit und der Offset

Wenn auch die Uhrzeit gebraucht wird, fügt ISO ein `T` und die Uhrzeit im Format `hh:mm:ss` hinzu:

```text
2026-12-13T09:30:00
```

Diese Form hat keine Zeitzone: Sie ist eine lokale Uhrzeit, "9:30 an einem bestimmten Tag, wo auch immer sich die Person befindet, die sie geschrieben hat". Für einen Zeitpunkt, also einen genauen Punkt in der Zeit, fügst du die Zeitzone hinzu, auf zwei Arten: das `Z`, das UTC bedeutet, oder den Offset gegenüber UTC.

```text
2026-12-13T09:30:00Z        # UTC: 9:30 in Greenwich
2026-12-13T10:30:00+01:00   # the same instant, seen from Rome in winter
```

Kapitel 13 ist den Zeitzonen und der Sommerzeit gewidmet. Hier genügt es zu wissen, dass beide Schreibweisen denselben Zeitpunkt ausdrücken und dass ein Datum mit Uhrzeit ohne Zeitzone keinen Zeitpunkt bezeichnet.

### ISO 8601 und RFC 3339

RFC 3339 ist ein Profil von ISO 8601, das für das Internet gedacht ist: Es nimmt einige Formen des Standards und macht sie verbindlich. Für Zeitpunkte verlangt es die Zeitzone, das `Z` oder den Offset. Es erlaubt kleingeschriebenes `t` und `z` und, als Entscheidung der Anwendung, ein Leerzeichen statt des `T`. Es hat außerdem eine Konvention, die ISO nicht hat: Der Offset `-00:00` sagt "die Uhrzeit ist in UTC, aber wir kennen die örtliche Zeitzone nicht".

Wenn eine API mit Zeitpunkten arbeitet, ist die zu verwendende Form die von RFC 3339 mit großem `T`, weil jede Sprache sie ohne Überraschungen liest. Das Repository akzeptiert das `T` und nicht das Leerzeichen. Für den Kalendertag bleibt die Form `YYYY-MM-DD`.

Das Repository weicht in drei Punkten von RFC 3339 ab, die im Kommentar von `parseIsoInstant` angegeben sind. Es akzeptiert Minuten ohne Sekunden (`T09:00Z`), was RFC 3339 nicht erlaubt. Es lehnt die Schaltsekunde `:60` ab, die `Date` nicht darstellen kann. Es akzeptiert `-00:00`, behandelt es aber als UTC und verliert die Bedeutung "örtliche Zeitzone unbekannt".

### Dauern, Intervalle und Wochen

ISO definiert auch Dauern (`P3D` für drei Tage, `PT2H` für zwei Stunden), Intervalle (`2026-12-01/2026-12-31`) und Wochen (`2026-W51`, die einundfünfzigste Woche des Jahres 2026). Das Repository verwendet Dauern und Intervalle nicht in Oberflächen: Formulare brauchen zwei Datumsangaben, und die Dauer wird berechnet. Nützlich sind sie beim Austausch zwischen Systemen, wenn eine API einen Zeitraum beschreiben muss. Wochen haben eine eigene Falle, die das Kapitel im Abschnitt über Berechnungen behandelt.

### Was nicht ISO ist

Manche Formen sehen wie Datumsangaben aus, sind es im Sinne des Repositorys aber nicht:

- `13/12/2026`: ein regionales Format (italienisch, britisch, spanisch ...). Es hängt von der Region ab und gehört deshalb nicht in die Daten.
- `12-13-2026`: Monat vor Tag, wie in den Vereinigten Staaten. Es ist kein ISO.
- `2026-12-13 10:00`: Das `T` fehlt, und wenn es ein Zeitpunkt ist, fehlt die Zeitzone. Verschiedene Browser und Versionen von JavaScript haben es unterschiedlich gelesen: als lokale Uhrzeit, als UTC oder als ungültiges Datum.
- `2026-1-3`: Die Nullen fehlen. Der Vergleich als Text liefert ein falsches Ergebnis.

Die Funktion, die ein Datum erkennt, `parseIsoDate`, lehnt alle diese Formen ab und akzeptiert nur `YYYY-MM-DD`.

## Drei verschiedene Datentypen

"Datum" bedeutet nicht immer dasselbe. Das Repository hat drei Typen, und der Typ muss für jedes Feld gewählt werden, weil sich jeder anders verhält.

- **Der Kalendertag.** Ein Zahlungstermin, ein Geburtstag. Er hat keine Uhrzeit und keine Zeitzone: Der 31. Dezember ist überall der 31. Dezember. Er wird `2026-12-31` geschrieben.
- **Der Zeitpunkt.** Der Moment, in dem eine Bestellung erstellt wurde. Er ist ein Punkt in der Zeit, und auf welchen Tag er fällt, hängt von der Zeitzone des Betrachters ab. Er wird `2026-12-13T09:30:00Z` geschrieben.
- **Das lokale Datum mit Uhrzeit.** Die Öffnung eines Geschäfts um 9:00. Es hat keine Zeitzone, denn 9:00 ist die Ortszeit des Ortes, auch für jemanden, der aus Tokio darauf schaut. Es wird `2026-12-13T09:00` geschrieben, ohne `Z`.

Der Unterschied ist nicht theoretisch. Ein Fälligkeitsdatum, also ein Kalendertag, das als Zeitpunkt um Mitternacht UTC gespeichert wird, erscheint für alle westlich von Greenwich als Vortag. Ein Zeitpunkt, der als Tag gespeichert wird, verliert seine Uhrzeit, und der gespeicherte Tag hängt von der Zeitzone dessen ab, der ihn berechnet: Zwei Bestellungen, die um 23:30 und 00:30 Uhr römischer Zeit erstellt wurden, landen auf zwei verschiedenen Tagen, wenn ein Computer in Rom den Tag berechnet, und auf demselben Tag, wenn ein Server in London ihn berechnet, wo es 22:30 und 23:30 Uhr ist. Eine Öffnung um 9:00, die als Zeitpunkt gespeichert wird, ändert ihre Uhrzeit, wenn die Sommerzeit wechselt.

Der Typ muss im Code stehen. Das Repository verwendet drei getrennte Typen in TypeScript:

```ts
export type IsoDate = string & { readonly __brand: 'IsoDate' };             // the calendar date
export type IsoInstant = string & { readonly __brand: 'IsoInstant' };       // the instant, with time zone
export type LocalDateTime = string & { readonly __brand: 'LocalDateTime' }; // date and time, without time zone
```

Zur Laufzeit sind es Zeichenketten. Die Markierung `__brand` existiert nur für den Compiler: Eine beliebige Zeichenkette ist kein `IsoDate`, und um eines zu bekommen, gehst du über eine Funktion, die den Text prüft (`parseIsoDate`, `parseIsoInstant`, `parseLocalDateTime`). So bekommt eine Funktion, die einen Tag will, nicht versehentlich einen Zeitpunkt, und der Compiler meldet es.

Es gibt einen Vorbehalt. Die Markierung lässt sich mit `as IsoDate` erzwingen, und der Compiler glaubt es. Im Repository steht diese Typumwandlung nur in `iso.ts`, wo der Text gerade geprüft oder erzeugt wurde. Ein `as IsoDate` in einer Seite ist ein Fehler, der im Review zu melden ist.

Das häufigste Problem ist dieses: ein Feld "Fälligkeitsdatum", das im Browser eines Kollegen den Vortag zeigt, weil der Wert als Zeitpunkt behandelt wurde. Die Regel ist einfach: Jedes Feld gibt seinen Typ an, und der Typ ändert sich unterwegs nicht.

## Die Fallen von `Date`

Der Typ `Date` von JavaScript ist der Ort, an dem die meisten Datumsfehler entstehen. Er ist nicht falsch: Er ist ein Zeitpunkt und verhält sich wie einer. Das Problem ist, dass er auch für Kalendertage verwendet wird.

- **`new Date('2026-12-13')` ist Mitternacht UTC.** Auf einem Computer westlich von Greenwich ist der lokale Tag der 12. Dezember. Östlich von Greenwich (zum Beispiel in Deutschland oder Italien) scheint der Tag richtig; westlich davon (in Nord- und Südamerika) ist es der Vortag. Das Ergebnis hängt von der Zeitzone des Computers ab, der den Code ausführt. `new Date('2026-12-13T00:00')`, ohne Zeitzone, ist dagegen lokale Mitternacht: zwei fast gleiche Schreibweisen, zwei verschiedene Zeitpunkte.
- **Monate werden ab null gezählt.** `new Date(2026, 11, 13)` ist der 13. Dezember: Dezember ist Monat 11.
- **Werte außerhalb des Bereichs rutschen weiter.** `new Date(2026, 1, 31)` ist kein Fehler: Daraus wird der 3. März. `Date.parse` von V8 macht dasselbe mit `2026-02-30T10:00:00Z`, das zum 2. März wird.
- **Die Jahre 0 bis 99 werden zu 1900 und etwas.** `new Date(50, 0, 1)` und `Date.UTC(50, 0, 1)` sind 1950. Der Fall ist selten, aber ein ISO-Datum wie `0050-01-01` ist gültig, und eine Funktion, die es so weitergibt, verschiebt es um 1900 Jahre.
- **Formate, die nicht ISO sind, werden unterschiedlich gelesen.** `new Date('13/12/2026')` ist in manchen Umgebungen ungültig und ergibt in anderen ein falsches Datum.
- **`toISOString()` ändert den Tag.** Die Methode wandelt in UTC um. `new Date(2026, 11, 13, 0, 30).toISOString()` ergibt `2026-12-12T23:30:00.000Z`: In Rom ist es der 13., in UTC der 12. Für den lokalen Tag darf diese Methode nicht verwendet werden.
- **`JSON.stringify` ruft `toISOString()` auf.** Ein Objekt `{ dueDate: new Date(2026, 11, 13) }`, das an eine API geschickt wird, wird zu `{"dueDate":"2026-12-12T23:00:00.000Z"}`, wenn der Computer in Rom steht. Der Server erhält den 12. Der Fehler ist im Code nicht zu sehen: Nirgends steht eine Umwandlung. Der Abschnitt über die Grenze zum Server kommt darauf zurück.

Der korrekte Code ohne eigene Funktion zerlegt die ISO-Zeichenkette von Hand und verwendet den Konstruktor mit Zahlen, der lokal ist:

```ts
const [year, month, day] = iso.split('-').map(Number);
return dateFormat.format(new Date(year, month - 1, day));
```

Er ist korrekt, aber es ist eine Zeile, die jede Ansicht wiederholen müsste, und wer die Falle nicht kennt, kann sie falsch schreiben. Das Kapitel verlegt den Vorgang in eine einzige Funktion, `dateFromIsoDate`.

## Das Werkzeug

JavaScript hat einen neuen Standard, `Temporal`, der für ES2027 erwartet wird, mit getrennten Typen für jeden Fall: `PlainDate` für den Kalendertag, `Instant` für den Zeitpunkt, `PlainDateTime` für das lokale Datum mit Uhrzeit. Es ist die sauberste Lösung, und die drei Typen des Repositorys folgen ihren Namen. Aber Node 22, die Mindestversion des Repositorys, hat ihn nicht: `typeof Temporal` liefert `undefined`. In den Browsern kam die Unterstützung zu unterschiedlichen Zeiten: Chrome 144, Firefox 139, Safari 27.3, und Node ab Version 26 (geprüft im Dezember 2026 anhand der MDN-Daten). Solange das Minimum des Repositorys Node 22 ist, bleibt die Entscheidung.

Es gibt zwei Alternativen. Eine Datumsbibliothek (zum Beispiel `date-fns` oder `Luxon`) löst die schwierigen Fälle, aber sie ist eine neue Abhängigkeit, und Regel 7 der `CLAUDE.md` verlangt die Bestätigung des Benutzers. Die zweite ist, ein paar eigene Funktionen zu schreiben, nur für den Fall, den das Repository verwendet, ohne Berechnungen mit Zeitzonen.

Das Repository geht den zweiten Weg, in `design-system/chapter-12/src/date/iso.ts`. Die Datei arbeitet mit Text und Zahlen, wo nötig in UTC, und verwendet `Date` nur dort, wo der Wert in `Intl` oder in die Komponente geht. Die wichtigsten Funktionen:

| Funktion | Was sie tut |
| --- | --- |
| `parseIsoDate(text)` | Liefert das Datum, wenn es existiert, sonst `null` |
| `asIsoDate(text)` | Wie `parseIsoDate`, wirft aber einen Fehler: für Daten, die schon als Datum deklariert sind |
| `parseIsoInstant(text)` | Akzeptiert einen Zeitpunkt nur mit Zeitzone und nur, wenn Datum, Uhrzeit und Offset existieren |
| `parseLocalDateTime(text)` | Akzeptiert ein Datum mit Uhrzeit ohne Zeitzone, etwa `2026-12-14T09:00` |
| `isoDateFromDate(d)` | Von `Date` zum ISO-Text, mit dem lokalen Tag |
| `dateFromIsoDate(date)` | Vom ISO-Text zu einem `Date` um lokale Mitternacht |
| `today(clock)` | Das heutige Datum, mit der Uhr als Parameter |
| `addDays`, `addMonths` | Kalenderrechnung, ohne Stunden und ohne Zeitzone |
| `daysBetween` | Tage zwischen zwei Datumsangaben, mit Vorzeichen |
| `startOfWeek`, `startOfMonth`, `endOfMonth` | Grenzen eines Zeitraums |
| `businessDaysBetween`, `addBusinessDays` | Arbeitstage zählen und sich um eine bestimmte Zahl verschieben, mit den Feiertagen als Liste |
| `isoWeek(date)` | Nummer und Jahr der ISO-Woche |
| `ageInYears(birth, on)` | Das Alter an einem Datum, auch für jemanden, der am 29. Februar geboren ist |
| `isInRange(d, start, end)` | Wahr, wenn ein Datum in einem Bereich liegt, Grenzen eingeschlossen oder ausgeschlossen |

*Tabelle 12.1: die Funktionen von `iso.ts`.*

Drei Entscheidungen verdienen eine Erklärung. Die Feiertage stehen nicht im Code: Sie ändern sich je nach Land, Region und Unternehmen, und eine feste Liste wäre in wenigen Monaten falsch. Wer die Funktion verwendet, übergibt sie als Liste. `addMonths` kürzt auf den Tag, den es gibt: 31. Januar plus ein Monat ergibt den 28. Februar, nicht den 3. März. Die Monatsrechnung kann keinen Tag erfinden. Und die Datei verwendet nie `Date.UTC(year, …)` allein, wegen der Falle der Jahre 0 bis 99: Sie baut Datumsangaben mit `setUTCFullYear`, das das Jahr so nimmt, wie es ist.

Die Entscheidung hat ihren Preis. Die Funktionen decken den Fall des Repositorys ab und sonst nichts: keine Zeitzonen, keine Sommerzeit, keine anderen Kalender als den gregorianischen. Wenn das Projekt sie braucht, führt der Weg über die Bibliothek oder `Temporal`, und die Entscheidung muss mit dem Benutzer getroffen werden.

## Von den Daten zur Anzeige

Die Daten kommen als ISO ins System und verlassen es als ISO. Wenn sie angezeigt werden müssen, laufen sie durch eine einzige Funktion, die das Format des Benutzers wählt. Kapitel 11 hat die Formatierer (`useFormatters`) eingeführt, die von der Region und den Einstellungen abhängen, nicht von der Sprache der Texte.

Der Weg führt nur in eine Richtung:

![Schema mit zwei Wegen: vom eingetippten Text zu den Daten, mit parseDate und isoDateFromDate; von den Daten zur Anzeige, mit dateFromIsoDate, dem Formatierer der Region und dem Element time](images/12-02-iso-text-conversions.svg)

*Abbildung 12.2: die beiden Richtungen der Umwandlung, vom eingetippten Text zu den Daten und von den Daten zur Anzeige, mit einer Funktion pro Schritt.*

Von den Daten zum Text: Das ISO-Datum wird mit `dateFromIsoDate` zu einem `Date` um lokale Mitternacht, dann schreibt es der Formatierer der Region. Der Formatierer `date` aus Kapitel 11 hat drei Stile; in `de-DE` sind das `short` (13.12.26), `medium` (13.12.2026) und `long` (13. Dezember 2026). Die Wahl des Stils gehört zur Ansicht, nicht zu den Daten.

Warum funktioniert lokale Mitternacht? Weil das erzeugte `Date` und der Formatierer dieselbe Zeitzone verwenden, die des Computers. Der Tag geht als 13. hinein, und der Formatierer liest ihn als 13. Bekäme der Formatierer eines Tages eine andere Zeitzone, zum Beispiel die des Ereignisses in Kapitel 13, dürfte ein Kalendertag nicht über diesen Weg laufen: Die Zeitzone betrifft keine Tage.

### Datum und Uhrzeit zusammen

Für einen Zeitpunkt oder ein lokales Datum mit Uhrzeit brauchst du auch die Uhrzeit. Die Versuchung ist, die beiden Formatierer aus Kapitel 11 zu verbinden: `date(d) + ' ' + time(d)`. Das Ergebnis sieht auf den ersten Blick richtig aus, ist es im Allgemeinen aber nicht, weil die Region auch entscheidet, wie Datum und Uhrzeit verbunden werden:

| Region | Stil medium | Stil long |
| --- | --- | --- |
| de-DE | 13.12.2026, 10:30 | 13. Dezember 2026 um 10:30 |
| en-US | Dec 13, 2026, 10:30 AM | December 13, 2026 at 10:30 AM |
| it-IT | 13 dic 2026, 10:30 | 13 dicembre 2026 alle ore 10:30 |

*Tabelle 12.2: Datum und Uhrzeit verbunden, im Stil medium und long, in drei Regionen.*

Die Verkettung verliert das Komma und die Präposition, und in anderen Sprachen auch die Reihenfolge der Teile. Deshalb hat `formats.ts` einen weiteren Formatierer, `dateTime`, der `Intl` in einem Schritt nach Datum und Uhrzeit fragt, mit dem Stundenzyklus, den der Benutzer gewählt hat. Es ist dieselbe Regel, die Kapitel 10 auf Texte anwendet: Man baut keinen Satz aus Stücken.

### Das Element `time`

HTML hat ein Element für Datumsangaben, `<time>`, mit einem Attribut `datetime`, das die maschinenlesbare Form enthält:

```html
<time datetime="2026-12-13">13. Dezember 2026</time>
```

Der Text ist für den Menschen; das Attribut ist für Programme: Suchmaschinen, Skripte, die die Seite lesen, Tests, Erweiterungen. Es ist immer ISO, egal in welcher Sprache die Seite ist.

Eine Klarstellung, weil die gegenteilige Vorstellung verbreitet ist: Screenreader lesen den Text des Elements, nicht das Attribut. `<time>` macht ein schlecht geschriebenes Datum nicht barrierefrei. Wenn der Text "13.12.26" ist, hört der Zuhörer diese Zahlen. Die Barrierefreiheit liegt im Text, den du wählst, und der Abschnitt über Barrierefreiheit kommt darauf zurück.

### Die Komponente `DateText`

Die Komponente `DateText` schreibt das Element `time`. Der Datentyp ist eine Eigenschaft, keine Vermutung:

```tsx
import { DateText, asIsoDate, parseIsoInstant, parseLocalDateTime } from '../src';

<DateText kind="day" value={asIsoDate('2026-12-13')} style="medium" />
<DateText kind="instant" value={order.createdAt} style="short" />
<DateText kind="local" value={store.opening} />
```

Für den Tag ist `value` ein `IsoDate`. Für den Zeitpunkt ist es ein `IsoInstant`, und die Komponente zeigt ihn mit Datum und Uhrzeit in der Zeitzone und im Format des Betrachters; mit `withTime={false}` zeigt sie nur das Datum. Für das lokale Datum mit Uhrzeit ist es ein `LocalDateTime`, das so angezeigt wird, wie es ist, ohne Umrechnung der Zeitzone. Hier gibt es eine Falle. Würde die Komponente die Uhrzeit in der Zeitzone des Browsers neu aufbauen, würde eine Uhrzeit, die es dort nicht gibt, zu einer anderen: 02:30 Uhr am 29. März würde für jemanden in Deutschland oder Italien als 03:30 erscheinen. Deshalb baut der Formatierer `localDateTime` das `Date` mit denselben Ziffern in UTC, mit `utcDateFromLocalDateTime`, und zeigt es in UTC, wo es keine Sommerzeit gibt. Die Komponente akzeptiert kein `Date`: Die Umwandlung läuft an einer einzigen Stelle über `isoDateFromDate`, am Eingang.

Die Komponente hat keine festen Texte. Der Text kommt von den Formatierern, und die einzige Entscheidung der Seite ist der Stil. Deshalb hat sie keine Schlüssel in den Wörterbüchern.

### Kalender und Ziffern

`Intl` schreibt nicht immer den gregorianischen Kalender. Manche Regionen haben einen anderen Standardkalender:

| Region | `dateStyle: 'medium'` für den 13. Dezember 2026 | Kalender |
| --- | --- | --- |
| th-TH | 13 ธ.ค. 2569 | buddhistisch |
| fa-IR | ۲۲ آذر ۱۴۰۵ | persisch |
| th-TH-u-ca-gregory | 13 ธ.ค. 2026 | gregorianisch, erzwungen |
| ar-SA | ١٣‏/١٢‏/٢٠٢٦ | gregorianisch, mit arabisch-indischen Ziffern |
| ar-SA-u-ca-islamic-umalqura | ٤ رجب ١٤٤٨ هـ | islamisch, ausdrücklich angefordert |

*Tabelle 12.3: Standardkalender einiger Regionen.*

Der Standardkalender hängt von den CLDR-Daten der Engine ab und kann sich von einer Version zur nächsten ändern: Für Saudi-Arabien zum Beispiel ist es heute der gregorianische. Die Werte der Tabelle wurden im Dezember 2026 mit Node 22.23 und Chromium geprüft.

Für eine thailändische Person ist 2569 das richtige Jahr: So schreibt sie es. Aber ein Programm, das dieses Jahr als gregorianisch liest, liegt um 543 Jahre daneben, und das Einlesen eingetippter Datumsangaben aus Kapitel 11, das die Reihenfolge der Felder aus `Intl` ableitet, würde 2569 als Jahr nehmen. Die Daten bleiben in jedem Fall gregorianisch: ISO 8601 verwendet nur diesen Kalender.

Das Repository hat sechs Regionen, alle mit dem gregorianischen Kalender, und das Problem tritt nicht auf. Wenn du eine Region hinzufügst, prüfst du ihren Standardkalender. Ist er nicht gregorianisch, entscheidest du mit dem Benutzer, ob der Kalender der Region gezeigt wird, nur in der Anzeige, oder ob der gregorianische mit der Erweiterung `-u-ca-gregory` des Regionscodes erzwungen wird. Die Ziffern sind eine eigene Entscheidung: `fa-IR-u-ca-gregory` schreibt das Jahr 2026 mit persischen Ziffern, `۲۰۲۶`. Kapitel 11 hat gezeigt, wie man das Zahlensystem mit `-u-nu-` wählt.

## Von der Eingabe zu den Daten

Der Benutzer tippt ein Datum ein, und das System muss es mit den Regeln seiner Region lesen. Das Ergebnis muss ein gültiges `IsoDate` werden.

Kapitel 11 hat die Einlesefunktion schon, `parseDate`. Sie liest `dd/mm/yyyy` in Italien und `mm/dd/yyyy` in den Vereinigten Staaten, mit Punkt, Schrägstrich, Bindestrich oder Leerzeichen. Die Reihenfolge der Felder kommt aus `Intl`, sie ist nicht von Hand geschrieben. Sie liefert ein `Date` um lokale Mitternacht oder `null`, wenn das Datum nicht existiert. Der Schritt zu `IsoDate` ist `isoDateFromDate`:

```ts
const d = formatters.parseDate(text);              // null for 02/31/2026
const dueDate = d ? isoDateFromDate(d) : null;     // '2026-12-13', an IsoDate
```

Der heikelste Fall ist der 31. Februar. Ein naiver Parser, der die Zahlen an `new Date(2026, 1, 31)` übergibt, erhält ohne Warnung den 3. März. Für eine Berechnung ist dieses Verhalten annehmbar; für ein eingetipptes Datum ist es falsch, denn der Benutzer hat sich vertan, und das System muss es sagen. Deshalb prüft `parseDate`, ob das entstandene `Date` denselben Tag, Monat und dasselbe Jahr hat, die gelesen wurden, und liefert sonst `null`.

Datumsangaben, die es nicht gibt, fallen in zwei Familien. Die erste sind Tage nach dem Monatsende: der 31. in Monaten mit dreißig Tagen (April, Juni, September, November), der 30. und 31. Februar immer, der 29. Februar in Jahren, die keine Schaltjahre sind. Die zweite sind Zahlen außerhalb des Bereichs: Monat 13, Tag 0. 2028 ist ein Schaltjahr, 2026 nicht; 2100 wird keines sein, weil Jahrhundertjahre nur dann Schaltjahre sind, wenn sie durch 400 teilbar sind. `parseIsoDate('2026-02-29')` liefert `null`, `parseIsoDate('2028-02-29')` liefert das Datum.

### Das zweistellige Jahr

`13.12.26` ist ein Datum mit zweistelligem Jahr. In den Daten wird es nicht akzeptiert: `26` kann 1926 oder 2026 sein, und das Programm kann nicht wählen. Eine Regel wie "unter 50 ist 2000 und etwas" funktioniert für ein Fälligkeitsdatum und scheitert bei einem Geburtsdatum. `parseDate` will vier Ziffern, und für `13.12.26` liefert es `null`.

Die Meldung muss das sagen. Ein Text wie "Geben Sie ein Datum ein, das existiert" wäre falsch: Der 13. Dezember 2026 existiert, das Problem ist die Schreibweise. Deshalb deckt die Meldung des Repositorys beide Fälle ab.

### Die Fehlermeldung

Eine Fehlermeldung ist ein Text und läuft wie jeder Text über einen Schlüssel (Kapitel 10). Der Schlüssel `field.dateError` sagt, was zu schreiben ist, mit einem Beispiel im Format des Benutzers:

```text
en: Enter a valid date with a four-digit year, for example {example}.
it: Scrivi una data valida, con l'anno a quattro cifre, per esempio {example}.
de: Geben Sie ein gültiges Datum mit vierstelliger Jahreszahl ein, zum Beispiel {example}.
es: Escribe una fecha válida, con el año de cuatro cifras, por ejemplo {example}.
fr: Saisissez une date valide, avec l'année sur quatre chiffres, par exemple {example}.
```

Das Beispiel kommt vom Formatierer der Region: Der amerikanische Benutzer liest `12/13/2026`, der italienische `13/12/2026`, der deutsche `13.12.2026`. Die Form steht in keiner festen Zeichenkette.

Der Stil `short` eignet sich nicht für das Beispiel, weil er in `de-DE` das Jahr zweistellig schreibt, `13.12.26`: Die Meldung würde vier Ziffern verlangen und zwei zeigen, und `parseDate` würde gerade das Beispiel ablehnen. Deshalb hat `formats.ts` einen eigenen Formatierer, `dateForInput`, der das Datum in der Form schreibt, die `parseDate` wieder einliest: Tag und Monat zweistellig, Jahr vierstellig, in der Reihenfolge und mit dem Trennzeichen der Region. Ein Test prüft den Hin- und Rückweg: Der Text von `dateForInput`, an `parseDate` übergeben, liefert dasselbe Datum. Derselbe Formatierer dient für den Anfangswert eines Textfelds, das ein schon gespeichertes Datum bearbeitet.

Das Deutsche verwendet die Höflichkeitsform, wie es das Glossar verlangt: "Geben Sie", nicht "Gib". Bei einem neuen Schlüssel ist das der leichteste Fehler, weil das "du" kürzer ist und ein maschineller Übersetzer es oft wählt; die Prüfung `check:i18n` sieht es nicht, und nur wer mit dem Glossar gegenliest, hält es auf.

Dasselbe Beispiel dient schon vor dem Fehler: als Hinweistext unter dem Feld ("Zum Beispiel 13.12.2026"), damit der Benutzer weiß, welche Form er verwenden soll, bevor er sich vertut.

## Das Datumsfeld

HTML hat ein natives Feld, `<input type="date">`. Sein Wert, die Eigenschaft `value`, ist immer ISO, `YYYY-MM-DD`, egal welches Format der Benutzer sieht, oder die leere Zeichenkette, wenn das Feld leer oder unvollständig ist. Das ist die nützlichste Seite des Feldes: Der Browser übernimmt die Umwandlung, und das Programm erhält den Wert schon im richtigen Format. Du liest ihn mit `parseIsoDate(field.value)`.

Das Feld hat auch `valueAsDate`, das bequemer aussieht und es nicht ist: Es liefert ein `Date` um Mitternacht UTC. Westlich von Greenwich ergibt `valueAsDate.getDate()` den Vortag. `npm run check:dates` meldet es.

Auch die Grenzen `min` und `max` des Feldes werden in ISO geschrieben (`min="2026-12-16"`), und der Browser verhindert, dass ein Datum außerhalb gewählt wird. Sie ersetzen die Prüfung im Code nicht: Ein Wert kann auch durch Einfügen oder ein Skript ankommen, und die Prüfung muss beim Bestätigen wiederholt werden.

Das native Feld hat echte Grenzen:

- Sein Aussehen folgt dem Browser und dem Betriebssystem. Das Designsystem hat keinen Einfluss darauf.
- Das angezeigte Format folgt der Sprache des Browsers oder des Systems, nicht den Formateinstellungen aus Kapitel 11. Ein Benutzer mit einer anderen Region als der Einstellung des Browsers sieht ein Format, das er nicht erwartet, anders als das der Tabellen auf derselben Seite.
- Es sagt nicht von selbst, dass das Ende eines Bereichs nach dem Anfang liegt.
- Die Unterstützung von Kalendern, Zeiträumen und Tastaturen ist von Browser zu Browser verschieden.

Das native Feld solltest du verwenden, wenn es genügt: ein Geburtsdatum, ein Fälligkeitsdatum. Wenn es wichtig ist, dass das Feld den Formateinstellungen folgt, verwendest du ein Textfeld (`Input`), das mit `parseDate` gelesen wird, mit dem Beispiel im Hinweistext. Das Repository hat noch keine Kalenderkomponente: Ein Buchungskalender mit gesperrten Tagen wird vorgeschlagen, bevor er gebaut wird.

### Barrierefreiheit eines Kalenders

Ein visueller Kalender ist mit der Maus schwierig und mit der Tastatur noch viel schwieriger. Ein barrierefreier Kalender muss es erlauben, sich mit den Pfeiltasten zwischen den Tagen zu bewegen, mit `Bild↑` und `Bild↓` zwischen den Monaten, mit der Eingabetaste oder der Leertaste auszuwählen und mit `Esc` zu schließen. Der aktive Tag hat einen sichtbaren Fokus. Jeder Tag hat eine vollständige Beschriftung für den Screenreader, nicht nur die Zahl, und der Monatswechsel wird angesagt. Das Textfeld bleibt immer verfügbar: Wer das Datum kennt, tippt es schneller ein, als er es in einem Raster findet.

Es ist eine kleine, aber nicht triviale Komponente, und das Kapitel baut sie nicht: Zuerst braucht es die Entscheidung, wie sie sich verhält.

### Datumsbereich

Ein Bereich wird mit zwei Feldern gebaut, einem für den Anfang und einem für das Ende, oder mit einer einzigen Komponente. Zwei Felder funktionieren mit dem nativen Feld. Die Prüfung zwischen Anfang und Ende muss von Hand gemacht werden: Das Ende darf nicht vor dem Anfang liegen, und die Meldung gehört zum Feld des Endes, nicht zu einem allgemeinen Fehler. Mit dem nativen Feld kann das `min` des Endes dem Wert des Anfangs folgen.

## An der Grenze zum Server

Die Grenze ist die Stelle, an der Daten in die Anwendung kommen oder sie verlassen, und dort gehen Datumsangaben am häufigsten kaputt, weil zwei Systeme dasselbe Datum unterschiedlich schreiben.

Die Regel ist, nur einmal umzuwandeln, am Eingang und am Ausgang. Am Eingang kommt das Datum von der API oder aus dem Formular und wird mit `parseIsoDate`, `parseIsoInstant` oder `parseLocalDateTime` erkannt. Am Ausgang geht es in ISO hinaus. Dazwischen bleiben Datumsangaben in ihrem Typ, ohne Zwischenumwandlungen: Jede zusätzliche Umwandlung ist eine Gelegenheit, sich um einen Tag zu irren.

Der Typ unterscheidet die eingehenden Zeichenketten. Eine API, die `"2026-12-13"` für ein Fälligkeitsdatum und `"2026-12-13T09:30:00Z"` für eine Bestellung liefert, erzeugt im Code zwei verschiedene Typen, `IsoDate` und `IsoInstant`, und der Compiler verhindert, dass sie vertauscht werden.

### Prüfen, was ankommt

Zu prüfen, was ankommt, ist der Schritt, der am häufigsten fehlt. Eine API, die `"2026-02-30"` liefert, darf nicht ohne Prüfung akzeptiert werden: `parseIsoDate` lehnt es ab, und die Ansicht zeigt einen Fehler statt eines falschen Datums.

Bei Zeitpunkten hat die Prüfung eine weitere Falle. Die Lösung, die einem zuerst einfällt, ist, die Form mit einem regulären Ausdruck zu prüfen und dann `Date.parse` zu fragen, ob der Wert gültig ist. Das wirkt vorsichtig, aber `Date.parse` von V8 akzeptiert `2026-02-30T10:00:00Z`, das zum 2. März wird, und `2026-12-13T24:00:00Z`, das zum nächsten Tag wird. Die Version des Repositorys prüft jeden Teil: das Datum mit `parseIsoDate`, die Stunde von 00 bis 23, Minuten und Sekunden von 00 bis 59, den Offset bis 23:59. Die Tests decken diese Fälle ab, denn eine Prüfung, die nichts ablehnt, ist schlimmer als keine: Sie gibt ein Gefühl von Sicherheit ohne die Sicherheit.

### JSON und `Date`

JSON hat keinen Typ für Datumsangaben. Beim Ausgang macht `JSON.stringify` aus einem `Date` einen Zeitpunkt in UTC; beim Eingang lässt `JSON.parse` die Zeichenkette, wie sie ist. Das hat zwei Folgen.

Beim Ausgang ändert ein `Date`, das für einen Kalendertag verwendet wird, den Tag, ohne dass jemand es verlangt hat:

```ts
JSON.stringify({ dueDate: new Date(2026, 11, 13) });
// in Rome: {"dueDate":"2026-12-12T23:00:00.000Z"}
JSON.stringify({ dueDate: isoDateFromDate(new Date(2026, 11, 13)) });
// everywhere: {"dueDate":"2026-12-13"}
```

Deshalb enthalten die Daten, die du speicherst oder schickst, nie ein `Date`: Sie enthalten ein `IsoDate`, das eine Zeichenkette ist und unverändert durch JSON geht. Der Typ hilft: Ein als `IsoDate` deklariertes Feld akzeptiert kein `Date`.

Beim Eingang ist ein "Reviver", der jede Zeichenkette, die wie ein Datum aussieht, in ein `Date` verwandelt, bequem und gefährlich: Er verwandelt auch Kalendertage in Zeitpunkte. Das Repository erkennt die Felder einzeln, mit ihrem Typ.

### Datenbanken, CSV und Excel

Datenbanken haben verschiedene Typen für die drei Fälle, und es lohnt sich, den richtigen zu verwenden: einen reinen Datumstyp (in SQL `DATE`) für den Tag, einen Typ mit Zeitzone (in PostgreSQL `timestamptz`) für den Zeitpunkt, einen Typ ohne Zeitzone (`timestamp`) für das lokale Datum mit Uhrzeit. Viele Treiber wandeln den Typ `DATE` in ein JavaScript-`Date` um, um lokale Mitternacht oder Mitternacht UTC, je nach Treiber, und das Problem dieses Kapitels taucht auf dem Server wieder auf. Wenn der Treiber es erlaubt, lies das Datum als Text.

Bei Exporten (Kapitel 11) gehen Datumsangaben in ISO hinaus, wenn die Datei für ein Programm ist. Eine CSV-Datei mit `13/12/2026` kann nur lesen, wer die Region des Verfassers kennt. Tabellenkalkulationen erkennen `2026-12-13` meist als Datum, zeigen es dann aber im Format des Computers, der die Datei öffnet: Das ist das richtige Verhalten, und es ist dasselbe Prinzip wie in diesem Kapitel.

## "Heute"

"Heute" scheint der einfachste Wert zu sein, und er hat zwei Probleme.

Das erste ist, dass er von der Zeitzone abhängt. Um 23:30 Uhr römischer Zeit am 13. Dezember ist in Tokio schon der 14., und in New York ist noch der Nachmittag des 13. "Heute" ist der Kalendertag des Betrachters, und `today()` berechnet ihn mit dem lokalen Tag des Computers. Kapitel 13 erklärt, wann die richtige Zeitzone nicht die des Computers ist, zum Beispiel wenn eine Frist "bis heute, Mailänder Zeit" gilt.

Das zweite ist, dass er sich ändert. Ein Test, der ein Datum mit `new Date()` vergleicht, besteht heute und schlägt morgen fehl; eine Story, die "in 3 Tagen" zeigt, ändert sich jeden Tag. Deshalb erhält `today` die Uhr als Parameter:

```ts
today();                                        // the current day
today(() => new Date(2026, 11, 13, 23, 59));    // in tests and stories: always December 13
```

Es ist dieselbe Idee wie der Parameter `reference` von `relativeTime` in Kapitel 11. Im Anwendungscode rufst du `today()` ohne Argumente auf; in Tests und Storys übergibst du eine feste Uhr.

## Berechnungen mit Datumsangaben

Berechnungen wirken einfach und gehen leicht schief. Das Repository macht sie mit den Funktionen des Kapitels, auf dem Kalendertag und in UTC. In den Beispielen sind die Datumsangaben der Kürze halber als Text geschrieben: In TypeScript werden sie über `asIsoDate('2026-12-31')` übergeben, weil der Typ `IsoDate` keine beliebige Zeichenkette akzeptiert.

Tage hinzuzufügen ist einfach: `addDays('2026-12-31', 1)` ergibt `2027-01-01`, ohne sich beim Wechsel der Sommerzeit um eine Stunde zu verschieben. Monate hinzuzufügen ist heikler: `addMonths('2026-01-31', 1)` ergibt `2026-02-28`. Ist der Zielmonat kürzer, wird der letzte existierende Tag verwendet. Die Folge musst du kennen: `addMonths` hebt sich nicht selbst auf. 31. Januar plus ein Monat ist der 28. Februar, und 28. Februar minus ein Monat ist der 28. Januar.

Zwei Datumsangaben vergleichst du mit `compareIsoDates`, das negativ, null oder positiv liefert, passend für `sort`. Die Dauer berechnest du mit `daysBetween`, mit Vorzeichen. Gezählt werden Kalendertage: Die Sommerzeit verändert das Ergebnis nicht.

### Arbeitstage

Bei Arbeitstagen geht es um zwei verschiedene Fragen und zwei Funktionen.

"Wie viele Arbeitstage liegen zwischen dem 7. und dem 13. Dezember?" ist `businessDaysBetween('2026-12-07', '2026-12-13')`: 5, beide Grenzen eingeschlossen. Liegt das Ende vor dem Anfang, ist das Ergebnis 0.

"Welcher Tag ist drei Arbeitstage nach Freitag, dem 11. Dezember?" ist `addBusinessDays('2026-12-11', 3)`: Mittwoch, der 16. Der Starttag zählt nicht mit, wie in der Alltagssprache: "innerhalb von drei Arbeitstagen nach der Bestellung" zählt den Tag der Bestellung nicht. Mit einer negativen Zahl geht die Funktion rückwärts.

Beide akzeptieren die Liste der Feiertage. Eine Frist "innerhalb von zwei Arbeitstagen" ab dem 23. Dezember ist der 28., wenn du den 25. (den ersten Weihnachtsfeiertag) als Feiertag übergibst, und der 25., wenn nicht. Eine Frist, die ohne die Feiertage des Landes des Benutzers berechnet wird, ist gerade in den Monaten falsch, in denen es am meisten darauf ankommt.

Sie akzeptieren auch die Tage des Wochenendes, die nicht überall Samstag und Sonntag sind: In Ägypten und Saudi-Arabien sind es Freitag und Samstag. Der Standardwert ist Samstag und Sonntag, der der sechs Regionen des Repositorys. Der Standard liefert das Wochenende und den ersten Tag der Woche einer Region mit der Methode `getWeekInfo()` von `Intl.Locale`; Node 22 hat nur die alte Eigenschaft `weekInfo`. Wer sie heute liest, probiert beide: `locale.getWeekInfo?.() ?? locale.weekInfo` (die Unterstützung behandelt Kapitel 11). Wenn es gebraucht wird, kommt es in die Formateinstellungen, neben den ersten Tag der Woche, und nicht in den Datumscode.

### Wochenanfang und Wochennummer

Anfang und Ende eines Zeitraums berechnest du mit `startOfWeek`, `startOfMonth` und `endOfMonth`. Der erste Tag der Woche ist eine Benutzereinstellung (Kapitel 11): In großen Teilen Europas (zum Beispiel in Italien und Deutschland) ist es der Montag, in den Vereinigten Staaten oft der Sonntag. Die Funktion erhält ihn als Parameter.

Die Wochennummer ist eine andere Sache. In großen Teilen Europas (zum Beispiel in Italien und Deutschland) wird die ISO-Woche verwendet: Sie beginnt am Montag, und Woche 1 ist die, die den ersten Donnerstag des Jahres enthält. Daraus folgt, dass das Jahr der Woche nicht immer das Jahr des Datums ist:

```ts
isoWeek('2027-01-01'); // { year: 2026, week: 53 }
isoWeek('2029-12-31'); // { year: 2030, week: 1 }
```

Ein Bericht "Woche 1 des Jahres 2030", der das Jahr des Datums verwendet, setzt den 31. Dezember 2029 in Woche 1 des Jahres 2029, also ein Jahr zu früh. Deshalb liefert `isoWeek` immer das Jahr zusammen mit der Nummer. Die Vereinigten Staaten verwenden oft eine andere Zählung, bei der die Woche am Sonntag beginnt und Woche 1 den 1. Januar enthält: Wenn ein Produkt sie zeigt, ist die Zählung eine Einstellung, über die zu entscheiden ist, kein Detail.

### Das Alter

Das Alter an einem Datum berechnest du mit `ageInYears(birth, on)`, nicht, indem du die Tage durch 365,25 teilst: Die Division trifft den Geburtstag falsch. Der Sonderfall ist, wer am 29. Februar geboren ist. Die Funktion betrachtet das Lebensjahr in Jahren, die keine Schaltjahre sind, am 1. März als vollendet. Manche Rechtsordnungen verwenden den 28. Februar: Wenn das Alter eine rechtliche Wirkung hat (ein Mindestalter für einen Dienst), muss die Regel mit jemandem entschieden werden, der die Gesetze des Landes kennt, und in einem Test festgehalten werden.

## Teilweise Datumsangaben

Nicht alle Datumsangaben haben einen Tag. Das Ablaufdatum einer Zahlungskarte ist ein Monat und ein Jahr (`12/28`); ein Abrechnungszeitraum ist ein Monat; ein Geburtsjahr ist manchmal nur ein Jahr.

ISO hat auch für diese Fälle eine Form: `2028-12` für den Monat, `2028` für das Jahr. Das Repository verwendet sie noch nicht, aber die Regel ist dieselbe: ein eigener Typ, kein erfundener Tag. Das Ablaufdatum einer Karte als `2028-12-01` zu speichern, sagt etwas Falsches, nämlich dass die Karte am ersten Tag des Monats abläuft, während sie meist bis zum letzten gültig bleibt. Wenn es gebraucht wird, bekommt das Modul einen Typ `IsoMonth` mit seiner Einlesefunktion, und der Vorschlag muss kommen, bevor er geschrieben wird.

## Datumsangaben in Tabellen und Filtern

Eine Bestelltabelle zeigt Datumsangaben, sortiert sie und filtert sie. Jeder dieser Schritte hat seine eigene Regel.

Zum Sortieren verwendest du den ISO-Wert, nicht den angezeigten Text. Würdest du die Texte `01.02.2026` und `01.12.2026` sortieren, käme Dezember nur zufällig nach Februar, und `01.01.2027` käme vor beide. Die Spalte zeigt das Format des Benutzers, aber die Sortierung arbeitet mit den Daten.

Um nach einem Bereich zu filtern, musst du entscheiden, ob die Grenzen eingeschlossen sind. Ein Filter "vom 1. bis 31. Dezember" schließt meist den 31. ein: Der Benutzer sucht die Bestellungen dieses Tages. `isInRange` schließt die Grenzen standardmäßig ein, und der ausschließende Fall muss ausdrücklich geschrieben werden, wie in "vor dem 15.".

Bei Zeitpunkten hat der Filter eine Falle. Der Filter "bis zum 31. Dezember", auf Zeitpunkte angewendet als `createdAt <= '2026-12-31T00:00'`, schließt den ganzen 31. bis auf Mitternacht aus. Die korrekte Form ist "vor dem Beginn des nächsten Tages": `createdAt < Beginn des 1. Januar`, mit dem Beginn in der Zeitzone des Benutzers berechnet (Kapitel 13). Ein Filter auf Tage wird mit Tagen geschrieben; einer auf Zeitpunkte mit einer ausgeschlossenen oberen Grenze.

Eine Ansicht, die eine Spalte mit Datumsangaben zeigt, verwendet `dateFromIsoDate` und den Formatierer, oder direkt die Komponente `DateText`, und sortiert mit dem ISO-Vergleich.

## Barrierefreiheit von Datumsangaben

Datumsangaben sind Text, und es gelten die Regeln aus Kapitel 11 über Formate: Sie werden vorgelesen, und die kurze Form ist auch für den Zuhörer mehrdeutig.

- **Der lange Text, wo die kurze Form mehrdeutig ist.** "03.12.26", von einem Screenreader gelesen, ist je nach Screenreader "null drei Punkt zwölf Punkt sechsundzwanzig" oder ein Datum. In dichten Tabellen ist der Stil `short` für das Auge in Ordnung, aber wichtige Datumsangaben (ein Fälligkeitsdatum, ein Lieferdatum) werden im Stil `medium` oder `long` gezeigt, die den Monat in Worten nennen.
- **Das erwartete Format steht im Hinweistext, nicht nur im Platzhalter.** Der Platzhalter verschwindet, sobald man tippt, und viele Screenreader lesen ihn nicht. Das Beispiel für das Format gehört in den Hinweis, der mit `aria-describedby` verknüpft ist, wie es die Komponente `Input` schon tut.
- **Die relative Zeit braucht das Datum.** "In 3 Tagen" ist klar, sagt aber nicht, welcher Tag. Wo es darauf ankommt, zeigt die Komponente oder die Zelle auch das Datum oder setzt es in das `title` und in einen Text für Screenreader.
- **Der Fehler steht am Feld.** Die Meldung von `field.dateError` ist mit dem Feld verknüpft und markiert es als ungültig, wie bei jedem Feld ab Kapitel 3; die Komponente `Input` aus Kapitel 8 macht das von selbst.

## Im Katalog und in den Tests

Der Storybook-Katalog zeigt die Komponente `DateText` mit festen Datumsangaben. Keine Story verwendet "heute": Eine solche Story ändert sich jeden Tag, und ein visueller Test schlägt fehl, ohne dass sich der Code geändert hat. Die Komponente hat fünf Storys: den Tag, den langen Tag, den Zeitpunkt, das lokale Datum mit Uhrzeit und Silvester (31. Dezember: der Fall, in dem eine Verschiebung um einen Tag auch das Jahr ändert).

Ein festes Datum genügt nicht, um eine Story stabil zu machen. Die Story `Instant` zeigt 9:30 UTC in der Zeitzone dessen, der den Katalog öffnet: 10:30 Uhr in Rom, 1:30 Uhr in Los Angeles. Das ist das gewollte Verhalten der Komponente, aber ein visueller Test, der sie mit einem gespeicherten Bild vergleicht, muss immer in derselben Zeitzone laufen. Kapitel 13 fügt die Zeitzone zu den Einstellungen hinzu, und von dort aus kann die Story sie festlegen.

Tests für Umwandlungen müssen in beide Richtungen geschrieben werden. Vom Text zu den Daten: `parseIsoDate` erkennt die richtigen Formen und lehnt die falschen ab, `parseDate` liest `13/12/2026` auf Italienisch und `12/13/2026` auf Englisch. Von den Daten zum Text: `isoDateFromDate` und `dateFromIsoDate` bleiben auf demselben Tag, und der Formatierer schreibt das Format der Region. Ein Test in nur einer Richtung genügt nicht: Eine Umwandlung, die in eine Richtung funktioniert und in der anderen scheitert, bleibt unbemerkt.

Sie müssen auch in mehreren Zeitzonen geschrieben werden. Viele Datumsfehler zeigen sich in deiner eigenen Zeitzone nicht: Mitternacht UTC von `new Date('2026-12-13')` ist in Rom ein Uhr nachts am selben Tag, und der Tag scheint richtig. Derselbe Code in Los Angeles zeigt den 12. `iso.test.mjs` wiederholt die Umwandlungen in fünf Zeitzonen: Rom, Los Angeles, Kiritimati (vierzehn Stunden vor UTC), Kolkata (mit der halben Stunde) und São Paulo. In Node genügt es, `process.env.TZ` zu setzen, damit `Date` die Zeitzone wechselt; eine kleine Testfunktion, `withTimeZone`, wechselt sie und stellt sie wieder her. Die gewählten Datumsangaben sind die, an denen Fehler sichtbar werden: der 1. Januar, der 31. Dezember, der 29. Februar, die Tage der Zeitumstellung und der 4. November 2018, als in São Paulo die Uhr um Mitternacht umgestellt wurde und der Tag um ein Uhr begann.

`npm run check:dates` führt zwei Prüfungen aus: `check-dates.mjs` und die Tests von `iso.test.mjs`. Die erste sucht im Code nach den erkennbaren Formen typischer Fehler: `new Date` oder `Date.parse` mit einem von Hand geschriebenen ISO-Datum, `toISOString()`, das abgeschnitten wird, um den Tag zu erhalten, `valueAsDate`. Die Prüfung hat eine Grenze, und es ist fair, sie zu nennen: Sie sucht nach Text und sieht weder `new Date(variable)` noch ein `Date`, das in einem Objekt an `JSON.stringify` übergeben wird. Diese Fälle halten die Typen auf, weil ein `IsoDate` kein `Date` ist, und das Review. Eine bestandene Prüfung sagt, dass die häufigsten Formen nicht vorkommen, nicht, dass der Code korrekt ist.

## Regeln für die KI

Ein KI-Assistent, der Code mit Datumsangaben schreibt, hat drei gefährliche Gewohnheiten: Er verwendet `new Date(string)`, weil es das Erste ist, was er findet, er schreibt das lokale Format der Beispiele in die Daten, und er setzt ein `Date` in das Objekt, das er an die API schickt, weil das der Typ ist, den er gerade zur Hand hat. Die Regeln gehören in die `CLAUDE.md`, wo der Assistent sie vor jeder Änderung liest.

Diese Regeln kommen hinzu:

- In Daten und beim Austausch sind Datumsangaben nur ISO: `YYYY-MM-DD` für Tage, RFC 3339 für Zeitpunkte.
- Jedes Feld, das ein Datum enthält, gibt seinen Typ an: `IsoDate` für den Tag, `IsoInstant` für den Zeitpunkt, `LocalDateTime` für Datum und Uhrzeit ohne Zeitzone. Der Typ ändert sich unterwegs nicht.
- Schreib kein `new Date(string)` und kein `Date.parse` auf ein Datum. Für einen Tag verwende `dateFromIsoDate`; um einen Text zu erkennen, der von einer API kommt, die `parse…`-Funktionen von `iso.ts`; für einen eingetippten Text `parseDate`.
- Die Daten, die du speicherst oder schickst, enthalten kein `Date`. Verwende weder `toISOString()`, um den Tag zu erhalten, noch `valueAsDate`.
- Die Anzeige läuft über die Formatierer (`date`, `time`, `dateTime`, `localDateTime`) und die Komponente `DateText`. Datum und Uhrzeit werden nicht durch Verketten von Texten zusammengesetzt. In einem Textfeld wird das Datum mit `dateForInput` geschrieben, der Form, die `parseDate` wieder einliest.
- "Heute" erhältst du mit `today()`, und in Tests mit einer festen Uhr.

Die Regeln kommen als eigener Abschnitt in die `CLAUDE.md`, "Dates (chapter 12)", und gelten von hier an für jede aktive Version: Alle späteren Versionen, bis 15, enthalten `src/date/iso.ts` und die Prüfung `check:dates`.

Der Beispiel-Prompt für das Formular mit einem Fälligkeitsdatum steht in `ai/example-prompts.md`. Er sagt ausdrücklich, dass das Formular nicht existiert und in einer neuen Datei angelegt werden muss: Ein Prompt, der auf eine nicht existierende Datei verweist, bringt den Assistenten dazu, sie zu erfinden oder die falsche zu ändern. Der Prompt verlangt ein Feld, das ein `IsoDate` erzeugt, Datumsangaben, die sich nicht lesen lassen, mit dem Schlüssel `field.dateError` ablehnt, die Grenze mit `addBusinessDays` und `today()` berechnet und keine anderen Dateien anfasst.

## Das Repository nach diesem Kapitel

Die Version von Kapitel 12 liegt in `design-system/chapter-12/`. Sie geht von Kapitel 11 aus und fügt hinzu:

- `src/date/iso.ts`: die drei Datumstypen und die Funktionen für ISO-Datumsangaben, ohne neue Abhängigkeiten.
- `src/date/iso.test.mjs` und `src/date/check-dates.mjs`: die Tests der Umwandlungen, wiederholt in fünf Zeitzonen, und die Prüfung auf typische Fehler.
- Die Formatierer `dateTime`, `localDateTime` und `dateForInput` in `src/i18n/formats.ts`, mit ihren Tests.
- `src/ui/DateText.tsx` und `src/ui/DateText.stories.tsx`: die Komponente, die ein Datum zeigt, mit dem Datentyp als Eigenschaft, und ihre Storys mit festen Datumsangaben.
- Den Schlüssel `field.dateError` in den fünf Wörterbüchern, mit dem Beispiel im Format der Region.
- Den Befehl `npm run check:dates`, der zu `npm run check` hinzugefügt wird.

Die vorigen Versionen ändern sich nicht.

## Ausprobieren

Öffne `design-system/chapter-12/` und führe `npm run check:dates` aus. Der Befehl muss melden, dass es keine direkten Verwendungen gibt, die den Tag verschieben, und alle Tests müssen bestehen.

Führe dann `npm run check` im selben Ordner aus: Token, Übersetzungen, Formate, Datumsangaben, CSS, Typen, Build der Anwendung und Build von Storybook müssen bestehen.

Probiere dann eine ferne Zeitzone aus. Unter macOS oder Linux muss `TZ=Pacific/Kiritimati npm run check:dates` dasselbe Ergebnis liefern. Um einen Fehler zu sehen, schreib in eine Datei in `src/` eine Zeile mit `new Date('2026-12-13')` und führe die Prüfung erneut aus: Sie muss ihn melden. Entferne die Zeile danach.

Öffne schließlich Storybook (`npm run storybook`) und suche die Story `Components/DateText`. Vergleiche `Day` mit `EndOfYear`: den 13. und den 31. Dezember. Ändere das Format über den Selektor: Der Text ändert sich, das Datum bleibt dasselbe. Öffne `Instant` und `LocalTime` mit dem Format `en-US` und dann `it-IT`: Die Reihenfolge von Tag und Monat und der Stundenzyklus ändern sich, und Datum und Uhrzeit bleiben so verbunden, wie die Region es will.

## Häufige Fragen

**Warum nicht `Temporal` verwenden?** Weil Node 22, die Mindestversion des Repositorys, es nicht hat: Es ist ein Standard, der für ES2027 erwartet wird und mit Version 26 in Node angekommen ist. Wenn die Unterstützung dort vorhanden ist, wo sie gebraucht wird, wird die Entscheidung mit dem Benutzer neu getroffen; die drei Typen des Repositorys entsprechen schon den Typen von `Temporal`.

**Warum keine Datumsbibliothek?** Weil das Repository wenige Funktionen braucht und eine neue Abhängigkeit bestätigt werden muss (Regel 7 der `CLAUDE.md`). Wenn die Fälle zunehmen, mit Zeitzonen und anderen Kalendern, wird die Bibliothek die richtige Wahl: Die Entscheidung liegt beim Benutzer.

**Genügt das native Feld `type="date"`?** Für ein Geburtsdatum oder ein Fälligkeitsdatum ja, wenn es annehmbar ist, dass das Format dem Browser folgt und nicht den Einstellungen des Benutzers. Für einen Kalender mit gesperrten Tagen genügt es nicht: Dafür braucht es eine eigene Komponente, die vorgeschlagen wird, bevor sie gebaut wird.

**Warum kürzt `addMonths` den Tag?** Weil es den 31. Februar nicht gibt. Das nächste Datum, das der Kalender hat, ist der 28. Februar, in Schaltjahren der 29.

**Zählt `businessDaysBetween` den Starttag mit?** Ja, weil es die Tage eines Bereichs zählt, Grenzen eingeschlossen. `addBusinessDays` zählt ihn nicht, weil es "drei Arbeitstage danach" beantwortet. Es sind zwei verschiedene Fragen.

**Zeigt die Komponente `DateText` Ortszeit oder UTC?** Für den Zeitpunkt zeigt sie die Ortszeit des Betrachters. Für das lokale Datum mit Uhrzeit zeigt sie die Uhrzeit, wie sie geschrieben ist, ohne Umrechnung. Kapitel 13 erklärt, wie man zwischen der Zeitzone des Benutzers und der des Ereignisses wählt.

**Soll ich der Einheitlichkeit halber nach dem angezeigten Text sortieren?** Nein. Der Text ändert sich mit der Region, und die Reihenfolge würde sich mit dem Benutzer ändern. Die Sortierung nach dem ISO-Wert liefert für alle dasselbe Ergebnis.

**Ist ein `IsoDate` sicher, auch wenn es aus einem `as IsoDate` stammt?** Nein. Der Compiler vertraut der Typumwandlung. Außerhalb von `iso.ts` erhält man ein Datum nur von den Funktionen, die es prüfen.

## Zusammenfassung

Datumsangaben haben zwei Formen: die Daten, immer ISO, und den Text für den Menschen, der von der Region abhängt. Der Datentyp wird für jedes Feld gewählt: Kalendertag, Zeitpunkt mit Zeitzone, lokales Datum mit Uhrzeit, jeder mit seinem eigenen TypeScript-Typ und seiner eigenen Einlesefunktion. `Date` dient zum Anzeigen, nicht zum Rechnen mit Tagen und nicht zum Austausch von Daten: `new Date(string)`, `toISOString()`, `valueAsDate` und `JSON.stringify` verschieben den Tag, und das Repository prüft sie, wo es kann. Die Prüfung kontrolliert jeden Teil, weil `Date.parse` Datumsangaben akzeptiert, die es nicht gibt. Umwandlungen laufen über wenige Funktionen, in beide Richtungen, und die Tests probieren sie in mehreren Zeitzonen aus. Datum und Uhrzeit werden mit `dateTime` verbunden, nicht durch Verketten von Texten. Die Komponente `DateText` schreibt das Element `time` mit dem ISO-Attribut, das Programmen dient; für Menschen zählt der Text. Kapitel 13 nimmt das Problem der Zeitzonen auf, bei dem der Typ des Zeitpunkts entscheidend wird.

## Häufige Fehler

**`new Date('2026-12-13')` für einen Tag verwenden.** Es ist Mitternacht UTC, und westlich von Greenwich ist es der Vortag. Der Fehler tritt nur bei manchen Benutzern auf. Die Lösung ist `dateFromIsoDate`.

**Ein `Date` in die zu sendenden Daten setzen.** `JSON.stringify` schreibt es als Zeitpunkt in UTC, und in Rom wird Mitternacht am 13. zum 12. In die Daten gehört das `IsoDate`.

**Den angezeigten Text speichern.** Ein als `13.12.2026` gespeichertes Datum lässt sich weder sortieren noch sicher einlesen. Die Daten werden in ISO gespeichert; der Text wird aus den Daten abgeleitet.

**Nach dem Text sortieren.** `02.01.2027` kommt vor `13.12.2026`, wenn du die Zeichenketten vergleichst. Sortiert werden muss nach dem ISO-Wert.

**`toISOString()` oder `valueAsDate` verwenden, um den Tag zu erhalten.** Beide laufen über UTC. Für den lokalen Tag verwende `isoDateFromDate`; für das native Feld `parseIsoDate(field.value)`.

**Einen Tag als Zeitpunkt behandeln.** Ein Fälligkeitsdatum, das mit Uhrzeit und Zeitzone gespeichert wird, wechselt den Tag mit der Zeitzone des Lesers. Der Typ muss für jedes Feld gewählt werden.

**Einen Zeitpunkt mit `Date.parse` prüfen.** Es akzeptiert den 30. Februar und 24:00 und verschiebt sie. Verwende `parseIsoInstant`.

**Den 31. Februar akzeptieren.** `new Date(2026, 1, 31)` wird ohne Warnung zum 3. März. Für ein eingetipptes Datum lehnt `parseDate` ihn ab.

**Datum und Uhrzeit verketten.** `date(d) + ' ' + time(d)` verliert die Satzzeichen und die Reihenfolge der Region. Verwende `dateTime`.

**Das Jahr des Datums für die Woche verwenden.** Der 31. Dezember 2029 liegt in Woche 1 des Jahres 2030. `isoWeek` liefert auch das Jahr.

**Das heutige Datum in Storys und Tests verwenden.** Das Ergebnis ändert sich jeden Tag. Übergib `today` eine feste Uhr.

**Datumsangaben nur in der eigenen Zeitzone testen.** Viele Fehler zeigen sich nur westlich von Greenwich oder weit im Osten. Die Tests laufen in mehreren Zeitzonen.

**Feiertage in den Code schreiben.** Sie ändern sich je nach Land und Unternehmen. Sie müssen als Liste übergeben werden.

## Kontrollfragen

- Speichert ein Datumsfeld ein `IsoDate`, keinen Text im Format des Benutzers und kein `Date`?
- Gibt jedes Datumsfeld seinen Typ an, unter Tag, Zeitpunkt und lokalem Datum mit Uhrzeit?
- Vermeidet der Code `new Date(string)`, `Date.parse`, `toISOString()` für den Tag und `valueAsDate`?
- Laufen die Datumsangaben, die von der API kommen, über `parseIsoDate`, `parseIsoInstant` oder `parseLocalDateTime`?
- Werden der 31. Februar, der 29. Februar eines Jahres, das kein Schaltjahr ist, und das zweistellige Jahr abgelehnt, mit einer Meldung, die sagt, was zu schreiben ist?
- Laufen Datum und Uhrzeit zusammen über `dateTime`?
- Verwendet die Sortierung einer Tabelle den ISO-Wert, und schließt der Filter auf Zeitpunkte die obere Grenze aus?
- Verwenden Storys und Tests feste Datumsangaben und eine feste Uhr?
- Laufen die Tests der Umwandlungen in mehreren Zeitzonen?
- Besteht `npm run check:dates`?

## Übung

Füge einem Bestellformular das Feld "voraussichtliches Lieferdatum" hinzu, das mindestens drei Arbeitstage nach dem Bestelldatum liegen muss. Das Feld speichert ein `IsoDate`. Die Grenze wird mit `addBusinessDays` berechnet, mit der Liste der Feiertage als Parameter; das Bestelldatum kommt von `today()`, mit einer festen Uhr in den Tests. Der Wert `31.02.2026` und der Wert `13.12.26` erzeugen die Meldung des Schlüssels `field.dateError`. Schreib einen Test für eine Bestellung vom 23. Dezember, mit dem ersten und zweiten Weihnachtsfeiertag (25. und 26. Dezember) unter den Feiertagen, und einen für eine Bestellung an einem Freitag. Die Liste hängt vom Land ab: In Deutschland sind beide Tage Feiertage, in anderen Ländern ist der 26. Dezember ein gewöhnlicher Arbeitstag.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *ISO 8601-1:2019* (ISO, 2019), mit der Änderung Amd 1:2022: Eintrag im ISO-Katalog, `https://www.iso.org/standard/70907.html`, und Seite des Komitees ISO/TC 154, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
- *Temporal documentation* (TC39), `https://tc39.es/proposal-temporal/docs/`, und die Unterstützung in Browsern und in Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
