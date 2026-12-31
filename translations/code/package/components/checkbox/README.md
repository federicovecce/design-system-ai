# Checkbox

Checkbox: chooses one or more independent options, or selects rows to take to a group action.

## When to use it

- For options that can be chosen together: include shipped orders, accept the terms.
- To select rows of a table or a list, and then apply a group action.
- For the header of a group that says "select all", with the indeterminate state when only some items are chosen.

Do not use it for a choice among several mutually exclusive options: that needs radio buttons. Do not use it to turn on or off a setting that takes effect immediately: that needs a switch, which the system does not have yet.

## Anatomy

1. **Label** (`label.checkbox`): wraps the field and the text. Clicking the text chooses the checkbox.
2. **Field** (`input.checkbox__input`): the native field, of type `checkbox`. It is hidden from the graphics, but stays in the tab order and in the accessibility tree.
3. **Box** (`.checkbox__box`): shows the state: empty, with the check mark, or with the bar for the indeterminate state.
4. **Text** (`.checkbox__text`): the visible label.

## States

| State | How to recognize it | Notes |
|---|---|---|
| Unchecked | empty box | starting state |
| Checked | filled box with the check mark | `checked` |
| Indeterminate | filled box with a bar | `indeterminate`, only for groups |
| Keyboard focus | outline on the box | `:focus-visible`, do not remove it |
| Disabled | gray box, muted text | `disabled`: cannot be reached with Tab |

## Rules

- **Every checkbox has a visible label.** The text says what is being chosen, not "Option 1". Without visible text the field cannot be recognized.
- **The indeterminate state must be set on the native field**, that is with the `indeterminate` property, not with an attribute. The component does it by itself when it receives the `indeterminate` prop.
- **"Select all" is indeterminate** when only some items are chosen. When it is checked or unchecked, the state is the real one, without indeterminate.
- **Do not add colors or sizes by hand.** The box uses the tokens `--color-action-primary`, `--color-border-input`, `--space-lg`.
- **The focus stays visible.** Do not hide the outline of the box.
- **`className` is for positioning**, not for appearance: it goes on the label that contains the checkbox, for margins or alignment. The component's CSS is not in a `@layer` and wins over Tailwind utilities: a class that changes colors or sizes has no effect.

## Example

```tsx
import { Checkbox } from '../src';

<Checkbox
  label="Include shipped orders"
  name="shipped"
  checked={includeShipped}
  onChange={(e) => setIncludeShipped(e.target.checked)}
/>
```

For a group with "select all": see the `GroupWithSelectAll` story.

## Stories

The React `Checkbox` component has its stories in `src/ui/Checkbox.stories.tsx`: one per state, the group with "select all" and all the states in the two themes. The labels of the stories are keys of `src/i18n/messages.ts`: they can be read in every language of the selector. Open them with `npm run storybook`, in the `Components/Checkbox` group.
