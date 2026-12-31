<!--
Niveau: Fortgeschritten
Abhängigkeiten: Kapitel 8 und 9
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Kapitel 10: Übersetzungen und Lokalisierung

**Niveau: Fortgeschritten.** Am Ende dieses Kapitels weißt du, wie du die Texte mit Schlüsseln und Wörterbüchern aus dem Code holst, wie du Plurale und Formate behandelst und wie du die fehlenden Schlüssel unter deiner Kontrolle mit KI übersetzt.

Eine Enterprise-Anwendung spricht fast immer mehrere Sprachen. Übersetzen heißt nicht nur, Wörter zu ersetzen: Es ändern sich die Länge der Texte, die Plurale, die Formate von Datum und Zahlen und manchmal die Leserichtung. Dieses Kapitel bereitet das Designsystem auf all das vor und automatisiert die Übersetzungen mit KI.

Version des Designsystems: `design-system/chapter-10/`.

## Übersetzen und lokalisieren

Drei Wörter werden verwendet, als wären sie dasselbe, und sie sind es nicht:

- **Internationalisierung**: den Code so vorbereiten, dass er mehrere Sprachen sprechen kann. Man kürzt sie mit **i18n** ab: das *i*, die 18 Buchstaben in der Mitte des englischen Wortes *internationalization*, das *n*. Das ist Arbeit für Entwickler, und sie wird einmal gemacht: Sie betrifft die Struktur, nicht die Wörter.
- **Lokalisierung** (**l10n**, von *localization*): das Produkt an einen Markt anpassen. Dazu gehört die Übersetzung, aber auch Währungen, Formate, Maßeinheiten, die Rechtstexte des jeweiligen Landes sowie Bilder und Farben, die anderswo etwas anderes bedeuten.
- **Übersetzung**: die vorhandenen Sätze in einer anderen Sprache schreiben. Sie ist der sichtbarste Teil und der am wenigsten riskante, wenn die Struktur gut vorbereitet wurde.

Die Reihenfolge zählt. Ohne Internationalisierung ist jede Lokalisierung eine Kopie des Codes. Mit gut gemachter Internationalisierung heißt eine Sprache hinzufügen, eine Datei hinzufügen.

### Was i18n umfasst

Internationalisieren heißt nicht nur "die Texte aus dem Code holen". Es sind sechs Dinge, und dieses Kapitel berührt alle:

1. **Die Texte**: raus aus dem Code, in eine Datei pro Sprache.
2. **Variablen und Plurale**: "1 Bestellung" und "3 Bestellungen" sind derselbe Satz, mit Regeln, die sich von Sprache zu Sprache ändern.
3. **Formate**: Datum, Zahlen, Währungen, Einheiten. `13/12/2026` in Italien ist `12/13/2026` in den Vereinigten Staaten.
4. **Sortierung und Suche**: Die alphabetische Reihenfolge ist nicht überall gleich.
5. **Platz**: Übersetzte Texte sind länger oder kürzer, und das Layout muss halten.
6. **Richtung**: Manche Sprachen liest man von rechts nach links.

### Eine Sprache hat einen Code

Jede Sprache wird mit einem Standardcode angegeben, demselben wie beim HTML-Attribut `lang` (der Standard heißt BCP 47). Der Code hat einen Pflichtteil und einen optionalen Teil:

- `it`, `en`, `de`: nur die Sprache.
- `it-CH`, `en-GB`, `de-CH`: die Sprache und das Land. Das Land ändert die Wörter nicht oder nur wenig, aber es ändert die Formate: Derselbe Betrag in Euro ist `1.120,00 €` in `de` und `EUR 1'120.00` in `de-CH` (mit dem Apostroph der Tastatur in den neueren Unicode-Daten, mit dem typografischen `’` in den älteren: Kapitel 11 erzählt von dieser Änderung); dasselbe Datum ist `13/12/26` in `it` und `12/13/26` in `en-US`.

Das Paar aus Sprache und Land heißt ***Locale***. Das ist das Wort, dem du in jeder Bibliothek begegnest: `locale="it"`, `lng: 'de'`. Dieses Kapitel verwendet fünf Codes ohne Land, `en`, `it`, `de`, `es` und `fr`: Sie reichen, solange das Produkt nicht zum Beispiel Deutschland von der Schweiz unterscheiden muss.

### Die Teile eines i18n-Systems

Alle Internationalisierungssysteme, vom kleinsten bis zur vollständigsten Bibliothek, haben dieselben vier Teile:

![Die vier Teile: aktuelle Sprache, Nachrichtenkatalog, Übersetzungsfunktion, Format. Darunter der Name jedes Teils im Repository, in i18next und in react-intl](images/10-01-i18n-system-pieces.svg)

*Abbildung 10.1: die vier Teile jedes i18n-Systems, mit ihren Namen im Repository, in i18next und in react-intl.*

- **Die aktuelle Sprache.** Ein einziger Wert für die ganze Anwendung, den jede Komponente lesen kann. Woher er kommt, ist eine Produktentscheidung: die vom Benutzer gespeicherte Einstellung, dann die Sprache des Browsers (`navigator.languages`), dann eine Fallback-Sprache.
- **Der Nachrichtenkatalog.** Ein Wörterbuch pro Sprache: Jedem Schlüssel entspricht ein Text. Hier heißt er *Wörterbuch*; die Bibliotheken nennen ihn *messages*, *resources* oder *catalog*.
- **Die Übersetzungsfunktion.** Nach Konvention heißt sie `t()`. Sie erhält einen Schlüssel und die Variablen, sucht den Text im Wörterbuch der aktuellen Sprache und ersetzt die Variablen.
- **Das Format.** Die Regeln, die von der Sprache abhängen: welche Pluralform zu verwenden ist, wie man eine Zahl oder ein Datum schreibt. Sie werden nicht von Hand geschrieben: Der Browser liefert sie, mit der API `Intl`.

Zwei weitere Teile kommen dazu, wenn das Produkt wächst. Die **Fallback-Sprache**: Fehlt ein Schlüssel in `de-CH`, versucht das System `de`, dann die Ausgangssprache, statt eine Lücke zu zeigen. Und das **Laden bei Bedarf**: Bei zwanzig Sprachen schickt man nicht zwanzig Wörterbücher an den Browser, sondern nur das, das gebraucht wird.

### Designsystem und Anwendung

Das Designsystem deckt den Teil ab, der sich in jeder Ansicht wiederholt: die Komponenten, ihre Standardtexte, die Formate. Die Anwendung deckt die Produkttexte ab: "Bestellung versandt", "Die Zahlung wurde abgelehnt". Die Grenze zählt, weil sie entscheidet, wo jeder Text lebt.

Es lohnt sich, jetzt darüber nachzudenken, nicht erst, wenn das Produkt fertig ist. Hat das Produkt schon hundert Ansichten, muss man einen Text, der in einer Komponente steht, in hundert Dateien von Hand suchen. Eine Struktur mit Schlüsseln kostet am Anfang wenig und am Ende viel mehr, wenn man sie nachholen muss.

## Kein Text im Code: nur Schlüssel

In den vorigen Kapiteln standen die Texte in den Dateien: `<button>Save</button>`, `label="Email"`, `<p>Open orders: 3</p>`. Der Code kannte die Wörter. Um zu übersetzen, musstest du sie eins nach dem anderen finden.

Die Methode ist eine andere. Der Code kennt einen **Schlüssel** (*key*), einen Namen, der sagt, wofür der Text da ist. Die Texte stehen in einer eigenen Datei, eine pro Sprache:

![Links der im Code geschriebene Text; rechts der Schlüssel und drei Wörterbücher mit seiner Übersetzung](images/10-02-keys-outside-code.svg)

*Abbildung 10.2: Der Code kennt nur den Schlüssel; die Texte stehen in einem Wörterbuch pro Sprache, mit denselben Schlüsseln.*

Die englische Datei ist die Ausgangssprache: Sie ist die einzige, die eine Person von Hand schreibt. Die anderen Sprachen haben dieselben Schlüssel. In diesem Repository ist die Datei `src/i18n/messages.ts`:

```ts
export const en = {
  'action.save': 'Save',
  'field.email': 'Email',
  'orders.one': '{n} open order',
  'orders.other': '{n} open orders',
};

export type Messages = typeof en;

export const it: Dictionary = {
  'action.save': 'Salva',
  'field.email': 'Email',
  'orders.one': '{n} ordine aperto',
  'orders.other': '{n} ordini aperti',
};
```

Zwei Details zählen:

- **Der Name sagt die Rolle, nicht den Inhalt.** `action.save` bleibt gültig, auch wenn der Button morgen "Bestätigen" sagt. `button.save-now` altert mit dem Text. Es ist dasselbe Prinzip wie bei den Token aus Kapitel 2: `--color-action-primary` sagt, wofür er da ist, nicht welche Farbe er hat.
- **Der Typ schützt die Schlüssel.** `Messages` ist der Typ des englischen Wörterbuchs. Die anderen Wörterbücher werden mit dem Typ `Dictionary` deklariert, der auf den englischen Schlüsseln aufbaut: Fehlt ein Schlüssel oder hat ein Wörterbuch einen, den das Englische nicht hat, hält der Compiler an. Ein Schlüssel, der nicht existiert, kompiliert nicht, wie eine Variante von `Button`, die nicht existiert. In der echten Datei hat der Typ eine einzige Ausnahme, für die Plurale anderer Sprachen: Der Abschnitt über die Plurale erklärt sie.

Dieser Mechanismus ist von Hand geschrieben, in ein paar Dutzend Zeilen: ein Wörterbuch pro Sprache, eine Funktion `t()`, ein React-Kontext mit der aktuellen Sprache. Echte Anwendungen verwenden meist eine Bibliothek, und der Abschnitt "i18n-Bibliotheken" später in diesem Kapitel stellt sie vor und erklärt, warum hier keine hinzugefügt wurde.

Die Funktion `t()` ist das Herz des Mechanismus. Sie erhält einen Schlüssel und gibt den Text in der aktuellen Sprache zurück, mit ersetzten Variablen:

```ts
const { t } = useTranslator();
t('action.save');                       // "Save" in English, "Salva" in Italian
t('field.emailError');                  // "The @ is missing from the address." (or the translation)
```

Die aktuelle Sprache kommt vom `LanguageProvider`, der die Anwendung umschließt oder, in Storybook, jede Story:

```tsx
<LanguageProvider language="de">
  <App />
</LanguageProvider>
```

Die Komponente weiß nicht, welche Sprache sie spricht. Sie erhält den schon übersetzten Text, so wie sie heute `label` erhält.

Der Mechanismus des Repositorys hat keine Fallback-Sprache, und das ist kein Versehen: Der Typ `Dictionary` zwingt jede Sprache, alle Schlüssel zu haben, also ist ein fehlender Schlüssel ein Kompilierfehler und keine Lücke, die man zur Laufzeit der Anwendung füllen muss.

## i18n-Bibliotheken

Den Mechanismus von Hand zu schreiben hilft, ihn zu verstehen. In einem Produkt verwendet man fast immer eine Bibliothek, weil die schwierigen Fälle (zwanzig Sprachen, bei Bedarf geladene Wörterbücher, Sätze mit einem Link darin) schon gelöst sind. Die zwei verbreitetsten in der React-Welt sind i18next und FormatJS. Sie haben dieselben vier Teile wie in der vorigen Abbildung, mit anderen Namen und anderen Entscheidungen.

### i18next und react-i18next

**i18next** ist eine allgemeine JavaScript-Bibliothek: Sie weiß nichts von React und funktioniert auch auf einem Server oder in einer App ohne Framework. **react-i18next** ist das Teil, das sie mit React verbindet: Es liefert den Hook `useTranslation()` und rendert die Komponenten neu, wenn sich die Sprache ändert. Man installiert beide zusammen.

Die Konfiguration geschieht einmal, beim Start:

```ts
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

i18next.use(initReactI18next).init({
  lng: 'en',                 // current language
  fallbackLng: 'en',         // fallback language, if a key is missing
  keySeparator: false,       // our keys have a dot in the name
  interpolation: { escapeValue: false },   // React already protects from HTML
  resources: {
    en: { translation: { 'action.save': 'Save', orders_one: '{{count}} open order', orders_other: '{{count}} open orders' } },
    it: { translation: { 'action.save': 'Salva', orders_one: '{{count}} ordine aperto', orders_other: '{{count}} ordini aperti' } },
  },
});
```

Und in den Komponenten verwendet man sie so:

```tsx
import { useTranslation } from 'react-i18next';

function Summary({ n }: { n: number }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <p>{t('orders', { count: n })}</p>
      <Button onClick={() => i18n.changeLanguage('it')}>{t('action.save')}</Button>
    </>
  );
}
```

Was du wissen solltest:

- **Variablen schreibt man mit zwei geschweiften Klammern**, `{{count}}`, nicht mit einer.
- **Der Plural ist ein Suffix des Schlüssels.** Du fragst `t('orders', { count: 3 })` an, und die Bibliothek sucht `orders_one` oder `orders_other` und wählt nach denselben Regeln wie `Intl.PluralRules`. Das ist das Schema, das wir im Repository mit `.one` und `.other` übernommen haben.
- **Der Punkt in den Schlüsseln hat eine Bedeutung.** Für i18next bedeutet `action.save` "der Eintrag `save` im Objekt `action`". Sind die Schlüssel flach, wie die des Repositorys, schaltet man das mit `keySeparator: false` ab; sonst schreibt man das Wörterbuch als verschachtelte Objekte.
- **Namensräume** (*namespaces*) teilen das Wörterbuch in mehrere Dateien (`common`, `orders`, `invoices`), die nur dort geladen werden, wo man sie braucht.
- **Plugins** fügen die optionalen Teile hinzu: `i18next-browser-languagedetector` wählt die Anfangssprache aus dem Browser, `i18next-http-backend` lädt die Wörterbücher bei Bedarf herunter, `i18next-icu` liest Nachrichten im ICU-Format.
- **Die Komponente `Trans`** übersetzt Sätze, die Elemente enthalten, zum Beispiel einen Link mitten im Text, ohne sie in drei Schlüssel zu zerlegen.
- **Die Typen** verbindet man, indem man das Ausgangswörterbuch im Typ `CustomTypeOptions` der Bibliothek deklariert: Von da an kompiliert `t('action.svae')` nicht, wie mit dem Typ `MessageKey` des Repositorys.

Es ist die häufigste Wahl, wenn man Flexibilität braucht: viele Plugins, viele Frameworks, viel Dokumentation.

### FormatJS und react-intl

**FormatJS** ist eine Familie von Bibliotheken, die um die Standards herum gebaut ist: das ICU-Nachrichtenformat und die API `Intl`. **react-intl** ist ihr Teil für React.

Der wichtigste Unterschied ist das Nachrichtenformat. Mit FormatJS steht der Plural nicht in zwei Schlüsseln: Er steht im Text, in ICU-Syntax geschrieben.

```tsx
import { FormattedMessage, IntlProvider, useIntl } from 'react-intl';

const en = {
  'action.save': 'Save',
  'orders': '{n, plural, one {# open order} other {# open orders}}',
};

function Summary({ n }: { n: number }) {
  const intl = useIntl();
  return (
    <>
      <p><FormattedMessage id="orders" values={{ n }} /></p>
      <Button>{intl.formatMessage({ id: 'action.save' })}</Button>
    </>
  );
}

<IntlProvider locale="en" defaultLocale="en" messages={en}>
  <Summary n={3} />
</IntlProvider>
```

Was du wissen solltest:

- **`IntlProvider`** ist das Gegenstück zum `LanguageProvider` des Repositorys: Er erhält die *Locale* und das Wörterbuch dieser Sprache. Um die Sprache zu wechseln, änderst du die zwei Eigenschaften.
- **Zwei Wege zu übersetzen**: die Komponente `<FormattedMessage>` im JSX und die Funktion `intl.formatMessage()` dort, wo du einen String brauchst, zum Beispiel für ein `aria-label` oder für die Eigenschaft `label` eines `Input`.
- **Wer übersetzt, sieht den ganzen Satz.** Mit ICU stehen alle Pluralformen in einem einzigen Text: Wer ins Polnische übersetzt, fügt die Formen hinzu, die seine Sprache braucht, ohne den Code anzufassen.
- **Komponenten für die Formate**: `<FormattedNumber>`, `<FormattedDate>`, `<FormattedRelativeTime>` sind Hüllen um `Intl`.
- **Extraktion der Nachrichten.** Der Ausgangstext kann neben dem Schlüssel im Code stehen (`defaultMessage`), und ein Kommandozeilenwerkzeug extrahiert ihn in eine Datei für die Übersetzer. Das ist bequem, aber es ist das Gegenteil der Regel des Repositorys: Hier lebt der Text nur im Wörterbuch.

Es ist die natürliche Wahl, wenn die Übersetzungen über eine Agentur oder eine Übersetzungsplattform laufen: ICU ist das Format, das diese Werkzeuge kennen.

### Die anderen

- **Lingui**: ICU-Nachrichten wie FormatJS, aber im Code mit Makros geschrieben (`<Trans>Save</Trans>`) und in Kataloge extrahiert. Die Kataloge werden vor der Veröffentlichung kompiliert, und der Teil, der den Browser erreicht, ist klein.
- **Framework-Bibliotheken**: Wenn du Next.js verwendest, findest du `next-intl`, das zu diesen Konzepten die Adressen pro Sprache (`/en/orders`, `/de/bestellungen`) und die Übersetzung auf dem Server hinzufügt.
- **MessageFormat 2**: die neue Version des Unicode-Standards für Nachrichten, entworfen, um die ICU-Syntax zu ersetzen. Es gibt einen Vorschlag, ihn als `Intl.MessageFormat` in die Sprache zu bringen, aber die Browser bieten ihn noch nicht an. Vorerst muss man ihn kennen, nicht verwenden.

### Vergleich

| | Der Mechanismus des Repositorys | i18next + react-i18next | FormatJS (react-intl) |
|---|---|---|---|
| Variable | `{n}` | `{{count}}` | `{n}` |
| Plural | zwei Schlüssel: `orders.one`, `orders.other` | zwei Schlüssel: `orders_one`, `orders_other` | eine ICU-Nachricht |
| Wer die Form wählt | `Intl.PluralRules` | `Intl.PluralRules` | `Intl.PluralRules` |
| Aktuelle Sprache | `LanguageProvider` | `i18n.changeLanguage()` | `IntlProvider locale` |
| Übersetzung | `useTranslator()`: `t()` | `useTranslation()`: `t()` | `useIntl()`: `formatMessage()` |
| Fallback-Sprache | nein: fehlende Schlüssel kompilieren nicht | ja, `fallbackLng` | teilweise: `defaultMessage`, der neben dem Schlüssel geschriebene Ausgangstext |
| Wörterbücher bei Bedarf | nein | ja, mit einem Plugin | ja, die Anwendung lädt sie |
| Schlüssel durch Typen geprüft | ja, Typ `MessageKey` | ja, zu konfigurieren | ja, zu konfigurieren |
| Datum und Zahlen | `Intl` direkt | `Intl` direkt oder Formate in den Nachrichten | Komponenten und Funktionen auf `Intl` |

*Tabelle 10.1: der Mechanismus des Buches im Vergleich mit i18next und FormatJS.*

Die Zeile "Wer die Form wählt" ist die lehrreichste: Darunter verwenden alle den Browser. Die Bibliotheken enthalten die Regeln der Sprachen nicht; sie ordnen die Wörterbücher und rufen `Intl` auf.

### Warum hier keine Bibliothek, und wann man eine hinzufügt

Dieses Repository fügt keine hinzu, aus zwei Gründen. Regel 7 der `CLAUDE.md` verlangt für jede neue Abhängigkeit eine Bestätigung. Und bei fünf Sprachen und rund einem Dutzend Schlüsseln reicht der von Hand geschriebene Mechanismus, und er lässt sich auf einer Seite lesen.

Die Zeichen, dass es Zeit für eine Bibliothek ist:

- die Sprachen passen nicht mehr in eine Datei und müssen bei Bedarf geladen werden;
- du brauchst Sätze mit Elementen darin (ein Link, fetter Text);
- die Übersetzungen macht jemand außerhalb des Teams, mit eigenen Werkzeugen und Formaten;
- du brauchst eine Fallback-Sprache, weil die Übersetzungen nach dem Release ankommen.

Der Wechsel kostet wenig, wenn die Regeln dieses Kapitels befolgt wurden. Die Schlüssel bleiben dieselben, die Wörterbücher ändern sich wenig (die Klammern der Variablen, die Namen der Pluralschlüssel), und aus `useTranslator()` wird `useTranslation()` oder `useIntl()`. Die Komponenten des Designsystems ändern sich überhaupt nicht, weil sie schon übersetzte Texte erhalten: Das ist der Vorteil, die Übersetzung nicht in die Komponenten gesteckt zu haben.

## Texte in den Komponenten

Ein Designsystem hat eigene Texte, die nicht von der Seite kommen. Die `ComboBox` zeigt "No results.", wenn die Suche nichts findet. Die Chips mit den Auswahlen haben einen Button zum Entfernen mit der Beschriftung "Remove France", die Screenreader vorlesen. Auch die Werte von `aria-label` sind Texte und müssen genauso übersetzt werden wie der Rest.

Es gibt zwei Wege, mit diesen Texten umzugehen:

1. **Der Text kommt als Eigenschaft.** So machen es `Button` und `Input`: Beschriftung, Hinweistext und Fehler übergibt, wer die Komponente verwendet, schon übersetzt. Die Komponente ändert sich nicht, und dasselbe `Input` funktioniert in jeder Sprache.
2. **Das Designsystem bringt Standardnachrichten mit, die man überschreibt.** So macht es die `ComboBox`: Fehlt die Eigenschaft `emptyMessage`, erscheint der Standardtext. Bequem, aber der Standardtext steht auf Englisch in der Komponente. Ein Standardtext ist ein Text im Code, auch wenn er dafür gedacht ist, geändert zu werden.

Die `ComboBox` des Repositorys hat Texte, die in der Komponente stehen: die Standardnachricht "No results." und die Beschriftungen "Remove …" und "… selected". Das Repository lässt sie so, aus einem genauen Grund: Regel 10 der `CLAUDE.md` verbietet, Komponenten ohne Nachfrage Eigenschaften hinzuzufügen. Die richtige Aufgabe ist, das Problem zu melden und die Änderung vorzuschlagen, wie in der Übung aus Kapitel 9. Der Vorschlag lautet, die Beschriftungen als Eigenschaften zu übergeben, mit einem als solchen dokumentierten Standardwert in der Ausgangssprache, und die Schlüssel ins Wörterbuch aufzunehmen.

In den Storys von `Button` und `Input` sind die Texte dagegen schon Schlüssel. `Button.stories.tsx` schreibt nicht "Save": Es schreibt `messageKey: 'action.save'`, und eine kleine Hülle übersetzt den Schlüssel und gibt den Text an den `Button` weiter:

```tsx
function TranslatedButton({ messageKey, variant, disabled, iconOnly }: TranslatedArgs) {
  const { t } = useTranslator();
  if (iconOnly) {
    return (
      <Button variant={variant} disabled={disabled} iconOnly aria-label={t(messageKey)}>
        <span aria-hidden="true">×</span>
      </Button>
    );
  }
  return <Button variant={variant} disabled={disabled}>{t(messageKey)}</Button>;
}
```

Mit `iconOnly` wird der Schlüssel nicht zu sichtbarem Text, sondern zum `aria-label`: Der Name, den der Screenreader vorliest, ist übersetzt wie alles andere.

Dasselbe Schema gilt für `Input.stories.tsx`, mit Beschriftung, Hinweistext und Fehler. Die Komponenten `Button` und `Input` bleiben wie vorher: Sie erhalten nichts Neues.

Die Hülle hat einen Preis, und man sollte ihn nennen. In der Story-Datei ist `component` nicht mehr `Button`: Es ist `TranslatedButton`. Das Panel Controls zeigt deshalb die Argumente der Hülle, `messageKey` und ihr eigenes `iconOnly`, und nicht die echten Eigenschaften der Komponente, `children` und `iconOnly`. Wer die Story öffnet, um zu lernen, wie man `Button` verwendet, muss die Hülle lesen oder das README der Komponente. Das ist ein annehmbarer Kompromiss in einem Katalog, der dazu dient, die Sprachen zu prüfen; in einem Katalog, der vor allem als Dokumentation dient, wäre es besser, `component: Button` zu behalten und in der Funktion `render` der Story zu übersetzen.

Die Storys von `Card`, `Grid`, `Table` und `ComboBox` bleiben dagegen auf Englisch: Ihre Texte sind Beispieldaten (Kundennamen, Länder, Bestellstatus), und sie alle umzustellen hätte das Wörterbuch mit Schlüsseln gefüllt, die nichts Neues lehren. Mit der Auswahl auf Deutsch zeigen sie weiterhin "Recent orders" und "Edit". Das ist kein verstecktes Versehen: Regel 12 der `CLAUDE.md` verweist auf die Schuld `texts` in `docs/debts.md` (das Register der Schulden entsteht in Kapitel 18), die diese Dateien als noch nicht umgestellt aufführt, damit ein KI-Assistent weiß, dass die festen Texte, die er dort findet, kein Vorbild zum Kopieren sind.

Die Fehlermeldungen der Felder, schon in Kapitel 3 gesehen, sind genauso zu behandeln. "The @ is missing from the address." ist ein Produkttext, kein Text der Komponente: Die Komponente zeigt den Fehler, den sie erhält, und wer die Seite schreibt, wählt den Schlüssel, `field.emailError`, und die Übersetzung.

## Plurale, Variablen und Formate

### Keine Strings verketten

Der Text "You have 3 open orders" wird oft so geschrieben:

```ts
'You have ' + n + ' open orders'   // wrong
```

Das funktioniert im Englischen, aber nicht in anderen Sprachen. Im Deutschen steht das Verb oft am Satzende; im Japanischen ist die Wortstellung anders; im Polnischen ändern Substantive ihre Form mit der Zahl auf kompliziertere Weise als im Englischen. Ein Text mit einer Variablen muss als ein einziger Satz mit einem Platzhalter geschrieben werden:

```ts
'orders.other': '{n} open orders'
```

Der Code ersetzt `{n}`, und der Satz bleibt ganz: Wer übersetzt, kann die Variable dorthin stellen, wo die Sprache sie haben will.

### Plurale

Der Plural ist nicht "eins" oder "mehr als eins". Der Unicode-Standard hat sechs Kategorien: `zero`, `one`, `two`, `few`, `many`, `other`. Jede Sprache verwendet einige davon:

| Sprache | Kategorien | Beispiel |
|---|---|---|
| Englisch, Deutsch | `one`, `other` | 1 Bestellung, 3 Bestellungen |
| Italienisch | `one`, `many`, `other` | 1 ordine, 3 ordini; `many` nur für runde Millionen |
| Russisch, Polnisch | `one`, `few`, `many`, `other` | im Russischen ist 1 `one`, 3 `few`, 5 `many` |
| Arabisch | alle sechs | |
| Japanisch | nur `other` | kein Plural |

*Tabelle 10.2: Pluralkategorien in einigen Sprachen.*

`other` gibt es in jeder Sprache: Es ist die Ausweichform. Vorsicht mit den Namen: `one` bedeutet nicht "die Zahl 1". Im Russischen ist auch 21 `one`, und im Italienischen ist 0 `other` ("0 ordini", 0 Bestellungen). Braucht die Null einen anderen Satz, etwa "Keine offenen Bestellungen", ist das ein eigener Schlüssel, den die Seite mit `n === 0` wählt: Das entspricht `=0` im ICU-Nachrichtenformat.

Diese Regeln schreibt man nicht von Hand. Der Browser kennt sie, und man fragt sie mit `Intl.PluralRules` ab:

```ts
new Intl.PluralRules('it').select(1);   // "one"
new Intl.PluralRules('it').select(0);   // "other"
new Intl.PluralRules('ru').select(3);   // "few"
```

Das verbreitetste Format, um Nachrichten mit Pluralen zu schreiben, ist **ICU MessageFormat** (ICU steht für *International Components for Unicode*). Es setzt alle Formen in einen einzigen Text; `#` ist die Zahl, schon formatiert:

```text
{n, plural, one {# open order} other {# open orders}}
```

Dasselbe Format behandelt Auswahlen, die nicht von einer Zahl abhängen, mit `select`. Man verwendet es für das Geschlecht und allgemein für jeden Satz, der sich nach einem Wert ändert. Das Beispiel ist auf Italienisch, weil sich das deutsche "Willkommen" wie das englische "Welcome" nicht mit dem Geschlecht ändert: *Benvenuta* ist die weibliche Form, *Benvenuto* die männliche, und *Ti diamo il benvenuto* ("wir heißen dich willkommen") vermeidet die Wahl:

```text
{gender, select, female {Benvenuta} male {Benvenuto} other {Ti diamo il benvenuto}}
```

Auch hier gibt es `other`, und es ist Pflicht: Es ist der Text für den Fall, dass der Wert nicht bekannt ist. Oft ist die beste Lösung, den Satz so zu schreiben, dass das Geschlecht nicht gebraucht wird.

Im Repository ist das Format einfacher: zwei Schlüssel, `.one` und `.other`, und der Browser wählt die Form mit `Intl.PluralRules`. Es ist dieselbe Logik, mit weniger Syntax zum Lernen:

```ts
export function plural(base: PluralKey, n: number): string {
  const category = new Intl.PluralRules(language).select(n);   // 'one' or 'other'
  // ...chooses base.one or base.other and replaces {n}
}
```

Steht die Form, die der Browser verlangt, nicht im Wörterbuch, verwendet `plural()` die Form `.other`. Das passiert im Italienischen mit einer Million, die der Browser als `many` einstuft: Das Repository hat kein `orders.many`, und der italienische Text lautet "1.000.000 ordini aperti". Das ist annehmbar, nicht perfekt: Die Kategorie `many` gibt es gerade, weil sorgfältiges Italienisch "1.000.000 di ordini aperti" schreibt, mit einer Präposition vor dem Substantiv. Wer wirklich Zahlen dieser Größe hat, fügt dem italienischen Wörterbuch den Schlüssel `orders.many` hinzu.

Hier zeigt der Typ `Dictionary` eine Grenze. Das Russische braucht `orders.few` und `orders.many`, die das Englische nicht hat, und ein Typ, der "dieselben Schlüssel wie das Englische und keine anderen" verlangt, würde sie ablehnen. Deshalb hat der Typ in der echten Datei eine absichtlich geschriebene Ausnahme:

```ts
export type Messages = typeof en;   // the keys are decided by English

// All the English keys, required, plus the plural forms of other languages, optional.
export type Dictionary = Messages & { [K in `${PluralBase}.${'zero' | 'two' | 'few' | 'many'}`]?: string };
```

`PluralBase` ist die Liste der Namen, die eine Form `.other` haben: heute nur `orders`. Ein russisches Wörterbuch kann also `orders.few` und `orders.many` haben, aber keinen beliebigen weiteren Schlüssel. Der Code von `plural()` ändert sich nicht, und das Prüfskript vergleicht die Variablen dieser Formen mit denen von `orders.other`.

### Datum, Zahlen, Währungen

Datum und Zahlen schreibt man nicht von Hand: Man formatiert sie mit **`Intl`**. Das ist die Internationalisierungs-API der Sprache JavaScript: Sie ist schon im Browser und in Node, man muss nichts installieren. Die Daten, die sie verwendet (Monatsnamen, Trennzeichen, Währungssymbole, Pluralregeln), kommen aus einem öffentlichen Archiv, das das Unicode-Konsortium pflegt, dem CLDR, demselben, das die Betriebssysteme verwenden. Deshalb ist das Format, das sie erzeugt, das, das der Benutzer im Rest seines Computers sieht.

Man verwendet sie immer auf dieselbe Weise: Man erzeugt einen Formatierer mit der Sprache und den Optionen und übergibt ihm dann den Wert.

```ts
new Intl.DateTimeFormat('de', { dateStyle: 'long' }).format(date);                 // "13. Dezember 2026"
new Intl.NumberFormat('it', { style: 'currency', currency: 'EUR' }).format(1120);  // "1120,00 €"
new Intl.NumberFormat('de', { style: 'currency', currency: 'EUR' }).format(1120);  // "1.120,00 €"
new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(1120); // "€1,120.00"
```

Währung und Sprache sind zwei getrennte Dinge: Der Betrag bleibt in Euro, es ändert sich, wie man ihn schreibt. Und die Details überraschen: Im Italienischen erscheint das Tausendertrennzeichen erst ab 10.000, wie ein Kommentar in der Beispielanwendung festhält. Das sind Regeln, die man von Hand falsch macht.

Die verfügbaren Formatierer:

| Formatierer | Was er tut | Beispiel auf Deutsch |
|---|---|---|
| `Intl.DateTimeFormat` | Datum und Uhrzeit | `13. Dezember 2026` |
| `Intl.NumberFormat` | Zahlen, Währungen, Prozente, Einheiten | `12,5 km` |
| `Intl.PluralRules` | Pluralkategorie | `one`, `other` |
| `Intl.RelativeTimeFormat` | relative Zeit | `gestern`, `in 3 Tagen` |
| `Intl.ListFormat` | Aufzählungen in einem Satz | `Italien, Frankreich und Deutschland` |
| `Intl.Collator` | Vergleich für die alphabetische Reihenfolge | |
| `Intl.DisplayNames` | Namen von Sprachen, Ländern und Währungen | `Deutsch` für `de` |
| `Intl.Segmenter` | Zerlegung des Textes in Wörter und Zeichen | |

*Tabelle 10.3: Formatierer von `Intl` mit einem Beispiel auf Deutsch.*

`Intl.ListFormat` verdient Aufmerksamkeit: Die Kommas und das abschließende "und" sind Texte, und sie von Hand mit `join(', ')` zu schreiben ist eine weitere Form der Verkettung.

Die Story `Translations/Formats` zeigt die drei Dinge in der gewählten Sprache: den Plural, das Datum und den Betrag. Mit `n` auf 1 zeigt sie "1 open order", mit 3 "3 open orders", mit 0 die Form `other`. Die Trennzeichen ändern sich von einer Sprache zur anderen, und der Browser entscheidet sie, nicht der Code des Repositorys.

### Sortierung und Suche

Auch die alphabetische Reihenfolge hängt von der Sprache ab. Im Schwedischen kommt *ä* nach *z*: "apple, zebra, äpple". Im Deutschen wird *ä* zusammen mit *a* sortiert: "apple, äpple, zebra". Die Suche hat dasselbe Problem: Wer "Muller" tippt, erwartet "Müller" zu finden, und `Intl.Collator` mit der Option `sensitivity: 'base'` vergleicht ohne Rücksicht auf Akzente und Groß- und Kleinschreibung. Um eine Liste zu sortieren, verwendet man `localeCompare` mit der aktuellen Sprache oder `Intl.Collator(language)`, wenn es viele Vergleiche gibt. Die Tabelle des Repositorys sortiert mit `localeCompare`, aber die Sprache ist fest: `'en'`, in der Komponente geschrieben. Das ist ein im Code versteckter Text, wie die Beschriftungen der Combobox, und wer die Tabelle auf Deutsch verwendet, sortiert nach englischen Regeln. Auch das läuft über den Kontext der Sprache und muss mit derselben Methode korrigiert werden.

## Die Oberfläche, die sich anpasst

### Texte werden länger

Derselbe Satz hat in verschiedenen Sprachen verschiedene Längen. Deutsch und Französisch übertreffen das Englische oft um 20 oder 30 Prozent, und das Deutsche kann die Länge eines zusammengesetzten Wortes verdoppeln. Eine feste Breite zerbricht das Layout in der längsten Sprache:

![Buttons mit fester Breite, deren Text auf Deutsch über den Rand läuft, und Buttons mit flexibler Breite, die sich dem Text anpassen](images/10-03-text-length-three-languages.svg)

*Abbildung 10.3: Mit fester Breite läuft der deutsche Text über den Button hinaus; mit flexibler Breite folgt der Button dem Text.*

Die praktische Regel lautet: Das Layout wird für den längsten Text entworfen, nicht für den eigenen. Buttons wachsen mit dem Text, bis zu einem vernünftigen Maximum. Tabellen und Cards haben keine festen Breiten für die Beschriftungen. Der Fall `LongText` des `Button` existiert genau dafür: Die Story zeigt einen langen Satz, und man sollte sie in jeder Sprache ansehen.

### Sprachen von rechts nach links

Arabisch und Hebräisch liest man von rechts nach links. Dieses Repository unterstützt sie nicht, aber das Designsystem muss es können, ohne alles neu zu schreiben. Drei Dinge braucht es:

- das Attribut `dir="rtl"` auf dem Container, das der Browser verwendet, um die Leserichtung umzukehren;
- logische CSS-Eigenschaften statt physischer: `margin-inline-start` statt `margin-left`, `padding-inline-end` statt `padding-right`;
- die logischen Utility-Klassen von Tailwind, wie `ms-` und `me-`, die der Richtung der Sprache folgen.

Das CSS der Komponenten ist fast bereit: Die Tabelle richtet mit `text-align: start` und `end` aus, nicht mit `left` und `right`. Es bleibt ein physischer Punkt, ein `float: right` in `combo-box.css`, das an dem Tag in `float: inline-end` zu ändern ist, an dem eine Sprache von rechts nach links gebraucht wird.

Icons verlangen eine Entscheidung. Ein Pfeil "vorwärts" wird im Arabischen gespiegelt; eine Uhr oder das Symbol eines Videos nicht. Ein Icon, das eine Richtung angibt, wird gespiegelt; eines, das einen realen Gegenstand darstellt, nicht.

### Das Attribut lang

Der Browser und der Screenreader verwenden das Attribut `lang`, um die Aussprache zu wählen und um Zeilen umzubrechen, indem sie Wörter in Silben trennen, wenn das CSS es mit `hyphens: auto` verlangt. Eine Seite auf Englisch mit einem italienischen Text darin muss auf diesem Text `lang="it"` haben. Im Repository steht das Attribut auf dem Container jeder Story: Der Decorator in `preview.tsx` setzt es mit der gewählten Sprache. In einer echten Anwendung gehört es auf das Element `html`, wenn sich die Sprache ändert.

### Pseudolokalisierung

Um Layoutprobleme zu entdecken, muss man nicht auf die Übersetzungen warten. Die **Pseudolokalisierung** (*pseudo-localization*) ist eine falsche Sprache, die ein Programm aus der Ausgangssprache erzeugt: Jeder Buchstabe wird durch einen ähnlichen mit Akzent ersetzt, der Text wird um ein Drittel verlängert und in eckige Klammern gesetzt.

### Zwei pseudolokalisierte Texte

```text
Save                 →  [Šàvé···]
3 open orders        →  [3 öþéñ öŕðéŕš······]
```

Der Text bleibt für Entwickler lesbar, und er zeigt drei Fehler auf einen Blick:

- ein Text **ohne Akzente** steht im Code und läuft nicht über das Wörterbuch;
- ein Text **ohne die schließende Klammer** wird vom Layout abgeschnitten;
- ein Satz mit **Klammern in der Mitte** wurde aus mehreren Stücken zusammengesetzt.

Nach Konvention hat die falsche Sprache den Code `en-XA`, und es gibt eine für die Richtung von rechts nach links, `ar-XB`. Das Repository hat sie noch nicht: Sie in die Auswahl von Storybook aufzunehmen ist die letzte Übung am Ende des Kapitels.

## Die Sprachauswahl in Storybook

In Kapitel 9 hatte die Werkzeugleiste von Storybook schon die Viewport-Auswahl und den Hintergrund. Jetzt hat sie auch die Sprache:

![Die Werkzeugleiste von Storybook mit der geöffneten Auswahl Language: English, Italiano, Deutsch, Español, Français](images/10-04-storybook-language-selector.svg)

*Abbildung 10.4: Die Auswahl Language in der Werkzeugleiste von Storybook ändert den Text der Story, nicht die Komponente.*

Die Auswahl ist ein Eintrag in `globalTypes` in `.storybook/preview.tsx`. Der Anfangswert steht in `initialGlobals`: Seit Storybook 11 schreibt man ihn nicht mehr als `defaultValue` in `globalTypes`, eine Option, die Version 11 entfernt hat und die du noch in vielen Beispielen im Netz findest. Der gewählte Wert erreicht jede Story in `context.globals.language`, und ein Decorator gibt ihn an den `LanguageProvider` weiter und setzt `lang` auf dem Container:

```tsx
initialGlobals: { language: 'en' },
globalTypes: {
  language: {
    toolbar: { title: 'Language', icon: 'globe', items: languages.map((l) => ({ value: l.code, title: l.name })) },
  },
},
decorators: [
  (Story, context) => {
    // If the value is not a supported language, English applies.
    const chosen = languages.find((l) => l.code === context.globals.language);
    const language: Language = chosen ? chosen.code : 'en';
    return (
      <LanguageProvider language={language}>
        <div lang={language}><Story /></div>
      </LanguageProvider>
    );
  },
],
```

Der Vorteil ist, dass man jede Story in jeder Sprache sehen kann, ohne eine Story pro Sprache zu schreiben. Ein Link wie `?globals=language:de` öffnet direkt die deutsche Version, nützlich für eine schnelle Prüfung oder für jemanden aus dem Team, der das Problem sehen will.

Gerade weil der Wert aus einer von Hand getippten Adresse kommen kann, traut ihm der Decorator nicht: `?globals=language:pt`, mit einer Sprache, die das Repository nicht hat, zeigt die Story auf Englisch. Ohne diese Prüfung würde der Übersetzer ein Wörterbuch suchen, das nicht existiert, und die Story würde einen Fehler statt der Komponente zeigen.

Eins sollte man sich merken: Die Auswahl ändert die Sprache der Texte, nicht die Komponente. Ist ein Text kein Schlüssel, ändert die Auswahl ihn nicht, und das ist der schnellste Weg, einen im Code vergessenen Text zu finden.

## Automatische Übersetzungen mit KI

Zehn Schlüssel von Hand zu übersetzen ist leicht. Tausend zu übersetzen, jedes Mal, wenn sich eine Ansicht ändert, nicht. Der vorgeschlagene Ablauf ist dieser:

![Der Ablauf in fünf Schritten: Text auf Englisch, fehlende Schlüssel, Übersetzung mit KI, menschliche Durchsicht, Prüfung](images/10-05-ai-translation-flow.svg)

*Abbildung 10.5: der Übersetzungsablauf mit KI, vom englischen Text bis zur abschließenden Prüfung, mit Durchsicht durch eine Person.*

1. **Man schreibt nur das Englische.** Wer an der Ansicht arbeitet, fügt die Schlüssel in `messages.ts` ein, mit dem Namen, der die Rolle sagt.
2. **Ein Skript findet die fehlenden Schlüssel.** `npm run check:i18n` vergleicht die Sprachen und meldet, was auf Italienisch, Deutsch, Spanisch oder Französisch fehlt.
3. **Die KI übersetzt die fehlenden Schlüssel.** Aber nicht allein: Sie erhält das Glossar und den Kontext jedes Schlüssels.
4. **Eine Person sieht durch.** Bei Rechtstexten, bei kritischen Fehlermeldungen und beim Ton.
5. **Die Prüfung kontrolliert.** Schlüssel und Variablen müssen übereinstimmen.

### Das Glossar

Ein Produkt hat Begriffe, die man nicht übersetzt oder die man immer gleich übersetzt. "Order" muss überall "Bestellung" sein, nicht "Auftrag" in einer Ansicht und "Bestellung" in einer anderen. Das Glossar ist eine Liste von Begriffen mit ihrer festen Übersetzung. Im Repository ist es die Datei `src/i18n/glossary.md`:

```md
| English | Italiano | Deutsch | Español | Français | Note |
|---|---|---|---|---|---|
| Order | Ordine | Bestellung | Pedido | Commande | In German never "Auftrag" |
| Email | Email | E-Mail | Correo electrónico | E-mail | In English without a hyphen |
| Design system | Design system | Design system | Design system | Design system | Not translated |
```

Dieselbe Datei legt den Ton jeder Sprache fest. Das Englische unterscheidet nicht zwischen einem förmlichen und einem vertrauten "you", also verlangt die Datei dort nur kurze Sätze ohne Ausrufezeichen. Das Italienische verwendet das vertraute "tu", das Deutsche das förmliche "Sie", das Spanische das vertraute "tú" und das Französische das förmliche "vous". Es ist eine Datei und kein Stück Prompt, das man herumkopiert, aus zwei Gründen: Auch der menschliche Übersetzer liest sie, und der Assistent findet sie von selbst, weil die `CLAUDE.md` sie unter den maßgeblichen Quellen aufführt.

### Der Kontext für jeden Schlüssel

Wer übersetzt, Mensch oder Maschine, errät die Bedeutung aus einem einzigen Wort. `Close` kann "ein Fenster schließen" sein (*Schließen*) oder "eine Bestellung abschließen" (*abschließen*). Deshalb hat jeder Schlüssel eine Beschreibung: wo er erscheint, wer ihn liest, wie lang er sein darf. Die Beschreibung ist ein Kommentar über dem Schlüssel, im englischen Wörterbuch. In `messages.ts` sieht sie so aus:

```ts
// Icon-only button: closes a panel or a window, not an order.
// The text becomes the aria-label: the screen reader reads it. At most 12 characters.
'action.close': 'Close',
```

### Variablen und Plurale

Die Übersetzung muss die Variablen erhalten. "You have {n} orders" kann auf Deutsch "Sie haben {n} offene Bestellungen" werden, aber nicht "Sie haben {name} offene Bestellungen", wenn die Variable `n` heißt. Die automatische Prüfung vergleicht die Variablen jedes Schlüssels, und das Skript `check:i18n` tut es für jede Sprache.

### Der Prompt

Mit dem Glossar und den Kommentaren im Repository ist die Anfrage an den Assistenten kurz. Sie muss die Regeln nicht wiederholen: Sie muss sagen, wo sie stehen.

```text
Ich habe den Schlüssel action.export auf Englisch in src/i18n/messages.ts hinzugefügt.
Füge die Übersetzungen auf Italienisch, Deutsch, Spanisch und Französisch in derselben Datei hinzu.

- Verwende die Begriffe und den Ton aus src/i18n/glossary.md.
- Lies den Kommentar über dem Schlüssel: Er sagt, wo der Text erscheint und wie lang er sein darf.
- Behalte die Variablen in geschweiften Klammern bei, mit demselben Namen.
- Ändere weder den englischen Text noch die anderen Schlüssel.
- Wenn ein Produktbegriff im Glossar fehlt, erfinde ihn nicht: Melde ihn.
- Führe am Ende npm run check:i18n aus und berichte das Ergebnis.
```

Die letzten zwei Zeilen sind die nützlichsten. Die vorletzte macht aus einem Zweifel eine Frage statt einer plausiblen und falschen Übersetzung. Die letzte sorgt dafür, dass die Arbeit mit einem Nachweis endet, nicht mit einem "erledigt".

### Ein Beispiel von Anfang bis Ende

Der Schlüssel in diesem Beispiel steht nicht im Repository: Er dient dazu, den Ablauf zu zeigen. Füge im englischen Wörterbuch einen Button hinzu, der die Tabelle in einem vom Benutzer gewählten Format exportiert:

```ts
// Button above the orders table. {format} is an acronym that is not translated: CSV, PDF.
'action.export': 'Export as {format}',
```

Die Prüfung sagt sofort, was fehlt, Sprache für Sprache:

```text
> npm run check:i18n

de: missing key "action.export"
es: missing key "action.export"
fr: missing key "action.export"
it: missing key "action.export"
```

Gib dem Assistenten den Prompt. Eine eilige deutsche Übersetzung könnte diese sein, mit der Variablen als deutschem Substantiv geschrieben, mit großem Anfangsbuchstaben:

```ts
'action.export': 'Als {Format} exportieren',
```

Der Compiler merkt es nicht, denn es ist ein String wie jeder andere. Die Prüfung schon:

```text
de: different variables in "action.export" (en: {format}, de: {Format})
```

Ist die Variable korrigiert, `Als {format} exportieren`, zeigt die Prüfung wieder die Zeile ohne Fehler. Es bleibt der Schritt, den kein Skript macht: Eine Person, die Deutsch spricht, liest den Satz in der Story, mit der Auswahl auf Deutsch.

Ein praktisches Detail: Solange die Übersetzungen fehlen, scheitert auch `npm run typecheck`, weil der Typ `Dictionary` den Schlüssel in jeder Sprache verlangt. Das ist gewollt. `check:i18n` kommt im Befehl `check` gerade deshalb zuerst, weil seine Meldung leichter zu lesen ist als die des Compilers.

### Was man von Hand durchsieht

KI übersetzt einfache, sich wiederholende Texte gut. Nicht verlässlich ist sie bei:

- Rechtstexten und Datenschutzhinweisen, wo ein Wort die rechtliche Bedeutung ändert;
- kritischen Fehlermeldungen, zum Beispiel denen einer abgelehnten Zahlung, wo der falsche Ton zu sehr beunruhigt oder beruhigt;
- dem Ton der Marke, den eine Maschine nicht kennt, wenn ihn ihr niemand erklärt.

### Festhalten, was maschinell übersetzt ist

Ein von KI übersetzter Text und ein von einer Person durchgesehener Text sind nicht dasselbe, und wer das Produkt verwaltet, muss sie unterscheiden können. Der einfache Weg ist ein Feld `status` für jeden Schlüssel (`machine` oder `reviewed`) oder eine eigene Datei mit dem Datum der Durchsicht. Das Repository setzt das in diesem Kapitel nicht um: Es bleibt ein nächster Schritt, für den Fall, dass es mehr als fünf Sprachen gibt.

## Prüfungen

Ein fehlender Text oder eine falsche Variable sind kleine Fehler, die spät auffallen, oft in Produktion. Das Repository prüft drei Arten davon.

- **Fehlende und überzählige Schlüssel.** Der Compiler tut das schon für die Sprachen, die mit dem Typ `Dictionary` deklariert sind. Das Skript `src/i18n/check.mjs` wiederholt es auf lesbare Weise und meldet auch die Schlüssel, die das Englische nicht hat. Es hat keine von Hand geschriebene Liste der Sprachen: Es prüft jedes Wörterbuch, das `messages.ts` exportiert, also kommt eine neue Sprache von selbst in die Prüfung.
- **Verschiedene Variablen.** Ein `{n}` im Englischen und ein `{name}` im Deutschen lassen den Compiler durch, weil es Strings sind, aber nicht den Satz. Das Skript vergleicht die Menge der Variablen jedes Schlüssels, einschließlich der zusätzlichen Pluralformen wie `orders.few`.
- **Im Code geschriebene Texte.** Eine Lint-Regel, die in Komponenten und Seiten nach Strings in der Ausgangssprache sucht, ist nicht in diesem Kapitel, und die Korrektur der festen Sprache der Tabelle auch nicht. Das wäre der nächste Schritt: ein Linter mit der Liste der erlaubten Texte, wie der für feste Werte in Kapitel 7.

Das Skript läuft in `npm run check`, wie die Prüfungen der Token und des CSS. Ein falsches Wörterbuch blockiert die Arbeit wie eine kaputte Komponente. Bekommt das Repository eine CI-Pipeline, kann derselbe Befehl bei jeder Änderungsanfrage laufen.

## Das Repository nach diesem Kapitel

Die aktive Version des Designsystems ist `design-system/chapter-10/`. Gegenüber Kapitel 9 ändern sich:

- `src/i18n/messages.ts`: das Wörterbuch, mit Englisch als Ausgangssprache und Italienisch, Deutsch, Spanisch und Französisch mit denselben Schlüsseln. Jeder englische Schlüssel hat einen Kommentar mit dem Kontext.
- `src/i18n/glossary.md`: die Begriffe mit fester Übersetzung und der Ton jeder Sprache.
- `src/i18n/index.tsx`: der Übersetzer `t()`, die Funktion `plural()`, der `LanguageProvider` und die Hooks `useLanguage` und `useTranslator`. Der Typ `MessageKey` ist der Vertrag: Ein Schlüssel, der nicht existiert, kompiliert nicht.
- `src/i18n/check.mjs`: die Prüfung von Schlüsseln und Variablen, ausgeführt vom Skript `check:i18n`.
- `src/i18n/Formats.stories.tsx`: die Story mit Plural, Datum und Währung in der gewählten Sprache.
- `src/ui/Button.stories.tsx` und `src/ui/Input.stories.tsx`: Die Storys übergeben Schlüssel, und eine Hülle übersetzt sie. Die Komponente ändert sich nicht.
- `.storybook/preview.tsx`: die Sprachauswahl in der Werkzeugleiste und der Decorator, der `lang` setzt und auf Englisch ausweicht, wenn die verlangte Sprache nicht existiert.
- `src/index.ts`: exportiert den Provider und die Hooks der Übersetzung.
- `package.json`: das Skript `check:i18n`, in `check` enthalten.
- `CLAUDE.md` und `docs/usage-rules.md`: Regel 12, "kein Text im Code". Die noch nicht umgestellten Dateien sind die Schuld `texts`, die ab Kapitel 18 in `docs/debts.md` steht.

Die Komponenten `Button`, `Input`, `Card`, `Grid`, `Table` und `ComboBox` ändern sich nicht. Die `ComboBox` hat ihre Texte weiterhin in sich geschrieben, wie im Abschnitt "Texte in den Komponenten" beschrieben: Genau das sollst du in der Übung melden.

Die Beispielanwendung in `example-app/` behält ihre im Code geschriebenen Texte, wie die Storys von `Card`, `Grid`, `Table` und `ComboBox`: Sie haben noch keine Schlüssel. Das Kapitel zeigt die Methode in den Storys von `Button` und `Input`, die kleiner sind.

Der Ordner `design-system/chapter-09/` ändert sich nicht: Er bleibt die historische Version.

## Ausprobieren

1. Wechsle in den Ordner des Designsystems und installiere die Abhängigkeiten, falls du es noch nicht getan hast:

   ```bash
   cd design-system/chapter-10
   npm ci
   ```

2. Prüfe die Wörterbücher:

   ```bash
   npm run check:i18n
   ```

   Das Ergebnis ist eine Zeile mit der Zahl der Schlüssel und der Sprachen, ohne Fehler.

3. Starte den Katalog:

   ```bash
   npm run storybook
   ```

4. Öffne `http://localhost:6006/?path=/story/components-button--primary`. In der Werkzeugleiste findest du **Language**, mit English ausgewählt. Der Button sagt "Save".

5. Wechsle die Sprache auf **Italiano**: Der Button wird zu "Salva". Wechsle auf **Deutsch**: Er wird zu "Speichern". Die Komponente ist dieselbe: Geändert hat sich nur das Wörterbuch, in dem der Schlüssel gesucht wird. Die Adresse der Seite zeigt `globals=language:de`; änderst du sie von Hand auf `language:pt`, eine Sprache, die das Repository nicht hat, kehrt die Story zum Englischen zurück, statt kaputtzugehen.

6. Öffne `Components / Button / Long Text` auf Deutsch: Der Satz "Rückerstattungsantrag an den Kundenservice senden" muss in den Button passen, ohne über den Rand zu laufen.

7. Öffne `Components / Input / With Error` und wechsle auf Deutsch: Der Fehler wird zu "In der Adresse fehlt das @-Zeichen.", und das Feld behält den Fehlerrahmen.

8. Öffne `Translations / Formats / Several Orders`. Auf Deutsch sagt der Text "3 offene Bestellungen", das Datum "13. Dezember 2026" und der Betrag "1.120,00 €". Öffne dann `None`: Die Form ist die Pluralform, `other`, mit 0.

9. Öffne das Panel **Accessibility** auf `Components / Button / Icon Only` auf Deutsch: Das `aria-label` ist "Schließen", und die Zahl der Verstöße ist null.

10. Führe die vollständige Prüfung aus:

    ```bash
    npm run check
    ```

    Die Prüfung muss ohne Fehler enden. Es erscheinen dieselben Warnungen wie in Kapitel 9 zur Größe der Katalogdateien: Sie sind keine Fehler.

## Häufige Fragen

**Warum nicht i18next verwenden?**
Weil das Hinzufügen einer Abhängigkeit eine Bestätigung verlangt, wie Regel 7 der `CLAUDE.md` sagt, und bei fünf Sprachen der von Hand geschriebene Mechanismus reicht. Mit i18next ist die Struktur dieselbe: Schlüssel, Wörterbücher, eine Funktion `t()`. Der Abschnitt "i18n-Bibliotheken" nennt die Zeichen, die dir sagen, wann du zu einer Bibliothek wechseln solltest.

**Ist i18next oder FormatJS besser?**
Das hängt davon ab, wer übersetzt. Laufen die Übersetzungen über eine Agentur oder eine Plattform, ist das ICU-Format von FormatJS das, das deren Werkzeuge kennen. Brauchst du Flexibilität, mit bei Bedarf geladenen Wörterbüchern und vielen Plugins, ist i18next die häufigste Wahl. Für das Designsystem macht die Wahl keinen Unterschied: Die Komponenten erhalten schon übersetzte Texte.

**Was ist der Unterschied zwischen `de` und `de-DE`?**
`de` ist die Sprache, `de-DE` ist die Sprache in einem Land. Die Wörter sind fast immer dieselben; die Formate ändern sich. `de-CH`, das Deutsch der Schweiz, schreibt Zahlen und Währungen anders als `de-DE`. Man beginnt mit der Sprache allein und fügt das Land hinzu, wenn ein Markt es verlangt.

**Funktioniert `Intl` in allen Browsern?**
Ja, für die Formatierer dieses Kapitels: Sie sind seit Jahren in der Sprache. Das Ergebnis kann sich von einer Browserversion zur anderen leicht ändern, weil die Sprachdaten aktualisiert werden. Deshalb sollte ein Test ein formatiertes Datum nicht mit einem festen String vergleichen, ohne zu wissen, dass sich dieser String ändern kann: Kapitel 11 zeigt, wie man diese Tests schreibt und was zu tun ist, wenn sie nach einem Update fehlschlagen.

**Kann ich die Texte in einer Datenbank halten?**
Ja, für Inhalte, die sich ohne Release ändern, wie die Beschreibungen in einem Katalog. Die Texte der Oberfläche bleiben in den Dateien des Repositorys, weil sie sich zusammen mit dem Code ändern und mit dem Code geprüft werden müssen.

**Muss man auch die Namen der Token übersetzen?**
Nein. Token sind Designwerte, keine Texte. Den Namen `--color-action-primary` im Code sieht der Benutzer nie.

**Wie wähle ich die zu unterstützenden Sprachen?**
Nach dem Markt und nach den Anfragen, nicht nach Geschmack. Jede zusätzliche Sprache ist ein Wörterbuch, das man das ganze Leben des Produkts lang pflegen muss. Zwei oder drei gut geprüfte Sprachen sind mehr wert als zehn halb übersetzte.

**Kann ich der automatischen Übersetzung vertrauen?**
Bei einfachen, sich wiederholenden Texten fast immer, mit dem Glossar und dem Kontext. Bei Rechtstexten, Hinweisen und kritischen Meldungen nicht: Die menschliche Durchsicht ist Pflicht, und die automatische Prüfung ersetzt sie nicht.

**Warum übergeben die Storys einen Schlüssel und nicht den Text?**
Weil man die Story so mit der Auswahl in jeder Sprache sehen kann, ohne eine Story pro Sprache zu schreiben. So sollte auch die Seite das Designsystem verwenden: einen Schlüssel, keinen String.

## Zusammenfassung

Eine Anwendung zu übersetzen beginnt bei der Struktur, also bei der Internationalisierung. Jedes i18n-System hat vier Teile: die aktuelle Sprache, ein Wörterbuch pro Sprache, eine Funktion `t()` und die Formate, die von `Intl` kommen. Bibliotheken wie i18next und FormatJS ordnen diese Teile und fügen die Fallback-Sprache und das Laden bei Bedarf hinzu; hier ist der Mechanismus von Hand geschrieben, und der Wechsel zu einer Bibliothek würde weder die Schlüssel noch die Komponenten ändern. Der Code kennt Schlüssel, keine Texte; die Texte stehen in einem Wörterbuch pro Sprache, mit Englisch als Ausgangssprache. Der Typ `Dictionary` verhindert, dass du einen Schlüssel vergisst, und `Intl` formatiert Datum, Zahlen, Währungen und Plurale nach der Sprache. Die Auswahl in Storybook zeigt jede Story in jeder Sprache, und die Prüfung `check:i18n` kontrolliert Schlüssel und Variablen. Die KI übersetzt die fehlenden Schlüssel mit dem Glossar und dem Kontext jedes Schlüssels, aber eine Person sieht die Rechtstexte, die kritischen Meldungen und den Ton durch. Die Komponenten des Designsystems ändern sich nicht: Die `ComboBox` hat weiterhin Texte in sich geschrieben, und die Meldung ist der nächste Schritt.

## Häufige Fehler

- **Der Text bleibt bei einer anderen gewählten Sprache in der Ausgangssprache.** Die Story schreibt den Text von Hand, statt einen Schlüssel zu übergeben. Suche den String in der Story: Er muss ein Schlüssel werden, den die Hülle übersetzt.
- **Der Compiler sagt, dass in `it` ein Schlüssel fehlt.** Du hast einen Schlüssel im Englischen hinzugefügt und nicht in den anderen Sprachen. Der Typ `Dictionary` meldet es: Füge die Übersetzung hinzu, auch eine vorläufige, im selben Commit.
- **`check:i18n` meldet "different variables".** Die Übersetzung hat eine Variable geändert oder entfernt, zum Beispiel wurde aus `{n}` ein `{number}`. Korrigiere die Übersetzung, nicht den Schlüssel.
- **Der Plural ändert sich nicht.** Mit `plural()` muss der Schlüssel in beiden Formen existieren, `.one` und `.other`. Fehlt `.one`, verwendet die Funktion `.other` für jede Zahl.
- **Der Compiler lehnt einen Schlüssel ab, der nur in einer Sprache existiert.** Jede Sprache hat die englischen Schlüssel und keine anderen. Die einzigen Ausnahmen sind die Pluralformen `.zero`, `.two`, `.few` und `.many` eines Namens, der schon `.other` hat.
- **Der Button mit der langen Übersetzung zerbricht das Layout.** Die Breite ist fest. Entferne die feste Breite aus der Komponente oder dem Container und prüfe mit der Story `LongText` in jeder Sprache.
- **Die automatische Übersetzung hat einen Produktbegriff geändert.** Das Glossar war nicht im Prompt, oder der Begriff stand nicht darin. Nimm ihn ins Glossar auf und erzeuge den Schlüssel neu.
- **Die Combobox zeigt auf Deutsch "No results.".** Der Text lebt in der Komponente, er kommt nicht von der Seite. Das ist der Fall der Meldung aus dem Abschnitt "Texte in den Komponenten": Die Komponente muss geändert werden, mit einer Eigenschaft mehr, nach Bestätigung.
- **Eine Story von `Table` oder `Card` bleibt bei einer anderen Sprache auf Englisch.** Das ist nicht dein Fehler: Diese Storys haben noch keine Schlüssel, und sie gehören zur Schuld `texts`, auf die Regel 12 verweist.

## Kontrollfragen

Das Kapitel ist abgeschlossen, wenn:

- `npm run check:i18n` ohne Fehler endet, mit denselben Schlüsseln und Variablen auf Englisch, Italienisch, Deutsch, Spanisch und Französisch;
- die Auswahl Language in Storybook den Text von `Button` und `Input` ändert, ohne die Komponente zu ändern;
- die Story `Translations/Formats` Plural, Datum und Währung in der gewählten Sprache zeigt;
- das Panel Accessibility auf den Storys von `Button` und `Input` in jeder Sprache null Verstöße zeigt;
- `npm run check` ohne Fehler endet.

## Übung

Füge eine sechste Sprache hinzu, Portugiesisch (`pt`). Es braucht drei Änderungen, und der Compiler führt dich von einer zur nächsten:

1. in `src/i18n/messages.ts` ein Wörterbuch `export const pt: Dictionary` mit allen Schlüsseln: Der Typ akzeptiert keine halb fertige Sprache;
2. in `src/i18n/index.tsx` den Code `'pt'` im Typ `Language`, den Eintrag in der Liste `languages` und das Wörterbuch in `dictionaries`;
3. sonst nichts: Die Auswahl von Storybook liest die Liste `languages`, und das Prüfskript findet das Wörterbuch von selbst.

Für die Übersetzungen verwende den Prompt des Kapitels, mit dem Glossar. Stelle dann die Prüfung auf die Probe: Ändere `{n}` in `{numero}` im portugiesischen `orders.other` und führe `npm run check:i18n` aus. Sie muss die verschiedenen Variablen melden; setze `{n}` zurück, und sie muss wieder ohne Fehler durchlaufen, mit 6 Sprachen in der Meldung.

Schreibe dann die Meldung für die `ComboBox`, wie Regel 10 der `CLAUDE.md` verlangt: welche Texte in der Komponente als Eigenschaften übergeben werden sollten (`emptyMessage` gibt es schon; die Beschriftungen "Remove …" und "… selected" nicht), wie der neue Typ aussähe und wie sich die Story `Open List` ändern würde. Ändere die Komponente nicht: Die Meldung ist das Ergebnis der Übung.

Als dritten, längeren Schritt füge die Pseudolokalisierung hinzu: eine Funktion, die das englische Wörterbuch, die Ausgangssprache, in die falsche Sprache `en-XA` umwandelt, ohne die Variablen in geschweiften Klammern anzufassen, und einen Eintrag mehr in der Auswahl von Storybook. Sieh dir dann die Storys von `ComboBox` und `Table` mit dieser Sprache an: Die Texte, die ohne Akzente bleiben, sind die, die noch im Code stehen.

## Quellen des Kapitels

Adressen geprüft im Dezember 2026. Die vollständige Liste, mit den Kapiteln, die jede Quelle verwenden, steht in Anhang D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
