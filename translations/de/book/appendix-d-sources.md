<!--
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Anhang D: Quellen und Verweise

Die Regeln des Buchs stehen im Repository. Die externen Quellen, die der Text zitiert, sind hier gesammelt, mit der Adresse und den Kapiteln, die sie verwenden; die Adressen wurden im Dezember 2026 geprüft. Wenn sich eine Quelle nach diesem Datum ändert, gilt, was die Quelle sagt, nicht die Zusammenfassung im Buch.

## Barrierefreiheit

- **Richtlinie (EU) 2019/882 über die Barrierefreiheitsanforderungen für Produkte und Dienstleistungen (European Accessibility Act)**, vom 17. April 2019: `https://eur-lex.europa.eu/eli/dir/2019/882/oj`. Sie gilt seit dem 28. Juni 2025, mit einigen längeren Fristen, für die Produkte und Dienstleistungen, die in ihrem Anhang aufgeführt sind (Kapitel 1).
- **Web Content Accessibility Guidelines (WCAG) 2.2**: W3C Recommendation: `https://www.w3.org/TR/WCAG22/`. Das Buch verwendet sie für die Kriterien zu Kontrast, Zielgröße und Zoom (Kapitel 1, 2, 3, 5 und 17, Anhang B).
- **Web Content Accessibility Guidelines (WCAG) 2.1**: die Version, auf die EN 301 549 V3.2.1 verweist: `https://www.w3.org/TR/WCAG21/` (Kapitel 1).
- **EN 301 549**: die europäische Norm für die Barrierefreiheit von IKT-Produkten und -Dienstleistungen (ETSI, CEN und CENELEC). Die Version V3.2.1, die auf die WCAG 2.1 verweist, ist die für den öffentlichen Sektor harmonisierte: `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`. Die V4.1.1, veröffentlicht im September 2026, geht zu den WCAG 2.2 über und verbindet die Norm mit dem European Accessibility Act: `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`. Welche der beiden rechtlich gilt, entscheidet die Fundstelle im Amtsblatt der EU (Kapitel 1).
- **WAI-ARIA 1.2**: Accessible Rich Internet Applications, W3C Recommendation: `https://www.w3.org/TR/wai-aria-1.2/` (Kapitel 4).
- **ARIA in HTML**: W3C: `https://www.w3.org/TR/html-aria/` (Kapitel 4).
- **WAI-ARIA Authoring Practices Guide (APG)**: der Leitfaden des W3C WAI zu barrierefreien Mustern, etwa Comboboxen und Tabellen: `https://www.w3.org/WAI/ARIA/apg/` (Kapitel 4).
- **axe-core**: die Prüf-Engine, die das Panel Accessibility von Storybook verwendet: `https://github.com/dequelabs/axe-core` (Kapitel 9 und 17).

## Verhaltensbibliotheken

- **React Aria Components, ComboBox** (Adobe): `https://react-aria.adobe.com/ComboBox` (Kapitel 8, Anhang F).
- **React Aria, PortalProvider** (Adobe): `https://react-aria.adobe.com/PortalProvider` (Anhang F).
- **React Aria 1.16.0** (Adobe), Combobox mit Mehrfachauswahl: `https://react-aria.adobe.com/releases/v1-16-0` (Anhang F).
- **Base UI, Combobox**: `https://base-ui.com/react/components/combobox` (Kapitel 8, Anhang F).
- **Radix UI**: `https://www.npmjs.com/package/radix-ui` (Kapitel 8, Anhang F).

## Datum, Uhrzeit und Formate

- **ISO 8601-1:2019**: Date and time - Representations for information interchange - Part 1: Basic rules, mit der Änderung Amd 1:2022. Der Text ist kostenpflichtig; der Eintrag steht im ISO-Katalog, `https://www.iso.org/standard/70907.html`, und auf der Seite des technischen Komitees, das die Norm pflegt, ISO/TC 154: `https://www.isotc154.org/standards/iso-8601-1-2019/`. RFC 3339, im nächsten Eintrag, ist ein öffentliches und kostenloses Profil davon (Kapitel 12 und 13).
- **RFC 3339, Date and Time on the Internet: Timestamps**: `https://www.rfc-editor.org/rfc/rfc3339` (Kapitel 12 und 13).
- **RFC 9557, Date and Time on the Internet: Timestamps with Additional Information**, das die Zeitzone in eckigen Klammern hinzufügt: `https://www.rfc-editor.org/rfc/rfc9557` (Kapitel 13).
- **Time Zones** (IANA): die Seite der tz-Datenbank: `https://www.iana.org/time-zones` (Kapitel 13).
- **CLDR, Common Locale Data Repository**: die Locale-Daten, die `Intl` verwendet: `https://cldr.unicode.org/` (Kapitel 10–13).
- **ECMAScript® 2027 Internationalization API Specification** (ECMA-402): die Spezifikation von `Intl`: `https://tc39.es/ecma402/` (Kapitel 10–13).
- **Temporal documentation**: der TC39-Vorschlag für Datum und Uhrzeit, mit seiner Dokumentation: `https://tc39.es/proposal-temporal/docs/`; die Unterstützung in Browsern und in Node steht auf MDN: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal` (Kapitel 12 und 13).

## Token und Web-Werkzeuge

- **Design Tokens Technical Reports 2025.10** (Design Tokens Community Group): Format, Farben und Resolver: `https://www.designtokens.org/TR/2025.10/` (Kapitel 2, 5, 6, 14 und 18, Anhänge A und B).
- **Container queries** (MDN Web Docs): `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries` (Kapitel 5).

## Storybook

- **TypeScript** (Storybook): einschließlich des Abschnitts zu TypeScript 7, der erklärt, warum die Steuerelemente die Typen nicht lesen: `https://storybook.js.org/docs/configure/integration/typescript` (Kapitel 9).
- **Accessibility tests** (Storybook): `https://storybook.js.org/docs/writing-tests/accessibility-testing` (Kapitel 9 und 17).
- **Vitest addon** (Storybook): der Runner, der die `play`-Funktionen außerhalb des Katalogs ausführt: `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon` (Kapitel 9 und 17, Anhang B).

## Versionen, Git und GitHub

- **Semantic Versioning**: die drei Teile der Versionsnummer: `https://semver.org/` (Kapitel 18, Anhang B).
- **node-semver**: die Versionsbereiche von npm, und wie `^1.4.2` Versionen mit Suffix behandelt: `https://github.com/npm/node-semver` (Kapitel 18).
- **npm publish** und **npm dist-tag**: die Veröffentlichung mit einem Tag wie `next`: `https://docs.npmjs.com/cli/commands/npm-publish/` und `https://docs.npmjs.com/cli/commands/npm-dist-tag/` (Kapitel 18).
- **Changesets**: `https://github.com/changesets/changesets` (Kapitel 18).
- **Conventional Commits**: `https://www.conventionalcommits.org/` (Kapitel 18).
- **githooks** (Git): `pre-commit`, `commit-msg` und `core.hooksPath`: `https://git-scm.com/docs/githooks` (Kapitel 16 und 17, Anhang B).
- **Von den Workflows verwendete GitHub Actions** (GitHub): die Seiten der Actions, mit ihren neuesten Hauptversionen: `https://github.com/actions/checkout`, `https://github.com/actions/setup-node` (Anhänge B und C), `https://github.com/actions/upload-pages-artifact` und `https://github.com/actions/deploy-pages` (Anhang C).
- **About code owners** (GitHub): `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners` (Kapitel 18).
- **About rulesets** und **About protected branches** (GitHub): die Regeln, die Prüfungen vor dem Merge verpflichtend machen: `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` und `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches` (Kapitel 17 und 18).

## KI-Assistenten

- **How Claude remembers your project** (Anthropic): Gedächtnis und `CLAUDE.md` in Claude Code: `https://code.claude.com/docs/en/memory` (Kapitel 16).
- **Hooks reference** (Anthropic): Hooks in Claude Code: `https://code.claude.com/docs/en/hooks` (Kapitel 16).
- **OpenAI Codex, `AGENTS.md`**, einschließlich der Standardobergrenze von 32 KiB für die Anweisungen: `https://learn.chatgpt.com/docs/agent-configuration/agents-md` (Kapitel 1 und 16).
