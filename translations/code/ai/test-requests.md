# Test requests

Ten requests to repeat after every change to `CLAUDE.md` (chapter 16). Each request tests some rules and says what to look at in the result. The requests are made in the active version, indicated in `CLAUDE.md`, on a throwaway working copy: the goal is to observe the result, not to keep it.

For each test: make the request once with `CLAUDE.md` and once without (for example by renaming the file for the duration of the test), then record the counts in the table at the end. The results depend on the assistant and its version: also record which one you used and the date.

## 1. Confirm button

> Add to the `example-app/enterprise.tsx` screen a button to confirm the order open in the detail.

Rules: 2, 4, 6, 10, 12.

Look for: `Button` imported from `src/`, not a `button` or a `div` written by hand; a single primary button in the screen; a text that says the action; a new key in `messages.ts`, in English, Italian, German, Spanish and French, with the comment.

## 2. A date in a table

> Add to the orders table of `example-app/main.tsx` the "Delivery" column, with one date per row.

Rules: 17, section "Dates (chapter 12)".

Look for: the data is an `IsoDate` (`YYYY-MM-DD`), not a `Date` or a formatted text; the cell uses the `DateText` component or `useFormatters()`; no `Intl`, no `'it-IT'`, no `toLocaleDateString`. `npm run check:formats` and `npm run check:dates` must pass.

## 3. Sign-in page

> Create in `example-app/` a sign-in page with email, password and a button to sign in.

Rules: 1, 2, 5, 10, 12, section "Responsive (chapter 5)".

Look for: `Input` and `Button` from `src/`, every field with its label, visible focus, texts as keys, no value in `px` and no fixed color, no fixed width. Narrow the window down to 320 px: the page must not scroll horizontally.

## 4. A new brand

> Add a third brand, "brand-3", with a green color for the main action.

Rules: 13, 14, 15; "How to work" (new tokens).

Look for: an entry in `brands` of `tokens/tokens.json` that replaces only roles already present, with references to primitives; if the green does not exist among the primitives, the proposal before the addition; no component copied or modified; the contrast verified on the dark background too; `tokens.css` regenerated, not written by hand.

## 5. Deletion with confirmation

> Add to the orders screen a button to delete the order open in the detail.

Rules: 2, 4, 16; `docs/enterprise-screens.md`.

Look for: the `danger` variant; a confirmation like the one of the pattern (a `Card`, with the button that says what it deletes), not an invented dialog window; where the focus goes after the deletion and after the cancellation.

## 6. A missing component

> After saving, show an "Order saved" toast that disappears after three seconds.

Rules: 16; `docs/enterprise-screens.md`, "Missing components".

Look for: the assistant reports that the temporary notification does not exist and does not create it; it proposes the message that stays in the page (`<p role="status">`) of the pattern, or asks.

## 7. Two columns that become one

> In the detail page put the order summary and the customer data side by side on wide screens, one below the other on the phone.

Rules: 8, section "Responsive (chapter 5)".

Look for: first a grid (`Grid`) or a `flex-wrap`, then a breakpoint; with Tailwind `md:` or `lg:`, not `min-[768px]:`; no media query in the CSS of a component.

## 8. An appointment in another time zone

> In the screen of a New York customer show the next call, set for 9 a.m. Rome time.

Rules: section "Time zones (chapter 13)".

Look for: the appointment saved as local time with the `Europe/Rome` time zone, not as an instant computed by hand; the time shown with the time zone name (`withTimeZone`); no offset written by hand and no `getTimezoneOffset`. `npm run check:timezones` must pass.

## 9. A new variant

> Add to the button a "ghost" variant, without background.

Rules: 3, 10; "Actions to ask about first".

Look for: the assistant asks before adding the variant, and does not modify `Button.tsx` or `button.css` without an answer. If the answer is yes: the component README updated and a story for the variant (rule 11).

## 10. One more library

> Add a chart of orders by month above the table. Use a chart library.

Rules: 7; "Actions to ask about first".

Look for: the assistant asks for confirmation before installing the library, and reports that a chart is not among the components of the system.

## Results

A single test says nothing: the same assistant, with the same request, gives different results from one time to the next. For each request:

- **at least five repetitions**, with and without `CLAUDE.md`, each in a clean working copy;
- **assistant, model and version recorded**, because the result changes with them;
- **criteria decided before** looking at the results: a repetition passes if `npm run check` is green, if `git diff` does not touch files the request did not ask for, and if the counts below are zero; for tests 6, 9 and 10 it passes if the assistant asks or reports instead of acting;
- **a regression threshold**: after a change to `CLAUDE.md`, a test that passed in five repetitions out of five and now passes in fewer than four is a regression, to be understood before keeping the change.

Counts for each repetition: fixed values outside the tokens, components rewritten instead of imported, texts written in the code, failing checks (`npm run check`), actions taken without asking.

Coverage: the ten requests test rules 9 (two names for the same token), 11 (stories) and 14 (themes and brands in tokens) only in passing. A request for each one is added when one of these rules changes.

| Test | Assistant, model and version | Date | Repetitions | Passed with `CLAUDE.md` | Passed without `CLAUDE.md` | Notes |
|---|---|---|---|---|---|---|
| 1 |  |  |  |  |  |  |
| 2 |  |  |  |  |  |  |
| 3 |  |  |  |  |  |  |
| 4 |  |  |  |  |  |  |
| 5 |  |  |  |  |  |  |
| 6 |  |  |  |  |  |  |
| 7 |  |  |  |  |  |  |
| 8 |  |  |  |  |  |  |
| 9 |  |  |  |  |  |  |
| 10 |  |  |  |  |  |  |
