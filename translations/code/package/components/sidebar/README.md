# Sidebar

The main navigation of the application: a list of links to the sections, always visible, to the left of the content.

## When to use it

- For the main sections of an application: orders, customers, preferences.
- When the sections are few and the user often moves from one to another.

Do not use it for the actions on the page (those are buttons), nor for the subsections of a page.

## Anatomy

1. **Navigation** (`.sidebar`): a `nav` element with the name `navigation.main` ("Main navigation"), which the screen reader announces.
2. **List** (`.sidebar__list`): a `ul`, so the screen reader says how many items there are.
3. **Item** (`.sidebar__item`): a real link, with `href`. At least `--target-min` tall.

## States

- **Default**: `text.default` text on the `surface.subtle` background.
- **Hover**: `surface.default` background and underlined text.
- **Visible focus**: the `color.focus` outline, like the buttons.
- **Current**: the item of the current page has `aria-current="page"`, `surface.default` background, `semibold` text and a mark on the left in `action.primary`. The state does not rely on color alone: the weight of the text and the background change too.

## Use in React

```tsx
import { Sidebar } from '@federicovecce/design-system';

<Sidebar
  items={[
    { href: '/orders', label: t('list.title') },
    { href: '/preferences', label: t('menu.preferences') },
  ]}
  current="/orders"
  onNavigate={(href) => navigate(href)}
/>
```

- `items`: the sections, with the address and the label already translated.
- `current`: the `href` of the current section. If no item matches (for example on the page not found), no item is current.
- `onNavigate`: optional. If present, a plain click does not reload the page and the application changes page with its router. A click with Ctrl, Cmd, Shift or the middle button stays the browser's: it opens a new tab.

The component does not know the router: that is why it receives `href` and `onNavigate`, and not a `Link` component.

## Layout

The sidebar fills the container it receives. The width and the position are decided by the page layout, with the thresholds of `docs/breakpoint.md`. With Tailwind, for example:

```tsx
<div className="md:flex md:min-h-dvh">
  <div className="md:w-(--container-column-min) md:shrink-0">
    <Sidebar … />
  </div>
  <div className="flex-1 p-lg">…</div>
</div>
```

Below the `md` threshold the sidebar sits above the content, full width, and is still visible: the items are few, and a menu to open hides the navigation.

## Rules

- **The items are links, not buttons.** They lead to an address: they can be opened in a new tab and copied.
- **Only one current item**, with `aria-current="page"`. Do not mark the current item with a color only.
- **Few items.** Beyond seven or eight the sidebar must be split into groups, which the component does not have today: if they are needed, they must be proposed.
- **The labels are translated texts**, passed already translated by the application with `t()`.
