<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 8
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 9: Storybook

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du die Komponenten in Storybook mit einer Story für jeden Zustand dokumentierst und wie du ihre Barrierefreiheit und ihre Interaktionen testest.

Ein Designsystem, in dem niemand stöbern kann, wird nicht verwendet. In den vorigen Kapiteln hast du die Komponenten auf zwei Arten gesehen: in den `.html`-Beispieldateien und in der Beispielanwendung, wo ein Button nur auf der Seite erscheint, auf die ihn jemand gesetzt hat. Um alle Varianten und alle Zustände zu sehen, musstest du die Seite ändern.

Storybook löst dieses Problem. Es ist ein Katalog: Es zeigt jede Komponente in jeder Variante und jedem Zustand, außerhalb der Anwendung, und lässt dich die Eigenschaften über ein Panel ändern. Es wird außerdem der Ort, an dem die Komponenten geprüft werden: Auf jeder Story kann eine automatische Prüfung laufen.

Version des Designsystems: `design-system/chapter-09/`.

## Was Storybook ist

Storybook ist eine Werkstatt für Komponenten: ein Programm, das jede Story jeder Komponente auf einer von der Anwendung getrennten Seite zeigt. Es öffnet sich unter `http://localhost:6006` und ist in drei Bereiche geteilt:

- links die **Seitenleiste** (sidebar) mit der Liste der Storys, gruppiert nach dem Titel, den jede angibt;
- in der Mitte die **Vorschau** (preview): die Komponente, gerendert mit den echten Stilen des Designsystems;
- rechts das **Panel** mit den Reitern Controls, Actions, Interactions und Accessibility.

![Der Storybook-Katalog mit der Seitenleiste links, der Vorschau des Buttons in der Mitte und dem Panel mit Controls und Interactions rechts; oben die Adresse mit args=variant:danger](images/09-01-catalog-three-areas.svg)

*Abbildung 9.1: die drei Bereiche des Katalogs: Seitenleiste, Vorschau und Panel.*

Mehrere Personen verwenden ihn:

- **Entwickler**, während sie eine Komponente schreiben oder ändern, ohne eine ganze Seite bauen zu müssen.
- **Designer**, die Varianten und Zustände prüfen, ohne den Code zu öffnen.
- **Tester**, die Tastatur und Fokus in jedem Zustand ausprobieren können.
- **Der KI-Assistent**, der die Storys lesen kann, um zu verstehen, wie eine Komponente verwendet wird, bevor er Code schreibt.

### Wie es innen funktioniert

Storybook arbeitet mit zwei Teilen, die miteinander sprechen:

- **die Oberfläche (manager)**: die Seite mit der Seitenleiste und den Panels;
- **die Vorschau**: ein eigener `iframe`, `iframe.html`, in dem die gewählte Story gerendert wird. Dort lebt die Komponente, und dort laufen die `play`-Funktionen und die Prüfung der Barrierefreiheit.

Wenn du eine Story wählst, sagt die Oberfläche der Vorschau, welche Story sie mit welchen Argumenten laden soll. Die Vorschau rendert sie und schickt die Ergebnisse zurück: Fehler, Verstöße, Testschritte. Deshalb macht eine kaputte Story die Seitenleiste nicht kaputt: Der Fehler bleibt in ihrer Vorschau.

![Das Arbeitsschema: Die Dateien *.stories.tsx, von main.ts gelesen, werden zur Seitenleiste; die Oberfläche schickt die Story an die Vorschau, einen eigenen iframe, der Fehler, Verstöße und Testschritte zurückgibt](images/09-02-manager-preview.svg)

*Abbildung 9.2: Die Oberfläche von Storybook und die Vorschau, ein eigener iframe, sprechen miteinander.*

Der Schritt, der all das möglich macht, ist die **Indizierung**. Beim Start sucht Storybook die Dateien, die zu dem Muster in `.storybook/main.ts` passen:

```ts
stories: ['../src/**/*.stories.@(ts|tsx)'],
```

Aus jeder Datei liest es `meta` (Titel, Komponente, gemeinsame Argumente) und die Exporte, einen pro Story. Mit dieser Liste baut es die Seitenleiste: Der Titel `Components/ComboBox` erzeugt die Gruppe `Components` und den Eintrag `ComboBox`, und jeder Export wird ein Untereintrag. Der Name des Exports wird lesbar gemacht: `KeyboardChoice` erscheint als "Keyboard Choice".

Das Format dieser Dateien heißt Component Story Format (CSF). Es ist keine neue Sprache: Es ist ein normales TypeScript-Modul. Eine Story ist ein Objekt mit den Argumenten, die an die Komponente gehen, und kann eine Funktion enthalten (`render`, `play`), wenn sie mehr braucht als nur Eigenschaften zu übergeben.

Storybook wird im Paket des Designsystems installiert, wie der Token-Build und die Beispielanwendung. Die `package.json` von `design-system/chapter-09/` hat drei neue Pakete in den Entwicklungsabhängigkeiten:

- `storybook`, das Programm;
- `@storybook/react-vite`, das ihm sagt, wie es React-Komponenten mit Vite liest, demselben Werkzeug wie die Anwendung;
- `@storybook/addon-a11y`, die Prüfung der Barrierefreiheit (dazu später mehr).

Die neuen Skripte sind:

```bash
npm run storybook
```

Es startet den Katalog unter `http://localhost:6006`.

```bash
npm run build:storybook
```

Es erzeugt die statische Version in `storybook-static/`, die du wie eine Website veröffentlichen kannst. Der Ordner ist mit `.gitignore` von Git ausgeschlossen, wie `dist/`.

### Argumente

Die Argumente (`args`) sind die Eigenschaften, die eine Story an die Komponente übergibt. Sie kommen von drei Stellen, von der allgemeinsten zur spezifischsten:

1. `meta.args`, gemeinsam für alle Storys der Datei (zum Beispiel `label: 'Country'` in ComboBox);
2. die `args` der einzelnen Story, die die gemeinsamen überschreiben (zum Beispiel `required: true`);
3. das Panel Controls, das sie ändert, während du die Story ansiehst.

Die Änderungen über das Panel bleiben in der Vorschau, bis du anders entscheidest. Storybook schreibt sie in die Adresse der Seite, am Ende, als `&args=variant:danger`: Sie überstehen ein Neuladen, und du kannst den Link einer Kollegin oder einem Kollegen schicken, um einen bestimmten Fall zu zeigen. Ein Link ist aber keine Prüfung: Niemand prüft ihn erneut, wenn sich die Komponente ändert.

Änderungen am Code der Story machst du selbst, in der Datei: Das Panel schreibt die Datei nicht um. Führe nach jeder Änderung an der Datei `npm run check` aus, wie bei jeder anderen Änderung.

Wenn eine Komponente einen Zustand braucht, der sich ändert (ein gewählter Wert, ein getippter Text), genügt ein festes Argument nicht. Deshalb verwenden die Storys von `ComboBox` eine kleine Hilfskomponente mit `useState`: Der Wert lebt in der Story, wie in der Anwendung.

### Globale Konfiguration

`.storybook/preview.tsx` gilt für alle Storys. Im Repository erledigt sie zwei Dinge:

- sie importiert `styles/app.css` und `tokens/tokens.css`, damit jede Komponente mit denselben Stilen erscheint wie in der Anwendung. Würde in dieser Datei ein Import fehlen, zeigte der Katalog Komponenten ohne Farben und ohne Abstände: Der Fehler liegt in der Konfiguration, nicht in der Komponente;
- sie legt die Breiten der Viewport-Auswahl fest, eine für jeden Breakpoint aus Kapitel 5. Der Abschnitt über die Werkzeugleiste behandelt das.

### Der Arbeitszyklus

Während du arbeitest, hältst du `npm run storybook` offen. Storybook verwendet Vite, wie die Anwendung: Wenn du eine Komponente oder eine Story speicherst, aktualisiert sich die Vorschau von selbst. `npm run build:storybook` dient etwas anderem: Es erzeugt die statische Version des Katalogs, einen Ordner (`storybook-static/`) mit HTML-, CSS- und JavaScript-Dateien. Um ihn zu öffnen, brauchst du weder Node noch die Abhängigkeiten, wohl aber einen Server für statische Dateien: Von der Festplatte mit einem Doppelklick auf `index.html` geöffnet, funktioniert er nicht. Du veröffentlichst ihn wie eine Website oder hängst ihn an ein Review an.

## Storys

Eine Story ist eine Komponente in einem bestimmten Zustand. Die Story-Datei steht neben der Komponente, in `src/ui/`, und heißt `*.stories.tsx`:

```text
src/ui/
  Button.tsx
  Button.stories.tsx
  Input.tsx
  Input.stories.tsx
  ComboBox.tsx
  ComboBox.stories.tsx
  Table.tsx
  Table.stories.tsx
  Card.tsx
  Card.stories.tsx
  Grid.tsx
  Grid.stories.tsx
```

Die Datei hat zwei Teile. Der erste, `meta`, sagt, welche Komponente es ist und wie sie im Katalog heißt. Der zweite ist eine Liste von Storys: Jede Story ist ein Export mit den Argumenten, die die Komponente erhält.

```tsx
const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', variant: 'primary' },
} satisfies Meta<typeof Button>;

export default meta;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', children: 'Cancel' } };
```

Das `satisfies Meta<typeof Button>` lässt TypeScript arbeiten: Wenn eine Story eine Eigenschaft übergibt, die die Komponente nicht akzeptiert, meldet die Prüfung `npm run typecheck` das. So werden die Storys eine Prüfung des Vertrags, den wir in Kapitel 8 geschrieben haben: Der Typ von `Button` entscheidet, welche Kombinationen gültig sind.

### Eine Story pro Variante und pro Zustand

Jede Variante und jeder Zustand aus Kapitel 3 und Kapitel 8 wird eine Story. Für `Button` sind das:

- `Primary`, `Secondary` und `Danger`: die drei Varianten;
- `Disabled`: Der Button lässt sich nicht drücken;
- `IconOnly`: der Fall nur mit Symbol, der `aria-label` verlangt;
- `LongText`: der Fall, in dem der Text länger ist als der Platz.

Für `Input` sind die Storys `Default`, `WithHint`, `WithError`, `Disabled` und `ReadOnly`. Für `ComboBox` gibt es `Single`, `SingleRequired`, `SingleError` und `Multiple`, dazu zwei Storys, die die Tastatur selbst bedienen: `OpenList` und `KeyboardChoice`. `Grid` hat keine Varianten, weil die Mindestbreite der Spalten ein Token ist: Seine Storys ändern den Inhalt (`Default`, `ManyItems`, `DifferentHeights`), und die Breite testest du mit der Viewport-Auswahl.

Der Fokuszustand erscheint nicht als fester Zustand in einer Story: Der Fokus hängt von der Tastatur ab. Du testest ihn im Katalog, indem du auf der Story Tab drückst. Der Fehlerzustand dagegen ist eine Eigenschaft (`error`) und hat deshalb eine Story.

### Controls

Die Argumente einer Story erscheinen im Panel **Controls**. Du kannst den Text eines Buttons ändern, von einer Variante zur anderen wechseln oder `disabled` einschalten, ohne den Code anzufassen. Welche Steuerelemente erscheinen und von welcher Art, wird in `argTypes` entschieden:

```tsx
argTypes: {
  variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
  children: { control: 'text' },
  disabled: { control: 'boolean' },
},
```

Mit `inline-radio` erscheinen die drei Varianten als sichtbare Auswahl statt als Aufklappmenü. `text` ergibt ein Textfeld, `boolean` einen Schalter.

Normalerweise leitet Storybook die Steuerelemente selbst ab, indem es die Typen der Komponente liest. In diesem Projekt kann es das nicht: Das Repository verwendet TypeScript 7.0, das die Schnittstelle nicht anbietet, mit der Storybook die Typen liest. Laut der Seite der Storybook-Dokumentation zu TypeScript (Abschnitt "TypeScript 7") kommt die Unterstützung für React zum Zeitpunkt des Schreibens (Dezember 2026) mit TypeScript 7.1, das noch in einer Vorschauversion ist; die von Hand geschriebenen `argTypes` bleiben auch danach gültig. Beim Start von `npm run storybook` sagt eine Warnung das (*Storybook found TypeScript 7.0.2 as the `typescript` package*), und ohne `argTypes` würde das Panel nur die in `args` geschriebenen Argumente zeigen oder die Meldung "This story has no controls".

Es gibt zwei Wege. Der erste, den die Warnung selbst vorschlägt, ist, TypeScript 6 neben 7 zu installieren, nur für Storybook: Das ist eine Abhängigkeit mehr. Der zweite, hier gewählte, ist, die nützlichen Steuerelemente von Hand in `argTypes` zu deklarieren. Das kostet ein paar Zeilen pro Komponente und hat einen Vorteil: Das Panel zeigt nur die Eigenschaften, deren Änderung sinnvoll ist, nicht die Hunderte, die ein `button` vom Browser erbt.

### Storys für die schwierigen Fälle

Die besten Storys sind nicht die, in denen alles glattgeht. Jede Komponente hat mindestens eine Story mit einem schwierigen Fall:

- **Langer Text**: `Button/LongText` und `Card/LongTitle` prüfen, dass das Layout nicht bricht.
- **Keine Daten**: `Table/NoData` zeigt die leere Tabelle. Heute siehst du nur die Überschriften, ohne eine Meldung, dass es keine Bestellungen gibt. Die Story macht eine Grenze der Komponente sichtbar: Ein leerer Zustand ist eine neue Eigenschaft, und du fragst, bevor du sie hinzufügst (Regel 10). Das ist die Übung dieses Kapitels.
- **Viele Zeilen**: `Table/ManyRows` hat vierzig Zeilen. Sie ist da, um Scrollen und Sortieren mit mehr Daten zu prüfen.
- **Unterschiedlicher Inhalt**: `Grid/DifferentHeights` setzt Cards mit unterschiedlich langen Texten in dieselbe Zeile. Die Zellen des Grids nehmen alle die Höhe der höchsten an, aber jede Card bleibt so hoch wie ihr Text: Die unteren Ränder liegen nicht auf einer Linie. Die Story verbirgt das nicht: Wenn die Gestaltung gleich hohe Cards verlangt, ist das eine Änderung an der Komponente, die man anfragen muss.
- **Fehler**: `Input/WithError` und `ComboBox/SingleError` zeigen die Meldung und `aria-invalid`.
- **Offene Liste**: `ComboBox/OpenList` öffnet die Liste mit der Pfeiltaste nach unten. Ohne diese Story würde die Prüfung der Barrierefreiheit die Optionen nie sehen (dazu später mehr).

Die Storys mit Zustand verwenden eine kleine Hilfskomponente. `ComboBox` ist kontrolliert: Der Wert lebt außerhalb der Komponente, also taugt eine Story, die nur `value` übergibt, nicht. Die Hilfskomponente hält den Zustand:

```tsx
function SingleCombo(args: FieldArgs) {
  const [value, setValue] = useState<string | null>(null);
  return <ComboBox {...args} name="country" options={countries} value={value} onChange={setValue} />;
}
```

So funktioniert die Story wie die Anwendung: Ein Land im Katalog zu wählen ändert wirklich den Wert. In `meta` ist `component` die Komponente `SingleCombo`, nicht `ComboBox`, und `argTypes` deklariert die Eigenschaften der Hilfskomponente (label, hint, error, required): Das sind die, deren Änderung über das Panel sinnvoll ist. `value` und `onChange` bleiben in der Story.

### Konventionen

Drei Regeln machen den Katalog leicht lesbar.

1. **Namen.** Der `title` folgt der Form `Group/Component` (Gruppe/Komponente). Hier ist die Gruppe `Components`, aber in einem größeren Designsystem kann sie `Basic`, `Advanced`, `Layout` heißen. Der Name der Story ist eine kurze Beschreibung des Zustands (`WithError`, `IconOnly`), keine Nummer.
2. **Reihenfolge.** Zuerst die Standard-Story, dann die Zustände, dann die schwierigen Fälle. Wer den Katalog öffnet, sieht sofort die normale Verwendung.
3. **Ordner.** Eine Story steht neben ihrer Komponente. Es gibt keinen eigenen Ordner `stories/`: Wenn die Komponente umzieht, zieht die Story mit.

## Generierte Dokumentation

Storybook kann für jede Komponente eine Dokumentationsseite erstellen, indem es die TypeScript-Typen und die Kommentare liest. Der Typ `ButtonProps` sagt, welche Eigenschaften es gibt, welche Pflicht sind und welche Werte erlaubt sind: Die Seite zeigt sie, ohne dass jemand sie noch einmal schreibt. Dafür braucht es ein weiteres Paket, und das Lesen der Typen hat dieselbe Grenze wie die Steuerelemente: Mit TypeScript 7.0 bliebe die Tabelle der Eigenschaften leer.

Dieses Kapitel schaltet die Dokumentationsseite nicht ein: Der Katalog zeigt die Storys und das Panel Controls. Der Hauptgrund ist nicht technisch: Generierte Dokumentation sagt, **was** eine Komponente akzeptiert, nicht, **wann** man sie verwendet. Das Wann braucht von Hand geschriebene Sätze, und die bleiben in der Datei `docs/usage-rules.md`. Die `README.md` jeder Komponente bleibt als Erklärung für alle, die das Repository lesen, und hat am Ende einen Abschnitt "Stories", der auf die Story-Datei und die Gruppe im Katalog verweist.

Die Token folgen demselben Prinzip. Farben, Abstände und Schriften kommen aus `tokens.json` und stehen schon in `tokens.css`. Ein Token-Katalog (eine Seite mit allen Farben und allen Abständen) ist nützlich, und du bekommst ihn mit einer Story, die die Token liest, aber er wird hier nicht gebaut: Kapitel 6 hat schon gezeigt, woher die Werte kommen.

## Tests in Storybook

Ein Katalog ist nur nützlich, wenn seine Storys wahr bleiben: Wenn sich eine Komponente ändert, muss dir eine Story sagen, ob sie kaputt ist. Storybook lässt dich auf vier Ebenen prüfen, von der automatischsten zur menschlichsten. Dieses Kapitel verwendet drei davon.

| Ebene | Was sie prüft | Wo du es siehst | In diesem Kapitel |
|---|---|---|---|
| Typen | Dass die Storys gültige Eigenschaften übergeben | `npm run typecheck` | ja, und sie blockiert `check` |
| Barrierefreiheit | Dass die Story keine bekannten Verstöße hat | Panel Accessibility | ja, auf allen Storys |
| Interaktion | Dass eine Folge von Tasten das erwartete Ergebnis liefert | Panel Interactions | ja, zwei Storys |
| Visuell | Dass sich das Aussehen gegenüber vorher nicht geändert hat | außerhalb des Katalogs | nein, Kapitel 17 |

*Tabelle 9.1: die vier Prüfebenen der Storys.*

![Die vier Prüfebenen, von der automatischsten zur menschlichsten: Typen, Barrierefreiheit und Interaktion stehen in diesem Kapitel, die visuelle Ebene ist auf Kapitel 17 verschoben](images/09-03-four-test-levels.svg)

*Abbildung 9.3: die vier Prüfebenen, von der automatischsten zur menschlichsten.*

### Erste Ebene: Typen

Das `satisfies Meta<typeof Button>` und die Argumente der Storys prüft der Compiler. Eine Story mit `variant: 'tertiary'` kompiliert nicht; ein `iconOnly` ohne `aria-label` kompiliert nicht. `npm run typecheck` prüft alle Dateien `*.stories.tsx`, und deshalb schlägt `check` fehl, wenn eine Story den Vertrag der Komponente nicht einhält. Der Typ ist schon der Test des Vertrags: Man muss ihn nicht noch einmal schreiben.

### Zweite Ebene: automatische Barrierefreiheit

`@storybook/addon-a11y` führt axe, eine Regel-Engine für Barrierefreiheit, jedes Mal auf der Vorschau aus, wenn eine Story angezeigt wird. Das Panel Accessibility teilt das Ergebnis in drei Gruppen:

- **Violations**: Probleme, die axe für sicher hält, zum Beispiel ein Button ohne zugänglichen Namen oder ein Feld ohne Beschriftung;
- **Passes**: die geprüften und bestandenen Regeln;
- **Inconclusive**: Prüfungen, die axe nicht selbst entscheiden kann und die von Hand zu prüfen sind.

Im Katalog des Repositorys zeigen alle Storys null Verstöße. Die Zahl der bestandenen Regeln ändert sich von Story zu Story und auch mit der axe-Version: Was zählt, sind null Verstöße.

Axe läuft auf jeder Story, wenn du sie öffnest, nicht auf allen zusammen. Um alle automatisch zu prüfen, brauchst du einen Runner, etwa das später beschriebene Vitest-Addon: Das ist eine Entscheidung von Kapitel 17. Mit dem Runner sagt `parameters.a11y.test` für jede Story, was mit den Verstößen geschehen soll: `'error'` lässt den Test fehlschlagen, `'todo'` meldet sie, ohne fehlzuschlagen, `'off'` überspringt die Prüfung.

Axe prüft nur, was in diesem Moment auf der Seite ist. In den Storys von ComboBox ist die Liste geschlossen und deshalb verborgen: Die Rollen `listbox` und `option` und ihre Verknüpfung mit dem Feld werden nicht geprüft. Deshalb gibt es die Story `OpenList`: Ihre `play`-Funktion (später beschrieben) öffnet die Liste, und die Prüfung der Barrierefreiheit läuft nach der `play`-Funktion, auf der sichtbaren Liste. Allgemein gilt: Ein Zustand, der erst nach einer Aktion erscheint, braucht eine Story, die diese Aktion ausführt.

Axe sieht nicht alles. Es weiß nicht, ob der Text eines Buttons klar ist, ob die Tab-Reihenfolge sinnvoll ist oder ob die Ansage für den Screenreader die richtige ist. Die automatische Prüfung kontrolliert die Regeln; das Urteil bleibt bei Menschen: Kapitel 3 lehrt dich, die Tastatur von Hand zu testen, und Kapitel 17 sammelt die manuellen Prüfungen in einer Checkliste.

### Dritte Ebene: Interaktionstests mit der `play`-Funktion

Eine Story kann eine `play`-Funktion enthalten: eine Folge von Aktionen, als würde jemand die Komponente bedienen, gefolgt von Prüfungen. Wenn du die Story öffnest, führt Storybook sie aus, und das Panel Interactions zeigt jeden Schritt mit PASS oder FAIL.

Es ist der "Test mit der Tastatur" aus Kapitel 3, einmal geschrieben und jedes Mal neu ausgeführt, wenn sich die Komponente ändert. Hier ist die Story `KeyboardChoice` von ComboBox:

```tsx
export const KeyboardChoice: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Country' });
    // type clicks the field and types letter by letter, like a person
    await userEvent.type(field, 'fr');
    await waitFor(() => expect(field).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(field).toHaveValue('France'));
    // The real value, the one that goes into the form, is the hidden field with the code
    await expect(canvasElement.querySelector('input[name="country"]')).toHaveValue('fr');
  },
};
```

Lies den Code als Abfolge:

- `within(canvasElement)` begrenzt die Suche auf die Vorschau der Story, nicht auf die ganze Seite des Katalogs;
- `getByRole('combobox', { name: 'Country' })` findet das Feld so, wie ein Screenreader es finden würde: über Rolle und Namen, nicht über eine CSS-Klasse. Ändert sich der Name, merkt es die Story;
- `userEvent` simuliert die Aktion: `type` klickt in das Feld und tippt die Buchstaben einzeln, `keyboard` drückt eine Taste. Die Aktionen sind asynchron, also ist jedes `await` Pflicht;
- `expect` prüft den Zustand. `toHaveValue` liest das Textfeld; die letzte Zeile liest das versteckte Feld `country`, also den Wert, den das Formular senden würde;
- `waitFor` wartet, bis React die Seite aktualisiert hat, bevor es prüft. Ohne `waitFor` kann die Prüfung den vorigen Zustand lesen.

Wenn eine Prüfung fehlschlägt, zeigt das Panel den Schritt, den erwarteten und den erhaltenen Wert. Wenn das Feld die Liste zum Beispiel nicht öffnet, lautet die Meldung `Expected the element to have attribute: aria-expanded="true" Received: aria-expanded="false"`: ein genauer Hinweis auf den falschen Schritt.

#### Wenn das simulierte Tippen React nicht erreicht

`userEvent.type` simuliert die Tastatur in der Vorschauseite und braucht dafür den Fokus des Browsers auf dieser Seite. Wenn das Fenster nicht im Vordergrund ist, zum Beispiel weil der Tab des Katalogs im Hintergrund liegt oder der Browser von einem anderen Fenster verdeckt wird, erscheinen die Buchstaben im Feld, aber React erhält die Änderung nicht: Die Liste öffnet sich nicht, und das Panel Interactions zeigt `Received: aria-expanded="false"`. Es genügt ein Klick in die Vorschau, dann der Button im Panel Interactions, der die Story erneut ausführt: Mit dem Fokus läuft die Story durch.

Die Lehre gilt allgemein. Bevor du eine fehlschlagende Story änderst, probiere es mit der echten Tastatur im Browser: Wenn es dort funktioniert, liegt der Fehler in der Simulation oder in der Umgebung, nicht in der Komponente. Und ersetze das simulierte Tippen nicht durch Abkürzungen, die den Wert direkt ins Feld schreiben: Die Story liefe durch, aber sie würde keine tippende Person mehr simulieren.

#### Wann die `play`-Funktion läuft

Heute führt `npm run check` die `play`-Funktionen nicht aus: Es prüft die Typen und baut den Katalog, aber es spielt die Szenen nicht durch. Die Szenen laufen, wenn du die Story im Katalog öffnest. Um alle zusammen auszuführen, ohne sie einzeln zu öffnen, verwendet Storybook das Vitest-Addon, das die Storys in einem Testbrowser öffnet und für jede PASS oder FAIL meldet; derselbe Lauf kann auch die Prüfung der Barrierefreiheit ausführen. Dafür braucht es das Addon, Vitest und einen Testbrowser: Das sind zusätzliche Abhängigkeiten, und dieses Kapitel installiert sie nicht. Sobald sie installiert sind, wird die Regel in `CLAUDE.md` lauten: Jede Story mit einer `play`-Funktion besteht die Tests vor einer Änderung.

### Vierte Ebene: visuelle Tests (nicht in diesem Kapitel)

Ein visueller Test macht ein Bild von jeder Story und vergleicht es mit dem Bild der vorigen Version. Ändert sich ein Pixel, meldet der Test den Unterschied. Er schützt vor ungewollten Änderungen an Farbe, Abstand und Schrift, und für die Token aus Kapitel 6 ist er die natürliche Prüfung. Er hat aber einen Preis: Die Bilder hängen vom Betriebssystem und vom Browser ab, also brauchst du eine feste Umgebung und einen Dienst, der die Bilder vergleicht. Das Thema kommt in Kapitel 17 wieder.

### Wie man einen Test in einer Story schreibt

1. Geh von einem bekannten Zustand aus: Die Story bestimmt den Anfangswert, mit den `args` oder mit dem Zustand der Hilfskomponente (in `SingleCombo` ist er `null`). Nimm nicht als gegeben an, dass das Feld leer ist.
2. Suche Elemente über Rolle und Namen (`getByRole`), nie über eine CSS-Klasse.
3. Jede Aktion hat ihr eigenes `await`.
4. Warte nach einer Aktion, die die Seite aktualisiert, mit `waitFor`, bevor du prüfst.
5. Prüfe zwei Dinge: das Ergebnis, das die Person sieht, die die Komponente bedient (den Text im Feld), und die Daten, die ins Formular gehen (den versteckten Wert).
6. Eine Story, eine Szene: Wenn die Story zwei verschiedene Dinge tut, werden zwei Storys daraus.

## Die Werkzeugleiste

Die Leiste oben in der Vorschau bietet einige Werkzeuge, die für das Designsystem nützlich sind:

- **Viewport** (*Viewport size*): ändert die Breite der Vorschau. Ohne Konfiguration bietet sie gängige Smartphones und Tablets an; in `preview.tsx` haben wir eigene Breiten festgelegt: 360 px (unter dem ersten Breakpoint) und die drei Breakpoints aus Kapitel 5, `sm` 30rem, `md` 48rem und `lg` 64rem (480, 768 und 1024 px bei der Standardschriftgröße). Mit `Grid/ManyItems` siehst du, wie sich die Zahl der Spalten ändert.
- **Hintergrund** (*Preview background*): ändert die Farbe hinter der Komponente, nützlich, um den Kontrast zu prüfen.
- **Raster, Maße und Umrisse** (*Grid visibility*, *Measure tool*, *Outline tool*): zeigen ein Raster, die Abstände in Pixeln und den Umriss jedes Elements, um zu prüfen, dass die Abstände die der Token sind.
- **Sehfilter** (*Vision filter*): simuliert einige Sehschwächen, zum Beispiel Farbenblindheit oder verschwommenes Sehen. Er ist da, um zu prüfen, dass ein Zustand nicht allein über die Farbe vermittelt wird, wie Kapitel 3 es verlangt.
- **Zoom und Vollbild** (*Change zoom level*, *Enter full screen*): vergrößern die Vorschau, nützlich, um Details zu prüfen, oder für eine Präsentation.
- **Isolation** (*Open in isolation mode*): öffnet die Story allein, ohne Seitenleiste und Panels.

In Kapitel 10 (Übersetzungen) und in Kapitel 14 (Multi-Brand-Themes) bekommt die Leiste auch eine Sprachauswahl und eine Theme-Auswahl. In diesem Kapitel haben wir sie noch nicht hinzugefügt: Es gibt noch keine Übersetzungen und keine alternativen Themes zu zeigen.

## Den Katalog veröffentlichen

`npm run build:storybook` erzeugt einen statischen Ordner. Dieser Ordner ist eine Website: Du kannst ihn auf jedem Server veröffentlichen oder bei einem Dienst, der ihn bei jeder Änderung am Hauptzweig neu baut.

Für das Designsystem liegt der Wert in der Vorschau für jede vorgeschlagene Änderung: Wer eine Änderungsanfrage öffnet, sieht den Katalog so, wie er nach der Änderung ist, ohne den Code herunterzuladen. Das Designteam sieht ihn sich an, gibt ihn frei oder bittet um eine Korrektur. Diesen Schritt kannst du mit einem Hosting-Dienst automatisieren, aber in diesem Repository geschieht er von Hand: Der lokale Katalog (`npm run storybook`) genügt zum Lernen.

## Storybook und KI

Die Storys sind auch Verwendungsbeispiele. Ein KI-Assistent, der `src/ui/Button.stories.tsx` liest, sieht sofort die Varianten, die gültigen Eigenschaften und die richtige Art, `iconOnly` mit `aria-label` zu verwenden. Das ist zuverlässiger als reine Prosadokumentation, weil der Compiler die Storys prüft.

Drei Dinge machen das nützlich:

1. **Eine Regel in `CLAUDE.md`**: Jede Komponente hat eine Story-Datei, und jede neue Variante hat ihre Story. Regel 11 der Datei sagt genau das.
2. **Beispiel-Prompt**: Bitte den Assistenten, die Storys einer vorhandenen Komponente zu schreiben. Das Ergebnis prüfst du dann mit `npm run build:storybook` und mit dem Panel Accessibility.
3. **Den Assistenten mit dem Katalog verbinden**: Es gibt Werkzeuge, mit denen der Assistent den Katalog abfragen kann, statt die Dateien zu lesen, und eines davon ist ein MCP-Server. Dieses Kapitel schaltet ihn nicht ein: Das Repository ist klein, und die Dateien genügen. Bei einem größeren Katalog wird er nützlich.

## Das Repository nach diesem Kapitel

Der Code für dieses Kapitel steht in `design-system/chapter-09/`. Gegenüber Kapitel 8 ändern sich diese Dateien:

- `.storybook/main.ts` und `.storybook/preview.tsx`: die Konfiguration von Storybook. Die zweite Datei lädt `app.css` und `tokens.css`, damit die Storys dieselben Stile verwenden wie die Anwendung, und legt die Breiten der Viewport-Auswahl fest.
- `src/ui/*.stories.tsx`: eine Story-Datei für jede der sechs Komponenten, mit den Varianten, den Zuständen und den schwierigen Fällen.
- `components/*/README.md`: ein Abschnitt "Stories", der sagt, wo die Storys der Komponente stehen.
- `package.json`: die Abhängigkeiten von Storybook und die Skripte `storybook` und `build:storybook`. Das Skript `check` baut jetzt auch den Katalog, also blockiert ein Fehler in einer Story die Prüfung.
- `.gitignore`: schließt `storybook-static/` aus.
- `CLAUDE.md`: Regel 11 zu den Storys.

Der Ordner `design-system/chapter-08/` ändert sich nicht: Er bleibt als historische Version.

## Ausprobieren

1. Geh in den Ordner des Designsystems und installiere die Abhängigkeiten, falls du es noch nicht getan hast:

   ```bash
   cd design-system/chapter-09
   npm ci
   ```

2. Starte den Katalog:

   ```bash
   npm run storybook
   ```

   Das Terminal zeigt die Warnung zu TypeScript 7, die im Abschnitt über die Controls beschrieben ist: Sie ist erwartet, und der Katalog funktioniert. Dieselbe Warnung erscheint auch bei `npm run build:storybook` und damit bei `npm run check`.

3. Öffne `http://localhost:6006`. In der Seitenleiste findest du `Components`, mit `Button`, `Card`, `ComboBox`, `Grid`, `Input` und `Table`.

4. Öffne `Components / Button / Primary`. Ändere `variant` im Panel Controls von `primary` auf `danger`: Die Farbe ändert sich. Sieh dir die Adresse der Seite an: Am Ende steht `args=variant:danger`.

5. Öffne `Components / ComboBox / Single`. Tippe `fr` in das Feld: France erscheint. Wähle France mit der Eingabetaste. Der Wert ändert sich, und das Textfeld zeigt die Auswahl.
   Öffne dann `Components / ComboBox / Keyboard Choice`: Die Story tippt, wählt und prüft selbst. Im Panel Interactions muss das Ergebnis PASS sein. Ist es FAIL mit `aria-expanded="false"`, klicke in die Vorschau und führe die Story erneut aus: Siehe den Abschnitt "Wenn das simulierte Tippen React nicht erreicht".

6. Öffne `Components / Table / Many Rows`. Klicke zweimal auf die Überschrift `Total`: Die Zeilen beginnen schon in aufsteigender Reihenfolge, und beim zweiten Klick kehrt sich die Reihenfolge um.

7. Öffne `Components / Grid / Many Items` und wähle in der Viewport-Auswahl die Breiten von 360 px bis `lg`: Die Spalten gehen von einer zu mehreren.

8. Öffne das Panel **Accessibility** auf einer beliebigen Story und dann auf `Components / ComboBox / Open List`. Die Zahl der Verstöße muss null sein.

9. Beende den Katalog mit Strg+C. Erzeuge dann die statische Version:

   ```bash
   npm run build:storybook
   ```

   Der Ordner `storybook-static/` erscheint im Projekt und darf nicht committet werden.

10. Führe die vollständige Prüfung aus:

    ```bash
    npm run check
    ```

    Die Prüfung muss ohne Fehler enden, und der letzte Schritt muss der Build von Storybook sein. Während des Builds des Katalogs erscheinen zwei Warnungen: die zu TypeScript 7, schon gesehen, und eine zu einigen Dateien über 500 kB. Der Katalog ist eine eigene Website und kommt nicht in die Anwendung, deren Build diese Warnung nicht ausgibt. Keine der beiden ist ein Fehler.

## Häufige Fragen

**Muss ich für jede Komponente eine Story schreiben?**
Ja, für die Komponenten in `src/ui/`. Das ist eine Regel des Repositorys, festgehalten in `CLAUDE.md`. Für eine ganze Seite genügt es, dass ihre Komponenten Storys haben.

**Ersetzen Storys die Tests?**
Nein. Eine Story zeigt einen Zustand. Die Prüfung der Barrierefreiheit kontrolliert die Regeln auf diesem Zustand. Eine `play`-Funktion prüft eine Folge von Aktionen, wie in der Story `KeyboardChoice`. Der visuelle Test, der das Aussehen über die Zeit vergleicht, ist auf Kapitel 17 verschoben. Und keine dieser Prüfungen ersetzt den Test mit Tastatur und Screenreader durch einen Menschen.

**Warum nicht die von Storybook generierte Dokumentation verwenden?**
Weil sie nur erzeugt, was der Code sagt. Wer das Designsystem liest, braucht Hinweise, wann eine Komponente zu verwenden ist, und die müssen von Hand geschrieben werden.

**Kann ich Storybook mit einem anderen Framework verwenden, etwa Vue?**
Ja, Storybook unterstützt mehrere Frameworks. Ersetze das Paket `@storybook/react-vite` durch das für dein Framework. Der Rest des Kapitels, also die Storys und die Steuerelemente, bleibt gleich.

**Warum liest der Katalog `app.css` und keine eigene Datei?**
Weil der Katalog dieselben Stile zeigen muss wie die Anwendung. Ein eigenes CSS für den Katalog würde sich von der Anwendung entfernen, und der Katalog wäre keine Prüfung mehr.

## Zusammenfassung

Storybook ist der Katalog des Designsystems. Er zeigt jede Komponente in jeder Variante und jedem Zustand, außerhalb der Anwendung. Jede Komponente hat eine Story-Datei neben sich, mit einer Story für jeden Zustand. Das Panel Controls lässt dich die Eigenschaften ausprobieren, ohne den Code anzufassen. Die Prüfung der Barrierefreiheit kontrolliert jede Story, wenn du sie öffnest (um alle automatisch zu prüfen, brauchst du einen Runner, eine Entscheidung von Kapitel 17), und die `play`-Funktion spielt eine Folge von Aktionen durch und prüft das Ergebnis. Das Skript `check` baut auch den Katalog, also blockiert eine kaputte Story die Arbeit wie eine kaputte Komponente. Die Storys sind auch Beispiele für den KI-Assistenten, und deshalb verlangt Regel 11 von `CLAUDE.md`, dass jede neue Variante ihre Story hat.

## Häufige Fehler

- **Die Story erscheint nicht in der Seitenleiste.** Die Datei heißt nicht `*.stories.tsx` oder liegt nicht in `src/`. Der Pfad in `.storybook/main.ts` ist `../src/**/*.stories.@(ts|tsx)`.
- **Die Komponente erscheint ohne Stile.** Die Datei `preview.tsx` muss `../styles/app.css` und `../tokens/tokens.css` importieren. Ohne sie ist die Komponente da, hat aber keine Farben und keine Abstände.
- **Die Story von `ComboBox` ändert den Wert nicht.** `ComboBox` ist kontrolliert: Wenn die Story einen festen Wert übergibt und den Zustand nicht aktualisiert, scheint die Auswahl nicht zu funktionieren. Verwende eine Hilfskomponente mit `useState`, wie in diesem Kapitel.
- **`check` schlägt bei der Story fehl, aber nicht bei der Anwendung.** Die Story übergibt eine Eigenschaft, die die Komponente nicht akzeptiert. Die Meldung des Compilers sagt, welche. Ändere nicht die Komponente, damit die Story durchläuft: Korrigiere die Story.
- **Die `play`-Funktion meldet FAIL, mit `Received: aria-expanded="false"`.** Die Buchstaben stehen im Feld, aber die Liste hat sich nicht geöffnet: Das simulierte Tippen hat React nicht erreicht, meist weil die Seite des Katalogs keinen Fokus hatte. Klicke in die Vorschau und führe die Story erneut aus; probiere dann die echte Tastatur im Browser: Wenn es dort funktioniert, liegt der Fehler nicht in der Komponente.
- **Das Panel Controls ist leer oder zeigt "This story has no controls".** Mit TypeScript 7.0 liest Storybook die Typen der Komponente nicht. Deklariere die Steuerelemente in `argTypes`, wie in den Storys dieses Kapitels.
- **Das Panel Accessibility meldet einen Verstoß.** Lies die Beschreibung: Meist fehlt eine Beschriftung, oder ein Element hat die falsche Rolle. Korrigiere die Komponente, nicht die Story.

## Kontrollfragen

Das Kapitel ist abgeschlossen, wenn:

- `npm run storybook` den Katalog ohne Fehler startet;
- jede Komponente in `src/ui/`, `Grid` eingeschlossen, ihre Story-Datei hat;
- das Panel Accessibility auf den Storys null Verstöße zeigt, auch auf `ComboBox/OpenList`;
- die Viewport-Auswahl die Breakpoints `sm`, `md` und `lg` anbietet;
- die Story `KeyboardChoice` im Panel Interactions PASS zeigt;
- `npm run check` ohne Fehler endet, einschließlich des Builds von Storybook.

## Übung

Füge `Button` eine Story für den Ladezustand hinzu: einen Button, der "Wird gespeichert…" zeigt und sich nicht drücken lässt. Den Zustand gibt es in der Komponente noch nicht, also kannst du ihn nicht in die Story einbauen. Bitte zuerst um die Ergänzung, wie Regel 10 von `CLAUDE.md` sagt: Wenn die Komponente nicht tut, was nötig ist, melde es. Schreibe dann die Story.

Als kleinere Variante gehst du von der Story `Table/NoData` aus: Heute zeigt die leere Tabelle nur die Überschriften. Schreibe die Meldung, die du machen würdest (Regel 10): was die Personen sehen sollten, die die Tabelle verwenden, welche Eigenschaft die Komponente bräuchte (zum Beispiel einen Text für den leeren Zustand) und wie sich die Story ändern würde. Ändere die Komponente nicht: Die Meldung ist das Ergebnis der Übung.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *TypeScript* (Storybook), `https://storybook.js.org/docs/configure/integration/typescript`.
- *Accessibility tests* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Vitest addon* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
