# Design system for developing with AI

<!-- TODO: English edition. The book is in Italian; this folder holds the English copy of its code. -->
Book and example repository, in Italian, for building a **design system** that guides artificial intelligence in writing consistent, accessible and maintainable interfaces: the assistant follows the rules because they are written, checked and verifiable.

## Where to start

<!-- TODO: English edition. The PDF, the release and the printed book below are the Italian edition. -->
- **You want the book as a PDF:** [download the PDF](https://github.com/federicovecce/design-system-ai/releases/latest/download/design-system-ai-interno.pdf) (458 pages, 17 × 24 cm), or see the [release](https://github.com/federicovecce/design-system-ai/releases/latest).
- **You want the printed book:** [buy it on Amazon](https://www.amazon.it/dp/B0HYDTHSCS).
<!-- TODO: English edition. Link to chapters 1 and 16 of the book (the Italian chapters are in book/, outside this folder). -->
- **You have five minutes:** read chapter 1, then chapter 16 on the rules for the assistant.
- **You want to try the code:** go to [Getting started](#getting-started).
- **You want to follow the book:** start from the [reading path](#reading-path).

## The starting point

The starting point is simple: if you give an AI assistant a generic request ("make me a login page"), you get a generic result. If you give it clear rules, components and design tokens, you get code that resembles your product. This project shows how to build those rules.

## What you find here

- **The book**: a step-by-step guide, from design tokens to components, up to everyday work with an AI assistant.
- **The example repository**: a minimal application with a complete design system, used as a reference in every chapter.
- **The instruction file for the AI**, `CLAUDE.md`: the rules the assistant reads before writing code. Other tools use equivalent files with different names, such as `AGENTS.md`; chapter 16 explains how to keep them aligned.

## Who it is for

- Front-end developers who use AI assistants in their everyday work.
- Designers and product builders who want to make prototypes generated with AI consistent.
- Anyone who wants to understand how to "teach" their own style to a model.

You do not need advanced experience with design systems. You need to know HTML, CSS and a little JavaScript or TypeScript. Chapters 1 to 5 can be followed with an editor and a browser. From chapter 6 you also need Node.js and the terminal, and from chapter 8 the code is in React: the book explains enough to follow it.

## Repository structure

```text
translations/code/
├── CLAUDE.md        # Instructions for the AI assistant, read before every change
├── design-system/
│   ├── README.md    # Versions of the design system, one per chapter
│   ├── chapter-01/  # Complete version at the end of chapter 1
│   ├── chapter-02/  # Complete version at the end of chapter 2
│   ├── chapter-03/  # Complete version at the end of chapter 3
│   ├── chapter-04/  # Complete version at the end of chapter 4
│   ├── chapter-05/  # Complete version at the end of chapter 5
│   ├── chapter-06/  # Complete version at the end of chapter 6
│   ├── chapter-07/  # Complete version at the end of chapter 7
│   ├── chapter-08/  # Complete version at the end of chapter 8
│   ├── chapter-09/  # Complete version at the end of chapter 9
│   ├── chapter-10/  # Complete version at the end of chapter 10
│   ├── chapter-11/  # Complete version at the end of chapter 11
│   ├── chapter-12/  # Complete version at the end of chapter 12
│   ├── chapter-13/  # Complete version at the end of chapter 13: ISO dates and time zones
│   ├── chapter-14/  # Complete version at the end of chapter 14
│   └── chapter-15/  # Complete version at the end of chapter 15 (active)
├── package/         # The design system as an npm package (appendix B, step 6; appendix C)
├── app/             # The order management application of appendix C, with its CLAUDE.md
└── ai/              # Example prompts, test requests, check of the references of CLAUDE.md and of the commits that touch the checks
```

<!-- TODO: English edition. The Italian repository root also has: LICENSE (code license, GPL v3), LICENSE-TESTO (text and figures license, CC BY-NC 4.0), .gitattributes (uniform LF line endings), .gitignore (generated files in stampa/), .githooks/ (pre-commit and commit-message checks, chapter 17, enabled with git config core.hooksPath .githooks), book/ (the chapters in Markdown, figures in book/images/), example-app/ (pointer: from chapter 8 the example application is in design-system/chapter-NN/example-app/), stampa/ (scripts for the print PDF and the EPUB ebook), .github/ (checks on pull requests and main, check.yml, chapter 17; publication on GitHub Pages, pages.yml, appendix C). None of them is in this folder, and the hooks and workflows check the Italian code. -->

## Reading path

1. **Why a design system helps AI**: what happens without rules and what changes with them.
2. **Design tokens**: defining colors, spacing and fonts as data, not as values scattered in the code.
3. **Basic components**: buttons, fields, cards, with documented states and variants.
4. **Advanced components**: grids, combo boxes and tables, with the keyboard, the data and the accessibility rules.
5. **Responsive design system**: how the design system adapts to different screens and containers, with tokens in rem and documented breakpoints.
6. **From tokens to code**: TypeScript and automatic generation of CSS and types from `tokens.json`, with no more copies by hand.
7. **Tailwind CSS**: the theme generated from the tokens, when to use utilities and when the component classes.
8. **Components in React**: buttons, fields, cards and combo boxes as typed components, in the example application.
9. **Storybook**: the component catalog, with a story for every state, controls to change the properties, stories with interaction tests and the accessibility panel.
10. **Translations and localization**: texts in several languages, plurals, dates and currencies, right-to-left languages, automatic translation with AI.
11. **Formats and user preferences**: numbers, currencies, dates and times in the format chosen by the user, distinct from the language, and reading what the user types.
12. **Dates, ISO format and display format**: how a date is saved and exchanged, how it is shown, and the conversions between the two forms.
13. **Time zones**: saving an instant, showing it in the time zone of the user or of the event, daylight saving time and recurring appointments.
14. **Themes and multi-brand**: dark theme and several brands from the same token system.
15. **Enterprise screens**: a list with filters, sortable table, selection and bulk actions, detail panel and screen states.
16. **Rules for AI**: writing the instruction file, with examples of what to do and what not to do.
17. **Verification**: how to check that the generated code respects the system: the checks of `npm run check`, contrast per theme, the review checklist, and what is left to decide, such as visual tests.
18. **Evolution**: how to update the design system without breaking what exists.
The appendices are read when needed:

- **Appendix A: the DTCG standard**: the token format explained in full, type by type, with examples and the most common mistakes.
- **Appendix B: a design system from scratch**: from an empty folder and the chapter 15 version to a design system of your own, published as a package and ready for future applications.
- **Appendix C: an application with the design system and AI**: a whole application built on the package of Appendix B, with several pages, data from the server, forms, languages, preferences and themes.
- **Appendix D: sources and references**: the addresses of the external sources cited by the book, from accessibility standards to RFC 3339, from the IANA archive to the documentation of AI assistants.
- **Appendix E: glossary**: the terms used in the book, with the chapter that explains them.
- **Appendix F: adopting a behavior library**: when to put a library under a component, with a trial on the combo box and React Aria.

## Getting started

The first command downloads the repository. The others start the example application of the active version of the design system. Chapters 1 to 5 do not need it: their examples are HTML files to open in the browser.

<!-- TODO: English edition. The English code base is in translations/code/ of the Italian repository. -->
```bash
git clone https://github.com/federicovecce/design-system-ai.git
cd design-system-ai/translations/code/design-system/chapter-15
npm install
npm run dev
```

Then open chapter 1 and follow the chapters in order: every chapter says which part of the repository is involved.
<!-- TODO: English edition. Link to chapter 1 of the book. -->

## Project status

<!-- TODO: English edition. The book, its PDF, the release and the PDF script are those of the Italian edition, outside this folder. -->
All the chapters, the appendices and the code are in the repository. The PDF of the book is not in the repository, because it is a generated file: it is downloaded from the [release](https://github.com/federicovecce/design-system-ai/releases/latest) and rebuilt with the PDF script of the repository. The book is in its first edition (release v1.0.0): corrections come from the repository.

<!-- TODO: English edition. Link each chapter and appendix to the book. -->
- [x] Chapter 1: why a design system helps AI · design system: [`chapter-01`](design-system/chapter-01/)
- [x] Chapter 2: design tokens · design system: [`chapter-02`](design-system/chapter-02/)
- [x] Chapter 3: basic components · design system: [`chapter-03`](design-system/chapter-03/)
- [x] Chapter 4: advanced components · design system: [`chapter-04`](design-system/chapter-04/)
- [x] Chapter 5: responsive design system · design system: [`chapter-05`](design-system/chapter-05/)
- [x] Chapter 6: from tokens to code · design system: [`chapter-06`](design-system/chapter-06/)
- [x] Chapter 7: Tailwind CSS · design system: [`chapter-07`](design-system/chapter-07/)
- [x] Chapter 8: components in React · design system: [`chapter-08`](design-system/chapter-08/)
- [x] Chapter 9: Storybook · design system: [`chapter-09`](design-system/chapter-09/)
- [x] Chapter 10: translations and localization · design system: [`chapter-10`](design-system/chapter-10/)
- [x] Chapter 11: formats and user preferences · design system: [`chapter-11`](design-system/chapter-11/)
- [x] Chapter 12: dates, ISO format and display format · design system: [`chapter-12`](design-system/chapter-12/)
- [x] Chapter 13: time zones · design system: [`chapter-13`](design-system/chapter-13/)
- [x] Chapter 14: themes and multi-brand · design system: [`chapter-14`](design-system/chapter-14/)
- [x] Chapter 15: enterprise screens · design system: [`chapter-15`](design-system/chapter-15/)
- [x] Chapter 16: rules for AI
- [x] Chapter 17: verification
- [x] Chapter 18: evolution
- [x] Appendix A: the DTCG standard
- [x] Appendix B: a design system from scratch
- [x] Appendix C: an application with the design system and AI
- [x] Appendix D: sources and references
- [x] Appendix E: glossary
- [x] Appendix F: adopting a behavior library

## How artificial intelligence is used

The book is written by the author. Artificial intelligence is used for six purposes:

1. **Draft review.** To correct the texts written by hand and make them easier to read and grammatically correct.
2. **Code generation.** To write the code of the examples, as one would in the everyday work of a software developer.
3. **Source research.** To look for quotations and references, which are then verified.
4. **Layout.** For the structure and appearance of the book and of the documents it is made of.
5. **Git repository management.** For branches, commits and the publication of chapters.
6. **Image creation.** For the SVG figures that accompany the text.

> **Disclaimer.** Everything produced with the help of artificial intelligence is reread and approved manually by the author. Errors may still slip through.

## Contributing

Reports, corrections and questions are welcome through *Issues*. For changes to the text or the code, open a *Pull Request* with a short description of what changes and why.

## License

<!-- TODO: English edition. The license files are at the root of the Italian repository, outside this folder. -->
- **Code** (design system, components, examples and configurations): [GNU General Public License v3.0](../../LICENSE). You can use, modify and redistribute it, but the versions you distribute must stay under the same license.
- **Text of the book** and figures (`book/`): [Creative Commons Attribution-NonCommercial 4.0 International](../../LICENSE-TESTO) (CC BY-NC 4.0). You can share and adapt it crediting the author, but not for commercial purposes without the author's consent.
