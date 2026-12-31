<!--
Level: advanced
Dependencies: chapters 6-16, Appendix B
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 17: verification

**Level: advanced.** By the end of this chapter, you will know what the automatic checks really check, how to test them by breaking them, and how to review by hand what they do not cover.

Rules reduce errors; they do not eliminate them. An assistant that has read `CLAUDE.md` still writes, now and then, a fixed color or a text in the code. Many checks have already arrived with the chapters: tokens, classes, translations, formats, dates, time zones, types. This chapter puts them in order, says precisely what they really check, adds the two checks that could be written without new dependencies, and says what is left to look at with your own eyes.

The code of this chapter is in the active version, `design-system/chapter-15/`: two scripts in `tokens/`, one for hand-written colors and one for contrast. Other files are at the root of the code base: the two Git hooks, `.githooks/pre-commit` and `.githooks/commit-msg`, and the script `ai/check-guards.mjs` that the second one runs. The pipeline, `.github/workflows/check.yml`, is at the root of the repository. There is no `chapter-17/` folder in `design-system/`: the two scripts go into the version in use, and `design-system/README.md` says so.

One rule of method applies to the whole chapter: every check described is a command you have run yourself. Where a check is missing, the text says so. A visual test that does not exist in the repository is a visual test *to be done*, not a test that exists.

![Ten steps in a row inside a box labeled npm run check: tokens, debts, translations, formats, dates, time zones, classes, types, application, catalog; the tokens step also covers hand-written colors and contrast, and the debts step checks the deadlines and caps of the declared debts. Below, a dashed box lists what the command does not look at, or looks at only in part: play functions, accessibility, visual tests, fixed sizes in the CSS (counted by check:debts but not tokenized), and the references of CLAUDE.md, which have a separate check](images/17-01-npm-run-check-steps.svg)

*Figure 17.1: the ten steps of `npm run check`, in the order in which they run, and below them what the command does not check or checks only in part.*

## Promises to keep

Other chapters pointed ahead to this one. The table says what has been delivered and what has not.

| Reference | Where it was promised | Status |
|---|---|---|
| Checks on values written outside the tokens | Chapter 1 | Partial: tokens, CSS variables, and colors are checked; fixed sizes in the components' CSS are not |
| Automatic contrast check | Chapter 2, Appendix B | Done: `tokens/contrast.mjs`, inside `check:tokens` |
| Keyboard test, turned into a checklist | Chapter 3 | Done: it is the checklist of this chapter |
| Breakpoints written by hand in media queries | Chapter 5 | Does not exist. The components' CSS has no media queries with screen breakpoints (only `forced-colors`), so today there is nothing to check |
| Automatic visual tests and interaction tests | Chapter 9 | Do not exist. The `play` functions run only when you open the story |
| Contrast per theme | Chapter 14 | Done: the same script repeats the calculation for every theme and brand |
| Visual tests per theme and brand | Chapter 14 | Do not exist |
| CI pipeline | Appendix B | Done: `.github/workflows/check.yml`, on every pull request and on every push to `main`. To really block the merge you need a rule on the branch, set on GitHub |

*Table 17.1: checks promised in the previous chapters and their status.*

The "does not exist" entries are not oversights of the chapter, and they do not all have the same reason. Visual tests and interaction tests need a new dependency, and the repository does not add one without confirmation. Fixed sizes need a project decision. The open decisions are collected in a table at the end of the chapter. The pipeline, on the other hand, exists, and the section "When the checks run" describes it.

## What the system already checks

The single command is `npm run check`, from the `design-system/chapter-15/` folder. It runs ten steps in order. The first one is really five commands, and the steps on formats and dates are two each, a search in the code and the tests:

1. **`check:tokens`**:
   - `tokens/validate.mjs` checks that every token is valid, that the references point to existing tokens, and that the `hex` value matches the `components`.
   - `tokens/build.mjs --check` verifies that `tokens.css`, `tokens.ts`, and `theme.css` are identical to those you would get from the JSON.
   - `tokens/usage.mjs` verifies that every `var(--...)` used in `components/` is a token or a variable declared in the same file.
   - `tokens/fixed-colors.mjs`, new, looks for hand-written colors in `components/`, `src/`, and `example-app/`.
   - `tokens/contrast.mjs`, new, computes the contrast of the pairs of roles in every theme and brand.
2. **`check:debts`**: `docs/check-debts.mjs` reads the debts declared in `docs/debts.md` and checks that the deadlines have not passed and that the pixel values in the components' CSS do not go over the cap. A debt without a date does not make the check fail: the script reminds you of it with a warning. The step arrives with chapter 18; it is listed here because it is already in the order in which `npm run check` runs.
3. **`check:i18n`**: `src/i18n/check.mjs` compares the dictionaries of the other languages with the one of the source language, English. Every English key must exist in the other languages, variables such as `{n}` must match, and an extra key is an error.
4. **`check:formats`**: `src/i18n/check-formats.mjs` looks for `Intl`, the methods `toLocaleString`, `toLocaleDateString`, and `toLocaleTimeString`, and language codes written by hand (`'it-IT'`) outside the few files allowed to use them, the formats module first of all; then `formats.test.mjs` verifies the formatters and the reading of typed numbers and dates.
5. **`check:dates`**: `src/date/check-dates.mjs` looks for the forms that shift the day or the time zone: `new Date` and `Date.parse` with a date written in quotes, `toISOString()` used to get a day, `valueAsDate`, `getTimezoneOffset`, an offset such as `+01:00` written by hand, a day in milliseconds. Then `iso.test.mjs` verifies the conversions and the calendar calculations.
6. **`check:timezones`**: tests only, `timezones.test.mjs`: conversions between time zones, clock changes, time zone names, recurrences. The forms to avoid in the code are already found by `check:dates`.
7. **`lint:css`**: first it builds the CSS with Tailwind, then `styles/lint.mjs` checks the classes used in `examples/`, `components/`, `src/`, and `example-app/`. It rejects arbitrary values (`bg-[#1f6f78]`), the numeric scale (`p-4`), sizes taken from the spacing (`max-w-md`), the `dark:` variant, and classes that do not exist.
8. **`typecheck`**: `tsc` checks the types of components, stories, and the application. The stories are included because they are in `src/`.
9. **`build:app`**: `vite build` builds the example application.
10. **`build:storybook`**: builds the catalog. An error in a story blocks the check, even if the application is fine.

In the run for this chapter, `npm run check` passed. The answers were:

- `52 valid tokens`;
- `Components: all the CSS variables used are tokens`;
- `Colors: no color written by hand in components and pages`;
- `Contrast: 76 pairs in 4 theme and brand combinations, none below the threshold outside the known limits`, preceded by the list of the five known limits;
- `Debts: 3 declared in docs/debts.md; px: 24 out of a cap of 24.`, preceded by three warnings, one for each debt without a date;
- `Translations: 60 keys, 5 languages, no problems`;
- `Formats: no use of Intl or of language codes outside the formats module`;
- `Dates: no direct use that shifts the day and no hand-written offset`;
- `Utilities: all classes exist, no arbitrary values or numeric scale`.

The tests gave 17 out of 17 for formats, 20 out of 20 for dates, and 25 out of 25 for time zones. The catalog was built without errors.

The table says which check finds which error. The last seven rows are the ones that `check` does not cover, or covers only in part.

| Error | Check that finds it | Chapter |
|---|---|---|
| A token with an invalid value or a broken reference | `check:tokens`, `validate.mjs` | 6 |
| `tokens.css` not updated after a change to `tokens.json` | `check:tokens`, `build.mjs --check` | 6 |
| `var(--color-action-primay)`, a typo the browser ignores | `check:tokens`, `usage.mjs` | 6 |
| A fixed color in a component's CSS, such as `#1f6f78` or `rgb(…)` | `check:tokens`, `fixed-colors.mjs` | 1 and 17 |
| A role that drops below 4.5 to 1 in the dark theme | `check:tokens`, `contrast.mjs` | 2, 14, and 17 |
| `bg-[#1f6f78]`, `p-4`, `max-w-md`, `dark:` | `lint:css`, `styles/lint.mjs` | 7 and 14 |
| `bg-blue-500`, a class that Tailwind silently ignores | `lint:css`, `styles/lint.mjs` | 7 |
| A missing translated key, or `{n}` in one language only | `check:i18n` | 10 |
| `new Intl.NumberFormat('it-IT', …)` in a page | `check:formats` | 11 |
| `total.toLocaleString()`, which uses Intl behind the scenes | `check:formats` | 11 and 17 |
| `new Date('2026-03-29')`, `toISOString().slice(0, 10)`, `valueAsDate` | `check:dates` | 12 |
| `getTimezoneOffset()`, `'+01:00'` written by hand, `86_400_000` | `check:dates` | 13 |
| A clock change handled badly in `timezones.ts` | `check:timezones`, the tests | 13 |
| A story that passes a property the component does not accept | `typecheck` and `build:storybook` | 8 and 9 |
| A fixed size in a component's CSS, such as `2px` | in part: `check:debts` counts the `px` against a cap (chapter 18), but does not say whether each one should be a token | 17 and 18 |
| An accessibility violation in a story | none in `check`: the panel sees only the open story | 9 |
| A keyboard sequence that no longer works | none in `check`: the `play` function runs only in the catalog | 9 |
| A button moved by two pixels | none | — |
| A source-language text written inside a component | none: `check:i18n` looks only at the dictionaries | 10 |
| `new Date(order.date)`, with a variable | none: `check:dates` sees only dates written in quotes; the types help, because an `IsoDate` is not a `Date` | 12 |
| `a.name.localeCompare(b.name)` in a page, instead of `compare` | none: it is a string method, and searching for it would give false alarms | 11 |

*Table 17.2: which check finds which error.*

`new Date(year, month, day)` is not in the table for a different reason: it is legitimate in tests, in stories, and in `formats.ts`, where it builds a day without going through a text, and the checks do not look for it.

### Outside `check`: the references of `CLAUDE.md`

Chapter 16 added a check that is not inside `npm run check`: `node ai/check-rules.mjs`, to run from the root of the code base. It verifies that every path and every `npm run` cited in `CLAUDE.md`, in the files of `ai/` and, since Appendix C, in `app/CLAUDE.md` and in the files of `app/ai/` exist, and that the active version is written in full in one place only. It is not part of `check` because `CLAUDE.md` is outside the folder of the version. You run it when `CLAUDE.md` changes or when you move a file that it cites: a moved file does not break the build, but it leaves a rule that points to nothing. The pre-commit check, described later, runs it together with `check`.

## Break it and watch

A green check says it found nothing. It does not say that it can find something. To know that, you break one thing only, run the check, and look at the message. The table lists the minimal change for each check and the message that really came out in the run for this chapter. Undo each change right afterward.

| Check | Change | Message |
|---|---|---|
| `validate.mjs` | in `tokens.json`, `{color.brand.600}` becomes `{color.brand.650}` | `semantic.color.action.primary: reference {color.brand.650}, which does not exist` |
| `build.mjs --check` | in `tokens.css`, `#1f6f78` becomes `#1f6f79` | `Generated files out of date (run npm run build:tokens):` and the path of `tokens.css` |
| `usage.mjs` | in `button.css`, `--color-action-primary` becomes `--color-action-primay` | `components/button/button.css:28: --color-action-primay is not a token` |
| `fixed-colors.mjs` | in `button.css`, `var(--color-action-primary)` becomes `#1f6f78` | `components/button/button.css:28: hexadecimal color "#1f6f78" — use a semantic variable, e.g. var(--color-action-primary)` |
| `contrast.mjs` | in the dark theme, `text.danger` goes back to `{color.danger.600}` | `dark + default: text.danger on surface.default gives 3.70 to 1, threshold 4.50 (field error message)` |
| `check:i18n` | in `messages.ts`, remove the Italian line of `action.save` | `it: missing key "action.save"` |
| `check:i18n` | in German, `'Speichern'` becomes `'Speichern {n}'` | `de: different variables in "action.save" (en: {}, de: {n})` |
| `check:formats` | in `enterprise.tsx`, a line with `new Intl.NumberFormat('it-IT')` | `example-app/enterprise.tsx:1: Intl outside the formats module` and `fixed language code (for example "it-IT")` |
| `check:formats` | in `enterprise.tsx`, a line with `(5).toLocaleString()` | `example-app/enterprise.tsx:1: toLocaleString, toLocaleDateString or toLocaleTimeString outside the formats module` |
| `check:dates` | in `enterprise.tsx`, a line with `new Date('2026-03-29')` | `example-app/enterprise.tsx:1: new Date with a hand-written ISO date: use dateFromIsoDate` |
| `lint:css` | in `examples/button-tailwind.html`, `bg-action-primary` becomes `bg-blue-500` | `examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components` |
| `typecheck` | in `enterprise.tsx`, `variant="primary"` becomes `variant="main"` | `error TS2322: Type '"main"' is not assignable to type 'ButtonVariant \| undefined'` |

*Table 17.3: changes to test each check and the expected messages.*

The tests of formats, dates, and time zones are not in the table: a failing test prints `not ok` with the name of the case, and at the end `fail 1`. You test them by breaking the function, not the test.

The table is also a way of reading the messages. Each row says where to look: a path with the line number, a key, a pair of roles. The next section reads in full the message of the last test of the chapter.

### An error read line by line

The assistant wrote, in an example, a button with the class `bg-blue-500`. `npm run check` stops at step seven:

```text
Done in 88ms
1 class not allowed:
  examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components
```

- `Done in 88ms` is Tailwind: building the CSS went fine. The error is not in the built CSS, but in the file that uses it.
- `1 class not allowed` is the count. With ten errors, fix them all before running again.
- `examples/button-tailwind.html:15` is the file and the line, relative to the folder of the version.
- `"bg-blue-500"` is the value found.
- `class that exists neither in the theme nor in the components` is the reason. It does not say which class to use: you look for it in the theme (`styles/app.css`, `@theme`) starting from the role, here `action.primary`, so `bg-action-primary`.

A wrong fix is to add `blue-500` to the theme, which makes the error valid. Another is to write `bg-[#2563eb]`: the check rejects it as an arbitrary value.

## What is missing

Four things that a human reviewer checks, and that the system does not:

- **Fixed sizes in the components' CSS.** Colors now have a check; sizes do not. Since chapter 18 `check:debts` counts the `px` against a cap, but no command verifies that each one goes through a token or a written exception.
- **Interaction tests in `check`.** The file `ComboBox.stories.tsx` contains three stories with a `play` function. The repository has no test runner: `check` does not run them, and the scenes run only when someone opens the story in the catalog.
- **The accessibility of all the stories together.** The Accessibility panel checks the open story. No command opens them all.
- **Visual tests.** They do not exist. The repository has no image comparison, and no command takes pictures of the stories.

### When to move to ESLint

The repository's checks are text searches, without dependencies: one regular expression for `Intl`, one for `new Date('…')`, one for the classes. They work, but they have two flaws. They are easy to get around (`const I = Intl; new I.NumberFormat()` is not found), and they give false alarms on a comment or a string. A linter like ESLint reads the code as a syntax tree: it knows what a call is, what a comment is, where a name comes from. The same rules, written as ESLint rules, are much harder to get around and do not fire on comments.

The cost is a dependency, with its plugins, a configuration to maintain, and custom rules to write in another form. The signal for deciding is practical: when workarounds or false alarms actually show up in the table of the section "Measuring", not before. Today that has not happened, and the repository does not adopt it.

## Values outside the tokens

The color check is `tokens/fixed-colors.mjs`. It looks for three forms:

- a hexadecimal color, such as `#1f6f78`;
- a color function, such as `rgb(…)`, `hsl(…)`, or `oklch(…)`;
- in CSS, a color name as the value of a property, such as `color: white`.

`transparent` and `currentColor` are allowed: they are not brand colors, and `button.css` uses `border: 1px solid transparent` to keep the same height in the variants with and without a border. The check has no exception list, because today none is needed: in the files of `components/`, `src/`, and `example-app/` there is not a single hand-written color. A color name in an inline style of a `.tsx` file is not searched for: it is a limit declared in the script's comment.

Sizes are another story. The components' CSS has 24 values in `px`, in six files, and almost all of them are thicknesses:

- 8 are `1px` borders: fields, cards, tables, combo boxes, buttons, and the box of the checkbox;
- 10 are the focus outline and its distance from the element, `2px` and `2px`, in five components;
- 1 is the `3px` bar of the active option of the `ComboBox`;
- 5 are in the checkbox: the check mark, drawn with two `2px` borders, the dash of the indeterminate state, `2px` high, and the input hidden for screen readers, `1px` wide and high.

None is a spacing or a text size, which already go through the tokens. The count shows what the decision is: either you add thickness tokens (for example `border.width.default` and `focus.width`), and the check rejects every `px`, or you write in the repository an exception list, with the reason for each one. The first path adds tokens, which are proposed first, like every token. The second keeps the check weaker. We did not make that decision ourselves: it is in the table of decisions.

## Contrast

The contrast of chapter 2 is a property of a pair of colors, and chapter 14 verified it by hand for the dark theme. Now `tokens/contrast.mjs` computes it, without dependencies, with the WCAG 2.2 formula. The script does three things:

- **It computes the pairs that the components really use.** There are nineteen, written in a list at the top of the file, each with where it appears. Texts must reach 4.5 to 1: main, secondary, and muted text, error text, white text on the four button colors. Field borders, focus, and the button shape must reach 3 to 1.
- **It repeats the calculation for every theme and brand.** There are four combinations: light and dark, default brand and brand 2. If a theme and a brand replace the same role, the theme wins, as in the build.
- **It declares the known limits instead of hiding them.** The shape of the primary and danger buttons on the dark background is below 3 to 1 in five cases, and it relies on the text: rule 15 of `CLAUDE.md` says so. The five cases are an exact list, `KNOWN_LIMITS`: for each one the theme, the brand, the two colors of the pair, the reason, and a minimum, today's ratio. The script prints them at every run and fails in three cases: a pair below the threshold that is not in the list; a pair in the list that drops below its minimum, with a margin of 0.01 for rounding; an entry that is no longer needed, because the pair is back above the threshold, and then the message says to remove the entry. The list has a floor: a limit can only improve, and when it improves completely it leaves the list.

The numbers match, rounded, the ones computed by hand in chapter 14: 2.28 to 1 for the primary on mouse hover, 2.76 for danger on mouse hover, 2.42 for the purple of brand 2. If a token changes, the table in chapter 14 can go out of date; the script cannot.

The list of pairs is the part to keep up to date: a component that places two new roles side by side adds a pair. Appendix B has a version of the same script for those who build a design system from scratch, with fewer pairs and without the button shapes. This is the repository's version.

## Interaction tests

A `play` function is a sequence of actions, like a user opening the list with the keyboard, followed by checks. Chapter 9 showed how to read the Interactions panel. The next step is to run all the `play` functions with a single command, in a test browser. For that you need a runner, like the Vitest addon, which the repository does not have today.

Chapter 9 showed a limit of this way of testing: the combo box story uses `userEvent.type`, and the simulated typing reaches React only if the preview page has the focus. The underlying problem remains: the story passes when someone opens it in the catalog, and no command runs it on its own.

## Visual tests

A visual test takes a picture of every story and compares it with the picture of the previous version. If a pixel changes, the test reports the difference. It protects against unintended changes of color, spacing, and font: exactly the kind of error an AI assistant can make without noticing.

None of this is in the repository. The choices to make, before writing it, are:

- **The fixed environment.** Operating system, browser, and fonts must always be the same, or the pixel differences are noise. Working on your own computer is not enough.
- **How many combinations.** Chapter 14 counts eight combinations of theme, brand, and density for each story, and with the five languages they become forty. The catalog has 61 stories. It is better to choose a few combinations and give the reason: light and dark, default brand and brand 2, English, the source language, and German for the length of the texts.
- **Approving an intended difference.** An intentional color change makes the test fail. You need an explicit step to accept the new picture, and whoever takes it must be able to say why.
- **Costs and alternatives.** An external service has a recurring cost and sends the images outside the repository. A tool of your own has a maintenance cost. Both paths add dependencies.

## Accessibility

The Accessibility panel of Storybook uses axe, through the addon `@storybook/addon-a11y` declared in `.storybook/main.ts`. The check runs on every open story. It has no settings that make anything fail: it reports, and that is all. No command runs it on all the stories together: `npm run check` builds the catalog, but does not open the pages.

Rule 11 of `CLAUDE.md` says that the panel must stay free of violations. For this chapter we verified it once, with a temporary script that is not in the repository: it opens the 61 stories of the built catalog in a test browser and runs axe 4.14.1 on them, the version that the addon had already installed. The result was 61 stories and no violations. It is a snapshot, not a check: to become one it needs a test browser in the repository, that is, a new dependency, the same one as the runner for the `play` functions. It is better to take the two decisions together.

Axe sees the rules: a field without a label, insufficient contrast on text, an icon without an accessible name. It does not see the rest. It does not know whether a button's text is clear, whether the Tab order makes sense, whether the announcement for the screen reader says the right thing. That is why there are three manual tests, to do on every new screen:

- **Keyboard.** Use only Tab, Shift+Tab, Enter, Space, and the arrow keys. Every interactive element must receive the focus, the focus must be visible, and the order must follow the reading order.
- **Screen reader.** Listen to the name of every button and field. An icon-only button must say its action.
- **Zoom at 200%.** The content must not be cut off or overlap, and the actions must stay reachable.

## The review checklist

No tool checks some things: clear texts, focus order, the choice of the right component. For these you need a person, with a list in front of them. The checklist is divided into two parts, for a component and for a screen. The second follows the patterns of `design-system/chapter-15/docs/enterprise-screens.md`. Each item names, in parentheses, the rule of `CLAUDE.md` that it verifies.

**For a component**

- [ ] Every color, spacing, and font is a semantic variable (`var(--color-...)`, `var(--space-...)`), not a fixed value, and no size in `px` is new (rules 1 and 9).
- [ ] The component is the system's one: buttons are `Button` with a variant, fields are `Input`, selections are `ComboBox` or `Checkbox` (rules 2 and 10).
- [ ] No property and no variant has been added without asking (rules 3 and 10).
- [ ] The focus is visible from the keyboard, and it has not been removed (rule 5).
- [ ] Every icon-only button has `aria-label`, translated like the text (rules 5 and 12).
- [ ] Every variant and every state has a story (rule 11).
- [ ] The new text is in a key of `messages.ts`, in the five languages (rule 12).
- [ ] There is no condition on the theme or the brand, nor the `dark:` variant (rule 13).
- [ ] There is no `Intl`, no language code written by hand, and no `new Date(text)` (rule 17 and section Dates).
- [ ] There is no screen breakpoint: if the component changes with the space, it uses a container query (section Responsive).
- [ ] A new role placed next to another has its pair in `tokens/contrast.mjs` (rule 15).
- [ ] The Accessibility panel reports no violations (rule 11).
- [ ] `npm run check` has passed, and the result has been reported ("How to work").

**For a screen**

- [ ] The screen handles loading, empty, and error, or declares which ones it does not handle and why (rule 16).
- [ ] It uses only components from `src/`: if a component is missing (pagination, loading placeholder, notification message), it has been reported and not created (rule 16).
- [ ] A single primary button, when possible (rule 4).
- [ ] The Tab order follows the reading order, and the bulk actions are reachable from the keyboard (rule 5).
- [ ] Dates and numbers are in the user's format (`useFormatters()`, the `DateText` component), and saved dates are in ISO, with the declared type (`IsoDate`, `IsoInstant`, `LocalDateTime`) (rule 17 and section Dates).
- [ ] A time in another place shows the time zone name; a time in the user's time zone declares it in the label (section Time zones).
- [ ] The page narrowed in the browser does not break, and the media queries written by hand use the token breakpoints (section Responsive).
- [ ] A screen reader announces the result of an action that changes the list.

### Reviewing the assistant's work

You do not need to review everything with the same attention. Start where the assistant gets it wrong most often, in this order. The commands run from the `design-system/chapter-15/` folder.

1. **Sizes.** `check` finds colors; it does not find sizes. This command lists every value in `px` or `rem` in the CSS and in the `.tsx` files:

   ```bash
   grep -rnE "[0-9.]+(px|rem)\b" components src example-app --include=*.css --include=*.tsx
   ```

   Today it prints only 23 lines, with the 24 thicknesses of the section "Values outside the tokens" (one line of the checkbox has two). One more line is something to look at.
2. **Texts.** `check:i18n` does not see the strings written in the components. This command looks for text between two tags and in the attributes that are read:

   ```bash
   grep -rnE ">[^<>{}]*[A-Za-zÀ-ù]{3,}[^<>{}]*<|(placeholder|title|aria-label|alt)=\"[^\"]+\"" src/ui example-app --include=*.tsx | grep -v "\.stories\.tsx"
   ```

   Today it finds `example-app/main.tsx`, which is among the files not yet converted in the `texts` debt of `docs/debts.md` (rule 12), and `example-app/error-examples.tsx`, which contains deliberate errors for the compiler. Any other file in the list is a text to move into `messages.ts`.
3. **The component.** A `div` with `onClick` instead of a `button` passes the types, the build, and the styles: you recognize it only by reading. One help is to list the click handlers, `grep -rn "onClick" src/ui example-app --include=*.tsx`, and look at the element that carries each one. Searching for `<div` on the same line is not enough: an element written over several lines slips through. Not all of them are errors: in the `ComboBox` an `li` with `role="option"` and `onClick` follows the pattern of the option list, and the field handles the keyboard.
4. **Stories.** A new variant without a story is not finished, and the check does not say so.

The two search commands are not checks: they find candidates, and the decision stays with the person.

### A second review entrusted to another assistant

A second review can be done by another assistant, with the checklist as its instruction. The reviewer works in a new session, without the conversation of whoever wrote the code: otherwise it inherits their justifications and tends to agree with them. If the two disagree on an item, a person decides; and how often they agree says something about the checklist, because an item on which two reviews never agree is badly written. The prompt in `ai/example-prompts.md` asks for an answer item by item with yes, no, or not verifiable, with the line of code. An assistant that reads does not fix: the list must then be read by a person. The prompt has no access to your browser, so the items on the keyboard stay not verifiable until someone tries them.

## When the checks run

The checks run at three moments, and each has a different job.

- **While you work.** You run the check that concerns the file you touched: `check:tokens` after a token, `check:i18n` after a text, `lint:css` after a class. It keeps errors from piling up.
- **Before the commit.** The full `npm run check`, including the catalog build, and the check of the references of `CLAUDE.md`. The file `.githooks/pre-commit`, described later in this chapter, does it on its own.
- **In the pipeline.** `.github/workflows/check.yml` runs the checks on GitHub, on every pull request and on every push to `main`, with six jobs in parallel: the check of the references of `CLAUDE.md`; `npm ci` and `npm run check` in the active version, in the package (Appendix B), again in the package but on Windows, where npm and the shell behave differently, and in the application (Appendix C); and, on pull requests, the check of the commits that touch the checks, described later in this chapter. The file is small, needs no dependencies, and runs on a machine of its own, so nobody can skip it. The jobs use Node 22, the minimum version declared in `package.json`: this way the pipeline tests the strictest case. On its own, though, it blocks nothing: it marks the pull request as failed. To prevent the merge you need a rule on the `main` branch (a GitHub *ruleset* or *branch protection*) that requires the jobs of `check.yml`, and the owner of the repository sets it by hand, in the settings.

### How much they cost

In the run for this chapter we measured each step, once, on a development computer:

| Step | Time |
|---|---|
| `check:tokens` (five commands) | 0.3 s |
| `check:debts` | 0.2 s |
| `check:i18n` | 0.2 s |
| `check:formats` | 0.4 s |
| `check:dates` | 0.3 s |
| `check:timezones` | 0.3 s |
| `lint:css` | 0.5 s |
| `typecheck` | 0.6 s |
| `build:app` | 0.6 s |
| `build:storybook` | 2.1 s |

*Table 17.4: measured times of the steps of `npm run check`.*

All of `npm run check`, with the check of the references (0.2 s), took about 5.7 seconds. The numbers change from one computer to another, but the proportion stays: the catalog is the slowest step, about two fifths of the total. Today there is no reason to skip a step. When the catalog grows, the temptation will come, and the answer stays the same: the slow checks remain in `check`. If you remove them for speed, the first to skip them is whoever is in a hurry, that is, whoever needs them most.

### The pre-commit check

Git can run a script before every commit, and stop the commit if the script fails. The file is `.githooks/pre-commit`, at the root of the code base, and it uses no packages:

```sh
#!/bin/sh
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
node ai/check-rules.mjs
cd design-system/chapter-15
npm run check --silent
```

The file is in the repository, but Git does not use it until you tell it to. You activate it once for each copy of the repository, from the root of the code base:

```bash
git config core.hooksPath .githooks
```

In this book's repository, where the English code base sits in `translations/code/`, run it from the repository root instead: the hooks there also run the English checks.

Three limits must be stated. The first: whoever does not run the activation command does not have the check. The second: `git commit --no-verify` skips it. The third: the check reads the files as they are in the folder, not only the changes added to the commit, so a fix left out of the commit makes it pass all the same. That is why the pre-commit check helps whoever is working, but does not replace the pipeline, which verifies exactly the commits that are pushed.

### Who touches the checks

A weakened check is the hardest failure to see: `npm run check` stays green, and nobody notices that it looks at less than before. `CLAUDE.md` says not to modify a check script, a threshold, or an exception list without asking, but it is a rule, not a constraint. To make it visible, the same `.githooks/` folder has a second file, `commit-msg`, which Git runs after the message has been written. It launches `ai/check-guards.mjs`: if the commit touches one of the scripts in the list of `CLAUDE.md` (the scripts of `tokens/`, `styles/lint.mjs`, the checks of texts, formats, dates, and debts, the tests, the `check-*.mjs` scripts of `ai/` and those of the package and the application, the hooks, and the checks workflow), the message must have a line like this one:

```text
Check-modified: the known limit of action.primary improves to 2.61, the minimum goes up
```

Without the line the commit stops. The same script runs in the pipeline, on the commits of every pull request, so even whoever skipped the hook is seen. The line prevents nothing: an assistant can write it too. And a pull request can modify the script itself or the workflow that runs it: that is why the check files must be entrusted to an owner who approves. It makes the change visible to whoever reviews, which is the point: the decision stays with a person, and chapter 18 says which one, with `CODEOWNERS`.

**The assistant runs the checks on its own, before saying it has finished.** It reports the result, even if it is green. This is the rule to add to `CLAUDE.md`, and it is in the section "Rules for the AI" further on. The assistant does not use `--no-verify`: skipping a check is like turning it off.

## When a check fails

Before touching anything, read the whole message. Not all checks say the same things:

| Check | What the message says |
|---|---|
| `validate.mjs` | the path of the token and the problem |
| `build.mjs --check` | which generated file does not match, and the command to run |
| `usage.mjs`, `fixed-colors.mjs`, `lint:css` | the file, the line, and the value found; `fixed-colors.mjs` and `lint:css` also the reason |
| `contrast.mjs` | the theme and brand combination, the pair, the ratio, the threshold, and where the pair appears |
| `check:i18n` | the language and the key, without the line |
| `check:formats`, `check:dates` | the file, the line, and the name of the rule, with a general suggestion at the end |
| the `*.test.mjs` tests | the name of the case, the expected value, and the one obtained |
| `typecheck` | the file, the line, the column, the expected type, and the one found |

*Table 17.5: what the message of each check says.*

The check that fails is almost always right. The fix goes in the source, never in the generated file:

- `tokens.css` does not match `tokens.json`: you do not modify `tokens.css`. You run `npm run build:tokens` after fixing the JSON, and then `npm run check`.
- `contrast.mjs` reports a pair: you fix the role in the theme or the brand, not the component. If no primitive works, you propose a new one.
- `lint:css` reports `dist/app.css is missing`: you run `npm run build:css`, because the check reads the built CSS.
- A Tailwind class does not exist: you look for the right name in the theme, or you report that the theme does not have it.
- `check:formats` reports `Intl` in a page: you do not add the page to the allowed files. You use `useFormatters()`, and if the function you need is not there you report it.

There are cases in which the check is wrong: a rule that flags a legitimate case, or a file that should not be read. In that case the change touches the check, and whoever decides it is a person, not the assistant. `CLAUDE.md` says so: a check, one of its thresholds, or one of its exception lists is not modified without asking. For `contrast.mjs` this also applies to the list of known limits. You do not turn off a check to let a change pass, not even once.

## Measuring

How many errors does each check find, over time? The command writes the result on screen and that is all. To measure it you need a place to note the results. The simplest format is a table in a file, one row for each error found:

| Date | Request | Error | Found by | Missing rule or check |
|---|---|---|---|---|
| 2026-12-14 | "add a button to confirm the order" | `bg-blue-500` in an example | `lint:css` | — |
| 2026-12-14 | same | text "Confirm" written in the component | review | check of texts in `.tsx` files |

*Table 17.6: format of a log of the errors found.*

The two rows are an example of the format, not recorded errors. The requests in `ai/test-requests.md`, from chapter 16, are a good starting point: there are ten, always the same, and they can be repeated after every change of rules or checks. The conditions written in the file apply: at least five repetitions per request, model and version noted, criteria decided in advance, and a threshold beyond which a deterioration is a regression.

Two things are worth measuring. The first: which errors make it all the way to review, that is, the rows with "review" in the fourth column. An error that escapes `check` and that a person finds is proof that a rule or a check is missing, and the fifth column says which one. The second: which checks never fire. A check that finds nothing for months may be well made, or may not be looking in the right place. The table "Break it and watch" helps tell the two cases apart.

## The open decisions

Three things are missing because they are waiting for a decision, not because nobody has written them. None of the three is taken without a person.

| Decision | What you gain | What it costs | Dependency | Alternative |
|---|---|---|---|---|
| Fixed sizes in the CSS | every `px` goes through a token or a written exception | thickness tokens to propose, or an exception list to maintain | none | keep using the search command and the review |
| Runner for the `play` functions and for axe on all the stories | the three stories of the `ComboBox` and the accessibility of all the stories enter `check` | a test browser to install; a slower `check` | yes, for example the Vitest addon with its browser | open the stories by hand, as today |
| Visual tests | unintended changes of appearance become visible | fixed environment, reference images to approve, maintenance | yes: a comparison tool or an external service | the checklist and the catalog opened by hand |

*Table 17.7: open decisions on the checks, with benefits and costs.*

The CI pipeline is not in the table because it exists: `.github/workflows/check.yml` runs the checks on every pull request, as the section "When the checks run" describes. Only one action remains, and it is not in the repository: the rule on the `main` branch that makes the jobs required, to be set on GitHub.

## Rules for the AI

Three changes to the files for the assistant.

**In `CLAUDE.md`**, in the section "How to work", there is the item of this chapter: before closing a piece of work that touches code, run `npm run check` from the `design-system/chapter-15/` folder, report the result even if it is green, fix the source if a check fails, and do not modify a check script, one of its thresholds, or one of its exception lists without asking. The new scripts are in `tokens/`, already in the list. The item also says not to skip the pre-commit check with `--no-verify`.

**Also in `CLAUDE.md`**, rules 1 and 15 name their check: `tokens/fixed-colors.mjs` for colors, `tokens/contrast.mjs` for contrast, with the list of known limits that is not changed without asking.

**In `ai/example-prompts.md`** there is the review prompt: it follows the checklist and asks for a list without changes, with one line per item.

## The repository after this chapter

These files change:

- `design-system/chapter-15/tokens/fixed-colors.mjs` and `tokens/contrast.mjs`, new;
- `design-system/chapter-15/package.json`: `check:tokens` runs the two scripts after `usage.mjs` (the `check:debts` step, which completes the ten steps of `check`, belongs to chapter 18);
- `.githooks/pre-commit` and `.githooks/commit-msg`, new, at the root, with `ai/check-guards.mjs`;
- `.github/workflows/check.yml`, new: the checks on every pull request and on `main`;
- `CLAUDE.md`: the item on running `check` and on `--no-verify`, and the name of the check in rules 1 and 15;
- `design-system/README.md`: it says that the chapter has no folder of its own and that its two scripts are in version 15;
- the text of Appendix B: it says that the reference folder now has the contrast script.

The components, the tokens, and the stories do not change. All the checks listed, including those of chapters 11–13, are in `design-system/chapter-15/`; the check of the references is in `ai/`.

## Try it

From the `design-system/chapter-15/` folder, run `npm run check`. The expected result is this:

- `tokens.json`: `52 valid tokens`, with the generated files up to date;
- `Colors: no color written by hand in components and pages`;
- the five known limits of contrast, all in the dark theme, and then `Contrast: 76 pairs in 4 theme and brand combinations, none below the threshold outside the known limits`;
- `check:debts` does not fail and prints three warnings, one for each of the debts `texts`, `contrast`, and `px`: `warning: texts: no date in "Due": the system owner decides it`, and the same for the other two, and then `Debts: 3 declared in docs/debts.md; px: 24 out of a cap of 24.`. None of the three has a date yet; chapter 18 explains why the warning is expected;
- `Translations: 60 keys, 5 languages, no problems`;
- `Formats: no use of Intl or of language codes outside the formats module`, and the formats tests with `fail 0`;
- `Dates: no direct use that shifts the day and no hand-written offset`, and the tests of dates and time zones with `fail 0`;
- `Utilities: all classes exist, no arbitrary values or numeric scale`;
- `tsc` without messages;
- the application build ends with `✓ built in` and the time, the catalog build with `Storybook build completed successfully`. In between, the Storybook warning about TypeScript 7 appears, described in chapter 9: it is expected, and it is not an error.

Then try to break a check, to see that it fires. In `examples/button-tailwind.html` change `bg-action-primary` to `bg-blue-500`, run `npm run lint:css`, and expect this error:

```text
examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components
```

Put the class back as it was. Then choose another row of the table "Break it and watch" and repeat.

From the root of the code base, run `node ai/check-rules.mjs`: it must say that all the references of `CLAUDE.md` exist. Finally run `sh .githooks/pre-commit` (on Windows, from Git Bash): it must do the same things and end without errors.

## Frequently asked questions

**If `check` passes, is the work finished?**
No. `check` does not see accessibility at runtime, the `play` functions, the appearance, or the texts written inside the components; of the fixed sizes it counts the `px` against a cap (chapter 18), but it does not verify that each one goes through a token. It passes, and the checklist is still necessary.

**Why does contrast pass if five pairs are below the threshold?**
Because those five are declared limits: the shape of the button on the dark background, which relies on the white text. The script prints them at every run, so that nobody forgets them, and fails if one drops below its minimum or is no longer needed. Fixing them means choosing lighter colors for the dark theme: a green for the primary, a red for danger, and a purple for brand 2. They are new primitives, to be proposed.

**Why not add the visual test right away?**
Because it needs a new dependency, and the repository does not add any without confirmation. It also needs a fixed environment and a decision on how many combinations to photograph.

**Why does a check fail if the code looks right?**
Because the check looks at the form, not the intention. `dark:bg-surface-subtle` looks correct, but the rule rejects it because the theme already changes the roles.

**Who decides when to change a check?**
A person. The check is a rule of the project, and changing it changes the quality of everything that comes after.

## Summary

Verification has three levels. The first is the automatic checks of `npm run check`: tokens, hand-written colors, contrast per theme and brand, declared debts, translations, formats, dates, time zones, classes, types, and builds, in about five seconds. The pre-commit check runs them on its own, but it can be skipped; the pipeline on GitHub repeats them on every pull request, and that one cannot be skipped. The second is the tools that exist but are not part of `check`, such as the accessibility panel, the `play` functions, and the check of the references of `CLAUDE.md`. The third is the person who reads with the checklist, helped by two search commands. You test a check by breaking it, and you read its messages in full. What is missing, that is, fixed sizes, visual tests, and the automatic execution of the `play` functions and of axe, is declared as open work, with the decision it is waiting for.

## Common mistakes

- **The token check fails after a change to `tokens.json`.** The generated file is out of date. Run `npm run build:tokens`, then `npm run check`.
- **Contrast fails after a new brand.** The brand color does not pass in one of the four combinations, often in the dark theme. You choose another primitive for the brand; you do not add the pair to the known limits without asking.
- **`lint:css` does not find the classes you just added.** The check reads `dist/app.css`. Run `npm run build:css` or the full command.
- **The catalog does not build, but the application does.** A story passes a property that the component does not accept. Fix the story, not the component.
- **An interaction test shows FAIL only in the catalog.** The `play` function does not run in `check`. The problem is in the story or in the component, not in the command.
- **The commit goes through without checks.** The pre-commit check is not active in this copy of the repository. Run `git config core.hooksPath .githooks`.
- **The commit stops with "the commit modifies 1 check files".** The commit touches a check script, and the message does not have the `Check-modified:` line. If the change was requested, add the line with the reason to the message; if it was not, take it out of the commit and ask.
- **The pull request is red but can be merged anyway.** The rule on the `main` branch that requires the jobs of `check.yml` is missing: you set it in the repository settings on GitHub.
- **The check says everything is fine, but a button is wrong.** The check does not see the appearance. You need the checklist.

## Review questions

- [ ] `npm run check` ends without errors from the `design-system/chapter-15/` folder.
- [ ] `fixed-colors.mjs` and `contrast.mjs` passed inside `check:tokens`, and the known limits printed are five.
- [ ] Every check listed in the table has been run, or the row says it does not exist.
- [ ] At least one row of the table "Break it and watch" has been tried, and the message was the expected one.
- [ ] `node ai/check-rules.mjs` passes from the root of the code base.
- [ ] `sh .githooks/pre-commit` ends without errors.
- [ ] On GitHub, the latest run of `check.yml` is green, and a rule on the `main` branch requires it.
- [ ] The checklist has been applied to a screen, and every item has a yes, a no, or a not verifiable.

## Exercise

Choose a screen of the active version, for example the list screen of `example-app/enterprise.tsx`. Apply the review checklist item by item. For each "no" item, write the line of code and the check that should have found it. If no check finds it, you have found a gap: note it in the table of the section "Measuring", without fixing the check.

## Chapter sources

Addresses checked in December 2026. The full list, with the chapters that use each source, is in Appendix D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *Accessibility tests* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Vitest addon* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
- *githooks*, with `pre-commit`, `commit-msg`, and `core.hooksPath` (Git), `https://git-scm.com/docs/githooks`.
- *About rulesets* and *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` and `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
