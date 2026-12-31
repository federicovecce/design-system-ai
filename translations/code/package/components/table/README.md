# Table

Data table: rows and columns with a header, to compare values of the same kind.

## When to use it

- For data that the user must compare row by row: orders, transactions, products with price and availability.
- When every column has a precise meaning that is the same for all rows.

Do not use it to lay out elements that have a structure of their own, like cards: those need the grid. Do not use it for page layout: a table is for reading data, not for laying out a page.

## Anatomy

The classes have the `ds-` prefix: `.table` would have the same name as the Tailwind utility that sets `display: table`, and in an application with Tailwind the two rules would clash.

1. **Container** (`.ds-table-wrap`): scrolls the table horizontally on narrow screens. It is focusable (`tabindex="0"`) and has a name (`aria-labelledby`), so the keyboard can scroll it.
2. **Table** (`.ds-table`): the table itself.
3. **Title** (`caption`, with class `.ds-table__caption`): says what the table contains. It must always be present.
4. **Headers** (`th scope="col"`): one per column. The rows have the `th scope="row"` header only on the first column, when it identifies the row.
5. **Cells** (`td`): the values.
6. **Numeric column** (`.ds-table__cell--num`): right-aligned, with equal-width digits.

## Reflow on narrow screens

At 320 px wide the table does not wrap: it scrolls horizontally inside `.ds-table-wrap`. It is a declared exception to WCAG success criterion 1.4.10 (reflow), which allows tables and content that need two dimensions. The container stays focusable, so scrolling can be reached with the keyboard. Do not turn the table into cards without a new component with its own README.

## Sorting

A sortable column has a button inside its header (`.ds-table__sort`). The `th` declares the state with `aria-sort`:

| Value | Meaning |
|---|---|
| `ascending` | sorted ascending |
| `descending` | sorted descending |
| `none`, or attribute missing | not sorted now |

When the user activates the button, the page code sorts the rows and updates `aria-sort` on the chosen column and removes it from the others: only one column is sorted at a time. `table.html` contains an example of this code, written in the page and not in the component, because the logic depends on the data (texts, numbers, dates, or sorting done by the server). The ▲ or ▼ mark is decorative (`aria-hidden`): the state is conveyed by `aria-sort`. Do not sort with a script that only changes the appearance without changing `aria-sort`: the screen reader would not know how the rows are sorted.

### Non-sortable columns

The React `Table` component follows the same contract: `aria-sort` is only on the sorted column, and the other headers do not have the attribute. A column with `sortable: false` has no sort button and no `aria-sort`: its header shows `header` as it is. It is for a "select all" checkbox in the header of a selection column, or for a column that makes no sense to sort. The header can be a control only in this case: a control inside the sort button would be a nested control, which is not valid.

In the selection column each row has its own checkbox (`Checkbox`) in `render`, with the number as its label. The "select all" state is indeterminate when only some rows are chosen: the page computes it and passes it to the checkbox.

## States

The table has no interactive states, apart from sorting. The rows do not change color on hover: it is a choice of the system, to keep tables plain and with few states to check. In very wide tables highlighting the row helps follow it with the eye: if needed, it must be added as a documented variant, not in a page.

## Rules

- **Every table has a title** (`caption`). Screen reader users find it in the list of tables and know what it is about.
- **The headers are `th`**, with `scope`. A bold `td` is not a header for the screen reader.
- **Numbers are right-aligned** with `.ds-table__cell--num`, and in the same unit: do not mix euros and percentages in the same column.
- **No merged cells** (`colspan`, `rowspan`) in data tables: they make it hard to follow a column with the screen reader. If they are needed, the table should probably be split.
- **The container scrolls**, not the page: a wide table must not push the whole layout out.
- **No combo boxes or menus inside the table.** The container has `overflow-x: auto` and would clip the list of suggestions.

## Example

```html
<div class="ds-table-wrap" tabindex="0" role="region" aria-labelledby="orders-caption">
  <table class="ds-table">
    <caption id="orders-caption" class="ds-table__caption">Orders this month</caption>
    <thead>
      <tr>
        <th scope="col">Order</th>
        <th scope="col" class="ds-table__cell--num">Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">1042</th>
        <td class="ds-table__cell--num">249,00 €</td>
      </tr>
    </tbody>
  </table>
</div>
```

See `table.html` for the complete table, with a sortable header.

## Stories

The React `Table` component has its stories in `src/ui/Table.stories.tsx`: one per variant and per state, including the difficult cases, and the `WithSelection` story with the checkbox in the header. Open them with `npm run storybook`, in the `Components/Table` group.
