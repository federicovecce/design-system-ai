<!--
Level: intermediate
Dependencies: chapters 5 and 6
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 7: Tailwind CSS

**Level: intermediate.** By the end of this chapter, you will know how to connect Tailwind to the tokens with a generated theme, and how to decide when to use utilities and when to use components.

Tailwind CSS is the most widely used library of utility classes, and AI assistants know it very well. That is exactly why it needs guidance. Without a theme, an assistant that writes `bg-blue-500` and `p-4` produces interfaces with Tailwind's default colors and spacing, not those of the system. It is the problem of chapter 1 again, in a faster form.

This chapter connects Tailwind to the tokens. The theme is not written by hand: the build from chapter 6 generates it, and Tailwind reads the token names as utility names.

Design system version: `design-system/chapter-07/`.

## What Tailwind is

Tailwind does not provide components. It provides utility classes, one per CSS property:

```html
<p class="mt-md text-sm text-text-secondary">Supporting text.</p>
```

Each class does only one thing: `mt-md` sets a margin, `text-sm` a font size, `text-text-secondary` a color. In chapters 3 and 4 we used component classes, `button button--primary`, which hide the style behind a name. Utilities show it directly in the markup.

You read a utility like this:

- the first part names the property: `m` stands for margin, `p` for padding, `gap` for the space between children, `rounded` for the corners, `bg` for the background, `text` for the color or size of the text;
- the second part names the value, and the theme decides which values exist: `mt-md` uses `--spacing-md`, `mt-lg` uses `--spacing-lg`, `mt-7` does not exist in the system;
- a minus sign negates the value: `-mt-xs` moves the element up by 4 px;
- variant prefixes change when the class applies: `hover:`, `md:`, `@md:`, `focus-visible:`.

A page is therefore a list of classes, each with a single responsibility. To change how an element looks, you change its classes, in the markup, without opening a CSS file. That is the advantage for whoever writes the code, and for the AI too: the markup says everything the element does.

The cost is the length of the markup. An element with ten utilities has ten names to read. That is why the chapter shows when to use a component instead of a long string of utilities.

The two approaches do not exclude each other, and the chapter compares them at the end. Here the point is a different one: why AI loves utilities, and why without a theme they become a problem. Tailwind utilities are written in a simple, repetitive way, so a model produces them well. But the default names (`blue-500`, `gray-200`, `p-4`) are not those of the system. An interface built with those names works, and does not look like the design system.

## How Tailwind works

Tailwind is not a library of ready-made styles to include. It is a compiler: it reads your files, finds the classes you use, and writes a CSS file that contains only those. To understand it, you need to look at four aspects: scanning, generation, the theme as variables, and layers.

![Four steps in a row: pages and components, scanning, generation, and dist/app.css. theme.css, generated from the tokens, feeds generation from below](images/07-01-tailwind-pipeline.svg)

*Figure 7.1: from the classes written in the markup to `dist/app.css`, with the theme generated from the tokens.*

### 1. Scanning

Tailwind searches the files listed with `@source` (and, by default, the project) for every string that looks like a class. It does not run the HTML or the JavaScript: it is a text search. Two consequences follow:

- a class built at runtime, such as `'text-' + color`, is not found: Tailwind sees `text-` and does not know which color it will be. Classes must be written in full, in a JavaScript or TypeScript file too;
- a comment or a string that contains `p-4` is found all the same. Scanning does not tell markup apart from text.

When the class depends on data, the safe form is a map with the full classes, which scanning finds:

```ts
const textColor = {
  shipped: 'text-text-default',
  late: 'text-text-danger',
} as const;

<span className={textColor[status]}>…</span>
```

Tailwind also has the `@source inline()` directive, which lists, in the CSS, classes to generate regardless: with the map it is not needed, because the classes are already written in the code. The class check described later in this chapter, however, reads only the `class` and `className` attributes: the values in a map are verified by review, not by the script.

### 2. Generation

For every string it finds, Tailwind checks whether it matches a utility and an existing value. If it does, it writes the CSS rule. If not, it writes nothing. The repository's `dist/app.css` contains `.bg-action-primary` and `.bg-surface-subtle`, because those values exist in the theme. It does not contain `.bg-blue-500`: the value does not exist, and the class generates nothing. A typo does not break the build: the rule is simply missing, and the element has no style.

### 3. The theme as variables

The `@theme` block does not only generate utilities: it also writes CSS variables in the `theme` layer, inside `:root`:

```css
@layer theme {
  :root, :host {
    --color-action-primary: #1f6f78;
  }
}
```

`:host` is the root of a component with Shadow DOM: Tailwind adds it so that the variables apply there too.

The `bg-action-primary` utility becomes a rule that reads that variable:

```css
.bg-action-primary {
  background-color: var(--color-action-primary);
}
```

The value is not copied into the rule: the rule points to the variable. That is why the theme can be changed within a context, for example in a `[data-theme="dark"]` block, without recompiling the CSS. The theme and the utilities remain a single system.

### 4. Layers

Tailwind 4 declares the order of the layers at the start of the compiled CSS:

```css
@layer properties;
@layer theme, base, components, utilities;
```

The `properties` layer holds only fallback values for some internal Tailwind variables, and it does not concern us here. The other four are the ones that matter:

- `theme` holds the variables;
- `base` holds the reset (preflight): it removes margins and padding, sets `box-sizing: border-box`, and it is the reason an `<h1>` no longer has its default margin;
- `components` is available for component CSS that you want to keep in a layer;
- `utilities` holds classes such as `.p-md`.

![Five priority bands: at the top the CSS outside any layer, such as tokens.css and button.css, which beats every layer; below it utilities, components, base, and theme](images/07-02-layer-cascade.svg)

*Figure 7.2: the priority bands of the cascade, from the CSS outside any layer, which wins over all of them, to the `theme` layer.*

When two rules compete on the same element, the one in the layer that comes later in the order wins. That is why `utilities` beats `base`: `p-md` wins over the reset.

Watch out for a case that already exists in the book's system. CSS that is in no layer, such as `components/button/button.css` and `tokens/tokens.css`, beats **every** layer, by the rule of the CSS specification. If `.button` has padding and you add `p-md` to the button, the component's padding wins, not the utility. This is not a defect to fix in Tailwind: it is the consequence of having two styling systems. That is why the chapter recommends using utilities for the layout around the component, and not overriding the component's padding with a utility.

### Variants

A prefix such as `hover:` or `md:` does not change the class: it changes the rule that Tailwind writes. Here are a few cases, taken from the compiled CSS:

```css
/* hover:bg-action-primary-hover, only where a pointer exists */
@media (hover: hover) {
  .hover\:bg-action-primary-hover:hover {
    background-color: var(--color-action-primary-hover);
  }
}

/* md:p-xl */
@media (width >= 48rem) {
  .md\:p-xl {
    padding: var(--spacing-xl);
  }
}

/* @md:text-md, inside a container with @container */
@container (width >= 48rem) {
  .\@md\:text-md {
    font-size: var(--text-md);
  }
}
```

The `hover:` variant is wrapped in `@media (hover: hover)`: on a phone, where there is no pointer, the effect does not apply, and it does not stay "stuck" after a tap. The `button` component from chapter 3 does not do this; it is a difference worth knowing.

Variants therefore come in three kinds: a state (`hover:`, `focus-visible:`, `disabled:`), an ARIA attribute (`aria-invalid:`, which reads the attribute `aria-invalid="true"`), or a breakpoint (`md:` for the window, `@md:` for the container). Tailwind combines them, and their order in the CSS is fixed: a `hover:` wins over a base utility.

### Order in the markup does not matter

If an element has two classes that set the same property, such as `p-md p-lg`, the one that Tailwind writes later in the CSS wins. It is not the one written last in the `class` attribute. The order in the CSS depends on the property and the value, not on the markup. It is a common mistake: whoever writes `p-lg p-md` thinks `p-md` applies, and in reality the result depends on the compiled CSS. The rule is simple: do not put two utilities on the same property. If you need both, use a single class with the right variant.

## Installation

This book uses Tailwind 4 with its CLI. No bundler is needed: an entry file and a command are enough.

```bash
npm install -D tailwindcss @tailwindcss/cli
```

The entry file is `styles/app.css`:

```css
@import "tailwindcss";
@import "../tokens/theme.css";

@source "../examples";
@source "../components";
```

Four lines, with two differences from Tailwind 3.

The first line, `@import "tailwindcss"`, brings three things: the default theme (variables for colors, spacing, fonts, shadows, and much more), the reset (preflight), and the utilities. The default theme is emptied in the next step; the reset stays, because every element needs it.

The second line, `@import "../tokens/theme.css"`, adds the system's theme. It comes after the default theme: its first instruction empties it, and the rest replaces it with the tokens.

The `@source` lines say where to look for classes. Tailwind generates only the utilities it finds in those files: everything else stays out of the final CSS. This is the second point of the section "How Tailwind works".

The two differences from Tailwind 3 are these. The configuration does not live in a JavaScript file, `tailwind.config.js`, but in the CSS, inside `@theme`. And the entry file is an ordinary CSS file, which can import other CSS files.

The build command is:

```bash
npm run build:css
```

It produces `dist/app.css`. The `dist/` folder is not saved in the repository: it is generated.

> The book could have used Vite, which is the most common way to integrate Tailwind into a project with a framework. For a chapter about the theme, the CLI is enough and has fewer things to learn. Vite comes in when the project has a bundler, for example with the React components.

## The theme generated from the tokens

Inside `@theme`, Tailwind reads variables with a special name. The prefix decides which utility uses it:

| Theme variable | Utility |
|---|---|
| `--color-*` | `bg-*`, `text-*`, `border-*` |
| `--spacing-*` | `p-*`, `m-*`, `gap-*`, `min-h-*` |
| `--radius-*` | `rounded-*` |
| `--text-*` | `text-*` (font size) |
| `--font-*` | `font-*` (family) |
| `--font-weight-*` | `font-*` (weight) |
| `--leading-*` | `leading-*` |
| `--breakpoint-*` | `md:`, `lg:` (media query) |
| `--container-*` | `max-w-*`, `min-w-*`, `@md:` (containers) |

*Table 7.1: theme variable prefixes and the matching utilities.*

The file `tokens/theme.css` is a third output of the chapter 6 build, next to `tokens.css` and `tokens.ts`. Each token becomes a theme variable with the right name, following the mapping table that the script applies:

| Token in `tokens.json` | Theme variable | Utility |
|---|---|---|
| `semantic.color.action.primary` | `--color-action-primary` | `bg-action-primary` |
| `space.md` | `--spacing-md` | `p-md` |
| `radius.md` | `--radius-md` | `rounded-md` |
| `typography.fontSize.md` | `--text-md` | `text-md` |
| `typography.fontFamily.sans` | `--font-sans` | `font-sans` |
| `typography.fontWeight.medium` | `--font-weight-medium` | `font-medium` |
| `typography.lineHeight.body` | `--leading-body` | `leading-body` |
| `layout.breakpoint.md` | `--breakpoint-md` and `--container-md` | `md:`, `@md:` |
| `layout.column.min` | `--container-column-min` | `min-w-column-min` |
| `target.min` | `--spacing-target-min` | `min-h-target-min` |

*Table 7.2: from the tokens to the theme variables and the utilities.*

![Three mapping examples: the token semantic.color.action.primary becomes the variable --color-action-primary and the utility bg-action-primary; space.md becomes --spacing-md and p-md; layout.breakpoint.md becomes --breakpoint-md and --container-md, used by md: and @md:](images/07-03-token-theme-utility.svg)

*Figure 7.3: from the token to the theme variable and the utility, in three examples.*

Two choices in the table deserve an explanation.

**Semantic tokens only.** The theme contains `color.action.primary` (the semantic token), not `color.brand.600` (the primitive token). The script excludes primitive tokens: a `bg-brand-600` utility does not exist, because the primitive's name is not in the theme. It is the rule of chapter 2, now enforced by the build.

**Breakpoints are containers too.** Chapter 5 defined `sm`, `md`, and `lg` for the page. Tailwind uses them for `md:` (the window) and for `@md:` (the container). The script writes the same value in both namespaces: this way the system has a single scale of widths, and an interface that changes at 48rem changes at the same point both in the page and in a container. The single scale is designed for the page. For a container, 48rem is large: a card in a side column never gets there, and the useful breakpoint is often `@sm:`. A component that needs a breakpoint of its own writes it in its own CSS, as chapter 5 says.

The choice has a price, and the AI must be told. In standard Tailwind `@md:` triggers at 28rem; here at 48rem.

With widths the surprise is bigger. `max-w-md` is neither 28rem nor 48rem, but 16px: for sizing utilities, Tailwind looks up the name in the spacing scale first, and `md` already exists there (`--spacing-md`). The same goes for `max-w-sm`, `w-lg`, `min-w-xs`. An assistant that writes `max-w-md` for a narrow form gets a column one finger wide, with no error at all. To use a width from the container scale, you write the variable: `max-w-(--container-md)`. The lint flags sizing utilities with spacing names, and the rule is in `CLAUDE.md` and in `docs/breakpoint.md`. Breakpoints written in a component's CSS, as chapter 5 says, stay where they are: `@md:` is for the pages that compose the components with utilities.

**Not every token goes in.** `layout.list.max` is the maximum height of the combo box list. In the `--container-*` namespace it would become a width, `max-w-list-max`: the script excludes it. `layout.column.min` goes in, as `min-w-column-min`, because it really is a width.

### Removing the default theme

Tailwind ships with a complete theme: colors, spacing, radii, shadows, widths, but also font weights, letter spacing, blurs, animations. If it stays, `bg-blue-500` compiles, and the AI will use it. The generated theme empties it entirely before adding the system's tokens:

```css
@theme {
  --*: initial;

  --color-action-primary: #1f6f78;
  /* ...the rest of the tokens... */
}
```

The first line empties the whole default theme, and the second part fills it with the tokens only.

Emptying one namespace at a time (`--color-*: initial`, `--font-*: initial`, and so on) looks equivalent, but it is not: with nine namespaces emptied, `font-bold`, `tracking-wide`, `drop-shadow-md`, `blur-sm`, and `animate-spin` still compiled. `--font-*` does not cover `--font-weight-*`, and inner shadows, blurs, and animations have namespaces of their own. The list is long and changes from one Tailwind version to the next: `--*: initial` does not depend on the list.

You verify the result in the compiled CSS: there are no colors in `oklch` format, which is the format of the Tailwind 4 default palette, and `shadow-sm` or `font-bold` generate nothing. (`oklab` appears once: it is the placeholder color in the reset, not the palette.)

The utilities that do not read the theme remain: `flex`, `items-center`, `rounded-full`, `cursor-pointer`, `outline-offset-2`. They have no values to choose, so they cannot lead outside the system.

A detail about breakpoints. The default value of `sm` is 40rem; the system's is 30rem. `md` and `lg` match the defaults (48rem and 64rem). They are written anyway, because the system must declare all of its breakpoints itself.

### The theme contains no references

`tokens.css` uses `var(--color-brand-600)` for references, because the browser resolves them. The theme could do the same, because `@theme` accepts `var()`. But primitive tokens are not in the theme: `var(--color-brand-600)` would work only in pages that also load `tokens.css`, and elsewhere the color would disappear. That is why `theme.css` contains final values, such as `#1f6f78`, computed by the same reading function as `tokens.ts`. The versions cannot diverge, because `npm run check:tokens` compares `tokens.css`, `tokens.ts`, and `theme.css` with `tokens.json`.

There is a consequence to know about. A page that loads both the Tailwind CSS and `tokens.css`, like the login page, has two definitions of `--color-action-primary`: the theme's, in the `theme` layer, and that of `tokens.css`, outside the layers. The second one wins, by the layer rule from the section on layers. The two always give the same color: the build writes them from the same `tokens.json`, and `npm run check:tokens` fails if they diverge. It is one more reason not to edit either one by hand.

### Two names for the same token

Some tokens have two variable names: one in `tokens.css` and one in the theme.

| Token | In `tokens.css` (components) | In the theme (utilities) |
|---|---|---|
| `space.md` | `--space-md` | `--spacing-md` |
| `typography.fontSize.md` | `--font-size-md` | `--text-md` |
| `typography.lineHeight.body` | `--line-height-body` | `--leading-body` |

*Table 7.3: tokens with a different name in `tokens.css` and in the theme.*

Tailwind imposes the theme names: the prefix decides which utility uses them. Component CSS always uses the `tokens.css` names, because the components also work without Tailwind. A component that writes `var(--spacing-md)` works only in pages that load Tailwind; `npm run check:tokens` flags it, because `--spacing-md` is not a variable of `tokens.css`. The rule is also in `CLAUDE.md`.

## Responsive

Chapter 5 put the page breakpoints in `docs/breakpoint.md`. With the theme, the responsive classes use those breakpoints:

```html
<main class="mx-auto flex min-h-screen max-w-(--container-sm) flex-col justify-center p-lg md:p-xl">
```

`md:p-xl` applies from 48rem up, like the `md` breakpoint of chapter 5. `max-w-(--container-sm)` limits the page to 30rem, the `sm` breakpoint. The parentheses pass Tailwind the name of a theme variable: the value stays the token, and the lint accepts it. Square brackets, on the other hand, hold a value written by hand. The limit in chapter 5 was that a CSS variable does not work inside `@media`. Tailwind solves the problem at build time: `md:` is turned into a media query with the numeric value.

For components, Tailwind 4 uses container queries. The `@md:` variant looks at the width of the container, not of the window:

```html
<div class="@container rounded-md border border-border-default p-md">
  <p class="text-sm text-text-secondary @md:text-md">Text that changes with the width of the container.</p>
</div>
```

The container must declare `@container`. The text changes when the container goes beyond 48rem, even if the window is narrower. It is the choice of chapter 5: the component decides based on the space it has, the page based on the window.

## Utilities or component classes?

There are three approaches:

1. **Utilities only**: every element carries its own classes, in the markup.
2. **Component classes with `@apply`**: the component's CSS calls the utilities, so the markup stays simple.
3. **Mixed use**: utilities for the layout and composition of the page, components for everything that has states and variants.

The book chooses the third. Utilities are for arranging elements: margins, columns, alignment. Components are for what has states and variants: a button has `primary`, `danger`, `hover`, `focus-visible`, `disabled`. Writing them with utilities alone means repeating the same list of classes in every button on the page, and changing the button becomes an edit in a hundred places.

The second approach, `@apply`, is ruled out for a precise reason: the components must also work without Tailwind, with only `tokens.css`, as on the login page. Component CSS written with `@apply` exists only after Tailwind compiles it. The React components of chapter 8 use the same classes, so the choice applies there too.

Here is the button from chapter 3, with Tailwind. The same look, with the theme utilities:

```html
<button type="button"
  class="inline-flex min-h-target-min items-center justify-center gap-sm
         rounded-md border border-transparent bg-action-primary px-md py-sm
         font-sans text-md leading-body font-medium text-text-on-action cursor-pointer
         hover:bg-action-primary-hover
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
         disabled:cursor-not-allowed disabled:border-border-default
         disabled:bg-surface-subtle disabled:text-text-muted">
  Save
</button>
```

![Button before and after: on the left two component classes, on the right twenty-five utilities listed on twelve lines, with the same Save button](images/07-04-button-before-after.svg)

*Figure 7.4: the same button with two component classes and with twenty-five utilities.*

That is twenty-five classes, against the component's two. It is easy to write fewer and believe you have the same button. With seventeen classes it looks the same, but only in the normal state: the font and the line height are missing, and so are the cursor (Tailwind's reset sets it back to the default), the space between the focus outline and the border, and the disabled state. And the most common shortcut for the disabled state, `disabled:opacity-50`, is not the component's: it makes the white on teal semi-transparent, instead of using the system's three colors. Every detail the component has already decided must be stated again with utilities, and forgetting one gives no error.

The file `examples/button-tailwind.html` shows the normal button and the disabled one. For a single button this is acceptable. For a system with hundreds of buttons, the component wins: it is a single place to change, and no detail to remember.

### States and variants

Tailwind's variants cover the states of chapter 3:

- `hover:` for the pointer over the element;
- `focus-visible:` for keyboard focus, as in the component;
- `disabled:` for disabled controls;
- `aria-invalid:` for fields with an error, tied to the `aria-invalid="true"` attribute of chapter 3.

All four appear in the compiled CSS. Visible focus must never be removed: `focus-visible:outline-2 focus-visible:outline-focus` uses the system's focus color, so it stays recognizable in every theme.

## Arbitrary values

Tailwind lets you write a value directly in the class, in square brackets:

```html
<button class="bg-[#1f6f78] p-[13px]">Save</button>
```

It is convenient, and it is the first mistake an AI assistant makes. The value `#1f6f78` is the token's color, but it is not connected to the token: if the token changes, the button stays as it is. `p-[13px]` is not even on the system's scale.

The same goes for numeric spacing: `p-4` and `gap-2` are values from Tailwind's default scale, not those of the system. With the theme, `p-4` does not appear in the compiled CSS: the numeric scale goes through the spacing namespaces, which we emptied. The check stays as a second line of defense: if someone restores the scale, the rule on the class text still applies. The system uses the token names, `p-md` and `gap-sm`.

The check is in `styles/lint.mjs`. It reads the classes in the HTML and JavaScript files in `examples/` and `components/`, written as `class="…"`, `class='…'`, or `className`, and flags four things:

- every class with a square bracket, that is, an arbitrary value;
- every value from the numeric scale (`p-4`, `gap-2`, `w-8`, `top-2`);
- every size with a spacing name (`max-w-md`, `w-sm`), which is only a few pixels;
- every class that does not exist: it is not a utility generated in `dist/app.css` and not a class of a component.

The fourth rule is the most important. Tailwind silently ignores a class it does not know: `bg-blue-500`, `shadow-sm`, or a typo like `bg-action-primay` give no error, and the element is left without style. The check compares every class with the compiled CSS, so it finds them all. That is why `npm run lint:css` runs `build:css` first.

The check gives one message per problem, with the file and the line:

```text
examples/login-page.html:16: "shadow-sm" — class that exists neither in the theme nor in the components
```

`shadow-sm` is the easiest mistake to miss: it appears in almost every Tailwind example, so an assistant writes it often, and on the page it gives no sign at all. A check that looked only at square brackets and numbers would let it through.

![Utility check: on the left three rejected classes, bg-[#1f6f78], p-4, and gap-2; on the right the allowed equivalents, bg-action-primary, p-md, and gap-sm](images/07-05-utility-lint.svg)

*Figure 7.5: three classes that the check rejects and their equivalents with the token names.*

The check does not replace review. It does not know whether a class is right in context: `p-md` passes, but it may be the wrong spacing for that row. It only guarantees that the class belongs to the system.

## Rules for AI

The rules go into `CLAUDE.md`, because the assistant must follow them every time:

- use only the theme utilities: `bg-action-primary`, `text-text-danger`, `p-md`, `text-md`;
- do not write arbitrary values (`bg-[...]`, `p-[...]`) or numeric spacing (`p-4`, `gap-2`);
- after changing a page, run `npm run lint:css`, which compiles the CSS and checks the classes;
- for buttons and fields use the components, not utilities;
- `@md:` uses the system's breakpoint, 48rem; for a container width write `max-w-(--container-md)`, never `max-w-md`, which is 16px;
- in component CSS use the `tokens.css` names (`--space-md`), not the theme names (`--spacing-md`).

The example prompt changes accordingly:

> Create a login page. Use the `button` component (`primary` variant) for submitting. For everything else use only the theme utilities in `design-system/chapter-07/` (e.g., `p-md`, `bg-surface-subtle`, `text-text-secondary`). Do not write arbitrary values, numeric spacing, or classes from the default palette.

The prompt does not ask to "make it look nice": it asks to use the system's names. It is the difference between an interface that looks like the design system and one that is the design system.

## The repository after this chapter

```text
design-system/chapter-07/
├── package.json        # scripts: build:tokens, check:tokens, build:css, lint:css, typecheck, check
├── tsconfig.json
├── styles/
│   ├── app.css         # Tailwind entry point: @import and @source
│   └── lint.mjs        # class check: they exist, no arbitrary values
├── tokens/
│   ├── tokens.json     # source of truth, values unchanged from chapter 6
│   ├── build.mjs       # generates tokens.css, tokens.ts, and theme.css
│   ├── theme.css       # new, generated for @theme
│   └── ...
├── examples/
│   ├── login-page.html        # layout with utilities, fields and button as components
│   └── button-tailwind.html   # button, container, and field with utilities only
├── components/         # unchanged from chapter 6
├── dist/               # generated by build:css, not in the repository
└── docs/               # usage rules and breakpoints updated for Tailwind
```

The components do not change. They keep using `tokens.css` with the same variables, and they work without Tailwind too. A page that uses Tailwind and the components together loads `dist/app.css`, then `tokens.css` and the component CSS files, like the login page.

## Try it

Open a terminal in the folder `design-system/chapter-07/`.

1. Run `npm install`, then `npm run build:css`. `dist/app.css` must appear.
2. Search for `.bg-action-primary` in `dist/app.css`. The rule must use `var(--color-action-primary)`.
3. Search for `oklch`: it must not appear. If it does, the default palette is still in the theme. Search for `@layer` too: among the first lines of the file you must find `@layer theme, base, components, utilities;`.
4. Run `npm run lint:css`. It must say that all the classes exist.
5. In `examples/login-page.html`, replace `p-lg` with `p-4` and run `npm run lint:css` again. It must flag the line.
6. Now replace `p-4` with `shadow-sm p-lg`. The check flags `shadow-sm`: it is neither an arbitrary value nor a number, but it does not exist in the theme.
7. Restore the class and run the check again: it must pass.
8. Open `examples/button-tailwind.html` in the browser and press Tab to move through the two buttons: the first shows the focus outline set apart from the border, the second is disabled and does not receive focus.

Then change a token. In `tokens/tokens.json`, set `semantic.color.action.primary` to `{color.brand.700}`, regenerate with `npm run build:tokens`, run `npm run build:css` again, and check that in `dist/app.css` the variable `--color-action-primary` has the new value (the `.bg-action-primary` rule does not change). Restore the original value.

## Frequently asked questions

**Why not keep the default palette and use only the system's names?** Because the AI would use it. A model that sees `blue-500` in all its examples writes it, even if it does not exist in the project. Removing it makes the mistake impossible.

**Does the theme have to contain all the tokens?** No. Only the tokens that become utilities go in: semantic colors, spacing, radii, fonts, breakpoints. `layout.column.min` is in `--container-*`, because it is a width. `layout.list.max` stays out: it is a height, and the container namespace would turn it into a width. Primitive tokens stay out by choice. All of them remain in `tokens.css`.

**Can I add a utility that the system does not have?** Not in the code of a component or a page. The token must be added to `tokens.json`, with its `$description`, after the confirmation required by chapter 2 and by `CLAUDE.md`.

**What changes if I switch to Vite?** The theme does not change: `theme.css` stays the same, and `app.css` only gets `@source` lines for the new folders to read. The Vite plugin goes alongside the command-line build: chapter 8 does this. It is the natural step when the project has a bundler.

## Summary

- Tailwind 4 is configured in CSS, with `@theme`: no JavaScript file is needed.
- `tokens/theme.css` is generated by the chapter 6 build: each token becomes a theme variable with the name the utility uses.
- The theme empties the default theme entirely with `--*: initial`: only the system remains. Emptying one namespace at a time leaves many out.
- The page breakpoints also become container breakpoints, so `md:` and `@md:` use the same values, which differ from Tailwind's defaults. `max-w-md`, however, is a spacing value: for widths you write `max-w-(--container-md)`.
- Some tokens have two names: the `tokens.css` ones for components, the theme ones for utilities.
- Arbitrary values, the numeric scale, and classes that do not exist are forbidden, and `npm run lint:css` checks this against the compiled CSS.
- Utilities are for layout; buttons and fields remain components, because they have states and variants that utilities must state again one by one.

In the next chapter the components become React components, and the theme from this chapter goes into the application.

## Common mistakes

**Using the default palette.** `bg-blue-500` no longer exists in the theme. If the assistant writes it, the rule does not appear in the CSS and the button has no color. `npm run lint:css` flags it as a class that does not exist. The same goes for `shadow-sm` and `font-bold`, which look harmless because they are everywhere in Tailwind examples.

**Emptying the theme one namespace at a time.** `--color-*: initial` and its siblings leave in everything they do not list: font weights, inner shadows, blurs, animations. `--*: initial` empties everything.

**Writing `max-w-md` for a width.** It is 16px, not 28rem: see the section on widths. The lint flags it.

**Copying the value into the class.** `bg-[#1f6f78]` seems to work, but it does not follow the token. The check forbids it.

**Forgetting `build:css`.** After a change to the theme, the compiled CSS is stale. The symptom is a color that does not change. Always run the build before looking at the page.

**Writing `md:` while thinking of the container.** `md:` looks at the window, `@md:` looks at the container. The container must have `@container`, otherwise `@md:` does nothing.

**Two utilities on the same property.** The one written later in the CSS wins, not the one further right in the markup: see the section on order.

**Overriding a component with a utility.** The component's CSS beats the utilities, by the layer rule. Change the component, not the button.

**Classes built at runtime.** `'text-' + color` is not found by scanning: the class does not appear in the CSS. Write the class in full.

**Breaking the component into utilities.** The button with twenty-five classes copied into forty places is the symptom: the component should have been used. And if there are fewer than twenty-five classes, something is missing, usually the disabled state.

**Using the theme names in component CSS.** See the section on two names for the same token.

## Review questions

- [ ] `theme.css` is generated by the build and contains only tokens, without primitive tokens.
- [ ] `theme.css` starts with `--*: initial`, and `dist/app.css` does not contain `oklch`.
- [ ] `font-bold`, `shadow-sm`, and `bg-blue-500` generate nothing, and `npm run lint:css` flags them.
- [ ] Pages use components for buttons and fields, and utilities for layout.
- [ ] Component CSS does not use the theme names (`--spacing-*`, `--text-*`, `--leading-*`).
- [ ] `.bg-action-primary` uses `var(--color-action-primary)`.
- [ ] `md:` and `@md:` use the breakpoints of chapter 5.
- [ ] `npm run lint:css` passes on the example pages: all the classes exist.
- [ ] `npm run check` passes: tokens, components, utilities, and TypeScript.

## Exercise

Write a page with a heading, a paragraph, and two buttons: "Save" (primary) and "Cancel" (secondary). Use only theme utilities for the layout, and the `button` component for the buttons. Then:

1. run `npm run build:css` and `npm run lint:css`;
2. add a `p-[13px]` class to an element and check that the lint flags it;
3. add an `md:` variant that changes the spacing and check in `dist/app.css` that it is inside a 48rem media query;
4. add `font-bold` to the heading, which would look like the obvious choice to an assistant: check that the lint flags it, and replace it with the system's weight, `font-semibold`.
