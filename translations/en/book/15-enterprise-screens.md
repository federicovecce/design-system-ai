<!--
Level: intermediate
Dependencies: chapters 4, 8, 11, 12, 13, and 14
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 15: enterprise screens

**Level: intermediate.** By the end of this chapter, you will know how to compose a screen with filters, table, detail, and bulk actions, handle its states, and ask the AI for the whole screen.

Components on their own do not make an application. An enterprise screen is a list of data with filters, sorting, a detail panel, and actions that touch several rows at once. None of these pieces is hard to write on its own. The problem is putting them together consistently, and telling the AI assistant what it must keep together.

This chapter builds an example screen, the order list, using only the components of `src/`. Where a component is missing, the chapter says so instead of inventing it, as `CLAUDE.md` asks: only one, the checkbox, was added after confirmation.

Design system version: `design-system/chapter-15/`. Application: `example-app/`, page `enterprise.html`.

The version starts from the one in chapter 14: it already has the translations of chapter 10, the user's formats, the dates and time zones of chapters 11, 12, and 13, and the themes of chapter 14. The screen uses them: every text is a key, every amount and every date goes through the user's formats, and every color is a role that changes with the theme.

![Anatomy of the Orders screen: title, filters, bulk actions above the table with the columns Order, Customer, Status, Date, and Total, detail panel on the right, and status region](images/15-01-enterprise-screen-anatomy.svg)

*Figure 15.1: the parts of the Orders screen, from the top: title, filters, status region, bulk actions and table, with the detail panel on the right.*

## From components to screen patterns

A component is a piece: a button, a field, a table. A screen pattern is a solution that comes back in several screens, made of several components placed in a certain order. "List with filters and detail panel" is a pattern. "Long form with sections" is another.

Patterns help the AI for the same reason they help colleagues: without a description, every screen comes out different from the previous one. A documented pattern says which components to use, in what order, with which states, and what not to do. That is why the pattern of this chapter lives in three places:

- `docs/enterprise-screens.md`, in the design system folder: the description, with the rules and the cases to avoid;
- `example-app/enterprise.tsx`: the working screen, which the AI can read as an example;
- the component stories in `src/ui/`, which show each piece on its own.

## The structure of the application

The screen of this chapter sits in a page of its own. The page has three parts:

- the title, `h1`, with the name of the section: "Orders";
- the filters area;
- the content area, with the list on the left and the detail on the right.

The general application header, the side navigation, and the breadcrumb are not there. There is no navigation component in the system: when one is needed, it will have to be proposed and documented like the others. On small screens the detail column moves below the list, as the `lg:flex-row` class shows: the `lg` breakpoint is the one in `docs/breakpoint.md`, and the two-column layout starts only from 64 rem.

The page title is an `h1`, only once. Each section has an `h2` (Filters, List), and the panels use `Card` with the right heading level.

## Filters and sorting

The filter is a choice of the page, not of the table. The page holds the filter state (search text, selected statuses), computes the rows that pass with `useMemo`, and passes only those to the `Table`. The table does one thing: it sorts the rows it receives.

![From the search to the sorted table: the filters in the page choose the rows, the table receives only those and shows the sorting with aria-sort](images/15-02-filter-sort-flow.svg)

*Figure 15.2: the page filters, the table sorts. Only the sorted column declares `aria-sort`; the ▲ sign is decorative.*

In the code:

```tsx
function filterOrders(orders: Order[], search: string, selectedStatuses: string[]): Order[] {
  const q = search.trim().toLowerCase();
  return orders.filter(
    (o) =>
      (selectedStatuses.length === 0 || selectedStatuses.includes(o.status)) &&
      (q === '' || o.customer.toLowerCase().includes(q) || o.id.includes(q)),
  );
}

const filtered = useMemo(
  () => filterOrders(orders, search, selectedStatuses),
  [orders, search, selectedStatuses],
);

<Table caption={t('list.caption', { n: filtered.length })} columns={columns} rows={filtered} getRowKey={(o) => o.id} />
```

Three choices in this code deserve an explanation.

**Filters in the browser or on the server?** In this example the data is in memory, so the filter runs in the browser. With thousands of rows, the filter goes on the server: the page sends the search text and receives only the rows of the page. Today `Table` sorts the rows it receives on its own, so with the server the sorting would have to be left to the server, and the component would have to change so that it does not re-sort. It is a change to propose, not to make in this chapter.

**Empty state of the filter.** With no status selected, the filter does not filter. The text below the field says so: "No selection: shows all statuses." A filter that hides everything without saying so is the first mistake people make when they write these screens.

**The filter says what it did.** People who see the table notice that the rows have changed. People who use a screen reader are typing in the search field, and know nothing about the list. That is why the filter is a function of its own, `filterOrders()`: the list uses it, and the page uses it to count the rows and write the outcome in the status region, "2 orders found." or "No orders match the filters". The region is described later, in the section on notifications. While you type in the search, though, an announcement on every key would interrupt the screen reader at every letter: the outcome arrives after a pause in typing, about half a second, with a `setTimeout` that the next key cancels. Choosing a status in the `ComboBox` is a single gesture, and it is announced right away.

The search field is an `Input` of type `search`, with a label and hint text. The status is a `ComboBox` in multiple mode, with a list as its value: this way an empty selection is an empty list, and no "Clear" button is needed to remove it.

## Tables with a lot of data

The example table has five columns. The first column has the "Select all" checkbox in its header, and in each row a checkbox with the order number as its label: it selects the row. For this reason the column is not sortable: its header is a checkbox, and `Table` does not put a sort button around a checkbox. The `Customer` column is a button that opens the detail. Its accessible name is "Northwind Ltd: open the details of order 1042": it contains the visible text, as the rule on the visible name in the label requires, and it also says which order it is. The checkbox has the `whitespace-nowrap` class, so the number does not wrap in a narrow column.

The other columns follow the rules of `components/table/README.md`: `th` headers, amounts aligned to the right with `align: 'end'`. The order date is a calendar date, so in the data it is an `IsoDate` (chapter 12), and the cell shows it with the `DateText` component in the user's format. The table sorts the data value, not the displayed text: in the `YYYY-MM-DD` form alphabetical order is also chronological order, whatever format the user reads the date in.

Three aspects of tables with a lot of data are not in this example, and it is worth saying so clearly:

- **Pagination.** There is no pagination component. With the complete list on the page, the table simply scrolls. With thousands of rows, pagination must be proposed as a new component.
- **Fixed columns and column choice.** The table scrolls horizontally inside `.table-wrap`, as its README says. Fixed columns and the menu to hide them require a new component, and they are not in the system.
- **Virtualization.** Showing only the visible rows makes the table fast with thousands of rows, but the list reads badly with a screen reader if the rows leave the DOM. It must be chosen with care, and verified with a real screen reader.

### When the data does not fit in memory

The example has eight orders in memory. With thousands of rows, the work moves to the server, and the shape of the conversation changes:

- **the request carries page, size, sorting, and filters**; the response carries the rows of the page and the total, which pagination and the count need ("1,240 orders found");
- **`aria-sort` follows the sorting applied by the server**, not the one the table would do on its own: the header declares the true state of the data;
- **"Select all" asks for an explicit choice**: all the rows of the page, or all the results of the filters. In the second case the action sends the filters to the server, not a list of identifiers the page does not have;
- **filters, sorting, and page live in the address**, so a list can be shared and the back button works.

The alternatives to pagination are compact density, which would show more rows per screen but remains a proposal in chapter 14, and virtualization, with the limits described earlier. Appendix C applies this shape to the example application, with the data in memory but with filters and page in the address.

## Selection and bulk actions

Bulk actions, such as deleting several orders or marking them together, work on a selection: the user checks the rows. The checkbox is this chapter's `Checkbox` component, with its visible label and the indeterminate state. We added it after asking for confirmation, as rule 10 of `CLAUDE.md` requires.

In the example the selection applies only to the visible rows. When you change the filter, the hidden rows are deselected: this way no action touches orders the user does not see. "Mark as shipped" changes the status of the selected orders that are not shipped yet, and "Delete selected" deletes the selected ones. The number in the button says how many orders the action touches: "Mark as shipped (2)". With no row selected, both buttons are disabled.

The "select all" checkbox sits in the header of the selection column. `Table` allows it with the `sortable: false` column, which removes the sort button and leaves the header as it is. The checkbox is indeterminate when only some rows are selected. The cost is that the order number column cannot be sorted: a selection column and a sortable one would need two columns with different keys.

An action that deletes several records always asks for confirmation. In the example the confirmation is a card that appears below the buttons, with the count of the selected orders and the text "This cannot be undone." Focus goes to the confirm button, and the "Cancel" button puts the screen back as it was. The confirm button has `aria-describedby` on the text of the card: with the focus on the button, the screen reader reads "Delete 3 orders" and then the warning, which would otherwise remain a paragraph nobody reads.

![Bulk deletion with confirmation: the button opens a card that receives the focus, the confirmation states the count, Cancel changes nothing](images/15-03-bulk-delete-confirmation.svg)

*Figure 15.3: bulk deletion in three steps. The confirmation receives the focus and states the count; Cancel changes nothing and brings the focus back to the starting button.*

```tsx
{confirmOpen && (
  <Card title={t('list.confirmTitle')} level={3}>
    <p id={confirmTextId}>{plural('list.confirmText', selected.length)}</p>
    <Button variant="danger" ref={confirmRef} aria-describedby={confirmTextId} onClick={deleteSelected}>
      {plural('list.confirmDelete', selected.length)}
    </Button>
    <Button variant="secondary" onClick={cancelDelete}>
      {t('action.cancel')}
    </Button>
  </Card>
)}
```

React generates the id of the text, with `const confirmTextId = useId();` at the top of the page: as with the fields in chapter 8, an id written by hand would repeat if the same page, or two confirmations, appeared together.

The card is not a dialog: while it is open, the rest of the page stays active. The user can uncheck a row, and the count in the card updates. The user can even uncheck them all: in that case the card closes by itself, because "Delete 0 orders" is not a question. It is the price of not having a dialog component, and the page must handle it.

Two rules from chapter 3 apply here. The confirm button is `danger` and has a text that says what it deletes, not "Yes". And there is only one `primary` button: "Mark as shipped" is the main action, and "Delete" is `danger`, which is not primary.

Where the selection touches the data, it is worth remembering the boundary: the page holds the selected rows and decides what to do; the checkbox knows nothing about the data.

## Texts and themes in the screen

Rule 12 of `CLAUDE.md`, which arrived with chapter 10, forbids texts written in the code. The screen respects it: titles, labels, buttons, and messages are keys of `src/i18n/messages.ts`, in English, Italian, German, Spanish, and French. The screen's keys start with `list.` and `detail.`, those of the checkbox with `selection.`, and the order statuses with `status.`.

Three cases in the screen show why keys are not enough on their own.

- **Counts are plurals.** "1 order deleted." and "3 orders deleted." are two keys, `list.deleted.one` and `list.deleted.other`, and `plural()` chooses between them with the rules of the language. A sentence built with `n + ' orders'` would be wrong with 1 in English, and in other languages with other numbers too.
- **The status is a code in the data.** In the data the order has `status: 'shipped'`, not the text "Shipped". The text comes from `status.shipped`. This way the filter and the "Mark as shipped" action compare codes, and they do not stop working when the language changes. The limit is sorting: `Table` sorts by the data value, that is by code, and in English the order of the codes is not the order of the texts. The codes `pending`, `processing`, and `shipped` put "To be confirmed" before "In preparation" and "Shipped", which is not alphabetical. Since chapter 11 the `Table` compares texts with the current language and region, but here it receives codes, not texts: the comparison is correct, it just concerns the wrong thing. Sorting by the displayed text is a change to the component, to be proposed.
- **Data is not translated, but it is formatted.** "Northwind Ltd" and "1042" are data, not interface texts: they have no keys. Amounts and dates remain neutral values in the data (a number, an `IsoDate`), and `useFormatters().amount` and the `DateText` component write them in the format the user chose. The format does not depend on the language, as rule 17 requires: the screen can be read in Italian with German dates and amounts. A page that called `Intl` with the language code would not pass `npm run check:formats`.

For themes, the components ask for nothing: they use only semantic roles, so they change with `data-theme`. The page, though, must do its part, the one chapter 14 calls "the attribute paints nothing". The `<body>` of `enterprise.html` has the classes `bg-surface-default text-text-default`. Without them, in the dark theme the page takes the browser's default dark background, because of `color-scheme`: it seems to work, but the background is not `surface.default`, and the cards end up a different color from the page that contains them.

Language, format, and theme can be tried from the address: `enterprise.html?language=it&format=de-DE&theme=dark`. The page reads the three parameters at startup, passes the language to the `LanguageProvider` and the region to the `FormatProvider`, and writes `lang` and `data-theme` on the `html` element. A value it does not know falls back to the default: English and the United States format (`en-US`). It is a way to try things out, not a selector: a real application takes language, format, and theme from the user's preferences, as chapters 10, 11, and 14 explain.

The new checkbox, however, must be verified on the dark background, as rule 15 requires. The border of the box has a contrast of 3.75:1 on the dark background. The selected box reaches 3.06:1, just above the 3:1 threshold, and the white check mark inside the box has 5.83:1. With brand 2 the selected box drops to 2.42:1 on the dark background: it is the same known limit as the buttons, and the state is recognized by the white check mark, which has 7.38:1. The disabled checkbox has low contrast by choice, like every disabled control.

## Panels and detail

The detail is a `Card` to the right of the list. It shows the order chosen in the table, or a sentence that says how to choose one. The "Close details" button puts the panel back in its empty state.

Opening the detail moves the focus to the panel. There are two reasons. On a narrow screen the panel sits below the list, more than a screen away: without the focus, you tap the customer name and nothing visible happens. And people who use a screen reader, at any width, would not know that the panel has changed. With the focus, the browser brings the panel into view and the screen reader reads its name. On close, the focus goes back to the customer button you started from, so you pick up the list at the same point.

The detail follows the order only if it still exists: the page does not keep a copy of the order, it looks up the chosen number in the current list. If a bulk action deletes that order, the panel goes back to empty by itself, without an error.

The panel is an `aside` with a name, given by `aria-label`, and with `tabIndex={-1}`, which makes it reachable from the code without putting it in the Tab order. The name serves two purposes: the screen reader reads it when the panel receives the focus, and lists it among the landmarks of the page. `aria-labelledby` cannot be used here: the title is inside `Card`, which does not expose an `id`.

## The states of a screen

A screen has four states the user can see, and each one must be thought through.

![The states of the screen: full and no results are in the example, loading and error have no component, access denied is a product decision](images/15-04-screen-states.svg)

*Figure 15.4: four states of the screen. Two are in the example, two require a component the system does not have, and access denied is a product decision.*

- **Full.** The table with the rows, the detail, the actions.
- **No results.** When the filters find nothing, the page shows a card with the reason and the "Remove filters" button, in place of the table. The empty table, with only the headers, says nothing: the `NoData` story of `Table` shows it, and chapter 9 reports it.
- **Loading.** The system has neither a placeholder (skeleton) nor a waiting indicator. In the example the data is already in memory, so the state does not appear. As soon as the data comes from the server, both will be needed, and a component must be proposed.
- **Error.** Same thing: there is no error message with a retry action. Today the page cannot tell the user what happened, and this must be reported.

There is a fifth case, access denied, which is not a component problem. If an action is not allowed, there are three ways. Hide it, and say somewhere that it exists and who can perform it. Show it disabled, with the reason visible next to it: the native `disabled` removes the button from the Tab order, and keyboard users do not find it, so the reason cannot live only in the button. Or `aria-disabled="true"` with `aria-describedby` on the reason: the button stays reachable and explains why it does not work. `Button` accepts the attribute and shows it dimmed, as its README says, but it does not block the click: the page must ignore it in its `onClick`. In all cases the permission is also checked on the server: a hidden button protects nothing. And permissions can apply per row and per action: a shipped order cannot be deleted, even if the user can delete the others.

All the states, in a table:

| State | When | What the page shows | What the screen reader announces |
| --- | --- | --- | --- |
| Full | the data is there | table, actions, count | the count, in a status region |
| Initial empty | there is no data yet | a sentence and the action to create the first item | nothing: the sentence is read with the page |
| Empty from filter | the filters find nothing | the reason and "Remove filters" | "No orders match the filters", in the status region |
| Loading | the data is arriving | a placeholder: missing, in Appendix C it is `Loading` | "Loading" |
| Error | the data does not arrive | the message and "Retry": missing, in Appendix C it is `Notice` | the message, right away (`role="alert"`) |
| Partial error | a bulk action succeeds only in part | which rows succeeded and which did not | the outcome, with the two numbers |
| Stale data being refreshed | a list already shown is reloaded | the previous list, with a refresh indicator | nothing until it changes, then the count |
| Session expired | the server responds 401 | sign-in, then the return to the same page | the title of the sign-in page |
| Edit conflict | someone else changed the data | the new value and the choice between keeping and overwriting | the message, right away |
| Access denied | the action is not allowed | the action hidden or disabled, with the reason | the reason, tied to the action |

*Table 15.1: the states of the screen, with what is seen and what is announced.*

Every state the system supports has its story in Storybook. The "No results" state of the screen is in the page example, not in a story, because the screen is not in `src/ui/`: rule 11 of `CLAUDE.md` asks for stories for components, not for pages.

## Confirmations and notifications

The system has the confirmation card, already seen in the section on bulk actions. It has neither a dialog nor a temporary notification (toast). That is why the screen uses a status region, a `<p role="status">`, which announces the text that changes: "3 orders marked as shipped." The screen reader reads it without moving the focus. The same region announces the outcome of the filters: "2 orders found."

It has a limit: it announces a text only when it changes. Two identical actions in a row, for example "1 order marked as shipped." twice, produce the same text, and the second is not read. In this screen it happens rarely; where it happens often, a real notification component is needed, and it is among the missing ones.

The rule for notifications is this: if a message confirms an action, it goes in the status region. If a message asks for a decision, it sits in a card with buttons, and the focus goes to the first button. A toast that disappears after five seconds is not accessible on its own: screen reader users may not get to it in time.

## Asking the AI for a whole screen

When you ask for a screen, the request must say four things: the data, the actions, the states, the permissions. An example:

> Create an order list screen in `design-system/chapter-15/example-app/`, like `enterprise.tsx`. Data: number, customer, status, date, total. Filters: search by customer and multiple-choice status. Sorting on the data columns, with `aria-sort`. Selection: a checkbox for every row and "Select all" in the header. Main action: "Mark as shipped" on the selected rows. Destructive action: "Delete selected", with confirmation. States: full, no results. Every text is a key in `src/i18n/messages.ts`, in English, Italian, German, Spanish, and French, with plurals for the counts. The date is an `IsoDate` shown with the `DateText` component; the amounts go through `useFormatters`. Use only the components from `src/` and the theme's layout classes. If a component is missing, tell me and do not create it.

After the result, review the screen with a checklist:

- every color, spacing, and font value comes from a token or a theme class;
- amounts and dates go through `useFormatters` and the `DateText` component, never through `Intl`, and the dates in the data are `IsoDate`;
- no text is written in the code: every text is a key, and the counts use the plural;
- no condition on the theme or the brand, and no `dark:` variant;
- there is only one `primary` button;
- destructive buttons ask for confirmation and say what they delete;
- tables have a caption and `th` headers, with `aria-sort` on the sortable columns;
- filters have a label and hint text, and say what happens with no selection;
- the focus goes where the user expects it after an action;
- the empty and error states exist, or are reported as missing.

The file `ai/example-prompts.md` has the complete prompt for the list screen.

## Rules for AI

`CLAUDE.md` now has a rule for screens: rule 16. Every screen that loads data handles loading, empty, and error, or declares which of these states it does not handle and why. Screens use the patterns documented in `docs/enterprise-screens.md`. For rule 12, on texts, `docs/usage-rules.md` notes that `example-app/enterprise.tsx` already uses the keys, while `main.tsx` stays in English only. The rules collected so far are in `CLAUDE.md`; chapter 16 will group them by topic, without changing the numbers.

## The repository after this chapter

The active version of the design system is `design-system/chapter-15/`. Compared with chapter 14, these change:

- `example-app/enterprise.tsx` and `example-app/enterprise.html`: the order list screen, with filters, sortable table, row selection, bulk actions, confirmation, detail panel, and empty state. The `body` uses the background and text roles, and the page reads language, format, and theme from the address. Amounts and dates go through `useFormatters` and the `DateText` component.
- `vite.config.ts`: the build has two pages, `index.html` (chapter 8) and `enterprise.html`. The check, `npm run check`, builds both.
- `docs/enterprise-screens.md`: the list screen pattern, with the components to use, the states, and the cases to avoid.
- `src/i18n/messages.ts` and `src/i18n/glossary.md`: the keys of the screen, of the checkbox, and of the order statuses in all five languages, and the terms "Shipped" and "Customer" in the glossary.
- `CLAUDE.md`: the active version is chapter 15, rule 16 on screens, and `chapter-14` becomes a historical version.
- `ai/example-prompts.md`: the prompt for a list screen.
- `README.md` and `design-system/README.md`: updated indexes.

`src/ui/Checkbox.tsx` is the new component of this chapter, with its stories and its README in `components/checkbox/`, added after confirmation; `src/index.ts` exports it. `src/ui/Table.tsx` changes in two places. A column can have a header different from its text and can be non-sortable (`sortable: false`): this serves the "select all" checkbox, and has the `WithSelection` story. And `aria-sort` appears only on the sorted column, as ARIA requires and as the HTML example in `components/table/` already does; `components/table/README.md` is updated. The other components do not change in this chapter; the fixes that came later in the active version, such as `role="list"` on `Grid` and the forced colors of the combo box, are described in chapters 3 and 4. The `design-system/chapter-14/` folder does not change: it remains the historical version.

## Try it

1. Enter the chapter folder and install the dependencies:

   ```bash
   cd design-system/chapter-15
   npm ci
   ```

2. Start the application:

   ```bash
   npm run dev
   ```

3. Open `http://localhost:5173/enterprise.html`. You see eight orders, with a table and an empty panel on the right.

4. Type `northwind` in the search field: two orders remain, 1042 and 1048, and "2 orders found." appears above the list, half a second after the last letter. Clear the search and choose the `Shipped` status: 1042, 1045, and 1048 remain. Remove the status: they all come back.

5. Click the `Total` header twice: the rows go from ascending to descending. Look at the `aria-sort` attribute in the browser's Elements panel.

6. Type `zzz` in the search field: the "No orders match the filters" card appears. Click "Remove filters": the eight orders come back and the focus goes to the "List" heading.

7. Click the customer name of an order: the panel on the right shows the detail and receives the focus. Click "Close details": the focus goes back to the customer name. Check a box in the first column: the count in the bulk action buttons changes.

8. Check "Select all" in the header of the first column: the "Delete selected (8)" button becomes active. Click "Delete selected": the confirmation card appears and the focus goes to the "Delete 8 orders" button. Press Tab: the focus moves to "Cancel". Press Enter on "Cancel": the card disappears, the focus goes back to "Delete selected", and the orders remain.

9. Open `http://localhost:5173/enterprise.html?language=de&theme=dark`: the screen is in German, but dates and amounts stay in the United States format (`11/3/26`, `€249.00`), because the format does not follow the language. Add `&format=it-IT`: the dates become `03/11/26` and the amounts `249,00 €`, with the texts still in German. The whole page is dark, not only the cards. Narrow the window below 1024 px and click a customer: the detail panel, which now sits below the list, comes into view.

10. Start the catalog with `npm run storybook` and open `Components / Checkbox / Group With Select All`. Choose Deutsch in the Language selector: "Select all" becomes "Alle auswählen". Then open `States Dark Theme` and look at the Accessibility panel: zero violations.

11. Run the build and the full check:

   ```bash
   npm run check
   ```

   The check must finish without errors. It verifies the tokens, the debts, the translations, the formats, the dates, and the time zones, then builds the CSS, the types, the two pages, and Storybook.

## Frequently asked questions

**Why can't the order number column be sorted?**
Because the same column holds the "Select all" checkbox in its header, and a checkbox cannot sit inside the sort button. If you need to sort by number, the selection goes in a separate column: `Column` requires a different key for each column, so you would need a key that does not match a data field.

**Do I have to write a Storybook story for the screen?**
No. The screen is not a component of `src/ui/`. Every piece it uses already has its story. Rule 11 applies to components, not to pages.

**Can I put the screen inside `src/`?**
No, not now. `src/` contains reusable components. The screen is an example of how to use them, and it lives in `example-app/`. If a piece repeats in several screens, that piece becomes a component, with its stories.

**How big must a table be before it gets paginated?**
There is no magic number. When the page becomes slow to load, or when the user cannot find what they are looking for, it is time. The criterion is use, not the number of rows.

**Does the filter go in the browser or on the server?**
It depends on the data. In memory, in the browser. From the database, on the server. Today `Table` sorts only in the browser: with the server, the component needs a change, to be proposed.

## Summary

An enterprise screen is a composition of components you already know: filters in a page, a table that sorts, a panel that shows the detail, bulk actions with confirmation. The hard part is keeping the states, the focus, the translated texts, and accessibility together in one place, and telling the AI with a documented pattern. Where the system has no component (pagination, loading, error, notification), the chapter reports it and does not invent it: it is rule 16 of `CLAUDE.md` applied to a whole screen. The checkbox, on the other hand, entered the system only after the proposal and the confirmation.

## Common mistakes

- **The bulk button is gray and cannot be pressed.** It is not a mistake: bulk actions are disabled until a row is selected, and "Mark as shipped" also when the selected rows are already shipped. The number in the button says how many orders the action touches.
- **The selection stays on rows you cannot see.** It must not happen: the page deselects the hidden rows when the filter changes. If your version does not, an action could touch invisible orders.
- **The detail stays open on a deleted order.** The panel must look up the order in the current list, not keep a copy. If you keep a copy, the screen shows data that no longer exists.
- **The table sorts, but the screen reader does not say so.** Check that the header has `aria-sort`: `Table` sets it on its own when the user uses the header button. If the page changes the order by itself, the state must be updated by hand.
- **The screen reader repeats the count at every letter.** The status region updates at every key. The search announcement starts after a pause in typing, with a timer that the next key cancels.
- **The filter hides everything and the user does not understand why.** The "No results" state is missing, or the hint text that explains the empty filter.
- **The focus gets lost after the confirmation.** When the confirmation card disappears, the focus goes back to the `body`. In the example, after the deletion the focus goes to the "List" heading, and "Cancel" brings the focus back to the button that opened the confirmation. The same applies to every action that makes its own button disappear or disables it: "Remove filters" disappears with the empty card, "Close details" with the panel content, and "Mark as shipped" becomes disabled as soon as it has finished. A button that becomes disabled while it has the focus loses it just like one that disappears.
- **On a phone I tap a customer and nothing happens.** The detail opened below the list, off screen. Move the focus to the panel when it opens.
- **In the dark theme the page has a different color from the cards.** The `body` does not have `bg-surface-default`: the background you see is the browser's default.
- **The confirmation card says "Delete 0 orders".** The selection changed while the card was open. Close the card when the selection empties.
- **`check:i18n` reports a missing key.** A new key must be written in all five languages, with the same variables. If it is missing in German, the compiler says so even before the check.
- **"1 orders deleted."** The sentence is built with a single key. Counts have two keys, `.one` and `.other`, and are written with `plural()`.
- **A page is missing from the build.** The entry in `rollupOptions.input` must list every HTML page. A new page without an entry works in development, but the build does not generate it and gives no errors: you notice only when you look for it in `dist-app/`.

## Review questions

The chapter is complete when:

- `npm run dev` opens `enterprise.html` without errors in the console;
- the text and status filters combined show the right rows, and the "No orders match the filters" card appears when there are none;
- the sorted header has `aria-sort="ascending"` or `"descending"`, and the other headers, including the selection column, do not have the attribute;
- "Select all" is indeterminate with some rows selected, and the bulk buttons show the right count;
- the confirmation receives the focus, and "Cancel" leaves the data as it was;
- after every action the focus is on an element of the page, never on the `body`: try "Remove filters", "Close details", and "Mark as shipped";
- the status region says how many orders remain after a filter;
- with `?theme=dark` the page background is `surface.default`, the same as the cards;
- with `?language=it&format=de-DE` the texts are in Italian and dates and amounts in German format;
- the Storybook Accessibility panel shows zero violations on the stories of the components used, that is `Button`, `Checkbox`, `Input`, `ComboBox`, `Card`, and `Table`;
- the `Checkbox` story reads in English, Italian, German, Spanish, and French, and in the dark theme; in `Table/WithSelection` the checkbox label and the caption are translated, while headers and data stay in English;
- `npm run check` finishes without errors, including `check:i18n`.

## Exercise

In the data of `enterprise.tsx` two orders have the same customer, Northwind Ltd. Sort by `Customer` and observe in what order the two remain: the `Table` sorting uses only the value of the column, so with equal values the starting order remains. Then sort first by `Total` and then by `Customer`: does the order of the two change? Explain why, by reading how `Table` keeps the sorting state.

As a smaller variant, make the order number column sortable again, with the selection in a separate column. To do so, `Column` must accept a column without a data key: write the proposal (rule 10) before changing the type, and say which key you would use.
