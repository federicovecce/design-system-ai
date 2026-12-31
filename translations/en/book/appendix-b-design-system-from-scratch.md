<!--
Status: translated from the Italian first edition (tag it-1.0)
-->
# Appendix B: a design system from scratch

The chapters build the design system one piece at a time, explaining every choice. This appendix takes the opposite path: it starts from an empty folder, copies from the reference version what is already done, and arrives, step by step, at a working design system, with a Storybook catalog and a package installed in a new application.

No long explanations. Each step has three things: what to do, how to verify that it is done, and the reference to the chapter that explains why.

Reference: `design-system/chapter-15/`, the active version after chapter 15. It already has five languages, the user's formats, ISO dates and time zones, the dark theme, a second brand, and an example screen. This appendix does not introduce a new version of the design system. The files and commands of that folder are cited by their name. Everything that does not exist in that folder, and that you write, is marked **to be added**: the code is shown in full and was tested on a copy of the folder, but it is not in that folder. The notice and the publishing configuration are already done in the repository package, in the `package/` folder.

![The seven steps, from the empty folder to the design system, with maintenance at the end](images/b-01-seven-steps.svg)

*Figure B.1: the seven steps, from the empty folder to the design system, with maintenance at the end.*

## Before you start

Who it is for: those who have read the book and want their own system, not the example one.

What you get at the end:

- a repository with tokens, typed React components, and rules for the AI;
- a Storybook catalog, generated with one command, to publish as a static site;
- an npm package, installed and used in a new application.

### The decisions to make before writing code

These choices change the steps that follow. Write them in a file, for example `docs/decisions.md`: it will be the first thing a colleague, or an AI assistant, reads.

| Decision | Question | Where it is needed |
| --- | --- | --- |
| Name | What is the package called? With a company scope, for example `@my-company/design-system`? | steps 1 and 6 |
| Brand | What is the color of the primary action? Which font? | step 2 |
| Languages | Which languages, and which one is the source? | steps 3 and 4 |
| Themes | Do you need the dark theme? Are there several brands? | step 4 |
| Applications | How many applications will use it, and with which stack? | steps 3 and 7 |
| Registry | Does the package go to a private or a public registry? | step 6 |
| Owner | Who approves a new token or component? | maintenance |

*Table B.1: the decisions to make before you start.*

About the stack: the book uses React, TypeScript, and Tailwind. Steps 2 and 5, that is tokens, rules, and checks, apply to any stack. The others do not: step 1 installs React and Storybook for React, step 3 writes React components, step 6 builds a React library. With another stack, the order of the work stays, and the tools change.

### Tools

- **Node.js 22.18 or later**: it is the minimum to develop the system, and the `package.json` of step 1 declares it in `devEngines`;
- **npm**, which comes with Node;
- **Git** and an editor.

The commands in the blocks are the same in every terminal: PowerShell on Windows, the macOS or Linux terminal.

### What is already there and what you add

The reference folder covers the first four steps, except the notice. The rest is added, and this appendix says how.

| What | In `design-system/chapter-15/` | In this appendix |
| --- | --- | --- |
| Tokens in DTCG format, build and checks | yes, in `tokens/` | step 2 |
| Automatic contrast check | yes: `tokens/contrast.mjs`, inside `check:tokens` (chapter 17) | script to copy or adapt, step 2 |
| Button, Input, Checkbox, Card, Grid, ComboBox, Table, DateText | yes, with stories, in `src/ui/` | step 3 |
| Notice | no: chapter 15 lists it among the missing components | code to be added, step 3 |
| Pagination, loading placeholder, error with a retry action | no: missing in chapter 15 too | not covered: to be proposed (step 3) |
| Screen pattern | yes: `docs/enterprise-screens.md` and `example-app/enterprise.tsx` (chapter 15) | steps 3 and 7 |
| Languages | yes: English, Italian, German, Spanish, and French, in `src/i18n/` (chapter 10) | steps 3 and 4 |
| Formats, dates, and time zones | yes: `src/i18n/formats.ts` and `src/date/`, with their checks and tests (chapters 11, 12, and 13) | step 4 |
| Dark theme and second brand | yes: `themes.dark` and `brands.brand-2` in `tokens.json` (chapter 14) | step 4 |
| Compact density | no: in chapter 14 it remains a proposal | step 4 |
| Instructions for the AI | yes, `CLAUDE.md` in the root of the code base | templates in step 5 and in Appendix C |
| Checks with a single command | yes, `npm run check` | step 5 |
| Check before the commit | yes, `.githooks/pre-commit` in the root of the code base (chapter 17) | step 5 |
| CI pipeline | not in the folder: `.github/workflows/check.yml` in the root of the book repository (chapter 17) | file to be added, step 5 |
| Publishable package | no: `"private": true`, no `exports` | configuration to be added, step 6 |
| Interaction tests run automatically | no: the Vitest addon is not installed (chapter 9) | step 5 |
| Visual tests | no: chapter 17 leaves them as an open decision | step 5 |

*Table B.2: what is in the reference folder and what you add.*

A note on the license. The code of the book repository is distributed under the GPL v3 license (file `LICENSE`). If you copy the scripts into your repository and then distribute it, the terms of that license apply. If your design system must have a different license, use the scripts as an example and rewrite them.

## Step 1: the repository

### Create the folder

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

### Install the dependencies

They are the same as in the reference `package.json`, all development dependencies, with the versions the book was tested with:

```bash
npm install --save-dev typescript@7.0.2 vite@8.4.2 react@19.3.1 react-dom@19.3.1 @types/react@19.3.3 @types/react-dom@19.3.0 @vitejs/plugin-react@6.3.1 tailwindcss@4.3.5 @tailwindcss/cli@4.3.5 @tailwindcss/vite@4.3.5 storybook@11.0.5 @storybook/react-vite@11.0.5 @storybook/addon-a11y@11.0.5
```

npm writes them in `package.json` with the `^` symbol, as in the reference: later compatible versions are allowed, and `package-lock.json` records the installed ones. Without the numbers, the command would install the latest versions of the day, which can have a different major version from the one tested in the book.

### Complete `package.json`

Open `package.json`. Put the name decided at the start, add `"type": "module"` and `"private": true` (removed in step 6), then the `devEngines` block and the scripts. They are the scripts of the reference folder, copied without changes:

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

`devEngines` applies only to those who develop the system, that is those who run `npm install` in this folder: with `"onFail": "error"` the installation stops (`EBADDEVENGINES`) instead of continuing with a warning. The reference folder uses `engines` instead, which also applies to those who install the package: npm warns every application with an older Node. The repository package, in the `package/` folder, declares only `devEngines`: the components run in the browser, and the application's Node version concerns its build tools. If you also want to warn the applications, add `engines` next to `devEngines`.

### Create the structure

![The folders of the reference repository: CLAUDE.md, tokens, components, src with ui, i18n and date, docs, example-app, styles, and .storybook](images/b-02-repository-structure.svg)

*Figure B.2: the folders of the reference repository.*

| Folder or file | Contents | Where it starts from |
| --- | --- | --- |
| `tokens/` | `tokens.json`, the scripts `lib.mjs`, `validate.mjs`, `build.mjs`, `usage.mjs`, `fixed-colors.mjs`, `contrast.mjs`, and `example.ts`, the type test of `tokens.ts` | the scripts and `example.ts` are copied; `tokens.json` is written in step 2 |
| `components/` | for every component: `README.md`, CSS, example HTML | empty, filled in step 3 |
| `src/ui/` | the React components and the stories | empty, filled in step 3 |
| `src/i18n/` | `index.tsx` (language and format contexts), `translator.ts` (the translator and the `Language` type), `check.mjs`, `messages.ts`, `glossary.md`; `formats.ts` with `check-formats.mjs`, `formats.test.mjs`, and the `Formats.stories.tsx` story | the code and the checks are copied; dictionaries and glossary start from the reference ones and are completed in steps 3 and 4 |
| `src/date/` | `iso.ts` (ISO dates) and `timezones.ts` (instants and time zones), with `check-dates.mjs`, `iso.test.mjs`, and `timezones.test.mjs` | copied |
| `src/index.ts` | the only point applications import from | written in step 3 |
| `docs/` | `usage-rules.md`, `breakpoint.md`, `enterprise-screens.md`; `debts.md` with its check, `check-debts.mjs` (chapter 18) | copied and adapted; `debts.md` keeps the debts you copy along with the code |
| `example-app/` | two test pages: `index.html` with `main.tsx`, and `enterprise.html` with `enterprise.tsx`; `error-examples.tsx`, the lines the compiler must reject | the pages are written in step 3; `error-examples.tsx` is copied |
| `styles/` | `app.css` (Tailwind entry point) and `lint.mjs` (class check) | copied |
| `.storybook/` | `main.ts` and `preview.tsx`, with the Language, Time zone, Format, Theme, and Brand selectors | copied |
| `tsconfig.json`, `vite.config.ts` | TypeScript and Vite; `vite.config.ts` lists the pages to build | copied |
| `.gitignore`, `.gitattributes` | excluded files and generated files | copied |

*Table B.3: folders and files of the reference repository.*

The reference `.gitignore` excludes `node_modules/`, `dist/`, `dist-app/`, and `storybook-static/`. The `.gitattributes` marks the three files generated from the tokens, so they appear collapsed in diffs.

The reference `package.json` does not configure a linter or a formatter for the TypeScript code: the check on the code is `tsc`, the one on the classes is `styles/lint.mjs`. If you want one, it is one more dependency: it must be decided and written among the rules, not added in passing (rule 7 of `CLAUDE.md`).

### Write the first `CLAUDE.md`

With Codex the file is called `AGENTS.md`, in the same location and with the same contents. The correspondences are in chapter 16, in the section "If you use Codex".

At first it is short. It says where things are and sets the three rules that apply from day one:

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

### Verify

In this step there is nothing to check yet: `tsc` stops if it finds no files, and `check:tokens` reads the `components/` folder, which is empty. The first checks arrive in step 2. Make the first commit.

References: [chapter 1](01-why-a-design-system.md) for the role of the instructions file; [chapter 6](06-from-tokens-to-code.md) for the token scripts; [chapter 7](07-tailwind-css.md) for `styles/`; [chapter 8](08-react-components.md) for TypeScript, Vite, and the `src/` folder; [chapter 10](10-translations.md) for `src/i18n/`.

## Step 2: the tokens

### Choose the values

The first job is not code. You need three lists:

1. **The primitive tokens**: the brand colors and a gray scale, the spacing scale, the radii, the font with sizes, weights, and line height. The reference file has fifteen colors (seven grays, two for the brand, white, three reds, and two for the second brand), five spacings (from `xs` to `xl`), two radii (`sm`, `md`), and four font sizes.
2. **The semantic roles**: what each color is for. Not "blue" but `action.primary`. The reference file has fifteen of them, in four groups: `action`, `text`, `surface`, `border`, plus `focus`.
3. **The pairs**: which text goes on which background. You need them right away for contrast.

Start from the reference roles and change the primitive tokens they point to: it is the fastest way to have a complete system with your brand.

The reference file also has the `themes` and `brands` groups, with the dark theme and the second brand: you adapt them in step 4. If you do not need them, you can remove them, together with the primitive tokens that only they use: validation passes without them too.

### Write `tokens.json`

The file follows the DTCG standard. Every token has a `$value` and a `$type`. A color is an object with `colorSpace`, `components`, and `hex`, and the two values must match: the check reports the difference.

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

The primitive tokens are in the `color`, `space`, `radius`, and `typography` groups. The roles are in `semantic` and point to a primitive token with a reference in braces:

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

Every semantic role must have its `$description`: the check requires it, and it is the text the AI reads to choose the right role. The reference file also has the `layout` group (minimum column width, maximum list height, page breakpoints) and the `target` group (minimum height of touch controls: 2.75 rem, that is 44 px).

### Validate and generate

```bash
npm run validate:tokens
```

```bash
npm run build:tokens
```

- `validate:tokens` checks the file before the build: allowed types, references that exist, consistent colors, a `$description` for every role, no duplicate CSS names. For themes and brands, it checks that every replacement concerns an existing role and points to a primitive token.
- `build:tokens` validates, then writes `tokens/tokens.css`, `tokens/tokens.ts`, and `tokens/theme.css`.

The third command, `npm run check:tokens`, also verifies that the generated files are up to date, that the components use only existing variables, that no color is written by hand, and that the role pairs pass the contrast. It reads the `components/` folder: it works fully from step 3, when the first component is there.

![The token chain: the file validated, built, and checked; below, the checks that run inside npm run check](images/b-03-token-pipeline-and-checks.svg)

*Figure B.3: the token chain and the checks that run inside `npm run check`.*

The generated files are not edited by hand. If a check fails, fix `tokens.json` or the component.

### Check the contrast

In chapters 2 and 14 the contrast is computed by hand. Chapter 17 turned it into a check: `tokens/contrast.mjs`, inside `check:tokens`, without dependencies. Copy it with the other scripts of `tokens/`. For every combination of theme and brand it computes the WCAG 2.2 ratio of a list of role pairs, and compares it with the threshold: 4.5:1 for text, 3:1 for field borders, focus, and button shapes.

Two lists, at the top of the file, must be adapted to your components:

- **`PAIRS`**: foreground, background, threshold, and where the pair appears. Every time a component places two new roles side by side, the pair goes into the list. A new theme or brand enters the check by itself.
- **`KNOWN_LIMITS`**: the pairs that stay below the threshold by a declared choice. Each entry names the exact pair (theme, brand, foreground, background), the reason, and a `minimum`, today's ratio. The script prints them at every run, with the ratio, and fails in three cases: a pair below the threshold is not in the list; a pair in the list drops below its minimum, with a margin of 0.01 for rounding; an entry is no longer needed, because the pair is back above the threshold.

On the reference tokens the script checks 76 pairs in four combinations, and prints five known limits: the shape of the primary and danger buttons on the dark background, which relies on the white text (chapters 14 and 17). The ratios are those of chapters 2 and 14: 5.83:1 for white text on `action.primary`, 6.45:1 for `text.danger` on the dark background, 3.07:1 for the border of the read-only field in the dark theme.

Two cases stay out of the list, by choice:

- the text of disabled controls, which WCAG exempts (chapter 2);
- the `border.default` border, which is not needed to recognize an element (chapter 2).

If your dark theme has a lighter green for the primary action, the pairs go back above the threshold and the script tells you: it stops and asks you to remove the entries. A list that empties is the sign that the theme has improved, and the check prevents the list from staying wider than needed. A limit that improves without passing the threshold raises its minimum, in the same commit: the list of known limits is a debt that can only go down (chapter 18).

### Verify

- `npm run validate:tokens` prints the number of valid tokens;
- `npm run build:tokens` writes the three generated files;
- `npm run check:tokens` prints `Contrast:` with no pairs below the threshold outside the known limits. Before step 3, when `components/` is empty, run `node tokens/contrast.mjs` on its own.

References: [chapter 2](02-design-tokens.md) for primitive tokens, roles, names, and contrast; [chapter 14](14-themes-multi-brand.md) for contrast in the dark theme; [Appendix A](appendix-a-dtcg.md) for the format, type by type; [chapter 5](05-responsive.md) for units and breakpoints; [chapter 6](06-from-tokens-to-code.md) for the build and the generated files; [chapter 7](07-tailwind-css.md) for the Tailwind theme.

## Step 3: the components

### The order

Build one component at a time, in this order: the later ones use the earlier ones. The first seven are in the reference folder: for each one, copy the file into `src/ui/`, its stories, and its folder in `components/`, then adapt it to your tokens. Also copy `src/ui/DateText.tsx` with its story (it has no folder in `components/`): the pattern screen imports it. You write the last one with the code of this appendix.

![The eight components in order. Green: present in the reference folder, with the chapter that explains them. Dashed: the notice, with the code in this appendix](images/b-04-component-order.svg)

*Figure B.4: the eight components in order; the notice, to be added, is dashed.*

| Component | React name | Where it is explained |
| --- | --- | --- |
| Button | `Button` | chapters 3 and 8 |
| Field | `Input` | chapters 3 and 8 |
| Checkbox | `Checkbox` | chapter 15 |
| Card | `Card` | chapters 3 and 8 |
| Grid | `Grid` | chapters 4 and 8 |
| Combo box | `ComboBox` | chapters 4 and 8 |
| Table | `Table` | chapters 4, 8, and 15 |
| Notice | `Notice` | this appendix |

*Table B.4: components, names in React, and the chapters that explain them.*

### The four parts of a component

1. **CSS and README** in `components/<name>/`, plus an example HTML page where a static example is enough. The `README.md` says when to use the component, which variants and states it has, and the rules. The CSS uses only variables from `tokens.css`. The HTML shows the variants without React: in the reference, the components of chapters 3 and 4 have it, not `Checkbox`, which has a state that can only be set from code. The notice does without it too: it only makes sense when the text changes. Its example is the stories.
2. **The React component** in `src/ui/<Name>.tsx`. The variants are types: an unexpected string does not compile. Where accessibility requires an attribute, the type makes it mandatory: in `Button`, `iconOnly` without `aria-label` does not compile.
3. **The stories** in `src/ui/<Name>.stories.tsx`: one per variant and per state, plus the difficult cases (long text, no data, error) and at least one in the dark theme. A variant without a story is not finished. The texts of the stories are keys of `src/i18n/messages.ts`, not sentences written in the file: that way every story can be seen in every language.
4. **The export** in `src/index.ts`, the only point applications import from.

For each component, the work closes with this list:

- [ ] the README lists variants and states;
- [ ] the CSS contains no fixed color, spacing, or font values;
- [ ] it can be used from the keyboard, and the focus is visible;
- [ ] there is a story for every variant and state, and at least one in the dark theme;
- [ ] the texts of the stories are keys, present in every language;
- [ ] the Storybook Accessibility panel reports no violations;
- [ ] `npm run check:tokens`, `npm run check:i18n`, `npm run lint:css`, and `npm run typecheck` pass.

### The token that is not there

Sooner or later a component needs a value the tokens do not have: for example a success notice, which asks for a green color the roles do not have. The procedure is always the same: do not write the value in the CSS, propose the token, and after confirmation add it to `tokens.json` with its description. Then regenerate with `npm run build:tokens`, and check the contrast in every theme.

If the value is a color, it is almost always a new role in `semantic`, pointing to a primitive token. You do not borrow an existing role because today it has the right color: a role is chosen for what it means, not for the color it has today, and in the dark theme the two could separate. It is the exercise "add a success color" of [chapter 2](02-design-tokens.md), seen from the component's side.

### The notice (to be added)

The notice says what happened and asks for nothing. It stays in the page: it is not a box that appears and disappears after a few seconds. A timed message is not accessible on its own, because those who use a screen reader may not reach it in time.

It is the status region of chapter 15, `<p role="status">`, turned into a component: same behavior, with an appearance and a tone for errors. The screen reader announces it when the text changes. That is why it always exists in the page, even empty: a region created together with its text is often not announced.

It also inherits its limit. Two identical outcomes in a row produce the same text, and the second one is not read. It is not the temporary notification (toast) that chapter 15 lists among the missing components, and it does not replace it.

The notice does not ask for decisions. The confirmation of a destructive action is still the one from chapter 15: a `Card` in the page, with the `danger` button and "Cancel". The notice comes afterward, to say how it went.

The code below has the same contract as the `Notice` that the repository package, in the `package/` folder, has exported since version 1.1.0: same name, same tones, same classes, and the same stories and README. Those who follow this appendix and then Appendix C already have it, and in step C4 they verify it instead of building it.

![The notice in its two tones, info and error, and empty: it stays in the page and is announced by the screen reader](images/b-05-notice.svg)

*Figure B.5: the notice in its two tones and empty.*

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

The empty state is a class, `notice--empty`, decided by the value that reaches the component: you can see it in the code, in the README, and in the stories, instead of depending on how the browser treats an element without text.

The `1px` border is a fixed dimension, like those of the other components, and `npm run check:debts` notices it: the pixel values go from 24 to 25, above the cap in `docs/debts.md`, and the check stops. There is no token for border width: the choice is between proposing one and accepting the debt along with the other borders. In the test copy we accepted it, and the cap went to 25 in the same commit. It is the rule of debts: a debt can grow, but only by a written decision.

The texts of the stories are keys. The successful outcome already exists in `src/i18n/messages.ts`: it is the `list.deleted` key of the chapter 15 screen, with the plural for the count. Only one new key is needed, for the error message. Its name differs from `list.error.delete`, the key that the application of Appendix C keeps in its own dictionary: the application's text check rejects a key that also exists in the package. In English, the source language, with the comment that gives the context:

```ts
  // Error message in the notice of the list: it says what did not happen and what to do.
  'list.deleteFailed': 'The deletion failed. Check your connection and try again.',
```

In Italian and Spanish, which use the informal form (*tu*, *tú*):

```ts
  // it
  'list.deleteFailed': "L'eliminazione non è riuscita. Controlla la connessione e riprova.",
  // es
  'list.deleteFailed': 'No se ha podido eliminar. Comprueba la conexión y vuelve a intentarlo.',
```

In German and French, which use the formal form (*Sie*, *vous*) that the glossary requires:

```ts
  // de
  'list.deleteFailed': 'Das Löschen ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
  // fr
  'list.deleteFailed': 'La suppression a échoué. Vérifiez votre connexion et réessayez.',
```

The German, Spanish, and French translations pass `npm run check:i18n`, but no native speaker has reviewed them: it is the step that chapter 10 leaves to those who speak the language.

The stories use a wrapper, like those of `Button` and `Checkbox`: it picks the key from the tone and passes the translated text. The `Notice` component does not change. `src/ui/Notice.stories.tsx`:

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

The `components/notice/README.md` file, in full:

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

There are two tones because the reference tokens have two suitable roles: the normal text and `text.danger`. A success tone asks for a color that is not there: it is the "add a success color" exercise of chapter 2, and it follows the procedure of the token that is not there.

Then the line in `src/index.ts`, next to the other components:

```ts
export { Notice, type NoticeProps } from './ui/Notice';
```

Finally the documentation, which is part of the component. `docs/enterprise-screens.md` still says that messages are a `<p role="status">`. With the new component, the "Messages" row of the components table must be updated, and becomes `Notice`. The list of missing components stays as it is. The "Confirmation" row stays a `Card`, and the temporary notification and the dialog stay in the list of missing ones.

Rule 16 of `CLAUDE.md` must be updated too. Today it names "the notification message" among the missing components, and asks you to report it and not create it: an assistant that reads it would refuse to use `Notice`. After the change it names only pagination, the loading placeholder, and the temporary notification, and it says that outcomes use `Notice` and that confirmations stay a `Card` in the page. A rule that has fallen behind the code is worse than a missing rule.

### When to stop

The minimum set depends on the first application:

- **a site with a form**: button, field, card;
- **an application with data**: add grid, combo box, table, and checkbox, which selects the rows;
- **an application that edits or deletes data**: add the notice; the confirmation is a card.

Pagination, loading placeholder, and an error message with a retry action are neither in this appendix nor in the reference folder. You need them as soon as the data comes from a server. They are added with the same procedure: proposal, tokens, the four parts, stories. Until then, rule 16 of `CLAUDE.md` asks every screen to declare which states it does not handle.

Every additional component is code to maintain in every language and every theme. Add one when it appears in three screens with the same behavior, as `CLAUDE.md` asks, not before.

### The test application

Write two pages. The first, `example-app/index.html` with `main.tsx`, uses all the components, like the reference one. The second is a real screen: in the reference it is `example-app/enterprise.html` with `enterprise.tsx`, the order list of chapter 15, with filters, selection, bulk actions, and detail panel. They serve two purposes: they show the components together, and `npm run build:app` fails if a component does not compile in a real page.

Every HTML page must be listed in `vite.config.ts`, under `rollupOptions.input`: a page without an entry works in development and is missing from the build.

The screen is also a pattern: `docs/enterprise-screens.md` says which components it uses, in what order, with which states, and the cases to avoid. It is the text the assistant reads before writing the next screen.

### Verify

```bash
npm run check
```

```bash
npm run storybook
```

The first command runs all the checks. The second opens the catalog at `http://localhost:6006`: for every story, try the keyboard by hand and look at the Accessibility panel.

On the test copy, with the notice added:

- `npm run check` passes, with 52 tokens and 61 keys in five languages, and with the `px` cap at 25;
- the four new stories have no violations in the Accessibility panel, including the one in the dark theme;
- the empty region is in the page and takes up no space; when it receives the text, the screen reader announces it: immediately for the `error` tone, without interrupting for the info one.

References: [chapter 3](03-basic-components.md) for button, field, and card; [chapter 4](04-advanced-components.md) for grid, combo box, and table; [chapter 8](08-react-components.md) for the types and the example application; [chapter 9](09-storybook.md) for the stories; [chapter 10](10-translations.md) for the keys and the story wrapper; [chapter 14](14-themes-multi-brand.md) for the stories in the dark theme; [chapter 15](15-enterprise-screens.md) for the checkbox, the confirmation pattern, the status region, and the missing components.

## Step 4: languages and themes

Languages and themes touch all the components. That is why the mechanism is there from day one: the reference folder already contains it, and in step 3 the stories use it. In this step you adapt it to your choices: your languages, your dark theme, your brands. The code is explained in chapters 10 and 14; here you find the order of the work.

![Five languages by two themes: three cells to always open in the catalog, the others only when a role or a text changes](images/b-06-languages-and-themes-in-storybook.svg)

*Figure B.6: five languages by two themes; the cells to always open and those to open when a role or a text changes.*

### The languages

1. **Choose the source language.** It is the only one a person writes by hand. In the reference it is English: the `en` dictionary of `src/i18n/messages.ts`. The other languages have the same keys, and the `Dictionary` type does not compile if one is missing.
2. **Declare your languages.** In `src/i18n/translator.ts` there are three places: the `Language` type, the `languages` list, and the `dictionaries` object. The Storybook selector reads the list, and the check finds the dictionaries by itself. To remove a language, you remove the same three entries and its dictionary.
3. **Write the glossary before translating.** It is `src/i18n/glossary.md`: the product terms with a fixed translation, and the tone of each language.
4. **Give every key a context.** The comment above the key, in the source dictionary, says where the text appears, who reads it, and how long it can be. The key name says the role (`action.save`), not the content.
5. **Translate with the AI, review by hand.** Write only the source language; `npm run check:i18n` lists the keys missing in the others; the assistant translates them with the glossary and the comments; a person reviews the legal texts, the critical errors, and the tone. The prompt is in chapter 10.
6. **Do not concatenate.** A sentence with a number is a key with a variable, and the plural goes through `plural()`. Dates, numbers, and currencies are formatted with `useFormatters()`, never with `Intl` in the page (rule 17). A status in the data is a code (`'shipped'`), and the text comes from a key (`status.shipped`): that way filters and actions do not depend on the language.
7. **Look for texts left in the code.** The components that receive the text as a property are fine: `Button`, `Input`, and the notice of this appendix. In the reference, some texts stay in English, the source language, whatever language is selected: the internal texts of `ComboBox` ("No results." and the chip labels), the stories of `Card`, `Grid`, `Table`, and `ComboBox`, and `example-app/main.tsx`. The `example-app/enterprise.tsx` screen is already converted: it is the model to follow. They are the `texts` debt of `docs/debts.md`, which rule 12 of `CLAUDE.md` points to. In a system born now, it is worth closing them before the second language. `ComboBox` needs new properties: that is what the chapter 10 exercise reports.

With only one language, keep the keys anyway, and leave a single dictionary. The second language will be one more file, not a search through every screen.

Translation libraries (chapter 10 presents i18next and FormatJS) are new dependencies: they are decided, not added in passing. The chapter lists the signals that say when you need them.

### Formats, dates, and time zones

The reference folder separates the language of the texts from the user's format (chapter 11), saves dates in ISO (chapter 12), and instants in UTC (chapter 13). The code is copied without changes; there are three choices to adapt:

1. **The format regions.** The `regions` list in `src/i18n/formats.ts` says which formats the user can choose. The Storybook Format selector reads it.
2. **The test time zones.** The `demoTimeZones` list in `.storybook/preview.tsx` says which time zones the catalog tests. Put in those of your users, plus a distant one.
3. **The holidays.** The business day calculations receive the holidays as a list: the list belongs to the application, not to the design system.

The checks are `check:formats`, `check:dates`, and `check:timezones`, already inside `check`. Rule 17 and the "Dates" and "Time zones" sections of `CLAUDE.md` are copied as they are.

### The themes

1. **List the roles that change**, not the colors. In the reference, the dark theme declares ten roles: surfaces, texts, borders, and focus. Eight change value; two borders stay the same, but they are declared so that their contrast on the dark background is written down. The actions do not change.
2. **Write the theme in `tokens.json`**, in the `themes` group. Every entry replaces a role that already exists in `semantic`, with a reference to a primitive token: never a fixed value, never another role. The theme declares in `$extensions` whether it is light or dark. Validation checks each of these things.
3. **Regenerate** with `npm run build:tokens`. The reference build already writes a `[data-theme="dark"]` block in `tokens/tokens.css` and in `tokens/theme.css`: it does not need to be extended.
4. **Check the contrast in every theme** with `npm run check:tokens`, which runs the script of step 2. A role that does not pass is fixed in the theme, not in the component. If no primitive token fits, you propose a new one: in chapter 14 it is the story of `color.neutral.800`.
5. **Do not touch the components.** If a component changes color only after a change to its CSS, it contained a fixed value or a primitive token. There are no conditions on the theme in the code, and with Tailwind you do not use the `dark:` variant: `npm run lint:css` rejects it.
6. **Add a dark story per component**, on the riskiest states. You set it with `parameters: { theme: 'dark' }`, as in the stories of step 3.
7. **Turn on the theme in the application.** The theme is the `data-theme="dark"` attribute on `<html>` or on a container. The attribute changes the variables, it does not paint anything: the container must have `surface.default` as background and `text.default` as text color. Without it, in the dark theme the page takes the browser's default dark background: it seems to work, but the cards have a color different from the page (chapter 15). The script that remembers the user's choice is described in chapter 14, and is not in the repository.

### The brands

An additional brand is an entry in `brands`, not a copy of the components. It replaces a few roles with primitive tokens of its own: in the reference, `brand-2` changes `action.primary`, `action.primaryHover`, and `focus`. The build writes it as a `[data-brand="brand-2"]` block.

Three things to know before adding one:

- **Give it its real name.** `brand-2` is an example name.
- **If theme and brand replace the same role, the theme wins**, even when they are on different elements. A block generated by the build guarantees it.
- **A brand has the same values in every theme.** If a brand asks for different colors in the dark theme, this mechanism is not enough: chapter 14 explains the limit and the Resolver path.

With a single brand, remove `brands` and the `brand2` primitive tokens: validation passes without them too.

### Density

In chapter 14 compact density is a proposal, not code: it would need new tokens and extended validation. There is nothing to copy in the reference folder. If you need it, the chapter's proposal is the starting point.

### Verify

- `npm run check:i18n` prints the number of keys and languages, with no errors;
- `npm run check:tokens` validates themes and brands and checks the generated files;
- `npm run check:tokens` finds no pairs below the threshold outside the known limits, in any combination;
- `npm run check:formats`, `npm run check:dates`, and `npm run check:timezones` pass;
- in the catalog, the Language, Format, Time zone, Theme, and Brand selectors change the stories without changing the components.

You do not need to open every combination. The criterion of chapter 14: you verify a combination when a role that the component uses changes. For languages, look at the `LongText` stories in the language with the longest words: in the reference it is German.

On the test copy: removing German from the three places and from the dictionary file, `tsc` and `check:i18n` pass with four languages, screen included; removing `brands` and the `brand2` primitive tokens, or `themes` as well, `tokens/validate.mjs` passes.

References: [chapter 10](10-translations.md) for keys, plurals, formats, right-to-left languages, libraries, and translation with the AI; [chapter 14](14-themes-multi-brand.md) for dark theme, brands, and density; [chapter 15](15-enterprise-screens.md) for texts and themes in a whole screen.

## Step 5: rules and checks

### The complete `CLAUDE.md`

The file of step 1 grows together with the system: every chapter of the book closes with the rules it adds. At the end it has these sections, like the one in the root of the code base:

| Section | What it contains |
| --- | --- |
| Index by topic | the rules grouped by topic, and which actions require asking first |
| Sources of truth | where tokens, components, usage rules, texts, and glossary are; which files are generated; which version is active |
| Rules | the numbered rules: tokens, reuse, variants, accessibility, texts, dependencies, Tailwind, React, stories, translations, themes, brands, contrast per theme, screens, and formats |
| Sections by topic | dates, time zones, responsive, what goes into the design system |
| How to work | what to read before a change; how a token is proposed; what not to do without a request |
| Example | a request, with the code to write and the code not to write |

*Table B.5: the sections of the instructions file.*

Four criteria for writing it:

- **Every rule has a check or an example.** "Use only tokens" is verified by `check:tokens`; "clear texts" has the example "Save", not "OK". A rule with neither is ignored. In the reference, rule 15, on contrast per theme, has had its check since chapter 17: the script of step 2. The responsive rules instead have none, and they say so.
- **It also says what is not finished.** Rule 12 points to the `texts` debt of `docs/debts.md`, which lists the files whose texts are not yet keys: that way the assistant does not take them as a model to copy. Rule 16 names the missing components, and asks you to report them instead of creating them.
- **The paths are real.** If the file says `src/ui/`, the folder exists. A wrong path makes you lose trust in everything else.
- **Short.** The detail is in `docs/usage-rules.md` and in the components' READMEs; `CLAUDE.md` points to them.

The complete method, with examples of what to do and what not to do, is the subject of chapter 16.

### The checks

| Command | What it checks | In the reference folder |
| --- | --- | --- |
| `npm run check:tokens` | valid tokens, up-to-date generated files, existing variables, no hand-written color, contrast of the role pairs in every theme and brand | yes |
| `npm run check:i18n` | same keys and same variables in every language | yes |
| `npm run check:formats` | no `Intl` or language code outside the formats module; formatter tests | yes |
| `npm run check:dates` | no form that shifts the day; ISO date tests | yes |
| `npm run check:timezones` | tests of time zones, clock changes, and recurrences | yes |
| `npm run lint:css` | the classes exist in the theme, no arbitrary values, no `dark:` variant | yes |
| `npm run typecheck` | types of components, stories, and test application | yes |
| `npm run build:app` | the pages of the test application compile, screen included | yes |
| `npm run build:storybook` | the catalog builds | yes |

*Table B.6: the check commands and what they verify.*

`npm run check` runs them in sequence and stops at the first one that fails. Use it before every commit and before every publication.

Two things `check` does not do:

- **It does not run the `play` functions of the stories.** They run when you open the story in the catalog. To run them all together you need the Storybook addon for Vitest, with Vitest and a test browser: they are new dependencies, described in chapter 9.
- **It does not compare the appearance.** A visual test saves an image of every story and compares it with the previous one. Chapter 17 lists the choices to make before adding it, and leaves it as an open decision.

### The CI pipeline

The reference folder has no pipeline. This file is **to be added**, and it is an example for GitHub Actions: save it as `.github/workflows/check.yml`. It was not run for this appendix; the two commands it launches were. The numbers after the at sign (`@v7`) are the major versions of the two actions (verified in December 2026 on the actions' pages on GitHub): before saving it, check which one is the latest. A tag like `@v7` can be moved by whoever publishes the action; pinning the action to the full identifier of a commit is the safer practice. The book repository has a broader example, `.github/workflows/check.yml`, with one job for every folder.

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

With another service, the file changes, not the commands: `npm ci` in a clean environment, then `npm run check`. There is one rule to set in the service: a change does not enter the main branch if `check` fails.

Until the pipeline is there, the check before the commit of chapter 17 covers everyday work: copy `.githooks/pre-commit`, remove the `node ai/check-rules.mjs` line (your repository does not have that script), adapt the folder in which it runs `npm run check`, and turn it on with `git config core.hooksPath .githooks`. It can be skipped with `--no-verify`, and that is why it does not replace the pipeline.

References: [chapter 6](06-from-tokens-to-code.md) for the token checks; [chapter 7](07-tailwind-css.md) for `lint:css`; [chapter 9](09-storybook.md) for the four test levels; [chapter 10](10-translations.md) for `check:i18n`; [chapter 14](14-themes-multi-brand.md) for rules 13, 14, and 15; [chapter 15](15-enterprise-screens.md) for rule 16; [chapter 16](16-rules-for-ai.md) for the rules; [chapter 17](17-verification.md) for visual tests and the verification checklist.

## Step 6: publishing

This whole step is **to be added**: the reference `package.json` has `"private": true` and does not declare what to expose. The configuration that follows was tested on a copy of the folder: the package builds, packs, and installs in a new application.

![From the sources to the package, and from the code to the Storybook catalog](images/b-07-package-and-catalog.svg)

*Figure B.7: from the sources to the package, and from the code to the Storybook catalog.*

### What goes into the package

| Contents | File | Who needs it |
| --- | --- | --- |
| Compiled components, translator, and dictionaries | `dist-lib/index.js` | the application |
| Types | `dist-lib/types/` | TypeScript and the AI, which reads the properties there |
| Component styles | `dist-lib/components.css` | the application |
| Token variables, with the theme and brand blocks | `tokens/tokens.css` | the components |
| Tailwind theme, with the same blocks | `tokens/theme.css` | the application's utilities |
| Source tokens | `tokens/tokens.json` | the AI, which reads the descriptions there |
| Usage rules, page breakpoints, and screen pattern | `docs/usage-rules.md`, `docs/breakpoint.md`, `docs/enterprise-screens.md` | people and the AI |
| Glossary | `src/i18n/glossary.md` | those who translate the application's texts |

*Table B.7: the contents of the published package.*

The stories, the test application, and the scripts stay out, including those of `docs/`: that is why `files` lists the documents one by one, instead of the folder.

The dictionaries go into the package because `src/index.ts` exports `LanguageProvider` and `useTranslator`. It is the mechanism of chapter 10, with a limit that shows here: there is only one dictionary, inside the design system. The product texts of an application live in the application, with the same rules. But the package's `t()` accepts only the design system's keys: an application cannot add any. It needs a dictionary of its own, with a translator of its own. There are two paths: copy `src/i18n/index.tsx` and `check.mjs` into the application, with a `messages.ts` file for the product texts, or use a library. Chapter 10 lists the signals that say when the second one is worth it.

`src/i18n/glossary.md` also goes into the package: those who translate the application's texts use the same terms as the design system.

### The library build

Vite is already among the dependencies and has a mode for libraries: you do not need a new tool. Create `vite.lib.config.ts`:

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

`tsc` writes the types, with a separate configuration that excludes the stories. Create `tsconfig.lib.json`:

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

Add `dist-lib/` to `.gitignore`.

### The `package.json`

Remove `"private": true` and add these fields. The name is the one decided at the start: `@federicovecce/design-system` is the name chosen for the package.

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

- `files` says what goes into the package. Without it, the whole repository would go in.
- `exports` says what can be imported and under which name. Everything else is private: an application cannot import an internal file, and you can move it without breaking anyone.
- `types`, next to the one inside `exports`, is for tools that do not read `exports`.
- `peerDependencies` says that the application brings React. That way there are not two copies of it. Tailwind is an optional dependency (`peerDependenciesMeta`): only the application that imports `theme.css` needs it, and those who use it must have version 4.

The package is **ESM only**: `dist-lib/index.js` uses `import` and `export`, and there is no CommonJS version. That is fine for applications with a bundler, like the Vite one in Appendix C. The `"default"` condition next to `"import"` helps tools that do not ask for the `import` condition, but it does not transform the file: a CommonJS environment, like Jest in its default configuration, does not load it.

The package is also **for client applications**. The components use React state and effects, and in a framework with server components, like Next.js, the file must be marked with the `"use client"` directive at the top: it is added with an option of the Vite build, and the repository package does not do it.

Two choices about the CSS must be made now, because changing them after the first version breaks things:

- **The layer.** The components' CSS is not in an `@layer`, so it wins over the Tailwind utilities, which are in the `utilities` layer. It is a choice: a component does not change appearance because of a class added from outside. `className` is for positioning it in the page (margins, alignment in a grid), not for changing its colors or spacing: a different appearance needs a variant. Write it in the READMEs of the components that accept `className`, as those of `Button` and `Checkbox` do.
- **The prefix.** The classes of the reference folder have no prefix, and two collide with Tailwind utilities: `.grid` (`display: grid`) and `.table` (`display: table`). In an application with Tailwind, the component's class and the utility become a single rule, decided by the order of the files. The repository package renamed them to `.ds-grid` and `.ds-table`, with their whole block (`ds-grid__item`, `ds-table-wrap`, `ds-table__caption`, and the others): CSS, example HTML, README, and the `Grid` and `Table` components. If your system will serve several applications, prefix all the classes; if not, at least the colliding ones.

And two scripts:

```json
"build:lib": "vite build -c vite.lib.config.ts && tsc -p tsconfig.lib.json",
"prepack": "npm run build:lib",
"prepublishOnly": "npm run check"
```

`prepack` runs by itself before every `npm pack` and every `npm publish`: the archive always contains a fresh build, even if you forgot to run it. `prepublishOnly` runs only before `npm publish`: a package that does not pass the checks does not go out.

### The instructions for the applications

The `CLAUDE.md` in the root of the repository speaks to those who change the design system: it does not go into the package, and indeed it is not in the `files` field. Those who use the system need a different file, with different paths: each application writes it, in its own root, and points to the files of the installed package. How to write it is step C2 of [Appendix C](appendix-c-application.md).

### Check before publishing

```bash
npm run build:lib
```

```bash
npm pack --dry-run
```

The second command lists the files that would go into the package, without publishing anything. On the test copy there are 26 files, 30 kB compressed: the components, the types (including those of the formats, dates, and time zones modules), the three token files, the documents of `docs/`, the glossary, and `package.json`. If the stories, `example-app/`, or a script appear in the list, fix `files`.

Reading the list by eye finds the extra files, but not the missing ones. The repository package has a check for this, `scripts/check-package.mjs`, inside its `npm run check` (`check:package`): it runs the build, asks `npm pack --dry-run --json` for the list of files, and verifies that every file promised by `types` and `exports` is there. A file that has dropped out of `files`, or been renamed by the build, gives no error to those who develop the package: it breaks the import in the application. Copy the script into the `scripts/` folder and add it to `check`. The script also works on Windows, where `npm` is a `.cmd` file: for this reason, in the repository pipeline the package also has a job on Windows. For broader checks there are `publint`, which reads the `package.json`, and `@arethetypeswrong/cli`, which tests the types in the various ways of resolving modules: they are new dependencies, to be decided. The real installation test remains an application: in the book repository, it is the pipeline job that installs the package in the application of Appendix C and runs its `npm run check`.

### The registry

- **Public registry.** Anyone can install the package. A scoped package is published with `npm publish --access public`.
- **Private registry.** Only those with access can install it. The registry address is written in the `.npmrc` file of the repository and of the applications, for the chosen scope. The address and the credentials are provided by whoever manages the registry: the credentials never go into the repository.

Publishing is an action that cannot be fully undone: a published version cannot be overwritten. That is why it is done by hand, or by a pipeline that starts only from a version tag, and never by an AI assistant without an explicit request.

### Versions and changelog

The version number is a promise to those who use the package. It has three parts, and every change makes one of them go up.

![Three questions in a row decide the number: does it break the code of those who use it, does it add something, or does it fix](images/b-08-which-version-number.svg)

*Figure B.8: three questions in a row decide which part of the version number goes up.*

| Change | Example | Goes up |
| --- | --- | --- |
| Breaks the code of those who use it | a component, a property, or a token removed or renamed; a default value changed | the first part: 1.4.2 becomes 2.0.0 |
| Adds without breaking | a new component, variant, or token | the second: 1.4.2 becomes 1.5.0 |
| Fixes without changing the contract | a focus error, a typo in a description | the third: 1.4.2 becomes 1.4.3 |

*Table B.8: which part of the version number goes up.*

A typical case for design systems: changing the value of a token, for example a darker green for `action.primary`. The applications' code does not break, but the appearance changes everywhere. Treat it as an addition (second part) and highlight it in the changelog.

The command that updates the number and creates the Git tag:

```bash
npm version minor
```

The changelog is the `CHANGELOG.md` file, in the root. One entry per version, written for those who use the system:

```markdown
## 1.5.0

### Added
- `Notice` component, with the `info` and `error` tones.

### Changed
- `action.primary` now points to `brand.700`: primary buttons are darker.

### To do in applications
- Nothing. If you have visual tests, the images of the primary buttons change.
```

The last section is the most useful: it tells those who upgrade what they must do, even when the answer is "nothing".

### The catalog

```bash
npm run build:storybook
```

The result is the `storybook-static/` folder: a static site, to publish on any service that hosts files. Publish it with every version, at the same address: it is the place where designers, developers, and testers look at the components without installing anything. Anyone with the address sees the catalog: if the components are confidential, you need a service with controlled access.

References: [chapter 9](09-storybook.md) for the catalog; [chapter 10](10-translations.md) for the boundary between the texts of the design system and those of the application; [chapter 18](18-evolution.md) for the evolution of the system.

## Step 7: installing it in a new application

This step was tested with the package of step 6, installed from the file produced by `npm pack` in a new Vite application: `tsc` and the build pass.

The step shows two things: that the package installs, and that the theme arrives. A whole application, with several pages, data, forms, languages, and preferences, is Appendix C.

### Install

In the application, with React, Vite, and Tailwind already installed:

```bash
npm install @federicovecce/design-system
```

The command works if the package is on a registry. The book repository instead keeps the file produced by `npm pack`, in the `package/` folder, and Appendix C installs it from there (`npm install ../package/federicovecce-design-system-1.1.0.tgz`): this is for the book, which must work without a registry. With several applications, the package is published on a registry, private (npm with an organization, GitHub Packages) or public, and the pipeline publishes it, not a person from their computer. On the public npm registry, from a public repository and from GitHub Actions or GitLab, the package can also carry the proof of which workflow and which commit built it (*provenance*): `npm publish --provenance` adds it, or trusted publishing does, which does not require saving a token in the pipeline. With a private registry, or from a private repository, this proof is not there.

### Import the theme and the styles

In the application's entry CSS, for example `src/app.css`:

```css
/* Tailwind with the design system theme: the utilities come from the tokens. */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";
```

In the startup file, for example `src/main.tsx`, before the components:

```tsx
import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';
```

The three files do different things: `theme.css` gives Tailwind the names of the utilities (`p-md`, `bg-action-primary`), `tokens.css` defines the variables the components read, `components.css` contains the styles of the components. If a component appears without style, one of the last two is missing. The blocks of the dark theme and of the brands are inside the first two: there is no extra file to import.

### A test page

The rest of `src/main.tsx`, below the style imports: a primary button with the text taken from the design system's dictionary.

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

The step is finished when the button appears with the theme's primary action color, and not with the browser's default style, and the space around it matches `p-lg`. If the button has the right style but the space is missing, `theme.css` is missing in `app.css`. The build does not report it: Tailwind silently ignores the classes it does not know. To notice it you need a class check, like the design system's `lint:css`, which Appendix C brings into the application (step C3).

### What stays out

Pages, data, forms, the application's own texts, preferences, product themes, and the instructions file for the application's assistant are not in this step. They are in Appendix C, step by step.

## Maintaining it over time

### Updating the applications

Every application declares the version it uses. npm's default range (`^1.4.2`) allows fixes and additions, and never a version that breaks. Allowing is not receiving: the installed version is the one written in `package-lock.json`, and it stays that way until someone runs `npm update @federicovecce/design-system`. An application that nobody updates stays put even with the right range.

For a version that breaks, the sequence is this:

1. **Announce before removing.** In the previous version, mark as deprecated what will disappear: in the component's README, in the changelog, and, for a token, in its `$description`.
2. **Keep the old and the new together** for at least one version, when possible.
3. **Write the migration steps** in the changelog: what to look for in the code and what to replace it with. They are instructions you can give as they are to an AI assistant.
4. **Remove**, and make the first part of the number go up.

Before changing an existing token, find where it is used: in the design system with a search for the variable name, in the applications by asking those who maintain them.

### Who decides what goes in

A request goes through three questions, in this order:

1. **Does something already do it?** Often yes, under another name. The answer is a pointer to the documentation, and maybe a description to improve.
2. **Is it needed by more than one screen?** If it is needed only once, it stays in the application, built with the tokens. A component goes in when it appears in three screens with the same behavior, as `CLAUDE.md` says; a token or a variant costs less, and can go in earlier.
3. **Is it a token, a variant, or a component?** The token is the smallest change; the new component the largest.

A proposal has four lines: the problem, with the screen where it comes up; what is added; why what exists is not enough; what changes for those who already use the system. The reference folder has the procedure in `docs/usage-rules.md`, in the section "How to change the design system".

An exception, that is a screen that for a good reason does not follow the system, is not hidden: it is written in the code with a comment that says why and until when. An exception without an expiry date is an undocumented variant.

### The signals that the system is not being used

| Signal | Likely cause | What to do |
| --- | --- | --- |
| Fixed colors and sizes in the applications | a token is missing, or the check does not run in the application | add the token; bring `lint:css` into the application |
| Buttons and fields recreated in the pages | the component does not cover a case, or cannot be found | look at the case: it is a variant to add or a page to fix |
| The AI ignores the components | the application has no instructions file, or the paths are wrong | check `CLAUDE.md` and the paths it cites |
| Applications stuck on an old version | upgrading costs too much | write better migration steps; break less often |
| Requests stop coming | developers have stopped asking and do it themselves | talk with the developers; look at what they have built without the system |

*Table B.9: signals that the system is not being used, causes, and remedies.*

The last one is the most serious, and it is the only one no script finds.

References: [chapter 18](18-evolution.md) for evolving the system without breaking what exists.

## Final checklist

Before you start:

- [ ] Decisions written down: name, brand, languages, themes, applications, registry, owner.

Step 1, the repository:

- [ ] Dependencies installed, scripts in `package.json`, structure created.
- [ ] First `CLAUDE.md` in the root.

Step 2, the tokens:

- [ ] `tokens.json` in DTCG format, with a `$description` for every role.
- [ ] `npm run validate:tokens` and `npm run build:tokens` pass.
- [ ] `tokens/contrast.mjs` finds no pairs below the threshold outside the known limits, in any theme and with any brand.

Step 3, the components:

- [ ] Every component has README, CSS, types, and a story per variant and state, plus one in the dark theme.
- [ ] The texts of the stories are keys, present in every language.
- [ ] Every component can be used from the keyboard, with visible focus.
- [ ] The Accessibility panel reports no violations.
- [ ] The test application uses all the components, and has at least one real screen with its pattern in `docs/`.
- [ ] The documents say which components are missing.

Step 4, languages and themes:

- [ ] Languages declared, glossary written, a comment for every key.
- [ ] `npm run check:i18n` passes; the texts still in the code are a debt in `docs/debts.md`, which `CLAUDE.md` points to.
- [ ] Every theme and every brand is in the tokens, with references to primitive tokens.
- [ ] The contrast is verified for every theme and every brand.
- [ ] No component was changed for a theme.

Step 5, rules and checks:

- [ ] `CLAUDE.md` complete, with real paths.
- [ ] `npm run check` passes.
- [ ] The pipeline runs `npm ci` and `npm run check` on every change; until it exists, the check before the commit is on.

Step 6, publishing:

- [ ] `npm run build:lib` passes, `npm pack --dry-run` lists only the expected files, and every file promised by `exports` is in the archive.
- [ ] The classes that collide with Tailwind utilities have a prefix; `className` is documented as positioning.
- [ ] Version and `CHANGELOG.md` updated.
- [ ] Package published on the chosen registry; catalog published.

Step 7, the installation test:

- [ ] The package is installed; theme, tokens, and styles are imported.
- [ ] The test page shows the button with the theme's primary action color.

Maintenance:

- [ ] There is an owner, and a place where requests arrive.
- [ ] Every version that breaks has its migration steps.
