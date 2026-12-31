# Combo box

Text field with a list of suggestions that is filtered while the user types. It is useful when the user can type a value, but usually chooses among many known options: a country, a city, a language, a product.

## When to use it

- For a long list, for example more than seven or eight items, where a dropdown menu forces scrolling.
- When the user already knows the value, or its first letters.
- To choose several values from a long list, with multiple mode.

Do not use it for a choice among a few options, like yes or no or three shipping types: those need a dropdown menu (`<select class="input">`, described in the `input` README) or radio buttons, which the system does not have yet.

## Anatomy

1. **Label** (`.field__label`): as in the text field, always visible.
2. **Field** (`.combo-box__input`): a field with `role="combobox"`. It reuses the style of `.input`.
3. **List** (`.combo-box__list`): a `ul` with `role="listbox"`, hidden with `hidden` when not needed.
4. **Options** (`.combo-box__option`): the `li` elements with `role="option"`, one per suggestion.
5. **No-results message** (`.combo-box__empty`, optional): a paragraph with `role="status"`, always present and empty. The text to show is in `data-message`: the script inserts it when no option matches and removes it when a suggestion comes back. Do not hide it with `hidden`: many screen readers do not announce a region that appears suddenly.
6. **Chips** (`.combo-box__chips`, multiple mode only): the choices made, each with a button to remove it and a hidden field with the field's name, so the form sends all the choices.
7. **Error message** (`.field__message--error`, optional): in the `.field`, hidden until submission fails.

## Modes

| Mode | How to enable it | Enter | Choices |
|---|---|---|---|
| Single | default | chooses and closes the list | a single value in the field |
| Multiple | `data-multiple` on the `.combo-box` container | adds or removes the choice, the list stays open | chips below the field, sent as hidden fields |

In both modes, `data-required` on the container makes the choice required.

In multiple mode the list has `aria-multiselectable="true"`. Every chosen option has `aria-selected="true"` and a visual check mark (`.combo-box__option--selected`), which is decorative: the state is conveyed by `aria-selected`.

## States

| State | How to get it | What you see |
|---|---|---|
| Closed | no typing, or Esc | only the field, `aria-expanded="false"` |
| Open | typing or down arrow | the list below the field, `aria-expanded="true"` |
| Highlighted option | arrow keys or mouse | `surface.subtle` background, bold text |
| Chosen | Enter or click | single: the field takes the value. Multiple: the chip appears |
| No results | the text matches no option | `data-message` text in `.combo-box__empty` |
| Error | form submitted with an invalid value | `aria-invalid="true"`, `border.danger` border, linked error message |

## Keyboard

The combo box must work without a mouse:

- **Down arrow**: opens the list if it is closed, then moves the highlight down.
- **Up arrow**: opens the list if it is closed, highlighting the last option; then moves the highlight up.
- **Enter**: chooses the highlighted option (or removes it, in multiple mode, where the highlight stays on the item). Without a highlight it does nothing, and in a form it leaves the normal submit behavior.
- **Esc**: closes the list without choosing. The typed text stays in the field.
- **Backspace**: on an empty field, in multiple mode, removes the last chip.
- **Tab**: leaves the field and closes the list, without choosing. The typed text stays in the field, and is checked on submit.

Home and End, Alt + arrows and first-letter search are not handled; the ARIA reference pattern lists them as optional.

The focus always stays on the field: the highlighted option is conveyed with `aria-activedescendant`. The remove button of a chip can be reached with Tab and has a name (`aria-label="Remove Italian"`).

## Error

A combo box with a required value reports the error like the text field, with three elements together:

- `aria-invalid="true"` on the field, which turns on the error border;
- a text message that says what to choose, for example "Choose a country from the list.";
- `aria-describedby` linking the message to the field.

The message appears when the user submits the form, not while typing: `combo-box.js` checks the value on submit, shows the message, sets `aria-invalid`, adds the message to `aria-describedby` and moves the focus to the field. The error disappears as soon as the user makes a valid choice. The message must be written in the `.field` with the `hidden` attribute. A value is valid if it matches an option in the list: typing free text that is not in the list is an error, not a choice. In multiple mode with `data-required`, the error appears if there is no choice.

The no-results message is different from the error: it does not say that the value is wrong, but that the list does not have that value. That is why it has `role="status"` and is not linked as an error.

## Rules

- **A visible label**, as for every field. The placeholder does not replace it.
- **The filter is case-insensitive**, and ignores spaces at the beginning and at the end.
- **A message if there are no results**: an empty list without an explanation looks broken.
- **A free value must be validated on submit**, with an error message as in chapter 3. `combo-box.js` does it: no second script is needed.
- **Prefer the native `select` when it is enough.** A hand-made combo box is one of the components on which screen readers behave most differently: test it with at least two (for example NVDA and VoiceOver).
- **Maximum height** from the `--layout-list-max` token: the list scrolls instead of covering the page.
- **In multiple mode, the choices are always visible** as chips, even after the list closes. Do not hide them behind a count.

## Example

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box">
    <input class="input combo-box__input" id="country" type="text" role="combobox"
           autocomplete="off" aria-autocomplete="list"
           aria-expanded="false" aria-controls="country-list">
    <ul class="combo-box__list" id="country-list" role="listbox" hidden>
      <li class="combo-box__option" id="country-it" role="option" aria-selected="false">Italy</li>
    </ul>
  </div>
</div>
```

See `combo-box.html` for the complete example: a single choice with an error, and a multiple selection with chips. The `combo-box.js` file handles the keyboard for both.

## Stories

The React `ComboBox` component has its stories in `src/ui/ComboBox.stories.tsx`: one per variant and per state, including the difficult cases. Open them with `npm run storybook`, in the `Components/ComboBox` group.
