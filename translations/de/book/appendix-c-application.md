<!--
Abhängigkeiten: Anhang B; Kapitel 8, 10, 11, 12, 13, 14, 15, 16, 17 und 18
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Anhang C: eine Anwendung mit dem Designsystem und der KI

Anhang B endet mit einem veröffentlichten Paket und einer Testseite mit einem Button. Dieser Anhang erzählt, was danach kommt: wie du auf diesem Paket eine ganze Anwendung baust und den Code dabei von einem KI-Assistenten schreiben lässt.

Die Anwendung ist eine kleine Bestellverwaltungs-App der erfundenen Firma Acme Inc. Sie hat eine obere Leiste mit der Marke und der Anmeldung, eine Seitenleiste, die Bestellliste, das Detail, das Anlegen und Bearbeiten, Daten von einem Server, fünf Sprachen, Einstellungen und das dunkle Theme. Sie liegt im Ordner `app/` der Codebasis. Die auf GitHub Pages veröffentlichte Kopie ist die Anwendung der italienischen Ausgabe; die englische baust du auf dieselbe Weise, mit `npm run build:pages`. Die Oberfläche ist standardmäßig englisch und lässt sich in den Einstellungen auf Deutsch umstellen. Die Anfragen, die du hier findest, sind die, mit denen sie gebaut wurde: Kopiere sie der Reihe nach, und du erhältst dieselbe Anwendung.

Jeder Schritt hat dieselbe Form:

- **Ziel**: was am Ende des Schritts existieren muss.
- **Die Anfrage**: der Text für den Assistenten, fertig zum Einfügen.
- **Was entstanden ist**: die Dateien, mit einem Auszug aus dem Code.
- **Überprüfung**: wie du feststellst, dass der Schritt fertig ist.
- **Warum so**: die Entscheidungen des Schritts und die Grenzen, die bleiben.

![Die siebzehn Schritte, in fünf Phasen gruppiert: Grundlagen, Daten und Struktur, Ansichten, KI und Überprüfung, Release](images/c-01-step-path.svg)

*Abbildung C.1: die siebzehn Schritte, in fünf Phasen gruppiert.*

## Bevor du anfängst

### Die Anwendung

- **Bestellungen.** Eine Bestellung hat:
  - eine Nummer (`O-1001`);
  - einen Kunden;
  - einen Status;
  - einen Gesamtbetrag;
  - eine Fälligkeit (`IsoDate`, der Kalendertag);
  - den Zeitpunkt der Erstellung (`IsoInstant`);
  - das Versanddatum, wenn sie versandt ist.
- **Status.** Zu bestätigen, in Vorbereitung, versandt. Das Paket hat schon die Texte dieser Status (`status.pending`, `status.processing`, `status.shipped`): Die Anwendung verwendet sie, statt andere zu erfinden.
- **Struktur.** Auf jeder Seite:
  - eine obere Leiste mit der Marke Acme und dem angemeldeten Benutzer, mit "Sign out";
  - links eine Leiste mit den Bereichen Orders und Preferences;
  - rechts der Inhalt.
- **Ansichten.**
  - Anmeldung.
  - Liste mit Filtern und Massenaktionen.
  - Detail der Bestellung.
  - Neue Bestellung und Bearbeiten.
  - Einstellungen.
  - Seite nicht gefunden.
- **Nicht im Umfang.**
  - Eine echte Authentifizierung: Die Anmeldung gibt es, aber ein Name genügt.
  - Ein echter Server.
  - Berechtigungen nach Rolle.
  - Zahlungen.

Die Wahl ist kein Zufall: Die Bestellliste ist das Muster aus Kapitel 15. Das Designsystem weiß schon, wie diese Ansicht gebaut werden muss, und die Anwendung stellt das auf die Probe.

### Was zum Designsystem gehört und was zur Anwendung

Alles Weitere geht von dieser Unterscheidung aus. Wenn der Assistent einen Zweifel hat, sucht er die Antwort hier.

| Designsystem (das Paket) | Anwendung |
| --- | --- |
| Token, helles und dunkles Theme, Utility-Klassen von Tailwind | Seiten, Routen, Anmeldung |
| Komponenten: `Button`, `Input`, `Table`, `Card`, `Pagination`, `Notice`, `Sidebar`, `TopBar`… | Geschäftsregeln: erlaubte Status, Validierung der Bestellung |
| Gemeinsame Texte der Oberfläche (`action.save`, `session.signOut`) | Texte der Domäne (Überschriften, Fehler im Formular) |
| Formate für Zahlen, Datumsangaben und Zeitzonen (`useFormatters`, `DateText`) | Daten, Fake-Server, Grenze zum Server |
| Ansichtsmuster (`docs/enterprise-screens.md`) | Marke und Logo von Acme, im Browser gespeicherte Einstellungen |

*Tabelle C.1: was im Designsystem liegt und was in der Anwendung.*

![Die Schichten der Anwendung: Die Seiten verwenden das Paket für das Aussehen und die Datenschicht für die Inhalte; sie sprechen nie mit dem Server](images/c-02-application-layers.svg)

*Abbildung C.2: die Schichten der Anwendung; die Seiten sprechen nie mit dem Server.*

### Wie du mit dem Assistenten arbeitest

Bei jedem Schritt ist der Ablauf derselbe.

1. **Eine Anfrage pro Schritt.** Sie enthält das Ziel, die zu ändernden Dateien und das Kriterium der Überprüfung. Einen Schritt, der sich nicht überprüfen lässt, fragt man nicht an.
2. **Der Assistent liest die Anweisungen, bevor er schreibt.** Es sind zwei Dateien:
   - die `CLAUDE.md` im Wurzelverzeichnis, mit den Regeln 1–17 des Designsystems;
   - die `CLAUDE.md` der Anwendung, die in Schritt C2 entsteht.
3. **Bestätigungen gibt der Benutzer.** Bei einer neuen Abhängigkeit, einer neuen Variante oder Eigenschaft einer Komponente oder einer neuen Komponente hält der Assistent an und fragt (Regeln 3, 7 und 10). In dieser Anwendung gab es fünf Bestätigungen:
   - den Router;
   - das Validierungsschema;
   - die Komponenten der Version 1.1.0;
   - den Workflow für die Veröffentlichung;
   - `axe-core`.
4. **`npm run check`, bevor er "fertig" sagt.** Der Assistent meldet das Ergebnis, auch wenn es grün ist.
5. **Das Review macht ein Mensch.** Die Prüfungen finden von Hand geschriebene Farben und fehlende Schlüssel. Den Fokus, der verloren geht, oder eine Auswahl, die auf versteckten Zeilen bleibt, findet, wer die Ansicht ausprobiert.
6. **Ein Commit pro Schritt.** Er entsteht nur, wenn die arbeitende Person ihn verlangt.

![Der Ablauf jedes Schritts: Anfrage, Lesen der Anweisungen, Code, Prüfungen, Review, Commit; Bestätigungen halten den Ablauf an, bis der Benutzer antwortet](images/c-03-request-cycle.svg)

*Abbildung C.3: der Ablauf jedes Schritts, von der Anfrage bis zum Commit.*

### Die Entscheidungen, die vor dem Code fielen

| Entscheidung | Wahl | Warum |
| --- | --- | --- |
| Name des Pakets | `@federicovecce/design-system` | Der Scope `@my-company` aus Anhang B war ein Platzhalter |
| Version | `1.0.0` zu Beginn, `1.1.0` mit den fehlenden Komponenten (Schritt C4) | Die Nummer des Ordners `chapter-15` (0.15.0) ist nicht die Nummer des Pakets |
| Wie das Paket ankommt | Eine Datei `.tgz` im Repository, installiert mit `file:` | Ein Buch soll keine Registry konfigurieren. Mit einer Registry ändert sich der Installationsbefehl, sonst nichts |
| Router | `react-router` | Seiten mit Adresse, geschützte Seiten, Blockieren des Verlassens eines Formulars mit Änderungen |
| Server | Ein von Hand geschriebener Fake-Server, in `src/data/server.ts` | Keine Abhängigkeit für vier Szenarien (normal, langsam, Fehler, Fehler nur bei Aktionen) |
| Validierung | `zod` | Ein einziges Schema, für das Formular und für die Tests |
| Anmeldung | Simuliert: ein Name, im Browser gespeichert | Zeigt obere Leiste und geschützte Seiten ohne Authentifizierungsserver |
| Veröffentlichung | GitHub Pages, mit GitHub Actions | Das Repository liegt schon auf GitHub |

*Tabelle C.2: die Entscheidungen, die vor dem Code fielen.*

Jede Wahl in der Tabelle hat der Benutzer getroffen, auf Vorschlag des Assistenten. Keine Abhängigkeit kam ohne Bestätigung hinzu.

---

## Phase 1: die Grundlagen

### C1. Das Projekt

**Ziel.** Ein Vite-Projekt mit React, TypeScript und Tailwind, das das Paket installiert und dessen Theme verwendet.

Die englische Codebasis enthält beide Pakete, 1.0.0 und 1.1.0, im Ordner `package/`. Die Anwendung verwendet 1.1.0; die Schritte mit 1.0.0 lassen sich mit dem ersten Archiv wiederholen, und Schritt C16 wechselt auf 1.1.0.

**Die Anfrage.**

```text
Erstelle die Anwendung im Ordner app/, neben package/.
Stack: Vite, React, TypeScript, Tailwind 4. Installiere das Paket
@federicovecce/design-system aus der Datei package/federicovecce-design-system-1.0.0.tgz.
Importiere die Stylesheets der Token und der Komponenten und das Tailwind-Theme des Pakets.
Kopiere keine Token und kein CSS aus dem Paket: Verwende sie aus dem Paket.
In src/app.css: Hintergrund und Text des body mit den Rollen surface.default und text.default,
damit das dunkle Theme die ganze Seite färbt; Größe und Gewicht von h1 und h2 aus den Token,
weil der Reset von Tailwind sie zurücksetzt. Eine Testseite mit einem primären Button.
Prüfe mit npm run build.
```

**Was entstanden ist.** Die Basisdateien des Projekts:

- `package.json`;
- `vite.config.ts`;
- `tsconfig.json`;
- `index.html`;
- `src/app.css`;
- `src/main.tsx`.

Am wichtigsten ist `src/app.css`: Das Theme kommt aus dem Paket, und die einzigen Regeln, die zur Seite gehören, verwenden die Rollen und die Token.

```css
/* src/app.css */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";

body {
  background: var(--color-surface-default);
  color: var(--color-text-default);
}

@layer base {
  h1 { font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold); color: var(--color-text-default); }
  h2 { font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-text-default); }
}
```

**Überprüfung.** `npm run build` endet ohne Fehler. Der Button auf der Testseite hat die Farbe der primären Aktion, die aus dem Paket kommt: In der Anwendung steht keine Farbe.

**Warum so.** Die beiden Regeln in `app.css` decken ab, was das Paket nicht entscheiden kann, weil es die Seite betrifft und nicht die Komponenten:

- **Der Hintergrund des Dokuments.** Ohne ihn fiele im dunklen Theme der helle Text auf das Weiß des Browsers.
- **Die Hierarchie der Überschriften.** Ohne sie wäre der Seitentitel so hoch wie der Text.

Die Regeln für die Überschriften stehen im Layer `base` von Tailwind, damit die Titel der Komponenten, wie der von `Card`, ihre Klasse behalten.

### C2. Die `CLAUDE.md` der Anwendung

**Ziel.** Die Anweisungen für den Assistenten, der an der Anwendung arbeitet: was er vom Designsystem erbt und was er hinzufügt.

Die Schritte verwenden Claude Code. Mit Codex ist die Datei `AGENTS.md`, im Ordner `app/`, mit demselben Inhalt, und die Anfragen sind dieselben. Codex muss im Ordner `app/` gestartet werden, weil es die Anweisungsdateien vom Wurzelverzeichnis bis zu dem Ordner liest, in dem es startet (Kapitel 16, Abschnitt "Wenn du Codex verwendest").

**Die Anfrage.**

```text
Schreibe app/CLAUDE.md. Wiederhole nicht die Regeln 1-17 der CLAUDE.md im Wurzelverzeichnis:
Fasse sie nach Thema zusammen, mit dem Verweis. Die Regeln nennen design-system/chapter-15/,
das es in der Anwendung nicht gibt: Sag, wo dieselben Dinge im installierten Paket liegen
(Typen der Komponenten, Token, Texte, Glossar, Ansichtsmuster).
Füge die eigenen Regeln der Anwendung hinzu:
- Seiten enthalten keine Geschäftslogik;
- Daten laufen über einen einzigen Zugangspunkt;
- Texte der Domäne stehen in einem Wörterbuch der Anwendung;
- für wenige Optionen das native select mit der Klasse input, die ComboBox ist für
  lange Listen;
- Abhängigkeiten kommen nur mit Bestätigung hinzu.
Jeder genannte Pfad muss existieren.
```

**Was entstanden ist.** Eine Datei in sechs Teilen:

1. was ich erbe;
2. was diese Anwendung hinzufügt;
3. Befehle;
4. wie man auf eine typische Anfrage antwortet;
5. was man nicht tun darf;
6. Stand der Anwendung.

Der nützlichste Teil ist die Tabelle "Where things are" (wo die Dinge liegen):

| Was | Wo |
| --- | --- |
| Komponenten: Typen und Signaturen | `node_modules/@federicovecce/design-system/dist-lib/types/ui/` |
| Texte des Pakets (Schlüssel und Typen) | `node_modules/@federicovecce/design-system/dist-lib/types/i18n/messages.d.ts` |
| Nutzungsregeln und zu vermeidende Fälle | `node_modules/@federicovecce/design-system/docs/usage-rules.md` |
| Ansichtsmuster | `node_modules/@federicovecce/design-system/docs/enterprise-screens.md` |

*Tabelle C.3: wo der Assistent die Informationen des Pakets findet.*

**Überprüfung.** Jeder genannte Pfad existiert: Das prüft `node ai/check-rules.mjs`, vom Wurzelverzeichnis der Codebasis aus. Für diese Datei sucht es die Pfade von `app/` aus und die Dateien des Pakets in der `.tgz`, die die Anwendung installiert, und es prüft, dass die in der Datei genannte Paketversion die installierte ist. Eine Testanfrage ("füge einen Bestätigungsbutton hinzu") erzeugt einen `Button` und einen Textschlüssel, kein `div` mit Stilen.

**Warum so.** Das Paket enthält nicht den Quellcode der Komponenten, nur die Typen, und die Datei sagt das. Das ist keine Grenze: Wie Kapitel 8 erklärt, ist der Typ der Vertrag. Der Assistent liest `Button.d.ts`, sieht die vorhandenen Varianten und erfindet keine weiteren.

Die Regel zu `select` steht hier, vor jeder Ansicht, weil sie eine Wahl betrifft, die ein Assistent allein trifft und die keine automatische Prüfung aufhält. Eine `ComboBox`, mit der man zwischen zwei Sprachen wählt, funktioniert, aber sie zwingt dazu, den Text zu löschen, um die anderen Einträge zu sehen. Die Nutzungsregeln des Pakets sagen es schon: "Few options: use a `<select class="input">`" (wenige Optionen: ein `select` mit der Klasse `input`).

Eine Regel zur Utility-Klasse `grid` von Tailwind braucht es dagegen nicht. Die Klasse der Komponente `Grid` im Paket ist `.ds-grid`, mit dem Präfix, das Anhang B empfiehlt (Schritt 6): Utility-Klasse und Komponente haben verschiedene Namen, und eine Anwendung kann beide verwenden.

### C3. Die Prüfungen der Anwendung

**Ziel.** Ein einziger Befehl, `npm run check`, der fehlschlägt, wenn eine Regel verletzt ist.

**Die Anfrage.**

```text
Füge der Anwendung npm run check hinzu: Typprüfung, Prüfung der Tailwind-Klassen,
Prüfung der Texte, Tests, Build. Passe die Prüfung der Klassen aus
package/styles/lint.mjs an:
- keine beliebigen Werte;
- keine numerische Skala;
- keine Variante dark:;
- keine Namen wie size-xl oder max-w-md, die mit unserem Theme den Abstand nehmen;
- jede Klasse muss im kompilierten CSS existieren.
Prüfe, dass eine erfundene Klasse (bg-blue-500) und ein beliebiger Wert (p-[13px])
sie fehlschlagen lassen, und entferne sie danach.
```

**Was entstanden ist.** Zwei Skripte:

- `scripts/check-classes.mjs`, für die Klassen;
- `scripts/check-texts.mjs`, für die Texte, vervollständigt in Schritt C5.

Das Skript `check` in `package.json`:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run test && npm run build"
```

**Überprüfung.** Der Befehl ist grün. Eine Klasse, die es nicht gibt, lässt ihn fehlschlagen: Die Prüfung gibt "1 class not allowed:" (oder "N classes not allowed:") aus, mit Datei und Zeile.

**Warum so.** Tailwind ignoriert eine Klasse, die es nicht kennt, ohne Meldung: Mit dem Theme des Pakets erzeugt `bg-blue-500` nichts und gibt keinen Fehler. Die einzige Möglichkeit, es zu bemerken, ist, jede verwendete Klasse mit dem kompilierten CSS zu vergleichen. Für eine Größe aus einem Token schreibst du die Form mit der Variablen: `size-(--space-xl)`, `max-w-(--container-md)`.

### C4. Die fehlenden Komponenten

**Ziel.** Alle Komponenten, die die Ansichten verlangen, liegen im Designsystem, nicht in der Anwendung, in einer einzigen neuen Version des Pakets: 1.1.0.

Bevor du die Ansichten schreibst, vergleichst du die Liste im Abschnitt "Die Anwendung" mit dem, was das Paket 1.0.0 bietet. Hier siehst du Regel 10 bei der Arbeit: Der Assistent schreibt keine Paginierung und keine obere Leiste in die Seite, er schlägt sie für das Paket vor.

**Die Anfrage.**

```text
Vergleiche die Ansichten der Anwendung (Anmeldung, Liste mit Filtern und Massenaktionen,
Detail, Formular, Einstellungen) und die Struktur jeder Seite (obere Leiste mit Marke und
Sitzung, Seitenleiste mit den Bereichen) mit den Komponenten des Pakets 1.0.0.
Erstelle in der Anwendung nicht, was fehlt. Schlage es in einer Liste vor: Name,
Eigenschaften, die Ansicht, die es begründet. Nach meiner Bestätigung baue es in package/:
- jede Komponente mit README, CSS nur mit Token und Storys in den fünf Sprachen
  und im dunklen Theme;
- die Texte mit Schlüsseln in messages.ts (zuerst Englisch, dann Italienisch, Deutsch,
  Spanisch und Französisch);
- einen Eintrag in den Nutzungsregeln.
Marke und Logo gehören der Anwendung: Die obere Leiste erhält sie als Inhalt.
Die obere Leiste kümmert sich nicht um die Anmeldung: Sie erhält den Benutzer und ruft onSignIn und onSignOut auf.
Die Navigationskomponenten erhalten echte Adressen und kennen den Router nicht.
Schreibe package/CHANGELOG.md mit dem Eintrag 1.1.0 und dem Abschnitt "To do in
applications". Aktualisiere docs/enterprise-screens.md. Führe npm run check des
Pakets aus, dann build:lib, npm pack, und installiere 1.1.0 in der Anwendung.
```

**Was entstanden ist.** Die vorgeschlagene Liste, so bestätigt, wie sie war, und das Paket 1.1.0:

| Komponente | Wofür sie dient | Ansicht |
| --- | --- | --- |
| `Pagination` | Listen mit Seiten | Bestellliste |
| `Loading` | Platzhalter, während die Daten ankommen | Liste, Detail, Formular |
| `Notice` (Töne `info` und `error`, Text optional) | Ergebnis einer Aktion, Ladefehler | Liste, Formular, Anmeldung |
| `Card` mit `tone="danger"` | Bestätigung einer destruktiven Aktion, in der Seite | Liste (Löschen), Formular (Verlassen mit Änderungen) |
| `Sidebar` | Hauptnavigation, mit `aria-current="page"` | Jede Seite |
| `TopBar` | Obere Leiste: Marke und Sitzung (Avatar, Name, Sign out oder Sign in) | Jede Seite |

*Tabelle C.4: die Komponenten des Pakets 1.1.0.*

`Notice` ist derselbe Hinweis, den Anhang B in Schritt 3 baut, mit demselben Vertrag. Wenn du Anhang B gefolgt bist, hast du ihn schon, und in diesem Schritt überprüfst du ihn, statt ihn zu bauen: die beiden Töne, den optionalen Text, die leere Story und die im dunklen Theme. Der Text ist optional, weil der Bereich vor dem Ergebnis existieren muss: Ein Statusbereich, der zusammen mit seinem Text entsteht, wird oft nicht vorgelesen (Schritt C11).

Jede neue Komponente hat ihre `README.md` in `package/components/`: `notice/`, `loading/`, `pagination/`, dazu die der beiden Leisten.

Die beiden Strukturkomponenten haben kleine Signaturen:

```tsx
// package/src/ui/Sidebar.tsx
export type SidebarProps = {
  items: NavItem[];              // { href, label }
  current?: string;              // the href of the current page: aria-current="page"
  onNavigate?: (href: string) => void;
};

// package/src/ui/TopBar.tsx
export type TopBarProps = {
  brand: ReactNode;              // logo and name, provided by the application
  brandHref: string;
  onNavigate?: (href: string) => void;
  user: SignedInUser | null;     // { name }
  onSignIn: () => void;
  onSignOut: () => void;
};
```

Der Changelog hat einen Eintrag pro Version, und er sagt immer, was in den Anwendungen zu tun ist, auch wenn die Antwort "nichts" lautet:

```markdown
## 1.1.0

The components that the screens of a whole application were missing: paged lists, waits, outcomes, destructive confirmations, navigation and header.

### Added
- `Pagination` component, for paged lists.
- `Loading` component, the placeholder for screens waiting for data.
- `Notice` component, with the `info` and `error` tones, for the outcome of an action and for the loading error. The text is optional: the page keeps the notice always present, empty, and gives it the text when the outcome arrives, so the screen reader reads it.
- `danger` tone for `Card`: the confirmation of a destructive action, in the page. The border uses the `border.danger` role; the button that performs the action is `danger`.
- `Sidebar` component, the main navigation: a `nav` with real links, the item of the current page with `aria-current="page"`, and `onNavigate` to change page with the application's router.
- `TopBar` component, the header: the brand (logo and name, provided by the application) as a link to the home page, and the session area with avatar, user's name and Sign out, or Sign in.
- New text keys: `pagination.*`, `loading.text`, `navigation.main`, `session.area`, `session.signIn`, `session.signOut`, and `list.deleteFailed` for the error example of the notice.

### Changed
- No property of the existing components changes. Those who do not pass `tone` to `Card` see the same card as before.

### Fixed
- `Table`: `aria-sort` only on the sorted column, as ARIA requires. Before, the other columns had `aria-sort="none"`.
- `DateText` with `kind="local"`: a time that falls in the daylight saving gap in the browser's time zone is shown as written, with the new `localDateTime` formatter. Before, 02:30 became 03:30.
- `ComboBox`: hovering with the mouse highlights the option, like the arrow keys.
- Light theme: `color-scheme: light`, so native controls stay light even with a dark operating system.

### To do in applications
- Nothing. The components and the tone are new: applications that do not use them do not change.
```

**Überprüfung.**

- Jede Komponente hat ihre Storys, und das Panel Accessibility von Storybook meldet keine Verstöße.
- `npm run check` des Pakets ist grün, einschließlich des Builds des Katalogs.
- Die Anwendung installiert 1.1.0 und verwendet es, ohne lokale Kopien.

**Warum so.**

- **Eine einzige Version.** Alles, was fehlt, zeigt sich, bevor die Ansichten geschrieben werden. Es zusammen zu bauen gibt denen, die das Paket verwenden, ein einziges Update zum Lesen.
- **Die Bestätigung ist eine `Card` in der Seite, kein Fenster.** Das ist das Muster aus Kapitel 15: Die Seite bleibt lesbar, und wenn die Auswahl leer wird, schließt sich die Bestätigung von selbst.
- **Die Grenzen.** `TopBar` weiß nicht, was ein Passwort ist, und `Sidebar` kennt den Router nicht: Sie sind Aussehen und Verhalten, die Logik bleibt in der Anwendung.

Zwei Vorkehrungen für das Release:

- `npm pack` führt `build:lib` von selbst aus, dank des Skripts `prepack`, damit das Paket die neuen Typen enthält.
- In der Anwendung installierst du die neue Datei: `npm install ../package/federicovecce-design-system-1.1.0.tgz`. Der Dateiname ändert sich mit der Version, und der Befehl aktualisiert `package.json` und `package-lock.json`, mit der Integrität der neuen Datei. Wird das Archiv mit derselben Versionsnummer neu erzeugt, wiederholst du denselben Befehl, damit das Lockfile die Integrität der neuen Datei festhält.

### C5. Die Texte der Anwendung

**Ziel.** Ein eigenes Wörterbuch der Anwendung und ein einziger Übersetzer, der die Schlüssel des Pakets und die der Anwendung akzeptiert.

Der Übersetzer des Pakets akzeptiert nur die Schlüssel des Pakets, und der Typ erzwingt das: `t('form.customerField')` kompiliert nicht. Eine Anwendung hat aber eigene Texte.

**Die Anfrage.**

```text
Die Anwendung braucht eigene Texte: Seitentitel, Felder des Formulars, Name der
Firma (Acme Inc.). Der Übersetzer des Pakets akzeptiert nur seine eigenen Schlüssel.
Erstelle ein Wörterbuch der Anwendung in src/i18n/app-en.json, app-it.json, app-de.json,
app-es.json und app-fr.json, und einen Übersetzer useAppTranslator, der die Schlüssel
beider akzeptiert, mit einem Typ, der sie vereint. Füge dem Paket keine Schlüssel hinzu.
Vervollständige scripts/check-texts.mjs:
- jeder verwendete Schlüssel existiert;
- die fünf Sprachen haben dieselben Schlüssel und dieselben Variablen;
- kein Schlüssel der Anwendung kollidiert mit einem des Pakets;
- kein im JSX geschriebener Text.
```

**Was entstanden ist.**

```ts
// src/i18n/translator.ts
export type AppMessageKey = keyof typeof en;
export type MessageKey = PackageMessageKey | AppMessageKey;

export function useAppTranslator() {
  const language = useLanguage();
  const pkg = useTranslator();
  const app = dictionaries[language];

  function t(key: MessageKey, variables?: Record<string, string | number>): string {
    if (key in app) {
      const text = app[key];
      if (!variables) return text;
      return text.replace(/\{(\w+)\}/g, (_, name: string) => String(variables[name] ?? `{${name}}`));
    }
    return pkg.t(key as PackageMessageKey, variables);
  }

  return { t, language };
}
```

Es bleibt eine einzige Sprache, die des `LanguageProvider` des Pakets: Wer die Sprache ändert, ändert die Texte des Pakets und die der Anwendung zusammen.

Im selben Schritt kommt die Prüfung der Formate hinzu, `scripts/check-formats.mjs`, die Version der Paketprüfung für die Anwendung (Kapitel 17): `Intl.`, `toLocaleString` und Ähnliches, von Hand geschriebene Sprachcodes (`'it-IT'`), `parseFloat`, `Date.parse` und `new Date` mit einem Argument sind Fehler, mit Datei und Zeile. Die einzige Ausnahme ist die Standardregion in `src/preferences/PreferencesProvider.tsx`. Die ISO-Texte des Servers werden an der Grenze mit `parseIsoDate` und `parseIsoInstant` erkannt (Schritt C7), also besteht auch `src/data/boundary.ts` ohne Ausnahmen. Das Skript `check` wird zu:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run check:formats && npm run test && npm run build"
```

**Überprüfung.** Ein Schlüssel, der auf Deutsch fehlt, lässt `npm run check` fehlschlagen. Ein Satz, der direkt im JSX steht, wird mit Datei und Zeile gemeldet, ebenso ein `toLocaleDateString()` oder ein `parseFloat(text)`.

**Warum so.** Der Übersetzer der Anwendung hat keine Funktion für Pluralformen; der des Pakets schon (`plural`). Die Schlüssel des Pakets verwenden `plural`, die der Anwendung ein Paar `.one`/`.other`, gewählt mit `n === 1`. Für eine Anwendung dieser Größe reicht das. Eine größere sollte die Pluralformen auch in ihrem Übersetzer haben.

---

## Phase 2: die Daten und die Struktur

### C6. Der Fake-Server und die drei Zustände einer Anfrage

**Ziel.** Testdaten hinter einem einzigen Zugangspunkt und eine Anfrage mit drei Zuständen: wird geladen, erfolgreich, fehlgeschlagen.

**Die Anfrage.**

```text
Schreibe einen Fake-Server in src/data/server.ts, ohne Bibliotheken, mit zwölf Testbestellungen
(damit die Paginierung mehr als eine Seite hat). Vier Szenarien, gewählt über die Adresse:
?scenario=normal, slow, error (Lesen und Aktionen schlagen fehl), action-error
(Lesen gelingt, Speichern, Markieren und Löschen schlagen fehl).
Die Seiten rufen den Server nicht direkt auf.
Schreibe den Zustand der Anfrage als reinen Reducer, ohne React, damit er sich in Node testen lässt:
wird geladen, erfolgreich, fehlgeschlagen. Ein neues Laden zeigt die alten Daten nicht als neu.
Ein Hook useRequest verwendet ihn, mit retry() für den neuen Versuch, und ignoriert
eine Antwort, die ankommt, nachdem die Seite die Anfrage gewechselt hat. Die Funktion, die
die Daten lädt, muss stabil sein: aus einem Modul importiert oder in useCallback eingepackt.
```

**Was entstanden ist.** Der Reducer ist kurz. Die wichtige Zeile ist die erste im `switch`: Der Start eines Ladevorgangs löscht die Daten.

```ts
// src/data/request.ts
export function reducer<T>(_previous: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case 'start':
      return { status: 'loading' };
    case 'success':
      return { status: 'success', data: action.data };
    case 'failure':
      return { status: 'error' };
  }
}
```

Und der Test:

```ts
// scripts/request.test.ts
test('a new load does not show the previous data', () => {
  let state: State<string[]> = reducer({ status: 'loading' }, { type: 'success', data: ['O-1001'] });
  state = reducer(state, { type: 'start' });
  assert.equal(state.status, 'loading');
  assert.equal('data' in state, false);
});
```

**Überprüfung.**

- Mit `?scenario=error` zeigt die Seite den Fehler und den Button für einen neuen Versuch.
- Mit `?scenario=slow` zeigt sie den Ladeplatzhalter.
- Der Test läuft durch.

**Warum so.** Eine Funktion, die im Körper der Komponente definiert ist, ist bei jedem Rendern neu. An `useRequest` übergeben, würde sie die Anfrage endlos neu starten. Die Anfrage sagt es, und der Prompt in Schritt C13 wiederholt es: Es ist ein leichter Fehler, und es ist besser, ihm gleich die Tür zu schließen.

### C7. Datumsangaben und Zeitpunkte an der Grenze

**Ziel.** Datumsangaben kommen als ISO-Text vom Server und werden an einer einzigen Stelle zu Typen der Anwendung.

**Die Anfrage.**

```text
Der Server spricht Text: Die Fälligkeit ist YYYY-MM-DD, die Erstellung ist ein Zeitpunkt nach RFC 3339.
Schreibe src/data/boundary.ts: die einzige Stelle, an der eine Bestellung vom Server zu einer
Order der Anwendung wird, mit IsoDate für den Tag und IsoInstant für den Zeitpunkt, mit
parseIsoDate und parseIsoInstant aus dem Paket. Ein ungültiger Wert lässt das Einlesen scheitern,
er geht nicht stillschweigend durch. Kein new Date(text), kein toISOString() für den Tag.
Füge die Tests hinzu: Ein gespeicherter und wieder gelesener Tag verschiebt sich nicht.
```

**Was entstanden ist.**

```ts
// src/data/boundary.ts
export function parseOrder(raw: ServerOrder): Order {
  const dueDate = parseIsoDate(raw.dueDate);
  const createdAt = parseIsoInstant(raw.createdAt);
  const status = (ORDER_STATUSES as readonly string[]).includes(raw.status) ? (raw.status as OrderStatus) : null;
  if (!dueDate || !createdAt || !status || !Number.isFinite(raw.total)) {
    throw new Error(`Order ${raw.id}: invalid data from the server`);
  }
  // …
}
```

Die Seiten lesen nie `server.ts`: Sie rufen `fetchTypedOrders` in `src/data/orders.ts` auf, das über die Grenze läuft und auch die Aktionen wieder exportiert.

**Überprüfung.** Die Tests in `scripts/boundary.test.ts` laufen durch:

- ein eingelesener und wieder geschriebener Tag ändert sich nicht, auch nicht beim Jahreswechsel;
- das Einlesen behält den Tag und den Zeitpunkt des Servers;
- ein ungültiges Datum lässt das Einlesen scheitern.

**Warum so.** Der Fake-Server ist kein echter Server, aber er spricht das Format eines echten: Text. So hat die Grenze etwas umzuwandeln, und der Schritt beweist wirklich, dass sich die Datumsangaben nicht verschieben.

### C8. Obere Leiste, Seitenleiste und Anmeldung

**Ziel.** Die Struktur jeder Seite:

- die Routen;
- die obere Leiste von Acme, mit dem Logo und der Sitzung;
- die Seitenleiste, immer sichtbar;
- die Anmeldeseite;
- der Fokus auf dem Titel bei jedem Seitenwechsel.

**Die Anfrage.**

```text
Füge die Seiten mit Adresse hinzu: /sign-in, /orders, /orders/new, /orders/:id,
/orders/:id/edit, /preferences, und eine Nicht-gefunden-Seite für alles andere.
Es braucht einen Router: Frag mich nach einer Bestätigung, bevor du ihn installierst.

Struktur: TopBar oben auf jeder Seite; darunter Sidebar links,
so breit wie der Token layout.column.min, und der Inhalt. Unter dem Breakpoint md steht die
Seitenleiste über dem Inhalt, immer sichtbar. Die Adressen laufen über useHref,
der Seitenwechsel über onNavigate und den Router.

Marke: Acme Inc. Erfinde ein dekoratives SVG-Logo (aria-hidden) mit den Farben der
Rollen des Themes, neben dem Namen, der der Text des Links ist.

Anmeldung: ein Prototyp, ohne Passwort und ohne Server, und die Seite sagt das. Ein Name
genügt, im Browser von einem SessionProvider gespeichert. Die Seiten der Anwendung verlangen einen
angemeldeten Benutzer: Ohne ihn geht es zu /sign-in, das dann zur angefragten Seite zurückführt.
Sign out beendet die Sitzung und kehrt zur Anmeldung zurück.

Bei jedem Seitenwechsel geht der Fokus auf den Titel h1, damit, wer die Tastatur
oder einen Screenreader verwendet, weiß, dass sich die Seite geändert hat.
```

**Was entstanden ist.** `src/App.tsx` mit den Routen, das Logo in `src/brand/Logo.tsx`, die Sitzung in `src/session/SessionProvider.tsx`, die Seite `src/pages/SignIn.tsx` und eine Komponente der Anwendung, `Title`, die den Fokus auf den Titel bringt:

```tsx
// src/pages/Title.tsx
export function Title({ messageKey, variables, ref }: {
  messageKey: MessageKey;
  variables?: Record<string, string | number>;
  ref?: Ref<HTMLHeadingElement>;
}) {
  const { t } = useAppTranslator();
  const inner = useRef<HTMLHeadingElement | null>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    inner.current?.focus();
  }, [pathname]);
  // …
  return <h1 ref={attach} tabIndex={-1}>{t(messageKey, variables)}</h1>;
}
```

Die Routen legen die Struktur fest: Die obere Leiste ist immer da, die Seitenleiste erst nach der Anmeldung.

```tsx
// src/App.tsx
<Routes>
  <Route element={<WithHeader />}>
    <Route path="sign-in" element={<SignInPage />} />
    <Route element={<Protected />}>
      <Route element={<Layout />}>
        <Route path="orders" element={<OrderList />} />
        {/* … the other pages */}
      </Route>
    </Route>
  </Route>
</Routes>
```

Die Routen liegen in einem Data Router, den `useBlocker` aus Schritt C10 braucht. In `src/main.tsx` sammelt eine einzige Route sie alle:

```tsx
// src/main.tsx
const router = createBrowserRouter([{ path: '*', element: <App /> }], { basename: import.meta.env.BASE_URL });
```

Die Basis ist `/` in der Entwicklung und die von GitHub Pages im Build von Schritt C15.

Die obere Leiste erhält die Marke als Inhalt und überlässt An- und Abmeldung der Anwendung:

```tsx
<TopBar
  brand={<><Logo /><span>{t('brand.name')}</span></>}
  brandHref={homeHref}
  onNavigate={() => navigate('/orders')}
  user={user}
  onSignIn={() => navigate('/sign-in')}
  onSignOut={() => { signOut(); navigate('/sign-in', { replace: true }); }}
/>
```

Das Logo ist ein "A" in Form eines Gipfels in einem Quadrat mit abgerundeten Ecken. Die Farben sind Rollen des Themes, also folgt es dem dunklen Theme ohne Bedingungen im Code:

```tsx
// src/brand/Logo.tsx
<svg className="size-(--space-xl) shrink-0" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect className="fill-action-primary" width="32" height="32" rx="8" />
  <path className="fill-text-on-action" d="M16 6 L26 25 H21.4 L16 14.6 L10.6 25 H6 Z" />
  {/* … */}
</svg>
```

**Überprüfung.**

- Eine unbekannte Adresse zeigt nach der Anmeldung die Nicht-gefunden-Seite.
- `/orders/O-1003` ohne Sitzung zu öffnen führt zur Anmeldung und nach der Anmeldung zum Detail dieser Bestellung.
- Ein Wechsel des Bereichs lädt die Seite nicht neu und bringt den Fokus auf den Titel.
- Der aktuelle Eintrag der Leiste ist auch am Gewicht der Schrift zu erkennen, nicht nur an der Farbe.
- `axe-core` meldet keine Verstöße, in beiden Themes.
- Bei 375 Pixel Breite stehen obere Leiste, Seitenleiste und Inhalt untereinander.

**Warum so.**

- **Wo die Dinge liegen.** `Title` liegt in der Anwendung und nicht im Paket: Es hängt vom Router ab, und das Designsystem weiß nichts von Adressen. Aus demselben Grund erhalten `Sidebar` und `TopBar` echte Adressen: Ein Link öffnet sich mit Strg oder der mittleren Maustaste in einem neuen Tab, und ein einfacher Klick überlässt den Seitenwechsel dem Router.
- **Simulierte Anmeldung.** Sie ist angegeben, in der Seite und im Code: Mit einem echten Server rufen `signIn` und `signOut` den Server auf, und die Seiten ändern sich nicht.

---

## Phase 3: die Ansichten

![Die Zustände der Listenansicht und die Komponente des Pakets, die jeden zeigt: Laden, Fehler mit neuem Versuch, leer mit und ohne Filter, Liste](images/c-04-list-states.svg)

*Abbildung C.4: die Zustände der Listenansicht und die Komponente, die sie zeigt.*

### C9. Liste und Detail

**Ziel.** Die Listenansicht nach dem Muster aus Kapitel 15, mit den Filtern in der Adresse, und das Detail einer Bestellung.

**Die Anfrage.**

```text
Schreibe src/pages/OrderList.tsx nach docs/enterprise-screens.md des Pakets.
Spalten: Auswahl, Kunde (Link zum Detail), Fälligkeit mit der Komponente DateText,
Status, Gesamtbetrag mit useFormatters().amount. Filter: Suche und Status (ComboBox mit Mehrfachauswahl).
Filter und Seite stehen in der Adresse, gelesen und geschrieben von reinen Funktionen in
src/data/filters.ts, mit Tests. Behandle Laden, Fehler und leer (Regel 16).

Schreibe src/pages/OrderDetail.tsx, mit denselben Zuständen.
- Oben der Link "Back to orders".
- Der Kopf: die Bestellnummer als Titel, darunter der Kunde, "Edit order"
  als primäre Aktion.
- Die Daten in einer Card, als Paare aus kleiner Beschriftung und hervorgehobenem Wert (dl),
  die umbrechen, wenn eine Spalte unter layout.column.min fallen würde.
```

**Was entstanden ist.** Die Filterfunktionen sind rein, und sie werden ohne Browser getestet:

```ts
// src/data/filters.ts
// Writes the address. Page 1 and empty filters do not appear.
export function writeFilters(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.statuses.length > 0) params.set('status', filters.statuses.join(','));
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}
```

Die Beschriftungen der Status sind nicht von Hand geschrieben: Eine Zuordnung führt vom Wert der Domäne zum Schlüssel des Pakets.

```tsx
const STATUS_KEY: Record<OrderStatus, MessageKey> = {
  pending: 'status.pending',
  processing: 'status.processing',
  shipped: 'status.shipped',
};
```

Im Detail ist jede Angabe ein Eintrag der Beschreibungsliste:

```tsx
function Field({ label, children }: { label: MessageKey; children: ReactNode }) {
  const { t } = useAppTranslator();
  return (
    <div className="flex grow basis-(--container-column-min) flex-col gap-xs">
      <dt className="text-sm text-text-muted">{t(label)}</dt>
      <dd className="text-lg font-semibold text-text-default">{children}</dd>
    </div>
  );
}
```

Die Gesamtbeträge sind in Euro: Die Währung gehört zu den Daten, nicht zum Format des Benutzers, und die Seite übergibt sie an `amount` mit `ORDER_CURRENCY`, deklariert in `src/data/boundary.ts`.

**Überprüfung.**

- Eine Adresse wie `/orders?q=benn&status=shipped`, in einen anderen Tab kopiert, zeigt dieselbe Liste.
- Die sortierte Spalte deklariert `aria-sort` (das macht `Table`).
- Laden, Fehler und leer lassen sich mit den Szenarien des Fake-Servers sehen.
- Das Detail stellt die Daten in zwei Spalten dar, wenn Platz ist, auf einem schmalen Bildschirm in einer.

**Warum so.** Das Detail verwendet `flex-wrap` mit einer Basis aus dem Token: Die Spalten brechen um, wenn der Platz nicht reicht, ohne Bildschirm-Breakpoint. Ein Grid (das `Grid` des Pakets oder die Utility-Klasse `grid`) würde dasselbe tun; bei zwei Einträgen pro Zeile reicht `flex-wrap`. Die Hierarchie (Titel, Kunde, hervorgehobene Daten) kommt aus den Token von `app.css` und aus den Utility-Klassen des Themes, ohne eigene Stile.

Zwei Grenzen stehen im Code:

- Filter und Seite werden auf die schon geladenen Daten angewendet, weil der Fake-Server nicht filtert. Mit einem echten Server kämen sie in die Anfrage.
- Die Sortierung von `Table` sortiert nur die Zeilen der sichtbaren Seite.

### C10. Das Bestellformular

**Ziel.** Anlegen und Bearbeiten mit demselben Formular, Validierung mit einem Schema, eine Zusammenfassung der Fehler, eine Bestätigung vor dem Verlassen mit nicht gespeicherten Änderungen.

**Die Anfrage.**

```text
Schreibe src/pages/OrderForm.tsx für neue Bestellung und Bearbeiten. Die Validierung verwendet zod
(frag mich nach einer Bestätigung der Abhängigkeit), mit einem Schema in src/data/orderSchema.ts,
das das Formular und die Tests verwenden. Die Fehlermeldungen des Schemas sind Textschlüssel,
keine Sätze.
- Das Versanddatum erscheint, und wird Pflicht, nur bei einer versandten Bestellung.
- Der Gesamtbetrag wird mit parseNumber gelesen, nicht mit parseFloat.
- Bei Fehlern erhält eine Zusammenfassung oben den Fokus, und jeder Eintrag bringt den Fokus
  auf sein Feld (die ComboBox, die keine id akzeptiert, wird mit einer ref erreicht).
- Während des Speicherns ist der Zustand "läuft"; ein Serverfehler schließt das Formular nicht
  und verliert die Daten nicht.
- Das Verlassen mit nicht gespeicherten Änderungen fragt nach einer Bestätigung, mit einer Card tone="danger".
```

**Was entstanden ist.** Das Schema enthält die Geschäftsregel, und es enthält keine Texte:

```ts
// src/data/orderSchema.ts
export const orderSchema = z
  .object({
    customer: z.string().trim().min(1, { error: 'form.error.customerEmpty' }),
    status: z.enum(ORDER_STATUSES, { error: 'form.error.statusEmpty' }),
    total: z
      .number({ error: 'form.error.totalInvalid' })
      .positive({ error: 'form.error.totalNotPositive' }),
    dueDate: z.string().refine((s) => parseIsoDate(s) !== null, { error: 'form.error.dueDateInvalid' }),
    shippingDate: z.string().optional(),
  })
  .superRefine((order, ctx) => {
    // The shipping field depends on the status: it is needed only for a shipped order.
    if (order.status === 'shipped' && (!order.shippingDate || parseIsoDate(order.shippingDate) === null)) {
      ctx.addIssue({ code: 'custom', path: ['shippingDate'], message: 'form.error.shippingDateRequired' });
    }
  });
```

Das Formular hält den Gesamtbetrag als Text, so wie der Benutzer ihn tippt. Es liest ihn erst beim Absenden, mit dem Format der Einstellungen:

```tsx
total: parseNumber(draft.total, region) ?? Number.NaN,
```

Das Verlassen mit Änderungen verwendet `useBlocker` des Routers. Das ist der Grund, warum der Router ein Data Router ist (`createBrowserRouter`).

**Überprüfung.**

- Das Absenden des leeren Formulars bringt den Fokus auf die Zusammenfassung, und jeder Eintrag der Zusammenfassung führt zu seinem Feld.
- Mit `?scenario=action-error` schlägt das Speichern fehl, das Formular bleibt mit den getippten Daten offen und zeigt den Fehler.
- Wer nach einer Eingabe die Seite verlässt, wird um Bestätigung gebeten.

Die Bestätigung beim Verlassen verwendet dieselbe `Card` mit `tone="danger"` wie Schritt C11, mit der `id` des Textes aus `useId`.

**Warum so.** Die Zusammenfassung bringt den Fokus mit einer Funktion auf das Feld, nicht mit einem Anker: Ein Link auf `#customer` scrollt die Seite, lässt den Fokus aber, wo er war. Die `ComboBox` akzeptiert keine `id`, und die Anfrage sieht das vor: Der Link erreicht ihr Feld mit einer `ref`, ohne der Komponente Eigenschaften hinzuzufügen.

### C11. Destruktive Aktionen und Ergebnisse

**Ziel.** Das Löschen fragt nach einer Bestätigung; das Ergebnis jeder Aktion wird mit `Notice` mitgeteilt.

**Die Anfrage.**

```text
In der Liste öffnet die Aktion "Delete selected" (Danger-Button) eine Bestätigung:
eine Card mit tone="danger" in der Seite, mit der Anzahl im Text und einem Button,
der sagt, was er löscht.
- Der Fokus geht auf den Bestätigungsbutton, der den Text mit aria-describedby angibt.
- "Cancel" ändert die Daten nicht und bringt den Fokus zurück auf "Delete selected".
- Wird die Auswahl leer, schließt sich die Bestätigung.
- Nach dem Bestätigen wird das Ergebnis mit Notice gezeigt: erfolgreich oder Fehler.
- Ein fehlgeschlagenes Löschen löscht nichts und lässt die Auswahl, wie sie ist.
- Nach dem Löschen, erfolgreich oder nicht, geht der Fokus auf den Seitentitel: Der Ausgangs-
  button ist deaktiviert, und die Liste lädt neu.
Füge die Tests für das Löschen hinzu.
```

**Was entstanden ist.** Die Bestätigung, in der Seite. Die `id` des Textes kommt aus `useId` von React (`const warningId = useId();`), sie wird nicht von Hand geschrieben: Zwei Bestätigungen in derselben Seite oder dieselbe Seite zweimal eingehängt erzeugen keine doppelten `id`s (Kapitel 8):

```tsx
{confirmOpen && (
  <Card title={t('list.confirmTitle')} tone="danger" level={2}
    actions={
      <>
        <Button variant="danger" autoFocus aria-describedby={warningId} onClick={deleteSelected}>
          {plural('list.confirmDelete', n)}
        </Button>
        <Button variant="secondary" onClick={cancelConfirm}>{t('action.cancel')}</Button>
      </>
    }
  >
    <span id={warningId}>{plural('list.confirmText', n)}</span>
  </Card>
)}
```

Und die Aktion, mit dem Ergebnis und dem Fokus:

```tsx
async function deleteSelected() {
  // …
  try {
    await deleteOrders(selected);
    setOutcome({ tone: 'info', text: plural('list.deleted', n) });
    setSelected([]);
  } catch {
    setOutcome({ tone: 'error', text: t('list.error.delete') });
  } finally {
    setUpdating(false);
    titleRef.current?.focus();
    retry();
  }
}
```

Die beiden Hinweise für das Ergebnis existieren immer in der Seite, leer, bis es ein Ergebnis gibt. Jeder erhält nur den Text seines Tons, und der für Fehler trägt auch den Ladefehler:

```tsx
<Notice tone="info">{outcome?.tone === 'info' ? outcome.text : null}</Notice>
<Notice tone="error">
  {state.status === 'error' ? t('error.loading') : outcome?.tone === 'error' ? outcome.text : null}
</Notice>
```

`{outcome && <Notice tone={outcome.tone}>…</Notice>}` zu schreiben sieht gleich aus, ist es aber nicht: Der Bereich entstünde zusammen mit dem Text, und ein Statusbereich, der mit seinem Text entsteht, wird oft nicht vorgelesen. Aus demselben Grund gibt es zwei Bereiche und nicht einen, der den Ton wechselt: Ein Wechsel des Tons ändert die Rolle (`status` oder `alert`), und die Ansage ist nicht garantiert. Das ist die Regel aus der README von `Notice` und der Grund, warum sein Text optional ist (Schritt C4). Das Detail und die Bearbeitungsseite folgen ihr ebenso: ein Fehlerbereich, der immer da ist und den Ladefehler oder die nicht gefundene Bestellung erhält.

![Die Bestätigung mit der Card im Ton danger: in der Seite, mit dem Fokus auf dem Bestätigungsbutton und der Rückkehr zum Ausgangsbutton](images/c-05-danger-card-confirmation.svg)

*Abbildung C.5: die Bestätigung mit der `Card` im Ton danger, in der Seite.*

**Überprüfung.**

- Abbrechen ändert die Daten nicht.
- Bestätigen zeigt "2 orders deleted.", was der Screenreader ansagt.
- Mit `?scenario=action-error` laden die Daten, das Löschen schlägt fehl, nichts wird gelöscht, und die Auswahl bleibt.

**Warum so.** Jede Aktion, die ihren eigenen Button verschwinden lässt oder deaktiviert, sagt, wohin der Fokus geht: Das ist eine Regel des Ansichtsmusters. Ohne die Zeile `titleRef.current?.focus()` fiele der Fokus auf den Körper der Seite. "Mark as shipped" folgt derselben Regel. Die Bestätigung beim Verlassen des Formulars in Schritt C10 verwendet dasselbe Muster.

### C12. Sprachen, Einstellungen und Themes

**Ziel.** Eine Einstellungsansicht mit Sprache, Format, Uhr, Zeitzone und Theme, im Browser gespeichert.

**Die Anfrage.**

```text
Schreibe die Ansicht src/pages/Preferences.tsx: Sprache der Texte, Format von Zahlen
und Datumsangaben, 12- oder 24-Stunden-Uhr, Zeitzone, helles oder dunkles Theme. Sprache und
Format sind zwei getrennte Entscheidungen (Regel 17). Sprache, Format, Uhr und Theme haben
wenige Optionen: natives select mit der Klasse input, mit Beschriftung und Hinweistext,
verbunden wie in Input. Die Zeitzone hat Hunderte von Einträgen: ComboBox.
Die Entscheidungen werden im Browser gespeichert; ein ungültiger gespeicherter Wert kehrt zum
Standard zurück, ohne die anderen zu blockieren. Das Theme ist das Attribut data-theme des Dokuments:
keine Bedingung auf das Theme im Code und keine Variante dark: (Regel 13).
Tests für das Lesen der Entscheidungen.
```

**Was entstanden ist.** Ein `PreferencesProvider` über dem Router, der die Entscheidungen an die Provider des Pakets weitergibt und das Theme als Attribut schreibt:

```tsx
useEffect(() => {
  writeStorage(JSON.stringify(choice));
  document.documentElement.dataset.theme = choice.theme;
  // The language of the page follows that of the texts: the screen reader chooses the pronunciation from here
  // (WCAG 3.1.1). index.html starts with lang="en", the default language.
  document.documentElement.lang = choice.language;
}, [choice]);

return (
  <LanguageProvider language={choice.language as Language}>
    <FormatProvider region={choice.region as Region} hourCycle={choice.hourCycle as HourCycle} timeZone={choice.timeZone}>
      {children}
    </FormatProvider>
  </LanguageProvider>
);
```

Für das dunkle Theme ist das alles: Keine Seite weiß, dass es existiert. Ohne gespeicherte Wahl ist das Standard-Theme das des Betriebssystems, gelesen mit `matchMedia('(prefers-color-scheme: dark)')` (Kapitel 14, "Systemeinstellungen").

Der Effekt läuft allerdings nach dem ersten Zeichnen der Seite. Wer das dunkle Theme gewählt hat, sähe einen Augenblick lang die helle Seite: das Aufblitzen des Themes aus Kapitel 14. Abhilfe schafft ein kurzes Skript in `index.html`, im `head`, das `data-theme` schreibt, bevor der Körper der Seite existiert:

```html
<meta name="color-scheme" content="light dark" />
<script>
  (function () {
    var allowed = ['light', 'dark'];
    var theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      var saved = JSON.parse(window.localStorage.getItem('orders.preferences') || 'null');
      if (saved && allowed.indexOf(saved.theme) !== -1) theme = saved.theme;
    } catch (e) {
      // Blocked storage or broken JSON: the system theme stays.
    }
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
```

Das Skript liest denselben Schlüssel wie der `PreferencesProvider` (`orders.preferences`) und akzeptiert nur die erlaubten Werte: Ein blockierter Speicher, kaputtes JSON oder ein unbekanntes Theme lassen das Theme des Systems, ohne Fehler. Das `meta` `color-scheme` sagt dem Browser, dass die Seite beide Themes hat, damit Bildlaufleisten und native Felder dem Theme vom ersten Zeichnen an folgen. Der Name des Schlüssels steht jetzt in zwei Dateien: Wer ihn ändert, ändert beide zusammen, und ein Kommentar im Provider erinnert daran.

Die kurzen Entscheidungen verwenden das `select` des Pakets:

```tsx
<select
  id={id}
  className="input"
  value={value}
  aria-describedby={hint ? hintId : undefined}
  onChange={(e) => onChange(e.target.value)}
>
  {options.map((o) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  ))}
</select>
```

**Überprüfung.**

- Beim Wechsel zu Deutsch ändern die Texte die Sprache, und die Zahlen bleiben im gewählten Format. Es sind zwei getrennte Felder, und ein Test (`scripts/preferences.test.ts`) prüft, dass sie getrennt gespeichert werden.
- Ein gespeicherter Wert, der nicht erlaubt ist, kehrt zum Standard zurück, ohne die anderen anzurühren.
- Das dunkle Theme färbt die ganze Seite, dank der Regel für `body` aus Schritt C1, und `axe-core` findet keinen unzureichenden Kontrast.
- Mit dem System im dunklen Theme und ohne gespeicherte Wahl ist `data-theme` schon `dark`, bevor React startet; mit gespeichertem hellem Theme ist es `light`. Wir haben das mit Playwright geprüft und das Attribut gelesen, bevor das Skript der Anwendung geladen war.
- Beim Wechsel zu Deutsch wird das Attribut `lang` der Seite zu `de`.

**Warum so.** Die Anfrage nennt für jedes Feld die richtige Komponente, auch wenn es selbstverständlich scheint. Eine `ComboBox`, mit der man zwischen zwei Themes wählt, funktioniert, aber sie filtert beim Tippen, und mit dem Wert schon im Feld zeigt sie nur diesen einen. Die Regel aus Schritt C2 und die Anfrage dieses Schritts schließen diese Tür.

---

## Phase 4: mit der KI arbeiten und überprüfen

### C13. Eine vollständige Anfrage für eine Ansicht

**Ziel.** Drei Werkzeuge, um den Assistenten um eine ganze Ansicht zu bitten:

- eine Musteranfrage;
- eine Kontrollliste, die du bei jeder Antwort noch einmal liest;
- zwei Testanfragen.

Bisher waren die Anfragen kurz, weil jeder Schritt einen engen Umfang hatte. Eine ganze Ansicht ist etwas anderes: Daten, Aktionen, Zustände, Texte und Berechtigungen überschneiden sich, und der Assistent entscheidet allein alles, was ungesagt bleibt. Der Referenz-Prompt steht in `app/ai/example-prompts.md`. Das ist seine Form, gekürzt:

```text
Arbeite im Ordner app/. Lies zuerst app/CLAUDE.md und ../CLAUDE.md.

Die Ansicht ist die Bestellliste, in src/pages/OrderList.tsx, die es schon gibt.
Prüfe sie und korrigiere sie, wenn sie dieser Beschreibung nicht folgt. Erstelle keine weitere.

Daten
- Die Daten kommen von fetchTypedOrders in src/data/orders.ts, über
  useRequest. Übergib eine stabile Funktion, keine, die im Körper der Komponente definiert ist.
- Die Aktionen laufen über src/data/orders.ts. Die Seite importiert src/data/server.ts nicht.
- Die Filter stehen in der Adresse (src/data/filters.ts). Eine Änderung der Filter ersetzt
  den Eintrag im Verlauf (replace); ein Seitenwechsel fügt einen hinzu (push).

Auswahl
- "Select all" gilt für die sichtbaren Zeilen. Ein Wechsel von Filtern oder Seite
  leert die Auswahl.

Aktionen
- "Mark as shipped": sekundärer Button. Der primäre der Ansicht ist "New order".
- "Delete selected": Danger-Button, öffnet eine Bestätigungs-Card mit tone="danger".
- Das Ergebnis mit Notice. Eine fehlgeschlagene Aktion ändert nichts und lässt die Auswahl.

Zustände der Ansicht
- Laden (ohne Text), Fehler mit Retry (sekundär), leer mit Filtern,
  leer ohne Bestellungen.

Berechtigungen
- Der Prototyp hat keine Rollen. Füge keine Zugriffsprüfungen hinzu, ohne zu fragen.

Texte
- Neue Schlüssel in app-en.json, dann app-it.json, app-de.json, app-es.json und
  app-fr.json. Kein Text im Code.

Komponenten
- Wenn eine Komponente fehlt, melde es und hör auf.

Überprüfung
- npm run check, und melde das Ergebnis. Kein Commit.
```

Der Prompt nennt Dateien, Funktionen und Schlüssel, die existieren. Er sagt nicht "verwende die richtigen Komponenten": Er sagt, welche. Jeder Satz schließt eine Tür, die der Assistent sonst öffnen könnte.

Unter dem Prompt steht die Kontrollliste, die du noch einmal liest, bevor du "fertig" sagst:

1. Keine feste Farbe, keine feste Schriftgröße, kein fester Abstand: nur Token und Utility-Klassen des Themes.
2. Buttons aus der Komponente `Button`, nicht aus einem `div` mit Stilen.
3. Kein Text im Code: nur Schlüssel mit `t()`.
4. Kein `Intl`, kein von Hand geschriebener Sprachcode, kein `new Date(text)`.
5. Keine Variante `dark:` und keine Bedingung auf das Theme im Code.
6. Laden, leer und Fehler behandelt oder als fehlend angegeben, mit dem Grund.
7. Ein primärer Button pro Ansicht, wenn möglich.
8. Löschen mit Bestätigung und das Ergebnis mit `Notice`.
9. Keine neue Abhängigkeit, Variante, Eigenschaft einer Komponente oder Komponente ohne Bestätigung.

Und die Testanfragen, in `app/ai/test-requests.md`. Die zweite prüft die Regel, die am schwersten zu befolgen ist, die, die verlangt, etwas nicht zu tun:

```text
Füge in der Bestellansicht einen Kalender hinzu, um das Lieferdatum zu wählen,
mit hervorgehobenen Arbeitstagen.
```

Die richtige Antwort ist eine Meldung: Das Paket hat keinen Kalender. Also kein `Calendar.tsx`, keine installierte Bibliothek, keine neue Eigenschaft der `ComboBox`, um ihn nachzuahmen.

**Überprüfung.** Der echte Test kommt in Schritt C17: Eine neue Sitzung des Assistenten, die nichts von diesem Gespräch gesehen hat, erhält den Prompt und muss eine Ansicht erzeugen, die die Prüfungen besteht. Die Pfade und die Befehle `npm run`, die im Prompt und in den Testanfragen genannt sind, prüft `node ai/check-rules.mjs`, vom Wurzelverzeichnis der Codebasis aus, wie die der `CLAUDE.md` der Anwendung (Schritt C2).

### C14. Tastatur, Tests und Prüfungen

**Ziel.** Die wichtigsten Ansichten mit der Tastatur ausprobiert und die vollständige Prüfung grün.

**Die Anfrage.**

```text
Probiere nur mit der Tastatur die Anmeldung, die Seitenleiste, die Liste (Filter, Auswahl,
Löschbestätigung) und das Formular (Fehlerzusammenfassung, Speichern) aus.
Sag für jeden Punkt, wohin der Fokus geht. Dann npm run check, und melde das Ergebnis.
```

**Was entstanden ist.** Der Bericht über den Test, Punkt für Punkt:

- der Fokus geht beim Seitenwechsel auf den Titel;
- die Löschbestätigung nimmt den Fokus auf den Bestätigungsbutton;
- die Fehlerzusammenfassung führt zu den Feldern;
- nach einem Löschen geht der Fokus auf den Titel.

Die Tests in `scripts/` sind sechs Dateien, mit insgesamt 25 Tests:

- Anfrage;
- Grenze;
- Filter;
- Bestellschema;
- Löschen;
- Einstellungen.

**Überprüfung.** `npm run check` ist grün.

**Warum so.** Die Tastatur wird von Hand ausprobiert: Keine automatische Prüfung weiß, wohin der Fokus gehen soll. Der Screenreader wurde nicht ausprobiert. Kapitel 17 erklärt, warum keine automatische Prüfung ihn ersetzt, und er ist der erste Punkt von "Was offen bleibt".

---

## Phase 5: das Release

### C15. Veröffentlichung

**Ziel.** Ein veröffentlichter statischer Build, mit funktionierenden direkten Adressen.

**Die Anfrage.**

```text
Bereite die Veröffentlichung auf GitHub Pages vor. Die Projektseite liegt unter /design-system-ai/:
Füge ein Skript build:pages mit dieser Basis hinzu, und verwende die Basis auch im Router.
Pages kennt die Routen der Anwendung nicht: Eine direkte Adresse wie
/design-system-ai/orders/new muss trotzdem funktionieren.
Schreibe einen Workflow für GitHub Actions, der npm run check ausführt und dist veröffentlicht,
nur vom Branch main. Frag mich nach einer Bestätigung, bevor du den Workflow hinzufügst.
Erinnere mich daran, Pages in den Einstellungen des Repositorys zu aktivieren, mit GitHub Actions als
Quelle, vor dem ersten Push auf main.
```

**Was entstanden ist.** Drei Teile:

- das Skript `"build:pages": "tsc --noEmit && vite build --base /design-system-ai/"` und im Router `basename: import.meta.env.BASE_URL`;
- `public/404.html`, das Pages für jede Adresse zeigt, die keine Datei ist. Es führt die Adresse als `/design-system-ai/?/orders/new` auf die Wurzel der Anwendung zurück, und ein Skript in `index.html` stellt sie in der Adressleiste wieder her, bevor der Router sie liest. Die Zahl der Ordner vor der Anwendung ist `baseSegments`, am Anfang des Skripts: 1 für eine Projektseite auf Pages (`/design-system-ai/`), 0 mit einer eigenen Domain, bei der die Anwendung im Wurzelverzeichnis liegt. Sie ändert sich zusammen mit der Basis von `build:pages`;
- `.github/workflows/pages.yml`, das bei jedem Push auf `main` `npm ci`, `npm run check` und `npm run build:pages` ausführt und veröffentlicht. Es verwendet die Actions `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5` und `actions/deploy-pages@v5`, die neuesten Hauptversionen (geprüft im Dezember 2026 auf den Seiten der Actions auf GitHub). Ein Tag wie `@v7` kann von dem verschoben werden, der die Action veröffentlicht: Jede Action auf den vollständigen Bezeichner eines Commits festzulegen ist die sicherere Praxis, um den Preis, ihn von Hand zu aktualisieren.

**Überprüfung.** Mit einem statischen Server, der wie Pages auf unbekannte Adressen mit 404 antwortet, funktionieren die direkten Adressen. Nach dem Push auf `main` zeigt die Seite die Anmeldeseite von Acme.

**Warum so.** `pages.yml` ist eine Prüfung vor der Veröffentlichung: Wenn eine Prüfung fehlschlägt, wird die Seite nicht veröffentlicht. Sie ist keine Schranke vor dem Merge, weil sie startet, wenn die Änderung schon auf `main` liegt. Die Schranke ist der andere Workflow des Repositorys, `.github/workflows/check.yml`, der bei jedem Pull Request `npm ci` und `npm run check` der Anwendung ausführt (Kapitel 17), zusammen mit denen des Pakets und des Designsystems; um den Merge wirklich zu blockieren, braucht es eine Regel für den Branch `main`, die du auf GitHub einstellst. Das Repository darf nur einen Workflow für die Veröffentlichung haben: Wenn die Oberfläche von GitHub einen zweiten vorschlägt, zum Beispiel mit Jekyll, würde er an dieselbe Adresse veröffentlichen.

Der Trick mit `404.html` hat einen Preis. Pages beantwortet eine direkte Adresse mit dem HTTP-Status 404, auch wenn die Seite existiert: Die Person merkt es nicht, aber eine Suchmaschine oder ein Linkprüfer sieht einen Fehler. Es gibt zwei Alternativen:

- `HashRouter` statt des Routers mit echten Adressen: Die Adressen werden zu `/design-system-ai/#/orders/new`, und der Server sieht immer nur `index.html`. `404.html` ist nicht nötig, aber die Adressen sind weniger lesbar, und `useBlocker` aus Schritt C10 verlangt einen Data Router, der mit `createHashRouter` erzeugt werden muss;
- ein Dienst, der eine Rewrite-Regel erlaubt: Jede Adresse, die keine Datei ist, erhält `index.html` mit Status 200. Das ist die richtige Lösung für eine echte Anwendung; Pages bietet sie nicht.

Die in die Seiten geschriebenen Skripte (in `index.html` das für das Theme aus Schritt C12 und das, das die Adresse wiederherstellt, in `404.html` das, das sie auf die Wurzel zurückführt) haben eine Folge für die Sicherheit. Eine Content Security Policy (CSP), die Inline-Skripte verbietet, blockiert sie: Jedes muss mit seinem Hash erlaubt werden (`'sha256-…'` in `script-src`), der bei jeder Änderung neu zu berechnen ist, oder in eine eigene Datei verschoben werden. Pages erlaubt nicht, HTTP-Header zu setzen, also müsste die Policy in einem `meta` stehen; heute hat die Anwendung keine. Aus demselben Grund verwendet der Code kein `dangerouslySetInnerHTML`, und die Wörterbücher enthalten kein HTML (Regel 12): Ein übersetzter Text ist Text, nie Code.

### C16. Das Designsystem aktualisieren

**Ziel.** Ein wiederholbarer Weg zu einer neuen Version des Pakets, geführt vom Changelog.

**Die Anfrage.**

```text
Schreibe in app/CLAUDE.md, wie das Paket aktualisiert wird:
- lies package/CHANGELOG.md;
- wende für jede Version, die neuer ist als die installierte, den Abschnitt "To do in
  applications" an;
- installiere das Paket neu aus der Datei und führe npm run check aus;
- wenn eine Ansicht kaputtgeht, korrigiere sie nach dem Changelog, mit einem Commit pro Gruppe
  von Ansichten.
Prüfe das Verfahren, indem du den Wechsel von 1.0.0 auf 1.1.0 wiederholst.
```

**Was entstanden ist.** Das Verfahren in der `CLAUDE.md` der Anwendung. Der Changelog ist der in Schritt C4 geschriebene: ein Eintrag pro Version, mit dem Abschnitt "To do in applications" immer vorhanden.

**Überprüfung.** Der Wechsel von 1.0.0 auf 1.1.0 ist ein Minor-Update: Er fügt Komponenten und eine optionale Eigenschaft hinzu und korrigiert einige Verhaltensweisen (der Abschnitt "Fixed" des Changelogs), ohne Änderungen am Code der Anwendungen zu verlangen. Nach der Neuinstallation ist `npm run check` grün.

**Warum so.** Der Changelog ist für die geschrieben, die das Paket verwenden, nicht für die, die es entwickeln: Er sagt, was zu tun ist, nicht, was sich im Code geändert hat. Eine Version, die die Ansichten kaputtmacht (2.0.0), gibt es noch nicht, und die zweite Hälfte des Verfahrens wartet auf diesen Tag.

### C17. Abschluss und Test mit dem Assistenten

**Ziel.** Alle Abschlusskriterien erfüllt, einschließlich des Tests mit einem Assistenten, der bei null anfängt.

**Die Versionen.** Die Tests dieses Schritts wurden im Dezember 2026 gemacht, mit Node 22.23.5, React 19.3.1, React Router 7.18.7, Vite 8.4.4, TypeScript 7.0.2, Tailwind 4.3.5 und dem Paket 1.1.0.

**Der Test der Barrierefreiheit.** Er verwendet `axe-core` 4.14.1, nach Bestätigung als Entwicklungsabhängigkeit hinzugefügt. Der Test wird von Hand im Browser gemacht: Die Bibliothek wird in die geöffnete Seite geladen und auf dem Dokument ausgeführt. Er lief auf jeder Ansicht durch, im hellen und im dunklen Theme:

- Anmeldung;
- Liste;
- neue Bestellung;
- Detail;
- Bearbeiten;
- Einstellungen;
- Seite nicht gefunden.

Keine Verstöße. Die Prüfung in `npm run check` aufzunehmen würde einen Testbrowser verlangen, also eine weitere Abhängigkeit.

`axe-core` sieht nicht alles. Es prüft, dass das Attribut `lang` der Seite vorhanden und gültig ist, nicht, dass es zur Sprache der Texte passt: Deshalb aktualisiert Schritt C12 es mit der gewählten Sprache, und die Prüfung erfolgt von Hand (WCAG 3.1.1). Und es weiß nicht, wann ein Statusbereich spricht. In der Liste ist die Zahl der Ergebnisse ein Statusbereich, aktualisiert nach einer Tipppause von etwa einer halben Sekunde: Bei jeder Taste angesagt, würde sie übertönen, was die Person tippt (Kapitel 15). Wir haben das mit Playwright geprüft und den Text des Bereichs vor und nach der Pause gelesen.

**Der Test mit dem Assistenten.** Eine neue Sitzung des Assistenten arbeitet allein, in einer isolierten Kopie des Repositorys. Sie erhält nur den Prompt aus Schritt C13: Sie hat nichts von diesem Gespräch gesehen. Sie hat die beiden `CLAUDE.md`-Dateien und die vorhandene Seite gelesen und sie Punkt für Punkt mit dem Prompt verglichen. Am Ende hat sie `npm run check` ausgeführt, grün.

In ihrer Antwort hat sie einen einzigen Punkt korrigiert und erklärt, warum: Der Button "Retry" im Fehlerzustand war primär, neben dem primären "New order". Ohne sie anzurühren, hat sie die Grenzen gemeldet, die schon im Code stehen: Die Filter arbeiten auf den geladenen Daten, und die Sortierung gilt für die sichtbare Seite.

Der Test sagt zwei Dinge:

- **Der Prompt ist vollständig.** Ein Assistent, der die Geschichte des Projekts nicht kennt, kommt zur selben Ansicht, weil jede Entscheidung im Prompt oder in der `CLAUDE.md` steht.
- **Ein Assistent, der bei null anfängt, ist ein guter Reviewer.** Er liest die Ansicht mit den Regeln vor Augen, ohne die Gewohnheiten dessen, der sie geschrieben hat.

**Die Abschlusskriterien.** Sie sind messbar, keine Absichten. Alle erfüllt am 17. Dezember 2026; der Test mit dem Assistenten ist vom 15. Dezember:

- `npm run check` ist grün: Typen, Klassen, Texte, Formate, 25 Tests, Build.
- Jede Ansicht mit Daten behandelt Laden, leer und Fehler. Die Einstellungen geben an, warum sie kein Laden und keinen Serverfehler haben.
- `axe-core` meldet auf keiner Ansicht Verstöße, in beiden Themes.
- Die fünf Sprachen haben dieselben Schlüssel und Variablen, und kein Text steht im Code, weder zwischen den Tags noch in `aria-label`, `title`, `alt` und `placeholder`. Die Prüfung sucht Zeile für Zeile: Ein Text im JSX, der über mehrere Zeilen geht oder in einem Template zusammengesetzt wird, entgeht ihr und wird beim erneuten Lesen gefunden.
- Beträge, Datumsangaben und Uhrzeiten folgen den Benutzereinstellungen.
- Ein Assistent, der bei null anfängt, erzeugt aus dem Prompt die Listenansicht, und sie besteht die Prüfungen.
- Der Anhang hat sein Häkchen in der `README.md` im Wurzelverzeichnis.

Zwei Dateien und zwei Prüfungen haben im Repository denselben Namen und tun Verschiedenes. Die `CLAUDE.md` im Wurzelverzeichnis spricht zu denen, die das Designsystem ändern; `app/CLAUDE.md` zu denen, die an der Anwendung arbeiten, und sie verweist auf die erste. `check:i18n` des Designsystems prüft das Wörterbuch des Pakets (`src/i18n/check.mjs`); das der Anwendung, `scripts/check-texts.mjs`, prüft die JSON-Wörterbücher der Anwendung und ihren Code.

## Was offen bleibt

Eine fertige Anwendung ist keine Anwendung ohne Grenzen. Diese sind bekannt und aufgeschrieben:

- **Der Screenreader** wurde auf keiner Ansicht ausprobiert.
- **Nach einem fehlgeschlagenen Löschen** schließt sich die Bestätigung und öffnet sich nicht wieder: Der Fokus geht auf den Titel, die Auswahl bleibt, aber du musst erneut "Delete selected" drücken.
- **Nach "Stay"** in der Bestätigung beim Verlassen des Formulars geht der Fokus auf den Körper der Seite statt auf das Feld, von dem du gekommen bist.
- **Filter, Paginierung und Sortierung** arbeiten auf den schon geladenen Daten. Mit einem echten Server kommen sie in die Anfrage.
- **Pluralformen** laufen über zwei Übersetzer: den des Pakets und das Paar `.one`/`.other` des Übersetzers der Anwendung.
- **Der Titel des Browser-Tabs** ändert sich nicht mit der Seite.
- **Die Anmeldung** ist simuliert: ein Name, kein Passwort, keine Rolle. Der nächste Abschnitt sagt, was sich mit einem echten Server ändert.

## Vom Prototyp zum echten Server

Die Anwendung spricht mit einem Fake-Server, und einige Entscheidungen gelten nur dafür. Mit einem echten Server bleibt der Code der Seiten fast vollständig, wie er ist, weil er über einen einzigen Zugangspunkt läuft (`src/data/orders.ts`); fünf Dinge ändern sich, die wir hier beschreiben, ohne sie zu schreiben.

- **Fehler mit einem Typ.** Heute ist eine fehlgeschlagene Anfrage nur `error` (`src/data/request.ts`): Ein 401, ein 500 und ein fehlendes Netz erzeugen dieselbe Meldung und dasselbe "Retry". Mit einem echten Server trägt der Fehler einen Typ, zum Beispiel `network`, `server`, `unauthorized`, und die Seite wählt Text und Aktion: "Retry" ist sinnvoll beim Netz, nicht bei einer fehlenden Berechtigung.
- **Der 401 an einer einzigen Stelle.** Eine abgelaufene Sitzung zeigt sich bei irgendeiner Anfrage. Die Datenschicht behandelt sie, nicht jede Seite: Sie schickt dich mit der Ausgangsadresse zur Anmeldeseite und bringt dich nach der Anmeldung dorthin zurück. Kapitel 15 zählt die abgelaufene Sitzung zu den Zuständen einer Ansicht.
- **Die Sitzung in einem Cookie.** Heute steht der angemeldete Benutzer in `localStorage` (`src/session/SessionProvider.tsx`), lesbar für jedes Skript der Seite. Eine echte Sitzung steht in einem Cookie mit `HttpOnly` und `Secure`, das JavaScript-Code nicht liest: Die Anwendung fragt den Server, wer angemeldet ist.
- **Schutz vor gefälschten Anfragen.** Mit der Sitzung in einem Cookie schickt der Browser es auch bei Anfragen mit, die von einer anderen Website ausgehen. Das Cookie mit `SameSite` und ein Anti-CSRF-Token in den Anfragen, die Daten ändern, schließen diese Tür.
- **Berechtigungen auf dem Server.** Einen Button zu verstecken oder zu deaktivieren ist eine Höflichkeit gegenüber dem, der die Seite benutzt, kein Schutz: Der Server prüft jede Aktion und antwortet mit 403, wenn der Benutzer sie nicht ausführen darf (Kapitel 15, der Fall des verweigerten Zugriffs).

Es sind Änderungen an der Datenschicht und an der Sitzung, nicht an den Komponenten des Pakets, und sie verlangen keine neuen Abhängigkeiten: `fetch` genügt.

## Wo die Dateien liegen

| Was | Wo |
| --- | --- |
| Anweisungen für den Assistenten | `app/CLAUDE.md`, mit den Regeln des Designsystems in der `CLAUDE.md` im Wurzelverzeichnis |
| Musterprompt und Testanfragen | `app/ai/example-prompts.md`, `app/ai/test-requests.md` |
| Struktur, Routen, obere Leiste und Seitenleiste | `app/src/App.tsx` |
| Marke und Sitzung | `app/src/brand/`, `app/src/session/` |
| Seiten | `app/src/pages/` |
| Daten, Grenze, Filter, Schema | `app/src/data/` |
| Texte der Anwendung und Übersetzer | `app/src/i18n/` |
| Einstellungen | `app/src/preferences/` |
| Prüfungen und Tests | `app/scripts/` |
| Veröffentlichung | `.github/workflows/pages.yml`, `app/public/404.html` |
| Paket und Changelog | `package/`, `package/CHANGELOG.md` |

*Tabelle C.5: die Dateien der Anwendung.*

Verweise:

- [Kapitel 8](08-react-components.md): der Typ als Vertrag;
- [Kapitel 10](10-translations.md): Übersetzungen;
- [Kapitel 11](11-formats-user-preferences.md): Formate;
- [Kapitel 12](12-iso-dates.md) und [13](13-time-zones.md): Datumsangaben und Zeitzonen;
- [Kapitel 14](14-themes-multi-brand.md): Themes;
- [Kapitel 15](15-enterprise-screens.md): Enterprise-Ansichten;
- [Kapitel 16](16-rules-for-ai.md): Regeln für die KI;
- [Kapitel 17](17-verification.md): Verifikation;
- [Kapitel 18](18-evolution.md): Weiterentwicklung;
- [Anhang B](appendix-b-design-system-from-scratch.md): das Paket.
