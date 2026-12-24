# Appendice D: fonti e riferimenti

Le regole del libro stanno nel repository. Le fonti esterne che il testo cita sono raccolte qui, con l'indirizzo e i capitoli che le usano; gli indirizzi sono stati controllati a dicembre 2026. Se una fonte cambia dopo questa data, vale quello che dice la fonte, non il riassunto che ne fa il libro.

## Accessibilità

- **European Accessibility Act**: direttiva (UE) 2019/882 del 17 aprile 2019: `https://eur-lex.europa.eu/eli/dir/2019/882/oj`. Si applica dal 28 giugno 2025, con alcune scadenze più lunghe, ai prodotti e ai servizi elencati nel suo allegato (capitolo 1).
- **WCAG 2.2**: Web Content Accessibility Guidelines, W3C Recommendation: `https://www.w3.org/TR/WCAG22/`. Il libro la usa per i criteri su contrasto, dimensione dei bersagli e zoom (capitoli 2, 3, 5 e 17).
- **WCAG 2.1**: la versione richiamata dalla EN 301 549 V3.2.1: `https://www.w3.org/TR/WCAG21/` (capitolo 1).
- **EN 301 549**: la norma europea per l'accessibilità dei prodotti e dei servizi ICT (ETSI, CEN e CENELEC). La versione V3.2.1, che richiama le WCAG 2.1, è quella armonizzata per il settore pubblico: `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`. La V4.1.1, pubblicata a settembre 2026, passa alle WCAG 2.2 e collega la norma all'European Accessibility Act: `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`. Quale delle due valga per legge lo dice la citazione nella Gazzetta ufficiale dell'UE (capitolo 1).
- **WAI-ARIA 1.2**: Accessible Rich Internet Applications, W3C Recommendation: `https://www.w3.org/TR/wai-aria-1.2/` (capitolo 4).
- **ARIA in HTML**: W3C: `https://www.w3.org/TR/html-aria/` (capitolo 4).
- **WAI-ARIA Authoring Practices (APG)**: la guida W3C WAI ai pattern accessibili, come combo box e tabelle: `https://www.w3.org/WAI/ARIA/apg/` (capitolo 4).
- **axe-core**: il motore di controllo usato dal pannello Accessibility di Storybook: `https://github.com/dequelabs/axe-core` (capitoli 9 e 17).

## Librerie di comportamento

- **React Aria Components** (Adobe): `https://react-aria.adobe.com/ComboBox` (Appendice F).
- **Base UI**: `https://base-ui.com/react/components/combobox` (Appendice F).
- **Radix UI**: `https://www.npmjs.com/package/radix-ui` (Appendice F).

## Date, ore e formati

- **ISO 8601-1:2019**: Date and time — Representations for information interchange — Part 1: Basic rules, con la modifica Amd 1:2022. Il testo è a pagamento; la scheda è nel catalogo ISO, `https://www.iso.org/standard/70907.html`, e sul sito del comitato tecnico che la cura, ISO/TC 154: `https://www.isotc154.org/standards/iso-8601-1-2019/`. RFC 3339, qui sotto, ne è un profilo pubblico e gratuito (capitoli 12 e 13).
- **RFC 3339**: Date and Time on the Internet: Timestamps: `https://www.rfc-editor.org/rfc/rfc3339` (capitoli 12 e 13).
- **RFC 9557**: Date and Time on the Internet: Timestamps with additional information, che aggiunge il fuso tra parentesi quadre: `https://www.rfc-editor.org/rfc/rfc9557` (capitolo 13).
- **Archivio IANA dei fusi orari**: la tz database: `https://www.iana.org/time-zones` (capitolo 13).
- **CLDR**: Common Locale Data Repository, i dati locali usati da `Intl`: `https://cldr.unicode.org/` (capitoli 10, 12 e 13).
- **ECMA-402**: la specifica di `Intl`: `https://tc39.es/ecma402/` (capitoli 10–13).
- **Temporal**: la proposta TC39 per date e ore, con la documentazione: `https://tc39.es/proposal-temporal/docs/`; il supporto nei browser e in Node è su MDN: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal` (capitoli 12 e 13).

## Token e strumenti del web

- **Design Tokens Community Group, specifica 2025.10**: formato, colori e resolver: `https://www.designtokens.org/TR/2025.10/` (Appendice A).
- **MDN — Container queries**: `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries` (capitolo 5).

## Storybook

- **Storybook e TypeScript**: compresa la sezione su TypeScript 7, che spiega perché i controlli non leggono i tipi: `https://storybook.js.org/docs/configure/integration/typescript` (capitolo 9).
- **Test di accessibilità in Storybook**: `https://storybook.js.org/docs/writing-tests/accessibility-testing` (capitoli 9 e 17).
- **Addon per Vitest**: il runner che esegue le funzioni `play` fuori dal catalogo: `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon` (capitoli 9 e 17, Appendice B).

## Versioni, Git e GitHub

- **Semantic Versioning**: le tre parti del numero di versione: `https://semver.org/` (capitolo 18, Appendice B).
- **Gli intervalli di versione di npm**: come `^1.4.2` tratta le versioni con suffisso: `https://github.com/npm/node-semver` (capitolo 18).
- **npm publish e npm dist-tag**: la pubblicazione con un'etichetta come `next`: `https://docs.npmjs.com/cli/commands/npm-publish/` e `https://docs.npmjs.com/cli/commands/npm-dist-tag/` (capitolo 18).
- **Changesets**: `https://github.com/changesets/changesets` (capitolo 18).
- **Conventional Commits**: i commit convenzionali: `https://www.conventionalcommits.org/` (capitolo 18).
- **Git — hook**: `pre-commit`, `commit-msg` e `core.hooksPath`: `https://git-scm.com/docs/githooks` (capitolo 17).
- **GitHub — CODEOWNERS**: `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners` (capitolo 18).
- **GitHub — ruleset e branch protection**: le regole che rendono obbligatori i controlli prima dell'unione: `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` e `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches` (capitoli 17 e 18).

## Assistenti AI

- **Claude Code — gestione della memoria e di `CLAUDE.md`**: `https://code.claude.com/docs/en/memory` (capitolo 16).
- **Claude Code — hook**: `https://code.claude.com/docs/en/hooks` (capitolo 16).
- **OpenAI Codex — `AGENTS.md`**, compreso il tetto predefinito di 32 KiB per le istruzioni: `https://learn.chatgpt.com/docs/agent-configuration/agents-md` (capitoli 1 e 16).
