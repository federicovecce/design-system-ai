# Notice

Message that stays in the page and says what happened. The screen reader announces it when the text changes.

## When to use it

- For the outcome of an action: "3 orders deleted."
- For an error that concerns the page, not a field: "The deletion failed."

Do not use it to ask for a decision: the confirmation is a `Card` in the page, as in chapter 15. Do not use it for the error of a field: `Input` shows that. It is not a temporary notification (toast): it does not disappear by itself.

## Tones

| Tone | Appearance | Role |
|---|---|---|
| `info` | normal border and text | `role="status"`: announced without interrupting |
| `error` | danger border and text | `role="alert"`: announced immediately |

## States

- **With text**: the visible message.
- **Empty** (`notice--empty`): the region stays in the page and takes up no space.

## Rules

- **The region always exists**, even empty: put it in the page from the start and change only the text. Do not write `{outcome && <Notice …>}`.
- **One region per tone.** Do not change the `tone` of a region that already has a text: the role changes too, and the announcement is not guaranteed.
- **The text arrives already translated**, with the right plural. The component has no texts of its own.
- **An error says what did not happen and what to do.**
- **Do not move the focus to the notice**: the region gets itself read.
- **Known limit.** Two identical texts in a row are not announced again.

## Stories

`src/ui/Notice.stories.tsx`: info, error, empty, dark theme. The texts are keys of `src/i18n/messages.ts`.
