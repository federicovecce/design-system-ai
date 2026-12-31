# Enterprise screens: patterns

This document describes the screen patterns of the design system: how a screen is built with the components of `src/ui/`. The rules of the individual components are in their `README.md` files, the general rules in `usage-rules.md`. The working example is `example-app/enterprise.tsx`, page `enterprise.html`.

## Pattern: list with filters and detail

When to use it: a list of data that the user must search, filter and sort, and whose detail they must be able to see.

### Components

| Part | Component | Notes |
|---|---|---|
| Page title | `h1` | only once per screen |
| Search | `Input` of type `search` | label and hint text required |
| Filter by values | `ComboBox` with `multiple` | empty list = no filter, stated in the hint text |
| List | `Table` | caption with the count; sortable headers |
| Row selection | `Checkbox` in the first column, with the number as its label; "select all" in the header, with `sortable: false` | the column is not sortable |
| Row action | `secondary` `Button` in the customer column | `aria-label` with customer and number |
| Bulk actions | `primary` `Button` (only one) and `danger` | they act on the visible selected rows; disabled with no selection |
| Confirmation | `Card` with `tone="danger"`, `danger` and `secondary` | focus goes to the confirm button, which has `aria-describedby` on the warning text; "Cancel" brings focus back to the starting button; the card closes if the selection empties |
| Detail | `Card` in an `aside` with `aria-label` and `tabIndex={-1}` | receives focus when it opens; on close, focus goes back to the customer button |
| Empty state | `Card` in place of the table | with the button to remove the filters |
| Messages | `<p role="status">` | announces the result of the filters ("2 orders found.") |
| Outcome of an action | `Notice`, tone `info` or `error` | stays in the page and is announced; it does not disappear on a timer |
| Loading | `Loading` | in place of the table while the data arrives |
| Loading error | `Notice` tone `error` and `secondary` `Button` "Retry" | the screen's primary stays the page's |
| Long list | `Pagination` below the table | the selection empties when the page changes |
| Page | `<body class="bg-surface-default text-text-default">` | background and text are roles: the theme also changes the page |

### Rules

- **No text in the code.** Titles, labels, buttons and messages are keys of `src/i18n/messages.ts`. Counts use `plural()`, with the `.one` and `.other` keys. Statuses in the data are codes, and the text comes from a key.
- **No conditions on the theme.** The screen uses only semantic roles: it changes with `data-theme` and `data-brand` without code.
- **Filters live in the page.** The table receives only the filtered rows and sorts those. Do not filter inside the table.
- **The selection applies to the visible rows.** When the filter changes, hidden rows are deselected.
- **An empty filter does not filter, and says so.** The hint text states that with no selection all items appear.
- **Only one `primary` per screen.** Bulk actions that destroy data are `danger`, never `primary`.
- **Every action that deletes asks for confirmation**, with the count in the text and a button that says what it deletes ("Delete 3 orders", not "Yes").
- **Focus is never lost.** Every action that hides or disables its own button says where the focus goes. After a deletion, after "Mark as shipped" and after "Remove filters" it goes to the list title. After a cancel it goes back to the button that opened the confirmation. When the detail closes it goes back to the customer button.
- **The detail makes itself found.** When it opens, focus goes to the panel: the screen reader reads its name, and on a narrow screen the browser scrolls it into view.
- **The filter says what it did.** The status region announces how many items remain, or that none remain.
- **The confirmation does not block the page.** It is a card, not a dialog: if the selection empties while it is open, it closes.
- **The detail keeps no copies.** It looks up the chosen item in the current list: if an action deletes it, the panel goes back to empty.
- **Every state is handled or declared.** Full, no results, loading (`Loading`) and error (`Notice` with "Retry").

### Cases to avoid

| Avoid | Use instead |
|---|---|
| Filters that hide everything without saying why | The hint text and the "No results" state |
| A clickable `div` in the cell as an action | `secondary` `Button` with `aria-label` |
| A destructive action without confirmation | A confirmation card with `danger` |
| Focus that goes back to `body` after a confirmation | Focus on the title or on the starting button |
| A button that becomes disabled while it has focus | Move the focus first, for example to the list title |
| A detail that opens below the list without moving the focus | Focus on the panel: otherwise, on a phone, it stays off screen |
| A page without a background, which in the dark theme takes the browser's color | `bg-surface-default text-text-default` on the `body` |
| `n + ' orders deleted'` | `plural('list.deleted', n)`: with 1 the sentence changes |
| `status: 'Shipped'` in the data, compared in the code | A code (`'shipped'`) and the `status.shipped` key for the text |
| A toast to confirm the deletion | `<p role="status">`: the toast disappears before the screen reader reads it |
| A hand-made checkbox with an unstyled `input` and `label` | `Checkbox`, with a visible label |

## Application structure

Every screen sits inside the same structure: `TopBar` at the top, with the brand and the session; `Sidebar` on the left, with the sections; the content on the right. Below the `md` threshold the sidebar sits above the content, always visible. The two components do not know the router: they receive real addresses and call `onNavigate`.

## Missing components

These pieces are needed by real screens and do not exist in the system today. They must be proposed, as rule 10 of `CLAUDE.md` says:

- temporary notification (toast): the outcome stays in the page with `Notice`;
- drop-down user menu, notifications and global search in the header;
- groups of items in the sidebar.
