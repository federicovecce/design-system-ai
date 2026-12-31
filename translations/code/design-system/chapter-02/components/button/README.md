# Button

Button for user actions. It is the first component of the example design system.

## When to use it

- To perform an action (save, submit, confirm, cancel).
- Do not use it to navigate to another page: use a link (`<a>`) for that.

## Variants

| Class | Use |
|---|---|
| `button--primary` | Main action of the screen. Only one per screen, when possible. |
| `button--secondary` | Alternative or cancel action. |
| `button--danger` | Destructive and irreversible actions (delete, remove). |

## States

- **Default**: resting state.
- **Hover**: the background color changes slightly.
- **Keyboard focus** (`:focus-visible`): visible outline. Never remove it.
- **Disabled** (`disabled` or `aria-disabled="true"`): not clickable, muted colors.

## Rules

- Always use the base class `button` together with a variant.
- Do not set colors, fonts or spacing inline: use the variables in `../../tokens/tokens.css`.
- The text must say what happens ("Save", "Delete"), not "OK" or "Click here".
- An icon-only button must have `aria-label`.

## Example

```html
<button class="button button--primary" type="button">Save</button>
```

See `button.html` for all the variants and states.
