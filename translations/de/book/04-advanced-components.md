<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 2 und 3
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 4: fortgeschrittene Komponenten

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du ein Grid, eine Combobox und eine Datentabelle baust, mit ihrem Verhalten bei der Tastaturbedienung und ihren Statusmeldungen.

In Kapitel 3 haben wir den Button, das Feld und die Card gebaut. Das sind einfache Komponenten: Sie tun eine Sache, und ihr Verhalten versteht man auf einen Blick. Dieses Kapitel fügt drei hinzu, die mehr Teile haben, mehr Zustände und ein Tastaturverhalten, das über den Klick hinausgeht:

- das **Grid**, das gleichartige Elemente in Spalten anordnet;
- die **Combobox**, ein Feld, das beim Tippen Werte vorschlägt, mit ihren Fehlermeldungen und ihrer Variante für die Mehrfachauswahl;
- die **Datentabelle**, um Werte Zeile für Zeile zu vergleichen.

Der Code liegt in `design-system/chapter-04/components/`. Die Komponenten aus Kapitel 3 ändern sich nicht: Die neuen verwenden sie wieder.

## Wann eine Komponente fortgeschritten ist

Eine Komponente ist fortgeschritten, wenn sie eines dieser Merkmale hat:

- **mehrere Teile, die synchron bleiben müssen**, wie die Liste und das Feld der Combobox oder der Kopf und die Zellen einer Tabelle;
- **ein Tastaturverhalten**, das über den Klick hinausgeht, wie die Pfeiltasten, um durch eine Liste zu gehen;
- **eine Form, die vom verfügbaren Platz abhängt**, wie ein Grid, das die Zahl seiner Spalten ändert, oder eine Tabelle, die breiter ist als der Bildschirm.

Hier ist das Risiko höher als bei den Basiskomponenten. Eine halb geschriebene Combobox kann mit der Maus zu funktionieren scheinen und mit der Tastatur versagen, und wer einen Screenreader nutzt, merkt es erst beim Ausprobieren. Eine Tabelle ohne Beschriftung oder ohne `scope` sieht für das Auge richtig aus und ist verwirrend für jemanden, der sie mit einem Screenreader liest. Deshalb zeigt das Kapitel nicht nur den Code: Es erklärt das Verhalten, das der Code haben muss, und wie man es prüft. Für komplexe Muster wie die Combobox und die Tabelle ist die Referenz für die Barrierefreiheit bei Tastaturbedienung und für die Rollen, die der Screenreader liest, der W3C WAI-ARIA Authoring Practices Guide (APG), `https://www.w3.org/WAI/ARIA/apg/`; die Spezifikationen sind WAI-ARIA 1.2 (`https://www.w3.org/TR/wai-aria-1.2/`) und ARIA in HTML (`https://www.w3.org/TR/html-aria/`).

## Das Grid

Ein Grid ordnet gleichartige Elemente in Spalten an. Der typische Fall ist eine Liste von Cards: Bestellungen, Produkte, die Kacheln eines Dashboards.

```html
<ul class="grid">
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1042</h3>
      <p class="card__body">Delivery expected on Thursday.</p>
    </article>
  </li>
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1043</h3>
      <p class="card__body">In preparation.</p>
    </article>
  </li>
</ul>
```

Das Grid ist eine Liste (`ul`), und jede Card steht in einem Listenelement (`li`). Für das Auge ändert sich nichts, weil das Grid die Listenstile zurücksetzt. Für den Screenreader ändert sich viel: Er kündigt "Liste, 2 Einträge" an, und der Nutzer weiß sofort, wie viele Bestellungen es gibt, und kann von einer zur nächsten springen. Wenn die Elemente keine Reihe derselben Art sind, zum Beispiel die gemischten Kacheln eines Dashboards, ist auch ein `div` in Ordnung.

Es gibt eine Ausnahme, die man kennen sollte: Safari mit VoiceOver entfernt die Listensemantik von einem `ul` ohne Aufzählungszeichen, also mit `list-style: none`, genau wie beim Grid des Systems. Um sie zu erhalten, schreibst du die Rolle ausdrücklich: `<ul class="grid" role="list">`. Die aktive Version und das Paket tun das, und ihre React-Komponente `Grid` setzt die Rolle von selbst; das Beispiel in diesem Kapitel bleibt ohne, um die einfachste Form zu zeigen, wie die Komponente aus Kapitel 8. Wir konnten das nicht mit VoiceOver testen: Das Verhalten ist dokumentiert, aber die Prüfung erfordert einen Mac.

![Dasselbe Grid aus Cards auf einem breiten Bildschirm, mit drei Spalten nebeneinander, und auf einem schmalen Bildschirm, mit einer einzigen Spalte](images/04-01-grid-columns.svg)

*Abbildung 4.1: Das Grid ändert die Zahl seiner Spalten je nach Platz, ohne Breakpoints.*

### Wie es sich anpasst

Das Grid hat keine von Hand geschriebenen Breakpoints. Die Spalten haben eine Mindestbreite, `--layout-column-min` (16 rem), und teilen sich den freien Platz:

```css
grid-template-columns: repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr));
```

Wenn der Platz nicht für zwei Spalten reicht, wechselt das Grid von selbst auf eine Spalte. Die Funktion `min(..., 100%)` deckt den letzten Fall ab: einen Container, der schmaler ist als 16 rem. Ohne sie bliebe die Spalte 16 rem breit und würde über die Ränder hinausragen; mit `min` schrumpft sie zusammen mit dem Container. In `grid.html` gibt es ein Beispiel für ein Grid in einem schmalen Container.

Der Token ist in `rem`, anders als die Abstands-Tokens in `px`. Das ist Absicht: Wenn der Nutzer den Text des Browsers vergrößert, wächst auch die Mindestbreite der Spalten, und die Cards wechseln auf eine Spalte, bevor der Text unlesbar wird.

Das ist aus zwei Gründen besser als ein fester Breakpoint. Erstens funktioniert es mit jeder Breite des Containers, nicht nur mit der Breite des Bildschirms. Ein Grid in einer schmalen Seitenspalte verhält sich richtig, auch wenn der Bildschirm breit ist. Zweitens steht die Regel in einem Token, also ändert man die Mindestbreite an einer einzigen Stelle.

Der Abstand zwischen den Spalten ist `--space-md`, horizontal und vertikal gleich. Es gibt keinen eigenen Abstand für Zeilen und Spalten: Wenn er gebraucht wird, ist er eine Variante, die dokumentiert werden muss.

### Wann man es nicht verwendet

- **Für ein Formular.** Die Felder eines Formulars bleiben in einer Spalte, wie in Kapitel 3. Ein Grid verteilt sie auf mehrere Spalten: Die Reihenfolge im Code bleibt dieselbe, aber das Auge muss im Zickzack von einer Spalte zur anderen springen, und man überspringt leicht ein Feld.
- **Für Daten, die man vergleicht.** Wenn der Nutzer Werte Zeile für Zeile vergleichen muss, brauchst du eine Tabelle: Ein Grid aus Cards richtet die Werte nicht nach Kategorie aus. Die Tabelle kommt später in diesem Kapitel.

### Regeln für das Grid

- **Die Reihenfolge im Code ist die Lesereihenfolge.** Das Grid ist ein visueller Container: Wenn das CSS die Elemente anders anordnet als der Code, liest der Screenreader eine Reihenfolge, und der Bildschirm zeigt eine andere. Ordne nicht mit `order` um.
- **`min-width: 0` auf den Elementen.** Ohne diese Regel verbreitert ein langer Text, der nicht umbricht, die Spalte und zerstört das Grid. Die Klasse `grid__item` enthält sie.
- **Keine festen Höhen.** Eine Card mit 120 Pixeln Höhe schneidet den Text ab, sobald die Schrift größer wird. Lass das Element mit seinem Inhalt wachsen.
- **Eine Überschrift pro Abschnitt.** Ein Grid steht in einem Abschnitt mit seiner Überschrift. Wer über Überschriften navigiert, muss es finden.
- **Ein Element über die ganze Zeile, wenn nötig.** `grid__item--full` erstreckt sich über alle Spalten: nützlich für eine Meldung wie "Keine Bestellungen gefunden" im Grid.

## Die Combobox

Eine Combobox ist ein Textfeld, das Werte vorschlägt. Der Nutzer tippt die ersten Buchstaben, eine Liste filtert sich, und er wählt den richtigen Eintrag. Sie ist nützlich, wenn die Optionen zahlreich und bekannt sind: Länder, Städte, die Produkte eines Katalogs.

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box">
    <input class="input combo-box__input" id="country" type="text" role="combobox"
           autocomplete="off" aria-autocomplete="list"
           aria-expanded="false" aria-controls="country-list">
    <ul class="combo-box__list" id="country-list" role="listbox"
        aria-label="Suggested countries" hidden>
      <li class="combo-box__option" id="country-it" role="option" aria-selected="false">Italy</li>
      <li class="combo-box__option" id="country-fr" role="option" aria-selected="false">France</li>
    </ul>
  </div>
</div>
```

Das Feld ist eine `combobox`, die Liste eine `listbox`, und jeder Vorschlag eine `option`. Das sind drei verschiedene Rollen, und jede hat eine bestimmte Aufgabe für Menschen, die einen Screenreader nutzen. Das Feld hat `aria-expanded`, um zu sagen, ob die Liste offen ist, und `aria-controls`, um zu sagen, welche Liste es steuert. Die Liste hat einen eigenen Namen, mit `aria-label`, weil manche Screenreader ihn ankündigen, wenn sie sich öffnet.

### Bevor du sie baust: Reicht ein `select`?

Eine selbst gebaute Combobox ist die heikelste Komponente des Systems. Das ARIA-Muster, dem sie folgt, ist Standard, aber Screenreader interpretieren es unterschiedlich: Ein Verhalten, das mit NVDA perfekt ist, kann mit VoiceOver verwirrend sein. Jede Änderung muss mit mindestens zwei Screenreadern getestet werden.

Deshalb ist die erste Frage immer, ob du sie wirklich brauchst. Für eine Wahl zwischen wenigen Optionen, bis zu sieben oder acht, ist das native `select` die beste Lösung: Es funktioniert überall, mit der Tastatur und mit jedem Screenreader, ohne eine Zeile JavaScript. Das System dokumentiert es in der README des Eingabefelds, als `<select class="input">`: Das ist die "Minimalform", von der Kapitel 3 gesprochen hat. Die Combobox ist für den Fall gedacht, dass die Optionen so zahlreich sind, dass man sie durch Tippen filtern muss.

![Eine Combobox mit "I" im Feld und drei gefilterten Vorschlägen, Italy hervorgehoben. Rechts die Tasten: Pfeil nach unten, Eingabetaste und Esc](images/04-02-combo-box-keyboard.svg)

*Abbildung 4.2: die Combobox mit dem Fokus im Feld und der mit den Pfeiltasten hervorgehobenen Option.*

### Der Fokus bleibt im Feld

Der wichtigste Punkt der Combobox ist dieser: Wenn der Nutzer die Hervorhebung mit den Pfeiltasten verschiebt, bewegt sich der Fokus nicht. Er bleibt im Feld, wo der Nutzer tippt. Die hervorgehobene Option wird mit `aria-activedescendant` mitgeteilt, das dem Screenreader sagt, welche Option aktiv ist.

Der Grund ist praktisch. Wenn der Fokus auf die Option wechselte, könnte der Nutzer nicht mehr tippen, um die Liste einzugrenzen, und das Feld würde bei jedem Tastendruck auf einen Pfeil seinen Text verlieren. Das Modell mit dem Fokus im Feld ist das, was Screenreader bei Comboboxen erwarten.

### Die Tastatur

| Taste | Was sie tut |
|---|---|
| Pfeil nach unten | öffnet die Liste, wenn sie geschlossen ist, und verschiebt dann die Hervorhebung nach unten |
| Pfeil nach oben | öffnet die Liste, wenn sie geschlossen ist, und hebt die letzte Option hervor; verschiebt dann die Hervorhebung nach oben |
| Eingabetaste | wählt die hervorgehobene Option (oder entfernt sie, bei der Mehrfachauswahl). Ohne Hervorhebung tut sie nichts, und in einem Formular lässt sie das normale Absenden durch |
| Esc | schließt die Liste ohne Auswahl; der getippte Text bleibt im Feld |
| Rücktaste | entfernt bei leerem Feld in der Mehrfachauswahl den letzten Chip |
| Tab | verlässt das Feld und schließt die Liste, ohne Auswahl |

*Tabelle 4.1: Tastaturbefehle der Combobox.*

Das Verhalten steckt in `combo-box.js`: etwa 260 Zeilen, Kommentare eingeschlossen, ohne Abhängigkeiten. Die Datei folgt den Regeln der Tabelle und einer weiteren, die sie zusammenfasst: Keine Taste ändert den Wert ohne eine ausdrückliche Auswahl.

Das ARIA-Referenzmuster sieht auch optionale Tasten vor, die die Komponente nicht behandelt: Pos1 und Ende, um zur ersten und zur letzten Option zu gehen, Alt + Pfeil nach unten, um die Liste zu öffnen, ohne die Hervorhebung zu bewegen. Sie stehen als bekannte Grenzen am Anfang des Skripts: Wenn sie eines Tages gebraucht werden, kommen sie dort hinzu, nicht in einer Seite.

Die Maus hat ein eigenes Verhalten. Wenn sie über eine Option fährt, wird diese hervorgehoben, wie mit den Pfeiltasten. Der Klick verwendet `mousedown` und nicht `click`: So verliert das Feld den Fokus nicht, bevor die Auswahl registriert ist, und die Liste schließt sich nicht mitten in der Geste.

### Die Zustände

| Zustand | Wie man ihn erreicht | Was man sieht |
|---|---|---|
| Geschlossen | kein Tippen, oder Esc | nur das Feld, `aria-expanded="false"` |
| Offen | Tippen oder Pfeil nach unten | die Liste unter dem Feld, `aria-expanded="true"` |
| Hervorgehobene Option | Pfeiltasten oder Maus | Hintergrund `surface.subtle`, fetter Text, ein Balken links in der Farbe `focus` |
| Ausgewählt | Eingabetaste oder Klick | das Feld übernimmt den Wert, `aria-selected="true"` |
| Keine Ergebnisse | der Text passt zu keiner Option | Statusmeldung, siehe nächster Abschnitt |
| Fehler | ungültiger Wert beim Absenden | Rand `border.danger` und verknüpfte Meldung, siehe nächster Abschnitt |

*Tabelle 4.2: Zustände der Combobox.*

Die Hervorhebung verdient eine Anmerkung. Der Hintergrund `surface.subtle` auf Weiß hat einen Kontrast von etwa 1,1:1: Allein ist er kaum zu sehen. Deshalb hat die hervorgehobene Option auch fetten Text und einen senkrechten Balken in der Fokusfarbe, der auf Weiß etwa 7,8:1 erreicht. Wer Kontraste schlecht wahrnimmt oder einen Bildschirm in der Sonne benutzt, versteht trotzdem, wo er ist.

### Keine Ergebnisse und Fehler: zwei verschiedene Meldungen

Eine Combobox kann zwei Meldungen zeigen, und sie zu verwechseln ist ein häufiger Fehler.

**Keine Ergebnisse** bedeutet, dass die Liste nicht enthält, was der Nutzer sucht. Es sagt nicht, dass der Wert falsch ist, es sagt, dass die Suche nichts findet. Die Meldung ist ein Absatz mit `role="status"`, damit der Screenreader sie ankündigt, während der Nutzer tippt, ohne den Fokus zu verschieben:

```html
<p class="combo-box__empty" role="status"
   data-message="No country found. Try the first letters."></p>
```

Der Absatz ist immer in der Seite, aber leer. Der Text steht in `data-message`: Das Skript fügt ihn ein, wenn die Liste offen ist und keine Option passt, und entfernt ihn, wenn mindestens ein Vorschlag zurückkommt. Leer nimmt der Absatz keinen Platz ein.

Warum ihn nicht mit `hidden` verstecken und bei Bedarf zeigen, wie es naheliegend scheint? Weil ein Bereich mit `role="status"` so funktioniert: Der Screenreader behält ihn im Auge und kündigt die *Änderungen seines Textes* an. Wenn der Bereich selbst plötzlich erscheint, haben ihn viele Screenreader nicht beobachtet und bleiben stumm. Die allgemeine Regel: Ein Statusbereich muss existieren, bevor die Meldung kommt, die er ankündigt.

**Fehler** bedeutet, dass der abgeschickte Wert nicht gültig ist. Hier brauchst du das Muster aus Kapitel 3: `aria-invalid="true"` auf dem Feld, eine Textmeldung, die sagt, was zu tun ist, und `aria-describedby`, das beides verknüpft:

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box" data-required>
    <input class="input combo-box__input" id="country" role="combobox" ...>
    ...
  </div>
  <p class="field__message field__message--error" id="country-error" hidden>
    Choose a country from the list.
  </p>
</div>
```

Die Fehlermeldung erscheint, wenn der Nutzer das Formular abschickt, nicht während er tippt. Ein Wert ist gültig, wenn er zu einer Option der Liste passt: Freien Text zu tippen, der nicht in der Liste steht, ist ein Fehler, keine Auswahl. `data-required` auf dem Container macht die Auswahl zur Pflicht.

Die Prüfung übernimmt `combo-box.js`. Beim Absenden des Formulars zeigt das Skript, wenn der Wert nicht gültig ist, die Meldung, setzt `aria-invalid="true"`, fügt die Meldung zu `aria-describedby` hinzu und setzt den Fokus auf das Feld: Das ist das Muster aus Kapitel 3, automatisch angewendet. Sobald der Nutzer eine gültige Option wählt, verschwindet der Fehler, ohne auf ein neues Absenden zu warten. In der Seite musst du nur die Meldung schreiben, versteckt, innerhalb von `.field`.

Der Grund, warum die Meldung "keine Ergebnisse" kein Fehler ist, ist praktisch. Ein mit dem Feld verknüpfter Fehler wird vorgelesen, wenn der Nutzer das Feld betritt. Eine Statusmeldung wird sofort angekündigt, während er tippt. Wenn du sie vertauschst, hört der Nutzer "ungültig", während er noch sucht.

### Mehrfachauswahl

Manche Comboboxen müssen mehrere Werte annehmen: die gesprochenen Sprachen, die Abteilungen, denen eine Person zugeordnet ist, die Kategorien eines Artikels. Dafür kennt die Komponente die Mehrfachauswahl, die man mit dem Attribut `data-multiple` auf dem Container `.combo-box` einschaltet:

```html
<div class="combo-box" data-multiple>
  <input class="input combo-box__input" id="languages" role="combobox" ...>
  <ul class="combo-box__list" id="languages-list" role="listbox"
      aria-multiselectable="true" hidden>
    <li class="combo-box__option" id="language-it" role="option" aria-selected="true">Italian</li>
    <li class="combo-box__option" id="language-en" role="option" aria-selected="false">English</li>
  </ul>
  <p class="combo-box__empty" role="status" data-message="No language found."></p>
  <ul class="combo-box__chips" aria-label="Selected languages"></ul>
</div>
```

![Mehrfachauswahl: ein Feld mit zwei Chips, Italian und English, jeder mit einem X zum Entfernen, und eine Liste mit den beiden Auswahlen, markiert mit einem Häkchen](images/04-03-multi-select.svg)

*Abbildung 4.3: Bei der Mehrfachauswahl sind die Auswahlen Chips unter dem Feld, und die Liste bleibt offen.*

Es gibt vier Unterschiede zur Einzelauswahl:

- **Die Liste bleibt nach der Eingabetaste offen.** Wer mehrere Werte wählt, soll die Liste nicht für jeden Eintrag neu öffnen müssen. Die Eingabetaste fügt die Auswahl hinzu oder entfernt sie, wenn sie schon da war, und die Hervorhebung bleibt auf dem Eintrag: Ein zweiter Druck auf die Eingabetaste macht die gerade getroffene Auswahl rückgängig.
- **Die Liste deklariert `aria-multiselectable="true"`.** Der Screenreader kündigt an, dass mehrere Einträge gewählt werden können, und jede gewählte Option hat `aria-selected="true"`.
- **Die Auswahlen erscheinen als Chips.** Jeder Chip ist ein Eintrag der Liste `.combo-box__chips`, mit dem Namen der Auswahl und einem Button, um sie zu entfernen.
- **Das Formular schickt die Auswahlen ab.** Das Textfeld dient nur zum Filtern, und sein Inhalt ist keine Auswahl. Deshalb verschiebt das Skript den `name` des Feldes auf ein verstecktes Feld pro Chip: Ein Formular mit drei gewählten Sprachen sendet `languages=Italian`, `languages=English`, `languages=French`. Ohne diesen Schritt bekäme der Server nur den Filtertext, meist leer.

### Der Button zum Entfernen einer Auswahl

Der Entfernen-Button eines Chips ist ein echter `button` mit einem Namen:

```html
<button class="combo-box__chip-remove" type="button" aria-label="Remove Italian">×</button>
```

Das `×` wird nicht vorgelesen, weil der Name in `aria-label` steht. Ohne den Namen kündigt der Screenreader "Schalter, ×" an, und der Nutzer weiß nicht, welche Auswahl er entfernt. Der Button ist mit Tab erreichbar, und nach dem Klick kehrt der Fokus ins Feld zurück, damit der Nutzer weitertippen kann.

Das Symbol ist klein, der Button nicht: Er misst mindestens 24 × 24 px, die Größe für Touch-Ziele aus Kapitel 3. Das CSS erreicht das mit `min-width` und `min-height` gleich `--space-lg`, ohne das X zu vergrößern.

Die Auswahlen sind immer sichtbar, auch wenn sich die Liste schließt. Verstecke sie nicht hinter einer Zahl wie "3 Sprachen": Der Nutzer muss sehen können, welche es sind, und eine entfernen können, ohne etwas zu öffnen.

### Häufige Fehler

**Eine `datalist` statt der Combobox.** Ein Feld mit einer `datalist` sieht aus wie eine Combobox zum Nulltarif, verhält sich aber in jedem Browser und auf jedem System anders, und sein Aussehen lässt sich nicht an die Tokens anpassen. Für wenige Optionen nimm ein `select`; für eine lange Liste, die man filtert, die Combobox.

**Die Liste, die offen bleibt.** Eine Combobox, die sich nur mit einem Klick außerhalb schließt, lässt die Liste offen, wenn der Nutzer mit Tab weitergeht, über dem Inhalt, den er gerade lesen will. Die Liste schließt sich auch, wenn der Fokus die Komponente verlässt.

**Mehrfachauswahlen, die nie beim Server ankommen.** Chips sind Text, keine Felder. Ohne ein verstecktes Feld pro Auswahl sendet das Formular nur den Filtertext.

**Der Fokus, der auf die Option springt.** Das ist die schlechteste Wahl: Der Nutzer kann nicht mehr tippen, und der Screenreader wechselt bei jedem Pfeil den Kontext. Verwende `aria-activedescendant`.

**Der Klick ohne Tastatur.** Eine Combobox, die nur mit der Maus funktioniert, ist nicht barrierefrei. Prüfe immer mit den Pfeiltasten, der Eingabetaste und Esc.

**Eine Liste ohne `role="listbox"`.** Ein `ul` aus anklickbaren `li` ist für den Screenreader eine Liste, keine Auswahlliste. Die Rollen müssen deklariert werden.

**Ein `div` statt des Feldes.** Ein `div` mit contenteditable ist weder für den Screenreader noch für Formulare ein Textfeld. Verwende ein `input`.

**Meldungen "keine Ergebnisse" oder Fehlermeldungen ohne Rolle.** Ein Absatz, der ohne `role="status"` oder ohne `aria-describedby` unter dem Feld erscheint, wird nicht angekündigt. Wer einen Screenreader nutzt, weiß nicht, dass die Suche leer ist. Und ein Statusbereich, der mit `hidden` versteckt und dann gezeigt wird, wird oft ebenfalls nicht angekündigt: Er muss schon da sein, leer.

**Chips ohne benannten Button.** Ein Chip mit einem X ohne `aria-label` ist ein Button ohne Namen.

## Die Datentabelle

Eine Tabelle dient dazu, Werte derselben Art Zeile für Zeile zu vergleichen: Bestellungen, Buchungen, Produkte mit Preis und Verfügbarkeit. In der Form dieses Kapitels ist die einzige Bedienmöglichkeit das Sortieren der Spalten: Die anderen Interaktionen, wie die Auswahl von Zeilen, kommen später.

```html
<div class="table-wrap" tabindex="0" role="region" aria-labelledby="orders-caption">
  <table class="table">
    <caption id="orders-caption" class="table__caption">Orders this month</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending">
          <button class="table__sort" type="button">Order <span class="table__sort-mark" aria-hidden="true">▲</span></button>
        </th>
        <th scope="col">Customer</th>
        <th scope="col" class="table__cell--num">Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">1042</th>
        <td>Northwind Ltd</td>
        <td class="table__cell--num">249,00 €</td>
      </tr>
    </tbody>
  </table>
</div>
```

![Anatomie einer Tabelle: Beschriftung oben, Spaltenköpfe mit Sortierpfeil, Spalte Total rechtsbündig](images/04-04-data-table.svg)

*Abbildung 4.4: die Teile einer Datentabelle, von der Beschriftung bis zur Zahlenspalte.*

### Die Teile

1. **Container** (`.table-wrap`): Er lässt die Tabelle auf schmalen Bildschirmen horizontal scrollen, statt das ganze Layout hinauszuschieben. Er ist fokussierbar (`tabindex="0"`) und hat einen Namen (`aria-labelledby`), damit die Tastatur ihn scrollen kann und der Screenreader ihn mit seiner Beschriftung ankündigt.
2. **Beschriftung** (`caption`): Sie sagt, was die Tabelle enthält. Sie muss immer da sein: Wer einen Screenreader nutzt, findet sie in der Liste der Tabellen und weiß, worum es geht.
3. **Spaltenköpfe** (`th scope="col"`): einer pro Spalte. Das `scope` sagt dem Screenreader, zu welcher Spalte jede Zelle gehört, auch wenn der Nutzer von einer Zelle zur anderen geht.
4. **Zeilenkopf** (`th scope="row"`): nur in der ersten Spalte, wenn sie die Zeile identifiziert, wie die Bestellnummer.
5. **Zahlenspalte** (`.table__cell--num`): rechtsbündig, mit Ziffern gleicher Breite (`tabular-nums`), damit man die Ziffern auf einen Blick vergleichen kann.

### Sortieren

Eine sortierbare Spalte hat einen Button in ihrem Kopf (`.table__sort`). Das `th` deklariert den Zustand mit `aria-sort`:

| Wert | Bedeutung |
|---|---|
| `ascending` | aufsteigend sortiert |
| `descending` | absteigend sortiert |
| `none`, oder kein Attribut | gerade nicht sortiert |

*Tabelle 4.3: Werte von `aria-sort` in einer sortierbaren Spalte.*

Es ist immer nur eine Spalte sortiert: Wenn der Nutzer eine andere wählt, wird `aria-sort` von der vorherigen entfernt. Das Zeichen ▲ oder ▼ ist dekorativ: Der Zustand steht in `aria-sort`, nicht im Symbol.

Die Komponente enthält die Sortierlogik nicht: Die ist Code der Seite, weil sie von den Daten abhängt. Texte, Zahlen im italienischen Format wie "1.120,00 €" oder Datumsangaben zu sortieren, erfordert unterschiedliche Regeln, und bei vielen Daten sortiert der Server. In `table.html` findest du ein Beispiel für diesen Code, etwa vierzig Zeilen in der Seite: Es sortiert die Zeilen, aktualisiert `aria-sort` und das Symbol. Es ist ein Beispiel zum Anpassen, kein Teil der Komponente.

Sortiere nicht, indem du nur das Aussehen änderst, ohne `aria-sort`: Der Screenreader wüsste nicht, wie die Zeilen sortiert sind, und der Nutzer hätte keine Möglichkeit, es herauszufinden.

### Wann man sie nicht verwendet

- **Um Cards oder Kacheln anzuordnen.** Das sind Elemente mit einer eigenen Struktur: Dafür brauchst du das Grid.
- **Um eine Seite zu gestalten.** Eine Tabelle dient zum Lesen von Daten. Sie zum Ausrichten von Layoutelementen zu verwenden, verwirrt den Screenreader, der sie als Datentabelle ankündigt.
- **Für ein Formular.** Ein Formular mit Beschriftungen und Feldern ist keine Tabelle, auch wenn es so aussieht.

### Wenn die Tabelle nicht reicht

Die Tabelle dieses Kapitels dient zum Lesen und Sortieren. Die Anforderungen, die darüber hinausgehen, je eine pro Zeile:

- **Auswahl von Zeilen**, mit einem Kontrollkästchen pro Zeile und einem für alle: Kapitel 15;
- **fixierter Tabellenkopf** beim Scrollen: ein `position: sticky` auf den Köpfen, das die Komponente nicht hat;
- **Dichte**, also niedrigere Zeilen, um mehr Daten zu sehen: Kapitel 14 erklärt, warum das System sie noch nicht hat;
- **Paginierung**: Kapitel 15 und Anhang C; bei Tausenden von Zeilen, die stückweise geladen werden (Virtualisierung), deklariert die Tabelle die Gesamtzahl mit `aria-rowcount` und die Position jeder Zeile mit `aria-rowindex`;
- **Navigation mit den Pfeiltasten** von einer Zelle zur anderen: Sie erfordert eine andere Rolle, wie im nächsten Absatz erklärt;
- **Zustände leer und Laden**: Kapitel 15 und Anhang C.

Das Kriterium für die Wahl: `table` zum Lesen von Daten, auch mit einem Button oder einem Kontrollkästchen in manchen Zellen. Die Rolle `grid` (nicht zu verwechseln mit dem Grid aus Cards des Systems) ist nur für den Fall gedacht, dass die Zellen interaktiv sind und man sich mit den Pfeiltasten zwischen ihnen bewegt, wie in einer Tabellenkalkulation. Dann ist es eine neue Komponente, mit eigener Tastaturbedienung und eigener README: Man schlägt sie vor, man bekommt sie nicht, indem man der Tabelle ein Attribut hinzufügt.

### Regeln für die Tabelle

- **Jede Tabelle hat eine Beschriftung** (`caption`), und der Container hat einen Namen.
- **Köpfe sind `th`**, mit `scope`. Ein fettes `td` ist für den Screenreader kein Kopf.
- **Zahlen sind rechtsbündig** mit `.table__cell--num`, und in derselben Einheit: Mische nicht Euro und Prozent in derselben Spalte.
- **Keine verbundenen Zellen** (`colspan`, `rowspan`) in Datentabellen. Sie erschweren es, einer Spalte mit dem Screenreader zu folgen. Wenn du sie brauchst, muss die Tabelle wahrscheinlich geteilt werden.
- **Zeilen ändern beim Überfahren mit der Maus nicht die Farbe.** Das ist eine Entscheidung des Systems, wie das Feld in Kapitel 3, das sich beim Überfahren mit der Maus nicht ändert: weniger Zustände, weniger Kombinationen zu prüfen. In sehr breiten Tabellen hilft die Hervorhebung der Zeile dem Auge, ihr zu folgen; wenn nötig, wird sie eine dokumentierte Variante, keine in einer Seite hinzugefügte Regel.

### Häufige Fehler

**Die Tabelle ohne Beschriftung.** Eine Tabelle nur mit Spalten und Werten wirkt klar, aber der Screenreader weiß nicht, worum es geht. Füge immer die `caption` hinzu.

**Köpfe, die `td` sind.** Für das Auge ist das Ergebnis identisch, aber der Screenreader ordnet die Werte nicht den Spalten zu.

**Der Pfeil als einziges Sortiersignal.** Ein Symbol ohne `aria-sort` sagt Sehenden, was sortiert ist, aber nicht Menschen, die einen Screenreader nutzen.

**Die Tabelle, die die Seite hinausschiebt.** Ohne ein scrollendes `.table-wrap` verbreitert eine breite Tabelle auf einem Smartphone die ganze Seite.

## Zusammen: Komponenten in einem Grid

Eine Komponente steht selten allein. Ein Grid kann mehrere Cards enthalten, und jede Card kann ein Feld oder eine Tabelle haben. Zwei Dinge sind zu prüfen.

Erstens: Die Liste der Combobox darf nicht von der Card abgeschnitten werden. Deshalb ist die Liste absolut positioniert, und der Container des Feldes hat `position: relative`: Die Liste legt sich über die anderen Cards, statt den Inhalt zu verschieben.

Zweitens: Eine Tabelle in einer Card muss innerhalb ihres Containers scrollen. Das `.table-wrap` hat `overflow-x: auto`, also scrollt eine breite Tabelle innerhalb der Card, ohne sie zu verbreitern.

Die beiden Regeln zusammen haben eine Folge: Eine Combobox gehört nicht in eine Tabelle. Ein scrollender Container schneidet alles ab, was über seine Ränder hinausgeht, auch die Liste der Vorschläge, die halb verdeckt bliebe. Wenn eine Zeile bearbeitbar sein muss, geschieht die Bearbeitung außerhalb der Tabelle, zum Beispiel in einem Formular darunter oder auf einer Detailseite.

Das ist eine Grenze dieser Komponente, keine Regel des Webs. Eine Liste, die mit dem Attribut `popover` angezeigt wird, steigt in den *Top Layer*, eine Ebene über der Seite, die kein Container abschneidet, und das CSS-*Anchor-Positioning* hängt sie an das Feld (`anchor-name`). Die großen Browser unterstützen das: `popover` seit Chrome 114, Firefox 125 und Safari 17; `anchor-name` seit Chrome 125, Firefox 147 und Safari 26 (geprüft im Dezember 2026 anhand der MDN-Daten). Die Combobox des Systems nutzt es nicht: Solange sie es nicht tut, bleibt die Regel.

## Das Repository nach diesem Kapitel

```text
design-system/chapter-04/
├── tokens/
│   ├── tokens.json     # added layout.column.min and layout.list.max
│   └── tokens.css      # --layout-column-min and --layout-list-max
├── components/
│   ├── button/         # unchanged
│   ├── input/          # code unchanged, README with the native select
│   ├── card/           # unchanged
│   ├── grid/           # responsive columns, no breakpoints, also as a list
│   ├── combo-box/      # field with a filterable list, messages, validation, multi-select
│   └── table/          # data table, with sortable headers
└── docs/
    └── usage-rules.md  # one line for each advanced component
```

Die beiden neuen Tokens sind die ersten in `rem`. Abstände bleiben in `px`, weil sie die Distanz zwischen bereits bekannten Elementen sind; Layoutmaße dagegen müssen wachsen, wenn der Nutzer den Text des Browsers vergrößert. Anhang A behandelt den Unterschied.

Die `CLAUDE.md` verweist auf `chapter-04`. Die Versionen der vorherigen Kapitel bleiben, wie sie sind.

## Ausprobieren: die Tastatur ohne Maus

Öffne `design-system/chapter-04/components/combo-box/combo-box.html` im Browser. Berühre die Maus nicht. Die Seite ist auf Englisch, der Standardsprache der Codebasis: Die Schritte zitieren ihre Texte so, wie sie erscheinen.

1. Drücke Tab, bis du das Feld "Country of residence" erreichst. Der Fokusrahmen muss sichtbar sein.
2. Ohne etwas zu tippen, drücke Tab, bis du den Button "Save" erreichst (vorher kommst du am Feld "Languages spoken" vorbei, das gültig ist und das Absenden nicht blockiert, und am Button × von "Italian"), und drücke die Eingabetaste. Das Formular wird nicht abgeschickt: Der Fokus kehrt ins Feld zurück, der Rand wird rot, und "Choose a country from the list." erscheint.
3. Drücke Pfeil nach unten: Die Liste öffnet sich, und Italy ist hervorgehoben, mit dem Balken links.
4. Drücke noch einmal Pfeil nach unten: France ist hervorgehoben. Pfeil nach oben bringt dich zurück zu Italy.
5. Drücke die Eingabetaste: Das Feld übernimmt "Italy", die Liste schließt sich, und der Fehler verschwindet.
6. Öffne die Liste wieder mit Pfeil nach unten und drücke dann Esc: Die Liste schließt sich, und im Feld bleibt "Italy".
7. Lösche den Text und tippe "fra": Die Liste zeigt nur France.
8. Lösche wieder und tippe "xyz": Die Meldung "No country found" erscheint.
9. Drücke Tab: Der Fokus geht zum nächsten Feld, und die Liste schließt sich.

Jetzt bist du im Feld "Languages spoken", einer Mehrfachauswahl. Italian ist schon gewählt und erscheint als Chip.

10. Drücke zweimal Pfeil nach unten, bis "English", dann die Eingabetaste: Der Eintrag kommt als Chip hinzu, die Liste bleibt offen, und "English" bleibt hervorgehoben.
11. Drücke noch einmal die Eingabetaste: Der Chip "English" verschwindet.
12. Drücke bei leerem Feld die Rücktaste: Der letzte Chip, Italian, wird entfernt.
13. Füge zwei Sprachen hinzu und drücke Tab: Der Fokus geht zu den Buttons × der Chips. Bei jedem sagt der Screenreader "Remove" und den Namen der Sprache.

Wenn ein Schritt nicht funktioniert, prüfe, ob `combo-box.js` geladen ist (die letzte Zeile von `combo-box.html`) und ob die Liste `role="listbox"` hat.

Für die Tabelle öffne `table.html` und drücke Tab: Der Container erhält den Fokus, und du kannst ihn mit den Pfeiltasten scrollen, wenn er breiter ist als der Bildschirm. Drücke weiter Tab, bis du den Button "Total" erreichst, und drücke die Eingabetaste: Die Zeilen werden nach aufsteigendem Gesamtbetrag sortiert, das Symbol ▲ wandert in die Spalte Total, und `aria-sort` wandert mit. Ein zweiter Druck auf die Eingabetaste kehrt die Reihenfolge um. Mit einem Screenreader hörst du beim Betreten des Spaltenkopfs "aufsteigend sortiert" oder "absteigend".

## Häufige Fragen

**Sollte das Grid nicht Breakpoints verwenden, wie man es üblicherweise tut?** Breakpoints funktionieren, aber sie verlangen, dass man im Voraus weiß, wo sich das Layout ändert, und oft definiert jede Seite ihre eigenen. Mit `auto-fit` reagiert das Grid auf die Breite seines Containers, und das ist es, was wirklich zählt.

**Warum verwendet die Combobox nicht das native Element `select`?** Das `select` ist für wenige Optionen völlig in Ordnung, und in diesem Fall empfiehlt das System es auch, als `<select class="input">`. Bei langen Listen lässt das native `select` kein Tippen zum Filtern zu: Der Nutzer muss durch zweihundert Länder scrollen. Dort ist die Combobox nützlich, und der Preis ist eine Komponente, die man mit mehreren Screenreadern prüfen muss.

**Ist eine Combobox mit Mehrfachauswahl eine andere Komponente?** Nein: Es ist dieselbe Combobox mit `data-multiple`. Das Verhalten der Eingabetaste, das Schließen der Liste und die Chips ändern sich, aber das Feld, der Filter und die Tastaturbedienung bleiben gleich. Für nur zwei Optionen brauchst du dagegen Kontrollkästchen, die das System noch nicht hat.

**Warum hat die Tabelle keine automatische Sortierung?** Weil die Sortierung von den Daten abhängt: Datumsangaben, Zahlen, Text und manchmal der Server. Die Komponente liefert den Vertrag (`aria-sort`, den Button im Kopf), und die Seite liefert die Logik. So funktioniert dieselbe Komponente mit lokalen Daten und mit Daten vom Server. Das Beispiel in `table.html` zeigt die Logik für lokale Daten.

**Warum hat die Combobox ihre Validierung im Skript und die Tabelle nicht?** Weil die Regel der Combobox nicht von den Daten abhängt: Ein Wert ist gültig, wenn er einer aus der Liste ist, immer. Es ist auf jeder Seite dieselbe Regel, also gehört sie in die Komponente. Die Sortierung der Tabelle ändert sich von Seite zu Seite, also gehört sie in die Seite.

**Kann eine Fehlermeldung in einem Tooltip stehen?** Nein, aus denselben Gründen wie in Kapitel 3: Der Tooltip ist mit der Tastatur nicht erreichbar und wird vom Screenreader nicht zuverlässig vorgelesen.

## Zusammenfassung

- Eine Komponente ist fortgeschritten, wenn sie mehrere Teile hat, ein Tastaturverhalten oder eine Form, die vom Platz abhängt.
- Das Grid passt sich von selbst an: Die Spalten haben eine Mindestbreite, keine von Hand geschriebenen Breakpoints, und sie schrumpfen in schmalen Containern. Eine Reihe gleichartiger Elemente ist eine Liste. Es ersetzt weder ein Formular noch eine Tabelle.
- Frag dich vor einer Combobox, ob ein `select` reicht. Wenn du die Combobox brauchst, hält sie den Fokus im Feld und teilt die hervorgehobene Option mit `aria-activedescendant` mit.
- Die Meldung "keine Ergebnisse" ist ein Status, in einem immer vorhandenen Bereich, angekündigt, während der Nutzer tippt. Der Fehler ist mit dem Feld verknüpft, erscheint beim Absenden und verschwindet mit einer gültigen Auswahl. Man darf sie nicht verwechseln.
- Die Mehrfachauswahl ist dieselbe Combobox mit `data-multiple`: Die Liste bleibt offen, die Auswahlen sind Chips mit einem benannten Button, und sie erreichen den Server als versteckte Felder.
- Die Tabelle hat eine Beschriftung, Köpfe `th` mit `scope`, rechtsbündige Zahlen und eine mit `aria-sort` deklarierte Sortierung.
- Jede Taste hat eine festgelegte Wirkung, und keine ändert den Wert ohne eine ausdrückliche Auswahl.

## Häufige Fehler

Die Fehler jeder Komponente stehen in ihrem Abschnitt: Die Combobox und die Tabelle haben ihre eigenen. Hier sind die, die die drei Komponenten zusammen betreffen und die der KI-Assistent am häufigsten macht, wenn du ihn um "eine Seite mit einer Liste" bittest.

**Ein Grid mit Breakpoints.** Der Assistent schreibt drei Media Queries, um von einer auf zwei auf drei Spalten zu wechseln. Das funktioniert auf dem Bildschirm, auf dem es getestet wurde, und bricht, wenn das Grid in einer Seitenspalte landet. Das Grid des Systems hat eine Mindestbreite pro Spalte und keine Breakpoints.

**Cards für Daten, die man vergleicht.** Bestellungen, Beträge und Datumsangaben in einem Grid aus Cards sehen gut aus und sind schwer zu vergleichen: Das Auge muss denselben Wert an verschiedenen Stellen suchen. Wenn der Nutzer Zeilen vergleicht, brauchst du eine Tabelle.

**Eine in der Seite neu geschriebene Komponente.** Eine "vereinfachte" Combobox, die in der Seite geschrieben wird, verliert die Tastaturbedienung, die Meldungen und die Validierung. Verwende die Combobox des Systems, mit ihrem Skript, oder ein `select`, wenn es wenige Optionen sind.

**Eine visuelle Reihenfolge, die von der im Code abweicht.** `order` oder `grid-row` verschieben ein Element auf dem Bildschirm, aber nicht in der Lesereihenfolge: Der Screenreader und Tab folgen dem Code.

**Eine feste Höhe, um die Cards auszurichten.** Cards in derselben Zeile wirken ordentlicher, bis die Schrift größer wird oder eine Übersetzung länger ist: Dann wird der Text abgeschnitten. Die Regeln für das Grid verbieten es.

## Kontrollfragen

- [ ] Das Grid verwendet `--layout-column-min` und hat keine von Hand geschriebenen Breakpoints.
- [ ] Das Grid ragt nicht aus einem schmalen Container heraus.
- [ ] Ein Grid aus Elementen derselben Art ist eine Liste `ul`.
- [ ] Das Grid ordnet Elemente nicht mit `order` um.
- [ ] Für wenige Optionen gibt es ein `select`, keine Combobox.
- [ ] Die Combobox hat `role="combobox"` auf dem Feld und `role="listbox"` auf der Liste.
- [ ] Die Pfeiltasten verschieben die Hervorhebung mit `aria-activedescendant`, ohne den Fokus zu bewegen.
- [ ] Die Eingabetaste wählt, Esc schließt ohne Auswahl, Tab verlässt das Feld und schließt die Liste.
- [ ] Die Meldung "keine Ergebnisse" ist `role="status"`, immer vorhanden, und kein Fehler.
- [ ] Der Fehler der Combobox ist mit `aria-invalid` und `aria-describedby` verknüpft, erscheint beim Absenden und verschwindet mit einer gültigen Auswahl.
- [ ] In der Mehrfachauswahl hat jeder Chip einen Entfernen-Button mit `aria-label`, mindestens 24 × 24 px groß.
- [ ] In der Mehrfachauswahl sendet das Formular alle Auswahlen.
- [ ] Die Tabelle hat eine `caption`, Köpfe `th` mit `scope`, und der Container ist fokussierbar.
- [ ] Die Sortierung ist mit `aria-sort` deklariert, nicht nur mit einem Symbol.
- [ ] Die Liste scrollt über `--layout-list-max` hinaus.

## Übung

Füge einem Formular eine Combobox für "Stadt" mit einer Liste von sechs Städten hinzu, als Einzelauswahl und als Pflichtfeld. Das Feld muss eine Beschriftung haben, eine Meldung, wenn es keine Ergebnisse gibt, und eine Fehlermeldung, wenn der Nutzer das Formular ohne gültige Stadt abschickt.

Verwende die Klassen `combo-box` und `input`, `data-required` und `combo-box.js` so, wie es ist: Das Skript macht die Validierung beim Absenden schon, du musst nur die Meldung schreiben. Wenn dir das Verhalten unvollständig erscheint, schlage es als Änderung der Komponente vor und schreibe kein zweites Skript.

Füge dann eine Tabelle mit sechs Städten und drei Spalten hinzu (Name, Provinz, Einwohner). Die Spalte der Einwohner muss numerisch sein, mit einem sortierbaren Kopf. Für die Sortierung gehst du vom Beispielcode in `table.html` aus: Es ist Code der Seite, also darfst du ihn hier anpassen. Prüfe, dass "1.250.000" nach "980.000" kommt (der Beispielcode liest Zahlen im italienischen Format, das hier dem deutschen entspricht).

Bitte zum Schluss einen KI-Assistenten um dieselben zwei Komponenten, verweise ihn auf die READMEs und vergleiche das Ergebnis mit der Liste der Kontrollfragen.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *WAI-ARIA 1.2* (W3C, 2023), `https://www.w3.org/TR/wai-aria-1.2/`.
- *ARIA in HTML* (W3C), `https://www.w3.org/TR/html-aria/`.
- *WAI-ARIA Authoring Practices Guide (APG)* (W3C WAI), `https://www.w3.org/WAI/ARIA/apg/`.
