<!--
Level: intermediate
Dependencies: chapters 2, 3, and 4
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 5: responsive design system

**Level: intermediate.** By the end of this chapter, you will know how to choose between a container query, a page breakpoint, and neither of the two, and how to make text and controls work with zoom and touch.

In chapter 4 the grid adapted on its own: the columns have a minimum width, and when there is not enough space they switch to one column. Without a single breakpoint written by hand. It is a good start, but it does not cover everything. A screen is never just one kind of screen: a phone held upright, a tablet, a laptop with the window half open, a monitor with the text enlarged to 200%. And not everything that changes with the width can be solved with a grid.

This chapter adds responsive behavior to the system. Not as a list of media queries, but as a set of decisions: where the breakpoint lives, which tokens change, when the structure needs to change, and how to check the result. The rules that follow from it are at the end of the chapter; chapter 16 takes them up together with the other rules for AI.

The code is in `design-system/chapter-05/`. Compared with chapter 4, the typography tokens change (from `px` to `rem`), and the chapter adds the `target.min` token, the three breakpoints `layout.breakpoint.sm`, `md`, and `lg`, and the file `docs/breakpoint.md`. The components stay those of chapter 4, with a single change: the button has a minimum height of 44 px instead of a height that depends only on the text.

## The same component, in different places

![The same card in two containers: in a wide area it has image and text side by side, in a narrow side column they are stacked](images/05-01-card-in-two-places.svg)

*Figure 5.1: the same card in a wide area and in a side column. It reacts to the space of its container, not to the screen.*

A card can take up the whole page on a laptop, or sit in a side column 280 px wide. In the first case it makes sense to place image and text side by side. In the second it does not. The screen is the same, but the space available to the card is different.

Media queries look at the width of the window (the `viewport`). **Container queries** look at the width of the container the component sits in. For a reusable component they are the right choice: the component decides how to change based on the space it has, not based on the screen that displays it.

```css
.card-slot {
  container-type: inline-size;
}

.card {
  display: grid;
  gap: var(--space-md);
}

@container (min-width: 28rem) {
  .card {
    grid-template-columns: 8rem 1fr;
  }
}
```

The container (`.card-slot`) declares `container-type: inline-size`: the browser measures its width. The `@container` rule sits on the child and applies when the width of the container goes past the breakpoint. The card does not know which screen displays it, and it can go anywhere without being rewritten.

Container queries have been in all the major browsers since 2023: Chrome 105, Firefox 110, Safari 16 (verified in December 2026 on MDN data). For a system that has to last for years, you should still check support among your real audience, and keep a simple version as a fallback: a single column always works.

## A breakpoint does not fit in a media query

Here the book runs into a concrete limit. Chapter 2 said that values must live in tokens. Try writing a breakpoint as a token:

```css
:root {
  --bp-md: 48rem;
}

@media (min-width: var(--bp-md)) {
  /* this rule is not applied */
}
```

It does not work. CSS variables cannot be used inside `@media`: the browser evaluates the condition before it substitutes the values. It is a limit of the language, not a mistake in how you wrote it, and the AI assistant runs into it often because it looks logical.

![Two paths for a breakpoint: in components a container query with the breakpoint in their CSS, in pages a media query with the breakpoint copied from docs/breakpoint.md](images/05-02-breakpoints-components-pages.svg)

*Figure 5.2: the two paths for a breakpoint. In components a container query, in pages a media query with the value copied from `docs/breakpoint.md`.*

So the system has two paths, and it uses both, each in its own case.

1. **Container queries, in components.** Component breakpoints are not media queries: they are container breakpoints, written in the component's CSS next to its README. The component stays self-contained. A component's breakpoint is local: it is written in `rem` in its CSS, with a comment that says why that value, and it does not become a token. Here too, CSS variables cannot go in the condition: `@container (min-width: var(--x))` does not work, for the same reason as `@media`.
2. **Media queries, in pages and layout.** For the structure of the page (for example the navigation) you need media queries. The breakpoints are tokens in `tokens.json`; the reference for anyone writing a media query is a single file, `docs/breakpoint.md`, and in the CSS the value is copied with a comment that points to that file.

```css
/* breakpoint: layout.breakpoint.md, see docs/breakpoint.md */
@media (min-width: 48rem) {
  .site-nav__toggle {
    display: none;
  }
}
```

The file `docs/breakpoint.md` has a table with the system's breakpoints. This way, anyone who changes a breakpoint knows where to find them all, and the AI reads a single point of reference:

| Name | Value | Use |
|---|---|---|
| `layout.breakpoint.sm` | 30rem (480 px) | From phone to wide phone: only the order of some elements changes |
| `layout.breakpoint.md` | 48rem (768 px) | Navigation, side columns |
| `layout.breakpoint.lg` | 64rem (1024 px) | Multi-column page layout |

*Table 5.1: the system's page breakpoints and their use.*

The breakpoints are still tokens: they are in `tokens.json` as `layout.breakpoint.sm`, `md`, and `lg`, each with a `$description`, and they become variables in `tokens.css`. So the name and the value have a single source, `tokens.json`; `docs/breakpoint.md` repeats the table and explains how to use them. What the token cannot do is go inside a `@media`: there the value is copied by hand into the CSS, like the colors in `tokens.css` until chapter 6. From chapter 7, pages written with Tailwind take the breakpoints from the tokens. There is no check for media queries written by hand: chapter 17 notes that the components' CSS has none with screen breakpoints, and the rule is verified in review. It is not an elegant solution, but it is honest: the language does not allow anything better.

## The limit of the standard: no fluid values

Fluid typography, which grows with the width of the window, is written in CSS with `clamp()`:

```css
font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem);
```

The DTCG standard (Appendix A) has no type for this. A `dimension` has a number and a unit, `px` or `rem`, and nothing else. A function like `clamp()` is not a value of the format.

![Chart: the text size grows along a continuous dashed curve, or in fixed steps that change only at a breakpoint](images/05-03-font-steps-vs-clamp.svg)

*Figure 5.3: fluid text with `clamp()` versus fixed steps at a breakpoint. Only the steps stay within the DTCG format.*

There are three paths, and none is perfect:

- **A scale with fixed steps.** The token has one value per screen: for example, `typography.fontSize.md` would be 1 rem on the phone and 1.125 rem on the desktop, with the change at a breakpoint, in a block of the CSS token file. This is the path this book recommends when it is needed: the JSON file stays valid, and the behavior is readable.
- **An extension.** `$extensions` can hold the tool's data, but the fluid value would stay outside the format, and no tool would read it in a standard way.
- **`clamp()` written by hand.** It breaks the "use only tokens" rule, and every page can invent its own curve.

If one day fluid text is needed, the accessible form combines a value in `rem` with one in `cqi` or `vw`, as in the example earlier in this section: with `vw` alone the text follows the window and not the zoom, and someone who enlarges the text sees nothing change (WCAG 1.4.4). For now, the system does not need it: there is a single font scale at every width, and anyone who wants larger text gets it with the browser's font size or with zoom, because the fonts are in `rem` (more on this shortly). The day it is needed, fixed steps will have a cost: they change in jumps, and the scale needs careful thought. But they keep the system's rule, and the token file stays the source of truth.

## From px to rem

In chapter 2 we used `px` for all sizes, and Appendix A pointed out the limit: a user who increases the browser's default font size does not see text set in `px` grow. This chapter settles the point.

Font sizes move to `rem`, with 16 px equal to 1 rem. A token like `typography.fontSize.md` becomes:

```json
"fontSize": {
  "md": {
    "$type": "dimension",
    "$value": { "value": 1, "unit": "rem" },
    "$description": "Body text. Do not use px: text must grow with the user's preferences."
  }
}
```

Spacing stays in `px`. It is a scale of page measurements, not text, and making it grow does not help reading. Line spacing (`lineHeight`) is a number, so it does not change.

The switch is a token change: before making it, you need to search for where `--font-size-*` is used and check that no component has a fixed size in `px`. If a component has `font-size: 14px` written by hand, that is already an error in chapter 3, to be fixed first.

## Text that grows

Two WCAG criteria protect people who enlarge the text or use zoom:

- **1.4.4 Resize Text (AA)**: text must be resizable up to 200% without loss of content or functionality.
- **1.4.10 Reflow (AA)**: at a width of 320 px (equivalent to a 400% zoom on a 1280 px laptop) the content must wrap into one column, without horizontal scrolling. Tables, maps, and content that needs two dimensions are exceptions.

The first is met even with the browser's zoom, which enlarges `px` too; fonts in `rem` also let the user enlarge only the text, from the browser settings, without losing anything. The second depends on the components: the grid of chapter 4 meets it, because it switches to one column. The table meets it only because it sits in `.table-wrap`: it is an allowed exception, but it must be declared in its README. The field, the card, and the button must be able to wrap without cutting off the text.

A button with long text, for example "Save the changes to your profile", can take two lines at 320 px. The component must not have a fixed width, nor a fixed height that cuts off the text. The padding and the minimum height are there, but the height grows with the content.

## When the structure changes

The grid changes the number of columns. But some things are not columns: they are structures. The navigation menu is the classic case. On a laptop, its items sit side by side in a bar. On a phone they do not fit, and the page must show a "Menu" button that opens the list.

Here the grid is not enough, and you need a media query, with the system's breakpoint:

```html
<header class="site-header">
  <a class="site-header__brand" href="/">Orders</a>
  <button class="button button--secondary site-nav__toggle" type="button"
          aria-expanded="false" aria-controls="site-nav">
    Menu
  </button>
  <nav class="site-nav" id="site-nav" aria-label="Main">
    <a href="/orders">Orders</a>
    <a href="/customers">Customers</a>
  </nav>
</header>
```

The `Menu` button is visible only below the `layout.breakpoint.md` breakpoint. Above it, the navigation is always visible and the button is hidden. The button uses `aria-expanded` and `aria-controls`: the screen reader knows whether the menu is open. The opening behavior is page code, not code of the `button` component.

The same reasoning applies to a data table that turns into a list of cards on a phone. Chapter 4 chose scrolling in `.table-wrap`. It is the simplest solution and the one to prefer, because the table stays a table for the screen reader. Turning it into cards is possible, but it becomes a new component, and it must be proposed in the form seen in chapter 3.

![Decision: if how many elements changes, a grid without breakpoints; if where an element sits changes, a layout breakpoint; if what it is changes, a new component](images/05-04-decision-grid-breakpoint-component.svg)

*Figure 5.4: what to choose depending on what changes with the space: how many elements, where they sit, or what they are.*

A practical criterion for deciding:

- if **how many** elements sit side by side changes (columns, cards, chips): the grid or `flex-wrap`, with no breakpoints;
- if **where** an element sits changes (menu, side column, bar): a layout breakpoint, from `docs/breakpoint.md`;
- if **what** the element is changes (a table that becomes cards): a new component, with its README.

## Touch targets

Chapter 3 introduced the minimum size of controls you touch. The button is 42 px tall. WCAG 2.2 at level AA (criterion 2.5.8) requires at least 24 × 24 px. The AAA criterion (2.5.5) requires 44 × 44 px, and many mobile platforms recommend it as the reference size.

The system is not obliged to use 44 px, but it is worth choosing explicitly. This chapter proposes adding a token for the minimum size of touch targets:

```json
"target": {
  "min": {
    "$type": "dimension",
    "$value": { "value": 2.75, "unit": "rem" },
    "$description": "Minimum height of touch targets (44 px). Use it as the min-height of buttons and controls, not as a fixed height."
  }
}
```

The button gets `min-height: var(--target-min)`. The value becomes 44 px, the text stays centered, and the button grows only if the content requires it. The change affects every button, so it must be checked like any token change: search for where the component is used, and check the screens with a primary button.

The token does not apply to everything, and you should know it. In this version only the button uses it. It is not used by the field and by the `select` with the field class, which are 42 px tall; by the button that removes a chip in the combo box, 24 px, the AA minimum, by choice, because it sits inside the field; or by the table's sort button, which fills the header. In later chapters the checkbox uses it too (chapter 15).

Bringing the others to 44 px as well is a decision to make case by case, not an error to fix silently.

## The rules that follow

These rules enter `CLAUDE.md` in chapter 16. They are anticipated here because they explain the choices of the chapter:

- A component does not write screen breakpoints. If it needs to change, it uses a container query, with the breakpoint in its CSS.
- A page uses the breakpoints of `docs/breakpoint.md`, never numbers picked at random.
- Before a media query, check whether a grid or a `flex-wrap` is enough.
- Text sizes are tokens in `rem`. No `font-size` in `px` in components.
- A button has no fixed width or height, and its text can wrap.

## The repository after this chapter

```text
design-system/chapter-05/
├── tokens/
│   ├── tokens.json     # fonts in rem, added target.min and layout.breakpoint.sm, md, lg
│   └── tokens.css      # --font-size-* in rem, --target-min, --layout-breakpoint-*
├── components/
│   ├── button/         # min-height: var(--target-min)
│   ├── input/          # unchanged
│   ├── card/           # unchanged
│   ├── grid/           # unchanged: already without breakpoints
│   ├── combo-box/      # behavior unchanged, one comment corrected
│   └── table/          # README with reflow on narrow screens, declared exception
└── docs/
    ├── breakpoint.md   # new: the page breakpoints and how to change them
    └── usage-rules.md
```

Two examples in the chapter are not in the repository: the card with the container query and the menu with the "Menu" button. They are page examples, and the repository will not have a page until chapter 8. The code is in the text, for you to try in a file of your own.

Spacing stays in `px`, as explained in the section "From px to rem". The versions of the previous chapters stay as they are.

## Try it: text that grows

Open `design-system/chapter-05/components/button/button.html` in the browser.

1. In the browser settings, under the font size option, choose "Very large" (or set 24 px). The button text grows, and the buttons with it: the minimum height is a minimum, not a limit.
2. Set the font back to its default value and use zoom at 200% (`Ctrl +`). The buttons grow together with the text, and no label gets cut off.
3. Now break the system. In `tokens/tokens.css`, change `--font-size-md: 1rem` to `--font-size-md: 16px`, reload, and repeat step 1. The button text no longer grows: someone who has chosen a large font does not see it.

At the end, put `1rem` back as it was.

Then open `components/grid/grid.html` and narrow the window to 320 px, or use the browser's device view. The cards switch to one column and there is no horizontal scrolling. Open `components/table/table.html` at the same width: the table scrolls inside its container, which receives focus with Tab. This is the exception declared in the README.

## Frequently asked questions

**Why do the breakpoints use `min-width`?** Because the narrow version is the starting point, and the breakpoints add structure as the space grows. It is easier to add columns to a page that works in one column than to remove them from a page designed wide.

**Why 44 px and not 48?** Both sizes are in circulation: 44 comes from WCAG criterion 2.5.5 and from the guidelines of many platforms, 48 from others. The system picks one and declares it in a token, with its description. Changing it means changing a single value.

**Do container queries also work with Tailwind?** Yes: from chapter 7 the `@sm:`, `@md:`, and `@lg:` variants use the system's breakpoints, like `sm:`, `md:`, and `lg:` for media queries.

**Do you need a table that becomes cards on phones?** Only if users really use it from a phone, and then it is a new component, to be proposed. Scrolling inside `.table-wrap` stays the default choice, because the table stays a table for the screen reader.

## Summary

- A component reacts to the space it has, not to the screen: that is why it uses container queries.
- Media queries do not read CSS variables. Page breakpoints are in `docs/breakpoint.md` and are copied by hand, like the colors.
- The DTCG standard has no fluid values. Today there is a single font scale; if a scale per screen is ever needed, it will be fixed steps at a breakpoint, in a single place.
- Text sizes are in `rem`, to respect the user's preferences and zoom.
- When the structure changes (menu, side column) you need a breakpoint. When only the number of elements changes, the grid is enough.
- Touch targets have a minimum size declared as a token.

In the next chapter the second part of the book begins: the design system becomes code, and `tokens.css` stops being a copy made by hand. Chapter 16 takes up the rules for AI, with these decisions already made: the assistant knows when to use a container query, when a page breakpoint, and when neither of the two is needed.

## Common mistakes

**A variable inside `@media`.** `@media (min-width: var(--bp-md))` looks like the consistent choice, but the browser ignores the rule without raising any error. The breakpoint is copied, with the comment that names the token.

**A media query in a component.** The component works in the page where it was born and breaks when you move it into a narrow column. Components use container queries.

**A container query without a container.** A `@container` rule never applies if no ancestor declares `container-type: inline-size`. The component seems not to react, and the error shows up nowhere.

**The container that collapses.** `container-type: inline-size` makes the browser ignore the content when it calculates the width of the container. In an element that takes its width from its content, such as a flex child without a width or an `inline-block`, the container shrinks to zero and the content spills out. The container must have a width that comes from outside: a normal block, or a flex item with `flex: 1`.

**A breakpoint chosen by eye.** `@media (max-width: 767px)` works, but it is a breakpoint that is not in `docs/breakpoint.md`. When the breakpoints change, nobody finds it.

**Text in `px`.** A `font-size: 14px` written in a component does not grow with the font size chosen by the user. In tests with zoom everything seems fine, because zoom enlarges `px` too: to see the error you need step 1 of the "Try it" section.

**A fixed button height.** `height: 44px` cuts off the text when it wraps. The button has `min-height`, and it grows.

**Hidden scrolling.** `overflow-x: hidden` on the page removes the scrollbar, not the problem: the content past the edge becomes unreachable.

## Review questions

Check the result with this list, at three widths: 320 px, 768 px, and 1280 px.

- [ ] At 320 px there is no horizontal scrolling, except in the table inside `.table-wrap`.
- [ ] Text at 200% browser zoom does not truncate or overlap elements.
- [ ] The menu can be reached from the keyboard at every width, and the `Menu` button announces whether it is open.
- [ ] Visible focus stays on buttons, fields, and links at every width.
- [ ] No component has a `font-size` in `px`, or a breakpoint written outside `docs/breakpoint.md`.
- [ ] Touch targets are at least 24 px, and the main buttons 44 px.
- [ ] The card grid has a single column at 320 px, and more columns at 1280 px.

For the zoom test the browser is enough: `Ctrl +` up to 200% or 400%, or the window narrowed to 320 px. For the menu test, try using it with Tab and Enter only.

## Exercise

Take the card from chapter 3 and put it in two containers: a side column of 16 rem and an area of 40 rem. Write the container query that switches it from one column to two. Then try doing it with a media query and note the difference: which of the two pieces of code works if the card is moved to another page?

Then put the form from chapter 3 (the section "Putting components together: a form") and the card in a file of your own, and check them with zoom at 200%. Note every point where the text gets cut off or overlaps.

## Chapter sources

Addresses checked in December 2026. The full list, with the chapters that use each source, is in Appendix D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *Container queries* (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries`.
- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
