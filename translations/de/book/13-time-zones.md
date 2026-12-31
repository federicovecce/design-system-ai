<!--
Niveau: Experte
Abhängigkeiten: Kapitel 11 und 12
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 13: Zeitzonen

**Niveau: Experte.** Am Ende dieses Kapitels weißt du, wie du Zeitpunkte und lokale Uhrzeiten in verschiedenen Zeitzonen speicherst, anzeigst und eingeben lässt und dabei die Sommerzeit berücksichtigst.

Eine Unternehmensanwendung hat Benutzer, Kunden und Server an verschiedenen Orten. Derselbe Zeitpunkt ist 9:00 Uhr in Mailand, 8:00 Uhr in London und 3:00 Uhr in New York, und jeder erwartet, seine eigene Uhrzeit zu lesen. Kapitel 12 hat den Tag vom Zeitpunkt getrennt: Ein Geburtstag ist ein Tag, die Erstellung einer Bestellung ist ein Zeitpunkt. Dieses Kapitel behandelt Zeitpunkte und lokale Uhrzeiten: wie du sie speicherst, in welcher Zeitzone du sie anzeigst, wie Benutzer sie eingeben, und was passiert, wenn sich die Uhr eines Ortes ändert.

Das ISO-Format aus Kapitel 12 ist auch hier dasselbe. Ein Zeitpunkt wird `2026-12-13T08:00:00Z` geschrieben, mit dem `Z`, das "UTC" bedeutet. Für den Kalendertag, die drei Arten von Datum und das ISO-Format ist Kapitel 12 die Referenz. Die Beispiele nehmen den Blickwinkel eines Unternehmens mit Sitz in Mailand ein: Seine Zeitzone ist `Europe/Rome`, deren Datumsangaben und Offsets die Tests prüfen.

Version des Designsystems: `design-system/chapter-13/`. Sie geht von der Version aus Kapitel 12 aus und fügt das Modul `src/date/timezones.ts` hinzu, die Zeitzone unter den Formateinstellungen und die Eigenschaften `timeZone` und `withTimeZone` der Komponente `DateText`.

## Derselbe Zeitpunkt, verschiedene Uhrzeiten

Eine Besprechung um 9:00 Uhr in Mailand ist ein einziger Moment. Wer sie in London liest, sieht sie um 8:00 Uhr, und in New York um 3:00 Uhr morgens. Niemand irrt sich: Jeder liest denselben Zeitpunkt auf seiner eigenen Uhr. Das Problem beginnt, wenn die Software diesen Unterschied vergisst.

Die typischen Fehler sind zwei, und sie kommen fast immer von derselben Gewohnheit: die Uhrzeit zu schreiben, die der Server im Kopf hat.

- **Die Uhrzeit des Servers, dem Benutzer angezeigt.** Der Server läuft in UTC oder in der Zeitzone des Rechenzentrums. Eine Bestellung, die um 8:00 Uhr UTC erstellt wurde, erscheint in Mailand um 8:00 Uhr, eine Stunde früher als die echte Uhrzeit, und der Kunde in New York sieht sie um 8:00 Uhr, fünf Stunden nach dem Moment, in dem sie für ihn geschah.
- **Der Termin, der um eine Stunde rutscht.** Eine Besprechung, die im Dezember auf 9:00 Uhr in Mailand gelegt wird, wird als 8:00 Uhr UTC gespeichert. Ende März stellt die Europäische Union, Italien eingeschlossen, auf Sommerzeit um, 8:00 Uhr UTC wird zu 10:00 Uhr in Mailand, und die Besprechung, die jeden Montag stattfindet, rutscht um eine Stunde, ohne dass jemand etwas geändert hat.

Beide Probleme haben dieselbe Wurzel: Die Uhrzeit wurde ohne den Ort gespeichert, zu dem sie gehört, oder mit dem falschen Ort. Die Regeln dieses Kapitels vermeiden das.

![Ein in UTC gespeicherter Zeitpunkt, gelesen von drei Kästen: Mailand liest 09:00, London 08:00 und New York 03:00. Es gibt nur einen Wert; was sich ändert, ist die Uhr, mit der er gelesen wird](images/13-01-same-instant-three-clocks.svg)

*Abbildung 13.1: ein einziger in UTC gespeicherter Zeitpunkt, gelesen mit drei Uhren: Mailand, London und New York.*

## UTC, Offset, Zeitzone

Drei Wörter werden als Synonyme verwendet und sind es nicht.

- **UTC** ist die Referenz: die universelle Uhr, ohne Sommerzeit und ohne Länder. Ein in UTC gespeicherter Zeitpunkt ändert nie seine Bedeutung.
- **Der Offset** ist der Unterschied zu UTC zu einem genauen Zeitpunkt: `+01:00` bedeutet "eine Stunde vor UTC". Er gilt für diesen Moment, nicht für einen Ort. Eine Stunde später kann der Offset ein anderer sein.
- **Die Zeitzone** ist der Name eines Ortes mit seinen Regeln, zum Beispiel `Europe/Rome`. Aus der Zeitzone ergibt sich der Offset für jeden Zeitpunkt, und die Zeitzone weiß, wann er sich ändert.

Der Unterschied zählt, weil der Offset nicht genügt, um einen Ort zu beschreiben. Mailand ist im Dezember `+01:00`, im Juli `+02:00`. Wenn du `+01:00` für "Mailand" speicherst, ist der Termin im Juli um eine Stunde falsch. Wer nur den Offset speichert, speichert eine Momentaufnahme, nicht die Regel.

Das Repository zeigt es im Code. Die Funktion `offsetOf` in `src/date/timezones.ts` erhält einen Zeitpunkt und eine Zeitzone und liefert den Offset dieses Moments. In den Beispielen des Kapitels sind Zeitpunkte und Tage der Kürze halber als Text geschrieben; im TypeScript-Code laufen sie über `parseIsoInstant` und `asIsoDate`, wie in Kapitel 12.

```ts
offsetOf('2026-12-13T08:00:00Z', 'Europe/Rome')  // "+01:00"
offsetOf('2026-07-13T08:00:00Z', 'Europe/Rome')  // "+02:00"
```

### UTC, GMT und Z

Drei Schreibweisen sorgen für Verwirrung. `Z` am Ende eines Zeitpunkts bedeutet Offset null: Es ist UTC. GMT ist der historische Name der Greenwich-Zeit, und heute ist es vor allem der Name der britischen Normalzeit: Die Zeitzone `Europe/London` ist im Winter GMT und im Sommer BST, sodass "Londoner Zeit" und "UTC" nur etwa fünf Monate im Jahr übereinstimmen, von Ende Oktober bis Ende März. In Code und Daten schreibst du UTC; GMT erscheint nur als Text, den `Intl` für den Benutzer erzeugt ("GMT-5").

### Namen von Zeitzonen

Die Zeitzone wird als IANA-Name geschrieben, in der Form `Kontinent/Stadt`. Die IANA-Zeitzonendatenbank (auch tz oder zoneinfo genannt) ist die öffentliche Liste der Zeitzonen und ihrer Geschichte, und Betriebssysteme, Datenbanken und Browser verwenden sie.

`Intl` akzeptiert allerdings viel mehr, als das Designsystem in seinen Daten haben will. Es akzeptiert `+01:00`, einen festen Offset; `CET` und `EST`, Abkürzungen; `Etc/GMT+1`, eine feste Zone mit umgekehrtem Vorzeichen (sie bedeutet UTC−1, nach einer Konvention der Unix-Systeme); und `europe/rome` in Kleinbuchstaben. Lauter Werte, die gespeichert später Fehler erzeugen. Deshalb hat das Repository zwei Funktionen:

- `canonicalTimeZone(text)` liefert den Namen, unter dem die Zeitzone gespeichert wird, oder `null`. Sie lehnt Offsets, Abkürzungen und feste Zonen ab, erlaubt `UTC` und korrigiert die Groß- und Kleinschreibung: `europe/rome` wird zu `Europe/Rome`.
- `isValidTimeZone(name)` sagt, ob der Name schon in der Form ist, in der er gespeichert wird. Ein Wert, der von außen kommt (eine API, eine importierte Datei), läuft zuerst durch `canonicalTimeZone`.

```ts
canonicalTimeZone('europe/rome')    // "Europe/Rome"
canonicalTimeZone('+01:00')         // null: an offset is not a place
canonicalTimeZone('CET')            // null: an abbreviation is not a place
canonicalTimeZone('Asia/Calcutta')  // "Asia/Kolkata"
isValidTimeZone('Europa/Roma')      // false
```

Das letzte Beispiel zeigt ein weniger bekanntes Problem. Die IANA-Datenbank benennt Zeitzonen um, wenn sich der Name einer Stadt ändert: Aus `Europe/Kiev` wurde `Europe/Kyiv`, aus `Asia/Calcutta` wurde `Asia/Kolkata`. Die JavaScript-Engines folgen jedoch den CLDR-Bezeichnern, die sich nie ändern, und liefern den alten Namen, auch wenn sie den neuen erhalten: Nach `Europe/Kyiv` gefragt, antworten Node 22.23 und Chromium 158 mit `Europe/Kiev` (geprüft im Dezember 2026). Für eine Anwendung, die einem ukrainischen Benutzer den Namen der Zeitzone zeigt, ist das kein Detail. Das Repository führt eine kleine Tabelle der umbenannten Zonen, und sowohl `canonicalTimeZone` als auch `availableTimeZones` liefern den aktuellen Namen. Die Tabelle deckt die sichtbarsten Namen ab; ein fehlender Name bleibt so, wie die Laufzeitumgebung ihn schreibt, und ist trotzdem gültig. Wenn eine Engine eines Tages schon den aktuellen Namen liefert, tut die Tabelle nichts: Sie darf nicht entfernt werden, weil andere Engines hinterherhinken können.

### Die Datenbank ändert sich

Die Zeitzonendatenbank ist nicht ein für alle Mal festgelegt. Länder ändern ihre Regeln, und das oft: In den letzten Jahren hat Brasilien die Sommerzeit abgeschafft (2019), ebenso Mexiko für fast das ganze Land (2022), Ägypten hat sie wieder eingeführt (2023), Kasachstan hat seine Zeitzonen vereinheitlicht (2024), und Grönland hat die Zeitzone gewechselt und dann die Sommerzeit eingeführt. Jedes Mal veröffentlicht die Datenbank eine neue Version, und die Systeme erhalten sie mit ihren Updates.

Das Designsystem kopiert die Datenbank nicht in den Code: Es fragt die Laufzeitumgebung über `Intl`, und `availableTimeZones()` liefert die Liste, die diese Laufzeitumgebung kennt. Die Folge, die du im Kopf behalten musst: Browser und Server können verschiedene Versionen der Datenbank haben. Ein aktueller Server und ein ein Jahr alter Browser berechnen für ein Land, das gerade seine Regeln geändert hat, zwei verschiedene Zeitpunkte für dieselbe zukünftige lokale Uhrzeit. Der Abschnitt "Was speichern" erklärt, warum die richtigen Daten dieses Problem harmlos machen.

## Die Sommerzeit

Zweimal im Jahr ändert sich die Uhr vieler Länder. In Deutschland und Italien, wie im übrigen Mitteleuropa, springt die Uhr am letzten Sonntag im März von 02:00 auf 03:00 und am letzten Sonntag im Oktober von 03:00 zurück auf 02:00. Der Tag der Umstellung hat seltsame Stunden, und die Software muss sie auf drei Arten berücksichtigen.

**Die Uhrzeit, die es nicht gibt.** Am 29. März 2026 gibt es 02:30 nicht: Die Uhr springt von 02:00 auf 03:00. Ein Feld, das "02:30" akzeptiert und als Zeitpunkt speichert, weiß nicht, wo es ihn einordnen soll. Das Designsystem unterscheidet mit `localTimeStatus` drei Fälle: Die Uhrzeit ist normal, existiert nicht oder wiederholt sich.

**Die Uhrzeit, die es zweimal gibt.** Am 25. Oktober 2026 geht die Uhr von 03:00 zurück auf 02:00, und 02:30 wiederholt sich. Welche der beiden ist gemeint? Die Antwort liegt darin, wie du wählst: `instantFromLocalTime` nimmt mit `'earlier'` das erste Vorkommen (00:30 UTC), mit `'later'` das zweite (01:30 UTC). Das muss entschieden und festgehalten werden, nicht dem Zufall überlassen.

**Tage mit 23 und 25 Stunden.** Der 29. März hat 23 Stunden: Er reicht von 23:00 UTC am 28. bis 22:00 UTC am 29. Der 25. Oktober hat 25. Eine Berechnung, die zu einem Zeitpunkt 24 Stunden addiert, liegt an zwei Tagen im Jahr falsch, ohne dass es jemand bemerkt.

![Zwei Zeitachsen der Uhr von Rom. Am 29. März gibt es 02:30 nicht, und die Uhr springt auf 03:00. Am 25. Oktober wiederholt sich 02:30, einmal um 00:30 UTC und einmal um 01:30 UTC](images/13-02-dst-jump-and-repeat.svg)

*Abbildung 13.2: Am 29. März gibt es 02:30 nicht; am 25. Oktober gibt es die Uhrzeit zweimal, um 00:30 und um 01:30 UTC.*

Der Unterschied zwischen "in 24 Stunden" und "morgen zur selben Uhrzeit" ist die häufigste Form des Fehlers. Am Samstag, dem 28. März, um 09:00 Uhr in Rom ist "in 24 Stunden" Sonntag um 10:00 Uhr in Rom, während "morgen zur selben Uhrzeit" Sonntag um 09:00 Uhr ist. Die beiden Sätze sagen Verschiedenes, und eine Erinnerung muss den verwenden, den der Benutzer im Kopf hat. Das Designsystem hat den zweiten, der auch Sekunden und Millisekunden beibehält:

```ts
sameTimeTomorrow('2026-03-28T08:00:00Z', 'Europe/Rome')  // "2026-03-29T07:00:00.000Z": Sunday at 09:00
```

Die Funktionen, die eine lokale Uhrzeit in einen Zeitpunkt verwandeln, folgen derselben Regel wie Kalender (RFC 5545): `instantFromShiftedLocalTime` verschiebt eine nicht existierende Uhrzeit um so viel nach vorn, wie die Uhr springt, sodass 02:30 am 29. März zu 03:30 wird, und bei einer wiederholten Uhrzeit nimmt sie das erste Vorkommen. Sie liefert nie `null` und ist die richtige Wahl für Wiederholungen. `instantFromLocalTime` liefert dagegen `null` für eine Uhrzeit, die es nicht gibt: Sie ist die richtige Wahl für ein Feld, in dem der Benutzer gewarnt werden muss.

## Die Welt ist nicht deine Zeitzone

Wer Code nur mit der eigenen Zeitzone im Kopf schreibt, denkt bei der Sommerzeit an "im Frühjahr eine Stunde vor, im Herbst eine Stunde zurück". Der Rest der Welt hat andere Regeln, und jede bricht eine andere Annahme. Die Tests des Repositorys halten einige davon fest, weil an ihnen eine Berechnung bricht, die mit einem einzigen Land im Kopf geschrieben wurde.

- **Offsets, die keine ganzen Stunden sind.** Indien liegt bei `+05:30`, Nepal bei `+05:45`, ein Teil Australiens bei `+09:30`. Eine Berechnung, die auf die Stunde rundet, liegt um eine halbe oder eine Dreiviertelstunde daneben.
- **Sommerzeit um eine halbe Stunde.** Die Lord-Howe-Insel in Australien verstellt die Uhr um dreißig Minuten: Im Winter ist sie bei `+10:30`, im Sommer bei `+11:00`. Am 4. Oktober 2026 gibt es 02:15 nicht.
- **Die Südhalbkugel.** In Sydney gilt die Sommerzeit von Oktober bis April. Am 5. April 2026 wiederholt sich 02:30, während in Europa die Sommerzeit gerade begonnen hat. Eine Besprechung zwischen Mailand und Sydney ändert ihren Abstand viermal im Jahr, nicht zweimal.
- **Die Umstellung um Mitternacht.** In manchen Ländern wurde die Uhr um Mitternacht umgestellt: In São Paulo sprang die Uhr am 4. November 2018 von 00:00 auf 01:00, und dieser Tag begann um ein Uhr. Code, der "den Beginn des Tages" mit `T00:00` baut, trifft auf eine Uhrzeit, die es nicht gibt. `dayRangeInTimeZone` verwendet `instantFromShiftedLocalTime` und liefert den ersten existierenden Zeitpunkt des Tages.
- **Ein übersprungener Tag.** Samoa hat Ende 2011 die Datumsgrenze verlegt: Auf den 29. Dezember folgte der 31. Den 30. Dezember 2011 gibt es in Samoa nicht, und `dayRangeInTimeZone` liefert einen Bereich der Länge null, in den keine Bestellung fallen kann.
- **Regeln, die nicht den Jahreszeiten folgen.** Marokko liegt den größten Teil des Jahres bei `+01:00`, geht aber während des Ramadan auf `+00:00` zurück, der jedes Jahr in einen anderen Zeitraum fällt. Keine Regel "März und Oktober" beschreibt das.
- **Mittlere Ortszeit.** Bevor es Zeitzonen gab, hatte jede Stadt ihre eigene Uhrzeit, mit Sekunden: Rom lag bei `+00:49:56`. Der als RFC 3339 geschriebene Offset hat keine Sekunden, und `offsetOf` rundet ihn auf `+00:50`. Das betrifft nur historische Datumsangaben, aber ein Archiv mit Dokumenten aus dem 19. Jahrhundert fällt genau hinein.

Die Lehre ist eine einzige: Du schreibst keine Regel über die Uhrzeit in den Code. Du fragst die Zeitzone, für den Zeitpunkt, den du brauchst.

## Was speichern

Die Grundregel ist einfach: **Zeitpunkte werden in UTC gespeichert und erst beim Anzeigen umgerechnet.** Die Datenbank enthält `2026-12-13T08:00:00Z`. In der Ansicht Orders sieht der Kunde in Mailand 09:00, der in New York 03:00. Der Wert in den Daten ist für alle derselbe, und das macht Vergleiche, Sortierungen und Filter korrekt, ohne dass man darüber nachdenken muss.

Manche Daten sind allerdings keine Zeitpunkte.

**Zukünftige Ereignisse an einem Ort.** Ein Termin für "9:00 Uhr in Mailand am 10. Mai" wird von einer Person an einem Ort geschrieben. Speicherst du nur das heute berechnete UTC, und die Regierung ändert in der Zwischenzeit die Regeln, verschiebt sich der Termin ohne Grund. Für diese Fälle speicherst du die lokale Uhrzeit und die Zeitzone: `2026-05-10T09:00` (der Typ `LocalDateTime` aus Kapitel 12) mit `Europe/Rome`. Der UTC-Wert wird bei Bedarf mit `instantFromLocalTime` berechnet und neu berechnet, wenn sich die Datenbank ändert.

Das ist auch die Antwort auf das Problem verschiedener Datenbanken in Browser und Server. Wenn die Daten die lokale Uhrzeit mit der Zeitzone sind, bleibt der Fehler einer alten Datenbank in der Berechnung eines Zeitpunkts, die sich wiederholen lässt; er gelangt nicht in die Daten.

**Wiederkehrende Termine.** "Jeden Montag um 9:00 Uhr" folgt dem Ort, nicht UTC. Ein wiederkehrender Termin, der als Liste von UTC-Zeitpunkten gespeichert wird, verschiebt sich zweimal im Jahr um eine Stunde. Als Regel gespeichert (Wochentag, lokale Uhrzeit, Zeitzone), bleibt er das ganze Jahr um 9:00 Uhr in Mailand. Die Funktion `nextOccurrences` berechnet die Zeitpunkte aus einer Regel:

```ts
nextOccurrences({ weekday: 1, time: '09:00', timeZone: 'Europe/Rome' }, '2026-03-23', 2)
// ["2026-03-23T08:00:00.000Z", "2026-03-30T07:00:00.000Z"]
```

Am Montag, dem 23. März, ist 09:00 Uhr 08:00 UTC, weil die Sommerzeit noch nicht begonnen hat. Am Montag, dem 30., ist es 07:00 UTC. In UTC ändert sich der Wert; am Ort nicht.

Die Funktion prüft die Regel, bevor sie rechnet: eine Uhrzeit `9:00`, eine Zeitzone `Europa/Roma` oder ein Tag `7` werden mit einer Meldung abgelehnt, die sagt, was an der Regel falsch ist. Das ist eine bewusste Entscheidung: Ohne die Prüfung käme der Fehler von innen, mit einer Meldung über eine von der Funktion gebaute Uhrzeit, die der Verfasser der Regel nicht wiedererkennt. Die Regel des Repositorys deckt nur die wöchentliche Wiederholung ab, ohne Enddatum und ohne Ausnahmen. Ein echter Kalender braucht sie, und das Format, an dem man sich orientieren sollte, ist das von RFC 5545 (`RRULE`), das sie vorsieht.

**Der Kalendertag wird nicht umgerechnet.** Ein Geburtstag, ein Zahlungstermin, ein Schließtag sind Kalendertage, keine Zeitpunkte. Der 13. Dezember ist der 13. Dezember in Mailand, in London und in New York. Ihn in einen Zeitpunkt umzurechnen, hieße, anstelle des Benutzers eine Zeitzone zu wählen, und das Fälligkeitsdatum würde für alle weiter westlich um einen Tag rutschen. Kapitel 12 verwendet dafür den Typ `IsoDate`, und die Komponente `DateText` mit `kind: 'day'` zeigt nie eine Uhrzeit.

Der Datentyp entscheidet die Regel. Deshalb erhält die Komponente `DateText` `kind: 'day'`, `'instant'` oder `'local'` und leitet das Verhalten nicht aus dem Wert ab. Die Zeitzone der Einstellungen gilt nur für Zeitpunkte: Ein Tag und ein lokales Datum mit Uhrzeit werden so gezeigt, wie sie geschrieben sind, egal welche Zeitzone der Benutzer gewählt hat.

### In der Datenbank

Die Typen der Datenbanken folgen derselben Unterscheidung, aber ihre Namen führen in die Irre.

- In PostgreSQL speichert `timestamptz` ("with time zone") die Zeitzone nicht: Es rechnet beim Eingang in UTC um, mit dem Offset des Werts oder der Zeitzone der Sitzung, und speichert den Zeitpunkt. Es ist der richtige Typ für Zeitpunkte. `timestamp` ("without time zone") speichert die Uhrzeit, wie sie geschrieben ist: Es ist der Typ für das `LocalDateTime`, und es braucht daneben eine Spalte mit der Zeitzone.
- In MySQL rechnet `TIMESTAMP` von der Zeitzone der Sitzung in UTC um und hat eine Grenze im Jahr 2038; `DATETIME` speichert die Uhrzeit ohne Umrechnung. Die Zeitzone der Sitzung entscheidet, was hineingeht, und sie muss in der Verbindung auf UTC gesetzt werden.
- In SQL Server speichert `datetimeoffset` den Zeitpunkt mit dem Offset, aber nicht die Zeitzone: Für ein zukünftiges Ereignis genügt das nicht, aus dem in "UTC, Offset, Zeitzone" genannten Grund.

Für ein zukünftiges Ereignis an einem Ort hält folgender Entwurf: die lokale Uhrzeit (`timestamp` oder `DATETIME`), die Zeitzone (Text, geschrieben von `canonicalTimeZone`) und, falls für Filter nötig, der berechnete Zeitpunkt in einer abgeleiteten Spalte, die neu berechnet wird, wenn sich die Zeitzonendatenbank ändert. Die abgeleitete Spalte ist bequem für die Suche; die eigentlichen Daten sind die ersten beiden.

### In APIs

Am Eingang kann eine API Zeitpunkte mit beliebigem Offset erhalten: `2026-12-13T09:00:00+01:00` und `2026-12-13T08:00:00Z` sind derselbe Zeitpunkt. Der Server erkennt sie mit `parseIsoInstant` und speichert sie in UTC. Der Offset, den der Aufrufer mitgeschickt hat, verrät die Zeitzone nicht: `+01:00` kann Rom, Paris oder Lagos sein. Wenn die Zeitzone gebraucht wird, reist sie in einem eigenen Feld, mit dem IANA-Namen.

Für den Fall des zukünftigen Ereignisses gibt es ein Standardformat, das beides zusammenhält: RFC 9557 aus dem Jahr 2024 ergänzt RFC 3339 um die Zeitzone in eckigen Klammern, `2026-05-10T09:00:00+02:00[Europe/Rome]`. Es ist das Format, das `Temporal` verwendet (Kapitel 12). Das Repository liest es noch nicht; es ist der Weg, wenn eine API es anbietet.

## Welche Zeitzone verwenden

Es gibt nicht die eine "richtige" Zeitzone für eine Ansicht. Es gibt drei, und jede beantwortet eine andere Frage.

- **Die Zeitzone des Benutzers.** Sie beantwortet "wann ist es für mich passiert?". Meist ist es die des Browsers, gelesen mit `browserTimeZone()`. Hat der Benutzer in seinem Profil eine Zeitzone gewählt, ist es die des Profils: Die Einstellung steht neben den anderen Formateinstellungen aus Kapitel 11 und wird `FormatProvider` mit der Eigenschaft `timeZone` übergeben.
- **Die Zeitzone des Ereignisses.** Sie beantwortet "um wie viel Uhr findet es statt?". Der Flug Mailand–New York startet um 10:15 Uhr Mailänder Zeit: Wer ihn in New York liest, muss die Mailänder Uhrzeit sehen, und er muss es wissen. Deshalb akzeptiert `DateText` `timeZone` und `withTimeZone`.
- **Die Zeitzone des Unternehmens.** Sie beantwortet "wann ist es fällig?", für Buchhaltungsabschlüsse und Steuerfristen. Ein Jahresabschluss schließt um Mitternacht in dem Land, das ihn erhält, nicht um Mitternacht dessen, der ihn erstellt.

Die Entscheidung muss Feld für Feld getroffen und in der Dokumentation des Feldes festgehalten werden. Ein Feld "Fälligkeitsdatum" ohne angegebene Zeitzone sorgt jahrelang für Diskussionen.

### Der reisende Benutzer

Die Zeitzone des Browsers ändert sich mit dem Standort des Geräts. Ein Benutzer aus Mailand auf Dienstreise in New York öffnet die Anwendung und sieht alle Uhrzeiten um sechs Stunden verschoben. Will er das? Es hängt von der Ansicht ab. Für "wann ist diese Nachricht angekommen" ja: Er will die Uhr des Ortes, an dem er jetzt ist. Für den Kalender der Besprechungen in Mailand nein: Er will die Uhrzeit des Ortes der Besprechung.

Zwei Regeln halten den Fall unter Kontrolle. Die erste: Eine im Profil gewählte Zeitzone hat Vorrang vor der des Browsers, und die Ansicht der Einstellungen zeigt beide, wenn sie sich unterscheiden ("Die Zeitzone Ihres Profils ist Rom; dieses Gerät befindet sich in New York"). Die zweite: Für Buchungen und Ereignisse zählt die Zeitzone des Ereignisses, nicht die aktuelle. Das Designsystem entscheidet nicht für die Anwendung, ob der Benutzer gewarnt wird, wenn die beiden Zeitzonen voneinander abweichen; die Entscheidung muss festgehalten werden, wie alle in diesem Kapitel.

## Eine Uhrzeit anzeigen

Um eine Uhrzeit anzuzeigen, verwendet das Designsystem die Formatierer von `formats.ts`, die `Intl.DateTimeFormat` die Option `timeZone` übergeben. Das Format entscheidet das Aussehen (24 oder 12 Stunden, Reihenfolge, Trennzeichen), die Zeitzone entscheidet die Uhr. Das sind zwei verschiedene Entscheidungen, und sie bleiben auch im Code getrennt: `date`, `time` und `dateTime` erhalten die Zeitzone als letzten Parameter und verwenden ohne sie die der Einstellungen.

```tsx
// order.created is the instant 2026-12-13T08:00:00Z
<DateText kind="instant" value={order.created} style="short" timeZone="America/New_York" withTimeZone />
// shows "12/13/26, 3:00 AM EST" in en-US: the short time zone name is written by Intl
```

Eine Anmerkung zum Code. Kapitel 12 verlangt, Datum und Uhrzeit nicht durch Verketten von Texten zusammenzusetzen, und `dateTime` erzeugt sie mit einem einzigen Formatierer. Der Name der Zeitzone ist eine Ausnahme, wegen einer Grenze von `Intl`: Die Option `timeZoneName` lässt sich nicht mit `dateStyle` und `timeStyle` kombinieren, und der Formatierer wirft einen Fehler. Die Komponente fragt den Namen getrennt ab, mit dem Formatierer `timeZoneName`, und fügt ihn nach Datum und Uhrzeit an. In allen Regionen des Repositorys steht der Name der Zeitzone am Ende, sodass das Ergebnis korrekt ist; für eine Region, die ihn anderswo haben wollte, führt der Weg über das Zusammensetzen der Teile mit `formatToParts`.

### Der Name der Zeitzone

Der Name der Zeitzone neben der Uhrzeit (`withTimeZone`) wird gebraucht, wenn die Uhrzeit zu einem anderen Ort gehört und du sagen musst, woher sie kommt: "3:00 AM EST" sagt, dass es eine andere Uhrzeit ist, "3:00 AM" nicht. Wenn die Uhrzeit in der Zeitzone des Benutzers ist, ist der Name im Wert überflüssig und stört: Die Komponente lässt ihn weg, solange du nicht `withTimeZone` übergibst, und die Zeitzone wird einmal angegeben, in der Beschriftung der Spalte oder des Feldes ("Erstellt (Uhrzeit Rom)").

`Intl` kennt vier Stile für den Namen, und `timeZoneName` bietet sie alle an:

| Stil | en-US, Chicago im Dezember | it-IT, Chicago im Dezember |
| --- | --- | --- |
| `short` (Standard) | CST | GMT-6 |
| `generic` | CT | Ora Chicago |
| `long` | Central Standard Time | Ora standard centrale USA |
| `offset` | GMT-6 | GMT-6 |

*Tabelle 13.1: die vier Stile des Namens einer Zeitzone.*

Der kurze Stil hat zwei Schwächen. Er ist mehrdeutig: CST ist die amerikanische Central Time, die Zeit Kubas und die Chinas. Und er hängt von der Region ab: Auf Italienisch hat `Intl` die Abkürzung für Rom ("CET"), aber nicht für Chicago, und schreibt den Offset. Für eine Uhrzeit an einem fernen Ort ist der lange oder der generische Stil klarer. Heute verwendet `DateText` den kurzen Stil; eine Eigenschaft hinzuzufügen, mit der man den Stil wählt, ist eine Änderung am Vertrag der Komponente und muss vorgeschlagen werden, bevor man sie macht.

### Zwei Uhrzeiten in derselben Zeile und der Tag, der wechselt

Zwei Uhrzeiten zu zeigen ist in vielen Fällen nützlich: ein Termin in einem anderen Land, eine Bestellung mit der Uhrzeit des Kunden und der des Lagers. Die klarste Form ist die Uhrzeit des Ereignisses als erster Wert und die des Benutzers in Klammern: "09:00 Mailand (03:00 New York)". Das Designsystem schreibt keine Reihenfolge vor; die Ansicht entscheidet sie, und die Regel muss einmal festgehalten werden.

Wenn die beiden Uhrzeiten auf verschiedene Tage fallen, muss die zweite gekennzeichnet werden. Ein Ereignis um 15:30 UTC am 13. Dezember ist um 16:30 Uhr in Mailand und um 00:30 Uhr am 14. in Tokio. Macht "16:30 Mailand (00:30 Tokio)" jemandem in Tokio klar, dass es die Nacht vom 13. auf den 14. ist, oder die Nacht vom 12. auf den 13.? Die Konvention der Fluggesellschaften löst das: "00:30 (+1)", also am nächsten Tag. Den Tag erhältst du, indem du `dayInTimeZone` in den beiden Zeitzonen vergleichst, mit `daysBetween`. Die Komponente `DateText` zeigt die Kennzeichnung noch nicht: Sie ist eine Ergänzung, die vorzuschlagen ist, mit dem Text der Kennzeichnung in den fünf Sprachen in `messages.ts`.

### "Heute", "gestern" und die relative Zeit

"Heute" und "gestern" hängen von der Zeitzone ab. Eine Bestellung, die um 23:30 UTC am 12. Dezember erstellt wurde, ist für jemanden in Mailand vom 13. und für jemanden in New York vom 12. Die relative Zeit von `formats.ts` vergleicht die Tage in der Zeitzone des Benutzers, nicht in der des Servers: Deshalb verwendet `relativeTime` `dayInTimeZone` mit der Zeitzone der Einstellungen.

### Barrierefreiheit

Ein Screenreader liest Abkürzungen Buchstabe für Buchstabe: "GMT-5" wird zu "G M T minus fünf", "CET" zu "C E T". Für eine Uhrzeit in der Zeitzone des Benutzers stellt sich das Problem nicht, weil der Name nicht angezeigt wird. Für eine Uhrzeit an einem anderen Ort ist der lange Stil ("Nordamerikanische Ostküsten-Normalzeit") leichter anzuhören als die Abkürzung. Das Element `time` aus Kapitel 12 hilft nicht: Der Screenreader liest den Text, nicht das Attribut `datetime`. Der Text ist das, was zählt.

## Eine Uhrzeit eingeben

Das Feld, in das der Benutzer eine Uhrzeit tippt, ist die heikelste Stelle. "09:00" zu schreiben sagt nicht, wo. Das Repository hat noch keine Komponente, um Datum und Uhrzeit mit Zeitzone einzugeben, und sie darf nicht gebaut werden, ohne sie vorzuschlagen: Dieser Abschnitt beschreibt ihren Vertrag, also das, was sie tun muss, wenn jemand sie baut.

- **Die Zeitzone wird angegeben.** Meist ist es die Zeitzone des Ereignisses, wenn es eine gibt, sonst die des Benutzers. Die Beschriftung oder der Hinweistext sagt es: "Uhrzeit Mailand". Ein Feld, das die Zeitzone nicht angibt, erzeugt stillschweigend einen falschen Termin.
- **Der Wert ist ein lokales Datum mit Uhrzeit, mit der Zeitzone.** Das Feld liefert `2026-05-10T09:00` mit `Europe/Rome`, keinen Zeitpunkt: Den Zeitpunkt berechnet bei Bedarf, wer speichert, mit `instantFromLocalTime`.
- **Eine Uhrzeit, die es nicht gibt, wird gemeldet.** Am 29. März um 02:30 Uhr in Mailand prüft das Feld `localTimeStatus` und zeigt einen Fehler: "Diese Uhrzeit gibt es am 29. März in Mailand nicht, weil die Uhr von 02:00 auf 03:00 springt. Wählen Sie eine andere Uhrzeit." Alternativ verschiebt es sie mit `instantFromShiftedLocalTime` und sagt das. Die Entscheidung muss einmal getroffen werden, für das ganze Produkt.
- **Bei einer wiederholten Uhrzeit wird nachgefragt.** Am 25. Oktober um 02:30 Uhr gibt es zwei Zeitpunkte. Das Feld fragt, welcher gemeint ist ("vor oder nach der Zeitumstellung?"), oder wählt nach einer festgehaltenen Regel das erste Vorkommen.
- **Eine Vorschau in der Zeitzone des Benutzers.** Ist die Zeitzone des Feldes nicht die des Benutzers, zeigt das Feld unter dem Wert die entsprechende Uhrzeit für ihn: "Für Sie: 03:00 in New York". Das ist die Kontrolle, die der Eingebende auf einen Blick macht.

Die Texte dieser Meldungen sind Texte der Oberfläche und folgen der Regel aus Kapitel 10: ein Schlüssel in `messages.ts`, auf Englisch, Italienisch, Deutsch, Spanisch und Französisch, mit Variablen für die Uhrzeit, den Tag und den Ort. Die Schlüssel kommen zusammen mit der Komponente hinzu.

### Die Zeitzonenauswahl

Auch die Zeitzonenauswahl ist eine Komponente, die vorgeschlagen wird, bevor sie gebaut wird. Das Repository liefert die Teile, die sie braucht, und dieser Abschnitt sagt, wie man sie zusammensetzt.

- **Die Liste.** `availableTimeZones()` liefert etwas mehr als vierhundert Namen, mit den aktuellen Namen statt der alten und mit `UTC`. Sie ist nach Namen sortiert, aber in einer Liste mit vierhundert Einträgen sucht man, statt zu blättern: Die passende Komponente ist die `ComboBox`, die beim Tippen filtert.
- **Suche nach Stadt.** Ein Benutzer sucht "Mailand", und in der IANA-Datenbank gibt es kein Mailand: Es gibt `Europe/Rome`, die größte Stadt der Zeitzone. `Intl` hilft nicht, weil `Intl.DisplayNames` keine Namen für Zeitzonen hat. Die Suche nach Stadt braucht eine vom Projekt geschriebene Tabelle, mit den Städten, nach denen seine Benutzer wirklich suchen, und ihren Namen in den fünf Sprachen. Das ist eine Entscheidung des Produkts, nicht des Designsystems.
- **Die Beschriftung jedes Eintrags.** Der IANA-Name ist für das Programm; der Mensch braucht den Namen der Zeitzone und den aktuellen Offset: "CT (GMT-6)". `timeZoneName` mit den Stilen `generic` und `offset` erzeugt sie. Der generische Stil ist nicht einheitlich: In `en-US` schreibt `Intl` "CT" für Chicago und "Italy Time" für Rom; auf Italienisch schreibt es "Ora Chicago" für Chicago und "CET" für Rom. Für eine einheitliche Liste ist der lange Stil besser, oder der Name der Stadt aus der Tabelle des Projekts.
- **Der Standardwert.** Es ist die Zeitzone des Browsers, und die Auswahl zeigt sie ausgeschrieben, nicht als leeren Eintrag.

Die Auswahl wird nicht in jeder Ansicht gebraucht. Sie wird gebraucht, wo der Benutzer einen Ort für ein Ereignis wählen muss. Wo die Zeitzone implizit ist (die Ansicht des eigenen Kalenders), braucht es sie nicht, und sie hinzuzufügen verwirrt.

## Filter, Gruppierungen und Fristen

"Die heutigen Bestellungen": wessen heute? Für einen Manager in Mailand sind die heutigen Bestellungen die, die zwischen Mitternacht in Mailand und der nächsten Mitternacht erstellt wurden. Für ein Lager in New York sind es ein anderer Bereich von UTC-Zeitpunkten, von 24 Stunden oder am Tag der Zeitumstellung von 23 oder 25.

Die Regel ist, den Tag der Zeitzone in einen Bereich von Zeitpunkten zu übersetzen und dem Server den Bereich zu schicken, nicht den Tag:

```ts
const { from, to } = dayRangeInTimeZone('2026-12-13', 'Europe/Rome')
// from: "2026-12-12T23:00:00.000Z", to: "2026-12-13T23:00:00.000Z"
// filter on the server: created >= from AND created < to
```

Der Server muss die Zeitzone des Benutzers nicht kennen. Er erhält zwei Zeitpunkte, macht zwei Vergleiche, und das Ergebnis ist auch an Tagen mit 23 und 25 Stunden korrekt. Dasselbe gilt für Tagessummen: Ein Bericht, den Mailand und New York teilen, gruppiert nach Tagen in der Zeitzone des Berichts, die im Titel steht ("Bestellungen pro Tag, Uhrzeit Rom"), nicht in der des Servers. Eine Gruppierung, die die Datenbank mit der Datumsfunktion macht, muss in der richtigen Zeitzone erfolgen: in PostgreSQL `date(created AT TIME ZONE 'Europe/Rome')`, nicht `date(created)`, das die Zeitzone der Sitzung verwendet.

Fristen sind dasselbe Problem von der anderen Seite gesehen. "Bis zum 31. Dezember" ist ein Kalendertag, aber die Frage "ist es noch rechtzeitig?" betrifft einen Zeitpunkt. Die Frist wird als Tag plus die Zeitzone gespeichert, die für sie gilt, die des Unternehmens oder der Stelle, die sie festlegt, und die Prüfung erfolgt mit dem Bereich: Alles, was vor `dayRangeInTimeZone('2026-12-31', 'Europe/Rome').to` ankommt, also vor 23:00 UTC am 31., ist rechtzeitig. Ein Benutzer in New York, der am 31. Dezember um 20:00 Uhr seiner Zeit einreicht, ist zu spät: In Rom ist es 2:00 Uhr am 1. Januar. Die Ansicht muss es ihm vorher sagen: "Fällig am 31. Dezember um 24:00 Uhr, Uhrzeit Rom (für Sie 18:00 Uhr)".

## Dauern und Uhr

Zwei Vorgänge sehen ähnlich aus und sind nicht dasselbe.

- **Eine Dauer** ist eine Zeitmenge: "in zwei Stunden", "die Sitzung läuft nach 30 Minuten ab", der Countdown einer Auktion. Sie wird mit Zeitpunkten berechnet, in Millisekunden, und hängt nicht von der Zeitzone ab. Zwei Stunden sind immer zwei Stunden, auch in der Nacht der Zeitumstellung.
- **Ein Kalenderschritt** ist eine Verschiebung der Ortsuhr: "morgen um 9", "nächsten Montag", "in einem Monat". Er wird mit der lokalen Uhrzeit berechnet, mit der Zeitzone, und die tatsächliche Dauer ändert sich: Von Samstag auf Sonntag, am 29. März, vergehen 23 Stunden.

Der Fehler entsteht, wenn man das Erste für das Zweite verwendet: "morgen" als 24 Stunden, "nächste Woche" als 7 × 24 Stunden. `npm run check:dates` sucht nach dem in Millisekunden geschriebenen Tag (`86_400_000`, `24 * 60 * 60 * 1000`) und meldet ihn; eine Stunde in Millisekunden bleibt erlaubt, weil "in zwei Stunden" eine echte Dauer ist.

Der Countdown ist eine Dauer, aber sein Ziel oft nicht. "Das Angebot endet um Mitternacht": Mitternacht wo? Das Ziel wird einmal berechnet, mit der richtigen Zeitzone, als Zeitpunkt; dann ist der Countdown die Differenz zwischen zwei Zeitpunkten.

## Geplante Jobs und Erinnerungen

Ein Job, der jede Nacht um 02:30 Uhr römischer Zeit geplant ist, läuft am 29. März nicht, weil es 02:30 nicht gibt, und am 25. Oktober läuft er womöglich zweimal. Was der Scheduler tut, hängt von der Implementierung ab: Manche holen den ausgefallenen Lauf nach, andere nicht; manche vermeiden den doppelten Lauf, andere nicht. Zwei Regeln halten. Technische Jobs (Backups, Aufräumarbeiten, Synchronisierungen) werden in UTC geplant, das keine Zeitumstellung kennt. Jobs, die an den Tagesablauf eines Ortes gebunden sind (die Zusammenfassung um 8:00 Uhr für das Team in Mailand), werden in der Zeitzone des Ortes geplant, außerhalb des Zeitfensters, in das die europäischen Zeitumstellungen fallen. In Europa (Europäische Union und Vereinigtes Königreich) wird die Uhr in allen Ländern gleichzeitig um 01:00 UTC umgestellt, also zwischen 01:00 (London, Lissabon) und 04:00 (Helsinki, Athen) Ortszeit: Am 29. März 2026 ging London von 01 auf 02 Uhr, Rom von 02 auf 03 Uhr, Helsinki von 03 auf 04 Uhr. Muss ein Job in diesem Fenster bleiben, wird seine Uhrzeit mit `localTimeStatus` geprüft, das sagt, ob sie existiert, sich wiederholt oder fehlt.

Eine Erinnerung für einen Benutzer wird als Zeitpunkt berechnet, in dem Moment, in dem sie eingerichtet wird, ausgehend von der lokalen Uhrzeit des Ereignisses und seiner Zeitzone: Die Besprechung um 9:00 Uhr in Mailand mit einer Erinnerung 15 Minuten vorher ist ein Zeitpunkt, im Sommer 06:45 UTC. Wiederholt sich das Ereignis, wird die Erinnerung für jedes Vorkommen aus `nextOccurrences` neu berechnet, nicht um eine Woche in Millisekunden verschoben.

## Exportieren und teilen

Eine Uhrzeit, die die Anwendung verlässt, verliert ihren Zusammenhang und muss so geschrieben werden, dass der Empfänger sie versteht.

- **Kalendereinladungen.** Eine `.ics`-Datei (RFC 5545) schreibt die Uhrzeit mit ihrer Zeitzone, `DTSTART;TZID=Europe/Rome:20260510T090000`, und enthält die Definition der Zeitzone (`VTIMEZONE`). So zeigt der Kalender des Empfängers der Einladung in New York 3:00 Uhr und zeigt weiterhin die richtige Uhrzeit, auch wenn die Zeitumstellung zwischen Versand und Besprechung fällt. Eine in UTC geschriebene Einladung funktioniert für ein einzelnes Ereignis, aber bei einer Wiederholung erzeugt sie das Problem der Liste von Zeitpunkten erneut.
- **CSV und Excel.** Eine Tabellenkalkulation kennt keine Zeitzonen: Eine Zelle mit `2026-12-13 09:00` ist eine Uhrzeit ohne Ort. Für eine Datei, die für ein Programm bestimmt ist, exportierst du Zeitpunkte in ISO mit dem `Z`. Für eine Datei, die für einen Menschen bestimmt ist, exportierst du Uhrzeiten in einer einzigen Zeitzone, die im Spaltenkopf steht: "Erstellt (Uhrzeit Rom)". Eine Spalte mit Uhrzeiten aus verschiedenen Zeitzonen, ohne dass es dasteht, ist unlesbar.
- **Texte zum Kopieren.** Eine in eine Nachricht kopierte Uhrzeit ("wir sprechen uns um 9") nimmt die Zeitzone nicht mit. Wo die Oberfläche einen Button "Kopieren" anbietet, enthält der kopierte Text den Namen der Zeitzone, auch wenn er nicht auf dem Bildschirm steht.

## Rendern auf dem Server

Das Repository baut eine Anwendung, die im Browser läuft. Viele React-Anwendungen erzeugen die erste Version der Seite jedoch auf dem Server, und dann "hydriert" der Browser sie, das heißt, er verbindet den Code mit dem schon vorhandenen Text. Zeigt der Server die Uhrzeit in seiner Zeitzone und der Browser in der des Benutzers, unterscheidet sich der Text, und React meldet einen Hydrierungsfehler oder ersetzt den Text mit einem sichtbaren Sprung.

Der Server kennt die Zeitzone des Browsers nicht: Die erste Anfrage enthält sie nicht. Es gibt drei Lösungen. Die Zeitzone ist eine im Profil gespeicherte Einstellung, und der Server kennt sie. Oder der Browser schickt sie ab der zweiten Anfrage in einem Cookie. Oder die Uhrzeiten werden erst nach der Hydrierung angezeigt, mit einem Platzhalter davor. Die Komponente `DateText` ist für die erste Lösung bereit: Sie liest die Zeitzone aus `FormatProvider`, der auf dem Server und im Browser denselben Wert erhält.

## Das Werkzeug

Das Repository verwendet `Intl` und eigene Funktionen in `src/date/timezones.ts`. `Intl` erledigt schon den schwierigen Teil: Es kennt die Zeitzonendatenbank, den Offset für jeden Zeitpunkt, die Namen der Zeitzonen in jeder Sprache und die Sommerzeit jeder Region. Den fachlichen Teil erledigt es nicht: eine lokale Uhrzeit aus ihrer Zeitzone umkehrbar berechnen, sagen, ob sie nicht existiert oder sich wiederholt, um einen Tag vorrücken, ohne die Uhrzeit zu verlieren. Dafür braucht es die Funktionen dieses Kapitels.

| Funktion | Was sie tut |
| --- | --- |
| `browserTimeZone()` | Die Zeitzone des Computers, mit dem aktuellen Namen |
| `canonicalTimeZone(text)`, `isValidTimeZone(name)` | Der Name, unter dem die Zeitzone gespeichert wird, und ob ein Name es schon ist |
| `availableTimeZones()` | Die Liste der Zeitzonen der Laufzeitumgebung, für eine Auswahl |
| `offsetOf(instant, timeZone)` | Der Offset zu einem Zeitpunkt, etwa `+01:00` |
| `dateAndTimeInTimeZone(instant, timeZone)`, `dayInTimeZone` | Die Uhr eines Ortes zu einem Zeitpunkt und ihr Tag |
| `localTimeStatus(localTime, timeZone)` | Ob eine lokale Uhrzeit normal, nicht existent oder wiederholt ist |
| `instantFromLocalTime`, `instantFromShiftedLocalTime` | Von einer lokalen Uhrzeit zum Zeitpunkt: mit `null` oder mit der Verschiebung der Kalender |
| `dayRangeInTimeZone(date, timeZone)` | Wo ein Tag beginnt und endet, für Filter |
| `sameTimeTomorrow(instant, timeZone)` | Der nächste Tag, zur selben lokalen Uhrzeit |
| `nextOccurrences(rule, from, count)` | Die Zeitpunkte einer wöchentlichen Wiederholung |

*Tabelle 13.2: die Funktionen von `timezones.ts`.*

Es gibt eine einzige Technik, und es lohnt sich, sie zu kennen. Um die Uhr eines Ortes zu einem Zeitpunkt zu kennen, bittest du `Intl`, die numerischen Teile (Jahr, Monat, Tag, Stunden, Minuten, Sekunden) in dieser Zeitzone zu schreiben, und aus der Differenz zu UTC leitest du den Offset ab. Der umgekehrte Weg, von der Uhr zum Zeitpunkt, probiert die Offsets des Vortags und des Folgetags und behält die, die passen: keinen, wenn die Uhrzeit nicht existiert, zwei, wenn sie sich wiederholt. Der Formatierer, der die Teile liest, wird einmal pro Zeitzone erzeugt und im Speicher gehalten: Einen für jede Umwandlung zu erzeugen, kostet mehr als die Umwandlung selbst, und eine Tabelle mit tausend Zeilen würde tausend verlangen.

### Warum eigene Funktionen

Kapitel 12 hatte geschrieben, dass seine Funktionen keine Zeitzonen abdecken und dass der Weg eine Bibliothek oder `Temporal` wäre, wenn das Projekt sie braucht. Dieses Kapitel geht einen anderen Weg, und die Entscheidung muss erklärt werden.

`Temporal.ZonedDateTime` ist die Standardlösung: ein Objekt, das die Zeitzone mit sich trägt, mit korrekter Kalenderrechnung und dem Format von RFC 9557. Aber Node 22, die Mindestversion des Repositorys, hat es nicht (`typeof Temporal` ist `undefined`), und in den Browsern kam die Unterstützung zu unterschiedlichen Zeiten: Chrome 144, Firefox 139, Safari 27.3, und Node ab 26 (geprüft im Dezember 2026 anhand der MDN-Daten). Eine Bibliothek (`Luxon`, oder `date-fns` mit seinem Modul für Zeitzonen) löst alles, aber sie ist eine neue Abhängigkeit, und Regel 7 der `CLAUDE.md` verlangt die Bestätigung des Benutzers.

Die Funktionen von `timezones.ts` sind wenige, stützen sich auf die Datenbank von `Intl` und kopieren sie nicht, und die Tests halten die schwierigen Fälle fest. Für dieses Repository ist das eine Lösung, die hält. Wenn `Temporal` dort verfügbar ist, wo es gebraucht wird, bleiben die Funktionen von `timezones.ts` die Fassade, und nur ihr Inneres ändert sich: Wer das Designsystem verwendet, ändert keinen Code. Nehmen die Fälle zu (Wiederholungen mit Ausnahmen, gemeinsame Kalender, historische Zeitzonen), wird die Entscheidung mit dem Benutzer neu getroffen.

Ein Hinweis zur Regel: Das Designsystem berechnet nie einen festen Offset. Im Code findest du weder ein von Hand geschriebenes `'+01:00'` noch `getTimezoneOffset` noch einen Tag in Millisekunden außerhalb von `iso.ts` und `timezones.ts` (die ihn für die Rechnung in UTC und für die Suche nach Offsets verwenden), und `npm run check:dates` meldet alle drei. Die Prüfung sucht nach erkennbaren Formen im Text: Ein in einer Variablen verstecktes `+ 3600000` entgeht ihr, und dort braucht es Review und Tests. Den Offset fragst du die Zeitzone, für den Zeitpunkt, den du brauchst.

## Die Ansicht Orders

Die Ansicht Orders aus Kapitel 15 zeigt das Bestelldatum, das ein Kalendertag ist (`IsoDate`) und keine Zeitzone hat. Wenn die Ansicht auch Datum und Uhrzeit der Erstellung hat, wird dieser Wert ein Zeitpunkt sein. Seine Spalte wird die Uhrzeit in der Zeitzone des Benutzers zeigen, mit der Komponente `DateText`, und die Zeitzone einmal im Spaltenkopf:

```tsx
<DateText kind="instant" value={order.created} style="short" />
```

Die Detailansicht der Bestellung wird eine zweite Zeile brauchen: die Uhrzeit des Kunden, in der Zeitzone des Kunden, mit dem Namen der Zeitzone. Sie dient den Mitarbeitern, die am Telefon antworten: "Bestellt um 23:40 Uhr aus London." Die Zeile wird `timeZone={order.customerTimeZone}` und `withTimeZone` verwenden. Die Zeitzone des Kunden gehört zu den Daten der Bestellung und wird neben dem Zeitpunkt gespeichert, weil die Zeitzone des Browsers der Mitarbeiter sie nicht verrät. Der Filter "Die heutigen Bestellungen" schickt dem Server den Bereich von `dayRangeInTimeZone` in der Zeitzone des Benutzers, und der CSV-Export schreibt den Zeitpunkt in UTC für Programme oder die Uhrzeit Roms mit der Zeitzone im Spaltenkopf für Menschen.

Das ist die Stelle, an der sich Kapitel 12 und Kapitel 13 treffen. Das Rechnungsdatum ist ein Tag (`kind: 'day'`), die Uhrzeit der Erstellung ist ein Zeitpunkt, die mit dem Kunden vereinbarte Lieferzeit ist eine lokale Uhrzeit mit ihrer Zeitzone. Die Komponente unterscheidet sie nach der Art, und der Leser sieht den Unterschied.

## Im Katalog und in den Tests

Das nützlichste Werkzeug für Zeitzonen ist der Storybook-Katalog, der jetzt neben Language und Format einen Selektor Time zone hat. Ihn zu ändern rendert jede Story mit Datum und Uhrzeit in der gewählten Zeitzone, ohne den Code anzufassen. Die Story `Components/DateText` zeigt denselben Zeitpunkt in der gewählten Zeitzone, in der von New York und mit dem Namen der Zeitzone; die Storys des Tages und des lokalen Datums mit Uhrzeit ändern sich nicht, weil sie keine Zeitzone haben.

Die Tests müssen aber im Code gemacht werden, nicht nach Augenmaß. Die Datei `src/date/timezones.test.mjs` läuft mit `npm run check:timezones` und deckt die Fälle ab, die brechen:

- derselbe Zeitpunkt, gelesen in drei Zeitzonen, mit dem Tag, der wechselt;
- der Offset, der sich zwischen Dezember und Juli ändert;
- die Namen der Zeitzonen: Offsets und Abkürzungen abgelehnt, Groß- und Kleinschreibung und alte Namen korrigiert;
- die nicht existierende und die wiederholte Uhrzeit des 29. März und des 25. Oktober 2026;
- Tage mit 23 und 25 Stunden;
- die Wiederholung, die über die Zeitumstellung hinweg bei 9:00 Uhr Ortszeit bleibt, und die ungültige Regel, die abgelehnt wird;
- der Unterschied zwischen "morgen zur selben Uhrzeit" und "in 24 Stunden", mit beibehaltenen Sekunden;
- die Zeitzonen der übrigen Welt: Indien und Nepal, Lord Howe, Sydney, São Paulo im Jahr 2018, Samoa im Jahr 2011, Marokko.

Der wichtigste Test ist der, der die Zeitzone festlegt. Ein Test, der in Mailand besteht und in New York fehlschlägt, ist kein Test: Er ist eine Gewohnheit. Deshalb übergeben die Tests die Zeitzone ausdrücklich und verlassen sich nicht auf die der Maschine. Außerdem wiederholt der letzte Test die Umwandlungen mit fünfmal geänderter Zeitzone der Maschine (Rom, Los Angeles, Kiritimati, Kolkata und UTC), mit derselben Methode wie in Kapitel 12: Er setzt `process.env.TZ`, das Node sofort neu liest. Auch `formats.test.mjs` hat seine Tests für Zeitzonen: derselbe Zeitpunkt in zwei Zeitzonen mit zwei verschiedenen Formatierern, die vier Stile des Namens und die Falle des Kalendertags, der in der Zeitzone der Einstellungen gezeigt wird.

Diese Falle verdient zwei Zeilen. `dateFromIsoDate` baut die Mitternacht des Tages in der Zeitzone des Computers. Zeigst du sie von einem Computer in Rom aus in der Zeitzone von New York, wird Mitternacht am 13. zu 18:00 Uhr am 12., und das Fälligkeitsdatum verschiebt sich um einen Tag. Deshalb zeigt die Komponente `DateText` Tage und lokale Datumsangaben mit Uhrzeit in der Zeitzone des Browsers und verwendet die Zeitzone der Einstellungen nur für Zeitpunkte.

## Regeln für die KI

Ein KI-Assistent, der Code mit Datum und Uhrzeit schreibt, wiederholt dieselben Fehler: Er verwendet `new Date()` und `getHours()`, addiert 24 Stunden, schreibt `+01:00`, speichert eine Zeitzone als "CET". Die Regeln des Repositorys machen das erwartete Verhalten ausdrücklich. Sie stehen in der `CLAUDE.md`, im Abschnitt "Time zones (chapter 13)", und lauten so:

- Zeitpunkte werden in UTC gespeichert; die lokale Uhrzeit wird nur mit ihrer Zeitzone gespeichert, für zukünftige Ereignisse an einem Ort;
- die Zeitzone wird als IANA-Name in der Form von `canonicalTimeZone` gespeichert, nie als Offset oder Abkürzung;
- eine Uhrzeit an einem anderen Ort wird mit dem Namen der Zeitzone gezeigt (`withTimeZone`); eine Uhrzeit in der Zeitzone des Benutzers gibt die Zeitzone einmal an, in der Beschriftung der Spalte oder des Feldes;
- keine Berechnungen mit festen Offsets, mit `getTimezoneOffset` oder mit einem Tag in Millisekunden: Verwende `offsetOf`, `instantFromLocalTime` und die anderen Funktionen von `timezones.ts`;
- die Uhrzeit des Servers wird dem Benutzer nie gezeigt;
- "morgen zur selben Uhrzeit" verwendet `sameTimeTomorrow`, nie eine Summe von 24 Stunden;
- eine nicht existierende oder wiederholte Uhrzeit wird mit `localTimeStatus` erkannt und mit einer festgehaltenen Entscheidung behandelt;
- ein Filter auf einen Tag schickt dem Server den Bereich von `dayRangeInTimeZone`.

Der Beispiel-Prompt ist eine Ansicht mit Terminen zwischen Standorten in verschiedenen Zeitzonen. Der Text steht in `ai/example-prompts.md`: Er bittet den Assistenten, für die Uhrzeit die Zeitzone des Ereignisses zu verwenden, für die Erinnerung die des Benutzers, die Uhrzeiten zu melden, die es am Tag der Zeitumstellung nicht gibt, und anzuhalten und einen Vorschlag zu machen, bevor er ein Feld oder eine Zeitzonenauswahl anlegt.

## Das Repository nach diesem Kapitel

Die Version von Kapitel 13 liegt in `design-system/chapter-13/`. Sie geht von Kapitel 12 aus und fügt hinzu:

- `src/date/timezones.ts`: die Funktionen für Zeitzonen, mit der Tabelle der umbenannten Zonen und den pro Zeitzone im Speicher gehaltenen Formatierern, ohne neue Abhängigkeiten.
- `src/date/timezones.test.mjs`: die Tests der Zeitzonen, einschließlich derer der übrigen Welt und der Läufe mit geänderter Zeitzone der Maschine; den Befehl `npm run check:timezones`, der zu `npm run check` hinzugefügt wird.
- In `src/i18n/formats.ts`: die Zeitzone unter den Einstellungen, den Parameter `timeZone` von `date`, `time` und `dateTime` und `timeZoneName` mit seinen vier Stilen. `formats.ts` und `timezones.ts` sind die einzigen Dateien, die `Intl` für die Uhrzeit aufrufen.
- In `src/ui/DateText.tsx`: die Eigenschaften `timeZone` und `withTimeZone` für den Zeitpunkt; der Tag und das lokale Datum mit Uhrzeit bleiben in der Zeitzone des Browsers.
- In `src/date/check-dates.mjs`: die Regeln zu `getTimezoneOffset`, zu von Hand geschriebenen Offsets und zum Tag in Millisekunden.
- Den Selektor Time zone in der Werkzeugleiste von Storybook und die Storys der Komponente `DateText` mit der Zeitzone.

Gegenüber Kapitel 12 ändern sich die Art, wie ein Zeitpunkt angezeigt wird, und die Funktionen, die ihn umrechnen; das Theme und die vorhandenen Komponenten bleiben gleich. Die Versionen 14 und 15 gehen von dieser aus: Die Themes und die Ansicht Orders finden Formate, Datumsangaben und Zeitzonen schon vor.

## Ausprobieren

Um zu prüfen, dass das Kapitel funktioniert, machst du vier Tests.

1. Führe im Ordner `design-system/chapter-13/` `npm run check:timezones` aus. Alle 25 Tests müssen bestehen.
2. Öffne Storybook mit `npm run storybook`, wähle die Story `Components/DateText/Instant` und die Zeitzone "Milan (Europe/Rome)": Die Bestellung von 9:30 UTC liest sich als 10:30 AM. Wähle dann "New York (America/New_York)": Für denselben Zeitpunkt springt die Uhrzeit auf 4:30 AM. Die Story `Day` ändert sich dagegen nicht.
3. Stell die Zeitzone des Betriebssystems auf `Europe/Rome`, dann auf `America/New_York`, und öffne die Story des Zeitpunkts erneut, mit einer in der Werkzeugleiste gewählten Zeitzone. Das Ergebnis muss das der gewählten Zeitzone bleiben, nicht das des Systems. Mit "Browser time zone" folgt es dagegen dem System, und das ist richtig so.
4. Ruf `localTimeStatus('2026-03-29T02:30', 'Europe/Rome')` auf und dann `instantFromShiftedLocalTime` mit demselben Wert: Die erste muss `nonexistent` sagen, die zweite muss `2026-03-29T01:30:00.000Z` liefern. Ein Feld, das eine lokale Uhrzeit akzeptiert, muss dieselbe Prüfung machen, bevor es sie speichert. Um die beiden Funktionen im Terminal aufzurufen, im Ordner `design-system/chapter-13/`:

   ```bash
   node -e "import('./src/date/timezones.ts').then((m) => console.log(m.localTimeStatus('2026-03-29T02:30', 'Europe/Rome'), m.instantFromShiftedLocalTime('2026-03-29T02:30', 'Europe/Rome')))"
   ```

## Häufige Fragen

**Warum nicht alles in der Ortszeit des Benutzers speichern?** Weil der Benutzer die Zeitzone wechselt (Reisen, Umzug) und die Daten das falsche Etikett behalten würden. Ein Zeitpunkt in UTC bedeutet für alle dasselbe; eine lokale Uhrzeit bedeutet nur mit ihrer Zeitzone etwas.

**Genügt der Offset wirklich nicht?** Er genügt für einen Zeitpunkt, nicht für einen Ort. Um die Uhrzeit in Mailand in sechs Monaten zu kennen, musst du wissen, dass Mailand `Europe/Rome` ist, also die Regel, nicht den heutigen Offset.

**Warum dann nicht den Zeitpunkt mit seinem Offset speichern, wie `2026-12-13T09:00:00+01:00`?** Weil der Offset den Ort nicht verrät: `+01:00` ist Rom, Paris und Lagos, und nur zwei der drei Städte stellen im März die Uhr um. Für einen vergangenen Zeitpunkt fügt der Offset UTC nichts hinzu; für ein zukünftiges Ereignis genügt er nicht. Wird der Ort gebraucht, wird die Zeitzone in einem eigenen Feld gespeichert.

**Hat der Browser nicht schon alles?** Er hat die Uhr des Computers und die Zeitzone des Systems. Die Zeitzone des Systems ist nicht die des Kunden, und über den Kunden steht nichts im Browser der Mitarbeiter. Das Designsystem liest die Zeitzone des Browsers als Standard und lässt andere wählen.

**Wie verlässlich ist `Intl` bei der Sommerzeit?** So verlässlich wie die Datenbank der Laufzeitumgebung, die es ausführt. Eine alte Version der Engine kann veraltete Regeln haben; das Update kommt mit dem System oder dem Browser. Deshalb halten die Tests des Repositorys Datumsangaben im Jahr 2026 fest, und deshalb speicherst du für ein zukünftiges Ereignis die lokale Uhrzeit mit der Zeitzone: Eine alte Datenbank macht eine Berechnung falsch, nicht die Daten.

**Und die Schaltsekunden?** Das Designsystem ignoriert sie, wie `Date`, das jeden Tag mit 86.400 Sekunden zählt. Für eine Geschäftsanwendung beträgt der Fehler höchstens eine Sekunde, und er ist nicht sichtbar. Die Generalkonferenz für Maß und Gewicht (CGPM) hat 2022 beschlossen, sie bis 2035 nicht mehr einzufügen.

**Braucht jede Ansicht eine Zeitzonenauswahl?** Nein. Sie wird gebraucht, wo der Benutzer einen Ort für ein Ereignis wählen muss. Wo die Zeitzone implizit ist (die Ansicht des eigenen Kalenders), braucht es sie nicht, und sie hinzuzufügen verwirrt.

**Was passiert, wenn die Europäische Union die Sommerzeit abschafft?** Die Debatte läuft seit Jahren. Wenn es geschieht, veröffentlicht die Datenbank die neuen Regeln, und Daten, die so gespeichert sind, wie dieses Kapitel es verlangt, bleiben korrekt: Vergangene Zeitpunkte ändern sich nicht, zukünftige Ereignisse sind lokale Uhrzeiten mit der Zeitzone, und Wiederholungen sind Regeln. Neu zu berechnen sind nur die abgeleiteten Spalten.

## Zusammenfassung

- Ein Zeitpunkt wird in UTC gespeichert und in der Zeitzone des Betrachters oder in der des Ortes des Ereignisses angezeigt.
- Der Offset ist der Wert eines Zeitpunkts; die Zeitzone ist die Regel des Ortes und wird als IANA-Name in der Form von `canonicalTimeZone` gespeichert.
- Die Sommerzeit erzeugt Uhrzeiten, die es nicht gibt, und Uhrzeiten, die sich wiederholen, und Tage mit 23 und 25 Stunden; auf der Welt gibt es außerdem Offsets von einer halben Stunde, Umstellungen um Mitternacht und übersprungene Tage. Sie werden mit eigenen Funktionen behandelt, nicht mit Summen von Millisekunden.
- Zukünftige Ereignisse werden als lokale Uhrzeit mit der Zeitzone gespeichert, wiederkehrende Termine als Regel, und Kalendertage werden nicht umgerechnet.
- Filter und Fristen übersetzen einen Tag in einen Bereich von Zeitpunkten in der richtigen Zeitzone.
- Der Code in `src/date/timezones.ts`, die Formatierer von `formats.ts` und die Komponente `DateText` geben dem Kapitel seine Form; die Tests in `src/date/timezones.test.mjs` halten seine Fälle fest, in mehreren Zeitzonen.

## Häufige Fehler

- **Die Uhrzeit des Servers.** `new Date(order.created).getHours()` liefert die Uhrzeit der Zeitzone, in der der Code läuft, nicht die des Benutzers. Die Regel ist, `DateText` mit `kind: 'instant'` zu verwenden.
- **Der feste Offset.** `+01:00` für einen Ort zu speichern, ist von Ende März bis Ende Oktober falsch. Die Zeitzone `Europe/Rome` zu speichern, ist korrekt.
- **Die Abkürzung als Zeitzone.** "CET" oder "EST" in den Daten verraten weder den Ort noch, wann sich die Uhrzeit ändert. Die Zeitzone wird als IANA-Name gespeichert, nachdem sie durch `canonicalTimeZone` gelaufen ist.
- **Die 24 Stunden.** Zu einem Zeitpunkt einen Tag in Millisekunden zu addieren, ist an den Tagen der Zeitumstellung falsch. Verwende `sameTimeTomorrow` oder `addDays` auf den Kalendertag.
- **Die implizite Zeitzone.** Ein Feld, das "09:00" akzeptiert, ohne zu sagen, zu welchem Ort die Uhrzeit gehört, erzeugt stillschweigend falsche Termine. Sie in der Beschriftung anzugeben, ist das Erste, was zu tun ist.
- **Der Kalendertag in der falschen Zeitzone.** Ein Fälligkeitsdatum, das in der Zeitzone der Einstellungen statt als Tag gezeigt wird, verschiebt sich für alle, die eine Zeitzone weiter westlich gewählt haben, um einen Tag.
- **Tests in der eigenen Zeitzone.** Ein Test, der nur auf dem Computer seines Verfassers besteht, beweist nichts. Die Zeitzone muss ausdrücklich übergeben werden, und die Tests werden mit geänderter Zeitzone der Maschine wiederholt.
- **Der Filter auf den UTC-Tag.** "Heute" mit `new Date().toISOString().slice(0, 10)` zu filtern, verwendet den UTC-Tag. Der korrekte Filter ist der Bereich von `dayRangeInTimeZone`.
- **Die Wiederholung als UTC-Liste.** Die Zeitpunkte jedes Montags als UTC zu speichern, legt den Zeitplan eines Jahres fest und verschiebt ihn zweimal im Jahr um eine Stunde. Speichere die Regel.
- **Das zukünftige Ereignis als Zeitpunkt.** Ein Termin in einem Jahr, der nur in UTC gespeichert ist, verschiebt sich, wenn das Land seine Regeln ändert. Speichere die lokale Uhrzeit und die Zeitzone.
- **Der nächtliche Job um 02:30 Uhr.** An den Tagen der Zeitumstellung läuft er nicht oder zweimal. Technische Jobs werden in UTC geplant.

## Kontrollfragen

- Derselbe Zeitpunkt, aus drei Zeitzonen gelesen, zeigt drei verschiedene Uhrzeiten, und der Wert ändert sich nicht.
- Die Zeitzonen in den Daten sind IANA-Namen in der Form von `canonicalTimeZone`: keine Offsets und keine Abkürzungen.
- Die nicht existierende Uhrzeit des 29. März und die wiederholte des 25. Oktober werden erkannt, und die Entscheidung steht im Code.
- Der Tag der Zeitumstellung dauert 23 oder 25 Stunden, und "morgen zur selben Uhrzeit" ist nicht "in 24 Stunden".
- Ein wiederkehrender Termin bleibt über die Zeitumstellung hinweg bei derselben lokalen Uhrzeit.
- Ein Kalendertag ändert sich nicht mit der in den Einstellungen gewählten Zeitzone.
- Im Code erscheinen außerhalb von `iso.ts` und `timezones.ts` keine von Hand geschriebenen Offsets, kein `getTimezoneOffset` und kein Tag in Millisekunden: `npm run check:dates` bestätigt es.
- `npm run check` im Ordner `design-system/chapter-13/` endet ohne Fehler.

## Übung

Ein Unternehmen mit Standorten in Mailand, London und New York organisiert eine wiederkehrende Besprechung jeden Dienstag um 15:00 Uhr Mailänder Zeit. Die erste ist am 17. März 2026. Schreib die Regel, berechne mit `nextOccurrences` die ersten drei Termine in UTC und prüfe, dass der dritte, der 31. März, 13:00 UTC ist: Dort gilt schon die Sommerzeit, und die Regel bleibt bei 15:00 Uhr in Mailand.

Entscheide dann, welche Uhrzeit in der Einladung für New York stehen soll. Zwischen dem 8. und dem 29. März 2026 hat New York schon Sommerzeit und Mailand nicht: Die Besprechung um 15:00 Uhr in Mailand ist um 10:00 Uhr in New York. Den Rest des Jahres ist sie um 9:00 Uhr, außer in der Woche zwischen Ende Oktober und Anfang November, wenn Mailand zur Normalzeit zurückkehrt und New York noch nicht: Dort ist sie wieder um 10:00 Uhr. Wer die Einladung schreibt, hat zwei Möglichkeiten: die Mailänder Uhrzeit festlegen und New York seine eigene lesen lassen, oder beide Uhrzeiten schreiben. Welche der beiden wählst du, und warum? Und wie würdest du die `.ics`-Datei schreiben, damit der Kalender in New York diesen Verschiebungen von selbst folgt?

Füge schließlich Sydney zur Liste der Standorte hinzu. Um wie viel Uhr ist die Besprechung für Sydney am 31. März, und um wie viel Uhr am 7. April? Warum ändert es sich, wenn sich die Uhr in Mailand zwischen den beiden Terminen nicht bewegt hat?

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *ISO 8601-1:2019* (ISO, 2019), mit der Änderung Amd 1:2022: Seite im ISO-Katalog, `https://www.iso.org/standard/70907.html`, und Seite des Komitees ISO/TC 154, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *RFC 9557, Date and Time on the Internet: Timestamps with Additional Information* (IETF, 2024), `https://www.rfc-editor.org/rfc/rfc9557`.
- *Time Zones* (IANA), Seite der tz-Datenbank, `https://www.iana.org/time-zones`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
- *Temporal documentation* (TC39), `https://tc39.es/proposal-temporal/docs/`, und die Unterstützung in Browsern und in Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
