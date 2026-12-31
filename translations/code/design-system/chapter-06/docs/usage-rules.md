# Design system usage rules

These rules apply to anyone who writes interfaces in this project, people or AI assistants. The same rules, in a concise form readable by the AI, are in `../../../CLAUDE.md`.

## General rules

1. **Tokens first.** Colors, spacing, fonts and radii come from `tokens/tokens.json` (from which the build generates `tokens/tokens.css` and `tokens/tokens.ts`). Do not write values like `#1f6f78`, `13px` or `Arial` directly in the components.
2. **Components first.** If a component exists (e.g. `button`), use it. Do not recreate it with a styled `div`.
3. **Variants, not new styles.** If you need a different look, choose an existing variant. Creating a new variant requires updating this documentation.
4. **Basic accessibility.** Every interactive element must be reachable by keyboard, have a visible focus and an accessible name.

## Cases to avoid

| Avoid | Use instead |
|---|---|
| `style="color: #1f6f78"` | `class="button button--primary"` or a semantic variable such as `var(--color-action-primary)` |
| `color: var(--color-brand-600)` in a component | `color: var(--color-action-primary)`: the primitive changes the value, the semantic one says what it is for |
| `<div onclick="...">` as a button | `<button type="button">` |
| `font-size: 15px` | `var(--font-size-md)` |
| Several `primary` buttons on the same screen | One `primary` and the others `secondary` |
| A "Click here" or "OK" button | Text that describes the action: "Save", "Send" |
| Removing `outline` on focus | Keeping the focus visible |

## How to change the design system

- Add or change a token only in `tokens/tokens.json`, then regenerate with `npm run build:tokens` and verify with `npm run check`. Generated files are not edited by hand. A new color goes into the primitives first, then into the semantic token that uses it (see chapter 2).
- Update the component documentation if you change variants or states.
- Do not change an existing token without checking where it is used: the change spreads to the whole interface.

## Advanced components (chapter 4)

| Component | Use when | Do not use when | Mistake to avoid |
|---|---|---|---|
| `grid` | Identical items to lay out in columns, such as cards | Forms or data to compare row by row | Reordering the items with CSS instead of in the code |
| `combo-box` | Many known options, filtered while typing | Few options: use a `<select class="input">` | Moving the focus to the option instead of using `aria-activedescendant` |
| `table` | Data to compare row by row | Cards or page layout: use the grid | Headers written as `td`, or sorting without `aria-sort` |
