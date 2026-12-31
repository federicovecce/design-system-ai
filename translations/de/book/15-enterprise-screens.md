<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 4, 8, 11, 12, 13 und 14
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 15: Enterprise-Ansichten

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du eine Ansicht mit Filtern, Tabelle, Detail und Massenaktionen zusammensetzt, ihre Zustände behandelst und die KI um die ganze Ansicht bittest.

Komponenten allein machen noch keine Anwendung. Eine Enterprise-Ansicht ist eine Liste von Daten mit Filtern, Sortierung, einem Detailpanel und Aktionen, die mehrere Zeilen auf einmal betreffen. Keines dieser Stücke ist für sich schwer zu schreiben. Das Problem ist, sie stimmig zusammenzusetzen und dem KI-Assistenten zu sagen, was er zusammenhalten muss.

Dieses Kapitel baut eine Beispielansicht, die Bestellliste, nur mit den Komponenten aus `src/`. Wo eine Komponente fehlt, sagt das Kapitel es, statt sie zu erfinden, wie `CLAUDE.md` verlangt: Nur eine, das Kontrollkästchen, wurde nach Bestätigung hinzugefügt.

Version des Designsystems: `design-system/chapter-15/`. Anwendung: `example-app/`, Seite `enterprise.html`.

Die Version geht von der aus Kapitel 14 aus: Sie hat schon die Übersetzungen aus Kapitel 10, die Formate des Benutzers, die Datumsangaben und Zeitzonen aus den Kapiteln 11, 12 und 13 und die Themes aus Kapitel 14. Die Ansicht verwendet sie: Jeder Text ist ein Schlüssel, jeder Betrag und jedes Datum geht über die Formate des Benutzers, und jede Farbe ist eine Rolle, die sich mit dem Theme ändert.

![Aufbau der Ansicht Orders: Titel, Filter, Massenaktionen über der Tabelle mit den Spalten Order, Customer, Status, Date und Total, Detailpanel rechts und Statusbereich](images/15-01-enterprise-screen-anatomy.svg)

*Abbildung 15.1: die Teile der Ansicht Orders, von oben: Titel, Filter, Statusbereich, Massenaktionen und Tabelle, mit dem Detailpanel rechts.*

## Von Komponenten zu Ansichtsmustern

Eine Komponente ist ein Stück: ein Button, ein Feld, eine Tabelle. Ein Ansichtsmuster (Screen Pattern) ist eine Lösung, die in mehreren Ansichten wiederkehrt, aus mehreren Komponenten in einer bestimmten Reihenfolge. "Liste mit Filtern und Detailpanel" ist ein Muster. "Langes Formular mit Abschnitten" ist ein anderes.

Muster helfen der KI aus demselben Grund, aus dem sie Kollegen helfen: Ohne Beschreibung wird jede Ansicht anders als die vorige. Ein dokumentiertes Muster sagt, welche Komponenten zu verwenden sind, in welcher Reihenfolge, mit welchen Zuständen und was man nicht tun soll. Deshalb lebt das Muster dieses Kapitels an drei Orten:

- `docs/enterprise-screens.md`, im Ordner des Designsystems: die Beschreibung, mit den Regeln und den zu vermeidenden Fällen;
- `example-app/enterprise.tsx`: die funktionierende Ansicht, die die KI als Beispiel lesen kann;
- die Storys der Komponenten in `src/ui/`, die jedes Stück für sich zeigen.

## Die Struktur der Anwendung

Die Ansicht dieses Kapitels steht auf einer eigenen Seite. Die Seite hat drei Teile:

- den Titel, `h1`, mit dem Namen des Bereichs: "Orders";
- den Filterbereich;
- den Inhaltsbereich, mit der Liste links und dem Detail rechts.

Die allgemeine Kopfzeile der Anwendung, die seitliche Navigation und die Brotkrumennavigation (Breadcrumb) gibt es nicht. Im System gibt es keine Navigationskomponente: Wenn eine nötig ist, muss sie vorgeschlagen und dokumentiert werden wie die anderen. Auf kleinen Bildschirmen rutscht die Detailspalte unter die Liste, wie die Klasse `lg:flex-row` zeigt: Der Breakpoint `lg` ist der aus `docs/breakpoint.md`, und das zweispaltige Layout beginnt erst ab 64 rem.

Der Seitentitel ist ein `h1`, nur einmal. Jeder Abschnitt hat ein `h2` (Filters, List), und die Panels verwenden `Card` mit der richtigen Überschriftenebene.

## Filter und Sortierung

Der Filter ist eine Entscheidung der Seite, nicht der Tabelle. Die Seite hält den Zustand des Filters (Suchtext, gewählte Status), berechnet mit `useMemo` die Zeilen, die durchkommen, und übergibt nur diese an die `Table`. Die Tabelle tut eine Sache: Sie sortiert die Zeilen, die sie erhält.

![Von der Suche zur sortierten Tabelle: Die Filter in der Seite wählen die Zeilen, die Tabelle erhält nur diese und zeigt die Sortierung mit aria-sort](images/15-02-filter-sort-flow.svg)

*Abbildung 15.2: Die Seite filtert, die Tabelle sortiert. Nur die sortierte Spalte deklariert `aria-sort`; das Zeichen ▲ ist dekorativ.*

Im Code:

```tsx
function filterOrders(orders: Order[], search: string, selectedStatuses: string[]): Order[] {
  const q = search.trim().toLowerCase();
  return orders.filter(
    (o) =>
      (selectedStatuses.length === 0 || selectedStatuses.includes(o.status)) &&
      (q === '' || o.customer.toLowerCase().includes(q) || o.id.includes(q)),
  );
}

const filtered = useMemo(
  () => filterOrders(orders, search, selectedStatuses),
  [orders, search, selectedStatuses],
);

<Table caption={t('list.caption', { n: filtered.length })} columns={columns} rows={filtered} getRowKey={(o) => o.id} />
```

Drei Entscheidungen in diesem Code verdienen eine Erklärung.

**Filter im Browser oder auf dem Server?** In diesem Beispiel sind die Daten im Speicher, also läuft der Filter im Browser. Bei Tausenden von Zeilen gehört der Filter auf den Server: Die Seite schickt den Suchtext und erhält nur die Zeilen der Seite. Heute sortiert `Table` die Zeilen, die sie erhält, selbst; mit dem Server müsste die Sortierung also dem Server überlassen werden, und die Komponente müsste sich ändern, damit sie nicht neu sortiert. Das ist eine Änderung, die vorzuschlagen ist, nicht in diesem Kapitel vorzunehmen.

**Leerer Zustand des Filters.** Ist kein Status gewählt, filtert der Filter nicht. Der Text unter dem Feld sagt es: "No selection: shows all statuses." Ein Filter, der alles verbirgt, ohne es zu sagen, ist der erste Fehler, den man beim Schreiben dieser Ansichten macht.

**Der Filter sagt, was er getan hat.** Wer die Tabelle sieht, bemerkt, dass sich die Zeilen geändert haben. Wer einen Screenreader verwendet, tippt gerade im Suchfeld und weiß nichts von der Liste. Deshalb ist der Filter eine eigene Funktion, `filterOrders()`: Die Liste verwendet sie, und die Seite verwendet sie, um die Zeilen zu zählen und das Ergebnis in den Statusbereich zu schreiben, "2 orders found." oder "No orders match the filters". Der Bereich wird später beschrieben, im Abschnitt über Benachrichtigungen. Während du in der Suche tippst, würde eine Ansage bei jeder Taste den Screenreader aber bei jedem Buchstaben unterbrechen: Das Ergebnis kommt nach einer Tipppause, etwa einer halben Sekunde, mit einem `setTimeout`, das die nächste Taste abbricht. Einen Status in der `ComboBox` zu wählen ist eine einzige Geste, und sie wird sofort angesagt.

Das Suchfeld ist ein `Input` vom Typ `search`, mit Beschriftung und Hinweistext. Der Status ist eine `ComboBox` mit Mehrfachauswahl, mit einer Liste als Wert: So ist eine leere Auswahl eine leere Liste, und es braucht keinen Button "Leeren", um sie zu entfernen.

## Tabellen mit vielen Daten

Die Beispieltabelle hat fünf Spalten. Die erste Spalte hat im Kopf das Kontrollkästchen "Select all" und in jeder Zeile ein Kontrollkästchen mit der Bestellnummer als Beschriftung: Es wählt die Zeile aus. Aus diesem Grund ist die Spalte nicht sortierbar: Ihr Kopf ist ein Kontrollkästchen, und `Table` setzt keinen Sortier-Button um ein Kontrollkästchen. Die Spalte `Customer` ist ein Button, der das Detail öffnet. Sein zugänglicher Name ist "Northwind Ltd: open the details of order 1042": Er enthält den sichtbaren Text, wie es die Regel zum sichtbaren Namen in der Beschriftung verlangt, und sagt außerdem, um welche Bestellung es geht. Das Kontrollkästchen hat die Klasse `whitespace-nowrap`, damit die Nummer in einer schmalen Spalte nicht umbricht.

Die anderen Spalten folgen den Regeln von `components/table/README.md`: Köpfe mit `th`, Beträge rechtsbündig mit `align: 'end'`. Das Bestelldatum ist ein Kalendertag, also ist es in den Daten ein `IsoDate` (Kapitel 12), und die Zelle zeigt es mit der Komponente `DateText` im Format des Benutzers. Die Tabelle sortiert den Datenwert, nicht den angezeigten Text: In der Form `YYYY-MM-DD` ist die alphabetische Reihenfolge auch die chronologische, in welchem Format der Benutzer das Datum auch liest.

Drei Aspekte von Tabellen mit vielen Daten sind nicht in diesem Beispiel, und das sollte man klar sagen:

- **Paginierung.** Es gibt keine Paginierungskomponente. Mit der vollständigen Liste auf der Seite scrollt die Tabelle einfach. Bei Tausenden von Zeilen muss die Paginierung als neue Komponente vorgeschlagen werden.
- **Fixierte Spalten und Spaltenauswahl.** Die Tabelle scrollt waagerecht innerhalb von `.table-wrap`, wie ihre README sagt. Fixierte Spalten und das Menü, um sie auszublenden, verlangen eine neue Komponente, und sie sind nicht im System.
- **Virtualisierung.** Nur die sichtbaren Zeilen zu zeigen macht die Tabelle bei Tausenden von Zeilen schnell, aber die Liste liest sich mit einem Screenreader schlecht, wenn die Zeilen das DOM verlassen. Sie muss mit Bedacht gewählt und mit einem echten Screenreader geprüft werden.

### Wenn die Daten nicht in den Speicher passen

Das Beispiel hat acht Bestellungen im Speicher. Bei Tausenden von Zeilen wandert die Arbeit auf den Server, und die Form des Gesprächs ändert sich:

- **Die Anfrage trägt Seite, Größe, Sortierung und Filter**; die Antwort trägt die Zeilen der Seite und die Gesamtzahl, die Paginierung und Zählung brauchen ("1.240 Bestellungen gefunden");
- **`aria-sort` folgt der Sortierung, die der Server angewendet hat**, nicht der, die die Tabelle selbst vornehmen würde: Der Kopf deklariert den wahren Zustand der Daten;
- **"Alle auswählen" verlangt eine ausdrückliche Wahl**: alle Zeilen der Seite oder alle Ergebnisse der Filter. Im zweiten Fall schickt die Aktion die Filter an den Server, keine Liste von Kennungen, die die Seite nicht hat;
- **Filter, Sortierung und Seite stehen in der Adresse**, so lässt sich eine Liste teilen, und der Zurück-Button funktioniert.

Die Alternativen zur Paginierung sind die kompakte Dichte, die mehr Zeilen pro Bildschirm zeigen würde, in Kapitel 14 aber ein Vorschlag bleibt, und die Virtualisierung, mit den bereits genannten Grenzen für Screenreader. Anhang C wendet diese Form auf die Beispielanwendung an, mit den Daten im Speicher, aber mit Filtern und Seite in der Adresse.

## Auswahl und Massenaktionen

Massenaktionen, etwa mehrere Bestellungen löschen oder gemeinsam markieren, arbeiten auf einer Auswahl: Der Benutzer hakt die Zeilen an. Das Kontrollkästchen ist die Komponente `Checkbox` dieses Kapitels, mit sichtbarer Beschriftung und dem unbestimmten Zustand. Wir haben sie hinzugefügt, nachdem wir um Bestätigung gebeten hatten, wie Regel 10 von `CLAUDE.md` verlangt.

Im Beispiel gilt die Auswahl nur für die sichtbaren Zeilen. Wenn du den Filter änderst, werden die verborgenen Zeilen abgewählt: So betrifft keine Aktion Bestellungen, die der Benutzer nicht sieht. "Mark as shipped" ändert den Status der ausgewählten Bestellungen, die noch nicht versandt sind, und "Delete selected" löscht die ausgewählten. Die Zahl im Button sagt, wie viele Bestellungen die Aktion betrifft: "Mark as shipped (2)". Ist keine Zeile ausgewählt, sind beide Buttons deaktiviert.

Das Kontrollkästchen "Alle auswählen" sitzt im Kopf der Auswahlspalte. `Table` erlaubt es mit der Spalte `sortable: false`, die den Sortier-Button entfernt und den Kopf lässt, wie er ist. Das Kontrollkästchen ist unbestimmt, wenn nur einige Zeilen ausgewählt sind. Der Preis ist, dass die Spalte der Bestellnummer nicht sortiert werden kann: Eine Auswahlspalte und eine sortierbare bräuchten zwei Spalten mit verschiedenen Schlüsseln.

Eine Aktion, die mehrere Datensätze löscht, verlangt immer eine Bestätigung. Im Beispiel ist die Bestätigung eine Card, die unter den Buttons erscheint, mit der Zahl der ausgewählten Bestellungen und dem Text "This cannot be undone." Der Fokus geht auf den Bestätigungs-Button, und der Button "Cancel" stellt die Ansicht wieder her, wie sie war. Der Bestätigungs-Button hat `aria-describedby` auf den Text der Card: Mit dem Fokus auf dem Button liest der Screenreader "Delete 3 orders" und dann die Warnung, die sonst ein Absatz bliebe, den niemand liest.

![Massenlöschung mit Bestätigung: Der Button öffnet eine Card, die den Fokus erhält, die Bestätigung nennt die Anzahl, Cancel ändert nichts](images/15-03-bulk-delete-confirmation.svg)

*Abbildung 15.3: Massenlöschung in drei Schritten. Die Bestätigung erhält den Fokus und nennt die Anzahl; Cancel ändert nichts und bringt den Fokus zum Ausgangs-Button zurück.*

```tsx
{confirmOpen && (
  <Card title={t('list.confirmTitle')} level={3}>
    <p id={confirmTextId}>{plural('list.confirmText', selected.length)}</p>
    <Button variant="danger" ref={confirmRef} aria-describedby={confirmTextId} onClick={deleteSelected}>
      {plural('list.confirmDelete', selected.length)}
    </Button>
    <Button variant="secondary" onClick={cancelDelete}>
      {t('action.cancel')}
    </Button>
  </Card>
)}
```

React erzeugt die id des Textes, mit `const confirmTextId = useId();` am Anfang der Seite: Wie bei den Feldern in Kapitel 8 würde sich eine von Hand geschriebene id wiederholen, wenn dieselbe Seite oder zwei Bestätigungen zusammen erschienen.

Die Card ist kein Dialog: Solange sie offen ist, bleibt der Rest der Seite aktiv. Der Benutzer kann eine Zeile abwählen, und die Zahl in der Card aktualisiert sich. Er kann sogar alle abwählen: In diesem Fall schließt sich die Card von selbst, weil "Delete 0 orders" keine Frage ist. Das ist der Preis dafür, keine Dialogkomponente zu haben, und die Seite muss damit umgehen.

Hier gelten zwei Regeln aus Kapitel 3. Der Bestätigungs-Button ist `danger` und hat einen Text, der sagt, was er löscht, nicht "Ja". Und es gibt nur einen `primary`-Button: "Mark as shipped" ist die Hauptaktion, und "Delete" ist `danger`, nicht primär.

Wo die Auswahl die Daten berührt, lohnt es sich, an die Grenze zu erinnern: Die Seite hält die ausgewählten Zeilen und entscheidet, was zu tun ist; das Kontrollkästchen weiß nichts von den Daten.

## Texte und Themes in der Ansicht

Regel 12 von `CLAUDE.md`, die mit Kapitel 10 kam, verbietet im Code geschriebene Texte. Die Ansicht hält sich daran: Titel, Beschriftungen, Buttons und Meldungen sind Schlüssel von `src/i18n/messages.ts`, auf Englisch, Italienisch, Deutsch, Spanisch und Französisch. Die Schlüssel der Ansicht beginnen mit `list.` und `detail.`, die des Kontrollkästchens mit `selection.` und die Bestellstatus mit `status.`.

Drei Fälle in der Ansicht zeigen, warum Schlüssel allein nicht genügen.

- **Zählungen sind Plurale.** "1 order deleted." und "3 orders deleted." sind zwei Schlüssel, `list.deleted.one` und `list.deleted.other`, und `plural()` wählt zwischen ihnen mit den Regeln der Sprache. Ein Satz, der mit `n + ' orders'` gebaut wird, wäre im Englischen bei 1 falsch, und in anderen Sprachen auch bei anderen Zahlen.
- **Der Status ist ein Code in den Daten.** In den Daten hat die Bestellung `status: 'shipped'`, nicht den Text "Shipped". Der Text kommt aus `status.shipped`. So vergleichen der Filter und die Aktion "Mark as shipped" Codes und hören nicht auf zu funktionieren, wenn sich die Sprache ändert. Die Grenze ist die Sortierung: `Table` sortiert nach dem Datenwert, also nach Code, und im Englischen ist die Reihenfolge der Codes nicht die der Texte. Die Codes `pending`, `processing` und `shipped` setzen "To be confirmed" vor "In preparation" und "Shipped", was nicht alphabetisch ist. Seit Kapitel 11 vergleicht `Table` Texte mit der aktuellen Sprache und Region, aber hier erhält sie Codes, keine Texte: Der Vergleich ist richtig, er betrifft nur das Falsche. Nach dem angezeigten Text zu sortieren ist eine Änderung an der Komponente, die vorzuschlagen ist.
- **Daten werden nicht übersetzt, aber formatiert.** "Northwind Ltd" und "1042" sind Daten, keine Texte der Oberfläche: Sie haben keine Schlüssel. Beträge und Datumsangaben bleiben in den Daten neutrale Werte (eine Zahl, ein `IsoDate`), und `useFormatters().amount` und die Komponente `DateText` schreiben sie in dem Format, das der Benutzer gewählt hat. Das Format hängt nicht von der Sprache ab, wie Regel 17 verlangt: Die Ansicht lässt sich auf Italienisch mit deutschen Datumsangaben und Beträgen lesen. Eine Seite, die `Intl` mit dem Sprachcode aufriefe, bestünde `npm run check:formats` nicht.

Für die Themes verlangen die Komponenten nichts: Sie verwenden nur semantische Rollen, also ändern sie sich mit `data-theme`. Die Seite muss aber ihren Teil tun, den, den Kapitel 14 "das Attribut malt nichts" nennt. Das `<body>` von `enterprise.html` hat die Klassen `bg-surface-default text-text-default`. Ohne sie nimmt die Seite im dunklen Theme wegen `color-scheme` den dunklen Standardhintergrund des Browsers an: Es scheint zu funktionieren, aber der Hintergrund ist nicht `surface.default`, und die Cards haben am Ende eine andere Farbe als die Seite, die sie enthält.

Sprache, Format und Theme lassen sich über die Adresse ausprobieren: `enterprise.html?language=it&format=de-DE&theme=dark`. Die Seite liest die drei Parameter beim Start, gibt die Sprache an den `LanguageProvider` und die Region an den `FormatProvider` weiter und schreibt `lang` und `data-theme` auf das Element `html`. Ein Wert, den sie nicht kennt, fällt auf den Standard zurück: Englisch und das US-amerikanische Format (`en-US`). Es ist eine Möglichkeit zum Ausprobieren, keine Auswahl: Eine echte Anwendung nimmt Sprache, Format und Theme aus den Benutzereinstellungen, wie die Kapitel 10, 11 und 14 erklären.

Das neue Kontrollkästchen muss allerdings auf dem dunklen Hintergrund geprüft werden, wie Regel 15 verlangt. Der Rand des Kästchens hat auf dem dunklen Hintergrund einen Kontrast von 3,75:1. Das ausgewählte Kästchen erreicht 3,06:1, knapp über der Schwelle von 3:1, und das weiße Häkchen im Kästchen hat 5,83:1. Mit Marke 2 sinkt das ausgewählte Kästchen auf dem dunklen Hintergrund auf 2,42:1: Es ist dieselbe bekannte Grenze wie bei den Buttons, und der Zustand wird am weißen Häkchen erkannt, das 7,38:1 hat. Das deaktivierte Kontrollkästchen hat bewusst einen niedrigen Kontrast, wie jedes deaktivierte Bedienelement.

## Panels und Detail

Das Detail ist eine `Card` rechts neben der Liste. Sie zeigt die in der Tabelle gewählte Bestellung oder einen Satz, der sagt, wie man eine wählt. Der Button "Close details" bringt das Panel in seinen leeren Zustand zurück.

Das Öffnen des Details bewegt den Fokus auf das Panel. Dafür gibt es zwei Gründe. Auf einem schmalen Bildschirm sitzt das Panel unter der Liste, mehr als einen Bildschirm entfernt: Ohne den Fokus tippst du auf den Kundennamen, und nichts Sichtbares passiert. Und wer einen Screenreader verwendet, wüsste bei jeder Breite nicht, dass sich das Panel geändert hat. Mit dem Fokus holt der Browser das Panel in den sichtbaren Bereich, und der Screenreader liest seinen Namen. Beim Schließen geht der Fokus zum Kunden-Button zurück, von dem du ausgegangen bist, sodass du die Liste an derselben Stelle wieder aufnimmst.

Das Detail folgt der Bestellung nur, solange es sie noch gibt: Die Seite hält keine Kopie der Bestellung, sie sucht die gewählte Nummer in der aktuellen Liste. Wenn eine Massenaktion diese Bestellung löscht, kehrt das Panel von selbst in den leeren Zustand zurück, ohne Fehler.

Das Panel ist ein `aside` mit einem Namen, vergeben durch `aria-label`, und mit `tabIndex={-1}`, das es aus dem Code erreichbar macht, ohne es in die Tab-Reihenfolge aufzunehmen. Der Name dient zwei Zwecken: Der Screenreader liest ihn, wenn das Panel den Fokus erhält, und führt ihn unter den Landmarks der Seite auf. `aria-labelledby` lässt sich hier nicht verwenden: Der Titel steht in `Card`, die keine `id` nach außen gibt.

## Die Zustände einer Ansicht

Eine Ansicht hat vier Zustände, die der Benutzer sehen kann, und jeder muss durchdacht werden.

![Die Zustände der Ansicht: voll und keine Ergebnisse sind im Beispiel, Laden und Fehler haben keine Komponente, Zugriff verweigert ist eine Produktentscheidung](images/15-04-screen-states.svg)

*Abbildung 15.4: vier Zustände der Ansicht. Zwei sind im Beispiel, zwei verlangen eine Komponente, die das System nicht hat, und Zugriff verweigert ist eine Produktentscheidung.*

- **Voll.** Die Tabelle mit den Zeilen, das Detail, die Aktionen.
- **Keine Ergebnisse.** Wenn die Filter nichts finden, zeigt die Seite statt der Tabelle eine Card mit dem Grund und dem Button "Remove filters". Die leere Tabelle, nur mit den Köpfen, sagt nichts: Die Story `NoData` von `Table` zeigt es, und Kapitel 9 vermerkt es.
- **Laden.** Das System hat weder einen Platzhalter (Skeleton) noch eine Warteanzeige. Im Beispiel sind die Daten schon im Speicher, also erscheint der Zustand nicht. Sobald die Daten vom Server kommen, braucht es beides, und eine Komponente muss vorgeschlagen werden.
- **Fehler.** Dasselbe: Es gibt keine Fehlermeldung mit einer Aktion zum erneuten Versuch. Heute kann die Seite dem Benutzer nicht sagen, was passiert ist, und das muss gemeldet werden.

Es gibt einen fünften Fall, Zugriff verweigert, der kein Problem der Komponenten ist. Wenn eine Aktion nicht erlaubt ist, gibt es drei Wege. Sie verbergen und irgendwo sagen, dass es sie gibt und wer sie ausführen kann. Sie deaktiviert zeigen, mit dem Grund sichtbar daneben: Das native `disabled` nimmt den Button aus der Tab-Reihenfolge, und Tastaturnutzer finden ihn nicht, also darf der Grund nicht nur im Button stehen. Oder `aria-disabled="true"` mit `aria-describedby` auf den Grund: Der Button bleibt erreichbar und erklärt, warum er nicht funktioniert. `Button` akzeptiert das Attribut und zeigt ihn abgeblendet, wie seine README sagt, blockiert den Klick aber nicht: Die Seite muss ihn in ihrem `onClick` ignorieren. In allen Fällen wird die Berechtigung auch auf dem Server geprüft: Ein verborgener Button schützt nichts. Und Berechtigungen können pro Zeile und pro Aktion gelten: Eine versandte Bestellung kann nicht gelöscht werden, auch wenn der Benutzer die anderen löschen darf.

Alle Zustände, in einer Tabelle:

| Zustand | Wann | Was die Seite zeigt | Was der Screenreader ansagt |
| --- | --- | --- | --- |
| Voll | die Daten sind da | Tabelle, Aktionen, Anzahl | die Anzahl, in einem Statusbereich |
| Anfangs leer | es gibt noch keine Daten | einen Satz und die Aktion, um das erste Element anzulegen | nichts: der Satz wird mit der Seite gelesen |
| Leer durch Filter | die Filter finden nichts | den Grund und "Remove filters" | "No orders match the filters", im Statusbereich |
| Laden | die Daten kommen gerade | einen Platzhalter: fehlt, in Anhang C ist es `Loading` | "Loading" |
| Fehler | die Daten kommen nicht an | die Meldung und "Retry": fehlt, in Anhang C ist es `Notice` | die Meldung, sofort (`role="alert"`) |
| Teilfehler | eine Massenaktion gelingt nur zum Teil | welche Zeilen gelungen sind und welche nicht | das Ergebnis, mit den zwei Zahlen |
| Veraltete Daten beim Neuladen | eine schon gezeigte Liste wird neu geladen | die vorige Liste, mit einer Anzeige für das Neuladen | nichts, bis sie sich ändert, dann die Anzahl |
| Sitzung abgelaufen | der Server antwortet 401 | Anmeldung, dann die Rückkehr zur selben Seite | den Titel der Anmeldeseite |
| Bearbeitungskonflikt | jemand anderes hat die Daten geändert | den neuen Wert und die Wahl zwischen Behalten und Überschreiben | die Meldung, sofort |
| Zugriff verweigert | die Aktion ist nicht erlaubt | die Aktion verborgen oder deaktiviert, mit dem Grund | den Grund, an die Aktion gebunden |

*Tabelle 15.1: die Zustände der Ansicht, mit dem, was man sieht, und dem, was angesagt wird.*

Jeder Zustand, den das System unterstützt, hat seine Story in Storybook. Der Zustand "Keine Ergebnisse" der Ansicht steht im Beispiel der Seite, nicht in einer Story, weil die Ansicht nicht in `src/ui/` steht: Regel 11 von `CLAUDE.md` verlangt Storys für Komponenten, nicht für Seiten.

## Bestätigungen und Benachrichtigungen

Das System hat die Bestätigungs-Card, die schon im Abschnitt über Massenaktionen zu sehen war. Es hat weder einen Dialog noch eine vorübergehende Benachrichtigung (Toast). Deshalb verwendet die Ansicht einen Statusbereich, ein `<p role="status">`, der den Text ansagt, der sich ändert: "3 orders marked as shipped." Der Screenreader liest ihn, ohne den Fokus zu bewegen. Derselbe Bereich sagt das Ergebnis der Filter an: "2 orders found."

Er hat eine Grenze: Er sagt einen Text nur an, wenn er sich ändert. Zwei gleiche Aktionen hintereinander, zum Beispiel zweimal "1 order marked as shipped.", ergeben denselben Text, und der zweite wird nicht gelesen. In dieser Ansicht kommt das selten vor; wo es oft vorkommt, braucht es eine echte Benachrichtigungskomponente, und sie gehört zu den fehlenden.

Die Regel für Benachrichtigungen ist diese: Wenn eine Meldung eine Aktion bestätigt, kommt sie in den Statusbereich. Wenn eine Meldung eine Entscheidung verlangt, steht sie in einer Card mit Buttons, und der Fokus geht auf den ersten Button. Ein Toast, der nach fünf Sekunden verschwindet, ist für sich nicht barrierefrei: Screenreader-Nutzer kommen vielleicht nicht rechtzeitig dazu.

## Die KI um eine ganze Ansicht bitten

Wenn du um eine Ansicht bittest, muss die Anfrage vier Dinge sagen: die Daten, die Aktionen, die Zustände, die Berechtigungen. Ein Beispiel:

> Erstelle eine Ansicht mit der Bestellliste in `design-system/chapter-15/example-app/`, wie `enterprise.tsx`. Daten: Nummer, Kunde, Status, Datum, Gesamt. Filter: Suche nach Kunde und Status mit Mehrfachauswahl. Sortierung auf den Datenspalten, mit `aria-sort`. Auswahl: ein Kontrollkästchen für jede Zeile und "Alle auswählen" im Kopf. Hauptaktion: "Als versandt markieren" auf den ausgewählten Zeilen. Destruktive Aktion: "Ausgewählte löschen", mit Bestätigung. Zustände: voll, keine Ergebnisse. Jeder Text ist ein Schlüssel in `src/i18n/messages.ts`, auf Englisch, Italienisch, Deutsch, Spanisch und Französisch, mit Pluralen für die Zählungen. Das Datum ist ein `IsoDate`, angezeigt mit der Komponente `DateText`; die Beträge gehen über `useFormatters`. Verwende nur die Komponenten aus `src/` und die Layout-Klassen des Themes. Wenn eine Komponente fehlt, sag es mir und erstelle sie nicht.

Prüfe die Ansicht nach dem Ergebnis mit einer Checkliste:

- jeder Wert für Farbe, Abstand und Schrift kommt aus einem Token oder einer Klasse des Themes;
- Beträge und Datumsangaben gehen über `useFormatters` und die Komponente `DateText`, nie über `Intl`, und die Datumsangaben in den Daten sind `IsoDate`;
- kein Text ist im Code geschrieben: Jeder Text ist ein Schlüssel, und die Zählungen verwenden den Plural;
- keine Bedingung auf Theme oder Marke und keine Variante `dark:`;
- es gibt nur einen `primary`-Button;
- destruktive Buttons verlangen eine Bestätigung und sagen, was sie löschen;
- Tabellen haben eine Beschriftung (`caption`) und Köpfe mit `th`, mit `aria-sort` auf den sortierbaren Spalten;
- Filter haben eine Beschriftung und einen Hinweistext und sagen, was ohne Auswahl passiert;
- der Fokus geht nach einer Aktion dorthin, wo der Benutzer ihn erwartet;
- die Zustände leer und Fehler gibt es, oder sie sind als fehlend gemeldet.

Die Datei `ai/example-prompts.md` hat den vollständigen Prompt für die Listenansicht.

## Regeln für die KI

`CLAUDE.md` hat jetzt eine Regel für Ansichten: Regel 16. Jede Ansicht, die Daten lädt, behandelt Laden, leer und Fehler, oder sie gibt an, welche dieser Zustände sie nicht behandelt und warum. Ansichten verwenden die Muster, die in `docs/enterprise-screens.md` dokumentiert sind. Zu Regel 12, den Texten, vermerkt `docs/usage-rules.md`, dass `example-app/enterprise.tsx` schon die Schlüssel verwendet, während `main.tsx` nur auf Englisch bleibt. Die bisher gesammelten Regeln stehen in `CLAUDE.md`; Kapitel 16 wird sie nach Themen gruppieren, ohne die Nummern zu ändern.

## Das Repository nach diesem Kapitel

Die aktive Version des Designsystems ist `design-system/chapter-15/`. Gegenüber Kapitel 14 ändert sich Folgendes:

- `example-app/enterprise.tsx` und `example-app/enterprise.html`: die Ansicht mit der Bestellliste, mit Filtern, sortierbarer Tabelle, Zeilenauswahl, Massenaktionen, Bestätigung, Detailpanel und leerem Zustand. Das `body` verwendet die Rollen für Hintergrund und Text, und die Seite liest Sprache, Format und Theme aus der Adresse. Beträge und Datumsangaben gehen über `useFormatters` und die Komponente `DateText`.
- `vite.config.ts`: Der Build hat zwei Seiten, `index.html` (Kapitel 8) und `enterprise.html`. Die Prüfung, `npm run check`, baut beide.
- `docs/enterprise-screens.md`: das Muster der Listenansicht, mit den zu verwendenden Komponenten, den Zuständen und den zu vermeidenden Fällen.
- `src/i18n/messages.ts` und `src/i18n/glossary.md`: die Schlüssel der Ansicht, des Kontrollkästchens und der Bestellstatus in allen fünf Sprachen, und die Begriffe "Shipped" und "Customer" im Glossar.
- `CLAUDE.md`: Die aktive Version ist Kapitel 15, Regel 16 zu den Ansichten, und `chapter-14` wird eine historische Version.
- `ai/example-prompts.md`: der Prompt für eine Listenansicht.
- `README.md` und `design-system/README.md`: aktualisierte Verzeichnisse.

`src/ui/Checkbox.tsx` ist die neue Komponente dieses Kapitels, mit ihren Storys und ihrer README in `components/checkbox/`, nach Bestätigung hinzugefügt; `src/index.ts` exportiert sie. `src/ui/Table.tsx` ändert sich an zwei Stellen. Eine Spalte kann einen Kopf haben, der sich von ihrem Text unterscheidet, und kann nicht sortierbar sein (`sortable: false`): Das dient dem Kontrollkästchen "Alle auswählen" und hat die Story `WithSelection`. Und `aria-sort` erscheint nur auf der sortierten Spalte, wie ARIA verlangt und wie es das HTML-Beispiel in `components/table/` schon tut; `components/table/README.md` ist aktualisiert. Die anderen Komponenten ändern sich in diesem Kapitel nicht; die Korrekturen, die später in der aktiven Version kamen, etwa `role="list"` auf `Grid` und die erzwungenen Farben der Combobox, sind in den Kapiteln 3 und 4 beschrieben. Der Ordner `design-system/chapter-14/` ändert sich nicht: Er bleibt die historische Version.

## Ausprobieren

1. Wechsle in den Ordner des Kapitels und installiere die Abhängigkeiten:

   ```bash
   cd design-system/chapter-15
   npm ci
   ```

2. Starte die Anwendung:

   ```bash
   npm run dev
   ```

3. Öffne `http://localhost:5173/enterprise.html`. Du siehst acht Bestellungen, mit einer Tabelle und einem leeren Panel rechts.

4. Tippe `northwind` in das Suchfeld: Zwei Bestellungen bleiben, 1042 und 1048, und "2 orders found." erscheint über der Liste, eine halbe Sekunde nach dem letzten Buchstaben. Leere die Suche und wähle den Status `Shipped`: 1042, 1045 und 1048 bleiben. Entferne den Status: Alle kommen zurück.

5. Klicke zweimal auf den Kopf `Total`: Die Zeilen gehen von aufsteigend zu absteigend. Sieh dir das Attribut `aria-sort` im Elements-Panel des Browsers an.

6. Tippe `zzz` in das Suchfeld: Die Card "No orders match the filters" erscheint. Klicke auf "Remove filters": Die acht Bestellungen kommen zurück, und der Fokus geht auf die Überschrift "List".

7. Klicke auf den Kundennamen einer Bestellung: Das Panel rechts zeigt das Detail und erhält den Fokus. Klicke auf "Close details": Der Fokus geht zum Kundennamen zurück. Hake ein Kästchen in der ersten Spalte an: Die Zahl in den Buttons der Massenaktionen ändert sich.

8. Hake "Select all" im Kopf der ersten Spalte an: Der Button "Delete selected (8)" wird aktiv. Klicke auf "Delete selected": Die Bestätigungs-Card erscheint, und der Fokus geht auf den Button "Delete 8 orders". Drücke Tab: Der Fokus wandert zu "Cancel". Drücke die Eingabetaste auf "Cancel": Die Card verschwindet, der Fokus geht zu "Delete selected" zurück, und die Bestellungen bleiben.

9. Öffne `http://localhost:5173/enterprise.html?language=de&theme=dark`: Die Ansicht ist auf Deutsch, aber Datumsangaben und Beträge bleiben im US-amerikanischen Format (`11/3/26`, `€249.00`), weil das Format nicht der Sprache folgt. Füge `&format=de-DE` hinzu: Die Datumsangaben werden zu `03.11.26` und die Beträge zu `249,00 €`, mit den Texten weiterhin auf Deutsch. Die ganze Seite ist dunkel, nicht nur die Cards. Verkleinere das Fenster unter 1024 px und klicke auf einen Kunden: Das Detailpanel, das jetzt unter der Liste sitzt, kommt in den sichtbaren Bereich.

10. Starte den Katalog mit `npm run storybook` und öffne `Components / Checkbox / Group With Select All`. Wähle Deutsch in der Auswahl Language: "Select all" wird zu "Alle auswählen". Öffne dann `States Dark Theme` und sieh dir das Panel Accessibility an: null Verstöße.

11. Führe den Build und die vollständige Prüfung aus:

   ```bash
   npm run check
   ```

   Die Prüfung muss ohne Fehler enden. Sie prüft die Token, die Schulden, die Übersetzungen, die Formate, die Datumsangaben und die Zeitzonen und baut dann das CSS, die Typen, die zwei Seiten und Storybook.

## Häufige Fragen

**Warum lässt sich die Spalte der Bestellnummer nicht sortieren?**
Weil dieselbe Spalte im Kopf das Kontrollkästchen "Select all" enthält, und ein Kontrollkästchen kann nicht im Sortier-Button sitzen. Wenn du nach Nummer sortieren musst, kommt die Auswahl in eine eigene Spalte: `Column` verlangt für jede Spalte einen anderen Schlüssel, also bräuchtest du einen Schlüssel, der keinem Datenfeld entspricht.

**Muss ich eine Storybook-Story für die Ansicht schreiben?**
Nein. Die Ansicht ist keine Komponente von `src/ui/`. Jedes Stück, das sie verwendet, hat schon seine Story. Regel 11 gilt für Komponenten, nicht für Seiten.

**Kann ich die Ansicht in `src/` legen?**
Nein, jetzt nicht. `src/` enthält wiederverwendbare Komponenten. Die Ansicht ist ein Beispiel dafür, wie man sie verwendet, und lebt in `example-app/`. Wenn sich ein Stück in mehreren Ansichten wiederholt, wird dieses Stück eine Komponente, mit seinen Storys.

**Wie groß muss eine Tabelle sein, bevor sie paginiert wird?**
Es gibt keine magische Zahl. Wenn die Seite langsam lädt oder wenn der Benutzer nicht findet, was er sucht, ist es Zeit. Das Kriterium ist die Nutzung, nicht die Zahl der Zeilen.

**Gehört der Filter in den Browser oder auf den Server?**
Das hängt von den Daten ab. Im Speicher: in den Browser. Aus der Datenbank: auf den Server. Heute sortiert `Table` nur im Browser: Mit dem Server braucht die Komponente eine Änderung, die vorzuschlagen ist.

## Zusammenfassung

Eine Enterprise-Ansicht ist eine Zusammensetzung von Komponenten, die du schon kennst: Filter in einer Seite, eine Tabelle, die sortiert, ein Panel, das das Detail zeigt, Massenaktionen mit Bestätigung. Der schwierige Teil ist, Zustände, Fokus, übersetzte Texte und Barrierefreiheit an einem Ort zusammenzuhalten und es der KI mit einem dokumentierten Muster zu sagen. Wo das System keine Komponente hat (Paginierung, Laden, Fehler, Benachrichtigung), meldet das Kapitel es und erfindet sie nicht: Es ist Regel 16 von `CLAUDE.md`, auf eine ganze Ansicht angewendet. Das Kontrollkästchen dagegen kam erst nach dem Vorschlag und der Bestätigung ins System.

## Häufige Fehler

- **Der Button für die Massenaktion ist grau und lässt sich nicht drücken.** Das ist kein Fehler: Massenaktionen sind deaktiviert, bis eine Zeile ausgewählt ist, und "Mark as shipped" auch dann, wenn die ausgewählten Zeilen schon versandt sind. Die Zahl im Button sagt, wie viele Bestellungen die Aktion betrifft.
- **Die Auswahl bleibt auf Zeilen, die man nicht sieht.** Das darf nicht passieren: Die Seite wählt die verborgenen Zeilen ab, wenn sich der Filter ändert. Wenn deine Version das nicht tut, könnte eine Aktion unsichtbare Bestellungen betreffen.
- **Das Detail bleibt auf einer gelöschten Bestellung offen.** Das Panel muss die Bestellung in der aktuellen Liste suchen, keine Kopie behalten. Wenn du eine Kopie behältst, zeigt die Ansicht Daten, die es nicht mehr gibt.
- **Die Tabelle sortiert, aber der Screenreader sagt es nicht.** Prüfe, dass der Kopf `aria-sort` hat: `Table` setzt es selbst, wenn der Benutzer den Button im Kopf verwendet. Wenn die Seite die Reihenfolge selbst ändert, muss der Zustand von Hand aktualisiert werden.
- **Der Screenreader wiederholt die Anzahl bei jedem Buchstaben.** Der Statusbereich aktualisiert sich bei jeder Taste. Die Ansage der Suche beginnt nach einer Tipppause, mit einem Timer, den die nächste Taste abbricht.
- **Der Filter verbirgt alles, und der Benutzer versteht nicht, warum.** Es fehlt der Zustand "Keine Ergebnisse" oder der Hinweistext, der den leeren Filter erklärt.
- **Der Fokus geht nach der Bestätigung verloren.** Wenn die Bestätigungs-Card verschwindet, geht der Fokus zurück auf das `body`. Im Beispiel geht der Fokus nach dem Löschen auf die Überschrift "List", und "Cancel" bringt den Fokus zum Button zurück, der die Bestätigung geöffnet hat. Dasselbe gilt für jede Aktion, die ihren eigenen Button verschwinden lässt oder ihn deaktiviert: "Remove filters" verschwindet mit der leeren Card, "Close details" mit dem Inhalt des Panels, und "Mark as shipped" wird deaktiviert, sobald es fertig ist. Ein Button, der deaktiviert wird, während er den Fokus hat, verliert ihn genauso wie einer, der verschwindet.
- **Auf dem Handy tippe ich auf einen Kunden, und nichts passiert.** Das Detail hat sich unter der Liste geöffnet, außerhalb des Bildschirms. Bewege den Fokus auf das Panel, wenn es sich öffnet.
- **Im dunklen Theme hat die Seite eine andere Farbe als die Cards.** Das `body` hat kein `bg-surface-default`: Der Hintergrund, den du siehst, ist der Standard des Browsers.
- **Die Bestätigungs-Card sagt "Delete 0 orders".** Die Auswahl hat sich geändert, während die Card offen war. Schließe die Card, wenn die Auswahl leer wird.
- **`check:i18n` meldet einen fehlenden Schlüssel.** Ein neuer Schlüssel muss in allen fünf Sprachen geschrieben werden, mit denselben Variablen. Wenn er auf Deutsch fehlt, sagt es der Compiler schon vor der Prüfung.
- **"1 orders deleted."** Der Satz ist mit einem einzigen Schlüssel gebaut. Zählungen haben zwei Schlüssel, `.one` und `.other`, und werden mit `plural()` geschrieben.
- **Eine Seite fehlt im Build.** Der Eintrag in `rollupOptions.input` muss jede HTML-Seite aufführen. Eine neue Seite ohne Eintrag funktioniert in der Entwicklung, aber der Build erzeugt sie nicht und meldet keine Fehler: Du merkst es erst, wenn du sie in `dist-app/` suchst.

## Kontrollfragen

Das Kapitel ist abgeschlossen, wenn:

- `npm run dev` `enterprise.html` ohne Fehler in der Konsole öffnet;
- die Filter für Text und Status zusammen die richtigen Zeilen zeigen und die Card "No orders match the filters" erscheint, wenn es keine gibt;
- der sortierte Kopf `aria-sort="ascending"` oder `"descending"` hat und die anderen Köpfe, die Auswahlspalte eingeschlossen, das Attribut nicht haben;
- "Select all" bei einigen ausgewählten Zeilen unbestimmt ist und die Buttons der Massenaktionen die richtige Anzahl zeigen;
- die Bestätigung den Fokus erhält und "Cancel" die Daten lässt, wie sie waren;
- nach jeder Aktion der Fokus auf einem Element der Seite liegt, nie auf dem `body`: Probiere "Remove filters", "Close details" und "Mark as shipped";
- der Statusbereich nach einem Filter sagt, wie viele Bestellungen bleiben;
- mit `?theme=dark` der Hintergrund der Seite `surface.default` ist, derselbe wie der der Cards;
- mit `?language=it&format=de-DE` die Texte auf Italienisch und Datumsangaben und Beträge im deutschen Format sind;
- das Panel Accessibility von Storybook auf den Storys der verwendeten Komponenten null Verstöße zeigt, also `Button`, `Checkbox`, `Input`, `ComboBox`, `Card` und `Table`;
- die Story von `Checkbox` sich auf Englisch, Italienisch, Deutsch, Spanisch und Französisch und im dunklen Theme lesen lässt; in `Table/WithSelection` sind die Beschriftung des Kontrollkästchens und die `caption` übersetzt, während Köpfe und Daten auf Englisch bleiben;
- `npm run check` ohne Fehler endet, `check:i18n` eingeschlossen.

## Übung

In den Daten von `enterprise.tsx` haben zwei Bestellungen denselben Kunden, Northwind Ltd. Sortiere nach `Customer` und beobachte, in welcher Reihenfolge die beiden bleiben: Die Sortierung von `Table` verwendet nur den Wert der Spalte, bei gleichen Werten bleibt also die Ausgangsreihenfolge. Sortiere dann zuerst nach `Total` und dann nach `Customer`: Ändert sich die Reihenfolge der beiden? Erkläre, warum, indem du liest, wie `Table` den Zustand der Sortierung hält.

Als kleinere Variante mache die Spalte der Bestellnummer wieder sortierbar, mit der Auswahl in einer eigenen Spalte. Dafür muss `Column` eine Spalte ohne Datenschlüssel akzeptieren: Schreibe den Vorschlag (Regel 10), bevor du den Typ änderst, und sage, welchen Schlüssel du verwenden würdest.
