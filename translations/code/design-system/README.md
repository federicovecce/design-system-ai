# Design system: the versions of the book

The design system evolves together with the book. Every chapter has its complete version in a dedicated folder, so readers can compare two chapters and see what changed.

| Version | Chapter | What it introduces |
|---|---|---|
| [`chapter-01/`](chapter-01/) | 1: why a design system helps AI | Primitive tokens, first `button` component, starting usage rules |
| [`chapter-02/`](chapter-02/) | 2: design tokens | Semantic tokens (roles) and a `button` that uses them; tokens.json in the DTCG format since chapter 1 |
| [`chapter-03/`](chapter-03/) | 3: basic components | `input` and `card`, semantic tokens for borders and errors |
| [`chapter-04/`](chapter-04/) | 4: advanced components | `grid`, `combo-box` and `table`, layout tokens for columns and lists |
| [`chapter-05/`](chapter-05/) | 5: responsive design system | `rem` tokens for fonts, minimum height of controls, page breakpoints in `docs/breakpoint.md` |
| [`chapter-06/`](chapter-06/) | 6: from tokens to code | `tokens.json` as the source, `tokens.css` and `tokens.ts` generated, validation and build |
| [`chapter-07/`](chapter-07/) | 7: Tailwind CSS | `theme.css` generated for `@theme`, utilities from the tokens, check of arbitrary values |
| [`chapter-08/`](chapter-08/) | 8: components in React | `src/ui/` with typed components, example application with Vite |
| [`chapter-09/`](chapter-09/) | 9: Storybook | Stories for every component and state in `src/ui/`, static catalog with controls and accessibility tests |
| [`chapter-10/`](chapter-10/) | 10: translations and localization | Texts by key in `src/i18n/` (English, Italian, German, Spanish, French), plurals and formats with `Intl`, language selector in Storybook, `check:i18n` check |
| [`chapter-11/`](chapter-11/) | 11: formats and user preferences | `src/i18n/formats.ts` module for numbers, amounts, dates and times, region and time format separate from the language (`FormatProvider`), reading of typed numbers and dates (`parseNumber`, `parseDate`), `check:formats` check, Format selector in Storybook |
| [`chapter-12/`](chapter-12/) | 12: dates, ISO format and display format | `src/date/iso.ts` module with three date types (`IsoDate`, `IsoInstant`, `LocalDateTime`), conversions in both directions, calendar calculations (business days, ISO week, age), `dateTime` and `dateForInput` formatters, `DateText` component with the `time` element, `check:dates` check with tests in several time zones |
| [`chapter-13/`](chapter-13/) | 13: time zones | Instants in UTC shown in the time zone of the user or of the event (`src/date/timezones.ts`), time zone names checked and updated (`canonicalTimeZone`), daylight saving time (nonexistent and repeated times), recurrences in the time zone of the place, time zone among the format preferences and `timeZoneName` in four styles, `DateText` component with `timeZone` and `withTimeZone`, Time zone selector in Storybook, tests in `src/date/timezones.test.mjs` also for time zones outside Europe and in several machine time zones |
| [`chapter-14/`](chapter-14/) | 14: themes and multi-brand | Dark theme (`[data-theme="dark"]`) and brand 2 (`[data-brand="brand-2"]`) as replacements of the semantic roles, theme and brand selector in Storybook, stories in both themes for all components, `DateText` included. It starts from version 13, with formats, dates and time zones |
| [`chapter-15/`](chapter-15/) | 15: enterprise screens | Screen patterns in `docs/enterprise-screens.md`, `Checkbox` component, selection column in `Table`, list screen with filters, sorting and bulk actions in `example-app/enterprise.tsx`, with the texts in the five languages and amounts and dates in the user's format (`useFormatters`, `DateText`) |
| — (no folder) | 16: rules for AI | No new code in the design system: the chapter reorganizes `CLAUDE.md` (index by topic, responsive rules, what goes into the design system, example in React) and adds to `ai/` the check of the references (`check-rules.mjs`) and the test requests. The active version stays `chapter-15/`, with one line of `docs/usage-rules.md` corrected |
| — (no folder) | 18: evolution | No new components: the chapter explains how to add, rename and retire without breaking, how to notify whoever uses the system and whoever decides. It adds to `chapter-15/` the reading of `$deprecated` in `tokens/validate.mjs` and `tokens/usage.mjs`, and the declared debts in `docs/debts.md` with the `check:debts` check. The rules for changes stay in `chapter-15/docs/usage-rules.md`; the active version stays `chapter-15/` |

Chapter 17 (verification) has no `chapter-17/` folder. The checks it describes are in `chapter-15/` and run with `npm run check`; the two it adds are in the active version, inside `check:tokens`: `tokens/fixed-colors.mjs` (colors written by hand) and `tokens/contrast.mjs` (contrast per theme and brand). The pre-commit check is `.githooks/pre-commit`, at the root, to be enabled with `git config core.hooksPath .githooks`. It also includes the checks of chapters 11, 12 and 13 (`check:formats`, `check:dates`, `check:timezones`). The check of the references of `CLAUDE.md` (chapter 16) is separate: `node ai/check-rules.mjs`, from the root of the repository.
<!-- TODO: English edition. The .githooks/ folder is at the root of the Italian repository and checks the Italian code, not this English code base. -->

Chapter 18 (evolution) has no `chapter-18/` folder and adds no components: it explains how to add, rename and retire without breaking what exists. The checks it introduces are in the active version, `chapter-15/`: the reading of `$deprecated` and the check of old names in themes and brands (`tokens/validate.mjs`, `tokens/usage.mjs`), and the file of declared debts (`docs/debts.md`, `docs/check-debts.mjs`). The rules for AI that it proposes are not yet in `CLAUDE.md`.

## How each version is organized

```
chapter-NN/
├── tokens/
│   ├── tokens.json     # source of truth of the tokens, DTCG format
│   └── tokens.css      # the same values as CSS variables: copied by hand up to chapter 5, generated from chapter 6
├── components/
│   └── button/         # CSS, HTML example and documentation of the component
└── docs/
    └── usage-rules.md  # usage rules and cases to avoid
```

Every folder is self-contained: opening `chapter-01/components/button/button.html` shows the button as it was in the first chapter. Later versions add more folders: from chapter 6 `package.json` and the token scripts, from chapter 7 `styles/`, from chapter 8 `src/` and `example-app/`, from chapter 9 `.storybook/`.

## Which version to use

The active version, the one the AI assistant must follow for new interfaces, is indicated in `../CLAUDE.md`. When the book introduces a new version, the previous folder stays as it is.

## How a new version is born

1. Copy the folder of the last chapter into a new one (`chapter-05/`, for example).
2. Modify only the new copy: previous versions are never touched.
3. Update the "Active version" line of `../CLAUDE.md` and the table above, then run `node ai/check-rules.mjs` from the root: it lists the other lines to update, in the main README and in `CLAUDE.md`.
4. In the chapter, explain what changed compared to the previous version.
