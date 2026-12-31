# Example prompts

Prompts to use with an AI assistant that reads `CLAUDE.md` at the root of the repository. The reference to the design system is explicit: this way the result follows the rules instead of a generic value.

The paths in the prompts are relative to the active version of the design system, indicated in `CLAUDE.md`: `example-app/` is the `example-app/` folder of that version. A prompt that names a version folder becomes outdated at the next chapter, and `node ai/check-rules.mjs` reports it.

## Sign-in page

> Create a sign-in page in `example-app/`. Use the components from `src/` (`Input`, `Button` with the `primary` variant) for submitting. Colors, spacing and fonts only from the tokens in `tokens/`. Every text goes through a key in `src/i18n/messages.ts`, in English, Italian, German, Spanish and French. The keyboard focus must stay visible.

## Delete button

> Add a "Delete" button to the project card. It is a destructive action: use the `Button` component with the `danger` variant.

## Review of a component or a screen

<!-- TODO: English edition. The Italian original cites the book file of chapter 17 and its section on the review checklist; there is no English path for it yet. -->
> Review this component or this screen with the review checklist of chapter 17 of the book (the part for components or the one for screens). For each item write yes, no or not verifiable, and for each no the line of code and the rule of `CLAUDE.md` it does not respect. Do not modify anything, only the list. The items on the keyboard and the screen reader stay not verifiable: you cannot try them.

## Translation of a new key

> I added the key `action.archive` in English in `src/i18n/messages.ts`. Translate it into Italian, German, Spanish and French with the same role, without changing the variables. Use the terms and the tone of `src/i18n/glossary.md` and the comment above the key. If a product term is missing from the glossary, report it instead of inventing it. Then run `npm run check:i18n` from the folder of the active version and fix what it reports. Do not touch other files.

## New brand

> Add the brand `brand-3` in `tokens/tokens.json`. First propose the two primitives `color.brand3.600` and `color.brand3.700` with the values I give you, and wait for my confirmation. After confirmation add them with a `$description`, then create the `brands` entry `brand-3` that replaces only `semantic.color.action.primary`, `primaryHover` and `focus`, with references to the primitives. Do not modify the components or the generated files. Regenerate with `npm run build:tokens` and finish with `npm run check`. If white on primitive 600 does not reach 4.5 to 1, or 700 on white does not reach 3 to 1, stop and report it. Also compute the contrast of 600 on the background of the dark theme (`color.neutral.900`) and report it: below 3 to 1 the button is recognized only by its text, and I need to know before accepting the brand.

## Appointments between offices in different time zones

> Create an appointments screen in `example-app/`, using the components from `src/` and the functions of `src/date/timezones.ts`. Every appointment has a local time with the time zone of the place (for example `2026-05-10T09:00` with `Europe/Rome`), from which the UTC instant is computed with `instantFromLocalTime`, or a weekly recurrence as a local rule (day, time, time zone). The time zones that come from the data go through `canonicalTimeZone`. Show the time in the time zone of the place with `DateText` and `withTimeZone`, and the user's time in parentheses. The "tomorrow at the same time" reminder uses `sameTimeTomorrow`, never a sum of 24 hours. The design system does not yet have a field for entering a time with its time zone, nor a time zone selector: do not create them, propose the contract to me (time zone in the label, `localTimeStatus` before saving, an error for the time that does not exist on the day of the clock change, a choice for the repeated time) and wait for my confirmation. Do not write offsets such as `+01:00` and do not use `getTimezoneOffset`. Every text goes through a key in `src/i18n/messages.ts`, in English, Italian, German, Spanish and French. Then run `npm run check` from the folder of the active version and fix what it reports.

## List screen with filters and bulk actions

> Create an order list screen in `example-app/`, like `enterprise.tsx`, following the pattern of `docs/enterprise-screens.md`. Data: number, customer, status, date, total. Filters: search by customer or number, and multiple-choice status. Sorting on the data columns, with `aria-sort` (the selection column is not sorted). Main action: "Mark as shipped" on the selected rows. Selection: a checkbox for every row and "select all" in the column header, with `sortable: false`. Destructive action: "Delete selected", with a confirmation card. States: full and no results. Focus and announcements: the detail receives the focus when it opens; every action that makes its own button disappear or disables it says where the focus goes; a `role="status"` region announces the outcome of the actions and of the filters. Every text goes through a key in `src/i18n/messages.ts`, in English, Italian, German, Spanish and French, and the counts use the plural. The date is an `IsoDate` shown with the `DateText` component, the amounts go through `useFormatters`: no `Intl` in the page. Colors, spacing and fonts only from the tokens. Use only the components from `src/`. If a component is missing, tell me and do not create it.

## Table with amounts and dates in the user's format

> Add to the orders table in `example-app/main.tsx` the "Delivery" column, with one date per row. Amounts and dates follow the user's preferences: use `useFormatters()` from `src/i18n` for `amount` and `date`, and do not write `Intl` or language codes such as `'it-IT'`. The value of the data stays a number or a date, not a formatted text. If the date is within six days, show the relative time with `relativeTime`. Sort the column by date with `compare`. If a typed field contains a number or a date, read it with `parseNumber` or `parseDate`, and reject the value if it cannot be read. After the changes run `npm run check:formats` from the folder of the active version.

## Form with a due date

> Create in `example-app/` the file `invoice.tsx`, with a "new invoice" form that for now has a single field: "due date". The form does not exist yet: do not look for it in `main.tsx` and do not modify `main.tsx`. In the data the value is an `IsoDate` from `src/date/iso.ts`. The field is an `Input` from the components of `src/`, with label and error message linked, and it accepts the date in the format of the user's region: read it with `parseDate` of `useFormatters()` and convert it with `isoDateFromDate`. Do not use `new Date(text)`, `toISOString()` or `valueAsDate`. If the date cannot be read (02/31/2026, or a two-digit year) show the message of the key `field.dateError`, with an example written by `dateForInput` (not by the short style, which has a two-digit year). The same example goes in the hint text of the field. The due date must fall at least three business days after today: compute the limit with `addBusinessDays` starting from `today()`. For the label and for the message of the limit add the keys in `src/i18n/messages.ts`, first in English with the comment, then in Italian, German, Spanish and French (formal form in German and French, as the glossary says). After the changes run `npm run check` from the folder of the active version and fix what it reports. Do not touch other files.
