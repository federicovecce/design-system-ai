<!--
Niveau: Einstieg
Abhängigkeiten: Kapitel 1 und 2
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 3: Basiskomponenten

**Niveau: Einstieg.** Am Ende dieses Kapitels weißt du, wie du einen Button, ein Textfeld und eine Card baust und dokumentierst, mit Varianten, Zuständen und Barrierefreiheit.

Kapitel 2 hat die Token festgelegt: Farben haben einen Namen, und Komponenten verwenden sie über semantische Rollen. Dieses Kapitel baut die Komponenten, die eine Oberfläche jeden Tag verwendet: den Button, das Textfeld und die Card. Zu jeder findest du die Nutzungsregeln, die Zustände und die Entscheidungen zur Barrierefreiheit, denn eine Komponente ist nur nützlich, wenn alle, die sie verwenden, ob Mensch oder KI, wissen, wie sie sich verhalten sollen.

Der Code liegt in `design-system/chapter-03/components/`. Der Button ist derselbe wie in Kapitel 2, mit erweiterter Dokumentation. Neu sind die Komponenten `input` und `card`.

## Was eine Komponente ist

Eine Komponente ist ein wiederverwendbares Stück Oberfläche mit festgelegtem Verhalten: ein Button, ein Feld, eine Card. Sie hat drei Teile, die zusammenbleiben müssen:

1. **Code**: das CSS und das Beispiel-HTML, die nur Token verwenden.
2. **Zustände und Varianten**: die Liste, wie sie aussieht und reagiert, zum Beispiel beim Fokus oder bei einem Fehler.
3. **Dokumentation**: die `README.md`, die sagt, wann man sie verwendet und wann nicht.

Die drei Teile dienen verschiedenen Menschen. Der Code dient dem Browser. Die Zustände dienen denen, die entwerfen, und denen, die prüfen. Die Dokumentation dient denen, die *auswählen* müssen: einem neuen Kollegen oder einem KI-Assistenten. `CLAUDE.md` verlangt vom Assistenten, die `README.md` einer Komponente zu lesen, bevor er sie verwendet oder ändert, und dort findet er die Regeln, die CSS nicht ausdrücken kann, etwa "ein primärer Button pro Ansicht". Eine Komponente ohne Dokumentation wird jedes Mal neu erfunden, mit anderen Farben und Klassen.

### Varianten und Zustände

Zwei Wörter kommen oft vor, und man verwechselt sie leicht:

- eine **Variante** ist eine Version der Komponente, die beim Schreiben der Seite gewählt wird, und sie ändert sich nicht, während der Benutzer die Seite verwendet: `button--primary`, `button--danger`;
- ein **Zustand** ist eine Bedingung, die sich während der Verwendung ändert: Überfahren mit der Maus, Fokus, Fehler, deaktiviert.

Der Unterschied zählt auch im Code. Eine Variante ist eine Klasse, die du wählst. Ein Zustand kommt, wo möglich, aus einem Attribut oder einer Pseudoklasse des Browsers (`:focus-visible`, `disabled`, `aria-invalid`), nicht aus einer von Hand hinzugefügten Klasse. So kann das Aussehen nichts anderes sagen als das, was der Browser und der Screenreader wissen.

## Wie Klassen benannt werden

Alle Komponenten folgen derselben Namenskonvention, genannt BEM (*Block, Element, Modifier*):

| Teil | Form | Beispiel | Bedeutung |
|---|---|---|---|
| Block | `name` | `card` | Die Komponente |
| Element | `name__part` | `card__title` | Ein Teil der Komponente, der nur in ihr existiert |
| Modifier | `name--variant` | `button--primary` | Eine Variante des Blocks oder des Elements |

*Tabelle 3.1: die Teile der BEM-Konvention für Klassennamen.*

Die Konvention liest sich nicht elegant, aber sie hat einen entscheidenden Vorteil: Am Namen einer Klasse erkennst du, zu welcher Komponente sie gehört und ob du sie allein verwenden darfst. `card__title` außerhalb einer `.card` ist ein Fehler, den man auf einen Blick sieht. Für die KI gilt dasselbe: Ein regelmäßiges Muster ist leichter einzuhalten als von Fall zu Fall gewählte Namen, und es macht sichtbar, wenn die KI eine Klasse erfindet, die es nicht gibt.

Die Klassen haben kein Präfix: `button`, nicht `ds-button`. Das funktioniert, solange das System einer einzigen Anwendung dient, die keine anderen Klassen mit denselben Namen hat. Bei mehreren Anwendungen oder neben einer Utility-Bibliothek vermeidet ein Präfix Kollisionen: Tailwind, das in Kapitel 7 dazukommt, hat eine Utility `grid` und eine Utility `table`, mit denselben Namen wie zwei Blöcke des Systems. Deshalb nennt das npm-Paket aus Anhang B diese beiden Blöcke `ds-grid` und `ds-table`.

## Die Komponente button, neu betrachtet

Den Button gibt es seit Kapitel 1, aber bisher hat das Buch nur über seine Farben gesprochen. Bevor neue Komponenten dazukommen, lohnt es sich, seine Regeln zu vervollständigen: Es sind dieselben, die bei Feldern und Cards wiederkehren.

### Button oder Link?

Die erste Frage ist, welches HTML-Element du verwendest.

- Ein **Button** (`<button>`) *tut* etwas auf der Seite: Er speichert, sendet ab, öffnet ein Fenster, löscht.
- Ein **Link** (`<a href>`) *bringt* dich woandershin: auf eine andere Seite, in einen anderen Abschnitt.

Der Unterschied ist keine Frage der Ästhetik. Der Screenreader kündigt "Button" oder "Link" an, und der Benutzer erwartet unterschiedliches Verhalten: Ein Link öffnet sich mit der mittleren Maustaste in einem neuen Tab, ein Button nicht. Die Leertaste aktiviert einen Button, aber keinen Link.

Manchmal muss ein Link wie ein Button aussehen, etwa "View details" in einer Card. Das ist in Ordnung: Das Element bleibt ein `<a>`, und die Klasse `button` ändert nur das Aussehen.

```html
<a class="button button--secondary" href="/orders/1042">View details</a>
```

Umgekehrt ist es nicht in Ordnung: Ein `<button>`, der mit JavaScript die Seite wechselt, oder schlimmer ein `<div>` mit `onclick`, sagt dem Screenreader etwas Falsches.

### Schreib immer `type`

Für den Browser ist ein `<button>` in einem `<form>` ohne das Attribut `type` ein Absende-Button. Ein so geschriebener Button "Abbrechen" sendet das Formular ab, statt abzubrechen. Das ist einer der häufigsten Fehler in erzeugtem Code, und er bleibt unsichtbar, bis jemand den Button drückt.

```html
<button class="button button--secondary" type="button">Cancel</button>
<button class="button button--primary" type="submit">Submit request</button>
```

Die Regel des Systems ist einfach: Jeder `<button>` hat ein ausgeschriebenes `type`.

### Buttons nur mit Symbol

Ein Button, der nur ein Symbol hat, etwa ein X zum Schließen, hat keinen Text, den der Screenreader lesen kann. Er braucht einen Namen, mit `aria-label`:

```html
<button class="button button--secondary" type="button" aria-label="Close">
  <svg aria-hidden="true" focusable="false"><!-- icon --></svg>
</button>
```

`aria-hidden="true"` am Symbol verhindert, dass es zweimal oder als "unbeschriftetes Bild" vorgelesen wird.

### Deaktiviert: `disabled` oder `aria-disabled`?

Die Komponente unterstützt zwei Arten, einen Button zu deaktivieren, mit unterschiedlicher Wirkung.

| | `disabled` | `aria-disabled="true"` |
|---|---|---|
| Kann man ihn drücken? | Nein, der Browser verhindert es | Ja: Die Aktion muss im Code blockiert werden |
| Erreicht man ihn mit Tab? | Nein | Ja |
| Findet ihn der Screenreader? | Oft nicht, wenn der Benutzer mit Tab navigiert | Ja, und er kündigt ihn als nicht verfügbar an |

*Tabelle 3.2: Unterschiede zwischen `disabled` und `aria-disabled`.*

`aria-disabled` ist für Fälle gedacht, in denen der Benutzer den Button finden und verstehen muss, dass es ihn gibt, zum Beispiel um eine Meldung zu lesen, die erklärt, warum er nicht verfügbar ist. Aber das Attribut allein blockiert nichts: Ohne eine Zeile JavaScript, die den Klick ignoriert, funktioniert der Button wie vorher, nur mit blassem Aussehen.

Vorher steht noch eine andere Frage: Muss der Button wirklich deaktiviert sein? Ein Button "Senden", der blass bleibt, bis das Formular vollständig ist, sagt dem Benutzer nicht, was fehlt. Oft ist es besser, ihn aktiv zu lassen und beim Drücken die Fehler neben den Feldern anzuzeigen.

### Die Größe von Touch-Zielen

Ein Button muss groß genug sein, um ihn mit dem Finger zu drücken, ohne den daneben zu treffen. Die WCAG 2.2 verlangen eine Fläche von mindestens 24 × 24 px oder genug Abstand ringsum. Der Button des Systems ist 42 px hoch: eine 24 px hohe Textzeile (16-px-Schrift mit Zeilenhöhe 1,5), 8 px Innenabstand oben und unten und 1 px Rahmen auf jeder Seite. Die Anforderung ist erfüllt, ohne dass man darüber nachdenken muss, und das ist ein weiterer Vorteil, wenn man die Größe mit Token aufbaut statt von Fall zu Fall. Die 24 px sind das Minimum der Stufe AA (Kriterium 2.5.8). Für die Bedienung per Touch verlangen die Stufe AAA (Kriterium 2.5.5) und die Richtlinien von Apple 44 px, die von Android 48 dp: In Kapitel 5 wächst der Button von 42 auf 44 px, mit dem Token `--target-min`.

## Die Komponente input

Ein Textfeld wirkt einfach, und es ist die Komponente, bei der am meisten schiefgeht. Die Regeln sieht man am besten im Code.

```html
<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" name="email" type="email"
         autocomplete="email" aria-describedby="email-hint">
  <p class="field__message" id="email-hint">We only write to you about the order.</p>
</div>
```

![Anatomie eines Textfelds: Beschriftung oben, Feld in der Mitte, Meldung darunter. Neben jedem Teil sagt eine Notiz, wozu er dient](images/03-01-field-anatomy.svg)

*Abbildung 3.1: die drei Teile eines Felds, immer in derselben Reihenfolge.*

Die Komponente hat zwei Blöcke: `field` ist der Container, der die Teile zusammenhält, `input` ist das eigentliche Feld. Sie sind getrennt, weil man das Feld auch außerhalb eines `field` verwenden kann, zum Beispiel in einer Suchleiste, während Beschriftung und Meldung nur zusammen mit dem Feld Sinn ergeben.

Das Feld besteht aus drei Teilen, immer in derselben Reihenfolge: der Beschriftung (Label), dem Feld und einer optionalen Meldung.

- Die **Beschriftung** ist mit `for` und `id` an das Feld gebunden. Diese Verbindung leistet zwei Dinge: Ein Klick auf die Beschriftung setzt den Cursor in das Feld, und ein Screenreader liest den Namen des Felds vor, wenn der Benutzer es betritt.
- Die **Meldung**, auch ein Hinweistext, ist mit `aria-describedby` an das Feld gebunden. Ohne diese Verbindung geht, wer einen Screenreader verwendet, von der Beschriftung zum Feld und hört die Meldung nie, die weiter unten auf der Seite steht.

### Typ und `autocomplete`

Zwei Attribute, die die KI oft vergisst und die die Bedienung stark verändern:

- **`type`** sagt, was das Feld enthält. `type="email"` und `type="tel"` zeigen auf dem Handy die passende Tastatur, mit dem @-Zeichen oder mit den Ziffern. `type="password"` verbirgt die Zeichen.
- **`autocomplete`** sagt dem Browser, welche persönlichen Daten in das Feld gehören: `email`, `tel`, `given-name`, `postal-code`, `new-password`. Der Browser kann das Feld selbst ausfüllen, und Menschen mit motorischen Einschränkungen oder Gedächtnisproblemen müssen nicht jedes Mal dieselben Daten eintippen. Für Felder, die nach Daten des Benutzers fragen, verlangen es die WCAG.

Auch die Textgröße hat einen Grund: Das Feld verwendet `font-size-md`, also 16 px. Auf einem iPhone vergrößert ein Feld mit Text unter 16 px die Seite, wenn der Benutzer es antippt.

### Der Platzhalter ist keine Beschriftung

Der Platzhalter (Placeholder) ist der graue Text im leeren Feld. Es ist verlockend, ihn statt der Beschriftung zu verwenden, weil das Platz spart. Es gibt drei Probleme:

- er verschwindet, sobald der Benutzer tippt, und erinnert ihn dann nicht mehr daran, was er eingeben soll;
- viele Screenreader lesen ihn nicht als Namen des Felds vor;
- er hat oft zu wenig Kontrast. Der Platzhalter des Systems verwendet `text.muted`, der auf Weiß 4,76:1 erreicht und besteht, aber viele Standardstile tun das nicht.

Die Komponente verlangt deshalb die sichtbare Beschriftung. Der Platzhalter bleibt ein Beispiel für das Format, zum Beispiel `name@example.com`.

### Die Zustände

![Vier Zustände des Felds: Standard mit grauem Rahmen, Fokus mit petrolfarbenem Umriss, Fehler mit rotem Rahmen und Meldung, deaktiviert mit grauem Hintergrund](images/03-02-field-states.svg)

*Abbildung 3.2: vier Zustände des Felds; schreibgeschützt ist in der Tabelle beschrieben. Der Fehler verwendet drei Signale zusammen, nicht nur die Farbe.*

| Zustand | Wie man ihn erhält | Aussehen |
|---|---|---|
| Standard | kein Attribut | Rahmen `border.input` |
| Fokus | Tastatur oder Klick, `:focus-visible` | Umriss `focus`, immer sichtbar |
| Fehler | `aria-invalid="true"` | Rahmen `border.danger`, Meldung in `text.danger` |
| Schreibgeschützt | `readonly` | Hintergrund `surface.subtle`, Text und Rahmen mit vollem Kontrast |
| Deaktiviert | `disabled` | Hintergrund `surface.subtle`, abgeschwächter Text |

*Tabelle 3.3: Zustände des Textfelds, wie man sie erhält und wie sie aussehen.*

Beachte, dass kein Zustand aus einer Klasse kommt. Insbesondere der Fehler hängt am Attribut `aria-invalid`: Der rote Rahmen erscheint nur, wenn der Screenreader weiß, dass das Feld ungültig ist. Das eine gibt es nicht ohne das andere, und genau darum geht es.

### Schreibgeschützt oder deaktiviert?

Die beiden Zustände sehen ähnlich aus, aber sie dienen verschiedenen Zwecken.

- **`readonly`** ist für einen Wert, den der Benutzer sehen, aber nicht ändern soll: eine Kundennummer, eine Bestellnummer. Das Feld bleibt mit Tab erreichbar, der Text lässt sich markieren und kopieren, und der Wert wird mit dem Formular übermittelt. Der Text hat vollen Kontrast, weil er gelesen werden muss.
- **`disabled`** ist für ein Feld, das man gerade nicht verwenden kann. Man erreicht es nicht mit Tab, der Wert wird nicht übermittelt, und der Text ist abgeschwächt. Der Grund, warum das Feld nicht verfügbar ist, muss in der Meldung stehen, sonst weiß der Benutzer nicht, was er tun soll.

In `input.html` findest du von beidem ein Beispiel: "Customer code" schreibgeschützt und "Discount code" deaktiviert, mit dem Grund darunter.

### Der Fehlerzustand

Der Fehlerzustand beschränkt sich nicht auf die Farbe. Der rote Rahmen allein genügt nicht: Wer die Farbe nicht sieht oder einen Screenreader verwendet, muss wissen, dass das Feld ungültig ist. Deshalb hat ein Fehler drei Elemente zusammen:

```html
<input class="input" id="password" name="password" type="password"
       autocomplete="new-password"
       aria-invalid="true" aria-describedby="password-error">
<p class="field__message field__message--error" id="password-error">
  The password must have at least 8 characters.
</p>
```

`aria-invalid` sagt dem Screenreader, dass der Wert ungültig ist. `aria-describedby` bindet die Meldung an das Feld, damit sie zusammen mit ihm gelesen wird. Die Textmeldung sagt, was zu korrigieren ist.

Wenn das Feld schon einen Hinweistext hatte, ersetzt der Fehler ihn nicht unbedingt: `aria-describedby` akzeptiert mehrere `id`-Werte, durch Leerzeichen getrennt, und der Screenreader liest sie alle.

### Wann der Fehler angezeigt wird

Ein zu früh angezeigter Fehler stört genauso wie ein zu spät angezeigter. Wenn das E-Mail-Feld beim ersten Buchstaben rot wird, wird der Benutzer getadelt, während er noch tippt. Die einfachste und sicherste Regel:

1. **prüfe nicht, während der Benutzer tippt**;
2. **prüfe, wenn er das Formular absendet**, und, wenn du willst, wenn er das Feld verlässt;
3. **entferne den Fehler, sobald der Wert gültig wird**, ohne auf ein neues Absenden zu warten.

Es gibt ein Problem, das du nur mit einem Screenreader bemerkst. Die mit `aria-describedby` verbundene Meldung wird gelesen, wenn der Benutzer das Feld *betritt*. Wenn der Fehler erscheint, während der Benutzer woanders ist, sagt es ihm niemand. Deshalb muss der Code, wenn das Absenden scheitert, den Fokus auf das erste fehlerhafte Feld setzen: Der Screenreader liest die Beschriftung, den Zustand "ungültig" und die Meldung, alles zusammen. Bei vielen Feldern kannst du zusätzlich oben im Formular eine Zusammenfassung der Fehler anzeigen, mit einem Link zu jedem Feld.

Dasselbe Problem macht die Prüfung beim Verlassen des Felds teuer: Der Fehler erscheint, wenn der Fokus schon auf dem nächsten Feld liegt, und der Screenreader kündigt ihn nicht an. Wenn du sie verwendest, setze die Meldung zusätzlich in einen Statusbereich (`role="status"`, gleichwertig mit `aria-live="polite"`), der sie vorlesen lässt, ohne den Fokus zu verschieben: Kapitel 4 verwendet einen mit der Combobox, ebenso Kapitel 15. Andernfalls verschiebe die Prüfung auf das Absenden.

### Pflichtfelder

Die Komponente hat keinen sichtbaren Zustand "Pflichtfeld", aber sie hat eine Regel:

- wenn fast alle Felder Pflicht sind, kennzeichne die optionalen mit "(optional)" in der Beschriftung;
- wenn fast alle optional sind, kennzeichne die Pflichtfelder mit "(Pflichtfeld)".

Ein Sternchen allein genügt nicht: Nicht alle wissen, was es bedeutet, und der Screenreader liest es als "Sternchen". Im Code sagt das Attribut `required` dem Browser und dem Screenreader, dass das Feld Pflicht ist. Wenn du die Meldungen der Komponente statt der des Browsers verwendest, füge `novalidate` zum Formular hinzu: Sonst zeigt der Browser seine eigenen Sprechblasen, die nicht dem Designsystem folgen und nach wenigen Sekunden verschwinden.

### Wie man eine Fehlermeldung schreibt

Die Meldung ist der Teil, den die KI am häufigsten generisch schreibt und den der Benutzer am aufmerksamsten liest. Eine gute Meldung sagt, was nicht stimmt und wie man es korrigiert.

| Nicht gut | Gut | Warum |
|---|---|---|
| "Fehler" | "Geben Sie eine gültige E-Mail-Adresse ein, etwa name@example.com." | Sagt, was zu korrigieren ist, und zeigt ein Beispiel. |
| "Ungültiges Feld" | "Das Passwort muss mindestens 8 Zeichen haben." | Nennt das Kriterium, nicht nur das Urteil. |
| "Falsches Format" | "Die Postleitzahl hat fünf Ziffern, zum Beispiel 10115." | Zeigt das erwartete Format. |
| "Pflichtfeld" | "Geben Sie Ihren Namen ein." | Sagt, was zu tun ist, nicht welche Regel verletzt wurde. |

*Tabelle 3.4: generische Fehlermeldungen und Fassungen, die sagen, wie man korrigiert.*

Drei praktische Regeln:

- **Bleib beim Du oder beim Sie**, passend zum Rest des Produkts, und wechsle den Ton nicht von einem Feld zum nächsten.
- **Gib nicht dem Benutzer die Schuld.** "Geben Sie eine E-Mail-Adresse ein" ist besser als "Sie haben die E-Mail falsch eingegeben".
- **Schreib die Meldung nahe an das Feld**, nie nur oben auf die Seite oder in eine Benachrichtigung, die verschwindet.

### Der Rahmen muss sichtbar sein

Der Rahmen der Felder verwendet `border.input`, also `neutral.500` (`#64748b`), der auf Weiß 4,76:1 erreicht. Diesen semantischen Token haben wir eigens hinzugefügt. Der hellste Rahmen der Komponenten, `border.default` (`#cbd5e1`), hat ein Verhältnis von 1,48:1: Er genügt, um eine Card vom Hintergrund abzuheben, aber ein Feld mit diesem Rahmen wirkt blass, und Menschen mit eingeschränktem Sehvermögen erkennen es nicht.

Kapitel 2 hat gezeigt, dass Nicht-Text-Elemente, die man zum Verständnis der Oberfläche braucht, mindestens 3:1 benötigen und dass der Rahmen des sekundären Buttons darunter liegen darf, weil man den Button an seinem Text erkennt. Das Feld ist der umgekehrte Fall: Ein leeres Feld hat keinen Text, und der Rahmen ist das einzige Zeichen, dass man dort tippen kann. Deshalb muss `border.input` über 3:1 liegen, und seine `$description` sagt das.

Auch der Fehlerrahmen erreicht die Schwelle: `border.danger` ist `danger.600`, mit 4,83:1 auf Weiß. Der Fehlertext verwendet dagegen `text.danger`, also das dunklere `danger.700`, das 6,47:1 erreicht: Für Text liegt die Schwelle bei 4,5:1, und ein zusätzlicher Spielraum hält die Meldung auch auf kontrastarmen Bildschirmen lesbar.

> **Bekannte Grenzen: erzwungene Farben.** Mit dem hohen Kontrast von Windows (in CSS `forced-colors: active`) ersetzt der Browser die Farben der Seite durch die, die der Benutzer gewählt hat. Rahmen, Umrisse und Text bleiben, mit Systemfarben; Hintergründe und Schatten verschwinden. Ein Signal, das nur aus einem Hintergrund oder einem `box-shadow` besteht, verschwindet mit ihnen. Im System betraf das zwei Komponenten der folgenden Kapitel: den Balken des unbestimmten Zustands des Kontrollkästchens (Kapitel 15), der ein Hintergrund ist, und die aktive Option der Combobox (Kapitel 4), die durch einen inneren Schatten markiert ist. Ein Block `@media (forced-colors: active)` mit Systemfarben (`CanvasText`, `Highlight`, `HighlightText`) behebt das, in der aktiven Version und im Paket. Der Test lief mit der Emulation von Chromium (in Playwright `forcedColors: 'active'`), die nur eine Annäherung ist: Der echte Test findet unter Windows statt, mit einem Kontrastdesign.

## Die Komponente card

Eine Card fasst Informationen zusammen, die zusammengehören: eine Bestellung, eine Sendung, ein Profil.

```html
<article class="card">
  <h2 class="card__title">Order no. 1042</h2>
  <p class="card__body">Delivery expected on Thursday.</p>
  <div class="card__actions">
    <a class="button button--secondary" href="/orders/1042">View details</a>
  </div>
</article>
```

![Vergleich zwischen einer zu vermeidenden Card, deren ganzer Kasten klickbar und nicht per Tastatur erreichbar ist, und einer richtigen Card mit einem Button darin, der mit Tab erreichbar ist](images/03-03-card-right-wrong.svg)

*Abbildung 3.3: links die klickbare Card, die du vermeiden solltest. Rechts die Card mit der Aktion darin.*

### Die Card ist kein Button

Die Card hat keine interaktiven Zustände. Sie ändert beim Überfahren mit der Maus ihr Aussehen nicht, und sie ist nicht als Ganzes klickbar. Das ist der wichtigste Punkt der Komponente.

Der Grund ist praktisch. Wenn du ein `onclick` auf ein `div` setzt, das eine Card darstellt, können Tastaturbenutzer es nicht mit Tab erreichen, und der Screenreader kündigt es nicht als Aktion an. Eine Aktion gehört in die Card, als Button oder Link, und hat ihre eigenen Zustände.

Es gibt einen barrierefreien Weg, die ganze Card klickbar zu machen: ein echter Link im Titel, dessen Pseudoelement `::after` sich über die ganze Card ausdehnt. Das funktioniert mit der Tastatur und mit dem Screenreader, hat aber Grenzen: Der Text der Card lässt sich nicht mehr markieren, und wenn die Card noch einen weiteren Button enthält, überlagern sich die beiden Ziele. Das System sieht das vorerst nicht vor. Falls es je gebraucht wird, wird es eine dokumentierte Variante, `card--link`, kein `onclick`, das einer Seite hinzugefügt wird: Das ist genau der Fall, den der Abschnitt "Wenn eine Komponente nicht genügt" später in diesem Kapitel beschreibt.

### Überschriften, Hierarchie und Aktionen

Der Titel ist ein `h2` oder ein `h3`, kein `div` mit der großen Klasse. So finden Screenreader-Benutzer die Cards in der Liste der Überschriften der Seite. Welches von beiden, hängt von der Seite ab: Wenn die Cards unter einer Überschrift `h2` stehen, sind ihre Titel `h3`. Die Klasse `card__title` gibt das Aussehen, das Tag die Position in der Hierarchie; beides ist unabhängig voneinander, und deshalb schreibt die Komponente das Tag nicht vor.

Das äußere Element ist `article`, wenn die Card für sich allein Sinn ergibt, etwa eine Bestellung oder ein Artikel. Für eine einfache Gruppe von Informationen innerhalb einer Seite, etwa "Versand" in einer Übersicht, genügt auch ein `section` oder ein `div`.

Zuletzt die Aktionen. Die Regel "ein primärer Button pro Ansicht" gilt auch in Cards. Eine Card, die der Hauptinhalt der Seite ist, darf eine Aktion `primary` haben. In einer Liste von zehn Cards bedeuten zehn primäre Buttons dagegen, dass keiner der wichtigste ist: Dort sind die Aktionen `secondary` oder einfache Links.

## Komponenten zusammensetzen: ein Formular

Eine Komponente steht selten allein. Der häufigste Fall ist ein Formular: mehrere Felder und ein Absende-Button. Hier siehst du die Regeln für das Formular als Ganzes, die keine einzelne Komponente betreffen.

```html
<form novalidate>
  <div class="field">
    <label class="field__label" for="name">Name</label>
    <input class="input" id="name" name="name" type="text"
           autocomplete="given-name" required>
  </div>
  <div class="field">
    <label class="field__label" for="email">Email</label>
    <input class="input" id="email" name="email" type="email"
           autocomplete="email" required>
  </div>
  <div class="field">
    <label class="field__label" for="notes">Notes (optional)</label>
    <input class="input" id="notes" name="notes" type="text">
  </div>
  <button class="button button--primary" type="submit">Submit request</button>
</form>
```

**Eine einzige Spalte.** Die Felder stehen untereinander. Auf kleinen Bildschirmen ist das auch das einzige Layout, das ohne horizontales Scrollen funktioniert. Zwei Felder nebeneinander nur, wenn sie wirklich ein Paar sind, etwa Postleitzahl und Ort.

**Abstände kommen aus den Token.** Zwischen einem Feld und dem nächsten steht ein Abstand aus der Skala, zum Beispiel `space-lg`, kein von Hand geschriebener Rand. Das System hat keine Komponente, die den Abstand zwischen Feldern festlegt: Die Seite wählt ihn. Das Grid aus Kapitel 4 ordnet gleichartige Elemente an, nicht die Felder eines Formulars.

**Der Button am Ende.** Die Hauptaktion steht nach dem letzten Feld, linksbündig wie die Felder. Ein primärer Button pro Ansicht, wie wir es in `CLAUDE.md` geschrieben haben.

**Der Text des Buttons nennt die Aktion.** "Anfrage senden" oder "Speichern", nicht "OK" oder "Weiter": Wer den Button für sich liest, zum Beispiel mit dem Screenreader, muss verstehen, was passiert.

**Die Tab-Reihenfolge folgt der visuellen Reihenfolge.** Die Tab-Taste springt von einem Feld zum nächsten in der Reihenfolge im Code, nicht nach der Position auf dem Bildschirm. Wenn das Layout eine Spalte ist und der Code der Spalte folgt, entsteht das Problem nicht. Verwende kein `tabindex` mit positiven Werten, um die Reihenfolge zu ändern: Das macht die Navigation unvorhersehbar.

**Die Eingabetaste sendet ab.** Wer in einem Textfeld die Eingabetaste drückt, sendet das Formular ab: Das ist das Standardverhalten, und viele Benutzer verlassen sich darauf. Es funktioniert nur, wenn das Formular einen Button `type="submit"` hat. Blockiere es nicht, und überlass das Absenden nicht einem Button `type="button"` mit JavaScript.

## Test mit der Tastatur

Du kannst eine Komponente mit der Maus prüfen, aber der nützlichste Test geht ohne. Hier ist eine Zehn-Minuten-Prüfung, die du bei jedem Formular machst.

1. Öffne die Seite und drück von Anfang an Tab. Der Fokus muss jedes Feld und den Button erreichen, in der richtigen Reihenfolge, und die deaktivierten Felder überspringen.
2. Prüfe, ob der Fokusrahmen immer sichtbar ist, auch auf dem Button und auf den Links in den Cards.
3. Tippe in ein Feld und drück die Eingabetaste: Das Formular muss abgesendet werden. Drück die Leertaste auf einem Button: Er muss sich aktivieren.
4. Lass ein Pflichtfeld leer und sende ab. Die Fehlermeldung muss unter dem Feld erscheinen, und der Fokus muss auf das erste fehlerhafte Feld springen.
5. Korrigiere das Feld: Der Fehler muss ohne neues Absenden verschwinden.
6. Schalte einen Screenreader ein, falls du einen hast, und hör dir jedes Feld an: Du musst die Beschriftung hören (nicht den Platzhalter), den Zustand "ungültig", wenn es ihn gibt, und die Meldung.

Unter Windows gibt es NVDA, kostenlos; auf Mac und iPhone gibt es VoiceOver, schon im System enthalten. Ein paar Minuten genügen, um die Grundbefehle zu lernen.

Dieser Test ersetzt keine vollständige Prüfung, aber er findet die meisten Probleme, auf die man in der täglichen Arbeit stößt. Kapitel 17 macht daraus eine Checkliste.

## Wie man eine Komponente dokumentiert

Alle `README.md` der Komponenten haben dieselbe Struktur. Das ist kein Zufall: Eine feste Struktur ist für dich leicht zu schreiben und für die KI leicht zu lesen, weil sie weiß, wo sie jede Information findet.

| Abschnitt | Was er enthält | Wozu die KI ihn braucht |
|---|---|---|
| **Titel und Beschreibung** | Ein Satz dazu, was die Komponente ist | Um zu verstehen, ob es die richtige ist |
| **Wann man sie verwendet** | Die Anwendungsfälle und die, für die man etwas anderes braucht | Um sie nicht an der falschen Stelle zu verwenden |
| **Anatomie** | Die Teile und ihre Klassen | Um das vollständige HTML zu schreiben, ohne Teile zu vergessen |
| **Varianten und Zustände** | Jede Variante und jeder Zustand, mit der Angabe, wie man sie erhält | Um keine Klassen für einen Zustand zu erfinden |
| **Regeln** | Was das CSS nicht erzwingen kann | Um die Entscheidungen einzuhalten, die man im Code nicht sieht |
| **Beispiel** | Ein korrektes HTML-Fragment zum Kopieren | Um von einem richtigen Muster auszugehen |

*Tabelle 3.5: Abschnitte der `README.md` einer Komponente.*

Der wichtigste Abschnitt ist "Wann man sie verwendet", und zwar besonders seine zweite Hälfte: wann man sie *nicht* verwendet. Ein Assistent, der nur weiß, dass es den Button gibt, verwendet ihn auch zum Navigieren. Einer, der "zum Navigieren verwendet man einen Link" liest, wählt das richtige Element.

Regeln schreibt man am besten als Anweisungen, mit dem Grund: "Die Card ist nicht als Ganzes klickbar: Tastaturbenutzer erreichen sie nicht." Eine Regel ohne Grund wird buchstabengetreu befolgt, aber nicht auf ähnliche Fälle angewendet; eine Regel mit Grund lässt sich verallgemeinern.

### Die KI nach einer Komponente fragen

Wenn die READMEs vorhanden sind, kann eine Anfrage kurz sein:

> Füge der Bestellseite ein Formular hinzu, um die E-Mail-Adresse zu ändern. Verwende die Komponenten `input` und `button` der aktiven Version des Designsystems und folge ihren READMEs.

Und die Prüfung des Ergebnisses wird zu einer Liste statt zu einem Eindruck:

- hat jedes Feld `label`, `type` und `autocomplete`?
- sind die Meldungen mit `aria-describedby` verbunden?
- hat jeder `<button>` ein `type`?
- gibt es nur einen Button `primary`?
- gibt es Klassen, die in den Komponenten nicht existieren?

Die letzte Frage ist die aufschlussreichste. Eine erfundene Klasse, etwa `input--large` oder `card__footer`, ist das Zeichen, dass der Assistent auf einen Fall gestoßen ist, den niemand vorgesehen hat, und ihn allein gelöst hat. Das ist der Moment, zu entscheiden, ob dieser Fall eine Variante verdient, nicht, sie stillschweigend hinzunehmen.

## Wenn eine Komponente nicht genügt

Das System hat drei Basiskomponenten, und nicht alles, was du brauchst, gibt es. Das Feld, das Werte aus einer langen Liste vorschlägt, kommt in Kapitel 4, mit der Combobox. Das Dropdown-Menü kommt in Kapitel 4, als natives `select` mit der Klasse des Felds, und das Kontrollkästchen in Kapitel 15. Radiobuttons und das mehrzeilige Textfeld sind nicht Teil des Buchs: Wenn sie gebraucht werden, werden sie vorgeschlagen, wie jede fehlende Komponente. Den Schatten der Card gibt es nicht, weil er noch nicht gebraucht wird.

Hier zählt die Regel, die wir in `CLAUDE.md` geschrieben haben: Wenn ein nicht vorgesehenes Element gebraucht wird, erfindet die KI es nicht. Sie meldet es und schlägt die Ergänzung vor, mit den Token und der Dokumentation im selben Schritt. Eine eilig hinzugefügte Komponente ohne Dokumentation ist der schnellste Weg, die Uneinheitlichkeiten wachsen zu lassen, die das System verhindern sollte.

Ein nützlicher Vorschlag hat immer dieselbe Form:

1. **der Fall**: welche Ansicht es braucht und warum die vorhandenen Komponenten nicht genügen;
2. **die minimale Form**: eine Variante einer vorhandenen Komponente, wenn das genügt, vor einer neuen Komponente;
3. **die Token**: die vorhandenen, die verwendet würden, und die neuen, die nötig wären;
4. **die Dokumentation**: der Entwurf der README, mit wann man sie verwendet und wann nicht.

Punkt 2 löst oft schon alles. Ein mehrzeiliges Textfeld zum Beispiel ist fast ein `input`: dieselbe Beschriftung, dieselben Meldungen, dieselben Zustände. Es kann ein Element `<textarea class="input">` werden, das in der README von input dokumentiert ist, statt einer neuen Komponente.

In anderen Fällen braucht es wirklich eine neue Komponente, weil das Verhalten anders ist: Das gilt für die Combobox, die eigene Tastaturregeln hat, und für das Grid, das kein Element ist, sondern eine Art, Elemente anzuordnen. Kapitel 4 behandelt sie.

## Das Repository nach diesem Kapitel

```text
design-system/chapter-03/
├── tokens/
│   ├── tokens.json     # neu: text.danger, border.input, border.danger
│   └── tokens.css      # dieselben Variablen in CSS
├── components/
│   ├── button/         # CSS wie in Kapitel 2, README mit type, Link und deaktiviert
│   ├── input/          # Textfeld mit Beschriftung, Zuständen und Meldungen
│   └── card/           # Container für Informationen, ohne interaktive Zustände
└── docs/
    └── usage-rules.md
```

Die drei neuen Token sind semantisch und verweisen auf primitive Token, die es schon gab: Keine neue Farbe war nötig. Das ist der häufigste Fall, und es ist das Zeichen, dass die Skala aus Kapitel 2 reichhaltig genug war.

Die Versionen der Kapitel 1 und 2 bleiben, wie sie sind.

## Ausprobieren: ein nur halb gemeldeter Fehler

Öffne `design-system/chapter-03/components/input/input.html` im Browser. Das erste Feld ist normal, das zweite fehlerhaft, das dritte schreibgeschützt und das vierte deaktiviert.

Versuche jetzt, das fehlerhafte Feld auf zwei verschiedene Arten "kaputt zu machen", und beobachte, was sich ändert.

**1. Entferne die Meldung, lass das Attribut.** Lösche den Absatz `password-error` und lass `aria-invalid="true"` am Feld. Der Rahmen bleibt rot, aber niemand sagt, was nicht stimmt. Das ist der Fehler, den die KI am häufigsten macht, wenn du sie bittest, "die falschen Felder hervorzuheben": Farbe ja, Erklärung nein.

**2. Lass die Meldung, entferne die Verbindung.** Setze den Absatz wieder ein und entferne `aria-describedby` vom Feld. Fürs Auge sieht alles richtig aus. Aber wenn du einen Screenreader einschaltest und den Fokus auf das Feld setzt, hörst du "Password, ungültig" und sonst nichts: Die Meldung steht auf der Seite, aber sie ist nicht mit dem Feld verbunden.

Der zweite Fall ist der heimtückischere, weil er die Sichtprüfung besteht. Das ist der Grund, warum der Test mit dem Screenreader Teil der Prüfung ist.

Stelle die Datei am Ende wieder her, wie sie war.

## Häufige Fragen

**Warum ändert sich das Feld beim Überfahren mit der Maus nicht?** Das ist eine Entscheidung des Systems, keine allgemeine Regel. Beim Überfahren signalisiert ein Button, dass etwas passiert, wenn man ihn drückt; ein Feld hat nichts Neues zu sagen, weil der Rahmen schon zeigt, dass man dort tippt. Weniger Zustände bedeuten auch weniger Kombinationen, die man prüfen muss. Viele Systeme dunkeln den Rahmen beim Überfahren ab, und das ist kein Fehler; wenn du es hinzufügst, muss es ein in der README dokumentierter Zustand werden.

**Darf die Fehlermeldung in einem Tooltip stehen?** Nein. Ein Tooltip erscheint nur beim Überfahren mit der Maus, und er ist weder per Tastatur erreichbar noch wird er vom Screenreader zuverlässig gelesen. Die Meldung bleibt unter dem Feld, immer sichtbar.

**Warum hat die Card keinen Schatten?** Der Rahmen genügt, um sie vom Hintergrund abzuheben, und ein Schatten würde einen neuen Token vom Typ `shadow` erfordern (siehe Anhang A). Das System unterstützt diesen Typ heute nicht: Um ihn hinzuzufügen, müsste man den Validator erweitern, der fünf Typen akzeptiert (Kapitel 6), den Build und das Tailwind-Theme, das `shadow-sm` sperrt (Kapitel 7). Das geschieht, wenn eine Seite es wirklich braucht.

**Muss ein deaktiviertes Feld die Kontrastanforderungen erfüllen?** Deaktivierte Komponenten sind von den Kontrastanforderungen der WCAG ausgenommen, weil sie nicht aktiv sind. Der deaktivierte Text verwendet `text.muted` auf `surface.subtle`, mit einem Verhältnis von 4,34:1, unter den 4,5:1 für normalen Text. Für ein deaktiviertes Feld ist das in Ordnung, aber `text.muted` darf nicht für Text verwendet werden, den der Benutzer lesen oder korrigieren muss. Ein schreibgeschütztes Feld, das gelesen werden muss, verwendet deshalb `text.default`.

**Warum hat `input` die Angabe `width: 100%`?** Weil sich ein Feld an seinen Container anpasst: Die Breite bestimmt das Layout der Seite, nicht die Komponente. Das CSS verwendet außerdem `box-sizing: border-box`, damit die Breite Innenabstand und Rahmen einschließt und das Feld nicht über seinen Container hinausragt.

**Darf ich eine Komponente aus einer externen Bibliothek verwenden?** Das System verbietet es nicht, aber `CLAUDE.md` verlangt, keine Abhängigkeiten ohne Bestätigung hinzuzufügen. Eine Bibliothek bringt ihre eigenen Farben, Zustände und Klassen mit: Sie müsste an die Token angepasst und wie eine Komponente des Systems dokumentiert werden.

## Zusammenfassung

- Eine Komponente ist Code, Zustände und Dokumentation, und sie taugt nur etwas, wenn alle drei existieren. Die Dokumentation folgt immer derselben Struktur.
- Varianten wählt man mit Klassen; Zustände kommen aus Attributen und vom Browser, damit Aussehen und Barrierefreiheit nicht auseinanderlaufen können.
- Ein Button tut etwas, ein Link bringt dich woandershin. Jeder `<button>` hat ein `type`.
- Das Feld hat immer eine sichtbare Beschriftung: Der Platzhalter ersetzt sie nicht. Jede Meldung ist mit `aria-describedby` verbunden.
- Der Fehler wird auf drei Arten mitgeteilt: durch die Farbe, die Textmeldung und `aria-invalid`. Die Meldung sagt, wie man korrigiert, und sie erscheint, wenn der Benutzer absendet, nicht während er tippt.
- Ein Wert zum Lesen ist `readonly`; `disabled` ist für das, was man gerade nicht verwenden kann, mit dem Grund dazugeschrieben.
- Der Rahmen der Felder verwendet einen Token mit einem Kontrast von mindestens 3:1, nicht den dekorativen Rahmen.
- Die Card ist nicht als Ganzes klickbar: Die Aktionen stehen darin, als Buttons oder Links, und folgen der Regel des einzigen primären Buttons.
- Was fehlt, wird nicht erfunden: Es wird vorgeschlagen, mit dem Fall, der minimalen Form, den Token und der Dokumentation.

Das nächste Kapitel geht zu den fortgeschrittenen Komponenten über: einem Grid, um Komponenten auf der Seite anzuordnen, der Combobox, um einen Wert aus einer langen Liste zu wählen, mit ihren Tastaturregeln, und der Datentabelle, um Werte Zeile für Zeile zu vergleichen.

## Häufige Fehler

**Der Platzhalter statt der Beschriftung.** Das ist der häufigste Fehler, und die KI macht ihn oft, wenn die Anfrage "ein einfaches E-Mail-Feld" lautet. Das Feld wirkt aufgeräumt, aber wer es ausfüllt, verliert die Erinnerungshilfe, sobald er tippt.

**Die nicht verbundene Meldung.** Die Meldung steht unter dem Feld, aber `aria-describedby` fehlt. Sehende Benutzer lesen sie, Screenreader-Benutzer nicht.

**Der Button ohne `type`.** Ein "Abbrechen" in einem Formular, ohne `type="button"`, sendet das Formular ab.

**Fehlendes `type` und `autocomplete`.** Ein `type="text"` für E-Mail oder Telefon zwingt den Benutzer, das @-Zeichen oder die Ziffern auf der falschen Tastatur zu suchen, und der Browser kann das Feld nicht ausfüllen.

**Eine klickbare Card.** Ein `div` mit `onclick` und dem Stil einer Card ist kein Button. Verwende einen Button oder einen Link in der Card.

**Ein primärer Button pro Card.** In einer Liste von Cards, jede mit ihrem eigenen Button `primary`, ist keine Aktion wichtiger als die anderen.

**Deaktiviert statt schreibgeschützt.** Eine Kundennummer in einem Feld `disabled` lässt sich nicht kopieren, ist nicht mit Tab erreichbar und hat einen verringerten Kontrast. Wenn der Wert gelesen werden muss, ist das Feld `readonly`.

**Eine feste Farbe für den Fehlerrahmen.** Wer `border-color: red` in eine Seite schreibt, umgeht die Token. Der Fehlerrahmen ist `border.danger`, und wenn sich die Marke ändert, ändert er sich an nur einer Stelle.

**Ein zu heller Feldrahmen.** Wer `border.default` für Felder verwendet, lässt auch die aktiven deaktiviert aussehen. Der Rahmen der Felder ist `border.input`.

**Ein generischer Fehler.** "Fehler" oder "Ungültiges Feld" sagt dem Benutzer nicht, was er tun soll. Die Meldung muss sagen, wie er es behebt.

## Kontrollfragen

Prüfe die drei Komponenten mit dieser Liste:

- [ ] Jedes Feld hat eine sichtbare Beschriftung, die mit `for` verbunden ist.
- [ ] Jedes Feld hat das richtige `type` und, wenn es nach persönlichen Daten fragt, das richtige `autocomplete`.
- [ ] Jede Meldung, ob Hinweis oder Fehler, ist mit `aria-describedby` an das Feld gebunden.
- [ ] Ein fehlerhaftes Feld hat `aria-invalid="true"` und eine Meldung, die sagt, wie man korrigiert.
- [ ] Werte zum Lesen sind `readonly`, nicht `disabled`.
- [ ] Jeder `<button>` hat ein `type`.
- [ ] Links, die wie Buttons aussehen, sind `<a>`, und Buttons wechseln nicht die Seite.
- [ ] Der Tastaturfokus ist sichtbar auf dem Button, auf dem Feld und auf dem Link in der Card.
- [ ] Die Card hat kein `onclick` und keinen Zustand beim Überfahren mit der Maus.
- [ ] Es gibt nur einen Button `primary` pro Ansicht, auch wenn man die Buttons in den Cards mitzählt.
- [ ] Keine Komponente enthält einen festen Farbwert, und keine Seite verwendet Klassen, die die Komponenten nicht festlegen.
- [ ] Das Formular lässt sich mit Tab in der visuellen Reihenfolge durchlaufen und mit der Eingabetaste absenden.

## Übung

Füge ein Feld "Telefonnummer" mit diesen Anforderungen hinzu:

- eine sichtbare Beschriftung;
- das `type` und das `autocomplete`, die zu einer Telefonnummer passen;
- ein Hinweistext, der das erwartete Format nennt und mit dem Feld verbunden ist;
- ein Fehlerzustand mit einer Meldung, die sagt, was zu korrigieren ist, und die zum Hinweistext hinzukommt, ohne ihn zu ersetzen.

Schreib das Feld nur mit den Klassen von `input`. Lege keine neuen Klassen an. Wenn dir etwas zu fehlen scheint, schreib es als Vorschlag auf, in der Form aus "Wenn eine Komponente nicht genügt", und setze es nicht um.

Bitte dann einen KI-Assistenten um dasselbe Feld, zuerst ohne Anweisungen und dann mit dem Hinweis auf die README von `input`. Vergleiche die drei Ergebnisse mit der Kontrollliste.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
