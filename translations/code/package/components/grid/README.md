# Grid

Column grid that adapts to the available space. It lays out identical elements, such as cards or tiles, in several columns that become one on narrow screens.

## When to use it

- To lay out elements of the same kind: product cards, dashboard tiles, previews.
- When you do not know in advance how many columns will fit: the grid works it out by itself.

Do not use it for a form or for data to compare row by row. A form stays in one column, as we saw in chapter 3. Data to compare needs a table: the `table` component.

## Anatomy

The classes have the `ds-` prefix: `.grid` would have the same name as the Tailwind utility that sets `display: grid`, and in an application with Tailwind the two rules would clash.

1. **Container** (`.ds-grid`): defines the columns and the space between the elements. If the elements are a series of the same kind, like a list of orders, use a `<ul>` with `role="list"`: the screen reader announces how many there are. The list styles are already reset, and that is why the explicit role is needed: Safari with VoiceOver removes the list role from a `<ul>` with `list-style: none`. The React component adds it by itself.
2. **Items** (`.ds-grid__item`): the direct children of the grid, `<li>` if the container is a list. They have `min-width: 0`, so a long text does not widen the column.
3. **Full-row item** (`.ds-grid__item--full`): for a heading or a message that must span all the columns.

## Behavior

- The columns have a minimum width, `--layout-column-min`, and share the free space. If the container is narrower than the minimum, the column shrinks with it instead of overflowing the edges.
- When there is not enough space for two columns, the grid switches to a single column. No breakpoint is needed.
- The space between the columns is `--space-md`, the same horizontally and vertically.

## States

The grid has no states. The elements inside have their own: a card stays a card, a button stays a button.

## Rules

- **Reading order.** The grid follows the order of the code: the first element is the first one read, as in chapter 3. Do not use CSS to visually reorder the elements differently from the code.
- **No fixed heights.** An element that grows with its content stays readable; a fixed height cuts the text when the font grows.
- **One heading per section.** A grid of cards sits inside a section with a heading, as in the example.
- **Sizes from the tokens.** The minimum width comes from `--layout-column-min`. Do not write `minmax(200px, ...)` in a page component.

## Example

```html
<ul class="ds-grid">
  <li class="ds-grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1042</h3>
      <p class="card__body">Delivery expected on Thursday.</p>
    </article>
  </li>
  <li class="ds-grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1043</h3>
      <p class="card__body">In preparation.</p>
    </article>
  </li>
</ul>
```

See `grid.html` for a grid of three cards and for a grid in a narrow container.

## Stories

The React `Grid` component has its stories in `src/ui/Grid.stories.tsx`: one per state and per number of columns, including the difficult cases. Open them with `npm run storybook`, in the `Components/Grid` group.
