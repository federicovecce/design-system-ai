# Page breakpoints

This file is the only reference for anyone writing a media query. The source of the values is the `layout.breakpoint.*` tokens in `tokens/tokens.json`, copied into `--layout-breakpoint-*` in `tokens/tokens.css`; the table below lists them, and in media queries the value is copied by hand.

## The breakpoints

| Name | Value | Use |
|---|---|---|
| `layout.breakpoint.sm` | 30rem (480 px) | From phone to wide phone: only the order of some elements changes |
| `layout.breakpoint.md` | 48rem (768 px) | Navigation, side columns |
| `layout.breakpoint.lg` | 64rem (1024 px) | Multi-column page layout |

## How to use them

- **In components** no screen breakpoints are written. If a component must change based on the space it has, it uses a container query, with the breakpoint in its CSS.
- **In pages and layout** media queries are used. CSS variables do not work inside `@media`, so the value is copied by hand, with a comment that refers to this file:

```css
/* breakpoint: layout.breakpoint.md, see docs/breakpoint.md */
@media (min-width: 48rem) {
  .site-nav__toggle {
    display: none;
  }
}
```

## How to change a breakpoint

1. Change the value in `tokens/tokens.json`, in the `layout.breakpoint` group.
2. Regenerate the files with `npm run build:tokens`: `tokens/tokens.css` and `tokens/tokens.ts` are not changed by hand.
3. Change the table in this file.
4. Search the pages' CSS for the comment `breakpoint: layout.breakpoint.` and update the media queries that cite it.

If a media query does not have the comment, it was not written following this file: do not copy it into other pages without checking it.
