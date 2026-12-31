# Changelog

One entry per version, written for those who use the package. The "To do in applications" section says what those who upgrade must do, even when the answer is "nothing".

## 1.1.0

The components that the screens of a whole application were missing: paged lists, waits, outcomes, destructive confirmations, navigation and header.

### Added
- `Pagination` component, for paged lists.
- `Loading` component, the placeholder for screens waiting for data.
- `Notice` component, with the `info` and `error` tones, for the outcome of an action and for the loading error. The text is optional: the page keeps the notice always present, empty, and gives it the text when the outcome arrives, so the screen reader reads it.
- `danger` tone for `Card`: the confirmation of a destructive action, in the page. The border uses the `border.danger` role; the button that performs the action is `danger`.
- `Sidebar` component, the main navigation: a `nav` with real links, the item of the current page with `aria-current="page"`, and `onNavigate` to change page with the application's router.
- `TopBar` component, the header: the brand (logo and name, provided by the application) as a link to the home page, and the session area with avatar, user's name and Sign out, or Sign in.
- New text keys: `pagination.*`, `loading.text`, `navigation.main`, `session.area`, `session.signIn`, `session.signOut`, and `list.deleteFailed` for the error example of the notice.

### Changed
- No property of the existing components changes. Those who do not pass `tone` to `Card` see the same card as before.

### Fixed
- `Table`: `aria-sort` only on the sorted column, as ARIA requires. Before, the other columns had `aria-sort="none"`.
- `DateText` with `kind="local"`: a time that falls in the daylight saving gap in the browser's time zone is shown as written, with the new `localDateTime` formatter. Before, 02:30 became 03:30.
- `ComboBox`: hovering with the mouse highlights the option, like the arrow keys.
- Light theme: `color-scheme: light`, so native controls stay light even with a dark operating system.

### To do in applications
- Nothing. The components and the tone are new: applications that do not use them do not change.

## 1.0.0

First published version. It contains `Button`, `Input`, `Checkbox`, `Card`, `Grid`, `Table`, `ComboBox`, `DateText`, the date types and functions (`src/date/iso.ts`) and the time zone ones (`src/date/timezones.ts`), the language and format providers, and the style sheets of the tokens and of the components. The classes of `Grid` and `Table` have the `ds-` prefix (`.ds-grid`, `.ds-table`), because `.grid` and `.table` are also Tailwind utilities. The package is ESM only, for client applications with a bundler; Tailwind is an optional peer dependency, for those who use `theme.css`.
