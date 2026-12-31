<!--
Status: translated from the Italian first edition (tag it-1.0)
-->
# Appendix D: sources and references

The book's rules are in the repository. The external sources that the text cites are collected here, with the address and the chapters that use them; the addresses were checked in December 2026. If a source changes after this date, what the source says wins, not the book's summary of it.

## Accessibility

- **Directive (EU) 2019/882, European Accessibility Act**, of April 17, 2019: `https://eur-lex.europa.eu/eli/dir/2019/882/oj`. It applies from June 28, 2025, with some longer deadlines, to the products and services listed in its annex (chapter 1).
- **Web Content Accessibility Guidelines (WCAG) 2.2**: W3C Recommendation: `https://www.w3.org/TR/WCAG22/`. The book uses it for the criteria on contrast, target size, and zoom (chapters 1, 2, 3, 5, and 17, Appendix B).
- **Web Content Accessibility Guidelines (WCAG) 2.1**: the version referred to by EN 301 549 V3.2.1: `https://www.w3.org/TR/WCAG21/` (chapter 1).
- **EN 301 549**: the European standard for the accessibility of ICT products and services (ETSI, CEN, and CENELEC). Version V3.2.1, which refers to WCAG 2.1, is the one harmonized for the public sector: `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`. V4.1.1, published in September 2026, moves to WCAG 2.2 and links the standard to the European Accessibility Act: `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`. Which of the two applies by law is decided by the citation in the Official Journal of the EU (chapter 1).
- **WAI-ARIA 1.2**: Accessible Rich Internet Applications, W3C Recommendation: `https://www.w3.org/TR/wai-aria-1.2/` (chapter 4).
- **ARIA in HTML**: W3C: `https://www.w3.org/TR/html-aria/` (chapter 4).
- **WAI-ARIA Authoring Practices Guide (APG)**: the W3C WAI guide to accessible patterns, such as combo boxes and tables: `https://www.w3.org/WAI/ARIA/apg/` (chapter 4).
- **axe-core**: the checking engine used by Storybook's Accessibility panel: `https://github.com/dequelabs/axe-core` (chapters 9 and 17).

## Behavior libraries

- **React Aria Components, ComboBox** (Adobe): `https://react-aria.adobe.com/ComboBox` (chapter 8, Appendix F).
- **React Aria, PortalProvider** (Adobe): `https://react-aria.adobe.com/PortalProvider` (Appendix F).
- **React Aria 1.16.0** (Adobe), multiple-selection combo box: `https://react-aria.adobe.com/releases/v1-16-0` (Appendix F).
- **Base UI, Combobox**: `https://base-ui.com/react/components/combobox` (chapter 8, Appendix F).
- **Radix UI**: `https://www.npmjs.com/package/radix-ui` (chapter 8, Appendix F).

## Dates, times, and formats

- **ISO 8601-1:2019**: Date and time - Representations for information interchange - Part 1: Basic rules, with amendment Amd 1:2022. The text is not free; the entry is in the ISO catalog, `https://www.iso.org/standard/70907.html`, and on the site of the technical committee that maintains it, ISO/TC 154: `https://www.isotc154.org/standards/iso-8601-1-2019/`. RFC 3339, in the next entry, is a public and free profile of it (chapters 12 and 13).
- **RFC 3339, Date and Time on the Internet: Timestamps**: `https://www.rfc-editor.org/rfc/rfc3339` (chapters 12 and 13).
- **RFC 9557, Date and Time on the Internet: Timestamps with Additional Information**, which adds the time zone in square brackets: `https://www.rfc-editor.org/rfc/rfc9557` (chapter 13).
- **Time Zones** (IANA): the page of the tz database: `https://www.iana.org/time-zones` (chapter 13).
- **CLDR, Common Locale Data Repository**: the locale data used by `Intl`: `https://cldr.unicode.org/` (chapters 10-13).
- **ECMAScript® 2027 Internationalization API Specification** (ECMA-402): the specification of `Intl`: `https://tc39.es/ecma402/` (chapters 10-13).
- **Temporal documentation**: the TC39 proposal for dates and times, with its documentation: `https://tc39.es/proposal-temporal/docs/`; support in browsers and in Node is on MDN: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal` (chapters 12 and 13).

## Tokens and web tools

- **Design Tokens Technical Reports 2025.10** (Design Tokens Community Group): format, colors, and resolver: `https://www.designtokens.org/TR/2025.10/` (chapters 2, 5, 6, 14, and 18, Appendices A and B).
- **Container queries** (MDN Web Docs): `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries` (chapter 5).

## Storybook

- **TypeScript** (Storybook): including the section on TypeScript 7, which explains why the controls do not read the types: `https://storybook.js.org/docs/configure/integration/typescript` (chapter 9).
- **Accessibility tests** (Storybook): `https://storybook.js.org/docs/writing-tests/accessibility-testing` (chapters 9 and 17).
- **Vitest addon** (Storybook): the runner that executes `play` functions outside the catalog: `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon` (chapters 9 and 17, Appendix B).

## Versions, Git, and GitHub

- **Semantic Versioning**: the three parts of the version number: `https://semver.org/` (chapter 18, Appendix B).
- **node-semver**: npm's version ranges, and how `^1.4.2` treats versions with a suffix: `https://github.com/npm/node-semver` (chapter 18).
- **npm publish** and **npm dist-tag**: publishing with a tag such as `next`: `https://docs.npmjs.com/cli/commands/npm-publish/` and `https://docs.npmjs.com/cli/commands/npm-dist-tag/` (chapter 18).
- **Changesets**: `https://github.com/changesets/changesets` (chapter 18).
- **Conventional Commits**: `https://www.conventionalcommits.org/` (chapter 18).
- **githooks** (Git): `pre-commit`, `commit-msg`, and `core.hooksPath`: `https://git-scm.com/docs/githooks` (chapters 16 and 17, Appendix B).
- **GitHub Actions used by the workflows** (GitHub): the pages of the actions, with their latest major versions: `https://github.com/actions/checkout`, `https://github.com/actions/setup-node` (Appendices B and C), `https://github.com/actions/upload-pages-artifact`, and `https://github.com/actions/deploy-pages` (Appendix C).
- **About code owners** (GitHub): `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners` (chapter 18).
- **About rulesets** and **About protected branches** (GitHub): the rules that make checks required before merging: `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` and `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches` (chapters 17 and 18).

## AI assistants

- **How Claude remembers your project** (Anthropic): memory and `CLAUDE.md` in Claude Code: `https://code.claude.com/docs/en/memory` (chapter 16).
- **Hooks reference** (Anthropic): hooks in Claude Code: `https://code.claude.com/docs/en/hooks` (chapter 16).
- **OpenAI Codex, `AGENTS.md`**, including the default limit of 32 KiB for instructions: `https://learn.chatgpt.com/docs/agent-configuration/agents-md` (chapters 1 and 16).
