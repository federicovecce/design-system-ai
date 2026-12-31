# Loading

Placeholder that says the screen is loading the data.

## When to use it

- In place of the content, while the data arrives from the server.

Do not use it for a short action on a button: there, the disabled button with the text of the action is enough. Do not use it for loading that does not end: after an error the screen shows `Notice` with the `error` tone.

## Anatomy

1. **Container** (`.loading`).
2. **Text** ("Loading…", key `loading.text`): a paragraph with `role="status"`, read by the screen reader.
3. **Bar** (`.loading__bar`): the graphic shape, hidden from the screen reader with `aria-hidden="true"`.

## States

Only one. The bar has no animation: those who ask for less motion in the system preferences see nothing move, and those who do not ask lose no information.

## Rules

- **The text is always there.** The bar alone says nothing to those who cannot see.
- **A screen has only one placeholder**, in place of the part that is loading, not one per row.
- **The component does not know when the data arrives.** The page decides, and removes it when it has the data or the error.

## Example

```tsx
{status === 'loading' ? <Loading /> : <Table … />}
```

## Stories

The React `Loading` component has its stories in `src/ui/Loading.stories.tsx`. Open them with `npm run storybook`, in the `Components/Loading` group.
