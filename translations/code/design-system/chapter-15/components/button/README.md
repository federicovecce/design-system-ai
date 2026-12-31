# Button

Button for user actions. It is the first component of the example design system.

## When to use it

- To perform an action (save, submit, confirm, cancel).
- Do not use it to navigate to another page: use a link (`<a>`) for that. If the link must look like a button, use `<a class="button button--...">`: the element stays a link.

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
- **Disabled** (`disabled` or `aria-disabled="true"`): muted colors. With `disabled` the button cannot be pressed or reached with Tab. With `aria-disabled="true"` it stays reachable, so the screen reader announces it, but the action must be blocked in the JavaScript code: the attribute alone does not prevent the click.

## Rules

- Always use the base class `button` together with a variant.
- Do not set colors, fonts or spacing inline: use the variables in `../../tokens/tokens.css`.
- The text must say what happens ("Save", "Delete"), not "OK" or "Click here".
- An icon-only button must have `aria-label`.
- Always write `type`: `type="button"` for actions, `type="submit"` to submit a form. Without `type`, a button inside a form submits it.
- `className` is for positioning in the page (margins, alignment in a grid), not for appearance. The component's CSS is not in a `@layer`, so it wins over Tailwind utilities: a class that changes color or spacing has no effect, and that is intended. A different appearance needs a variant, to be requested.

## Example

```html
<button class="button button--primary" type="button">Save</button>
```

See `button.html` for all the variants and states.

## Stories

The React `Button` component has its stories in `src/ui/Button.stories.tsx`: one per variant and per state, including the difficult cases. Open them with `npm run storybook`, in the `Components/Button` group.

In the themes: `VariantsLightTheme` and `VariantsDarkTheme` show the three variants in the two themes; `PrimaryBrandTwo` shows the primary button in brand 2.
