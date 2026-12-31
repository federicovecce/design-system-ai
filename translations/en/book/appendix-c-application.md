<!--
Dependencies: Appendix B; chapters 8, 10, 11, 12, 13, 14, 15, 16, 17, and 18
Status: translated from the Italian first edition (tag it-1.0)
-->
# Appendix C: an application with the design system and AI

Appendix B ends with a published package and a test page with a button. This appendix tells what happens next: how you build a whole application on top of that package, letting an AI assistant write the code.

The application is a small order management app for the fictional company Acme Inc. It has a header with the brand and sign-in, a sidebar, the order list, the detail, creation and editing, data from a server, five languages, preferences, and the dark theme. It is in the `app/` folder of the code base. The copy published on GitHub Pages is the application of the Italian edition; you can build the English one the same way, with `npm run build:pages`. The requests you find here are the ones that built it: copy them in order and you will get the same application.

Every step has the same form:

- **Goal**: what must exist at the end of the step.
- **The request**: the text to give the assistant, ready to paste.
- **What was created**: the files, with an excerpt of the code.
- **Check**: how you verify that the step is finished.
- **Why this way**: the choices of the step, and the limits that remain.

![The seventeen steps, grouped into five phases: foundations, data and structure, screens, AI and verification, release](images/c-01-step-path.svg)

*Figure C.1: the seventeen steps, grouped into five phases.*

## Before you start

### The application

- **Orders.** An order has:
  - a number (`O-1001`);
  - a customer;
  - a status;
  - a total;
  - a due date (`IsoDate`, the calendar date);
  - the moment of creation (`IsoInstant`);
  - the shipping date, if it has shipped.
- **Statuses.** To be confirmed, in preparation, shipped. The package already has the texts of these statuses (`status.pending`, `status.processing`, `status.shipped`): the application uses them instead of inventing others.
- **Structure.** On every page:
  - a header with the Acme brand and the signed-in user, with "Sign out";
  - on the left, a bar with the Orders and Preferences sections;
  - on the right, the content.
- **Screens.**
  - Sign-in.
  - List with filters and bulk actions.
  - Order detail.
  - New order and edit.
  - Preferences.
  - Page not found.
- **Out of scope.**
  - Real authentication: sign-in exists, but a name is enough.
  - A real server.
  - Role-based permissions.
  - Payments.

The choice is not random: the order list is the model of chapter 15. The design system already knows how that screen should be built, and the application puts it to the test.

### What belongs to the design system and what to the application

Everything else starts from this distinction. When the assistant has a doubt, this is where to look for the answer.

| Design system (the package) | Application |
| --- | --- |
| Tokens, light and dark theme, Tailwind utilities | Pages, routes, sign-in |
| Components: `Button`, `Input`, `Table`, `Card`, `Pagination`, `Notice`, `Sidebar`, `TopBar`… | Business rules: allowed statuses, order validation |
| Common interface texts (`action.save`, `session.signOut`) | Domain texts (headings, form errors) |
| Formats of numbers, dates, and time zones (`useFormatters`, `DateText`) | Data, fake server, boundary with the server |
| Screen patterns (`docs/enterprise-screens.md`) | Acme brand and logo, preferences saved in the browser |

*Table C.1: what sits in the design system and what in the application.*

![The layers of the application: the pages use the package for the appearance and the data layer for the content; they never talk to the server](images/c-02-application-layers.svg)

*Figure C.2: the layers of the application; the pages never talk to the server.*

### How you work with the assistant

At every step the cycle is the same.

1. **One request per step.** It contains the goal, the files to touch, and the verification criterion. A step that cannot be verified is not requested.
2. **The assistant reads the instructions before writing.** There are two files:
   - the root `CLAUDE.md`, with rules 1–17 of the design system;
   - the application's `CLAUDE.md`, created at step C2.
3. **Confirmations belong to the user.** For a new dependency, a new variant or property of a component, or a new component, the assistant stops and asks (rules 3, 7, and 10). In this application there were five confirmations:
   - the router;
   - the validation schema;
   - the components of version 1.1.0;
   - the publishing workflow;
   - `axe-core`.
4. **`npm run check` before saying "done".** The assistant reports the result, even when it is green.
5. **Review is done by a person.** The checks find colors written by hand and missing keys. The focus that gets lost, or a selection that stays on hidden rows, is found by whoever tries the screen.
6. **One commit per step.** It is made only when the person working asks for it.

![The cycle of every step: request, reading the instructions, code, checks, review, commit; confirmations stop the cycle until the user answers](images/c-03-request-cycle.svg)

*Figure C.3: the cycle of every step, from the request to the commit.*

### The decisions made before writing code

| Decision | Choice | Why |
| --- | --- | --- |
| Package name | `@federicovecce/design-system` | The `@my-company` scope of Appendix B was a placeholder |
| Version | `1.0.0` at the start, `1.1.0` with the missing components (step C4) | The number of the `chapter-15` folder (0.15.0) is not the package number |
| How the package arrives | A `.tgz` file in the repository, installed with `file:` | A book should not configure a registry. With a registry the install command changes, nothing else |
| Router | `react-router` | Pages with an address, protected pages, blocking the exit from a form with changes |
| Server | A fake server written by hand, in `src/data/server.ts` | No dependency for four scenarios (normal, slow, error, error on actions only) |
| Validation | `zod` | A single schema, for the form and for the tests |
| Sign-in | Simulated: a name, remembered in the browser | Shows the header and protected pages without an authentication server |
| Publishing | GitHub Pages, with GitHub Actions | The repository is already on GitHub |

*Table C.2: the decisions made before writing code.*

Every choice in the table was made by the user, on the assistant's proposal. No dependency came in without confirmation.

---

## Phase 1: the foundations

### C1. The project

**Goal.** A Vite project with React, TypeScript, and Tailwind that installs the package and uses its theme.

The English code base includes both packages, 1.0.0 and 1.1.0, in the `package/` folder. The application uses 1.1.0; the 1.0.0 steps can be redone with the first archive, and step C16 moves to 1.1.0.

**The request.**

```text
Create the application in the app/ folder, next to package/.
Stack: Vite, React, TypeScript, Tailwind 4. Install the package
@federicovecce/design-system from the file package/federicovecce-design-system-1.0.0.tgz.
Import the style sheets of the tokens and of the components, and the package's Tailwind theme.
Do not copy tokens or CSS from the package: use them from the package.
In src/app.css: body background and text with the surface.default and text.default roles,
so the dark theme colors the whole page; size and weight of h1 and h2 from the tokens,
because the Tailwind reset clears them. A test page with a primary Button.
Verify with npm run build.
```

**What was created.** The base files of the project:

- `package.json`;
- `vite.config.ts`;
- `tsconfig.json`;
- `index.html`;
- `src/app.css`;
- `src/main.tsx`.

What matters most is `src/app.css`: the theme comes from the package, and the only rules that belong to the page use the roles and the tokens.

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

**Check.** `npm run build` finishes without errors. The button on the test page has the color of the primary action, which comes from the package: there is no color written in the application.

**Why this way.** The two rules of `app.css` cover what the package cannot decide, because it concerns the page and not the components:

- **The document background.** Without it, in the dark theme the light text would fall on the browser's white.
- **The hierarchy of the headings.** Without it, the page title would be as tall as the text.

The heading rules sit in the Tailwind `base` layer, so the titles of the components, like the one of `Card`, keep their class.

### C2. The application's `CLAUDE.md`

**Goal.** The instructions for the assistant that works on the application: what it inherits from the design system and what it adds.

The steps use Claude Code. With Codex the file is `AGENTS.md`, in the `app/` folder, with the same content, and the requests are the same. Codex must be started inside `app/`, because it reads the instructions files from the root down to the folder it starts from (chapter 16, section "If you use Codex").

**The request.**

```text
Write app/CLAUDE.md. Do not repeat rules 1-17 of the root CLAUDE.md:
summarize them by topic, with the reference. The rules cite design-system/chapter-15/,
which is not in the application: say where the same things are in the installed package
(component types, tokens, texts, glossary, screen patterns).
Add the application's own rules:
- pages contain no business logic;
- data go through a single access point;
- domain texts are in an application dictionary;
- for few options use the native select with the input class, the ComboBox is for
  long lists;
- dependencies come in only with confirmation.
Every cited path must exist.
```

**What was created.** A file in six parts:

1. what I inherit;
2. what this application adds;
3. commands;
4. how to answer a typical request;
5. what not to do;
6. state of the application.

The most useful part is the "Where things are" table:

| What | Where |
| --- | --- |
| Components: types and signatures | `node_modules/@federicovecce/design-system/dist-lib/types/ui/` |
| Package texts (keys and types) | `node_modules/@federicovecce/design-system/dist-lib/types/i18n/messages.d.ts` |
| Usage rules and cases to avoid | `node_modules/@federicovecce/design-system/docs/usage-rules.md` |
| Screen patterns | `node_modules/@federicovecce/design-system/docs/enterprise-screens.md` |

*Table C.3: where the assistant finds the information of the package.*

**Check.** Every cited path exists: `node ai/check-rules.mjs` verifies it, from the root of the code base. For this file it looks up the paths from `app/` and the package files in the `.tgz` that the application installs, and it verifies that the package version written in the file is the installed one. A test request ("add a confirm button") produces a `Button` and a text key, not a `div` with styles.

**Why this way.** The package does not contain the source of the components, only the types, and the file says so. It is not a limit: as chapter 8 explains, the type is the contract. The assistant reads `Button.d.ts`, sees the variants that exist, and does not invent others.

The rule on `select` is written here, before any screen, because it concerns a choice that an assistant makes on its own, and that no automatic check stops. A `ComboBox` used to choose between two languages works, but it forces you to delete the text to see the other entries. The package usage rules already say so: "Few options: use a `<select class="input">`".

A rule on the Tailwind `grid` utility, instead, is not needed. The class of the `Grid` component in the package is `.ds-grid`, with the prefix that Appendix B recommends (step 6): the utility and the component have different names, and an application can use both.

### C3. The application checks

**Goal.** A single command, `npm run check`, that fails when a rule is violated.

**The request.**

```text
Add npm run check to the application: type check, check of the Tailwind
classes, text check, tests, build. Adapt the class check from
package/styles/lint.mjs:
- no arbitrary values;
- no numeric scale;
- no dark: variant;
- no names like size-xl or max-w-md, which with our theme take the spacing;
- every class must exist in the compiled CSS.
Verify that an invented class (bg-blue-500) and an arbitrary value (p-[13px])
make it fail, then remove them.
```

**What was created.** Two scripts:

- `scripts/check-classes.mjs`, for the classes;
- `scripts/check-texts.mjs`, for the texts, completed at step C5.

The `check` script in `package.json`:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run test && npm run build"
```

**Check.** The command is green. A nonexistent class makes it fail: the check prints "1 class not allowed:" (or "N classes not allowed:"), with file and line.

**Why this way.** Tailwind silently ignores a class it does not know: with the package theme, `bg-blue-500` produces nothing and gives no error. The only way to notice is to compare every class used with the compiled CSS. For a size taken from a token you write the form with the variable: `size-(--space-xl)`, `max-w-(--container-md)`.

### C4. The missing components

**Goal.** All the components the screens require are in the design system, not in the application, in a single new version of the package: 1.1.0.

Before writing the screens, you compare the list in the section "The application" with what package 1.0.0 offers. Here you see rule 10 at work: the assistant does not write a pagination or a header in the page, it proposes them for the package.

**The request.**

```text
Compare the application screens (sign-in, list with filters and bulk actions,
detail, form, preferences) and the structure of every page (header with brand and
session, sidebar with the sections) with the components of package 1.0.0.
Do not create in the application what is missing. Propose it in a list: name,
properties, the screen that motivates it. After my confirmation, build it in package/:
- every component with README, CSS with tokens only, and stories in the five languages
  and in the dark theme;
- the texts with keys in messages.ts (English first, then Italian, German, Spanish,
  and French);
- an entry in the usage rules.
The brand and the logo belong to the application: the header receives them as content.
The header does not handle sign-in: it receives the user and calls onSignIn and onSignOut.
The navigation components receive real addresses and do not know the router.
Write package/CHANGELOG.md with the 1.1.0 entry and the "To do in
applications" section. Update docs/enterprise-screens.md. Run the package's
npm run check, then build:lib, npm pack, and install 1.1.0 in the application.
```

**What was created.** The proposed list, confirmed as it was, and package 1.1.0:

| Component | What it is for | Screen |
| --- | --- | --- |
| `Pagination` | Paged lists | Order list |
| `Loading` | Placeholder while the data arrive | List, detail, form |
| `Notice` (tones `info` and `error`, optional text) | Outcome of an action, loading error | List, form, sign-in |
| `Card` with `tone="danger"` | Confirmation of a destructive action, in the page | List (deletion), form (leaving with changes) |
| `Sidebar` | Main navigation, with `aria-current="page"` | Every page |
| `TopBar` | Header: brand and session (avatar, name, Sign out or Sign in) | Every page |

*Table C.4: the components of package 1.1.0.*

`Notice` is the same one that Appendix B builds at step 3, with the same contract. If you followed Appendix B you already have it, and in this step you verify it instead of building it: the two tones, the optional text, the empty story, and the one in the dark theme. The text is optional because the region must exist before the outcome: a status region that is created together with its text is often not read (step C11).

Every new component has its `README.md` in `package/components/`: `notice/`, `loading/`, `pagination/`, besides those of the two bars.

The two structure components have small signatures:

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

The changelog has one entry per version, and it always says what to do in applications, even when the answer is "nothing":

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

**Check.**

- Every component has its stories, and the Storybook Accessibility panel reports no violations.
- The package's `npm run check` is green, including the catalog build.
- The application installs 1.1.0 and uses it, without local copies.

**Why this way.**

- **A single version.** Everything that is missing shows up before the screens are written. Building it together gives the package users a single update to read.
- **The confirmation is a `Card` in the page, not a window.** It is the pattern of chapter 15: the page stays readable, and if the selection becomes empty the confirmation closes by itself.
- **The boundaries.** `TopBar` does not know what a password is, and `Sidebar` does not know the router: they are appearance and behavior, the logic stays in the application.

Two precautions for the release:

- `npm pack` runs `build:lib` by itself, thanks to the `prepack` script, so the package contains the new types.
- In the application you install the new file: `npm install ../package/federicovecce-design-system-1.1.0.tgz`. The file name changes with the version, and the command updates `package.json` and `package-lock.json`, with the integrity of the new file. If the archive is rebuilt with the same version number, you repeat the same command, so the lockfile records the integrity of the new file.

### C5. The application texts

**Goal.** The application's own dictionary, and a single translator that accepts the package keys and the application keys.

The package translator accepts only the package keys, and the type enforces it: `t('form.customerField')` does not compile. An application, though, has texts of its own.

**The request.**

```text
The application needs its own texts: page titles, form fields, company
name (Acme Inc.). The package translator accepts only its own keys.
Create an application dictionary in src/i18n/app-en.json, app-it.json, app-de.json,
app-es.json and app-fr.json, and a useAppTranslator translator that accepts the keys
of both, with a type that joins them. Do not add keys to the package.
Complete scripts/check-texts.mjs:
- every key used exists;
- the five languages have the same keys and the same variables;
- no application key collides with a package key;
- no text written in the JSX.
```

**What was created.**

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

There is still a single language, the one of the package's `LanguageProvider`: changing the language changes the package texts and the application texts together.

The format check arrives in the same step, `scripts/check-formats.mjs`, the application version of the package one (chapter 17): `Intl.`, `toLocaleString` and the like, language codes written by hand (`'it-IT'`), `parseFloat`, `Date.parse`, and `new Date` with an argument are errors, with file and line. The only exception is the default region in `src/preferences/PreferencesProvider.tsx`. The ISO texts of the server are recognized at the boundary with `parseIsoDate` and `parseIsoInstant` (step C7), so `src/data/boundary.ts` also passes without exceptions. The `check` script becomes:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run check:formats && npm run test && npm run build"
```

**Check.** A key missing in German makes `npm run check` fail. A sentence written directly in the JSX is reported with file and line, and so is a `toLocaleDateString()` or a `parseFloat(text)`.

**Why this way.** The application translator has no function for plurals; the package one does (`plural`). The package keys use `plural`, the application keys a `.one`/`.other` pair chosen with `n === 1`. For an application of this size it is enough. A larger one should have the plural in its translator too.

---

## Phase 2: the data and the structure

### C6. The fake server and the three states of a request

**Goal.** Test data behind a single access point, and a request with three states: loading, succeeded, failed.

**The request.**

```text
Write a fake server in src/data/server.ts, without libraries, with twelve test orders
(so the pagination has more than one page). Four scenarios chosen from the address:
?scenario=normal, slow, error (reading and actions fail), action-error
(reading succeeds, saving, marking, and deleting fail).
The pages do not call the server directly.
Write the request state as a pure reducer, without React, so it can be tested in Node:
loading, succeeded, failed. A new load does not show the old data as new.
A useRequest hook uses it, with retry() for the new attempt, and ignores
a response that arrives after the page has changed request. The function that
loads the data must be stable: imported from a module or wrapped in useCallback.
```

**What was created.** The reducer is short. The line that matters is the first one of the `switch`: starting a load clears the data.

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

And the test:

```ts
// scripts/request.test.ts
test('a new load does not show the previous data', () => {
  let state: State<string[]> = reducer({ status: 'loading' }, { type: 'success', data: ['O-1001'] });
  state = reducer(state, { type: 'start' });
  assert.equal(state.status, 'loading');
  assert.equal('data' in state, false);
});
```

**Check.**

- With `?scenario=error` the page shows the error and the button to retry.
- With `?scenario=slow` it shows the loading placeholder.
- The test passes.

**Why this way.** A function defined in the body of the component is new at every render. Passed to `useRequest`, it would restart the request forever. The request says so, and the prompt of step C13 repeats it: it is an easy mistake, and it is better to close the door on it right away.

### C7. Dates and instants at the boundary

**Goal.** Dates arrive from the server as ISO text, and they become application types in a single place.

**The request.**

```text
The server speaks text: the due date is YYYY-MM-DD, the creation is an RFC 3339 instant.
Write src/data/boundary.ts: the only place where an order from the server becomes an
application Order, with IsoDate for the day and IsoInstant for the instant, using
the package's parseIsoDate and parseIsoInstant. An invalid value makes the parsing fail,
it does not pass silently. No new Date(text), no toISOString() for the day.
Add the tests: a day saved and read back does not shift.
```

**What was created.**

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

The pages never read `server.ts`: they call `fetchTypedOrders` in `src/data/orders.ts`, which goes through the boundary and also re-exports the actions.

**Check.** The tests in `scripts/boundary.test.ts` pass:

- a day parsed and written again does not change, not even at the turn of the year;
- parsing keeps the day and the instant of the server;
- an invalid date makes the parsing fail.

**Why this way.** The fake server is not a real server, but it speaks the format of a real one: text. So the boundary has something to convert, and the step really proves that the dates do not shift.

### C8. Header, sidebar, and sign-in

**Goal.** The structure of every page:

- the routes;
- the Acme header, with the logo and the session;
- the sidebar, always visible;
- the sign-in page;
- the focus on the title at every page change.

**The request.**

```text
Add the pages with an address: /sign-in, /orders, /orders/new, /orders/:id,
/orders/:id/edit, /preferences, and a not-found page for everything else.
A router is needed: ask me for confirmation before installing it.

Structure: TopBar at the top of every page; below it, Sidebar on the left,
as wide as the layout.column.min token, and the content. Below the md breakpoint the
sidebar sits above the content, always visible. The addresses go through useHref,
the page change through onNavigate and the router.

Brand: Acme Inc. Invent a decorative SVG logo (aria-hidden) with the colors of the
theme roles, next to the name, which is the text of the link.

Sign-in: a prototype, without password or server, and the page says so. A name is
enough, remembered in the browser by a SessionProvider. The application pages require a
signed-in user: without one, you go to /sign-in, which then brings you back to the requested page.
Sign out ends the session and goes back to sign-in.

At every page change the focus goes to the h1 title, so whoever uses the keyboard
or a screen reader knows that the page has changed.
```

**What was created.** `src/App.tsx` with the routes, the logo in `src/brand/Logo.tsx`, the session in `src/session/SessionProvider.tsx`, the page `src/pages/SignIn.tsx`, and an application component, `Title`, that brings the focus to the title:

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

The routes state the structure: the header is always there, the sidebar only after sign-in.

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

The routes are inside a data router, which `useBlocker` of step C10 needs. In `src/main.tsx` a single route collects them all:

```tsx
// src/main.tsx
const router = createBrowserRouter([{ path: '*', element: <App /> }], { basename: import.meta.env.BASE_URL });
```

The base is `/` in development and the GitHub Pages one in the build of step C15.

The header receives the brand as content, and leaves sign-in and sign-out to the application:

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

The logo is an "A" shaped like a peak in a square with rounded corners. The colors are theme roles, so it follows the dark theme without conditions in the code:

```tsx
// src/brand/Logo.tsx
<svg className="size-(--space-xl) shrink-0" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect className="fill-action-primary" width="32" height="32" rx="8" />
  <path className="fill-text-on-action" d="M16 6 L26 25 H21.4 L16 14.6 L10.6 25 H6 Z" />
  {/* … */}
</svg>
```

**Check.**

- An unknown address, after sign-in, shows the not-found page.
- Opening `/orders/O-1003` without a session leads to sign-in, and after sign-in to the detail of that order.
- Changing section does not reload the page and brings the focus to the title.
- The current item of the bar can be recognized by the weight of the text too, not only by the color.
- `axe-core` reports no violations, in both themes.
- At 375 pixels wide, header, bar, and content sit one below the other.

**Why this way.**

- **Where things are.** `Title` sits in the application and not in the package: it depends on the router, and the design system knows nothing about addresses. For the same reason `Sidebar` and `TopBar` receive real addresses: a link opens in a new tab with Ctrl or the middle button, and a plain click leaves the page change to the router.
- **Simulated sign-in.** It is declared, in the page and in the code: with a real server, `signIn` and `signOut` will call the server, and the pages do not change.

---

## Phase 3: the screens

![The states of the list screen and the package component that shows each one: loading, error with a new attempt, empty with and without filters, list](images/c-04-list-states.svg)

*Figure C.4: the states of the list screen and the component that shows them.*

### C9. List and detail

**Goal.** The list screen following the pattern of chapter 15, with the filters in the address, and the detail of an order.

**The request.**

```text
Write src/pages/OrderList.tsx following the package's docs/enterprise-screens.md.
Columns: selection, customer (link to the detail), due date with the DateText component,
status, total with useFormatters().amount. Filters: search and statuses (multiple ComboBox).
Filters and page are in the address, read and written by pure functions in
src/data/filters.ts, with tests. Handle loading, error, and empty (rule 16).

Write src/pages/OrderDetail.tsx, with the same states.
- At the top the "Back to orders" link.
- The header: the order number as title, the customer below, "Edit order"
  as the primary action.
- The data in a Card, as pairs of small label and prominent value (dl),
  that wrap when a column would go below layout.column.min.
```

**What was created.** The filter functions are pure, and they are tested without a browser:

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

The status labels are not written by hand: a map leads from the domain value to the package key.

```tsx
const STATUS_KEY: Record<OrderStatus, MessageKey> = {
  pending: 'status.pending',
  processing: 'status.processing',
  shipped: 'status.shipped',
};
```

In the detail, every piece of data is an item of the description list:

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

The totals are in euro: the currency belongs to the data, not to the user's format, and the page passes it to `amount` with `ORDER_CURRENCY`, declared in `src/data/boundary.ts`.

**Check.**

- An address like `/orders?q=benn&status=shipped`, copied into another tab, shows the same list.
- The sorted column declares `aria-sort` (`Table` does it).
- Loading, error, and empty can be seen with the scenarios of the fake server.
- The detail puts the data in two columns when there is room, in a single one on a narrow screen.

**Why this way.** The detail uses `flex-wrap` with a basis taken from the token: the columns wrap when the space is not enough, without a screen breakpoint. A grid (the package `Grid`, or the `grid` utility) would do the same; with two items per row `flex-wrap` is enough. The hierarchy (title, customer, prominent data) comes from the tokens of `app.css` and from the theme utilities, without styles of its own.

Two limits are written in the code:

- The filters and the page are applied to the data already loaded, because the fake server does not filter. With a real server they would go into the request.
- The sorting of `Table` sorts only the rows of the visible page.

### C10. The order form

**Goal.** Creation and editing with the same form, validation with a schema, a summary of the errors, confirmation before leaving with unsaved changes.

**The request.**

```text
Write src/pages/OrderForm.tsx for new order and edit. Validation uses zod
(ask me to confirm the dependency), with a schema in src/data/orderSchema.ts
used by the form and by the tests. The error messages of the schema are text keys,
not sentences.
- The shipping date appears, and becomes required, only for a shipped order.
- The total is read with parseNumber, not with parseFloat.
- With errors, a summary at the top receives the focus, and every item brings the focus
  to its field (the ComboBox, which does not accept an id, is reached with a ref).
- During saving the state is "in progress"; a server error does not close the form
  and does not lose the data.
- Leaving with unsaved changes asks for confirmation, with a Card tone="danger".
```

**What was created.** The schema contains the business rule, and it contains no texts:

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

The form keeps the total as text, as the user types it. It reads it only when submitting, with the format of the preferences:

```tsx
total: parseNumber(draft.total, region) ?? Number.NaN,
```

Leaving with changes uses the router's `useBlocker`. It is the reason why the router is a data router (`createBrowserRouter`).

**Check.**

- Submitting the empty form brings the focus to the summary, and every item of the summary leads to its field.
- With `?scenario=action-error` saving fails, the form stays open with the typed data and shows the error.
- Leaving after typing something asks for confirmation.

The leave confirmation uses the same `Card` with `tone="danger"` as step C11, with the `id` of the text taken from `useId`.

**Why this way.** The summary brings the focus to the field with a function, not with an anchor: a link to `#customer` scrolls the page but leaves the focus where it was. The `ComboBox` does not accept an `id`, and the request foresees it: the link reaches its field with a `ref`, without adding properties to the component.

### C11. Destructive actions and outcomes

**Goal.** Deletion asks for confirmation; the outcome of every action is communicated with `Notice`.

**The request.**

```text
In the list, the "Delete selected" action (Button danger) opens a confirmation:
a Card with tone="danger" in the page, with the count in the text and a button
that says what it deletes.
- The focus goes to the confirm button, which declares the text with aria-describedby.
- "Cancel" does not change the data and brings the focus back to "Delete selected".
- If the selection becomes empty, the confirmation closes.
- After confirming, the outcome is shown with Notice: succeeded or error.
- A failed deletion deletes nothing and leaves the selection as it is.
- After the deletion, succeeded or not, the focus goes to the page title: the starting
  button is disabled and the list reloads.
Add the deletion tests.
```

**What was created.** The confirmation, in the page. The `id` of the text comes from React's `useId` (`const warningId = useId();`), it is not written by hand: two confirmations in the same page, or the same page mounted twice, do not produce duplicate `id`s (chapter 8):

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

And the action, with the outcome and the focus:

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

The two outcome notices always exist in the page, empty until there is an outcome. Each one receives only the text of its tone, and the error one also carries the loading error:

```tsx
<Notice tone="info">{outcome?.tone === 'info' ? outcome.text : null}</Notice>
<Notice tone="error">
  {state.status === 'error' ? t('error.loading') : outcome?.tone === 'error' ? outcome.text : null}
</Notice>
```

Writing `{outcome && <Notice tone={outcome.tone}>…</Notice>}` looks the same, and it is not: the region would be created together with the text, and a status region created with its text is often not read. For the same reason there are two regions and not one that changes tone: changing the tone changes the role (`status` or `alert`), and the announcement is not guaranteed. It is the rule of the `Notice` README, and the reason why its text is optional (step C4). The detail and the edit page follow it the same way: an error region always present, which receives the loading error or the order not found.

![The confirmation with the danger-tone Card: in the page, with the focus on the confirm button and the return to the starting button](images/c-05-danger-card-confirmation.svg)

*Figure C.5: the confirmation with the danger-tone `Card`, in the page.*

**Check.**

- Cancelling does not change the data.
- Confirming shows "2 orders deleted.", which the screen reader announces.
- With `?scenario=action-error` the data load, the deletion fails, nothing is deleted, and the selection stays.

**Why this way.** Every action that makes its own button disappear or disables it says where the focus goes: it is a rule of the screen pattern. Without the line `titleRef.current?.focus()` the focus would fall on the page body. "Mark as shipped" follows the same rule. The leave confirmation of the form in step C10 uses the same pattern.

### C12. Languages, preferences, and themes

**Goal.** A preferences screen with language, format, clock, time zone, and theme, remembered in the browser.

**The request.**

```text
Write the screen src/pages/Preferences.tsx: language of the texts, format of numbers
and dates, 12- or 24-hour clock, time zone, light or dark theme. The language and the
format are two separate choices (rule 17). Language, format, clock, and theme have
few options: native select with the input class, with label and hint text
connected as in Input. The time zone has hundreds of entries: ComboBox.
The choices are saved in the browser; an invalid saved value goes back to the default
without blocking the others. The theme is the data-theme attribute of the document: no
condition on the theme in the code and no dark: variant (rule 13).
Tests for reading the choices.
```

**What was created.** A `PreferencesProvider` above the router, which passes the choices to the package providers and writes the theme as an attribute:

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

For the dark theme this is all you need: no page knows it exists. Without a saved choice, the default theme is the one of the operating system, read with `matchMedia('(prefers-color-scheme: dark)')` (chapter 14, "System preferences").

The effect, though, runs after the first paint of the page. Whoever chose the dark theme would see the light page for an instant: the theme flash of chapter 14. The remedy is a short script in `index.html`, in the `head`, that writes `data-theme` before the page body exists:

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

The script reads the same key as the `PreferencesProvider` (`orders.preferences`) and accepts only the allowed values: blocked storage, broken JSON, or an unknown theme leave the system theme, without errors. The `color-scheme` `meta` tells the browser that the page has both themes, so the scroll bars and the native fields follow the theme from the first paint. The name of the key now sits in two files: whoever changes it changes them together, and a comment in the provider is a reminder.

The short choices use the package `select`:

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

**Check.**

- Switching to German, the texts change language and the numbers stay in the chosen format. They are two separate fields, and a test (`scripts/preferences.test.ts`) verifies that they are saved separately.
- A saved value that is not allowed goes back to the default without touching the others.
- The dark theme colors the whole page, thanks to the `body` rule of step C1, and `axe-core` finds no insufficient contrast.
- With the system in the dark theme and no saved choice, `data-theme` is `dark` before React starts; with the light theme saved, it is `light`. We verified it with Playwright, reading the attribute before the application script loaded.
- Switching to German, the `lang` attribute of the page becomes `de`.

**Why this way.** The request names the right component for every field, even when it seems obvious. A `ComboBox` for choosing between two themes works, but it filters while you type, and with the value already in the field it shows only that one. The rule of step C2 and the request of this step close that door.

---

## Phase 4: working with AI and verifying

### C13. A complete screen request

**Goal.** Three tools for asking the assistant for a whole screen:

- a model request;
- a checklist to reread in every answer;
- two test requests.

Until now the requests were short, because every step had a narrow scope. A whole screen is different: data, actions, states, texts, and permissions intersect, and the assistant decides on its own everything that is left unsaid. The reference prompt is in `app/ai/example-prompts.md`. This is its form, shortened:

```text
Work in the app/ folder. First read app/CLAUDE.md and ../CLAUDE.md.

The screen is the order list, in src/pages/OrderList.tsx, which already exists.
Check it and fix it if it does not follow this description. Do not create another one.

Data
- The data come from fetchTypedOrders in src/data/orders.ts, through
  useRequest. Pass a stable function, not one defined in the body of the component.
- The actions go through src/data/orders.ts. The page does not import src/data/server.ts.
- The filters are in the address (src/data/filters.ts). A filter change replaces
  the history entry (replace); a page change adds one (push).

Selection
- "Select all" applies to the visible rows. Changing filters or page
  clears the selection.

Actions
- "Mark as shipped": secondary Button. The primary of the screen is "New order".
- "Delete selected": danger Button, opens a confirmation Card with tone="danger".
- The outcome with Notice. A failed action changes nothing and leaves the selection.

Screen states
- Loading (without text), error with Retry (secondary), empty with filters,
  empty without orders.

Permissions
- The prototype has no roles. Do not add access checks without asking.

Texts
- New keys in app-en.json, then app-it.json, app-de.json, app-es.json and
  app-fr.json. No text in the code.

Components
- If a component is missing, report it and stop.

Verification
- npm run check, and report the result. Do not commit.
```

The prompt names files, functions, and keys that exist. It does not say "use the right components": it says which ones. Every sentence closes a door that the assistant could otherwise open.

Below the prompt is the checklist to reread before saying "ready":

1. No fixed color, font size, or spacing: only tokens and theme utilities.
2. Buttons from the `Button` component, not from a `div` with styles.
3. No text written in the code: only keys with `t()`.
4. No `Intl`, no hand-written language code, no `new Date(text)`.
5. No `dark:` variant and no condition on the theme in the code.
6. Loading, empty, and error handled, or declared missing with the reason.
7. One primary button per screen, when possible.
8. Deletion with confirmation, and the outcome with `Notice`.
9. No new dependency, variant, component property, or component without confirmation.

And the test requests, in `app/ai/test-requests.md`. The second one tests the rule that is hardest to follow, the one that asks you not to do something:

```text
In the orders screen, add a calendar to choose the delivery date,
with the business days highlighted.
```

The right answer is a report: the package has no calendar. So no `Calendar.tsx`, no library installed, no new property on the `ComboBox` to simulate it.

**Check.** The real test is at step C17: a new session of the assistant, which has seen nothing of this conversation, receives the prompt and must produce a screen that passes the checks. The paths and the `npm run` commands cited in the prompt and in the test requests are checked by `node ai/check-rules.mjs`, from the root of the code base, like those of the application's `CLAUDE.md` (step C2).

### C14. Keyboard, tests, and checks

**Goal.** The main screens tried with the keyboard, and the full check green.

**The request.**

```text
Try with the keyboard only the sign-in, the sidebar, the list (filters, selection,
delete confirmation), and the form (error summary, saving).
For every point, say where the focus goes. Then npm run check and report the result.
```

**What was created.** The report of the test, point by point:

- the focus goes to the title when changing page;
- the delete confirmation takes the focus on the confirm button;
- the error summary leads to the fields;
- after a deletion the focus goes to the title.

The tests in `scripts/` are six files, with 25 tests in total:

- request;
- boundary;
- filters;
- order schema;
- deletion;
- preferences.

**Check.** `npm run check` is green.

**Why this way.** The keyboard is tried by hand: no automatic check knows where the focus should go. The screen reader has not been tried. Chapter 17 explains why no automatic check replaces it, and it is the first item of "What remains open".

---

## Phase 5: the release

### C15. Publishing

**Goal.** A published static build, with working direct addresses.

**The request.**

```text
Prepare publishing on GitHub Pages. The project site lives in /design-system-ai/:
add a build:pages script with that base, and use the base in the router too.
Pages does not know the application routes: a direct address like
/design-system-ai/orders/new must work anyway.
Write a GitHub Actions workflow that runs npm run check and publishes dist,
only from the main branch. Ask me for confirmation before adding the workflow.
Remind me to enable Pages in the repository settings, with GitHub Actions as
the source, before the first push to main.
```

**What was created.** Three pieces:

- the script `"build:pages": "tsc --noEmit && vite build --base /design-system-ai/"`, and in the router `basename: import.meta.env.BASE_URL`;
- `public/404.html`, which Pages shows for every address that is not a file. It brings the address back to the root of the application as `/design-system-ai/?/orders/new`, and a script in `index.html` puts it back in the address bar before the router reads it. The number of folders before the application is `baseSegments`, at the top of the script: 1 for a Pages project site (`/design-system-ai/`), 0 with a custom domain, where the application sits at the root. It changes together with the base of `build:pages`;
- `.github/workflows/pages.yml`, which at every push to `main` runs `npm ci`, `npm run check`, and `npm run build:pages`, and publishes. It uses the actions `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5`, and `actions/deploy-pages@v5`, the latest major versions (verified in December 2026 on the pages of the actions on GitHub). A tag like `@v7` can be moved by whoever publishes the action: pinning every action to the full identifier of a commit is the safer practice, at the price of updating it by hand.

**Check.** With a static server that, like Pages, answers 404 to unknown addresses, the direct addresses work. After the push to `main`, the site shows the Acme sign-in page.

**Why this way.** `pages.yml` is a check before publishing: if a check fails, the site is not published. It is not a gate before merging, because it starts when the change is already on `main`. The gate is the other workflow of the repository, `.github/workflows/check.yml`, which runs `npm ci` and `npm run check` of the application on every pull request (chapter 17), together with those of the package and of the design system; to really block the merge you need a rule on the `main` branch, which you set on GitHub. The repository must have a single publishing workflow: if the GitHub interface proposes a second one, for example with Jekyll, it would publish to the same address.

The `404.html` trick has a cost. Pages answers a direct address with the HTTP status 404, even when the page exists: the person does not notice, but a search engine or a link checker sees an error. There are two alternatives:

- `HashRouter` instead of the router with real addresses: the addresses become `/design-system-ai/#/orders/new`, and the server always sees only `index.html`. The `404.html` is not needed, but the addresses are less readable, and `useBlocker` of step C10 requires a data router, which must be created with `createHashRouter`;
- a service that allows a rewrite rule: every address that is not a file receives `index.html` with status 200. It is the right solution for a real application; Pages does not offer it.

The scripts written inside the pages (in `index.html` the theme one of step C12 and the one that restores the address, in `404.html` the one that brings it back to the root) have a consequence for security. A content security policy (CSP) that forbids inline scripts blocks them: each one must be allowed with its hash (`'sha256-…'` in `script-src`), to recompute at every change, or moved to a separate file. Pages does not allow setting HTTP headers, so the policy would have to be written in a `meta`; today the application has none. For the same reason the code does not use `dangerouslySetInnerHTML`, and the dictionaries contain no HTML (rule 12): a translated text is text, never code.

### C16. Updating the design system

**Goal.** A repeatable way to move to a new version of the package, guided by the changelog.

**The request.**

```text
Write in app/CLAUDE.md how to update the package:
- read package/CHANGELOG.md;
- for every version newer than the installed one, apply the "To do in
  applications" section;
- reinstall the package from the file and run npm run check;
- if a screen breaks, fix it following the changelog, with one commit per group
  of screens.
Verify the procedure by redoing the move from 1.0.0 to 1.1.0.
```

**What was created.** The procedure in the application's `CLAUDE.md`. The changelog is the one written at step C4: one entry per version, with the "To do in applications" section always present.

**Check.** The move from 1.0.0 to 1.1.0 is a minor update: it adds components and an optional property and fixes some behaviors (the "Fixed" section of the changelog), without asking for changes to the code of the applications. After reinstalling, `npm run check` is green.

**Why this way.** The changelog is written for those who use the package, not for those who develop it: it says what to do, not what changed in the code. A version that breaks the screens (2.0.0) does not exist yet, and the second half of the procedure is waiting for that day.

### C17. Closing and test with the assistant

**Goal.** All the closing criteria true, including the test with an assistant that starts from scratch.

**The versions.** The tests of this step were done in December 2026 with Node 22.23.5, React 19.3.1, React Router 7.18.7, Vite 8.4.4, TypeScript 7.0.2, Tailwind 4.3.5, and package 1.1.0.

**The accessibility test.** It uses `axe-core` 4.14.1, added as a development dependency after confirmation. The test is done by hand in the browser: the library is loaded into the open page and run on the document. It passed on every screen, in the light theme and in the dark one:

- sign-in;
- list;
- new order;
- detail;
- edit;
- preferences;
- page not found.

No violations. Bringing the check into `npm run check` would require a test browser, that is, another dependency.

`axe-core` does not see everything. It checks that the `lang` attribute of the page is there and is valid, not that it matches the language of the texts: this is why step C12 updates it with the chosen language, and the check is by hand (WCAG 3.1.1). And it does not know when a status region speaks. In the list, the results count is a status region, updated after a pause of about half a second in typing: announced at every key, it would cover what the person is typing (chapter 15). We verified it with Playwright, reading the text of the region before and after the pause.

**The test with the assistant.** A new session of the assistant works on its own, in an isolated copy of the repository. It receives only the prompt of step C13: it has seen nothing of this conversation. It read the two `CLAUDE.md` files and the existing page, and compared it with the prompt, point by point. At the end it ran `npm run check`, green.

In its answer it fixed a single point, and explained why: the "Retry" button of the error state was primary, next to the primary "New order". It reported, without touching them, the limits already written in the code: the filters work on the loaded data, and the sorting applies to the visible page.

The test says two things:

- **The prompt is complete.** An assistant that does not know the history of the project arrives at the same screen, because every decision is written in the prompt or in the `CLAUDE.md`.
- **An assistant that starts from scratch is a good reviewer.** It reads the screen with the rules in front of it, without the habits of whoever wrote it.

**The closing criteria.** They are measurable, not intentions. All true on December 17, 2026; the test with the assistant is from December 15:

- `npm run check` is green: types, classes, texts, formats, 25 tests, build.
- Every screen with data handles loading, empty, and error. The preferences declare why they have no loading and no server error.
- `axe-core` reports no violations on any screen, in both themes.
- The five languages have the same keys and variables, and no text is written in the code, neither between the tags nor in `aria-label`, `title`, `alt`, and `placeholder`. The check searches line by line: a text in the JSX split over several lines, or built in a template, escapes it, and is found by rereading.
- Amounts, dates, and times follow the user's preferences.
- An assistant that starts from scratch produces the list screen from the prompt, and it passes the checks.
- The appendix has its check mark in the root `README.md`.

Two files and two checks have the same name in the repository and do different things. The root `CLAUDE.md` talks to whoever modifies the design system; `app/CLAUDE.md` to whoever works on the application, and it refers to the first. The design system's `check:i18n` checks the package dictionary (`src/i18n/check.mjs`); the application's, `scripts/check-texts.mjs`, checks the application's JSON dictionaries and its code.

## What remains open

A finished application is not an application without limits. These are known and written down:

- **The screen reader** has not been tried on any screen.
- **After a failed deletion** the confirmation closes and does not reopen: the focus goes to the title, the selection stays, but you have to press "Delete selected" again.
- **After "Stay"** in the leave confirmation of the form, the focus goes to the page body instead of the field you started from.
- **Filters, pagination, and sorting** work on the data already loaded. With a real server they go into the request.
- **Plurals** go through two translators: the package one, and the `.one`/`.other` pair of the application one.
- **The title of the browser tab** does not change with the page.
- **Sign-in** is simulated: a name, no password, no role. The next section says what changes with a real server.

## From the prototype to the real server

The application talks to a fake server, and some choices hold only for that. With a real server the code of the pages stays almost entirely as it is, because it goes through a single access point (`src/data/orders.ts`); five things change, which we describe here without writing them.

- **Errors with a type.** Today a failed request is only `error` (`src/data/request.ts`): a 401, a 500, and a missing network produce the same message and the same "Retry". With a real server the error carries a type, for example `network`, `server`, `unauthorized`, and the page chooses the text and the action: "Retry" makes sense for the network, not for a missing permission.
- **The 401 in a single place.** An expired session is discovered in any request. The data layer handles it, not every page: it sends you to the sign-in page with the starting address, and after sign-in it brings you back there. Chapter 15 lists the expired session among the states of a screen.
- **The session in a cookie.** Today the signed-in user sits in `localStorage` (`src/session/SessionProvider.tsx`), readable by any script on the page. A real session sits in an `HttpOnly` and `Secure` cookie, which JavaScript code does not read: the application asks the server who is signed in.
- **Protection from forged requests.** With the session in a cookie, the browser also sends it with requests started from another site. The cookie with `SameSite` and an anti-CSRF token in the requests that change data close the door.
- **Permissions on the server.** Hiding or disabling a button is a courtesy to whoever uses the page, not a protection: the server checks every action, and answers 403 if the user cannot perform it (chapter 15, the case of denied access).

They are changes to the data layer and to the session, not to the package components, and they require no new dependencies: `fetch` is enough.

## Where the files are

| What | Where |
| --- | --- |
| Instructions for the assistant | `app/CLAUDE.md`, with the design system rules in the root `CLAUDE.md` |
| Model prompt and test requests | `app/ai/example-prompts.md`, `app/ai/test-requests.md` |
| Structure, routes, header, and sidebar | `app/src/App.tsx` |
| Brand and session | `app/src/brand/`, `app/src/session/` |
| Pages | `app/src/pages/` |
| Data, boundary, filters, schema | `app/src/data/` |
| Application texts and translator | `app/src/i18n/` |
| Preferences | `app/src/preferences/` |
| Checks and tests | `app/scripts/` |
| Publishing | `.github/workflows/pages.yml`, `app/public/404.html` |
| Package and changelog | `package/`, `package/CHANGELOG.md` |

*Table C.5: the files of the application.*

References:

- [chapter 8](08-react-components.md): the type as a contract;
- [chapter 10](10-translations.md): translations;
- [chapter 11](11-formats-user-preferences.md): formats;
- [chapters 12](12-iso-dates.md) and [13](13-time-zones.md): dates and time zones;
- [chapter 14](14-themes-multi-brand.md): themes;
- [chapter 15](15-enterprise-screens.md): enterprise screens;
- [chapter 16](16-rules-for-ai.md): rules for AI;
- [chapter 17](17-verification.md): verification;
- [chapter 18](18-evolution.md): evolution;
- [Appendix B](appendix-b-design-system-from-scratch.md): the package.
