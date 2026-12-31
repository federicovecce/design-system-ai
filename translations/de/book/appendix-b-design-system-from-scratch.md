<!--
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Anhang B: ein Designsystem von Grund auf

Die Kapitel bauen das Designsystem Stück für Stück auf und erklären jede Entscheidung. Dieser Anhang geht den umgekehrten Weg: Er beginnt bei einem leeren Ordner, kopiert aus der Referenzversion, was schon fertig ist, und kommt Schritt für Schritt zu einem funktionierenden Designsystem, mit einem Storybook-Katalog und einem Paket, das in einer neuen Anwendung installiert ist.

Keine langen Erklärungen. Jeder Schritt hat drei Dinge: was zu tun ist, wie du prüfst, dass es erledigt ist, und den Verweis auf das Kapitel, das erklärt, warum.

Referenz: `design-system/chapter-15/`, die aktive Version nach Kapitel 15. Sie hat schon fünf Sprachen, die Formate des Benutzers, ISO-Datumsangaben und Zeitzonen, das dunkle Theme, eine zweite Marke und eine Beispielansicht. Dieser Anhang führt keine neue Version des Designsystems ein. Die Dateien und Befehle dieses Ordners werden mit ihrem Namen genannt. Alles, was es in diesem Ordner nicht gibt und was du schreibst, ist als **hinzuzufügen** gekennzeichnet: Der Code ist vollständig abgedruckt und wurde an einer Kopie des Ordners getestet, steht aber nicht in diesem Ordner. Der Hinweis und die Konfiguration für die Veröffentlichung sind im Paket des Repositorys, im Ordner `package/`, schon fertig.

![Die sieben Schritte, vom leeren Ordner zum Designsystem, mit der Wartung am Ende](images/b-01-seven-steps.svg)

*Abbildung B.1: die sieben Schritte, vom leeren Ordner zum Designsystem, mit der Wartung am Ende.*

## Bevor du anfängst

Für wen: für alle, die das Buch gelesen haben und ein eigenes System wollen, nicht das Beispielsystem.

Was du am Ende hast:

- ein Repository mit Token, typisierten React-Komponenten und Regeln für die KI;
- einen Storybook-Katalog, mit einem Befehl erzeugt, zum Veröffentlichen als statische Website;
- ein npm-Paket, installiert und verwendet in einer neuen Anwendung.

### Die Entscheidungen vor dem ersten Code

Diese Entscheidungen verändern die folgenden Schritte. Schreib sie in eine Datei, zum Beispiel `docs/decisions.md`: Sie wird das Erste sein, was ein Kollege oder ein KI-Assistent liest.

| Entscheidung | Frage | Wo sie gebraucht wird |
| --- | --- | --- |
| Name | Wie heißt das Paket? Mit einem Firmen-Scope, zum Beispiel `@my-company/design-system`? | Schritte 1 und 6 |
| Marke | Welche Farbe hat die Hauptaktion? Welche Schrift? | Schritt 2 |
| Sprachen | Welche Sprachen, und welche ist die Ausgangssprache? | Schritte 3 und 4 |
| Themes | Brauchst du das dunkle Theme? Gibt es mehrere Marken? | Schritt 4 |
| Anwendungen | Wie viele Anwendungen werden es verwenden, und mit welchem Stack? | Schritte 3 und 7 |
| Registry | Kommt das Paket in eine private oder eine öffentliche Registry? | Schritt 6 |
| Verantwortliche Person | Wer genehmigt einen neuen Token oder eine neue Komponente? | Wartung |

*Tabelle B.1: die Entscheidungen, die du vor dem Anfang triffst.*

Zum Stack: Das Buch verwendet React, TypeScript und Tailwind. Die Schritte 2 und 5, also Token, Regeln und Prüfungen, gelten für jeden Stack. Die anderen nicht: Schritt 1 installiert React und Storybook für React, Schritt 3 schreibt React-Komponenten, Schritt 6 baut eine React-Bibliothek. Mit einem anderen Stack bleibt die Reihenfolge der Arbeit, und die Werkzeuge ändern sich.

### Werkzeuge

- **Node.js 22.18 oder neuer**: Das ist das Minimum, um das System zu entwickeln, und die `package.json` aus Schritt 1 gibt es in `devEngines` an;
- **npm**, das mit Node kommt;
- **Git** und ein Editor.

Die Befehle in den Blöcken sind in jedem Terminal gleich: PowerShell unter Windows, das Terminal von macOS oder Linux.

### Was es schon gibt und was du hinzufügst

Der Referenzordner deckt die ersten vier Schritte ab, außer dem Hinweis. Der Rest wird hinzugefügt, und dieser Anhang sagt, wie.

| Was | In `design-system/chapter-15/` | In diesem Anhang |
| --- | --- | --- |
| Token im DTCG-Format, Build und Prüfungen | ja, in `tokens/` | Schritt 2 |
| Automatische Kontrastprüfung | ja: `tokens/contrast.mjs`, innerhalb von `check:tokens` (Kapitel 17) | Skript zum Kopieren oder Anpassen, Schritt 2 |
| Button, Input, Checkbox, Card, Grid, ComboBox, Table, DateText | ja, mit Storys, in `src/ui/` | Schritt 3 |
| Hinweis (Notice) | nein: Kapitel 15 nennt ihn unter den fehlenden Komponenten | Code hinzuzufügen, Schritt 3 |
| Paginierung, Ladeplatzhalter, Fehler mit Aktion zum erneuten Versuch | nein: fehlen auch in Kapitel 15 | nicht behandelt: vorzuschlagen (Schritt 3) |
| Ansichtsmuster | ja: `docs/enterprise-screens.md` und `example-app/enterprise.tsx` (Kapitel 15) | Schritte 3 und 7 |
| Sprachen | ja: Englisch, Italienisch, Deutsch, Spanisch und Französisch, in `src/i18n/` (Kapitel 10) | Schritte 3 und 4 |
| Formate, Datumsangaben und Zeitzonen | ja: `src/i18n/formats.ts` und `src/date/`, mit ihren Prüfungen und Tests (Kapitel 11, 12 und 13) | Schritt 4 |
| Dunkles Theme und zweite Marke | ja: `themes.dark` und `brands.brand-2` in `tokens.json` (Kapitel 14) | Schritt 4 |
| Kompakte Dichte | nein: In Kapitel 14 bleibt sie ein Vorschlag | Schritt 4 |
| Anweisungen für die KI | ja, `CLAUDE.md` im Wurzelverzeichnis der Codebasis | Vorlagen in Schritt 5 und in Anhang C |
| Prüfungen mit einem einzigen Befehl | ja, `npm run check` | Schritt 5 |
| Prüfung vor dem Commit | ja, `.githooks/pre-commit` im Wurzelverzeichnis der Codebasis (Kapitel 17) | Schritt 5 |
| CI-Pipeline | nicht im Ordner: `.github/workflows/check.yml` im Wurzelverzeichnis des Repositorys des Buchs (Kapitel 17) | Datei hinzuzufügen, Schritt 5 |
| Veröffentlichbares Paket | nein: `"private": true`, kein `exports` | Konfiguration hinzuzufügen, Schritt 6 |
| Automatisch ausgeführte Interaktionstests | nein: Das Vitest-Addon ist nicht installiert (Kapitel 9) | Schritt 5 |
| Visuelle Tests | nein: Kapitel 17 lässt sie als offene Entscheidung | Schritt 5 |

*Tabelle B.2: was im Referenzordner steht und was du hinzufügst.*

Ein Hinweis zur Lizenz. Der Code des Repositorys des Buchs steht unter der Lizenz GPL v3 (Datei `LICENSE`). Wenn du die Skripte in dein Repository kopierst und es dann weitergibst, gelten die Bedingungen dieser Lizenz. Wenn dein Designsystem eine andere Lizenz haben muss, nimm die Skripte als Beispiel und schreib sie neu.

## Schritt 1: das Repository

### Den Ordner anlegen

```bash
mkdir my-design-system
```

```bash
cd my-design-system
```

```bash
git init
```

```bash
npm init -y
```

### Die Abhängigkeiten installieren

Es sind dieselben wie in der `package.json` der Referenz, alles Entwicklungsabhängigkeiten, mit den Versionen, mit denen das Buch getestet wurde:

```bash
npm install --save-dev typescript@7.0.2 vite@8.4.2 react@19.3.1 react-dom@19.3.1 @types/react@19.3.3 @types/react-dom@19.3.0 @vitejs/plugin-react@6.3.1 tailwindcss@4.3.5 @tailwindcss/cli@4.3.5 @tailwindcss/vite@4.3.5 storybook@11.0.5 @storybook/react-vite@11.0.5 @storybook/addon-a11y@11.0.5
```

npm schreibt sie mit dem Zeichen `^` in die `package.json`, wie in der Referenz: Spätere kompatible Versionen sind erlaubt, und `package-lock.json` hält die installierten fest. Ohne die Nummern würde der Befehl die neuesten Versionen des Tages installieren, die eine andere Hauptversion haben können als die im Buch getestete.

### Die `package.json` vervollständigen

Öffne `package.json`. Setz den Namen ein, der am Anfang entschieden wurde, füge `"type": "module"` und `"private": true` hinzu (in Schritt 6 entfernt), dann den Block `devEngines` und die Skripte. Es sind die Skripte des Referenzordners, ohne Änderungen kopiert:

```json
{
  "type": "module",
  "private": true,
  "devEngines": {
    "runtime": { "name": "node", "version": ">=22.18", "onFail": "error" }
  },
  "scripts": {
    "validate:tokens": "node tokens/validate.mjs",
    "build:tokens": "node tokens/validate.mjs && node tokens/build.mjs",
    "check:tokens": "node tokens/validate.mjs && node tokens/build.mjs --check && node tokens/usage.mjs && node tokens/fixed-colors.mjs && node tokens/contrast.mjs",
    "build:css": "tailwindcss -i styles/app.css -o dist/app.css",
    "lint:css": "npm run build:css && node styles/lint.mjs",
    "dev": "vite",
    "build:app": "vite build",
    "storybook": "storybook dev -p 6006",
    "build:storybook": "storybook build -o storybook-static",
    "typecheck": "tsc",
    "check": "npm run check:tokens && npm run check:debts && npm run check:i18n && npm run check:formats && npm run check:dates && npm run check:timezones && npm run lint:css && npm run typecheck && npm run build:app && npm run build:storybook",
    "check:debts": "node docs/check-debts.mjs",
    "check:i18n": "node src/i18n/check.mjs",
    "check:formats": "node src/i18n/check-formats.mjs && node --test src/i18n/formats.test.mjs",
    "check:dates": "node src/date/check-dates.mjs && node --test src/date/iso.test.mjs",
    "check:timezones": "node --test src/date/timezones.test.mjs"
  }
}
```

`devEngines` gilt nur für alle, die das System entwickeln, also für alle, die in diesem Ordner `npm install` ausführen: Mit `"onFail": "error"` bricht die Installation ab (`EBADDEVENGINES`), statt mit einer Warnung weiterzulaufen. Der Referenzordner verwendet stattdessen `engines`, das auch für alle gilt, die das Paket installieren: npm warnt jede Anwendung mit einem älteren Node. Das Paket des Repositorys im Ordner `package/` gibt nur `devEngines` an: Die Komponenten laufen im Browser, und die Node-Version der Anwendung betrifft ihre Build-Werkzeuge. Wenn du auch die Anwendungen warnen willst, füge `engines` neben `devEngines` hinzu.

### Die Struktur anlegen

![Die Ordner des Referenz-Repositorys: CLAUDE.md, tokens, components, src mit ui, i18n und date, docs, example-app, styles und .storybook](images/b-02-repository-structure.svg)

*Abbildung B.2: die Ordner des Referenz-Repositorys.*

| Ordner oder Datei | Inhalt | Ausgangspunkt |
| --- | --- | --- |
| `tokens/` | `tokens.json`, die Skripte `lib.mjs`, `validate.mjs`, `build.mjs`, `usage.mjs`, `fixed-colors.mjs`, `contrast.mjs` und `example.ts`, der Typtest von `tokens.ts` | Die Skripte und `example.ts` werden kopiert; `tokens.json` wird in Schritt 2 geschrieben |
| `components/` | für jede Komponente: `README.md`, CSS, Beispiel-HTML | leer, gefüllt in Schritt 3 |
| `src/ui/` | die React-Komponenten und die Storys | leer, gefüllt in Schritt 3 |
| `src/i18n/` | `index.tsx` (Kontexte für Sprache und Format), `translator.ts` (der Übersetzer und der Typ `Language`), `check.mjs`, `messages.ts`, `glossary.md`; `formats.ts` mit `check-formats.mjs`, `formats.test.mjs` und der Story `Formats.stories.tsx` | Code und Prüfungen werden kopiert; Wörterbücher und Glossar gehen von denen der Referenz aus und werden in den Schritten 3 und 4 ergänzt |
| `src/date/` | `iso.ts` (ISO-Datumsangaben) und `timezones.ts` (Zeitpunkte und Zeitzonen), mit `check-dates.mjs`, `iso.test.mjs` und `timezones.test.mjs` | werden kopiert |
| `src/index.ts` | der einzige Punkt, aus dem Anwendungen importieren | geschrieben in Schritt 3 |
| `docs/` | `usage-rules.md`, `breakpoint.md`, `enterprise-screens.md`; `debts.md` mit seiner Prüfung `check-debts.mjs` (Kapitel 18) | werden kopiert und angepasst; `debts.md` behält die Schulden, die du mit dem Code kopierst |
| `example-app/` | zwei Testseiten: `index.html` mit `main.tsx` und `enterprise.html` mit `enterprise.tsx`; `error-examples.tsx`, die Zeilen, die der Compiler ablehnen muss | Die Seiten werden in Schritt 3 geschrieben; `error-examples.tsx` wird kopiert |
| `styles/` | `app.css` (Einstiegspunkt von Tailwind) und `lint.mjs` (Klassenprüfung) | werden kopiert |
| `.storybook/` | `main.ts` und `preview.tsx`, mit den Auswahlen Language, Time zone, Format, Theme und Brand | werden kopiert |
| `tsconfig.json`, `vite.config.ts` | TypeScript und Vite; `vite.config.ts` listet die Seiten auf, die gebaut werden | werden kopiert |
| `.gitignore`, `.gitattributes` | ausgeschlossene Dateien und generierte Dateien | werden kopiert |

*Tabelle B.3: Ordner und Dateien des Referenz-Repositorys.*

Die `.gitignore` der Referenz schließt `node_modules/`, `dist/`, `dist-app/` und `storybook-static/` aus. Die `.gitattributes` kennzeichnet die drei aus den Token generierten Dateien, sodass sie in Diffs eingeklappt erscheinen.

Die `package.json` der Referenz konfiguriert weder einen Linter noch einen Formatierer für den TypeScript-Code: Die Prüfung des Codes ist `tsc`, die der Klassen ist `styles/lint.mjs`. Wenn du einen willst, ist das eine Abhängigkeit mehr: Sie muss entschieden und in den Regeln festgehalten werden, nicht nebenbei hinzugefügt (Regel 7 von `CLAUDE.md`).

### Die erste `CLAUDE.md` schreiben

Mit Codex heißt die Datei `AGENTS.md`, am selben Ort und mit demselben Inhalt. Die Entsprechungen stehen in Kapitel 16, im Abschnitt "Wenn du Codex verwendest".

Am Anfang ist sie kurz. Sie sagt, wo die Dinge liegen, und legt die drei Regeln fest, die vom ersten Tag an gelten:

```markdown
# Instructions for the AI assistant

## Sources of truth

- Tokens: `tokens/tokens.json`. The files `tokens/tokens.css`, `tokens/tokens.ts`, and `tokens/theme.css`
  are generated: they are not edited by hand.
- Components: `src/ui/`. Before creating a new element, check whether it already exists.
- Interface texts: `src/i18n/messages.ts`.

## Rules

1. Use only tokens: no fixed color, spacing, or font values.
2. No text in the code: every text is a key of `messages.ts`.
3. No new dependencies without confirmation.

## How to work

- After a change to `tokens.json`, run `npm run build:tokens`.
- Do not commit or publish without an explicit request.
```

### Prüfen

In diesem Schritt gibt es noch nichts zu prüfen: `tsc` bricht ab, wenn es keine Dateien findet, und `check:tokens` liest den Ordner `components/`, der leer ist. Die ersten Prüfungen kommen in Schritt 2. Mach den ersten Commit.

Verweise: [Kapitel 1](01-why-a-design-system.md) für die Rolle der Anweisungsdatei; [Kapitel 6](06-from-tokens-to-code.md) für die Token-Skripte; [Kapitel 7](07-tailwind-css.md) für `styles/`; [Kapitel 8](08-react-components.md) für TypeScript, Vite und den Ordner `src/`; [Kapitel 10](10-translations.md) für `src/i18n/`.

## Schritt 2: die Token

### Die Werte wählen

Die erste Arbeit ist kein Code. Du brauchst drei Listen:

1. **Die primitiven Token**: die Markenfarben und eine Grauskala, die Abstandsskala, die Radien, die Schrift mit Größen, Stärken und Zeilenhöhe. Die Referenzdatei hat fünfzehn Farben (sieben Grautöne, zwei für die Marke, Weiß, drei Rottöne und zwei für die zweite Marke), fünf Abstände (von `xs` bis `xl`), zwei Radien (`sm`, `md`) und vier Schriftgrößen.
2. **Die semantischen Rollen**: wofür jede Farbe da ist. Nicht "Blau", sondern `action.primary`. Die Referenzdatei hat fünfzehn davon, in vier Gruppen: `action`, `text`, `surface`, `border`, dazu `focus`.
3. **Die Paare**: welcher Text auf welchem Hintergrund steht. Du brauchst sie sofort für den Kontrast.

Geh von den Rollen der Referenz aus und ändere die primitiven Token, auf die sie zeigen: Das ist der schnellste Weg zu einem vollständigen System mit deiner Marke.

Die Referenzdatei hat auch die Gruppen `themes` und `brands`, mit dem dunklen Theme und der zweiten Marke: Die passt du in Schritt 4 an. Wenn du sie nicht brauchst, kannst du sie entfernen, zusammen mit den primitiven Token, die nur sie verwenden: Die Validierung besteht auch ohne sie.

### `tokens.json` schreiben

Die Datei folgt dem DTCG-Standard. Jeder Token hat einen `$value` und einen `$type`. Eine Farbe ist ein Objekt mit `colorSpace`, `components` und `hex`, und die beiden Werte müssen übereinstimmen: Die Prüfung meldet den Unterschied.

```json
{
  "color": {
    "brand": {
      "600": {
        "$value": {
          "colorSpace": "srgb",
          "components": [0.121569, 0.435294, 0.470588],
          "hex": "#1f6f78"
        },
        "$type": "color"
      }
    }
  }
}
```

Die primitiven Token stehen in den Gruppen `color`, `space`, `radius` und `typography`. Die Rollen stehen in `semantic` und zeigen mit einer Referenz in geschweiften Klammern auf einen primitiven Token:

```json
"semantic": {
  "color": {
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$type": "color",
        "$description": "Background of the screen's primary action. One per screen."
      }
    }
  }
}
```

Jede semantische Rolle muss ihre `$description` haben: Die Prüfung verlangt sie, und sie ist der Text, den die KI liest, um die richtige Rolle zu wählen. Die Referenzdatei hat auch die Gruppe `layout` (Mindestbreite der Spalte, maximale Höhe der Liste, Seiten-Breakpoints) und die Gruppe `target` (Mindesthöhe von Touch-Bedienelementen: 2,75 rem, also 44 px).

### Validieren und generieren

```bash
npm run validate:tokens
```

```bash
npm run build:tokens
```

- `validate:tokens` prüft die Datei vor dem Build: erlaubte Typen, existierende Referenzen, stimmige Farben, eine `$description` für jede Rolle, keine doppelten CSS-Namen. Bei Themes und Marken prüft es, dass jede Ersetzung eine existierende Rolle betrifft und auf einen primitiven Token zeigt.
- `build:tokens` validiert und schreibt dann `tokens/tokens.css`, `tokens/tokens.ts` und `tokens/theme.css`.

Der dritte Befehl, `npm run check:tokens`, prüft außerdem, dass die generierten Dateien aktuell sind, dass die Komponenten nur existierende Variablen verwenden, dass keine Farbe von Hand geschrieben ist und dass die Rollenpaare den Kontrast bestehen. Er liest den Ordner `components/`: Er funktioniert vollständig ab Schritt 3, wenn die erste Komponente da ist.

![Die Token-Kette: die Datei validiert, gebaut und geprüft; darunter die Prüfungen, die innerhalb von npm run check laufen](images/b-03-token-pipeline-and-checks.svg)

*Abbildung B.3: die Token-Kette und die Prüfungen, die innerhalb von `npm run check` laufen.*

Die generierten Dateien werden nicht von Hand bearbeitet. Wenn eine Prüfung scheitert, korrigiere `tokens.json` oder die Komponente.

### Den Kontrast prüfen

In den Kapiteln 2 und 14 wird der Kontrast von Hand berechnet. Kapitel 17 hat daraus eine Prüfung gemacht: `tokens/contrast.mjs`, innerhalb von `check:tokens`, ohne Abhängigkeiten. Kopiere es mit den anderen Skripten von `tokens/`. Für jede Kombination aus Theme und Marke berechnet es das WCAG-2.2-Verhältnis einer Liste von Rollenpaaren und vergleicht es mit der Schwelle: 4,5:1 für Text, 3:1 für Feldrahmen, Fokus und Button-Formen.

Zwei Listen am Anfang der Datei musst du an deine Komponenten anpassen:

- **`PAIRS`**: Vordergrund, Hintergrund, Schwelle und wo das Paar vorkommt. Jedes Mal, wenn eine Komponente zwei neue Rollen nebeneinandersetzt, kommt das Paar in die Liste. Ein neues Theme oder eine neue Marke kommt von selbst in die Prüfung.
- **`KNOWN_LIMITS`**: die Paare, die aus einer erklärten Entscheidung unter der Schwelle bleiben. Jeder Eintrag nennt das genaue Paar (Theme, Marke, Vordergrund, Hintergrund), den Grund und ein `minimum`, das heutige Verhältnis. Das Skript gibt sie bei jedem Lauf mit dem Verhältnis aus und scheitert in drei Fällen: Ein Paar unter der Schwelle steht nicht in der Liste; ein Paar in der Liste fällt unter sein Minimum, mit einem Spielraum von 0,01 für Rundungen; ein Eintrag wird nicht mehr gebraucht, weil das Paar wieder über der Schwelle liegt.

Mit den Token der Referenz prüft das Skript 76 Paare in vier Kombinationen und gibt fünf bekannte Grenzen aus: die Form des primären und des Danger-Buttons auf dem dunklen Hintergrund, die sich auf den weißen Text verlässt (Kapitel 14 und 17). Die Verhältnisse sind die aus den Kapiteln 2 und 14: 5,83:1 für weißen Text auf `action.primary`, 6,45:1 für `text.danger` auf dem dunklen Hintergrund, 3,07:1 für den Rahmen des schreibgeschützten Felds im dunklen Theme.

Zwei Fälle bleiben bewusst außerhalb der Liste:

- der Text deaktivierter Bedienelemente, den die WCAG ausnehmen (Kapitel 2);
- der Rahmen `border.default`, der nicht nötig ist, um ein Element zu erkennen (Kapitel 2).

Wenn dein dunkles Theme ein helleres Grün für die Hauptaktion hat, kommen die Paare wieder über die Schwelle, und das Skript sagt es dir: Es hält an und verlangt, dass du die Einträge entfernst. Eine Liste, die sich leert, ist das Zeichen, dass das Theme besser geworden ist, und die Prüfung verhindert, dass die Liste größer bleibt als nötig. Eine Grenze, die sich verbessert, ohne die Schwelle zu überschreiten, hebt ihr Minimum an, im selben Commit: Die Liste der bekannten Grenzen ist eine Schuld, die nur sinken kann (Kapitel 18).

### Prüfen

- `npm run validate:tokens` gibt die Zahl der gültigen Token aus;
- `npm run build:tokens` schreibt die drei generierten Dateien;
- `npm run check:tokens` gibt `Contrast:` aus, ohne Paare unter der Schwelle außerhalb der bekannten Grenzen. Vor Schritt 3, solange `components/` leer ist, führe `node tokens/contrast.mjs` allein aus.

Verweise: [Kapitel 2](02-design-tokens.md) für primitive Token, Rollen, Namen und Kontrast; [Kapitel 14](14-themes-multi-brand.md) für den Kontrast im dunklen Theme; [Anhang A](appendix-a-dtcg.md) für das Format, Typ für Typ; [Kapitel 5](05-responsive.md) für Einheiten und Breakpoints; [Kapitel 6](06-from-tokens-to-code.md) für den Build und die generierten Dateien; [Kapitel 7](07-tailwind-css.md) für das Tailwind-Theme.

## Schritt 3: die Komponenten

### Die Reihenfolge

Bau eine Komponente nach der anderen, in dieser Reihenfolge: Die späteren verwenden die früheren. Die ersten sieben stehen im Referenzordner: Kopiere für jede die Datei nach `src/ui/`, ihre Storys und ihren Ordner in `components/`, und passe sie dann an deine Token an. Kopiere auch `src/ui/DateText.tsx` mit seiner Story (es hat keinen Ordner in `components/`): Die Musteransicht importiert es. Die letzte schreibst du mit dem Code dieses Anhangs.

![Die acht Komponenten in ihrer Reihenfolge. Grün: im Referenzordner vorhanden, mit dem Kapitel, das sie erklärt. Gestrichelt: der Hinweis, mit dem Code in diesem Anhang](images/b-04-component-order.svg)

*Abbildung B.4: die acht Komponenten in ihrer Reihenfolge; der Hinweis, der hinzuzufügen ist, ist gestrichelt.*

| Komponente | Name in React | Wo sie erklärt wird |
| --- | --- | --- |
| Button | `Button` | Kapitel 3 und 8 |
| Feld | `Input` | Kapitel 3 und 8 |
| Kontrollkästchen | `Checkbox` | Kapitel 15 |
| Card | `Card` | Kapitel 3 und 8 |
| Grid | `Grid` | Kapitel 4 und 8 |
| Combobox | `ComboBox` | Kapitel 4 und 8 |
| Tabelle | `Table` | Kapitel 4, 8 und 15 |
| Hinweis | `Notice` | dieser Anhang |

*Tabelle B.4: Komponenten, Namen in React und die Kapitel, die sie erklären.*

### Die vier Teile einer Komponente

1. **CSS und README** in `components/<name>/`, dazu eine Beispielseite in HTML, wo ein statisches Beispiel genügt. Das `README.md` sagt, wann die Komponente zu verwenden ist, welche Varianten und Zustände sie hat und welche Regeln gelten. Das CSS verwendet nur Variablen aus `tokens.css`. Das HTML zeigt die Varianten ohne React: In der Referenz haben es die Komponenten der Kapitel 3 und 4, nicht `Checkbox`, das einen Zustand hat, der sich nur aus dem Code setzen lässt. Auch der Hinweis kommt ohne aus: Er ergibt erst Sinn, wenn sich der Text ändert. Sein Beispiel sind die Storys.
2. **Die React-Komponente** in `src/ui/<Name>.tsx`. Die Varianten sind Typen: Ein unerwarteter String kompiliert nicht. Wo die Barrierefreiheit ein Attribut verlangt, macht der Typ es zur Pflicht: In `Button` kompiliert `iconOnly` ohne `aria-label` nicht.
3. **Die Storys** in `src/ui/<Name>.stories.tsx`: eine pro Variante und pro Zustand, dazu die schwierigen Fälle (langer Text, keine Daten, Fehler) und mindestens eine im dunklen Theme. Eine Variante ohne Story ist nicht fertig. Die Texte der Storys sind Schlüssel aus `src/i18n/messages.ts`, keine Sätze, die in die Datei geschrieben sind: So lässt sich jede Story in jeder Sprache ansehen.
4. **Der Export** in `src/index.ts`, dem einzigen Punkt, aus dem Anwendungen importieren.

Für jede Komponente schließt die Arbeit mit dieser Liste:

- [ ] Das README listet Varianten und Zustände auf;
- [ ] das CSS enthält keine festen Werte für Farbe, Abstand oder Schrift;
- [ ] sie lässt sich mit der Tastatur bedienen, und der Fokus ist sichtbar;
- [ ] es gibt eine Story für jede Variante und jeden Zustand und mindestens eine im dunklen Theme;
- [ ] die Texte der Storys sind Schlüssel, in jeder Sprache vorhanden;
- [ ] das Panel Accessibility von Storybook meldet keine Verstöße;
- [ ] `npm run check:tokens`, `npm run check:i18n`, `npm run lint:css` und `npm run typecheck` bestehen.

### Der Token, den es nicht gibt

Früher oder später braucht eine Komponente einen Wert, den die Token nicht haben: zum Beispiel ein Erfolgshinweis, der eine grüne Farbe verlangt, die die Rollen nicht haben. Das Verfahren ist immer dasselbe: Schreib den Wert nicht ins CSS, schlag den Token vor und füge ihn nach der Bestätigung mit seiner Beschreibung in `tokens.json` ein. Dann generiere mit `npm run build:tokens` neu und prüfe den Kontrast in jedem Theme.

Wenn der Wert eine Farbe ist, ist es fast immer eine neue Rolle in `semantic`, die auf einen primitiven Token zeigt. Du leihst dir keine existierende Rolle, nur weil sie heute die richtige Farbe hat: Eine Rolle wird nach ihrer Bedeutung gewählt, nicht nach der Farbe, die sie heute hat, und im dunklen Theme könnten die beiden auseinandergehen. Das ist der Abschnitt "Ausprobieren: eine Erfolgsfarbe hinzufügen" aus [Kapitel 2](02-design-tokens.md), von der Seite der Komponente gesehen.

### Der Hinweis (hinzuzufügen)

Der Hinweis sagt, was passiert ist, und verlangt nichts. Er bleibt in der Seite: Er ist kein Kasten, der erscheint und nach ein paar Sekunden verschwindet. Eine Meldung mit Zeitlimit ist allein nicht barrierefrei, weil Menschen, die einen Screenreader verwenden, sie vielleicht nicht rechtzeitig erreichen.

Er ist der Statusbereich aus Kapitel 15, `<p role="status">`, zu einer Komponente gemacht: dasselbe Verhalten, mit einem Aussehen und einem Ton für Fehler. Der Screenreader sagt ihn an, wenn sich der Text ändert. Deshalb existiert er immer in der Seite, auch leer: Ein Bereich, der zusammen mit seinem Text erzeugt wird, wird oft nicht angesagt.

Er erbt auch dessen Grenze. Zwei gleiche Ergebnisse hintereinander erzeugen denselben Text, und der zweite wird nicht vorgelesen. Er ist nicht die vorübergehende Benachrichtigung, die Kapitel 15 unter den fehlenden Komponenten aufführt, und er ersetzt sie nicht.

Der Hinweis verlangt keine Entscheidungen. Die Bestätigung einer zerstörerischen Aktion bleibt die aus Kapitel 15: eine `Card` in der Seite, mit dem Button `danger` und "Abbrechen". Der Hinweis kommt danach und sagt, wie es gelaufen ist.

Der folgende Code hat denselben Vertrag wie der `Notice`, den das Paket des Repositorys im Ordner `package/` seit Version 1.1.0 exportiert: derselbe Name, dieselben Töne, dieselben Klassen, dieselben Storys und dasselbe README. Wer diesem Anhang und dann Anhang C folgt, hat ihn schon und prüft ihn in Schritt C4, statt ihn zu bauen.

![Der Hinweis in seinen zwei Tönen, info und error, und leer: Er bleibt in der Seite und wird vom Screenreader angesagt](images/b-05-notice.svg)

*Abbildung B.5: der Hinweis in seinen zwei Tönen und leer.*

`components/notice/notice.css`:

```css
/*
 * Component: Notice. Colors: only semantic tokens.
 * The "error" tone also stands out by its text and border, not only by its color.
 */
.notice {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background-color: var(--color-surface-subtle);
  color: var(--color-text-default);
  font-size: var(--font-size-md);
}

.notice--error {
  border-color: var(--color-border-danger);
  color: var(--color-text-danger);
}

/* Empty: the region stays in the page, and in the accessibility tree, but takes up no space.
   display: none is not used, because it would also remove it from the screen reader. */
.notice--empty {
  padding: 0;
  border: 0;
}
```

`src/ui/Notice.tsx`:

```tsx
import type { ReactNode } from 'react';
import '../../components/notice/notice.css';

// Notice: communicates the outcome of an action. The text arrives already translated, as for Button.
// "error" uses role="alert" (read immediately); "info" uses role="status" (read when appropriate).
// The text is optional: a status region is read only if it already exists when the text
// changes. The page keeps it always present, empty, and gives it the text when the outcome arrives.
export type NoticeProps = {
  tone: 'info' | 'error';
  children?: ReactNode;
};

export function Notice({ tone, children }: NoticeProps) {
  const empty = children === undefined || children === null || children === false || children === '';
  return (
    <div
      className={`notice notice--${tone}${empty ? ' notice--empty' : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
```

Der leere Zustand ist eine Klasse, `notice--empty`, die der Wert bestimmt, der bei der Komponente ankommt: Du siehst sie im Code, im README und in den Storys, statt davon abzuhängen, wie der Browser ein Element ohne Text behandelt.

Der Rahmen von `1px` ist eine feste Größe, wie die der anderen Komponenten, und `npm run check:debts` bemerkt sie: Die Pixelwerte steigen von 24 auf 25, über die Obergrenze in `docs/debts.md`, und die Prüfung hält an. Für die Rahmenbreite gibt es keinen Token: Die Wahl ist, einen vorzuschlagen oder die Schuld zusammen mit den anderen Rahmen anzunehmen. In der Testkopie haben wir sie angenommen, und die Obergrenze ging im selben Commit auf 25. Das ist die Regel der Schulden: Eine Schuld kann wachsen, aber nur durch eine schriftliche Entscheidung.

Die Texte der Storys sind Schlüssel. Das Erfolgsergebnis gibt es schon in `src/i18n/messages.ts`: Es ist der Schlüssel `list.deleted` der Ansicht aus Kapitel 15, mit dem Plural für die Anzahl. Nur für die Fehlermeldung braucht es einen neuen Schlüssel. Sein Name unterscheidet sich von `list.error.delete`, dem Schlüssel, den die Anwendung aus Anhang C in ihrem eigenen Wörterbuch hat: Die Textprüfung der Anwendung lehnt einen Schlüssel ab, den es auch im Paket gibt. Auf Englisch, der Ausgangssprache, mit dem Kommentar, der den Kontext gibt:

```ts
  // Error message in the notice of the list: it says what did not happen and what to do.
  'list.deleteFailed': 'The deletion failed. Check your connection and try again.',
```

Auf Italienisch und Spanisch, die die vertraute Anrede verwenden (*tu*, *tú*):

```ts
  // it
  'list.deleteFailed': "L'eliminazione non è riuscita. Controlla la connessione e riprova.",
  // es
  'list.deleteFailed': 'No se ha podido eliminar. Comprueba la conexión y vuelve a intentarlo.',
```

Auf Deutsch und Französisch, die die förmliche Anrede verwenden (*Sie*, *vous*), die das Glossar vorschreibt:

```ts
  // de
  'list.deleteFailed': 'Das Löschen ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
  // fr
  'list.deleteFailed': 'La suppression a échoué. Vérifiez votre connexion et réessayez.',
```

Die deutschen, spanischen und französischen Übersetzungen bestehen `npm run check:i18n`, aber keine Person mit dieser Muttersprache hat sie durchgesehen: Das ist der Schritt, den Kapitel 10 denen überlässt, die die Sprache sprechen.

Die Storys verwenden eine Hülle, wie die von `Button` und `Checkbox`: Sie wählt den Schlüssel nach dem Ton und gibt den übersetzten Text weiter. Die Komponente `Notice` ändert sich nicht. `src/ui/Notice.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notice, type NoticeProps } from './Notice';
import { useTranslator } from '../i18n';

type Args = {
  tone: NoticeProps['tone'];
  // How many orders the action affected. With zero the region stays empty.
  n: number;
};

// Story wrapper: picks the key from the tone and passes the text to the Notice component, which does not change.
function TranslatedNotice({ tone, n }: Args) {
  const { t, plural } = useTranslator();
  if (n === 0) return <Notice tone={tone} />;
  return <Notice tone={tone}>{tone === 'error' ? t('list.deleteFailed') : plural('list.deleted', n)}</Notice>;
}

const meta = {
  title: 'Components/Notice',
  component: TranslatedNotice,
  args: { tone: 'info', n: 3 },
  argTypes: {
    tone: { control: 'inline-radio', options: ['info', 'error'] },
    n: { control: 'number' },
  },
} satisfies Meta<typeof TranslatedNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};

// The error text is the longest: it wraps inside the box, in every language.
export const ErrorTone: Story = { args: { tone: 'error' } };

// Without text the region exists but is not visible.
export const Empty: Story = { args: { n: 0 } };

// Dark theme: the two tones together. The red of the text comes from the theme.
export const DarkTheme: Story = {
  parameters: { theme: 'dark' },
  render: (args) => (
    <div className="flex flex-col gap-sm">
      <TranslatedNotice tone="info" n={args.n} />
      <TranslatedNotice tone="error" n={args.n} />
    </div>
  ),
};
```

Die Datei `components/notice/README.md`, vollständig:

```markdown
# Notice

Message that stays in the page and says what happened. The screen reader announces it when the text changes.

## When to use it

- For the outcome of an action: "3 orders deleted."
- For an error that concerns the page, not a field: "The deletion failed."

Do not use it to ask for a decision: the confirmation is a `Card` in the page, as in chapter 15. Do not use it for the error of a field: `Input` shows that. It is not a temporary notification (toast): it does not disappear by itself.

## Tones

| Tone | Appearance | Role |
|---|---|---|
| `info` | normal border and text | `role="status"`: announced without interrupting |
| `error` | danger border and text | `role="alert"`: announced immediately |

## States

- **With text**: the visible message.
- **Empty** (`notice--empty`): the region stays in the page and takes up no space.

## Rules

- **The region always exists**, even empty: put it in the page from the start and change only the text. Do not write `{outcome && <Notice …>}`.
- **One region per tone.** Do not change the `tone` of a region that already has a text: the role changes too, and the announcement is not guaranteed.
- **The text arrives already translated**, with the right plural. The component has no texts of its own.
- **An error says what did not happen and what to do.**
- **Do not move the focus to the notice**: the region gets itself read.
- **Known limit.** Two identical texts in a row are not announced again.

## Stories

`src/ui/Notice.stories.tsx`: info, error, empty, dark theme. The texts are keys of `src/i18n/messages.ts`.
```

Es gibt zwei Töne, weil die Token der Referenz zwei passende Rollen haben: den normalen Text und `text.danger`. Ein Erfolgston verlangt eine Farbe, die es nicht gibt: Das ist der Abschnitt "Ausprobieren: eine Erfolgsfarbe hinzufügen" aus Kapitel 2, und sie folgt dem Verfahren für den Token, den es nicht gibt.

Dann die Zeile in `src/index.ts`, neben den anderen Komponenten:

```ts
export { Notice, type NoticeProps } from './ui/Notice';
```

Zum Schluss die Dokumentation, die zur Komponente gehört. `docs/enterprise-screens.md` sagt noch, dass Meldungen ein `<p role="status">` sind. Mit der neuen Komponente muss die Zeile "Messages" der Komponententabelle aktualisiert werden und wird zu `Notice`. Die Liste der fehlenden Komponenten bleibt, wie sie ist. Die Zeile "Confirmation" bleibt eine `Card`, und die vorübergehende Benachrichtigung und der Dialog bleiben in der Liste der fehlenden.

Auch Regel 16 von `CLAUDE.md` muss aktualisiert werden. Heute nennt sie "the notification message" unter den fehlenden Komponenten und verlangt, sie zu melden und nicht zu bauen: Ein Assistent, der sie liest, würde sich weigern, `Notice` zu verwenden. Nach der Änderung nennt sie nur die Paginierung, den Ladeplatzhalter und die vorübergehende Benachrichtigung, und sie sagt, dass Ergebnisse `Notice` verwenden und Bestätigungen eine `Card` in der Seite bleiben. Eine Regel, die hinter dem Code zurückgeblieben ist, ist schlimmer als eine fehlende Regel.

### Wann du aufhörst

Der Mindestumfang hängt von der ersten Anwendung ab:

- **eine Website mit einem Formular**: Button, Feld, Card;
- **eine Anwendung mit Daten**: dazu Grid, Combobox, Tabelle und Kontrollkästchen, das die Zeilen auswählt;
- **eine Anwendung, die Daten ändert oder löscht**: dazu der Hinweis; die Bestätigung ist eine Card.

Paginierung, Ladeplatzhalter und eine Fehlermeldung mit Aktion zum erneuten Versuch stehen weder in diesem Anhang noch im Referenzordner. Du brauchst sie, sobald die Daten von einem Server kommen. Sie werden mit demselben Verfahren hinzugefügt: Vorschlag, Token, die vier Teile, Storys. Bis dahin verlangt Regel 16 von `CLAUDE.md`, dass jede Ansicht angibt, welche Zustände sie nicht behandelt.

Jede zusätzliche Komponente ist Code, der in jeder Sprache und jedem Theme gewartet werden muss. Füge eine hinzu, wenn sie in drei Ansichten mit demselben Verhalten vorkommt, wie `CLAUDE.md` verlangt, nicht vorher.

### Die Testanwendung

Schreib zwei Seiten. Die erste, `example-app/index.html` mit `main.tsx`, verwendet alle Komponenten, wie die der Referenz. Die zweite ist eine echte Ansicht: In der Referenz ist es `example-app/enterprise.html` mit `enterprise.tsx`, die Bestellliste aus Kapitel 15, mit Filtern, Auswahl, Massenaktionen und Detailpanel. Sie dienen zwei Zwecken: Sie zeigen die Komponenten zusammen, und `npm run build:app` scheitert, wenn eine Komponente in einer echten Seite nicht kompiliert.

Jede HTML-Seite muss in `vite.config.ts` unter `rollupOptions.input` aufgeführt sein: Eine Seite ohne Eintrag funktioniert in der Entwicklung und fehlt im Build.

Die Ansicht ist auch ein Muster: `docs/enterprise-screens.md` sagt, welche Komponenten sie verwendet, in welcher Reihenfolge, mit welchen Zuständen, und welche Fälle zu vermeiden sind. Es ist der Text, den der Assistent liest, bevor er die nächste Ansicht schreibt.

### Prüfen

```bash
npm run check
```

```bash
npm run storybook
```

Der erste Befehl führt alle Prüfungen aus. Der zweite öffnet den Katalog unter `http://localhost:6006`: Probiere bei jeder Story die Tastatur von Hand aus und sieh dir das Panel Accessibility an.

In der Testkopie, mit dem hinzugefügten Hinweis:

- `npm run check` besteht, mit 52 Token und 61 Schlüsseln in fünf Sprachen und mit der `px`-Obergrenze bei 25;
- die vier neuen Storys haben keine Verstöße im Panel Accessibility, auch die im dunklen Theme nicht;
- der leere Bereich ist in der Seite und nimmt keinen Platz ein; wenn er den Text erhält, sagt der Screenreader ihn an: sofort beim Ton `error`, ohne zu unterbrechen beim Ton info.

Verweise: [Kapitel 3](03-basic-components.md) für Button, Feld und Card; [Kapitel 4](04-advanced-components.md) für Grid, Combobox und Tabelle; [Kapitel 8](08-react-components.md) für die Typen und die Beispielanwendung; [Kapitel 9](09-storybook.md) für die Storys; [Kapitel 10](10-translations.md) für die Schlüssel und die Hülle der Storys; [Kapitel 14](14-themes-multi-brand.md) für die Storys im dunklen Theme; [Kapitel 15](15-enterprise-screens.md) für das Kontrollkästchen, das Bestätigungsmuster, den Statusbereich und die fehlenden Komponenten.

## Schritt 4: Sprachen und Themes

Sprachen und Themes berühren alle Komponenten. Deshalb ist der Mechanismus vom ersten Tag an da: Der Referenzordner enthält ihn schon, und in Schritt 3 verwenden ihn die Storys. In diesem Schritt passt du ihn an deine Entscheidungen an: deine Sprachen, dein dunkles Theme, deine Marken. Der Code wird in den Kapiteln 10 und 14 erklärt; hier findest du die Reihenfolge der Arbeit.

![Fünf Sprachen mal zwei Themes: drei Zellen, die du im Katalog immer öffnest, die anderen nur, wenn sich eine Rolle oder ein Text ändert](images/b-06-languages-and-themes-in-storybook.svg)

*Abbildung B.6: fünf Sprachen mal zwei Themes; die Zellen, die du immer öffnest, und die, die du öffnest, wenn sich eine Rolle oder ein Text ändert.*

### Die Sprachen

1. **Wähle die Ausgangssprache.** Sie ist die einzige, die eine Person von Hand schreibt. In der Referenz ist es Englisch: das Wörterbuch `en` von `src/i18n/messages.ts`. Die anderen Sprachen haben dieselben Schlüssel, und der Typ `Dictionary` kompiliert nicht, wenn einer fehlt.
2. **Gib deine Sprachen an.** In `src/i18n/translator.ts` gibt es drei Stellen: den Typ `Language`, die Liste `languages` und das Objekt `dictionaries`. Die Auswahl in Storybook liest die Liste, und die Prüfung findet die Wörterbücher von selbst. Um eine Sprache zu entfernen, entfernst du dieselben drei Einträge und ihr Wörterbuch.
3. **Schreib das Glossar, bevor du übersetzt.** Es ist `src/i18n/glossary.md`: die Begriffe des Produkts mit fester Übersetzung und der Ton jeder Sprache.
4. **Gib jedem Schlüssel einen Kontext.** Der Kommentar über dem Schlüssel, im Wörterbuch der Ausgangssprache, sagt, wo der Text erscheint, wer ihn liest und wie lang er sein darf. Der Name des Schlüssels sagt die Rolle (`action.save`), nicht den Inhalt.
5. **Übersetze mit der KI, sieh von Hand durch.** Schreib nur die Ausgangssprache; `npm run check:i18n` listet die Schlüssel auf, die in den anderen fehlen; der Assistent übersetzt sie mit dem Glossar und den Kommentaren; eine Person sieht die rechtlichen Texte, die kritischen Fehler und den Ton durch. Der Prompt steht in Kapitel 10.
6. **Setz nichts zusammen.** Ein Satz mit einer Zahl ist ein Schlüssel mit einer Variablen, und der Plural geht über `plural()`. Datumsangaben, Zahlen und Währungen werden mit `useFormatters()` formatiert, nie mit `Intl` in der Seite (Regel 17). Ein Status in den Daten ist ein Code (`'shipped'`), und der Text kommt aus einem Schlüssel (`status.shipped`): So hängen Filter und Aktionen nicht von der Sprache ab.
7. **Such nach Texten, die im Code geblieben sind.** Die Komponenten, die den Text als Eigenschaft erhalten, sind in Ordnung: `Button`, `Input` und der Hinweis aus diesem Anhang. In der Referenz bleiben einige Texte auf Englisch, der Ausgangssprache, egal welche Sprache ausgewählt ist: die internen Texte von `ComboBox` ("No results." und die Beschriftungen der Chips), die Storys von `Card`, `Grid`, `Table` und `ComboBox` und `example-app/main.tsx`. Die Ansicht `example-app/enterprise.tsx` ist schon umgestellt: Sie ist das Vorbild. Das ist die Schuld `texts` in `docs/debts.md`, auf die Regel 12 von `CLAUDE.md` verweist. In einem System, das jetzt entsteht, lohnt es sich, sie vor der zweiten Sprache zu schließen. `ComboBox` braucht neue Eigenschaften: Das meldet die Übung aus Kapitel 10.

Mit nur einer Sprache behältst du die Schlüssel trotzdem und lässt ein einziges Wörterbuch. Die zweite Sprache wird dann eine Datei mehr sein, keine Suche durch jede Ansicht.

Übersetzungsbibliotheken (Kapitel 10 stellt i18next und FormatJS vor) sind neue Abhängigkeiten: Sie werden entschieden, nicht nebenbei hinzugefügt. Das Kapitel nennt die Signale, die sagen, wann du sie brauchst.

### Formate, Datumsangaben und Zeitzonen

Der Referenzordner trennt die Sprache der Texte vom Format des Benutzers (Kapitel 11), speichert Datumsangaben in ISO (Kapitel 12) und Zeitpunkte in UTC (Kapitel 13). Der Code wird ohne Änderungen kopiert; anzupassen sind drei Entscheidungen:

1. **Die Format-Regionen.** Die Liste `regions` in `src/i18n/formats.ts` sagt, welche Formate der Benutzer wählen kann. Die Auswahl Format in Storybook liest sie.
2. **Die Testzeitzonen.** Die Liste `demoTimeZones` in `.storybook/preview.tsx` sagt, welche Zeitzonen der Katalog testet. Trag die deiner Benutzer ein, dazu eine weit entfernte.
3. **Die Feiertage.** Die Berechnungen der Arbeitstage erhalten die Feiertage als Liste: Die Liste gehört der Anwendung, nicht dem Designsystem.

Die Prüfungen sind `check:formats`, `check:dates` und `check:timezones`, schon innerhalb von `check`. Regel 17 und die Abschnitte "Dates" und "Time zones" von `CLAUDE.md` werden unverändert kopiert.

### Die Themes

1. **Liste die Rollen auf, die sich ändern**, nicht die Farben. In der Referenz gibt das dunkle Theme zehn Rollen an: Flächen, Texte, Rahmen und Fokus. Acht ändern ihren Wert; zwei Rahmen bleiben gleich, werden aber angegeben, damit ihr Kontrast auf dem dunklen Hintergrund festgehalten ist. Die Aktionen ändern sich nicht.
2. **Schreib das Theme in `tokens.json`**, in die Gruppe `themes`. Jeder Eintrag ersetzt eine Rolle, die es in `semantic` schon gibt, mit einer Referenz auf einen primitiven Token: nie ein fester Wert, nie eine andere Rolle. Das Theme gibt in `$extensions` an, ob es hell oder dunkel ist. Die Validierung prüft jeden dieser Punkte.
3. **Generiere neu** mit `npm run build:tokens`. Der Build der Referenz schreibt schon einen Block `[data-theme="dark"]` in `tokens/tokens.css` und in `tokens/theme.css`: Er muss nicht erweitert werden.
4. **Prüfe den Kontrast in jedem Theme** mit `npm run check:tokens`, das das Skript aus Schritt 2 ausführt. Eine Rolle, die nicht besteht, wird im Theme korrigiert, nicht in der Komponente. Wenn kein primitiver Token passt, schlägst du einen neuen vor: In Kapitel 14 ist das die Geschichte von `color.neutral.800`.
5. **Fass die Komponenten nicht an.** Wenn eine Komponente die Farbe erst nach einer Änderung an ihrem CSS wechselt, enthielt sie einen festen Wert oder einen primitiven Token. Im Code gibt es keine Bedingungen auf das Theme, und mit Tailwind verwendest du die Variante `dark:` nicht: `npm run lint:css` lehnt sie ab.
6. **Füge pro Komponente eine dunkle Story hinzu**, für die riskantesten Zustände. Du setzt sie mit `parameters: { theme: 'dark' }`, wie in den Storys aus Schritt 3.
7. **Schalte das Theme in der Anwendung ein.** Das Theme ist das Attribut `data-theme="dark"` auf `<html>` oder auf einem Container. Das Attribut ändert die Variablen, es malt nichts: Der Container muss `surface.default` als Hintergrund und `text.default` als Textfarbe haben. Ohne das bekommt die Seite im dunklen Theme den dunklen Standardhintergrund des Browsers: Es scheint zu funktionieren, aber die Cards haben eine andere Farbe als die Seite (Kapitel 15). Das Skript, das sich die Wahl des Benutzers merkt, wird in Kapitel 14 beschrieben und steht nicht im Repository.

### Die Marken

Eine zusätzliche Marke ist ein Eintrag in `brands`, keine Kopie der Komponenten. Sie ersetzt einige Rollen durch eigene primitive Token: In der Referenz ändert `brand-2` `action.primary`, `action.primaryHover` und `focus`. Der Build schreibt sie als Block `[data-brand="brand-2"]`.

Drei Dinge solltest du wissen, bevor du eine hinzufügst:

- **Gib ihr ihren echten Namen.** `brand-2` ist ein Beispielname.
- **Wenn Theme und Marke dieselbe Rolle ersetzen, gewinnt das Theme**, auch wenn sie auf verschiedenen Elementen stehen. Ein vom Build generierter Block garantiert das.
- **Eine Marke hat in jedem Theme dieselben Werte.** Wenn eine Marke im dunklen Theme andere Farben verlangt, genügt dieser Mechanismus nicht: Kapitel 14 erklärt die Grenze und den Weg über den Resolver.

Mit einer einzigen Marke entfernst du `brands` und die primitiven Token `brand2`: Die Validierung besteht auch ohne sie.

### Die Dichte

In Kapitel 14 ist die kompakte Dichte ein Vorschlag, kein Code: Sie würde neue Token und eine erweiterte Validierung brauchen. Im Referenzordner gibt es nichts zu kopieren. Wenn du sie brauchst, ist der Vorschlag des Kapitels der Ausgangspunkt.

### Prüfen

- `npm run check:i18n` gibt die Zahl der Schlüssel und Sprachen aus, ohne Fehler;
- `npm run check:tokens` validiert Themes und Marken und prüft die generierten Dateien;
- `npm run check:tokens` findet keine Paare unter der Schwelle außerhalb der bekannten Grenzen, in keiner Kombination;
- `npm run check:formats`, `npm run check:dates` und `npm run check:timezones` bestehen;
- im Katalog ändern die Auswahlen Language, Format, Time zone, Theme und Brand die Storys, ohne die Komponenten zu ändern.

Du musst nicht jede Kombination öffnen. Das Kriterium aus Kapitel 14: Du prüfst eine Kombination, wenn sich eine Rolle ändert, die die Komponente verwendet. Bei den Sprachen sieh dir die Storys `LongText` in der Sprache mit den längsten Wörtern an: In der Referenz ist es Deutsch.

In der Testkopie: Wenn Deutsch aus den drei Stellen und aus der Wörterbuchdatei entfernt wird, bestehen `tsc` und `check:i18n` mit vier Sprachen, die Ansicht eingeschlossen; wenn `brands` und die primitiven Token `brand2` entfernt werden, oder auch `themes`, besteht `tokens/validate.mjs`.

Verweise: [Kapitel 10](10-translations.md) für Schlüssel, Plurale, Formate, Sprachen von rechts nach links, Bibliotheken und Übersetzung mit der KI; [Kapitel 14](14-themes-multi-brand.md) für dunkles Theme, Marken und Dichte; [Kapitel 15](15-enterprise-screens.md) für Texte und Themes in einer ganzen Ansicht.

## Schritt 5: Regeln und Prüfungen

### Die vollständige `CLAUDE.md`

Die Datei aus Schritt 1 wächst zusammen mit dem System: Jedes Kapitel des Buchs schließt mit den Regeln, die es hinzufügt. Am Ende hat sie diese Abschnitte, wie die im Wurzelverzeichnis der Codebasis:

| Abschnitt | Was er enthält |
| --- | --- |
| Index by topic | die Regeln nach Thema gruppiert, und welche Aktionen eine Nachfrage verlangen |
| Sources of truth | wo Token, Komponenten, Nutzungsregeln, Texte und Glossar liegen; welche Dateien generiert sind; welche Version aktiv ist |
| Rules | die nummerierten Regeln: Token, Wiederverwendung, Varianten, Barrierefreiheit, Texte, Abhängigkeiten, Tailwind, React, Storys, Übersetzungen, Themes, Marken, Kontrast pro Theme, Ansichten und Formate |
| Abschnitte nach Thema | Datumsangaben, Zeitzonen, Responsive, was ins Designsystem kommt |
| How to work | was vor einer Änderung zu lesen ist; wie ein Token vorgeschlagen wird; was ohne Anfrage nicht zu tun ist |
| Example | eine Anfrage, mit dem Code, der geschrieben werden soll, und dem, der nicht geschrieben werden soll |

*Tabelle B.5: die Abschnitte der Anweisungsdatei.*

Vier Kriterien, um sie zu schreiben:

- **Jede Regel hat eine Prüfung oder ein Beispiel.** "Verwende nur Token" wird von `check:tokens` geprüft; "klare Texte" hat das Beispiel "Speichern", nicht "OK". Eine Regel ohne beides wird ignoriert. In der Referenz hat Regel 15, zum Kontrast pro Theme, seit Kapitel 17 ihre Prüfung: das Skript aus Schritt 2. Die Regeln zu Responsive haben dagegen keine, und sie sagen es.
- **Sie sagt auch, was nicht fertig ist.** Regel 12 verweist auf die Schuld `texts` in `docs/debts.md`, die die Dateien auflistet, deren Texte noch keine Schlüssel sind: So nimmt der Assistent sie nicht als Vorbild zum Kopieren. Regel 16 nennt die fehlenden Komponenten und verlangt, sie zu melden, statt sie zu bauen.
- **Die Pfade sind echt.** Wenn die Datei `src/ui/` sagt, existiert der Ordner. Ein falscher Pfad lässt dich allem anderen misstrauen.
- **Kurz.** Die Einzelheiten stehen in `docs/usage-rules.md` und in den READMEs der Komponenten; `CLAUDE.md` verweist darauf.

Die vollständige Methode, mit Beispielen dafür, was zu tun ist und was nicht, ist das Thema von Kapitel 16.

### Die Prüfungen

| Befehl | Was er prüft | Im Referenzordner |
| --- | --- | --- |
| `npm run check:tokens` | gültige Token, aktuelle generierte Dateien, existierende Variablen, keine von Hand geschriebene Farbe, Kontrast der Rollenpaare in jedem Theme und jeder Marke | ja |
| `npm run check:i18n` | dieselben Schlüssel und dieselben Variablen in jeder Sprache | ja |
| `npm run check:formats` | kein `Intl` und kein Sprachcode außerhalb des Formatmoduls; Tests der Formatierer | ja |
| `npm run check:dates` | keine Form, die den Tag verschiebt; Tests der ISO-Datumsangaben | ja |
| `npm run check:timezones` | Tests von Zeitzonen, Zeitumstellungen und Wiederholungen | ja |
| `npm run lint:css` | die Klassen existieren im Theme, keine beliebigen Werte, keine Variante `dark:` | ja |
| `npm run typecheck` | Typen von Komponenten, Storys und Testanwendung | ja |
| `npm run build:app` | die Seiten der Testanwendung kompilieren, die Ansicht eingeschlossen | ja |
| `npm run build:storybook` | der Katalog lässt sich bauen | ja |

*Tabelle B.6: die Prüfbefehle und was sie prüfen.*

`npm run check` führt sie nacheinander aus und hält bei der ersten an, die scheitert. Verwende es vor jedem Commit und vor jeder Veröffentlichung.

Zwei Dinge tut `check` nicht:

- **Es führt die `play`-Funktionen der Storys nicht aus.** Sie laufen, wenn du die Story im Katalog öffnest. Um sie alle zusammen auszuführen, brauchst du das Storybook-Addon für Vitest, mit Vitest und einem Testbrowser: Das sind neue Abhängigkeiten, beschrieben in Kapitel 9.
- **Es vergleicht nicht das Aussehen.** Ein visueller Test speichert ein Bild jeder Story und vergleicht es mit dem vorherigen. Kapitel 17 nennt die Entscheidungen, die vor seiner Einführung zu treffen sind, und lässt ihn als offene Entscheidung.

### Die CI-Pipeline

Der Referenzordner hat keine Pipeline. Diese Datei ist **hinzuzufügen**, und sie ist ein Beispiel für GitHub Actions: Speichere sie als `.github/workflows/check.yml`. Für diesen Anhang wurde sie nicht ausgeführt; die beiden Befehle, die sie startet, schon. Die Nummern nach dem At-Zeichen (`@v7`) sind die Hauptversionen der beiden Actions (geprüft im Dezember 2026 auf den Seiten der Actions auf GitHub): Prüfe vor dem Speichern, welche die neueste ist. Ein Tag wie `@v7` kann von der Person verschoben werden, die die Action veröffentlicht; die Action auf die vollständige Kennung eines Commits festzulegen ist die sicherere Praxis. Das Repository des Buchs hat ein umfassenderes Beispiel, `.github/workflows/check.yml`, mit einem Job für jeden Ordner.

```yaml
name: check
on:
  pull_request:
  push:
    branches: [main]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run check
```

Mit einem anderen Dienst ändert sich die Datei, nicht die Befehle: `npm ci` in einer sauberen Umgebung, dann `npm run check`. Im Dienst ist eine Regel einzustellen: Eine Änderung kommt nicht in den Hauptbranch, wenn `check` scheitert.

Solange es die Pipeline nicht gibt, deckt die Prüfung vor dem Commit aus Kapitel 17 die tägliche Arbeit ab: Kopiere `.githooks/pre-commit`, entferne die Zeile `node ai/check-rules.mjs` (dein Repository hat dieses Skript nicht), passe den Ordner an, in dem es `npm run check` ausführt, und schalte es mit `git config core.hooksPath .githooks` ein. Mit `--no-verify` lässt es sich überspringen, und deshalb ersetzt es die Pipeline nicht.

Verweise: [Kapitel 6](06-from-tokens-to-code.md) für die Token-Prüfungen; [Kapitel 7](07-tailwind-css.md) für `lint:css`; [Kapitel 9](09-storybook.md) für die vier Testebenen; [Kapitel 10](10-translations.md) für `check:i18n`; [Kapitel 14](14-themes-multi-brand.md) für die Regeln 13, 14 und 15; [Kapitel 15](15-enterprise-screens.md) für Regel 16; [Kapitel 16](16-rules-for-ai.md) für die Regeln; [Kapitel 17](17-verification.md) für visuelle Tests und die Checkliste der Verifikation.

## Schritt 6: veröffentlichen

Dieser ganze Schritt ist **hinzuzufügen**: Die `package.json` der Referenz hat `"private": true` und gibt nicht an, was nach außen sichtbar ist. Die folgende Konfiguration wurde an einer Kopie des Ordners getestet: Das Paket lässt sich bauen, packen und in einer neuen Anwendung installieren.

![Von den Quellen zum Paket und vom Code zum Storybook-Katalog](images/b-07-package-and-catalog.svg)

*Abbildung B.7: von den Quellen zum Paket und vom Code zum Storybook-Katalog.*

### Was ins Paket kommt

| Inhalt | Datei | Wer es braucht |
| --- | --- | --- |
| Kompilierte Komponenten, Übersetzer und Wörterbücher | `dist-lib/index.js` | die Anwendung |
| Typen | `dist-lib/types/` | TypeScript und die KI, die dort die Eigenschaften liest |
| Stile der Komponenten | `dist-lib/components.css` | die Anwendung |
| Token-Variablen, mit den Blöcken für Themes und Marken | `tokens/tokens.css` | die Komponenten |
| Tailwind-Theme, mit denselben Blöcken | `tokens/theme.css` | die Utility-Klassen der Anwendung |
| Quell-Token | `tokens/tokens.json` | die KI, die dort die Beschreibungen liest |
| Nutzungsregeln, Seiten-Breakpoints und Ansichtsmuster | `docs/usage-rules.md`, `docs/breakpoint.md`, `docs/enterprise-screens.md` | Menschen und die KI |
| Glossar | `src/i18n/glossary.md` | alle, die die Texte der Anwendung übersetzen |

*Tabelle B.7: der Inhalt des veröffentlichten Pakets.*

Die Storys, die Testanwendung und die Skripte bleiben draußen, auch die von `docs/`: Deshalb listet `files` die Dokumente einzeln auf, statt den Ordner.

Die Wörterbücher kommen ins Paket, weil `src/index.ts` `LanguageProvider` und `useTranslator` exportiert. Das ist der Mechanismus aus Kapitel 10, mit einer Grenze, die hier sichtbar wird: Es gibt nur ein Wörterbuch, innerhalb des Designsystems. Die Produkttexte einer Anwendung leben in der Anwendung, mit denselben Regeln. Aber das `t()` des Pakets akzeptiert nur die Schlüssel des Designsystems: Eine Anwendung kann keine hinzufügen. Sie braucht ein eigenes Wörterbuch mit einem eigenen Übersetzer. Es gibt zwei Wege: `src/i18n/index.tsx` und `check.mjs` in die Anwendung kopieren, mit einer Datei `messages.ts` für die Produkttexte, oder eine Bibliothek verwenden. Kapitel 10 nennt die Signale, die sagen, wann sich der zweite lohnt.

Auch `src/i18n/glossary.md` kommt ins Paket: Wer die Texte der Anwendung übersetzt, verwendet dieselben Begriffe wie das Designsystem.

### Der Build der Bibliothek

Vite ist schon unter den Abhängigkeiten und kann auch Bibliotheken bauen: Du brauchst kein neues Werkzeug. Leg `vite.lib.config.ts` an:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Library build: one JavaScript file and one CSS file with the styles of the components.
// React does not go into the package: it is brought by the application that installs the design system.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'components' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] },
  },
});
```

`tsc` schreibt die Typen, mit einer eigenen Konfiguration, die die Storys ausschließt. Leg `tsconfig.lib.json` an:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "declaration": true,
    "emitDeclarationOnly": true,
    "rootDir": "src",
    "outDir": "dist-lib/types"
  },
  "include": ["src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["src/**/*.stories.tsx"]
}
```

Füge `dist-lib/` zur `.gitignore` hinzu.

### Die `package.json`

Entferne `"private": true` und füge diese Felder hinzu. Der Name ist der am Anfang entschiedene: `@federicovecce/design-system` ist der Name, der für das Paket gewählt wurde.

```json
{
  "name": "@federicovecce/design-system",
  "version": "1.0.0",
  "files": ["dist-lib", "tokens/tokens.css", "tokens/theme.css", "tokens/tokens.json", "docs/usage-rules.md", "docs/breakpoint.md", "docs/enterprise-screens.md", "src/i18n/glossary.md"],
  "types": "./dist-lib/types/index.d.ts",
  "exports": {
    ".": { "types": "./dist-lib/types/index.d.ts", "import": "./dist-lib/index.js", "default": "./dist-lib/index.js" },
    "./components.css": "./dist-lib/components.css",
    "./tokens.css": "./tokens/tokens.css",
    "./theme.css": "./tokens/theme.css"
  },
  "sideEffects": ["*.css"],
  "peerDependencies": { "react": "^19.0.0", "react-dom": "^19.0.0", "tailwindcss": "^4.0.0" },
  "peerDependenciesMeta": { "tailwindcss": { "optional": true } }
}
```

- `files` sagt, was ins Paket kommt. Ohne das Feld käme das ganze Repository hinein.
- `exports` sagt, was importiert werden kann und unter welchem Namen. Alles andere ist privat: Eine Anwendung kann keine interne Datei importieren, und du kannst sie verschieben, ohne jemandem etwas kaputt zu machen.
- `types`, neben dem in `exports`, ist für Werkzeuge, die `exports` nicht lesen.
- `peerDependencies` sagt, dass die Anwendung React mitbringt. So gibt es keine zwei Kopien davon. Tailwind ist eine optionale Abhängigkeit (`peerDependenciesMeta`): Nur die Anwendung, die `theme.css` importiert, braucht es, und wer es verwendet, muss Version 4 haben.

Das Paket ist **nur ESM**: `dist-lib/index.js` verwendet `import` und `export`, und es gibt keine CommonJS-Version. Das ist in Ordnung für Anwendungen mit einem Bundler, wie die Vite-Anwendung aus Anhang C. Die Bedingung `"default"` neben `"import"` hilft Werkzeugen, die nicht nach der Bedingung `import` fragen, aber sie wandelt die Datei nicht um: Eine CommonJS-Umgebung, wie Jest in seiner Standardkonfiguration, lädt sie nicht.

Das Paket ist außerdem **für Client-Anwendungen**. Die Komponenten verwenden React-State und -Effekte, und in einem Framework mit Server-Komponenten wie Next.js muss die Datei oben mit der Direktive `"use client"` gekennzeichnet sein: Sie wird mit einer Option des Vite-Builds hinzugefügt, und das Paket des Repositorys tut das nicht.

Zwei Entscheidungen zum CSS musst du jetzt treffen, weil eine Änderung nach der ersten Version etwas kaputt macht:

- **Der Layer.** Das CSS der Komponenten steht in keinem `@layer`, also hat es Vorrang vor den Utility-Klassen von Tailwind, die im Layer `utilities` stehen. Das ist eine Entscheidung: Eine Komponente ändert ihr Aussehen nicht wegen einer Klasse, die von außen hinzugefügt wird. `className` dient dazu, sie in der Seite zu positionieren (Ränder, Ausrichtung in einem Grid), nicht dazu, ihre Farben oder Abstände zu ändern: Ein anderes Aussehen braucht eine Variante. Schreib das in die READMEs der Komponenten, die `className` annehmen, wie es die von `Button` und `Checkbox` tun.
- **Das Präfix.** Die Klassen des Referenzordners haben kein Präfix, und zwei kollidieren mit Utility-Klassen von Tailwind: `.grid` (`display: grid`) und `.table` (`display: table`). In einer Anwendung mit Tailwind werden die Klasse der Komponente und die Utility-Klasse zu einer einzigen Regel, die von der Reihenfolge der Dateien entschieden wird. Das Paket des Repositorys hat sie in `.ds-grid` und `.ds-table` umbenannt, mit ihrem ganzen Block (`ds-grid__item`, `ds-table-wrap`, `ds-table__caption` und die anderen): CSS, Beispiel-HTML, README und die Komponenten `Grid` und `Table`. Wenn dein System mehreren Anwendungen dienen wird, gib allen Klassen ein Präfix; wenn nicht, wenigstens den kollidierenden.

Und zwei Skripte:

```json
"build:lib": "vite build -c vite.lib.config.ts && tsc -p tsconfig.lib.json",
"prepack": "npm run build:lib",
"prepublishOnly": "npm run check"
```

`prepack` läuft von selbst vor jedem `npm pack` und jedem `npm publish`: Das Archiv enthält immer einen frischen Build, auch wenn du vergessen hast, ihn auszuführen. `prepublishOnly` läuft nur vor `npm publish`: Ein Paket, das die Prüfungen nicht besteht, geht nicht hinaus.

### Die Anweisungen für die Anwendungen

Die `CLAUDE.md` im Wurzelverzeichnis des Repositorys spricht zu denen, die das Designsystem ändern: Sie kommt nicht ins Paket und steht tatsächlich nicht im Feld `files`. Wer das System verwendet, braucht eine andere Datei, mit anderen Pfaden: Jede Anwendung schreibt sie in ihrem eigenen Wurzelverzeichnis und verweist auf die Dateien des installierten Pakets. Wie man sie schreibt, ist Schritt C2 von [Anhang C](appendix-c-application.md).

### Vor der Veröffentlichung prüfen

```bash
npm run build:lib
```

```bash
npm pack --dry-run
```

Der zweite Befehl listet die Dateien auf, die ins Paket kämen, ohne etwas zu veröffentlichen. In der Testkopie sind es 26 Dateien, 30 kB komprimiert: die Komponenten, die Typen (auch die der Module für Formate, Datumsangaben und Zeitzonen), die drei Token-Dateien, die Dokumente von `docs/`, das Glossar und `package.json`. Wenn die Storys, `example-app/` oder ein Skript in der Liste auftauchen, korrigiere `files`.

Die Liste mit dem Auge zu lesen findet die überzähligen Dateien, aber nicht die fehlenden. Das Paket des Repositorys hat dafür eine Prüfung, `scripts/check-package.mjs`, innerhalb seines `npm run check` (`check:package`): Sie führt den Build aus, fragt `npm pack --dry-run --json` nach der Liste der Dateien und prüft, dass jede Datei da ist, die `types` und `exports` versprechen. Eine Datei, die aus `files` herausgefallen ist oder vom Build umbenannt wurde, erzeugt bei denen, die das Paket entwickeln, keinen Fehler: Sie macht den Import in der Anwendung kaputt. Kopiere das Skript in den Ordner `scripts/` und füge es zu `check` hinzu. Das Skript funktioniert auch unter Windows, wo `npm` eine `.cmd`-Datei ist: Aus diesem Grund hat das Paket in der Pipeline des Repositorys auch einen Job unter Windows. Für umfassendere Prüfungen gibt es `publint`, das die `package.json` liest, und `@arethetypeswrong/cli`, das die Typen in den verschiedenen Arten der Modulauflösung testet: Das sind neue Abhängigkeiten, über die zu entscheiden ist. Der echte Installationstest bleibt eine Anwendung: Im Repository des Buchs ist es der Job der Pipeline, der das Paket in der Anwendung aus Anhang C installiert und ihr `npm run check` ausführt.

### Die Registry

- **Öffentliche Registry.** Jeder kann das Paket installieren. Ein Paket mit Scope wird mit `npm publish --access public` veröffentlicht.
- **Private Registry.** Nur wer Zugang hat, kann es installieren. Die Adresse der Registry steht in der Datei `.npmrc` des Repositorys und der Anwendungen, für den gewählten Scope. Adresse und Zugangsdaten bekommst du von der Person, die die Registry verwaltet: Die Zugangsdaten kommen nie ins Repository.

Veröffentlichen ist eine Aktion, die sich nicht vollständig rückgängig machen lässt: Eine veröffentlichte Version kann nicht überschrieben werden. Deshalb geschieht es von Hand oder durch eine Pipeline, die nur von einem Versions-Tag aus startet, und nie durch einen KI-Assistenten ohne ausdrückliche Anfrage.

### Versionen und Changelog

Die Versionsnummer ist ein Versprechen an alle, die das Paket verwenden. Sie hat drei Teile, und jede Änderung erhöht einen davon.

![Drei Fragen nacheinander entscheiden die Nummer: Macht es den Code derer kaputt, die es verwenden, fügt es etwas hinzu, oder behebt es etwas](images/b-08-which-version-number.svg)

*Abbildung B.8: Drei Fragen nacheinander entscheiden, welcher Teil der Versionsnummer steigt.*

| Änderung | Beispiel | Steigt |
| --- | --- | --- |
| Macht den Code derer kaputt, die es verwenden | eine Komponente, eine Eigenschaft oder ein Token entfernt oder umbenannt; ein Standardwert geändert | der erste Teil: aus 1.4.2 wird 2.0.0 |
| Fügt hinzu, ohne etwas kaputt zu machen | eine neue Komponente, Variante oder ein neuer Token | der zweite: aus 1.4.2 wird 1.5.0 |
| Behebt, ohne den Vertrag zu ändern | ein Fokusfehler, ein Tippfehler in einer Beschreibung | der dritte: aus 1.4.2 wird 1.4.3 |

*Tabelle B.8: welcher Teil der Versionsnummer steigt.*

Ein typischer Fall bei Designsystemen: den Wert eines Tokens ändern, zum Beispiel ein dunkleres Grün für `action.primary`. Der Code der Anwendungen geht nicht kaputt, aber das Aussehen ändert sich überall. Behandle es als Ergänzung (zweiter Teil) und hebe es im Changelog hervor.

Der Befehl, der die Nummer aktualisiert und den Git-Tag anlegt:

```bash
npm version minor
```

Der Changelog ist die Datei `CHANGELOG.md` im Wurzelverzeichnis. Ein Eintrag pro Version, geschrieben für alle, die das System verwenden:

```markdown
## 1.5.0

### Added
- `Notice` component, with the `info` and `error` tones.

### Changed
- `action.primary` now points to `brand.700`: primary buttons are darker.

### To do in applications
- Nothing. If you have visual tests, the images of the primary buttons change.
```

Der letzte Abschnitt ist der nützlichste: Er sagt allen, die aktualisieren, was sie tun müssen, auch wenn die Antwort "nichts" ist.

### Der Katalog

```bash
npm run build:storybook
```

Das Ergebnis ist der Ordner `storybook-static/`: eine statische Website, die du auf jedem Dienst veröffentlichen kannst, der Dateien hostet. Veröffentliche ihn mit jeder Version, unter derselben Adresse: Das ist der Ort, an dem Designer, Entwickler und Tester die Komponenten ansehen, ohne etwas zu installieren. Wer die Adresse hat, sieht den Katalog: Wenn die Komponenten vertraulich sind, brauchst du einen Dienst mit Zugangskontrolle.

Verweise: [Kapitel 9](09-storybook.md) für den Katalog; [Kapitel 10](10-translations.md) für die Grenze zwischen den Texten des Designsystems und denen der Anwendung; [Kapitel 18](18-evolution.md) für die Weiterentwicklung des Systems.

## Schritt 7: in einer neuen Anwendung installieren

Dieser Schritt wurde mit dem Paket aus Schritt 6 getestet, installiert aus der Datei, die `npm pack` erzeugt, in einer neuen Vite-Anwendung: `tsc` und der Build bestehen.

Der Schritt zeigt zwei Dinge: dass sich das Paket installieren lässt und dass das Theme ankommt. Eine ganze Anwendung, mit mehreren Seiten, Daten, Formularen, Sprachen und Einstellungen, ist Anhang C.

### Installieren

In der Anwendung, in der React, Vite und Tailwind schon installiert sind:

```bash
npm install @federicovecce/design-system
```

Der Befehl funktioniert, wenn das Paket in einer Registry liegt. Das Repository des Buchs hat stattdessen die Datei, die `npm pack` erzeugt, im Ordner `package/`, und Anhang C installiert sie von dort (`npm install ../package/federicovecce-design-system-1.1.0.tgz`): Das dient dem Buch, das ohne Registry funktionieren muss. Bei mehreren Anwendungen wird das Paket in einer Registry veröffentlicht, privat (npm mit einer Organisation, GitHub Packages) oder öffentlich, und die Pipeline veröffentlicht es, nicht eine Person von ihrem Rechner. In der öffentlichen npm-Registry kann das Paket, aus einem öffentlichen Repository und von GitHub Actions oder GitLab aus, auch den Nachweis tragen, welcher Workflow und welcher Commit es gebaut hat (*Provenance*): `npm publish --provenance` fügt ihn hinzu, oder das Trusted Publishing tut es, für das kein Token in der Pipeline gespeichert werden muss. Mit einer privaten Registry oder aus einem privaten Repository gibt es diesen Nachweis nicht.

### Theme und Stile importieren

Im Einstiegs-CSS der Anwendung, zum Beispiel `src/app.css`:

```css
/* Tailwind with the design system theme: the utilities come from the tokens. */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";
```

In der Startdatei, zum Beispiel `src/main.tsx`, vor den Komponenten:

```tsx
import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';
```

Die drei Dateien tun verschiedene Dinge: `theme.css` gibt Tailwind die Namen der Utility-Klassen (`p-md`, `bg-action-primary`), `tokens.css` definiert die Variablen, die die Komponenten lesen, `components.css` enthält die Stile der Komponenten. Wenn eine Komponente ohne Stil erscheint, fehlt eine der letzten beiden. Die Blöcke des dunklen Themes und der Marken stehen in den ersten beiden: Es gibt keine zusätzliche Datei zu importieren.

### Eine Testseite

Der Rest von `src/main.tsx`, unter den Stil-Importen: ein primärer Button mit dem Text aus dem Wörterbuch des Designsystems.

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, LanguageProvider, useTranslator } from '@federicovecce/design-system';

function TestPage() {
  const { t } = useTranslator();
  return (
    <main className="p-lg">
      <Button variant="primary">{t('action.save')}</Button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider language="en">
      <TestPage />
    </LanguageProvider>
  </StrictMode>,
);
```

Der Schritt ist fertig, wenn der Button mit der Farbe der Hauptaktion des Themes erscheint und nicht mit dem Standardstil des Browsers, und der Abstand um ihn herum `p-lg` entspricht. Wenn der Button den richtigen Stil hat, aber der Abstand fehlt, fehlt `theme.css` in `app.css`. Der Build meldet das nicht: Tailwind ignoriert stillschweigend die Klassen, die es nicht kennt. Um es zu bemerken, brauchst du eine Klassenprüfung wie das `lint:css` des Designsystems, das Anhang C in die Anwendung bringt (Schritt C3).

### Was draußen bleibt

Seiten, Daten, Formulare, die eigenen Texte der Anwendung, Einstellungen, Produkt-Themes und die Anweisungsdatei für den Assistenten der Anwendung gehören nicht zu diesem Schritt. Sie stehen in Anhang C, Schritt für Schritt.

## Die Wartung über die Zeit

### Die Anwendungen aktualisieren

Jede Anwendung gibt die Version an, die sie verwendet. Der Standardbereich von npm (`^1.4.2`) erlaubt Korrekturen und Ergänzungen und nie eine Version, die etwas kaputt macht. Erlauben heißt nicht erhalten: Die installierte Version ist die, die in `package-lock.json` steht, und sie bleibt es, bis jemand `npm update @federicovecce/design-system` ausführt. Eine Anwendung, die niemand aktualisiert, bleibt stehen, auch mit dem richtigen Bereich.

Bei einer Version, die etwas kaputt macht, ist die Abfolge diese:

1. **Ankündigen, bevor du entfernst.** Kennzeichne in der vorherigen Version, was verschwinden wird, als veraltet: im README der Komponente, im Changelog und, bei einem Token, in seiner `$description`.
2. **Altes und Neues zusammen behalten**, mindestens eine Version lang, wenn möglich.
3. **Die Migrationsschritte schreiben**, im Changelog: was im Code zu suchen ist und womit es zu ersetzen ist. Das sind Anweisungen, die du unverändert einem KI-Assistenten geben kannst.
4. **Entfernen** und den ersten Teil der Nummer erhöhen.

Bevor du einen existierenden Token änderst, finde heraus, wo er verwendet wird: im Designsystem mit einer Suche nach dem Variablennamen, in den Anwendungen, indem du die fragst, die sie pflegen.

### Wer entscheidet, was hineinkommt

Eine Anfrage durchläuft drei Fragen, in dieser Reihenfolge:

1. **Tut etwas das schon?** Oft ja, unter einem anderen Namen. Die Antwort ist ein Verweis auf die Dokumentation und vielleicht eine Beschreibung, die zu verbessern ist.
2. **Brauchen es mehrere Ansichten?** Wenn es nur einmal gebraucht wird, bleibt es in der Anwendung, mit den Token gebaut. Eine Komponente kommt hinein, wenn sie in drei Ansichten mit demselben Verhalten vorkommt, wie `CLAUDE.md` sagt; ein Token oder eine Variante kostet weniger und kann früher hinein.
3. **Ist es ein Token, eine Variante oder eine Komponente?** Der Token ist die kleinste Änderung, die neue Komponente die größte.

Ein Vorschlag hat vier Zeilen: das Problem, mit der Ansicht, in der es auftritt; was hinzugefügt wird; warum das Vorhandene nicht genügt; was sich für alle ändert, die das System schon verwenden. Der Referenzordner hat das Verfahren in `docs/usage-rules.md`, im Abschnitt "How to change the design system".

Eine Ausnahme, also eine Ansicht, die aus gutem Grund nicht dem System folgt, wird nicht versteckt: Sie wird im Code mit einem Kommentar festgehalten, der sagt, warum und bis wann. Eine Ausnahme ohne Ablaufdatum ist eine undokumentierte Variante.

### Die Anzeichen, dass das System nicht verwendet wird

| Anzeichen | Wahrscheinliche Ursache | Was zu tun ist |
| --- | --- | --- |
| Feste Farben und Größen in den Anwendungen | ein Token fehlt, oder die Prüfung läuft in der Anwendung nicht | den Token hinzufügen; `lint:css` in die Anwendung bringen |
| In den Seiten nachgebaute Buttons und Felder | die Komponente deckt einen Fall nicht ab oder wird nicht gefunden | den Fall ansehen: Es ist eine Variante, die hinzuzufügen ist, oder eine Seite, die zu korrigieren ist |
| Die KI ignoriert die Komponenten | die Anwendung hat keine Anweisungsdatei, oder die Pfade sind falsch | `CLAUDE.md` und die Pfade prüfen, die sie nennt |
| Anwendungen stecken auf einer alten Version fest | das Aktualisieren kostet zu viel | bessere Migrationsschritte schreiben; seltener etwas kaputt machen |
| Es kommen keine Anfragen mehr | die Entwickler fragen nicht mehr und machen es selbst | mit den Entwicklern sprechen; ansehen, was sie ohne das System gebaut haben |

*Tabelle B.9: Anzeichen, dass das System nicht verwendet wird, Ursachen und Abhilfen.*

Das letzte ist das ernsteste, und es ist das einzige, das kein Skript findet.

Verweise: [Kapitel 18](18-evolution.md) für die Weiterentwicklung des Systems, ohne Bestehendes kaputt zu machen.

## Abschließende Checkliste

Bevor du anfängst:

- [ ] Entscheidungen aufgeschrieben: Name, Marke, Sprachen, Themes, Anwendungen, Registry, verantwortliche Person.

Schritt 1, das Repository:

- [ ] Abhängigkeiten installiert, Skripte in `package.json`, Struktur angelegt.
- [ ] Erste `CLAUDE.md` im Wurzelverzeichnis.

Schritt 2, die Token:

- [ ] `tokens.json` im DTCG-Format, mit einer `$description` für jede Rolle.
- [ ] `npm run validate:tokens` und `npm run build:tokens` bestehen.
- [ ] `tokens/contrast.mjs` findet keine Paare unter der Schwelle außerhalb der bekannten Grenzen, in keinem Theme und mit keiner Marke.

Schritt 3, die Komponenten:

- [ ] Jede Komponente hat README, CSS, Typen und eine Story pro Variante und Zustand, dazu eine im dunklen Theme.
- [ ] Die Texte der Storys sind Schlüssel, in jeder Sprache vorhanden.
- [ ] Jede Komponente lässt sich mit der Tastatur bedienen, mit sichtbarem Fokus.
- [ ] Das Panel Accessibility meldet keine Verstöße.
- [ ] Die Testanwendung verwendet alle Komponenten und hat mindestens eine echte Ansicht mit ihrem Muster in `docs/`.
- [ ] Die Dokumente sagen, welche Komponenten fehlen.

Schritt 4, Sprachen und Themes:

- [ ] Sprachen angegeben, Glossar geschrieben, ein Kommentar für jeden Schlüssel.
- [ ] `npm run check:i18n` besteht; die Texte, die noch im Code stehen, sind eine Schuld in `docs/debts.md`, auf die `CLAUDE.md` verweist.
- [ ] Jedes Theme und jede Marke steht in den Token, mit Referenzen auf primitive Token.
- [ ] Der Kontrast ist für jedes Theme und jede Marke geprüft.
- [ ] Keine Komponente wurde für ein Theme geändert.

Schritt 5, Regeln und Prüfungen:

- [ ] `CLAUDE.md` vollständig, mit echten Pfaden.
- [ ] `npm run check` besteht.
- [ ] Die Pipeline führt bei jeder Änderung `npm ci` und `npm run check` aus; solange es sie nicht gibt, ist die Prüfung vor dem Commit eingeschaltet.

Schritt 6, veröffentlichen:

- [ ] `npm run build:lib` besteht, `npm pack --dry-run` listet nur die erwarteten Dateien auf, und jede Datei, die `exports` verspricht, ist im Archiv.
- [ ] Die Klassen, die mit Utility-Klassen von Tailwind kollidieren, haben ein Präfix; `className` ist als Positionierung dokumentiert.
- [ ] Version und `CHANGELOG.md` aktualisiert.
- [ ] Paket in der gewählten Registry veröffentlicht; Katalog veröffentlicht.

Schritt 7, der Installationstest:

- [ ] Das Paket ist installiert; Theme, Token und Stile sind importiert.
- [ ] Die Testseite zeigt den Button mit der Farbe der Hauptaktion des Themes.

Wartung:

- [ ] Es gibt eine verantwortliche Person und einen Ort, an dem Anfragen ankommen.
- [ ] Jede Version, die etwas kaputt macht, hat ihre Migrationsschritte.
