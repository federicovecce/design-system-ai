# Input

Text field with label and message. It is the second base component of the system, after the button.

## When to use it

- To ask the user for free text or a short value: email, name, code.
- Do not use it to choose among predefined options: that needs a dropdown menu (`<select class="input">`, described below) or radio buttons (not in the system yet).

## Anatomy

A field always has three parts, in this order:

1. **Label** (`.field__label`): says what must be entered. It is always visible.
2. **Field** (`.input`): where the user types.
3. **Message** (`.field__message`, optional): a hint, or an error (`.field__message--error`).

The three parts sit in a `.field` container.

## States

| State | How to get it | Appearance |
|---|---|---|
| Default | no attribute | `border.input` border, white background |
| Focus | keyboard or click, `:focus-visible` | `focus` outline, always visible |
| Error | `aria-invalid="true"` | `border.danger` border, message in `text.danger` |
| Read-only | `readonly` | `surface.subtle` background, text and border at full contrast |
| Disabled | `disabled` | `surface.subtle` background, muted text |

The component has no *hover* state: the field does not change appearance on hover. It is a choice: a color change on hover suggests a clickable element, and a field is not one.

## Rules

- **Every field has a visible label**, linked with `for` to the field's `id`. The placeholder does not replace the label: it disappears as soon as the user types, and screen reader users may not hear it.
- **An error has three elements:** `aria-invalid="true"` on the field, a text message, and the link between the two with `aria-describedby`. The border color alone is not enough.
- **The message says what to do**, not just that there is a problem: "The password must have at least 8 characters", not "Error".
- **The field border uses `border.input`**, which reaches 3:1 on white. Do not replace it with `border.default`, which is lighter and not enough to identify the field.
- **Every message is linked to the field** with `aria-describedby`, the hint too: this way the screen reader reads it when the user enters the field.
- **The right type and `autocomplete`.** `type="email"`, `type="tel"`, `autocomplete="email"`, `autocomplete="tel"`: the phone shows the right keyboard and the browser can fill in the field.
- **Read-only or disabled?** A value that the user must read or copy (a code, an order number) is `readonly`: it stays reachable and readable. `disabled` is for a field that cannot be used right now, and the reason must be written in the message.
- **Required fields.** If almost all fields are required, mark the optional ones with "(optional)" in the label; otherwise mark the required ones. Use the `required` attribute, and put `novalidate` on the form if you show your own messages instead of the browser's.
- **Dropdown menu: `<select class="input">`.** To choose among a few options (up to seven or eight) use the native `select` with the `input` class: same label, same messages, same states. For long lists to filter there is the combo box.
- **Do not remove the visible focus.**

## Example

```html
<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" name="email" type="email" autocomplete="email">
</div>
```

See `input.html` for the field in error and the disabled one.

## Stories

The React `Input` component has its stories in `src/ui/Input.stories.tsx`: one per variant and per state, including the difficult cases. Open them with `npm run storybook`, in the `Components/Input` group.

In the themes: `StatesLightTheme` and `StatesDarkTheme` show all the states of the field in the two themes.
