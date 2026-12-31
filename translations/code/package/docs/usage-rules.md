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
| `sidebar` | The main navigation of the application, always visible | Actions on the page (use `Button`) or subsections of a page | Marking the current page with color only: it needs `aria-current="page"` |
| `top-bar` | The header of the application: brand and session (Sign in, Sign out) | Page title or screen actions: they belong in the page | A Sign out button without text, with only an icon and no `aria-label` |

## Dates and time zones (chapters 12 and 13)

- An instant is saved in UTC (`IsoInstant`) and shown in the time zone of the user or of the event. The calendar day (`IsoDate`) and the local date and time (`LocalDateTime`) are not converted and are not shown in the time zone of the preferences.
- The time zone is saved as an IANA name in the form returned by `canonicalTimeZone`: `Europe/Rome`, not `+01:00`, `CET` or `europe/rome`.
- Every time shown declares its time zone: with `withTimeZone` if it belongs to another place, or once in the column or field label if it is the user's. For a distant place the long name (`timeZoneName(..., 'long')`) is clearer than the abbreviation, which is ambiguous and which a screen reader reads letter by letter.
- When two times in the same row fall on different days, the second one says so ("00:30 (+1)").
- A future appointment at a place is saved as a local time with its time zone, never as a UTC time alone. A recurrence is saved as a rule (day, time, time zone): `nextOccurrences`.
- No hand-written offset (`+01:00`), no `getTimezoneOffset` and no day in milliseconds (`86_400_000`): `npm run check:dates` reports them. An hour in milliseconds is allowed for a duration ("in two hours").
- "Tomorrow at the same time" is `sameTimeTomorrow`, never a sum of 24 hours: on the days the clocks change, a day lasts 23 or 25 hours.
- A field that accepts a local time declares the time zone in its label and checks `localTimeStatus` before saving it: a nonexistent time is reported, a repeated time is decided with `instantFromLocalTime(..., 'earlier' | 'later')`.
- A "today" filter or a deadline uses `dayRangeInTimeZone` and sends the server two instants, not a day.
- An export for a person writes the times in a single time zone, declared in the header; for a program it writes the instants in UTC with the `Z`.
- Scheduled technical jobs use UTC; those tied to the day of a place avoid the window between 01:00 and 03:00.
- Cases to avoid: the server time shown to the user, `new Date().getHours()` for a time that will be shown, `toISOString().slice(0, 10)` as a calendar day, a time zone abbreviation saved in the data.

## Texts and translations (chapter 10)

- No new interface text written directly in a component, a story or a page: use a key from `src/i18n/messages.ts`.
- Every key has a comment with the context: where the text appears, who reads it, how long it can be. The terms with a fixed translation and the tone of each language are in `src/i18n/glossary.md`.
- Not yet converted, and therefore still in English only: the stories of `Card`, `Grid`, `Table` and `ComboBox`, the internal texts of `ComboBox` ("No results.", "Remove …", "… selected") and `example-app/main.tsx` (`example-app/enterprise.tsx` already uses the keys).
- Keys are named by role (`action.save`, `field.emailError`), not by content.
- Every key exists in English, Italian, German, Spanish and French, with the same variables. `npm run check:i18n` verifies it.
- Plurals are written with `plural()` from `useTranslator()`, never with an `if` on the number. Dates, numbers and currencies are formatted with `useFormatters()`, in the format the user chose and not in the language of the texts: see the section on formats (rule 17).
- The layout is designed for the longest text among the supported languages: no fixed widths for labels.
- Cases to avoid: concatenating sentences with variables (`'You have ' + n + ' orders'`), writing a sentence in two parts, fixing the language of a sort (`localeCompare(…, 'it')`).

## Themes and brands (chapter 14)

- A component has no colors tied to a theme: it uses only the semantic roles. The dark theme and brand 2 change the values of the roles, not the component code.
- The dark theme is turned on with `data-theme="dark"` on an element or on one of its ancestors; brand 2 with `data-brand="brand-2"`. Do not write conditions on the theme in the code.
- A text color must pass 4.5 to 1 in the theme where it appears. On the dark theme's `surface.default`, the red of `danger 600` does not pass as text: error text uses `text.danger`, which in the dark theme is `danger 400`.
- A brand replaces only `action.primary`, `action.primaryHover` and `focus`: spacing, fonts, radii and behavior stay those of the design system. In the dark theme the focus stays the theme's, because the theme wins over the brand, even when `data-brand` is on an element inside the one with `data-theme`.
- The attribute changes the variables, it does not paint the background: the container that receives `data-theme` must use `surface.default` as its background and `text.default` as its text color.
- The light theme is the starting value: `:root` declares only `color-scheme: light`, and there is no `[data-theme="light"]` block that restores its values. Inside a dark container you cannot go back to light.
- In the dark theme `surface.subtle` is `neutral.800`, one step below `border.default` (`neutral.700`): this way a border on top of a subtle surface is visible, and the border of the read-only field gives 3.07 to 1. Two roles that overlap do not take the same primitive.
- Known limits of the dark theme: the shape of the primary and danger buttons against the background is close to or below 3 to 1, and relies on the text. The fix needs a new primitive: it is an open proposal, not a value to change on the fly.
- With Tailwind the `dark:` variant is not used: the `npm run lint:css` check reports it.
