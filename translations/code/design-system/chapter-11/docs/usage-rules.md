# Design system usage rules

These rules apply to anyone who writes interfaces in this project, people or AI assistants. The same rules, in a concise form readable by the AI, are in `../../../CLAUDE.md`.

## General rules

1. **Tokens first.** Colors, spacing, fonts and radii come from `tokens/tokens.json` (from which the build generates `tokens/tokens.css`, `tokens/tokens.ts` and the Tailwind theme `tokens/theme.css`). Do not write values like `#1f6f78`, `13px` or `Arial` directly in the components.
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
| `new Intl.NumberFormat('it-IT', …)` in a component or a page | `useFormatters()` from `src/i18n`: the format comes from the preferences context |
| `parseFloat('1.234,5')` or `new Date(text)` on a typed field | `parseNumber(text, region)` and `parseDate(text, region)` from `src/i18n/formats.ts` |
| An amount saved as `"€1,120.00"` | The number `1120` and the currency `EUR`: the context writes the format |

## How to change the design system

- Add or change a token only in `tokens/tokens.json`, then regenerate with `npm run build:tokens` and verify with `npm run check`. Generated files are not edited by hand. A new color goes into the primitives first, then into the semantic token that uses it (see chapter 2).
- Update the component documentation if you change variants or states.
- Do not change an existing token without checking where it is used: the change spreads to the whole interface.

## Tailwind (chapter 7)

Utilities are for the page layout: margins, columns, alignment. Anything with states and variants stays a component.

| Avoid | Use instead |
|---|---|
| `bg-[#1f6f78]`, `p-[13px]` | `bg-action-primary`, `p-md`: the value follows the token |
| `p-4`, `gap-2`, `w-8` | `p-md`, `gap-sm`: the theme only has the token names |
| `bg-blue-500`, `shadow-sm`, `font-bold` | Only the theme utilities: the others do not compile, and the element is left without style |
| A button written with twenty utilities | `button button--primary` |
| `p-md` on a `.button` to change its padding | A component variant: the component CSS beats the utilities |
| `var(--spacing-md)` in a component's CSS | `var(--space-md)`: the theme names (`--spacing-*`, `--text-*`, `--leading-*`) exist only where Tailwind is loaded |
| `max-w-md`, `w-sm` and the like for a width | `max-w-(--container-md)`: with our theme `max-w-md` takes the `md` spacing, 16px |

The check is `npm run lint:css`.

## Advanced components (chapter 4)

| Component | Use when | Do not use when | Mistake to avoid |
|---|---|---|---|
| `grid` | Identical items to lay out in columns, such as cards | Forms or data to compare row by row | Reordering the items with CSS instead of in the code |
| `combo-box` | Many known options, filtered while typing | Few options: use a `<select class="input">` | Moving the focus to the option instead of using `aria-activedescendant` |
| `table` | Data to compare row by row | Cards or page layout: use the grid | Headers written as `td`, or sorting without `aria-sort` |

## Texts and translations (chapter 10)

- No new interface text written directly in a component, a story or a page: use a key from `src/i18n/messages.ts`.
- Every key has a comment with the context: where the text appears, who reads it, how long it can be. The terms with a fixed translation and the tone of each language are in `src/i18n/glossary.md`.
- Not yet converted, and therefore still in English only: the stories of `Card`, `Grid`, `Table` and `ComboBox`, the internal texts of `ComboBox` ("No results.", "Remove …", "… selected") and `example-app/`.
- Keys are named by role (`action.save`, `field.emailError`), not by content.
- Every key exists in English, Italian, German, Spanish and French, with the same variables. `npm run check:i18n` verifies it.
- Dates, numbers, currencies and plurals are formatted with `Intl` and the current language, never by hand.
- The layout is designed for the longest text among the supported languages: no fixed widths for labels.
- Cases to avoid: concatenating sentences with variables (`'You have ' + n + ' orders'`), writing a sentence in two parts, fixing the language of a sort (`localeCompare(…, 'it')`).
