# Pagination

Chooses the page of a long list: "Previous", "Page 2 of 5", "Next".

## When to use it

- Below a table or a list split into pages.

Do not use it for a few elements: a list that fits in one page does not need pages. The component does not load the data: the page decides what to show, or what to ask the server for, in `onChange`.

## Anatomy

1. **Container** (`.pagination`): a `nav` element with an accessible name (`pagination.navigation`), so those who navigate by landmarks find it.
2. **Buttons** "Previous" and "Next": the `Button` component with the `secondary` variant.
3. **Status** (`.pagination__status`): "Page 2 of 5", with `aria-live="polite"`, read when the page changes.

## States

- **First page**: "Previous" disabled.
- **Last page**: "Next" disabled.
- **A single page**: both disabled. With zero pages the component still shows "Page 1 of 1".

## Rules

- **Pages start from 1**, as a person reads them.
- **The component does not keep the state.** The current page is kept by the page, preferably in the address, so it can be shared and the Back button works.
- **When the page changes, the focus stays on the button** that was pressed, or goes to the title of the list: the page decides, and always does it the same way.

## Example

```tsx
<Pagination page={page} totalPages={pages} onChange={setPage} />
```

## Stories

The React `Pagination` component has its stories in `src/ui/Pagination.stories.tsx`. Open them with `npm run storybook`, in the `Components/Pagination` group.
