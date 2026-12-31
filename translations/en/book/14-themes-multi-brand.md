<!--
Level: intermediate
Dependencies: chapters 2, 6, and 9
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 14: themes and multi-brand

**Level: intermediate.** By the end of this chapter, you will know how to add a dark theme and multiple brands by changing the values of the semantic roles, without touching the components.

Chapter 2 separated primitive tokens from semantic tokens with a promise: change the look without touching the components. Up to here the promise has not been put to the test. All the components read a single set of values, the light one. This chapter puts it to the test in two ways: the same design system shows a dark theme, and it styles several brands of the same company.

If the promise holds, the work shows in only a few places. The components of chapters 8 and 12 do not change a line. The values of the semantic roles change, and the rest follows. If something breaks instead, the problem is almost always a component that contained a fixed color: the "Common mistakes" section says how to recognize it.

Design system version: `design-system/chapter-14/`.

## What a theme is

A theme is a set of different values for the same semantic tokens. The light theme assigns white to `semantic.color.surface.default`; the dark theme assigns it a near-black blue. The name of the role does not change, and neither does the component that uses it: the secondary button still says `background-color: var(--color-surface-default)`, and the browser picks the value based on the active theme.

Three independent axes decide the look of a screen:

- the **theme**, light or dark, which changes colors and surfaces;
- the **brand**, which changes the color of the primary action and of the focus and, if the brand asks for it, also fonts and radii;
- the **density**, comfortable or compact, which changes the spacing.

Each one can be combined with the others: a brand in the dark theme and in compact density is a valid combination. The component does not need to know which combination it is using.

![Three boxes, one per axis (theme, brand, density), with arrows going down to a single component: the button, the text field, and the table stay the same](images/14-01-three-axes-theme-brand-density.svg)

*Figure 14.1: three independent axes, theme, brand, and density. The component is the same in every combination: the tokens it reads change.*

In this chapter, density is the third axis only in words. The repository does not implement it: the section on density explains why it would need a new token, and why we did not add one without asking.

## The dark theme

Inverting the colors is not enough. A theme inverted mechanically, with white turned into black and black turned into white, usually looks wrong: shadows, where there are any, disappear, borders become too strong or too weak, the error state loses contrast, and the brand color changes tone for no reason. The dark theme has to be designed, value by value.

The method is the same as in chapter 2: every value comes from a role. For the dark theme, what matters is the list of roles that change, not of colors that change.

### Which roles change

In the repository, the dark theme changes eight of the fifteen roles of `semantic`. The others stay the same. Two border roles (`border.input` and `border.danger`) have the same value in both themes, but they are also declared in the dark theme: this way their contrast on the dark background is written down and checked, not taken for granted.

| Role | Light theme | Dark theme |
| --- | --- | --- |
| `surface.default` | white | neutral 900 |
| `surface.subtle` | neutral 100 | neutral 800 |
| `text.default` | neutral 900 | neutral 50 |
| `text.secondary` | neutral 700 | neutral 100 |
| `text.muted` | neutral 500 | neutral 300 |
| `text.danger` | danger 700 | danger 400 |
| `border.default` | neutral 300 | neutral 700 |
| `border.input` | neutral 500 | neutral 500 |
| `border.danger` | danger 600 | danger 600 |
| `focus` | brand 700 | neutral 50 |

*Table 14.1: the semantic roles that change in the dark theme.*

What stays the same: the primary action (`action.primary`, `action.danger`, and their mouse hover states), `text.onAction`, and the spacing, radii, and fonts. The primary button on the dark theme is the same teal, with the same white text, which gives 5.8:1 on the teal.

There is a limit, and it must be stated. The shape of the primary button on the dark background gives 3.06:1, just above the 3:1 threshold; on mouse hover it drops to 2.3:1. The button stays recognizable because it has readable text, and the automatic check does not report it. A more polished dark theme would have a lighter green for `action.primary`: that would be a new primitive, to be proposed.

A second limit was fixed instead, and how it was fixed is worth telling. The first version of the dark theme assigned neutral 700 to `surface.subtle`, the same value as `border.default`. The Accessibility panel reported nothing, but a pair-by-pair calculation showed two defects:

- where a border sat on a subtle surface, the border disappeared: in the chips of the combo box, in the disabled field, in the secondary button on mouse hover;
- the read-only field, which has the `surface.subtle` background and the `border.input` border, gave 2.2:1, below the 3:1 required of a field border. It is an active field, which receives focus; in the light theme the same pair gives 4.3:1.

There was a single cause: a step was missing between neutral 700 and neutral 900. With the existing primitives, the only option was to lighten all the borders, even where they were already fine, so the fix was a new primitive, `color.neutral.800`, proposed and approved as `CLAUDE.md` requires, and assigned to `surface.subtle` in the dark theme. Now the border of the read-only field gives 3.07:1, and `border.default` stands out from the subtle background. The `Input` component did not change: it is the rule of this chapter applied to ourselves, a role that does not pass is fixed in the theme.

The fix has a price. Neutral 800 is closer to the background than 700: the subtle surface stands out less from the page, 1.2:1 against 1.7. The mouse hover on the secondary button and the active option of the combo box are therefore less evident; the active option stays recognizable thanks to the side bar in the focus color. And 3.07 is a narrow margin, like that of the primary button.

Finally, there is the danger button on mouse hover: 2.8:1 against the dark background. Like the primary, it relies on its text.

The text hierarchy also flattens. In the light theme the three texts give 18, 10, and 4.8:1 on the background; in the dark theme 17, 16, and 12. They all pass, but secondary text and body text can hardly be told apart anymore: another sign that the neutral scale was designed for the light theme.

No new role was needed. The fifteen existing roles are enough for the dark theme too: what was needed was two more primitives, `color.danger.400` and `color.neutral.800`.

The `Input` component shows the difference clearly: the code is the same, the values it reads change.

![Two panels side by side with the same primary button and the same text field: on the left the light theme, on the right the dark theme. Below, three roles with their values in the two themes: surface, body text, and focus](images/14-02-same-component-two-themes.svg)

*Figure 14.2: the same button and the same field in the two themes. The code does not change; the values of surface, text, and focus do.*

### Contrast is checked per theme

The contrast of chapter 2 is a property of a pair of colors, not of a color. The same red that passes on a white background may not pass on a dark one. This is why the check is repeated for every theme, and for every pair that the component uses.

The most instructive case is the error text. The red `danger 600`, used for the border, gives 3.7:1 on the dark background: enough for a border, which must reach 3:1, but not for text, which must reach 4.5:1. The lighter red `danger 400` gives 6.5:1. This is why error text and error border are two distinct roles, `text.danger` and `border.danger`: in the dark theme the first takes `danger 400`, the second stays `danger 600`.

![Table of seven pairs in the dark theme, each with its contrast ratio and the WCAG threshold: body text passes at 17.1:1, the border red fails as text at 3.7:1, the lighter red passes at 6.5:1](images/14-03-dark-theme-contrast.svg)

*Figure 14.3: seven pairs of the dark theme with their contrast. The border red is not enough for text: this is why error text and error border are two roles.*

The practical rule fits in one sentence: a role that does not pass is fixed in the theme, not in the component. If `text.danger` does not pass on the dark background, you change the value of `text.danger` in the dark theme, and the `Input` component stays as it is.

### Images, figures, and icons

An icon changes with the theme only if it is drawn with `currentColor` or with a role: with the fixed color `#0f172a` it becomes invisible on the dark background. The repository has no icons; the rule applies for when you add some.

For photographs and illustrations there is no automatic rule. A figure with a transparent background and dark text can only be read on a light page: either it has its own background, or it exists in two versions. The figures of this book have a white background drawn inside the file, so they stay readable even if the page that shows them is dark.

## Themes in the tokens

A theme is a replacement: it says which value a role takes when a certain theme is active. The repository writes it in `tokens/tokens.json`, in the `themes` group, with the same shape as the roles of `semantic`:

```json
"themes": {
  "dark": {
    "semantic": {
      "color": {
        "surface": {
          "default": { "$type": "color", "$value": "{color.neutral.900}" }
        }
      }
    }
  }
}
```

The value is a reference to a primitive, as in chapter 2: a theme never writes `#0f172a` directly. This way the rule of chapter 2 stays true in the dark theme too: changing a primitive changes all the roles that use it, in all themes.

The `themes` and `brands` groups are a convention of this project, not of the DTCG standard. A generic tool would read them as normal tokens, with the path `themes.dark.semantic.color.surface.default`; only the repository's build knows they are replacements. The standard's way is the Resolver module, introduced in Appendix A: common primitives in one file, one file of roles per theme, and a document that says how to combine them. It pays off when there are many themes and brands and the files multiply. Here there is one theme and one brand, and a single file reads better. The price is declared: whoever brings these tokens into another tool has to translate the two groups.

### From the file to the CSS variable

The build of chapter 6 was extended, without changing how it works for the base tokens. For every theme and every brand it writes a CSS block with an attribute selector:

```css
[data-theme="dark"] {
  color-scheme: dark;
  --color-surface-default: var(--color-neutral-900);
  --color-text-default: var(--color-neutral-50);
  /* ... */
}
```

The selector is an attribute, not `:root`. A theme therefore applies to the whole page, but also to a single container:

```html
<html data-theme="dark">
  <body class="bg-surface-default text-text-default">...</body>
</html>
```

The stories use the second option: each one sits in a container with its own theme.

The attribute has two limits. The first: it changes the variables, it does not paint anything. The container that receives it must use `surface.default` as its background and `text.default` as its text color, like the `<body>` of the example; without them, the components turn dark on a page that stays white. The second: the light theme is the starting value, and it has no block that sets its values back; `:root` only declares `color-scheme: light`, as shown later. Inside a dark container you cannot go back to light. This is not an oversight. A light island inside a dark container would break the theme and brand combination block described later, `[data-theme="dark"] [data-brand]`: that block applies to every brand inside the dark container, even inside the island, and there it would put an almost white focus on a white background. If a product asks for a light island, the way forward is an explicit light block and a rule by which the theme of the nearest element wins, with `@scope`: a change to the build, to be proposed.

The third limit concerns content shown above the page. A React portal (`createPortal`) mounts the content at the end of `<body>`, outside the container that carries `data-theme`: a window opened from a dark section would appear light. This is why the application puts the theme on `<html>`, which contains everything. A `<dialog>` opened with `showModal()`, or an element with the `popover` attribute, is shown above the page without moving in the DOM: the browser draws it in the *top layer* as if it were a sibling of the document root, but the element stays where it is, and it still inherits the theme variables from its container (verified in December 2026 on the CSS Positioned Layout 4 specification and on Chromium). If a portal is really needed, it must be mounted inside the theme container, or it must copy its attributes.

The build also writes the same blocks in `tokens/theme.css`, with the final values instead of the references. A page that loads only the Tailwind CSS, without `tokens.css`, thus has the dark theme for utilities such as `bg-surface-default`.

The build checks the themes as it checks the base tokens. `tokens/validate.mjs` verifies that every replacement:

- concerns a role that exists in `semantic`;
- has the same type as the role;
- points to an existing primitive, and not to a fixed value or another role;
- if it is a theme, declares whether it is light or dark (the section on `color-scheme` explains why).

A theme that writes `#0f172a` instead of `{color.neutral.900}` does not pass validation: the fixed value would escape the rule of primitives, and no contrast check would see it.

A theme that points to another role does not pass either, for example `surface.default` with the value `{semantic.color.text.default}`. The reference exists and has the right type, but the role it points to can in turn change with the theme or the brand, and the final value would depend on the order of the blocks. A theme chooses primitives, which never change.

![Four steps from left to right: the primitives with the fixed values, the semantic roles, the theme block that replaces only the roles that change, and the component that reads the role without knowing the active theme](images/14-04-cascade-primitives-roles-theme.svg)

*Figure 14.4: from the primitive to the component. The theme block replaces only the roles that change; the component reads the role and does not know which theme is active.*

## Themes in CSS

A theme has to be chosen somehow. There are three ways, and the repository uses only one.

**`prefers-color-scheme`** follows the preference of the operating system. It is the right starting point, but on its own it does not let you choose: someone whose system is set to light but who wants the application dark has no way to say so.

**`light-dark()`** is a CSS function that chooses between two values based on the `color-scheme` property of the element. The build could write every role as `light-dark(light, dark)`, in a single block. It works for two themes and only for colors: a third theme, such as high contrast, or a brand does not fit.

**The `data-theme` attribute** is the repository's way. The theme is a value that the application sets, and the CSS reads it with a selector. This allows the user's choice, and it lets the stories fix a theme for each one.

### `color-scheme` and native controls

The `color-scheme: dark` property in the theme block does not change the colors of the design system: it tells the browser that native controls, such as scroll bars and the fields the system does not draw, must use the dark version. Without this line, a white scroll bar appears on a black page.

The value is not the name of the theme. `color-scheme` accepts only `light` and `dark`, and a theme may be called `high-contrast` or `night`. This is why every theme declares it in the token file, with the `$extensions` property, which the DTCG standard reserves for a tool's own data:

```json
"dark": {
  "$extensions": { "design-system-ai.color-scheme": "dark" },
  "semantic": { "...": "..." }
}
```

The build copies that value into the CSS block, and validation rejects a theme that does not declare it. Without this rule a `high-contrast` theme would produce `color-scheme: high-contrast`, a line that the browser ignores without saying anything.

The starting theme declares its own too: the build writes `color-scheme: light` in `:root`, before the theme blocks, which replace it because they come later in the file. The line matters when the page tells the browser that it supports two themes, as in the script of the next section. Without it, with a dark operating system and the "light" choice saved, the page would have the light colors of the design system and dark scroll bars and native controls.

The name of the key follows a recommendation of the DTCG standard: the keys of `$extensions` should use reverse domain notation, like the names of Java packages, so as not to clash with those of other tools. A company system would use its own domain, for example `com.company.color-scheme`; this project, which does not have one, uses its name as a prefix.

### The user's choice

The design system does not save the choice, and the example application has no theme selector: the theme is tried out in the catalog. A real application starts from the system preference, saves the user's choice, for example in `localStorage`, and sets it back as an attribute on load. This needs JavaScript: CSS cannot write an attribute.

The risk is a flash: the page appears light for a fraction of a second and then turns dark. You avoid it by setting the attribute before the body of the page is drawn, with a small script in the `<head>`:

```html
<meta name="color-scheme" content="light dark">
<script>
  (function () {
    var allowed = ['light', 'dark'];
    var theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      var saved = localStorage.getItem('theme');
      if (allowed.indexOf(saved) !== -1) theme = saved;
    } catch (e) {
      // Blocked storage (private mode, company policies): the system theme stays.
    }
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
```

Every line has a reason. The `meta` tells the browser, even before the CSS, that the page has two themes: the initial background follows the system instead of staying white. As soon as the attribute and the CSS are there, the `color-scheme` line of the chosen theme decides, including that of the light theme in `:root`: so scroll bars and native controls follow the user's choice, not the system's. The function that runs immediately leaves no global names. `localStorage` can throw an error, and without `try` the script would stop, leaving the page light. The list of allowed values discards an old or hand-written value. And the system preference is the fallback when there is no saved choice. The application of Appendix C uses this pattern, with the key and the JSON of its preferences (step C12).

Three cases remain outside this pattern. With several tabs open, a choice made in one does not reach the others until they are reloaded: the `storage` event reaches them. With server-side rendering, the theme is read from a cookie, and the server writes the attribute directly into the HTML. With a strict Content Security Policy, an inline script does not run without a `nonce` or its hash in the policy.

### System preferences

The dark theme is not the only preference that the operating system passes to the page. Three media queries matter for a design system:

- **`forced-colors: active`**: Windows high contrast replaces the page colors with the user's. It is not a theme to design: it is a check to pass, with signals made of borders and not of backgrounds (chapter 3, "Known limits" box).
- **`prefers-contrast: more`**: the user asks for more contrast. It is the natural gateway to a high-contrast theme, which the system does not have (the frequently asked questions discuss it): the theme would be activated by this preference as the dark theme is by `prefers-color-scheme`.
- **`prefers-reduced-motion: reduce`**: the user asks for less motion. Today no component is animated: there is no `transition`, `animation`, or `@keyframes` in the component CSS. This is why `CLAUDE.md` has a rule for the future: a new animation or transition respects `prefers-reduced-motion`.

### Tailwind and the `dark:` variant

If the tokens change by themselves, is `dark:` still needed? No, and that is why the theme is written in the tokens and not in the classes. A utility such as `bg-surface-default` reads `--color-surface-default` at drawing time, so it changes with the theme without a second class.

The `dark:` variant would bring the choice of theme back into every page, class by class: every element would have to repeat two values, and a third theme would need a third variant. There is also a technical risk. By default, in Tailwind `dark:` follows the preference of the operating system, not the `data-theme` attribute: a page could have half of its colors chosen by the user and half by the system. You can tie `dark:` to the attribute, with `@custom-variant`, but the first problem remains. The `npm run lint:css` check therefore has one more rule: a class with the `dark:` variant is an error, even if the utility exists.

## More brands

A brand is a different identity for a product of the same company, or for a customer that uses the design system as a white label. What changes between two brands depends on the contract the company has with its products. Usually these change:

- the brand colors, in particular the primary action;
- the font, if the brand has its own typeface;
- the radii, if the brand is softer or more angular.

What does not change:

- the spacing, which is a matter of readability and of touch targets (chapter 5);
- the behavior of the components: keyboard, focus, error messages;
- the contrast checks, which remain those of the theme.

The repository shows the simplest form: one brand, `brand-2`, which replaces three roles: the primary action, its mouse hover, and the focus outline. The brand colors are in two new primitives, `color.brand2.600` and `color.brand2.700`, and the `brands` group links them to the roles. In a real project the group has the name of the brand, not a number.

```json
"brands": {
  "brand-2": {
    "semantic": {
      "color": {
        "action": {
          "primary": { "$type": "color", "$value": "{color.brand2.600}" },
          "primaryHover": { "$type": "color", "$value": "{color.brand2.700}" }
        },
        "focus": { "$type": "color", "$value": "{color.brand2.700}" }
      }
    }
  }
}
```

The build writes the brand as a `[data-brand="brand-2"]` block. The selector is an attribute, as for the theme: a container can have a different brand from the rest of the page.

![Two rows of buttons: in the default brand the primary button is teal, in brand 2 it is purple; secondary and danger stay the same. On the right, the three roles replaced by the brand and the list of what does not change](images/14-05-brand-two-action-and-focus.svg)

*Figure 14.5: brand 2 replaces three roles, primary action, its mouse hover, and focus. Spacing, fonts, radii, and the other variants remain the system's.*

The focus is part of the brand because in the light theme it is a brand color: without the replacement, the purple product would have the green outline of the first brand.

The brand also goes through the contrast check. White on the purple `color.brand2.600` gives 7.4:1, so `text.onAction` does not change. The purple `color.brand2.700` on white gives 9.6:1, more than the 3:1 required of the focus.

### Brand and theme together

Brand and theme both replace `focus`. On the same element the two selectors have the same specificity, and the block written later in the file wins. The build writes the brands first and then the themes: the theme wins. In the dark theme, the focus of brand 2 therefore stays almost white, because dark purple would not be visible on the dark background. The general rule: a brand proposes, the theme has the last word on the roles whose contrast it has checked.

The order in the file, however, is not enough. In an application the most common case is a different one: the theme on `<html>`, the brand on a section of the page. A CSS variable applies from the point where it is defined downward, and the nearest element wins: inside that section the focus would turn purple again, at 1.9:1 on the dark background, that is, invisible. This is why the build writes a third block, with only the roles that theme and brand both replace:

```css
[data-theme="dark"] [data-brand] {
  --color-focus: var(--color-neutral-50);
}
```

The selector says "an element with a brand, inside a dark theme": it redefines `focus` right on the brand's element, and it has two attributes against one, so it wins. This way "the theme wins" is true in all three cases: same element, brand inside the theme, theme inside the brand. The block is generated: if tomorrow a brand replaces another role that the theme also touches, it appears by itself.

The limit of the mechanism is that a brand cannot have different values per theme. The purple is the same in light and dark, and on the dark background the shape of the button gives 2.4:1, and 1.85:1 on mouse hover: it relies on its text, like the green. These pairs below the threshold are not hidden: they are the list of known limits of `tokens/contrast.mjs` (chapter 17), each with its minimum, and a declared debt of the system (chapter 18). A brand with dark colors of its own needs an entry for every brand and theme pair. With many brands, this is the point where the Resolver pays off.

### When a brand asks for an exception

Sooner or later a brand will ask for a component that does not exist in the design system, or for a color that is not a role. The answer is not to add an exception for that brand. There are three questions to ask:

1. Does the need exist for the other brands too? If so, it is a new role, and it is added to all of them.
2. Does the need change the behavior, or only the look? If it changes the behavior, it is a new component or a new variant, to be discussed with whoever maintains the design system, not an exception.
3. Is the value a new primitive? Then it is proposed as a token, as `CLAUDE.md` says, before it goes into the file.

A reasoned no is a valid answer. A yes is given when the need is of the same kind as the others, and the exception becomes a role.

> **When a third level is needed.** The system has two levels of tokens, primitive and semantic (chapter 2). Many large systems have a third, component tokens, such as `button.primary.background`. It is needed when these signals appear:
>
> - a brand wants to change a component without changing the shared role: the purple button, but the links in the previous color;
> - two teams override the same component in different ways;
> - a role is used by only one component, and so it is already a component token under another name.
>
> The decision is made by whoever owns the system, as in chapter 18, not by whoever has the problem. And the rule is the same as for themes: a component token always points to a semantic token, never to a primitive or a fixed value, so the theme and the contrast keep working.

## Density

Density is the third axis, and in this chapter it stays a proposal. An enterprise application shows a lot of data, and a comfortable table shows too few rows for someone who has to read hundreds of them. A compact mode reduces the spacing, and with it the height of rows and fields.

The constraint is the minimum height of touch targets, set in chapter 5. The `target.min` token (2.75 rem, that is, 44 px) is not reduced in compact mode: a smaller button would no longer be tappable on a touch screen. So density changes the spacing, but not the minimum height of the controls.

To add it, you would need the same mechanism as the theme, applied to spacing: a `densities` group in the token file and a `[data-density="compact"]` block that assigns smaller values to the variables the components already read, such as `--space-md`. The component keeps writing `var(--space-md)` and does not know which density it is in. The compact values would be new primitives, for example `space.compact.sm` and `space.compact.md`, used only by the density block, as `color.brand2.600` is used only by the brand. A component that read `--space-compact-md` directly would have to know the density: that is the mistake to avoid.

We did not add them: they are new tokens, and `CLAUDE.md` asks for them to be proposed first. Validation would also need to be extended, since today it accepts replacements only inside `semantic`, while spacing values are primitives. The proposal is the outcome of this section; the exercise asks you to write it.

## Themes in the catalog

The theme is checked at two levels: the token build, which validates the replacements, and the Storybook catalog, which shows them.

Next to the Language, Format, and Time zone selectors of chapters 10, 11, and 13, Storybook has two new selectors in the toolbar: **Theme** (Light or Dark) and **Brand** (Default or Brand 2). They are two `globalTypes` in `.storybook/preview.tsx`, and a decorator turns them into attributes on the container of every story:

```tsx
const themeDecorator: Decorator = (Story, context) => {
  const theme = context.parameters.theme ?? context.globals.theme;
  const brand = context.parameters.brand ?? context.globals.brand;
  return (
    <div
      data-theme={theme === 'dark' ? 'dark' : undefined}
      data-brand={brand === 'brand-2' ? 'brand-2' : undefined}
      className="bg-surface-default text-text-default p-md"
    >
      <Story />
    </div>
  );
};
```

The container does the two things described earlier: it carries the attributes, and it paints the background with `surface.default`. There is no `if` that chooses a color: the decorator writes an attribute, and the CSS does the rest.

The toolbar selector applies to all stories. A story can fix its own theme with `parameters`, which wins over the toolbar:

```tsx
export const DarkTheme: Story = { parameters: { theme: 'dark' } };
```

This way a dark story stays dark even when the toolbar is on Light, and the accessibility check always verifies it in its own theme.

The theme decorator works together with the language decorator: one wraps the other, and neither knows about the other. The theme stories of `Button` and `Input` take their texts from the keys, as rule 12 requires, so every theme can be seen in every language. The stories of `Card`, `Grid`, `Table`, and `ComboBox` still have their texts written in English in the code, like their stories of chapter 10: they stay in English whatever language you select.

Every component has at least one story in the dark theme:

- `Button/VariantsLightTheme` and `Button/VariantsDarkTheme`: the three variants and the disabled state;
- `Button/PrimaryBrandTwo` and `Button/VariantsBrandTwoDarkTheme`: the second brand, alone and together with the dark theme;
- `Input/StatesLightTheme` and `Input/StatesDarkTheme`: default, with hint, with error, disabled, and read-only;
- `Card/DarkTheme`, `Grid/DarkTheme`, and `Table/DarkTheme`;
- `ComboBox/OpenListDarkTheme`, `ComboBox/SingleErrorDarkTheme`, and `ComboBox/MultipleDarkTheme`: the open list is the riskiest state, because the list sits above the background and has an active option;
- `DateText/InstantDarkTheme`: `DateText` has no colors of its own and inherits the text color of its container. The story verifies exactly this: the date and the time zone name are light on the dark background without a line of CSS.

None of the seven components was modified for these stories. All the stories of the catalog, old and new, pass the accessibility check without violations.

The automatic check has limits, and in the dark theme they weigh more. It does not measure the contrast of states that the story does not show, such as mouse hover and focus, and it does not judge the shape of a button against the background. The numbers in this chapter for those cases come from a separate calculation, not from the panel.

### How many combinations

Two themes, two brands, and two densities make eight combinations for each story. With the five languages of chapter 10 they become forty, and with the six format regions of chapter 11 two hundred and forty, without counting the time zones. The catalog has about fifty stories: about twelve thousand screens, and every new axis multiplies the count. You do not need to try them all. The criterion: you check a combination when a role that the component uses changes.

- The dark theme changes surfaces, texts, and borders, which all the components use: one dark story per component, on the riskiest states.
- Brand 2 changes `action.primary` and `focus`: the primary button is enough, plus one story with brand and theme together to check which one wins.

Visual testing, which compares the look over time, is left to chapter 17.

## Rules for AI

`CLAUDE.md` has three new rules:

- **Rule 13, themes and brands in components.** No color tied to a theme or a brand appears in components, and there are no conditions such as `if (theme === 'dark')` in the code: the theme is an attribute that the CSS reads. With Tailwind, the `dark:` variant is not used.
- **Rule 14, themes and brands in tokens.** A theme or a brand replaces only roles already present in `semantic`, with references to primitives, and a theme declares whether it is light or dark. A new brand is an entry in `brands`, not a copy of the components. If theme and brand replace the same role, the theme wins, even when they are on different elements.
- **Rule 15, contrast per theme.** A color changed in the dark theme is checked on the dark background: 4.5:1 for text, 3:1 for field borders and focus. A role that does not pass is fixed in the theme. The rule also asks you to compute the pairs that the panel does not see, such as a border on `surface.subtle`.

The first two have an automatic check: `lint:css` rejects `dark:`, and `validate.mjs` rejects a theme with a fixed value, with a reference to another role, with a role that does not exist, or without a declared `color-scheme`. The third, in this chapter, does not: the contrast of the themes is computed by hand. Chapter 17 automates it with `tokens/contrast.mjs`, and rule 15 of the `CLAUDE.md` at the end of the book names that check.

An example prompt for adding a brand is in `ai/example-prompts.md`. It asks the assistant to add the primitives and the entry in `brands`, and not to touch a component. It also asks for three contrasts: white on the button color, the focus on white, and the button color on the dark background, which for brand 2 is the weak point. The rule of not inventing tokens stays the same as always: the prompt asks for the primitives to be proposed before they are written.

## The repository after this chapter

The active version of the design system is `design-system/chapter-14/`. It starts from the version of chapter 13: it already has the texts by key of chapter 10, the user formats of chapter 11, the dates of chapter 12, and the time zones of chapter 13, with their checks.

Compared with chapter 13, these change:

- `tokens/tokens.json`: four new primitives (`color.danger.400`, `color.neutral.800`, `color.brand2.600`, and `color.brand2.700`), the `themes` and `brands` groups, the `$description` that explains them, and the `color-scheme` declared by the theme;
- `tokens/lib.mjs`, `tokens/build.mjs`, `tokens/validate.mjs`: reading, generating, and validating themes and brands;
- `tokens/tokens.css` and `tokens/theme.css`: `color-scheme: light` in `:root` for the starting theme, then the blocks `[data-brand="brand-2"]`, `[data-theme="dark"]`, and `[data-theme="dark"] [data-brand]`, in this order, generated and not edited by hand; `tokens/tokens.ts` is also regenerated, with the new primitives;
- `.storybook/preview.tsx`: the Theme and Brand selectors in the toolbar, next to Language, Format, and Time zone, and the decorator that applies the attributes;
- `styles/app.css`: it also reads `.storybook/`, so that the container classes are generated;
- `styles/lint.mjs`: the rule that rejects the `dark:` variant;
- `src/ui/*.stories.tsx`: the dark theme stories for all seven components, `DateText` included, and the brand 2 stories for `Button`;
- `docs/usage-rules.md` and the `README.md` files of `button` and `input`: the section on themes and brands;
- `package.json`: the name and version of the chapter.

Outside the folder, these change: `CLAUDE.md` (active version and rules 13, 14, and 15), `ai/example-prompts.md` (the prompt for a new brand, and the translation prompt, which now points to the glossary), and the indexes of the two `README.md` files.

The CSS in `components/` and the React components in `src/ui/` do not change. This is the most important check of the chapter: if a component has to change for the theme, the problem is in the component, not in the theme.

The `design-system/chapter-13/` folder does not change: it stays the historical version.

## Try it

1. Go into the design system folder and install the dependencies, if you have not done so already:

   ```bash
   cd design-system/chapter-14
   npm ci
   ```

2. Check the tokens and the generated files:

   ```bash
   npm run check:tokens
   ```

   The command must say that the tokens are valid and that the generated files are up to date. If you edit `tokens.json` without regenerating, `check:tokens` reports it.

3. Start the catalog:

   ```bash
   npm run storybook
   ```

4. Open `Components/Input` and choose the **States Dark Theme** story. The field with an error shows the message in light red. In the Accessibility panel, the Violations tab must report zero violations.

5. In the toolbar, choose **Theme: Dark** and open a story that does not fix the theme, for example `Components/Button` > **Primary**. The button stays teal and the background turns dark. Then choose **Brand: Brand 2**: the button turns purple.

6. Open `Components/ComboBox` > **Open List Dark Theme**: the list opens by itself, and the active option stands out from the others.

7. Run the full check:

   ```bash
   npm run check
   ```

   The check must finish without errors, Storybook build included.

## Frequently asked questions

**Do I need a dark theme for every brand?**
No, as long as the brand accepts the same colors in both themes: brand 2 uses the dark theme of the design system as it is. If a brand asks for different colors in the dark theme, the mechanism of this chapter is not enough, because an entry of `brands` applies to all themes. You need an entry for every brand and theme pair, or the Resolver.

**Is the dark theme written by hand, or does the design system generate it?**
It is written by hand: a theme decides which roles change and with which primitives, and the choice belongs to whoever designs. The build generates the CSS from that choice, and the contrast check says whether it is good.

**Why is the theme an attribute and not a `.dark-theme` class?**
For the same reason the component does not know the theme: an attribute on a container applies to everything inside it, and the same selector works for the whole page and for a story.

**Can I use `prefers-color-scheme` together with themes?**
Yes, and it is the recommended behavior: the system preference is the starting value, and the user's choice overrides it. You need a script that reads both and writes `data-theme`, like the one in the section "The user's choice". The design system does not include it; the application of Appendix C does.

**Do I need a high-contrast theme?**
It is a theme like the others: a set of replacements of the roles. It declares in `$extensions` whether it starts from light or dark, and it must be checked like the dark theme, with the higher contrast that the use case requires. It is not included in this chapter.

## Summary

A theme is a set of values for the same semantic roles. The dark theme changes eight roles, and each one is chosen for a purpose, not by inversion. Contrast is checked per theme and per pair, and a role that does not pass is fixed in the theme. Themes and brands are replacements of the roles written in the token file, with references to primitives, and the build turns them into CSS blocks with an attribute selector. It is a convention of the project, not of the standard. When theme and brand touch the same role, the theme wins, on the same element or nested. The component does not know which theme or brand is active: it reads a role, as in the previous chapters, and none of the seven components was modified. The dark stories and the selectors in the Storybook toolbar make the result visible, and the accessibility check verifies it, within its limits. Density stays a proposal, because it introduces new tokens, and that is why it is proposed first.

## Common mistakes

- **In the dark theme, a piece of a component stays light, or disappears.** That piece has a fixed color, such as `#0f172a`, or uses a primitive such as `--color-neutral-900`: it does not go through a role, so the theme does not reach it. Look in the component's CSS for values that start with `#` and for variables that are not roles, and replace them with the semantic role.
- **The components turn dark, but the page stays white.** The attribute changes the variables, it does not paint the background. The container with `data-theme` must have `surface.default` as its background and `text.default` as its text color.
- **A window or a menu appears light on a dark page.** The content is mounted with a portal at the end of `<body>`, outside the container with `data-theme`. Use `<dialog>` or `popover`, which stay in their place in the DOM, or put the theme on `<html>`.
- **The dark theme does not apply to a container.** The selector is `[data-theme="dark"]`, not `:root`: the attribute goes on the container or on one of its ancestors, and it applies to everything inside.
- **In the dark theme, the focus of brand 2 is not purple.** This is intended: theme and brand both replace `focus`, and the theme wins, even if the brand is on an element inside the theme's element.
- **`lint:css` rejects a class that starts with `dark:`.** The variant is not used: write the role utility, such as `bg-surface-subtle`, which already changes with the theme.
- **Error text is unreadable in the dark theme.** The `text.danger` role is using a red that is too dark. The right value is `danger.400`; the contrast check in the table explains why.
- **`check:tokens` reports a role that does not exist.** An entry of `themes` or `brands` replaces a role that is not in `semantic`, for example `surface.defualt`. The message gives the exact path.
- **The toolbar shows Dark but the story stays light.** The story fixes the theme with `parameters.theme`, and the parameter wins over the toolbar. This is intended: that story documents a specific theme. To try the selector, open a story without the parameter.
- **The build says "the value must be a reference to a primitive".** A theme wrote a fixed color instead of a primitive. Write `{color.neutral.900}`, not `#0f172a`.
- **Validation says "reference to another role".** A theme pointed to a role of `semantic` instead of a primitive. Choose the primitive that that role uses in the theme you are writing.
- **Validation says that `$extensions` is missing.** A new theme has not declared whether it is light or dark. Add `"$extensions": { "design-system-ai.color-scheme": "dark" }`, or `"light"`.
- **In the dark theme, a border disappears on a subtle surface.** Two roles took the same primitive, as would happen to `border.default` and `surface.subtle` if both used `neutral.700`. Do not fix it in the component: change the value of one of the two roles in the theme, and if no primitive fits, propose a new one.

## Review questions

The chapter is complete when:

- `npm run check:tokens` finishes without errors, with the generated files up to date;
- `tokens/tokens.json` contains `themes.dark` and `brands.brand-2`, and every replacement points to a primitive;
- `tokens/tokens.css` declares `color-scheme: light` in `:root`, and contains the `[data-brand="brand-2"]` block and, after it, the `[data-theme="dark"]` and `[data-theme="dark"] [data-brand]` blocks;
- the Theme selector and the Brand selector appear in the Storybook toolbar;
- each of the seven components has at least one story in the dark theme, and no CSS file in `components/` and no component in `src/ui/*.tsx` (stories excluded) has changed compared with chapter 13;
- all the stories show zero violations in the Accessibility panel;
- a class with `dark:` makes `npm run lint:css` fail;
- `npm run check` finishes without errors, Storybook build included.

## Exercise

Write the compact density proposal as if you were presenting it to whoever maintains the design system, without adding tokens. List the new primitives that would be needed (for example `space.compact.sm` and `space.compact.md`), which variables they would replace in the `[data-density="compact"]` block, and why `target.min` does not change. Also explain why no component should read those primitives directly. Then ask for approval, as the token rule of `CLAUDE.md` says.

As a code exercise, add the `Table/ManyRowsDarkTheme` story following the model of `Table/DarkTheme`: fix the theme with `parameters.theme`, use the forty rows of `ManyRows`, and check that the Accessibility panel reports no violations. Then try to break the theme: in `components/table/table.css` replace a role with a fixed color, look at the dark story, and put the role back. Finally, write a second proposal, on the model of neutral 800: a lighter green for `action.primary` in the dark theme, with the contrasts that would change for the shape of the button and for the white text.

## Chapter sources

Addresses checked in December 2026. The complete list, with the chapters that use each source, is in Appendix D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
