<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 3, 4, 6 und 7
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 8: Komponenten in React

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du Komponenten in React und TypeScript schreibst, mit Varianten und Regeln der Barrierefreiheit, die die Typen prüfen, und wie du sie in einer Anwendung verwendest.

Bisher war eine Komponente ein Stück HTML zum Kopieren, mit seinen Klassen. Das funktioniert, solange es wenige Kopien gibt. In einer Unternehmensanwendung wird daraus Code: Du importierst ihn, konfigurierst ihn mit Eigenschaften, und der Compiler meldet falsche Verwendungen. Eine erfundene Variante, ein Button ohne Text, der kein `aria-label` hat, ein Feld, das seine Fehlermeldung nicht bekommt: In Kapitel 3 hast du diese Fehler von Hand gefunden, hier findest du sie, bevor du die Seite öffnest.

Dieses Kapitel schreibt die Komponenten aus den Kapiteln 3 und 4 in React und TypeScript neu und baut die Beispielanwendung, die sie verwendet.

Version des Designsystems: `design-system/chapter-08/`. React-Komponenten: `design-system/chapter-08/src/ui/`. Beispielanwendung: `design-system/chapter-08/example-app/`.

## Vom Markup zur Komponente

In Kapitel 3 ist der Button ein Element mit zwei Klassen: `button button--primary`. Wer ihn verwendet, muss sich die Klassen, den `type` und den deaktivierten Zustand merken. Jede Seite, die ihn kopiert, kann es anders machen, und die Kopien laufen auseinander: Ein `<button>` ohne `type` in einem Formular sendet das Formular ab, und niemand merkt es, bis es passiert.

Eine React-Komponente packt all das in eine Funktion. Wer sie verwendet, schreibt `<Button variant="primary">Save</Button>`. Der Standardwert von `type` steckt schon in der Komponente, die Komponente fügt die Klassen selbst hinzu, und die Variante ist ein Wert, den der Compiler prüft.

```tsx
import { Button } from '../src';

<Button variant="primary" type="submit">Save</Button>
```

Warum React? Es ist nicht der einzige Weg: Ein Designsystem lässt sich für Vue, für Angular oder nur als Web Components schreiben. React ist am weitesten verbreitet, und der Code, den KI-Assistenten für React erzeugen, ist am zuverlässigsten, weil die Beispiele in den Trainingsdaten unzählig sind. Der Vertrag ändert sich aber nicht: Die Varianten, Zustände und Regeln der Barrierefreiheit aus den Kapiteln 3 und 4 gelten in jeder Technologie. Es ändert sich nur, wer sie durchsetzt.

Eine React-Komponente ist, kurz gesagt, eine Funktion, die Eigenschaften erhält und das anzuzeigende Element zurückgibt. Eigenschaften sind Daten; der Zustand ist das, was sich die Komponente zwischen zwei Aktionen merkt, etwa den in ein Feld getippten Text. Dieses Kapitel lehrt kein React: Es verwendet nur Funktionen, Eigenschaften und Zustand, mit den Hooks `useState` und `useId`; die Combobox verwendet außerdem `useRef` und `useEffect`, um das Feld und sein Formular zu erreichen.

## Varianten werden Typen

Der Button aus Kapitel 3 hat drei Varianten. In HTML ist `button--tertiary` nur eine Klasse: Der Browser akzeptiert sie, nichts passiert, und der Button bleibt grau. In React ist die Variante ein Typ:

```tsx
export type ButtonVariant = 'primary' | 'secondary' | 'danger';
```

![Zwei Versuche mit der Variante: Variante tertiary kompiliert nicht, weil sie nicht im Typ ButtonVariant steht; Variante primary kompiliert und erzeugt den Button des Systems](images/08-01-variants-as-types.svg)

*Abbildung 8.1: Die Variante ist ein Typ: `tertiary` kompiliert nicht, `primary` schon.*

Wenn jemand im Code `variant="tertiary"` übergibt, meldet der Compiler den Fehler, bevor die Seite läuft. Der Beweis steht in der Datei `example-app/error-examples.tsx`, die den Fehler mit `@ts-expect-error` markiert enthält: Würde der Compiler ihn nicht mehr melden, schlüge die Prüfung fehl.

### Der Button nur mit Symbol

Die Regel aus Kapitel 3 sagt, dass ein Button ohne sichtbaren Text `aria-label` braucht. Wie setzt man das durch? Mit zwei möglichen Formen des Typs:

```tsx
type CommonProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'children'> & {
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
};

export type ButtonProps =
  | (CommonProps & { iconOnly?: false; 'aria-label'?: string })
  | (CommonProps & { iconOnly: true; 'aria-label': string });
```

Der normale Button braucht nichts. Der Button mit `iconOnly` muss `aria-label` haben, sonst kompiliert er nicht. Das ist keine Konvention, die man vergessen kann: Es ist eine Regel des Typs.

```tsx
<Button iconOnly aria-label="Close">×</Button>   // compiles
<Button iconOnly>×</Button>                       // error: aria-label is missing
```

Der zweite Fall steht in der Testdatei, mit seinem erwarteten Fehler. Wenn der Compiler ihn meldet, funktioniert die Regel.

### Die Eigenschaften des HTML-Elements

Die Komponente erfindet die Eigenschaften des Buttons nicht neu. Sie erbt die des Elements mit `ComponentPropsWithRef<'button'>`: `disabled`, `onClick`, `form`, `aria-*`, alle, die der Browser kennt, dazu `ref`, mit dem die Seite das Element erreicht, zum Beispiel um den Fokus dorthin zu setzen. Es ändern sich nur der `type`, der einen Standardwert hat, und die `children`, die Pflicht sind: Ein Button ohne Inhalt ergibt keinen Sinn.

Die Komponente gibt die Eigenschaften an den `<button>` weiter und fügt ihre Klassen hinzu. Die Klassen werden nicht von Hand geschrieben: Sie werden aus der Variante und aus der Klasse zusammengesetzt, die jemand beim Verwenden der Komponente hinzufügen kann.

```tsx
const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ');
return <button {...rest} type={type} className={classes} />;
```

Der deaktivierte Zustand verwendet das native Attribut `disabled`, wie in Kapitel 3: Ein deaktivierter Button erhält keinen Tastaturfokus und lässt sich nicht drücken. Die Komponente führt keine andere Konvention ein.

## Die Basiskomponenten

### Button

Der Button ist schon beschrieben: Varianten als Typ, `type="button"` als Standard, Pflicht-`aria-label` beim Button nur mit Symbol, und die Eigenschaften des HTML-Elements.

### Input

Das Feld aus Kapitel 3 hat drei Teile: Beschriftung, Hinweistext, Fehlermeldung. In Kapitel 3 musstest du sie von Hand verknüpfen, mit `id`, `aria-describedby` und `aria-invalid`. Die React-Komponente verknüpft sie selbst:

```tsx
const inputId = id ?? generated;          // generated comes from useId()
const hintId = `${inputId}-hint`;
const errorId = `${inputId}-error`;

const describedBy =
  [rest['aria-describedby'], hint ? hintId : null, error ? errorId : null]
    .filter(Boolean).join(' ') || undefined;
```

![Die Komponente Input mit einer Fehlermeldung: Beschriftung, Feld mit aria-invalid, Hinweistext und Fehlermeldung, verknüpft über die mit useId generierten ids](images/08-02-react-field.svg)

*Abbildung 8.2: Die Komponente `Input` verknüpft Beschriftung, Hinweistext und Fehler selbst mit dem Feld.*

Wer die Komponente verwendet, schreibt `<Input label="Email" hint="We only write to you about your order." error={error} />`. Man muss sich weder die ids merken noch, welches Feld fehlerhaft ist: Das Attribut `aria-invalid` erscheint, wenn es einen `error` gibt, und die Meldung ist mit dem Feld verknüpft.

`useId` erzeugt für jedes Feld eine eindeutige id, auch wenn dieselbe Komponente mehrmals auf der Seite vorkommt. Deshalb werden keine von Hand geschriebenen ids verwendet: Sie würden sich wiederholen.

Die Eigenschaften des Feldes kommen aus `ComponentPropsWithRef<'input'>`, das `ref` enthält. Ohne `ref` könnte die Seite den Fokus nicht auf das erste fehlerhafte Feld setzen, wie Kapitel 3 es verlangt. In React 19 ist `ref` eine Eigenschaft wie die anderen, und die Komponente gibt sie an das `input` weiter. `forwardRef` ist nicht mehr nötig; du findest es noch in Code im Stil von React 18, und die KI schlägt es oft vor.

### Card

Die Card hat eine feste Struktur: einen Titel, einen Inhalt und Aktionen unten. Der Titel ist eine Überschrift, und ihre Ebene hängt davon ab, wo die Card auf der Seite steht: ein `h2` im Hauptbereich, ein `h3` in einem Abschnitt. Deshalb hat die Komponente die Eigenschaft `level`, mit den erlaubten Werten 2, 3 und 4:

```tsx
<Card title="Personal details" level={2}>...</Card>
```

Ein Titel mit der falschen Ebene erzeugt im Browser keinen Fehler, aber er zerstört die Struktur, die Screenreader zur Navigation verwenden. Der Typ erlaubt nur die Ebenen, die das System vorsieht.

## Die fortgeschrittenen Komponenten

### Grid

Das Grid aus Kapitel 4 verwendet `repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr))`. Die React-Komponente wiederholt die Formel nicht: Sie verwendet das CSS aus Kapitel 4, das den Token liest.

```tsx
<Grid>
  <Card title="Open orders">...</Card>
  <Card title="Deletion">...</Card>
</Grid>
```

Die Komponente hat keine Eigenschaft, um die Mindestbreite zu ändern. Eine Eigenschaft wie `minColumn="12rem"` würde jede Zeichenkette akzeptieren: Es wäre ein von Hand geschriebener Wert, dasselbe Problem wie `p-[13px]` in Kapitel 7. Wenn ein Grid wirklich schmalere Spalten braucht, wird diese Breite ein neuer Token, vorgeschlagen und dokumentiert. Dann kann der Typ nur Token-Namen akzeptieren, nicht irgendeinen Wert.

Jedes Kindelement wird ein Listeneintrag, so bleibt das Grid für Nutzer von Screenreadern eine Liste (mit der Ausnahme von Safari mit VoiceOver, die Kapitel 4 behandelt).

### Table

Die Tabelle aus Kapitel 4 hat Spalten mit Überschriften, Sortierung und Ausrichtung der Zahlen. Die Komponente ist generisch: Der Typ der Daten bestimmt die Spalten, und der Compiler prüft, dass es sie gibt.

```tsx
type Order = { id: string; customer: string; status: string; total: number };

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'total', header: 'Total', align: 'end' },
];
```

Der Schlüssel einer Spalte ist ein Feld von `Order`: Wenn du `key: 'totle'` schreibst, antwortet der Compiler, dass `"totle"` nicht zu `"customer" | "id" | "status" | "total"` gehört, und schlägt `"total"` vor.

Die Sortierung vergleicht Zahlen als Zahlen und Text auf Englisch mit der Option `numeric: true`:

```tsx
function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'en', { numeric: true });
}
```

Ohne `numeric: true` käme der Text "1100" vor "999", weil der Vergleich bei der ersten unterschiedlichen Ziffer aufhört. Der Fall ist häufig: Bestellnummern sind Zeichenketten, keine Zahlen. Die sortierte Überschrift erhält `aria-sort` mit `ascending` oder `descending`, und die anderen haben das Attribut nicht, wie in Kapitel 4: ARIA will es immer nur auf einer Spalte.

Die Beschriftung der Tabelle gibt dem Scrollbereich seinen Namen (`aria-labelledby`). Ihre `id` kommt aus `useId`, wie bei den Feldern: Zwei Tabellen auf derselben Seite nehmen sich nicht gegenseitig den Namen weg.

### ComboBox

Die Combobox ist die schwierigste Komponente des Buches. In Kapitel 4 war sie ein Skript mit etwa 260 Zeilen, in dem Tastatur, Zustand des Feldes und Chips von Hand verwaltet wurden. In React wird der Zustand deklariert, und das Verhalten folgt aus dem Zustand:

```tsx
const [query, setQuery] = useState(() => labelOf(options, singleValue));
const [open, setOpen] = useState(false);
const [active, setActive] = useState(-1);
```

Die sichtbaren Optionen sind die, die den getippten Text enthalten. Man muss die Liste nicht von Hand aktualisieren: Sie ist eine Berechnung aus dem Zustand. Bei Mehrfachauswahl bleiben die schon gewählten Einträge in der Liste, mit `aria-selected="true"` und dem Häkchen, wie in Kapitel 4: Die Eingabetaste auf einem gewählten Eintrag entfernt ihn, und die Hervorhebung bleibt, wo sie ist.

![Die zwei Auswahlarten der Combobox: Bei Einzelauswahl ist der Wert eine Zeichenkette oder null, bei Mehrfachauswahl eine Liste von Zeichenketten mit den Chips](images/08-03-combo-modes.svg)

*Abbildung 8.3: die zwei Auswahlarten der Combobox, getrennt durch den Typ des Wertes.*

Die Combobox hat zwei Auswahlarten, und der Typ trennt sie. Bei Einzelauswahl ist der Wert eine Zeichenkette oder `null`, bei Mehrfachauswahl eine Liste:

```tsx
type SingleProps = {
  multiple?: false;
  value: string | null;
  onChange: (value: string | null) => void;
};

type MultipleProps = {
  multiple: true;
  value: string[];
  onChange: (values: string[]) => void;
};
```

Eine Liste an eine Combobox mit Einzelauswahl zu übergeben kompiliert nicht, und dasselbe gilt umgekehrt. Die Testdatei prüft das mit einem erwarteten Fehler.

Der Compiler prüft allerdings nicht die Beziehung zwischen Text und Wert, die zwei verschiedene Dinge sind. Der Text ist das, was der Benutzer sieht und tippt, "France"; der Wert ist das, was das Formular absendet, `fr`. Die Komponente hält beide an drei Stellen übereinstimmend:

- **Wenn der Benutzer tippt.** Wenn der Text nicht mehr die Beschriftung der Auswahl ist, zum Beispiel `Francex`, geht der Wert auf `null` zurück. Sonst würde das Formular `fr` absenden, während der Benutzer einen anderen Text sieht.
- **Wenn sich der Wert von außen ändert.** Wenn die Seite einen Anfangswert übergibt oder ihn mit Cancel leert, folgt der Text: Er zeigt "Italy" für `it` und leert sich bei `null`. Das Zurücksetzen des Formulars wird getrennt behandelt, weil der Wert schon `null` sein kann, wenn der Text nicht mehr zur Auswahl passt: Siehe "Zurücksetzen des Formulars" später in diesem Kapitel.
- **Wenn das Formular abgesendet wird.** Der Feldname (`name="country"`) steht nicht am Textfeld, sondern an einem versteckten Feld mit dem Wert. Das Formular erhält `country=fr`, nicht `country=France`.

Bei Mehrfachauswahl werden die Auswahlen zu Chips, und jeder Chip hat einen Button zum Entfernen mit `aria-label="Remove Italian"`. Ein verstecktes Feld pro Auswahl bringt den Wert ins Formular, mit demselben Feldnamen. Die Rücktaste in einem leeren Feld entfernt den letzten Chip.

Die Liste öffnet sich mit den Pfeiltasten oder beim Tippen, nicht wenn das Feld den Fokus erhält: Wer sich mit Tab durch das Formular bewegt, sieht nicht bei jedem Schritt Listen auf- und zugehen. Die Tasten sind die aus Kapitel 4, mit zwei Unterschieden: Während du tippst, ist der erste Eintrag schon hervorgehoben, also wählt ihn die Eingabetaste, ohne die Pfeiltasten zu verwenden, und bei Mehrfachauswahl bleibt der Filtertext nach der Auswahl stehen. Die Maus verhält sich wie bisher: Wenn sie über einer Option steht, wird diese hervorgehoben, ein Klick wählt sie.

Die Komponente akzeptiert auch `hint`, den Hinweistext, verknüpft mit `aria-describedby` wie bei `Input`, und eine `ref`, die das Textfeld erreicht.

### Wer die Fehler prüft

In Kapitel 4 prüfte die Combobox den Pflichtwert selbst, beim Absenden des Formulars. In React wandert die Prüfung auf die Seite: `required` setzt `aria-required`, aber über die Meldung entscheidet, wer die Komponente verwendet, und übergibt sie mit `error`. Der Grund ist, dass es in React nur ein Formular gibt. Würde jede Komponente für sich validieren, gäbe es auf der Seite mehrere Stellen, die entscheiden, ob das Formular abgesendet werden kann, und keine, die weiß, welches Feld als erstes fehlerhaft ist. Die Seite dagegen kennt sie alle: Sie prüft, zeigt die Meldungen und setzt den Fokus auf das erste falsche Feld, dank der `ref`.

![Drei Zustände der Combobox: geschlossen mit dem gewählten Wert, offen mit einem hervorgehobenen Eintrag, auf den das Feld verweist, und keine Ergebnisse, angesagt als Statusmeldung](images/08-04-combo-states.svg)

*Abbildung 8.4: drei Zustände der Combobox: geschlossen, offen mit hervorgehobenem Eintrag, keine Ergebnisse.*

Die Meldung für die leere Liste wird mit der Eigenschaft `emptyMessage` übergeben (Standard ist "No results."; die Beispielseite verwendet "No country found. Try the first few letters."). Sie steht in einem Bereich mit `role="status"`, der immer auf der Seite vorhanden ist und dessen Text sich ändert. Der Screenreader sagt sie an, wenn sie sich ändert, während ein Element, das aus dem Nichts erscheint, oft nicht vorgelesen wird.

### Selbst bauen oder wiederverwenden?

Die Combobox ist schwer gut zu schreiben: Tastatur, Ansagen für Screenreader, Positionierung der Liste, Fokusverwaltung. Es gibt Bibliotheken, die diese Arbeit erledigen, ohne einen Stil vorzugeben, zum Beispiel React Aria und Base UI (Radix, beliebt für andere Komponenten, hat keine Combobox). Das Buch verwendet sie nicht: Die Combobox ist von Hand geschrieben, weil das Buch den Vertrag zeigen will. In einem echten Projekt ist die richtige Wahl oft eine Verhaltensbibliothek unter den eigenen Komponenten. Der Stil bleibt der des Designsystems; die Bibliothek übernimmt das schwierige Verhalten. Diese Entscheidung muss mit dem Team getroffen und im README der Komponente festgehalten werden. Anhang F stellt sie an der Combobox auf die Probe.

## Die Beispielanwendung

Die Beispielanwendung ist die Seite "Customer area" (Kundenbereich). Sie dient zwei Zwecken: zu zeigen, wie die Komponenten aus `src/ui/` in einer echten Seite verwendet werden, und eine Testumgebung im Browser zu bieten für das, was der Compiler nicht sieht, etwa Tastatur und Screenreader.

### Wie sie aufgebaut ist

Vier Dateien bilden sie, alle in `design-system/chapter-08/`:

- `example-app/index.html`: eine leere Seite mit einem `div` `root` und dem Skript `main.tsx`. Die Sprache ist `en`.
- `example-app/main.tsx`: die ganze Logik der Seite, von den Daten bis zu den Komponenten, dazu das Formular.
- `vite.config.ts`: sagt Vite, dass die Wurzel `example-app/` ist, aktiviert React und Tailwind, verwendet Port 5173 und schreibt den Build nach `dist-app/`.
- `example-app/error-examples.tsx`: gehört nicht zur Seite. Es ist die Testdatei für den Compiler, die später in diesem Kapitel beschrieben wird.

Das Designsystem kommt mit einem einzigen Import herein, `import { Button, Card, ComboBox, Grid, Input, Table } from '../src'`. Der Einstiegspunkt `src/index.ts` exportiert die Komponenten, also kennt die Seite die internen Dateien nicht.

Die Stile kommen von zwei Stellen. `styles/app.css` lädt Tailwind für das Layout (`mx-auto`, `flex`, `gap-md`, `max-w-(--container-md)`), und `tokens/tokens.css` bringt die Variablen für Farben und Abstände. Jede Komponente importiert ihr eigenes CSS aus `components/`, also muss die Seite das nicht tun.

### Wie man sie startet

Aus dem Ordner `design-system/chapter-08/`:

```bash
npm install
npm run dev
```

Vite gibt die Adresse aus, normalerweise `http://localhost:5173/`. Der Port ist fest (`strictPort`): Ist er belegt, schlägt der Befehl fehl, statt den Port zu wechseln. Für den Produktions-Build gibt es `npm run build:app`, das nach `dist-app/` schreibt.

Die Texte der Beispielseite sind englisch, wie die ganze Codebasis dieser Ausgabe; das Kapitel zitiert sie deshalb so, wie sie auf dem Bildschirm stehen.

### Die Seite, von oben nach unten

- **Titel.** Ein `h1` "Customer area", die einzige Überschrift erster Ebene.
- **Card "Personal details" (Ebene 2).** Sie enthält das Profilformular. Ebene 2, weil sie ein Hauptabschnitt unter dem Titel ist.
- **Das Formular.** Vier Bedienelemente:
  1. **Email** (`Input`): ein Feld `type="email"`, mit dem Hinweis "We only write to you about your order." und einer Fehlermeldung, die erst nach einem Absendeversuch erscheint.
  2. **Country of residence** (`ComboBox` mit Einzelauswahl, Pflichtfeld): Italy, France, Germany, Spain. Tippen filtert die Liste; Eingabetaste oder Klick wählt; Esc schließt.
  3. **Languages spoken** (`ComboBox` mit Mehrfachauswahl): Die Auswahlen werden zu Chips mit dem Button "×" zum Entfernen. Die Rücktaste in einem leeren Feld entfernt den letzten.
  4. **Save** (primärer `Button`, `type="submit"`) und **Cancel** (sekundärer `Button`, `type="reset"`), der das Formular in den Anfangszustand zurückversetzt.
  5. Unter den Buttons der Bereich mit `role="status"`, der nach erfolgreichem Absenden "Details saved." meldet.
- **Cards "Open orders" und "Deletion" (Ebene 3)**, in einem `Grid`, das sie in anpassungsfähigen Spalten anordnet. Die zweite hat unter ihren Aktionen einen Button "Delete" mit `danger`, der hier nichts tut.
- **Tabelle "Orders this month".** Drei Zeilen (1042, 1043, 1044) mit den Spalten Order, Customer, Status und Total. Ein Klick auf eine Überschrift sortiert, der zweite Klick kehrt um. Die Spalte Total ist rechtsbündig und zeigt `249,00 €`, formatiert mit `Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })`, also im italienischen Format. Im Italienischen werden Tausender erst ab 10.000 getrennt: `1120,00 €`, aber `12.500,00 €`. Es lohnt sich nicht, die Formatierung von Hand zu schreiben.
- **Button "×"** unten, mit `iconOnly` und `aria-label="Close"`. Er tut nichts: Er zeigt die Regel des Typs.

### Wie der Zustand des Formulars funktioniert

Das Formular hält fünf Werte in React: `email`, `country`, `selectedLanguages`, `errors` und `saved`. Jedes Feld ist kontrolliert: Der Wert lebt in React, und die Komponente erhält ihn als Eigenschaft. Es wird kein `FormData` gelesen.

Wenn Save gedrückt wird, prüft die Funktion `submit`, dass die E-Mail-Adresse `@` enthält und das Land nicht `null` ist. Die Fehler kommen in `errors`, und der Fokus geht auf das erste falsche Feld, über die `ref` der Komponente:

```tsx
if (newErrors.email) emailRef.current?.focus();
else if (newErrors.country) countryRef.current?.focus();
```

Gibt es keine Fehler, wird `saved` zu `true`. Der Statusbereich ist immer auf der Seite, leer, und nur der Text ändert sich:

```tsx
<p role="status">{saved ? 'Details saved.' : ''}</p>
```

`{saved && <p role="status">Details saved.</p>}` zu schreiben wäre kürzer, aber das Element würde aus dem Nichts erscheinen, und viele Screenreader lesen es nicht vor. Es ist dieselbe Regel wie bei der Meldung "No country found". Jede spätere Änderung an den Feldern löscht die Meldung, die sonst von Daten spräche, die inzwischen anders sind.

Cancel ist ein `type="reset"`. Das native Zurücksetzen genügt aber nicht: Die kontrollierten Felder leben in React, und der Browser weiß nicht, wie er sie an den Anfang zurückbringt. Das Formular hört auf das Ereignis `reset` und setzt alle Werte auf den Anfangszustand zurück, Fehler eingeschlossen.

Die Prüfung erfolgt von Hand. Das Formular hat `noValidate`, also zeigt der Browser keine eigenen Meldungen: Die sichtbaren gehören zum Designsystem, mit `aria-invalid` und `aria-describedby`, verknüpft mit dem Feld.

### Zurücksetzen des Formulars

Die Seite stellt ihre Werte zurück, aber ein Teil des Zustands gehört nicht der Seite: Der in die Combobox getippte Text lebt in der Komponente, und weder der Browser noch die Seite erreichen ihn. Deshalb hört auch die Komponente auf das Ereignis `reset` ihres Formulars. Wenn es eintrifft, leert sie den Text, schließt die Liste und entfernt die Auswahl, falls es eine gibt: `null` bei Einzelauswahl, eine leere Liste bei Mehrfachauswahl.

```tsx
// The listener is attached again on every render, so it always reads the current values.
useEffect(() => {
  const form = inputRef.current?.form;
  if (!form) return;
  function onReset() {
    setQuery('');
    close();
    if (props.multiple === true) {
      if (props.value.length > 0) props.onChange([]);
    } else if (props.value !== null) {
      props.onChange(null);
    }
  }
  form.addEventListener('reset', onReset);
  return () => form.removeEventListener('reset', onReset);
});
```

Der Effekt hat keine Liste von Abhängigkeiten, und das ist eine bewusste Ausnahme, kein Muster zum Kopieren: Er wird bei jedem Rendern neu angehängt, damit `onReset` immer den aktuellen Wert und `onChange` liest. React 19.2 hat `useEffectEvent` für denselben Zweck; das System verwendet es nicht, weil es von allen, die das System verwenden, mindestens diese Version verlangen würde. Der Listener hängt am Formular, nicht am Button, weil das Zurücksetzen vom Formular kommt. Das Feld hat zwei Refs: die der Seite, die mit `ref` kommt, und die interne, mit der das Formular erreicht wird. Die Komponente vereint sie in einer einzigen Funktion, `setInputRef`.

Um es im Browser auszuprobieren, schließe die Liste zuerst mit Esc. Solange sie offen ist, liegt die Liste über dem Teil der Seite unter dem Feld (Kapitel 4), Buttons eingeschlossen: Bei Mehrfachauswahl bleibt sie nach jeder Auswahl offen, und ein Klick dorthin, wo Cancel steht, trifft die Option, die ihn verdeckt, und diese wird gewählt oder entfernt. Das ist kein Fehler des Zurücksetzens. Es ist aber eine Wirkung der überlagernden Liste, die man kennen sollte.

### Was jede Komponente zeigt

- **Input.** Die `id` kommt aus `useId`. Hinweistext und Fehler sind mit `aria-describedby` mit dem Feld verknüpft, und bei einem Fehler erscheint `aria-invalid="true"`.
- **ComboBox.** Der Typ entscheidet zwischen Einzel- und Mehrfachauswahl. Mit `multiple` ist der Wert eine Liste, und die Komponente schreibt für jede Auswahl ein verstecktes Feld `name="languages"`. Bei Einzelauswahl ist der Wert eine Zeichenkette oder `null`, und ein einziges verstecktes Feld `name="country"` trägt den Wert. In beiden Fällen erhält das Formular die Werte, nicht die Beschriftungen.
- **Table.** Die Spalten sind typisiert (`key: keyof Order`): `key: 'totle'` kompiliert nicht. Der Vergleich ist numerisch für Zahlen und englisch für Text, wobei Ziffern als Zahlen gelesen werden.

### Die Datei mit den erwarteten Fehlern

`example-app/error-examples.tsx` enthält drei falsche Verwendungen, jede mit `@ts-expect-error` davor:

- `variant="tertiary"` am Button;
- `<Button iconOnly>` ohne `aria-label`;
- eine `ComboBox` mit Einzelauswahl und `value={['it']}`.

`npm run typecheck` läuft nur durch, wenn jede davon einen Fehler erzeugt. Würde eine keinen mehr erzeugen, wäre das `@ts-expect-error` unbenutzt, und die Prüfung schlüge fehl. Die Datei wird nie ausgeführt.

### Was im Browser zu prüfen ist

Probiere bei laufendem Server diese Verhaltensweisen aus:

- der Fokus auf "Country of residence" öffnet die Liste nicht; die Pfeiltaste nach unten schon;
- Combobox mit Einzelauswahl: "fr" tippen, Eingabetaste, Text "France", Liste geschlossen und `country=fr` im Formular;
- den Text nach der Auswahl zu ändern löscht den Wert, und Save meldet "Choose a country from the list.", mit dem Fokus auf dem Feld;
- "zz" zu tippen zeigt "No country found";
- Mehrfachauswahl: Die Eingabetaste auf "Italian" erzeugt den Chip und das versteckte Feld `languages=it`, der Eintrag bleibt mit `aria-selected="true"` in der Liste, eine zweite Eingabetaste entfernt ihn; die Rücktaste in einem leeren Feld entfernt den letzten Chip;
- leere E-Mail-Adresse: "Enter a valid email address." mit `aria-invalid="true"` und dem Fokus auf dem E-Mail-Feld;
- Cancel leert E-Mail, Land, Sprachen und Fehler, auch wenn das Land getippt, aber nicht gewählt wurde;
- Sortierung nach Total: 38,50 €, 249,00 €, 1120,00 €, mit `aria-sort="ascending"`.

Delete und Close tun nichts: Sie sind da, um die Variante `danger` und die Regel des Buttons nur mit Symbol zu zeigen.

## Dokumentation

Jede Komponente hat weiterhin ihre `README.md`, wie in den vorigen Kapiteln. Was bleibt von Hand geschrieben, und was sagen die Typen schon?

- **Im README:** wann die Komponente zu verwenden ist, was man nicht tun soll, wie sie sich mit der Tastatur verhält, die Nutzungsregeln, die der Typ nicht ausdrücken kann (zum Beispiel "nur eine primäre Aktion pro Ansicht").
- **In den Typen:** welche Varianten es gibt, welche Eigenschaften Pflicht sind, welche Kombinationen nicht kompilieren. Ein README, das die Varianten auflistet, kann vom Code abweichen; der Typ nicht, weil der Compiler ihn prüft.

Deshalb beschreibt das README die Verwendung der Komponente, also das, was der Typ nicht sagt, und überlässt die Liste der erlaubten Eigenschaften dem Typ `ButtonProps`.

## Regeln für die KI

Die Regeln kommen in `CLAUDE.md`:

- importiere die Komponenten aus `src/`, schreibe sie nicht im Code einer Seite neu;
- füge einer Komponente keine Eigenschaft hinzu, ohne zu fragen: Es ist eine Änderung am Vertrag des Systems;
- verwende für eine neue Oberfläche die vorhandenen Komponenten und melde, was fehlt;
- der Typ ist die Quelle: Wenn der Assistent eine Variante übergeben will, die der Typ nicht erlaubt, soll er sie nicht dem Typ hinzufügen, sondern fragen.

Der Beispiel-Prompt ändert sich entsprechend:

> Erstelle eine Registrierungsansicht in `example-app/`. Verwende die Komponenten aus `src/` (`Input`, `ComboBox`, `Button`). Schreibe die Komponenten nicht neu und füge keine Eigenschaften hinzu: Wenn etwas fehlt, sag es mir.

Der Punkt ist derselbe wie in Kapitel 7: nicht "mach es schön", sondern "verwende, was wir haben". Ein Assistent, der die Combobox neu schreibt, bekommt eine Combobox, die richtig aussieht und die Tastaturtests nicht besteht.

## Das Repository nach diesem Kapitel

```text
design-system/chapter-08/
├── package.json          # scripts: dev, build:app, typecheck, check, plus those of chapters 6 and 7
├── tsconfig.json         # JSX, Vite types, strict checking
├── vite.config.ts        # root example-app/, React and Tailwind plugins
├── src/
│   ├── index.ts          # entry point of the design system
│   └── ui/               # Button, Input, Card, Grid, Table, ComboBox in TSX
├── .gitignore            # excludes node_modules/, dist/, and dist-app/
├── example-app/
│   ├── index.html
│   ├── main.tsx          # example application
│   └── error-examples.tsx # expected compiler errors
├── components/           # CSS and HTML of chapters 3 and 4, unchanged and used by the components
├── examples/             # HTML pages with Tailwind from chapter 7
├── styles/               # Tailwind, as in chapter 7
├── tokens/               # generated tokens, as in chapter 6
├── dist/                 # CSS built by build:css, not in the repository
└── dist-app/             # build of the application, not in the repository
```

Die CSS-Dateien der Komponenten bleiben in `components/`. Die React-Komponenten importieren sie, also ändert sich das visuelle Verhalten gegenüber den vorigen Kapiteln nicht: Es ändert sich nur die Art, wie sie verwendet werden.

In `package.json` sind `react` und `react-dom` Entwicklungsabhängigkeiten: Hier dienen sie nur dazu, die Beispielanwendung auszuführen. Wenn das Designsystem ein Paket wird, das man in anderen Anwendungen installiert, wandern sie in die `peerDependencies`. So bringt die Anwendung, die es verwendet, ihre eigene Kopie von React mit, und es landen nicht zwei Kopien auf derselben Seite.

Die Klassenprüfung aus Kapitel 7 liest jetzt auch `src/` und `example-app/`, und `npm run lint:css` baut zuerst das CSS. Sie prüft die Klassen, die vollständig in einem Attribut stehen, wie `className="mx-auto flex gap-md"`: Dort wird eine falsche Klasse gemeldet wie in einer HTML-Seite. Sie prüft keine im Code zusammengesetzten Klassen, wie das Array des Buttons ``['button', `button--${variant}`, className]`` oder die Werte einer Zuordnung: Dafür bleiben der Typ, der die Varianten begrenzt, und das Review.

## Ausprobieren

Öffne ein Terminal im Ordner `design-system/chapter-08/`.

1. Führe `npm install` aus, dann `npm run check`. Es muss durchlaufen: Token, CSS, Klassen, Typen und der Build der Anwendung. Mit neueren npm-Versionen kann die Installation warnen, dass das Installationsskript von `@parcel/watcher` nicht freigegeben ist: Es ist eine Warnung, und die Befehle des Buches funktionieren trotzdem.
2. Führe `npm run dev` aus und öffne die Seite, die im Terminal angezeigt wird.
3. Drücke "Save" bei leeren Feldern: Die zwei Fehlermeldungen müssen erscheinen, und der Fokus muss auf das E-Mail-Feld gehen.
4. Tippe im Feld "Country of residence" `fr`, drücke die Pfeiltaste nach unten und die Eingabetaste. Das Feld muss "France" zeigen, und die Liste muss sich schließen.
5. Tippe einen weiteren Buchstaben. Drücke Esc, gib eine gültige E-Mail-Adresse ein und drücke "Save": Das Formular muss "Choose a country from the list." melden, mit dem Fokus auf dem Land.
6. Drücke im Feld "Languages spoken" die Pfeiltaste nach unten und die Eingabetaste: Ein Chip mit der Sprache muss erscheinen, und der Eintrag muss mit dem Häkchen in der Liste bleiben. Drücke erneut die Eingabetaste: Der Chip muss verschwinden.
7. Drücke Esc, um die Liste der Sprachen zu schließen, dann "Cancel": E-Mail, Land und Sprachen müssen wieder leer sein. Wiederhole den Test, nachdem du "Francex" in das Land getippt hast, ohne zu wählen: Der Text muss trotzdem verschwinden.
8. Klicke auf die Überschrift "Total" der Tabelle: Die Zeilen müssen aufsteigend sortiert werden, und die Überschrift muss `aria-sort="ascending"` angeben.
9. Entferne in `example-app/error-examples.tsx` ein `@ts-expect-error` und führe dann `npm run typecheck` aus. Es muss fehlschlagen und auf die Zeile zeigen, jetzt ohne Markierung, mit ihrem Typfehler.

## Häufige Fragen

**Muss das Designsystem in React sein?** Nein. Es muss ein Vertrag sein: Varianten, Zustände, Barrierefreiheit. Das Buch verwendet React aus den am Anfang des Kapitels genannten Gründen, aber der Vertrag aus Kapitel 3 gilt auch in Vue oder in Web Components.

**Warum Typen und nicht nur Tests?** Tests prüfen die Fälle, an die jemand beim Schreiben gedacht hat. Typen prüfen jede Verwendung, auch die, die niemand vorhergesehen hat, und das, bevor der Code läuft. Tests bleiben nützlich für das Verhalten, Typen für den Vertrag.

**Kann ich eine Komponentenbibliothek verwenden, statt sie zu schreiben?** Ja, mit derselben Vorsicht wie in Kapitel 1: Eine Bibliothek gibt einen Stil vor, und den Stil muss das Designsystem entscheiden. Für das schwierige Verhalten, wie bei der Combobox, ist eine Bibliothek ohne Stil oft die beste Wahl. Das muss mit dem Team entschieden und dokumentiert werden.

**Was passiert, wenn eine Komponente ihre Eigenschaften ändert?** Der Typ ändert sich, und der Compiler meldet alle Verwendungen, die angepasst werden müssen. Das ist der Hauptvorteil dieses Kapitels: Eine Änderung am Vertrag breitet sich nicht unbemerkt aus.

## Zusammenfassung

- Eine React-Komponente ist eine Funktion mit Eigenschaften: Der Standardwert von `type`, die Klassen und die Verknüpfung von Beschriftung, Hinweistext und Fehler stecken in ihr, nicht in der Seite, die sie verwendet.
- Varianten sind Typen: Eine erfundene Variante kompiliert nicht.
- Regeln der Barrierefreiheit werden zu Typen, wo es möglich ist: Pflicht-`aria-label` beim Button nur mit Symbol, der Wert der Combobox mit Einzel- oder Mehrfachauswahl.
- Schwieriges Verhalten, wie das der Combobox, muss im Browser getestet werden: Der Compiler sieht die Tastatur nicht.
- Die Beispielanwendung importiert die Komponenten aus `src/` und kopiert sie nicht.

Im nächsten Kapitel werden die Komponenten mit Storybook isoliert dokumentiert und getestet.

## Häufige Fehler

**Eine Variante, die der Typ nicht kennt.** `variant="tertiary"` kompiliert nicht. Wenn der Assistent sie in die Seite schreibt, meldet der Compiler sie. Man fügt dem Typ keine Variante hinzu, ohne zu fragen.

**Ein Button nur mit Symbol ohne `aria-label`.** Mit `iconOnly` kompiliert er nicht. Ohne `iconOnly` kann die Komponente nicht wissen, dass der Text fehlt: Wer den Button verwendet, muss es angeben.

**Von Hand geschriebene ids in den Feldern.** `id="email"`, an zwei Stellen der Seite wiederholt, macht `aria-describedby` kaputt. Die Komponente verwendet `useId`.

**Ein Wert, der nicht zum Text passt.** In der Combobox mit Einzelauswahl muss der Wert gelöscht werden, wenn sich der Text ändert, und der Text muss aktualisiert werden, wenn sich der Wert von außen ändert. In der Komponente erledigen das der Handler des Feldes und der Vergleich mit dem vorigen Wert, aber wer eine neue Combobox schreibt, muss daran denken.

**Eine Statusmeldung, die aus dem Nichts erscheint.** `{saved && <p role="status">…</p>}` erzeugt den Bereich zusammen mit der Meldung, und der Screenreader liest ihn oft nicht vor. Der Bereich muss immer geschrieben werden, und nur der Text ändert sich.

**Ein Feld ohne `ref`.** Eine Komponente, die keine `ref` akzeptiert, hindert die Seite daran, den Fokus auf den ersten Fehler zu setzen. Deshalb akzeptieren `Input` und `ComboBox` sie.

**Eine Liste von Optionen, die sich bei jedem Rendern ändert.** `options={[...]}`, in der Komponente geschrieben, erzeugt bei jedem Rendern ein neues Array. Die Komponente leidet nicht darunter, aber bei langen Listen definiert man es besser außerhalb der Funktion.

**Die Komponente in der Seite neu schreiben.** Eine in die Seite kopierte Combobox weicht beim ersten Fix vom System ab. Man hätte die Komponente importieren sollen.

## Kontrollfragen

- [ ] `npm run check` läuft durch: Token, CSS, Klassen, Typen und Build.
- [ ] `error-examples.tsx` hat drei `@ts-expect-error`, und wenn man eines entfernt, schlägt der Typecheck fehl.
- [ ] Die Combobox mit Einzelauswahl löscht den Wert, wenn sich der Text ändert, zeigt den Wert, den sie von der Seite erhält, und sendet den Wert ab, nicht die Beschriftung.
- [ ] Bei Mehrfachauswahl haben die gewählten Einträge `aria-selected="true"`, die Eingabetaste entfernt sie, und die Rücktaste in einem leeren Feld entfernt den letzten Chip.
- [ ] Nach einem Absenden mit Fehlern liegt der Fokus auf dem ersten falschen Feld.
- [ ] "Details saved." erscheint in einem Bereich mit `role="status"`, der schon auf der Seite vorhanden ist.
- [ ] Die Tabelle sortiert Zahlen als Zahlen, und `aria-sort` folgt dem Zustand.
- [ ] Keine Komponente ist in die Beispielanwendung kopiert: Alle kommen aus `src/`.

## Übung

Füge der `ComboBox` die Navigation mit Pos1 und Ende hinzu, die zur ersten und zur letzten sichtbaren Option springt. Dann:

1. schreibe die Änderung am Tastatur-Handler in `src/ui/ComboBox.tsx`;
2. prüfe mit `npm run typecheck`, dass sich der Typ nicht ändert;
3. prüfe die zwei Fälle im Browser: Bei offener Liste setzen Pos1 und Ende die Hervorhebung auf die erste und die letzte Option; bei geschlossener Liste tun sie nichts Besonderes, und der Cursor springt an den Anfang oder das Ende des Textes, wie in jedem Feld.

Das ARIA-Referenzmuster lässt die Wahl bei offener Liste frei: Pos1 kann den Cursor auch an den Anfang des Textes zurückbringen. Wie auch immer du dich entscheidest, halte es im README der Komponente fest.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *React Aria Components, ComboBox* (Adobe), `https://react-aria.adobe.com/ComboBox`.
- *Base UI, Combobox* (Base UI), `https://base-ui.com/react/components/combobox`.
- *Radix UI* (npm), `https://www.npmjs.com/package/radix-ui`.
