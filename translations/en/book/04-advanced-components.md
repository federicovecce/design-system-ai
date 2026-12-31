<!--
Level: intermediate
Dependencies: chapters 2 and 3
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 4: advanced components

**Level: intermediate.** By the end of this chapter, you will know how to build a grid, a combo box, and a data table, with their keyboard behavior and their status messages.

In chapter 3 we built the button, the field, and the card. They are simple components: they do one thing, and their behavior is clear at a glance. This chapter adds three that have more parts, more states, and a keyboard behavior that goes beyond the click:

- the **grid**, which lays out identical items in columns;
- the **combo box**, a field that suggests values as you type, with its error messages and its multi-select mode;
- the **data table**, for comparing values row by row.

The code is in `design-system/chapter-04/components/`. The components of chapter 3 do not change: the new ones reuse them.

## When a component becomes advanced

A component is advanced when it has one of these traits:

- **several parts that must stay in sync**, like the list and the field of the combo box, or the header and the cells of a table;
- **a keyboard behavior** beyond the click, like the arrow keys to move through a list;
- **a shape that depends on the available space**, like a grid that changes its number of columns, or a table that is wider than the screen.

Here the risk is higher than with the basic components. A half-written combo box can seem to work with the mouse and fail with the keyboard, and screen reader users do not notice until they try. A table without a caption or without `scope` looks correct to the eye and is confusing for someone reading it with a screen reader. This is why the chapter does not stop at showing the code: it explains the behavior the code must have, and how to verify it. For complex patterns like the combo box and the table, the reference for keyboard accessibility and for the roles the screen reader reads is the W3C WAI-ARIA Authoring Practices Guide (APG), `https://www.w3.org/WAI/ARIA/apg/`; the specifications are WAI-ARIA 1.2 (`https://www.w3.org/TR/wai-aria-1.2/`) and ARIA in HTML (`https://www.w3.org/TR/html-aria/`).

## The grid

A grid lays out identical items in columns. The typical case is a list of cards: orders, products, the tiles of a dashboard.

```html
<ul class="grid">
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1042</h3>
      <p class="card__body">Delivery expected on Thursday.</p>
    </article>
  </li>
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1043</h3>
      <p class="card__body">In preparation.</p>
    </article>
  </li>
</ul>
```

The grid is a list (`ul`), and each card sits in a list item (`li`). To the eye nothing changes, because the grid resets the list styles. For the screen reader a lot changes: it announces "list, 2 items", and the user knows at once how many orders there are and can jump from one to the next. If the items are not a series of the same kind, for example the mixed tiles of a dashboard, a `div` is fine too.

There is one exception to know: Safari with VoiceOver removes the list semantics from a `ul` without markers, that is, with `list-style: none`, exactly like the system's grid. To keep it, you write the role explicitly, `<ul class="grid" role="list">`. The active version and the package do this, and their React component `Grid` adds it on its own; the example in this chapter stays without it, to show the simplest form, like the component of chapter 8. We could not test this on VoiceOver: the behavior is documented, but checking it requires a Mac.

![The same grid of cards on a wide screen, with three columns side by side, and on a narrow screen, with a single column](images/04-01-grid-columns.svg)

*Figure 4.1: the grid changes its number of columns according to the space, without breakpoints.*

### How it adapts

The grid has no breakpoints written by hand. The columns have a minimum width, `--layout-column-min` (16 rem), and share the free space:

```css
grid-template-columns: repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr));
```

When there is not enough space for two columns, the grid switches to one column on its own. The `min(..., 100%)` function covers the last case: a container narrower than 16 rem. Without it, the column would stay 16 rem wide and overflow the edges; with `min`, it shrinks together with the container. `grid.html` has an example of a grid in a narrow container.

The token is in `rem`, unlike the spacing tokens in `px`. This is deliberate: if the user enlarges the browser's text, the minimum column width grows too, and the cards switch to one column before the text becomes unreadable.

This is better than a fixed breakpoint for two reasons. First, it works with any container width, not only with the screen width. A grid inside a narrow side column behaves correctly even if the screen is wide. Second, the rule lives in a token, so changing the minimum width happens in one place.

The gap between the columns is `--space-md`, the same horizontally and vertically. There is no separate gap for rows and columns: if one is needed, it is a variant to document.

### When not to use it

- **For a form.** The fields of a form stay in one column, as in chapter 3. A grid lays them out in several columns: the order in the code stays the same, but the eye has to zigzag from one column to the other, and it is easy to skip a field.
- **For data to compare.** If the user has to compare values row by row, you need a table: a grid of cards does not align values by category. The table comes later in this chapter.

### Grid rules

- **The order in the code is the reading order.** The grid is a visual container: if the CSS reorders the items differently from the code, the screen reader reads one order and the screen shows another. Do not reorder with `order`.
- **`min-width: 0` on the items.** Without this rule, a long text that does not wrap widens the column and breaks the grid. The `grid__item` class includes it.
- **No fixed heights.** A card 120 pixels high cuts the text as soon as the font grows. Let the item expand with its content.
- **One heading per section.** A grid sits inside a section with its heading. Someone navigating by headings must find it.
- **A full-row item, if needed.** `grid__item--full` spans all the columns: useful for a message like "No orders found" inside the grid.

## The combo box

A combo box is a text field that suggests values. The user types the first letters, a list filters itself, and they choose the right item. It is useful when the options are many and known: countries, cities, the products of a catalog.

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box">
    <input class="input combo-box__input" id="country" type="text" role="combobox"
           autocomplete="off" aria-autocomplete="list"
           aria-expanded="false" aria-controls="country-list">
    <ul class="combo-box__list" id="country-list" role="listbox"
        aria-label="Suggested countries" hidden>
      <li class="combo-box__option" id="country-it" role="option" aria-selected="false">Italy</li>
      <li class="combo-box__option" id="country-fr" role="option" aria-selected="false">France</li>
    </ul>
  </div>
</div>
```

The field is a `combobox`, the list is a `listbox`, and each suggestion is an `option`. They are three different roles, and each one has a precise job for screen reader users. The field has `aria-expanded` to say whether the list is open, and `aria-controls` to say which list it controls. The list has its own name, with `aria-label`, because some screen readers announce it when it opens.

### Before you build it: is a `select` enough?

A handmade combo box is the most delicate component in the system. The ARIA pattern it follows is standard, but screen readers interpret it in different ways: a behavior that is perfect with NVDA can be confusing with VoiceOver. Every change must be tested with at least two screen readers.

This is why the first question is always whether you really need it. For a choice among a few options, up to seven or eight, the native `select` is the best solution: it works everywhere, with the keyboard and with every screen reader, without a line of JavaScript. The system documents it in the input's README, as `<select class="input">`: it is the "minimal form" that chapter 3 talked about. The combo box is for when the options are so many that they have to be filtered by typing.

![A combo box with "I" typed in the field and three filtered suggestions, with Italy highlighted. On the right, the keys: down arrow, Enter, and Esc](images/04-02-combo-box-keyboard.svg)

*Figure 4.2: the combo box with the focus on the field and the option highlighted with the arrow keys.*

### The focus stays on the field

The most important point of the combo box is this: when the user moves the highlight with the arrow keys, the focus does not move. It stays on the field, where the user types. The highlighted option is communicated with `aria-activedescendant`, which tells the screen reader which option is active.

The reason is practical. If the focus moved to the option, the user could no longer type to narrow the list, and the field would lose its text at every arrow press. The model with the focus on the field is the one screen readers expect for comboboxes.

### The keyboard

| Key | What it does |
|---|---|
| Down arrow | opens the list if it is closed, then moves the highlight down |
| Up arrow | opens the list if it is closed, highlighting the last option; then moves the highlight up |
| Enter | chooses the highlighted option (or removes it, in multi-select). With no highlight it does nothing, and in a form it lets the normal submit go through |
| Esc | closes the list without choosing; the typed text stays in the field |
| Backspace | on an empty field, in multi-select, removes the last chip |
| Tab | leaves the field and closes the list, without choosing |

*Table 4.1: keyboard commands of the combo box.*

The behavior lives in `combo-box.js`: about 260 lines, comments included, with no dependencies. The file follows the rules of the table, plus one that sums them up: no key changes the value without an explicit choice.

The ARIA reference pattern also includes optional keys that the component does not handle: Home and End to go to the first and last option, Alt + down arrow to open the list without moving the highlight. They are listed at the top of the script as known limits: if they are ever needed, they get added there, not in a page.

The mouse has a behavior of its own. Hovering an option highlights it, like the arrow keys. The click uses `mousedown` and not `click`: this way the field does not lose the focus before the choice is registered, and the list does not close halfway through the gesture.

### The states

| State | How you get it | What you see |
|---|---|---|
| Closed | no typing, or Esc | only the field, `aria-expanded="false"` |
| Open | typing or down arrow | the list under the field, `aria-expanded="true"` |
| Highlighted option | arrow keys or mouse | `surface.subtle` background, bold text, a bar on the left in the `focus` color |
| Chosen | Enter or click | the field takes the value, `aria-selected="true"` |
| No results | the text matches no option | status message, see the next section |
| Error | invalid value on submit | `border.danger` border and linked message, see the next section |

*Table 4.2: states of the combo box.*

The highlight deserves a note. The `surface.subtle` background on white has a contrast of about 1.1:1: on its own it is barely visible. This is why the highlighted option also has bold text and a vertical bar in the focus color, which on white is about 7.8:1. Someone with low contrast sensitivity, or using a screen in the sun, still understands where they are.

### No results and error: two different messages

A combo box can show two messages, and confusing them is a common mistake.

**No results** means that the list does not contain what the user is looking for. It does not say the value is wrong, it says the search finds nothing. The message is a paragraph with `role="status"`, so the screen reader announces it while the user types, without moving the focus:

```html
<p class="combo-box__empty" role="status"
   data-message="No country found. Try the first letters."></p>
```

The paragraph is always in the page, but empty. The text is in `data-message`: the script inserts it when the list is open and no option matches, and removes it when at least one suggestion comes back. Empty, the paragraph takes up no space.

Why not hide it with `hidden` and show it when needed, as would seem natural? Because a `role="status"` region works like this: the screen reader keeps an eye on it, and announces the *changes to its text*. If the region itself appears suddenly, many screen readers were not watching it and stay silent. The general rule: a status region must exist before the message it announces.

**Error** means that the submitted value is not valid. Here you need the pattern of chapter 3: `aria-invalid="true"` on the field, a text message that says what to do, and `aria-describedby` linking the two:

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box" data-required>
    <input class="input combo-box__input" id="country" role="combobox" ...>
    ...
  </div>
  <p class="field__message field__message--error" id="country-error" hidden>
    Choose a country from the list.
  </p>
</div>
```

The error message appears when the user submits the form, not while they type. A value is valid if it matches an option of the list: typing free text that is not in the list is an error, not a choice. `data-required` on the container makes the choice mandatory.

`combo-box.js` does the check. On form submit, if the value is not valid, the script shows the message, sets `aria-invalid="true"`, adds the message to `aria-describedby`, and moves the focus to the field: it is the pattern of chapter 3, applied automatically. As soon as the user chooses a valid option, the error goes away, without waiting for a new submit. In the page you only need to write the message, hidden, inside the `.field`.

The reason the no-results message is not an error is practical. An error linked to the field is read when the user enters it. A status message is announced at once, while they type. If you swap them, the user hears "invalid" while they are still searching.

### Multi-select

Some combo boxes must accept several values: the languages spoken, the departments a person is assigned to, the categories of an item. For this the component has a multiple mode, turned on with the `data-multiple` attribute on the `.combo-box` container:

```html
<div class="combo-box" data-multiple>
  <input class="input combo-box__input" id="languages" role="combobox" ...>
  <ul class="combo-box__list" id="languages-list" role="listbox"
      aria-multiselectable="true" hidden>
    <li class="combo-box__option" id="language-it" role="option" aria-selected="true">Italian</li>
    <li class="combo-box__option" id="language-en" role="option" aria-selected="false">English</li>
  </ul>
  <p class="combo-box__empty" role="status" data-message="No language found."></p>
  <ul class="combo-box__chips" aria-label="Selected languages"></ul>
</div>
```

![Multi-select: a field with two chips, Italian and English, each with an X to remove it, and a list with the two choices marked by a check mark](images/04-03-multi-select.svg)

*Figure 4.3: in multiple mode the choices are chips under the field, and the list stays open.*

There are four differences from the single mode:

- **The list stays open after Enter.** Someone choosing several values should not have to reopen the list for every item. Enter adds the choice, or removes it if it was already there, and the highlight stays on the item: a second Enter undoes the choice just made.
- **The list declares `aria-multiselectable="true"`.** The screen reader announces that several items can be chosen, and each chosen option has `aria-selected="true"`.
- **The choices appear as chips.** Each chip is an item of the `.combo-box__chips` list, with the name of the choice and a button to remove it.
- **The form submits the choices.** The text field is only for filtering, and its content is not a choice. This is why the script moves the field's `name` to a hidden field for each chip: a form with three languages chosen sends `languages=Italian`, `languages=English`, `languages=French`. Without this step, the server would receive only the filter text, usually empty.

### The button to remove a choice

The remove button of a chip is a real `button` with a name:

```html
<button class="combo-box__chip-remove" type="button" aria-label="Remove Italian">×</button>
```

The `×` is not read, because the name is in `aria-label`. Without the name, the screen reader announces "button, ×", and the user does not know which choice it will remove. The button can be reached with Tab, and after the click the focus goes back to the field, so the user can keep typing.

The symbol is small, but the button is not: it measures at least 24 × 24 px, the size of touch targets seen in chapter 3. The CSS achieves this with `min-width` and `min-height` equal to `--space-lg`, without enlarging the X.

The choices are always visible, even when the list closes. Do not hide them behind a count like "3 languages": the user must be able to see which ones they are, and remove one without opening anything.

### Common mistakes

**A `datalist` instead of the combo box.** A field with a `datalist` looks like a combo box for free, but it behaves differently on every browser and every system, and its appearance cannot be adapted to the tokens. For a few options use a `select`; for a long list to filter, the combo box.

**The list that stays open.** A combo box that closes only with a click outside leaves the list open when the user leaves with Tab, on top of the content they are trying to read. The list also closes when the focus leaves the component.

**Multiple choices that never reach the server.** Chips are text, not fields. Without a hidden field for each choice, the form sends only the filter text.

**The focus that jumps to the option.** It is the worst choice: the user can no longer type, and the screen reader changes context at every arrow press. Use `aria-activedescendant`.

**The click without the keyboard.** A combo box that works only with the mouse is not accessible. Always check with the arrow keys, Enter, and Esc.

**A list without `role="listbox"`.** A `ul` of clickable `li` items is a list for the screen reader, not a list to choose from. The roles must be declared.

**A `div` instead of the field.** A contenteditable `div` is not a text field for the screen reader or for forms. Use an `input`.

**No-results or error messages without a role.** A paragraph that appears under the field, without `role="status"` or without `aria-describedby`, is not announced. Screen reader users do not know the search is empty. And a status region hidden with `hidden` and then shown is often not announced either: it must already be there, empty.

**Chips without a named button.** A chip with an X that has no `aria-label` is a button without a name.

## The data table

A table is for comparing values of the same kind, row by row: orders, transactions, products with price and availability. In the form used in this chapter, the only control is column sorting: the other interactions, like row selection, come later.

```html
<div class="table-wrap" tabindex="0" role="region" aria-labelledby="orders-caption">
  <table class="table">
    <caption id="orders-caption" class="table__caption">Orders this month</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending">
          <button class="table__sort" type="button">Order <span class="table__sort-mark" aria-hidden="true">▲</span></button>
        </th>
        <th scope="col">Customer</th>
        <th scope="col" class="table__cell--num">Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">1042</th>
        <td>Northwind Ltd</td>
        <td class="table__cell--num">249,00 €</td>
      </tr>
    </tbody>
  </table>
</div>
```

![Anatomy of a table: caption on top, headers with a sort arrow, Total column aligned to the right](images/04-04-data-table.svg)

*Figure 4.4: the parts of a data table, from the caption to the numeric column.*

### The parts

1. **Container** (`.table-wrap`): it scrolls the table horizontally on narrow screens, instead of pushing the whole layout out. It is focusable (`tabindex="0"`) and has a name (`aria-labelledby`), so the keyboard can scroll it and the screen reader announces it with its caption.
2. **Caption** (`caption`): it says what the table contains. It must always be there: screen reader users find it in the list of tables and know what it is about.
3. **Column headers** (`th scope="col"`): one per column. The `scope` tells the screen reader which column each cell belongs to, even when the user moves from one cell to another.
4. **Row header** (`th scope="row"`): only on the first column, when it identifies the row, like the order number.
5. **Numeric column** (`.table__cell--num`): aligned to the right, with equal-width digits (`tabular-nums`), so the digits can be compared at a glance.

### Sorting

A sortable column has a button inside its header (`.table__sort`). The `th` declares the state with `aria-sort`:

| Value | Meaning |
|---|---|
| `ascending` | sorted in ascending order |
| `descending` | sorted in descending order |
| `none`, or no attribute | not sorted right now |

*Table 4.3: values of `aria-sort` in a sortable column.*

Only one column is sorted at a time: when the user chooses another, `aria-sort` is removed from the previous one. The ▲ or ▼ sign is decorative: the state is in `aria-sort`, not in the symbol.

The component does not contain the sorting logic: that is page code, because it depends on the data. Sorting text, numbers in Italian format like "1.120,00 €", or dates requires different rules, and with a lot of data the server does the sorting. In `table.html` you find an example of this code, about forty lines inside the page: it sorts the rows, updates `aria-sort` and the symbol. It is an example to adapt, not part of the component.

Do not sort by changing only the appearance, without `aria-sort`: the screen reader would not know how the rows are sorted, and the user would have no way to find out.

### When not to use it

- **To lay out cards or tiles.** Those are items with a structure of their own: they need the grid.
- **To lay out a page.** A table is for reading data. Using it to align layout elements confuses the screen reader, which announces it as a data table.
- **For a form.** A form with labels and fields is not a table, even if it looks like one.

### When the table is not enough

The table in this chapter is for reading and sorting. The needs that go beyond it, one per line:

- **row selection**, with a checkbox for each row and one for all: chapter 15;
- **sticky header** while scrolling: a `position: sticky` on the headers, which the component does not have;
- **density**, that is, shorter rows to see more data: chapter 14 explains why the system does not have it yet;
- **pagination**: chapter 15 and Appendix C; with thousands of rows loaded a few at a time (virtualization), the table declares the total with `aria-rowcount` and the position of each row with `aria-rowindex`;
- **arrow-key navigation** from one cell to another: it requires a different role, as explained in the next paragraph;
- **empty and loading states**: chapter 15 and Appendix C.

The criterion for choosing: `table` for reading data, even with a button or a checkbox in some cells. The `grid` role (not to be confused with the system's grid of cards) is only for when the cells are interactive and you move between them with the arrow keys, as in a spreadsheet. Then it is a new component, with its own keyboard and its own README: you propose it, you do not get it by adding an attribute to the table.

### Table rules

- **Every table has a caption** (`caption`), and the container has a name.
- **Headers are `th`**, with `scope`. A bold `td` is not a header for the screen reader.
- **Numbers are aligned to the right** with `.table__cell--num`, and in the same unit: do not mix euros and percentages in the same column.
- **No merged cells** (`colspan`, `rowspan`) in data tables. They make it hard to follow a column with the screen reader. If you need them, the table probably has to be split.
- **Rows do not change color on mouse hover.** It is a choice of the system, like the absence of hover on the field in chapter 3: fewer states, fewer combinations to verify. In very wide tables, highlighting the row helps the eye follow it; if needed, it becomes a documented variant, not a rule added in a page.

### Common mistakes

**The table without a caption.** A table with only columns and values looks clear, but the screen reader does not know what it is about. Always add the `caption`.

**Headers that are `td`.** To the eye the result is identical, but the screen reader does not associate the values with the columns.

**The arrow as the only sorting signal.** A symbol without `aria-sort` tells sighted users what is sorted, but not screen reader users.

**The table that pushes the page out.** Without a scrolling `.table-wrap`, a wide table widens the whole page on a phone.

## Together: components inside a grid

A component is rarely alone. A grid can contain several cards, and each card can have a field or a table. Two things to verify.

First: the combo box list must not be clipped by the card. This is why the list is absolutely positioned and the field's container has `position: relative`: the list rises above the other cards, instead of pushing the content.

Second: a table inside a card must scroll within its container. The `.table-wrap` has `overflow-x: auto`, so a wide table scrolls inside the card without widening it.

The two rules together have a consequence: a combo box must not go inside a table. A scrolling container clips everything that goes beyond its edges, including the list of suggestions, which would stay half hidden. If a row must be editable, the editing happens outside the table, for example in a form underneath, or in a detail page.

This is a limit of this component, not a rule of the web. A list shown with the `popover` attribute rises into the *top layer*, a level above the page that no container clips, and CSS *anchor positioning* attaches it to the field (`anchor-name`). The major browsers support it: `popover` since Chrome 114, Firefox 125, and Safari 17; `anchor-name` since Chrome 125, Firefox 147, and Safari 26 (verified in December 2026 on MDN data). The system's combo box does not use it: until it does, the rule stays.

## The repository after this chapter

```text
design-system/chapter-04/
├── tokens/
│   ├── tokens.json     # added layout.column.min and layout.list.max
│   └── tokens.css      # --layout-column-min and --layout-list-max
├── components/
│   ├── button/         # unchanged
│   ├── input/          # code unchanged, README with the native select
│   ├── card/           # unchanged
│   ├── grid/           # responsive columns, no breakpoints, also as a list
│   ├── combo-box/      # field with a filterable list, messages, validation, multi-select
│   └── table/          # data table, with sortable headers
└── docs/
    └── usage-rules.md  # one line for each advanced component
```

The two new tokens are the first ones in `rem`. Spacing stays in `px`, because it is the distance between elements already known; layout measures, instead, must grow when the user enlarges the browser's text. Appendix A covers the difference.

The `CLAUDE.md` points to `chapter-04`. The versions of the previous chapters stay as they are.

## Try it: the keyboard without a mouse

Open `design-system/chapter-04/components/combo-box/combo-box.html` in the browser. Do not touch the mouse.

1. Press Tab until you reach the "Country of residence" field. The focus outline must be visible.
2. Without typing anything, press Tab until you reach the "Save" button (you first pass through the "Languages spoken" field, which is valid and does not block the submit, and through the × button of "Italian") and press Enter. The form is not submitted: the focus goes back to the field, the border turns red, and "Choose a country from the list." appears.
3. Press the down arrow: the list opens and Italy is highlighted, with the bar on the left.
4. Press the down arrow again: France is highlighted. The up arrow brings you back to Italy.
5. Press Enter: the field takes "Italy", the list closes, and the error goes away.
6. Reopen with the down arrow, then press Esc: the list closes and the field stays "Italy".
7. Delete the text and type "fra": the list shows only France.
8. Delete again and type "xyz": the message "No country found" appears.
9. Press Tab: the focus moves to the next field, and the list closes.

Now you are in the "Languages spoken" field, which is in multiple mode. Italian is already chosen, and appears as a chip.

10. Press the down arrow twice, to "English", then Enter: the item is added as a chip, the list stays open, and "English" stays highlighted.
11. Press Enter again: the "English" chip disappears.
12. With the field empty, press Backspace: the last chip, Italian, is removed.
13. Add two languages and press Tab: the focus moves to the × buttons of the chips. On each one the screen reader says "Remove" and the name of the language.

If a step does not work, check that `combo-box.js` is loaded (the last line of `combo-box.html`) and that the list has `role="listbox"`.

For the table, open `table.html` and press Tab: the container receives the focus, and you can scroll it with the arrow keys if it is wider than the screen. Press Tab again until you reach the "Total" button and press Enter: the rows are sorted by ascending total, the ▲ symbol moves to the Total column, and `aria-sort` moves with it. A second Enter reverses the order. With a screen reader, when you enter the header you hear "sorted ascending" or "descending".

## Frequently asked questions

**Shouldn't the grid use breakpoints, as people usually do?** Breakpoints work, but they require knowing in advance where the layout changes, and often every page defines its own. With `auto-fit` the grid reacts to the width of its container, which is what really matters.

**Why doesn't the combo box use the native `select` element?** The `select` is perfectly fine for a few options, and it is what the system recommends in that case, as `<select class="input">`. For long lists the native `select` does not let you type to filter: the user has to scroll through two hundred countries. That is where the combo box is useful, and the price is a component to verify with several screen readers.

**Is a multi-select combo box a different component?** No: it is the same combo box with `data-multiple`. The behavior of Enter, the closing of the list, and the presence of chips change, but the field, the filter, and the keyboard stay the same. For just two options, instead, you need checkboxes, which the system does not have yet.

**Why doesn't the table have automatic sorting?** Because sorting depends on the data: dates, numbers, text, and sometimes the server. The component provides the contract (`aria-sort`, the button in the header), and the page provides the logic. This way the same component works with local data and with data from the server. The example in `table.html` shows the logic for local data.

**Why does the combo box have its validation in the script, and the table does not?** Because the rule of the combo box does not depend on the data: a value is valid if it is one of those in the list, always. It is the same rule on every page, so it belongs in the component. The sorting of the table changes from one page to another, so it belongs in the page.

**Can an error message go in a tooltip?** No, for the same reasons as in chapter 3: the tooltip cannot be reached by keyboard and is not reliably read by the screen reader.

## Summary

- A component is advanced when it has several parts, a keyboard behavior, or a shape that depends on the space.
- The grid adapts on its own: the columns have a minimum width, not breakpoints written by hand, and they shrink in narrow containers. A series of identical items is a list. It does not replace a form or a table.
- Before a combo box, ask yourself whether a `select` is enough. If you need the combo box, it keeps the focus on the field and communicates the highlighted option with `aria-activedescendant`.
- The no-results message is a status, in a region that is always present, announced while the user types. The error is linked to the field, appears on submit, and goes away with a valid choice. They must not be confused.
- Multi-select is the same combo box with `data-multiple`: the list stays open, the choices are chips with a named button, and they reach the server as hidden fields.
- The table has a caption, `th` headers with `scope`, right-aligned numbers, and sorting declared with `aria-sort`.
- Every key has a precise effect, and none changes the value without an explicit choice.

## Common mistakes

The mistakes of each component are listed in its section: the combo box and the table have their own. Here are the ones that concern the three components together, and that the AI assistant makes most often when you ask it for "a page with a list".

**A grid with breakpoints.** The assistant writes three media queries to go from one to two to three columns. It works on the screen where it was tested, and breaks when the grid ends up in a side column. The system's grid has a minimum width per column and no breakpoints.

**Cards for data to compare.** Orders, amounts, and dates in a grid of cards look nice and are hard to compare: the eye has to look for the same value in different places. If the user compares rows, you need a table.

**A component rewritten in the page.** A "simplified" combo box written in the page loses the keyboard, the messages, and the validation. Use the system's combo box, with its script, or a `select` if the options are few.

**A visual order different from the code order.** `order` or `grid-row` move an item on the screen but not in the reading order: the screen reader and Tab follow the code.

**A fixed height to align the cards.** Cards in the same row look tidier, until the font grows or a translation is longer: then the text gets cut. The grid rules forbid it.

## Review questions

- [ ] The grid uses `--layout-column-min` and has no breakpoints written by hand.
- [ ] The grid does not overflow a narrow container.
- [ ] A grid of items of the same kind is a `ul` list.
- [ ] The grid does not reorder items with `order`.
- [ ] For a few options there is a `select`, not a combo box.
- [ ] The combo box has `role="combobox"` on the field and `role="listbox"` on the list.
- [ ] The arrow keys move the highlight with `aria-activedescendant`, without moving the focus.
- [ ] Enter chooses, Esc closes without choosing, Tab leaves and closes the list.
- [ ] The no-results message is `role="status"`, always present, and is not an error.
- [ ] The combo box error is linked with `aria-invalid` and `aria-describedby`, appears on submit, and goes away with a valid choice.
- [ ] In multi-select each chip has a remove button with `aria-label`, at least 24 × 24 px.
- [ ] In multi-select the form sends all the choices.
- [ ] The table has a `caption`, `th` headers with `scope`, and the container is focusable.
- [ ] Sorting is declared with `aria-sort`, not only with a symbol.
- [ ] The list scrolls beyond `--layout-list-max`.

## Exercise

Add to a form a combo box for "City" with a list of six cities, in single and required mode. The field must have a label, a message when there are no results, and an error message if the user submits the form without a valid city.

Use the `combo-box` and `input` classes, `data-required`, and `combo-box.js` as it is: the script already does the validation on submit, and you only have to write the message. If the behavior seems incomplete to you, propose it as a change to the component, and do not write a second script.

Then add a table with six cities and three columns (name, province, population). The population column must be numeric, with a sortable header. For the sorting, start from the example code in `table.html`: it is page code, so here you can adapt it. Check that "1.250.000" comes after "980.000" (the example code reads numbers in Italian format).

Finally, ask an AI assistant for the same two components, pointing it to the READMEs, and compare the result with the review checklist.

## Chapter sources

Addresses checked in December 2026. The full list, with the chapters that use each source, is in Appendix D.

- *WAI-ARIA 1.2* (W3C, 2023), `https://www.w3.org/TR/wai-aria-1.2/`.
- *ARIA in HTML* (W3C), `https://www.w3.org/TR/html-aria/`.
- *WAI-ARIA Authoring Practices Guide (APG)* (W3C WAI), `https://www.w3.org/WAI/ARIA/apg/`.
