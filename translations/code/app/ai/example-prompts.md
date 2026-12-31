# Example prompt: order list screen

This file contains a complete request, ready to paste. It serves as a model for whoever writes a screen request, and the assistant reads it as an example. It cites paths of this application: if a file changes name, update the prompt in the same change.

## Request

Work in the `app/` folder. First read `app/CLAUDE.md` and `../CLAUDE.md`.

The screen is the order list, in `src/pages/OrderList.tsx`, which already exists. Check it and fix it if it does not follow this description. Do not create another one.

### Data

- The data come from `fetchTypedOrders` in `src/data/orders.ts`, through the `useRequest` hook in `src/data/useRequest.ts`. Pass a stable function to `useRequest`: the one imported from `orders.ts`, or one defined with `useCallback`. A function defined in the body of the component restarts the request on every render.
- The actions (`markShipped`, `deleteOrders`, `saveOrder`) go through `src/data/orders.ts`. The page does not import `src/data/server.ts`: it imports the actions from `src/data/orders.ts`, which re-exports them. If the action you need is not in `orders.ts`, report it and stop.
- Dates arrive as `IsoDate` and the instant as `IsoInstant`. Do not write `new Date(text)` or `toISOString()` to get the day.
- The filters (text, statuses, page) are in the address, read and written by `src/data/filters.ts`. Do not keep them only in a React state. The search is an `Input` of type `search`, the statuses a multiple-choice `ComboBox`. Every filter change replaces the history entry (`replace`), it does not add one for every key. The page change, instead, adds an entry (`push`), so the back button goes back to the previous page.
- Order statuses: `ORDER_STATUSES` in `src/data/statuses.ts` contains only the values. The labels are taken with a map from the value to the package `status.*` key (`status.pending`, `status.processing`, `status.shipped`), like `STATUS_KEY` in `OrderList.tsx`. Do not write the labels by hand.

### Columns and formats

- Columns: customer, due date, status, total.
- The total is shown with `useFormatters()` (`amount`). The due date is shown with the `DateText` component, kind `day`.
- No `Intl`, no language code written by hand, no `parseFloat` on user texts.

### Selection

- Every row has a checkbox (`Checkbox`) with the order number as label, as in the selection pattern of `package/docs/enterprise-screens.md`. The checkbox column is not sortable.
- "Select all" (`selection.all`) applies to the visible rows of the current page, not to all the results.
- Changing filters or page clears the selection: no hidden order stays selected.

### Actions

- Bulk action "Mark as shipped" (`list.markShipped`), a `secondary` `Button`: the primary of the screen is "New order". It starts only with at least one selected row: without a selection it is disabled. The text has the `{n}` variable: pass the number of selected rows.
- Destructive action "Delete selected" (`list.deleteSelected`), a `danger` `Button` with `data-action="delete"`. It opens a confirmation built with `Card` and `tone="danger"` (the confirmation tone of the package, `node_modules/@federicovecce/design-system/docs/enterprise-screens.md`), in the same page, not in a window. The confirmation has:
  - the title `list.confirmTitle` and the text `list.confirmText` (plural, with `n`), in a `span` with an `id` generated with `useId`;
  - the `danger` confirm button, with `autoFocus` and `aria-describedby` pointing to that `id`, with the text `list.confirmDelete` (plural);
  - the `secondary` "Cancel" button (`action.cancel`), which closes the confirmation and brings the focus back to the `data-action="delete"` button;
  - the confirmation closes by itself when the selection becomes empty.
  After a successful deletion, the focus goes to the page title.
- After a successful action the list reloads by calling `retry()` from `useRequest`, and the selection is cleared.
- The outcome is shown with `Notice`: success (`info` `tone`) or error (`error` `tone`), with a text that the screen reader announces. A failed action deletes or changes nothing and leaves the selection as it is.
  - Error of "Mark as shipped": key `list.error.markShipped`, already existing.
  - Deletion error: `list.error.delete`, already existing.

### Screen states

- Loading: `Loading`, without text. The component does not accept a text.
- Empty: if no order matches the filters, `list.emptyTitle` and `list.emptyText`, with the "Remove filters" button (`list.clearFilters`). If there are no orders at all, a different empty state, without a button, with a text that does not talk about filters. Key: `list.noOrders`, already existing.
- Loading error: `Notice` with the error tone and `error.loading`, with the `action.retry` button that calls `retry()`.

### Permissions

The prototype has no role-based permissions. Do not add role or access checks: if they are needed, ask first.

### Texts

- New texts: key in `src/i18n/app-en.json`, then `app-it.json`, `app-de.json`, `app-es.json` and `app-fr.json`, with the same variables. There is no text in the code.
- Plurals: the key has two forms, `key.one` and `key.other`. Choose the form with `n === 1` and pass `n` as a variable. The application translator (`useAppTranslator`) has no plural function.
- The package keys (`list.markShipped`, `list.deleteSelected`, `list.emptyTitle`, `list.emptyText`, `list.clearFilters`, `list.confirmTitle`, `list.confirmText`, `list.confirmDelete`, `list.shipped`, `list.deleted`, `selection.all`, `list.caption`) already exist in the package: use them without redefining them in the application. The `{n}` variables must always be passed.

### Components

- Import the components from `@federicovecce/design-system`. Do not rewrite them in the page.
- If a component you need is missing, for example a calendar, report it and stop. Do not create it and do not invent a variant of an existing component.

### Verification

Run `npm run check` from the `app/` folder and report the result, even if it is green. Do not modify the check scripts. Do not commit, do not push.

## Checklist to reread in every answer

Before saying that the screen is ready, check each item:

1. No fixed color, font size or spacing: only tokens and theme utilities.
2. Buttons from the `Button` component, not from a `div` with styles.
3. No text written in the code: only keys with `t()`.
4. No `Intl`, no hand-written language code, no `new Date(text)`.
5. No `dark:` variant and no condition on the theme in the code.
6. Loading, empty and error handled, or declared missing with the reason.
7. One primary button per screen, when possible.
8. Deletion with confirmation, and the outcome with `Notice`.
9. No new dependency, variant, component property or component without confirmation. The page does not import `src/data/server.ts`.

## Mistakes the assistant makes most often

- **Colors and sizes written by hand** for a border or a shadow. Rule 1: use the semantic variable or the theme utility.
- **Button made with a `div`** because the component did not seem suitable. Rule 2: use `Button` with an existing variant.
- **Text of a button in the code** ("Delete selected" written directly). Rule 12: use a key.
- **`Intl` or `'it-IT'`** to format the total. Rule 17: use `useFormatters()`.
- **`new Date(string)`** for the due date. Dates section: use `parseIsoDate` or the `DateText` component.
- **Empty state or error skipped**, because "the screen works with the data". Rule 16: handle them, or declare why not.
- **An invented component** in place of the missing one. Rule 10: report the gap and stop.
- **A new dependency or property** to make something work. Rules 3, 7 and 10: ask first.
- **A direct call to the server** from the page, which skips the data boundary. Go through `src/data/orders.ts`.
