<!--
Level: beginner
Dependencies: chapter 1
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 2: design tokens

**Level: beginner.** By the end of this chapter, you will know how to define tokens in the DTCG format, tell primitive tokens from semantic tokens, give them a name, and check the contrast of color pairs.

Chapter 1 said that colors, spacing, and fonts must be data, not values scattered in the code. This chapter defines them: how they are written, how they are named, and how they are organized, so that a brand change happens in one place only.

## What a token is

A token is a design value with a name. The name is what people, components, and the AI read; the value is what changes when the brand changes.

In the file `design-system/chapter-02/tokens/tokens.json`, every token has a value and a type, written according to a standard: the format of the Design Tokens Community Group, described in the next section. Here is a color:

```json
"brand": {
  "600": {
    "$value": {
      "colorSpace": "srgb",
      "components": [0.121569, 0.435294, 0.470588],
      "hex": "#1f6f78"
    },
    "$type": "color"
  }
}
```

In CSS, the same token is a variable:

```css
--color-brand-600: #1f6f78;
```

## The standard: the DTCG format

### What it is

The Design Tokens Community Group (DTCG) is an open working group, hosted by the W3C, that brings together people from the main design and development tools. Its task is to define a common format for writing tokens in a JSON file. The first stable version of the specification is 2025.10, and it is the one the book uses.

One clarification: a W3C Community Group does not produce official W3C standards, as HTML and CSS are. The DTCG specification is an agreement among the people who build the tools. It is, however, the only common format for tokens, and it is the one the tools are converging on.

### What it defines

The specification sets a few rules, all visible in the `tokens.json` of the repository:

- **Tokens and groups.** A token is an object with `$value`. An object without `$value` is a group, which serves to organize the names: `color` → `brand` → `600`.
- **The `$` symbol.** The properties of the specification start with `$` (`$value`, `$type`, `$description`), so they are not confused with token names.
- **Explicit types.** `$type` says what the value is: `color`, `dimension`, `fontFamily`, `fontWeight`, `number`, and others, such as `duration` or `shadow`.
- **Structured values.** A color is an object with the color space (`colorSpace`), the numeric components, and, optionally, the `hex`. A dimension has a number and a unit: `{ "value": 16, "unit": "px" }`. A font family is a list of names; a weight is a number, such as `500`.
- **References.** A token can point to another one with its path in curly braces: `"{color.brand.600}"`. This is how semantic tokens are written.
- **Descriptions.** `$description` explains what a token is for. For the AI, as the rest of the chapter shows, it is the most useful part.

The standard has many types and rules that this chapter uses only in part. For each of them, with examples and the most common mistakes, see [Appendix A: the DTCG standard](appendix-a-dtcg.md).

### Why use it

You could invent a format of your own, a shorter one. There are four good reasons not to.

1. **You do not have to explain the format to anyone.** A tool or a colleague who knows the specification reads the file without instructions. The same holds for the AI: the specification is public and documented, so the model knows its structure and respects it when it adds a token.
2. **Types make checks possible.** If a token says `"$type": "color"`, a script can verify that the value really is a color, and that every reference points to an existing token. With a free-form format, every check must be written from scratch. Chapter 6 uses exactly these types.
3. **One file, several targets.** Transformation tools such as Style Dictionary or Terrazzo read the DTCG format and generate CSS, code for iOS and Android apps, or variables for design tools. The token file stays the source of truth, and the copies are generated instead of written by hand.
4. **The format does not expire.** When you change tools, the tokens stay valid. A format invented for one project has to be migrated every time.

### What it costs

The standard also has a price, and it is fair to look at it.

- **It is long.** A color takes about ten lines instead of one. At a glance, the file is less comfortable to read than a list of CSS variables.
- **You cannot write it from memory.** The `components` of a color are the red, green, and blue values divided by 255. Nobody computes them in their head: later in this section you find how to get them.
- **The `hex` is a second copy.** It stays because it is readable and almost every tool understands it, but it must match the `components`. The check in chapter 6 will verify this too.
- **Support is still in progress.** Tools adopt the new features of version 2025.10, such as colors as objects, one release at a time. Before choosing a transformation tool, check which version of the specification it reads.

Why accept it, then, in a book that asked for plain files in chapter 1? Because "plain" does not mean "short." A well-known format, with explicit types and descriptions, is easier to understand for a newcomer and for the AI than a short format that only you know. Length is a cost of writing; an invented format is a cost of understanding, paid every time someone reads the file.

### How to write a color

To add a color, it is best to start from the hex and derive the `components`. Open the browser console (F12, Console tab) and paste this line, with your color in place of `16a34a`:

```js
"16a34a".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
```

The result, `[0.086275, 0.639216, 0.290196]`, goes in the `components` field, and the hex in the `hex` field. If you work with an AI assistant, you can also ask it to add the token: it knows the specification and does the math. Check, however, that the hex is the one you asked for.

## Two token levels: primitive and semantic

For colors, the system has two token levels.

| Level | Example | Question it answers | Who uses it |
|---|---|---|---|
| **Primitive** | `color.brand.600` = `#1f6f78` | Which color is it? | Only semantic tokens |
| **Semantic** | `semantic.color.action.primary` → `color.brand.600` | What is it for? | Components and pages |

*Table 2.1: the two levels of color tokens.*

The semantic token points to a primitive token. The `button` component does not know that `action.primary` is teal: it only knows that it is the color of the primary action.

This separates two things that change for different reasons:

- If the brand changes color, you change the primitive token. All the roles that point to that value change together, and the components are not touched.
- If the role of a color changes (for example, the primary action moves from the brand color to a darker color), you change the semantic token. The primitive token stays as it is.

The same mechanism makes a dark theme possible: the frequently asked questions discuss it.

### What about spacing, radii, and fonts?

Spacing, radii, and typography have only one level: the component uses `--space-md`, `--radius-md`, or `--font-size-md` directly. This is a deliberate choice. For a color, the question "what is it for?" has very different answers (action, text, border, error), and the value often changes with the brand. A spacing value `md`, by contrast, already means "the medium space," and a brand change rarely touches it.

A semantic level for spacing too (for example `space.inset.button`) becomes useful when the system grows and several components must change together. For now it would add names without adding meaning. The rule of the system is therefore: **for colors, components use only semantic tokens; for everything else, they use the scale tokens.**

In the repository, `tokens.json` has two parts: the primitive tokens, in `color`, `space`, `radius`, and `typography`, and the semantic color tokens, in `semantic.color`. The semantic tokens are all references, for example `"{color.brand.600}"`, and each one has a `$description` that says where it is used.

![Three blocks connected by arrows: primitive tokens, semantic tokens, and components. Primitive tokens say which color it is, semantic tokens what it is for, and components use semantic tokens for colors](images/02-01-two-token-levels.svg)

*Figure 2.1: the two token levels and who uses them. The arrows follow the path of the value: from the primitive token to the semantic token, from the semantic token to the component.*

### From the file to the button: the path of a color

A color goes through four steps before it appears on a page. Follow it for the primary action of the button.

1. **`tokens.json`**: `color.brand.600` contains the color `#1f6f78`, written as an object according to the specification. `semantic.color.action.primary` contains the reference `{color.brand.600}`.
2. **`tokens.css`**: `--color-brand-600: #1f6f78;` and `--color-action-primary: var(--color-brand-600);`.
3. **`button.css`**: `.button--primary { background-color: var(--color-action-primary); }`.
4. **The browser** applies the color to the `<button class="button button--primary">` element.

If the brand changes one day, the path stays the same. You change step 1, the value changes at the end of the chain, and the button is not touched.

The name changes slightly from JSON to CSS. This table shows the correspondences in the system:

| In the JSON | In the CSS |
|---|---|
| `color.brand.600` | `--color-brand-600` |
| `semantic.color.action.primary` | `--color-action-primary` |
| `semantic.color.action.primaryHover` | `--color-action-primary-hover` |
| `space.md` | `--space-md` |
| `radius.md` | `--radius-md` |
| `typography.fontSize.md` | `--font-size-md` |
| `typography.fontWeight.medium` | `--font-weight-medium` |
| `typography.lineHeight.body` | `--line-height-body` |

*Table 2.2: how token names go from the JSON to the CSS.*

There are three rules: the `semantic` and `typography` groups disappear, dots become hyphens, and names in *camel case* (`primaryHover`, `fontSize`) become *kebab case* (`primary-hover`, `font-size`). In this version the correspondence is applied by hand: from chapter 6, a script will apply it.

## How to name a token

The name is the most important part, and the most underestimated. Four rules:

1. **Name by role or by scale, never by appearance.** `action.primary` (role) and `brand.600` (scale) are fine. `dark-blue` is not: the blue may become green, and the name would stay wrong.
2. **Use a regular structure:** category, role, and state if any. For example, the category `color`, the role `action.primary`, and the *hover* state give `semantic.color.action.primaryHover`. The state (*hover*, *focus*, *disabled*) is not a variant: the variant is a version of the component, such as `primary` or `danger`.
3. **Use regular numbering.** The numbers 50, 100, 300, 500, 700, 900 indicate lightness: the higher the number, the darker the color. Not every step has to exist: the numbering leaves room to add a step in between, when needed, without renaming the others.
4. **Keep few tokens.** If two tokens have the same role and the same value, keep one. Hundreds of tokens that nobody uses are worse than twenty used by everyone.

| Avoid | Better | Why |
|---|---|---|
| `dark-blue` | `action.primaryHover` | The name says what it is for, not how it looks |
| `gray2` | `text.muted` | The name says when to use it |
| `color1` | `brand.600` | A scale has a meaning in order |
| `button-bg` | `action.primary` | In a small system, a shared role applies to all components and not only to the button. When a third level is needed, that of component tokens, chapter 14 covers it |

*Table 2.3: token names to avoid and better alternatives.*

## The scales of the system

Each token family has a small, clear scale.

- **Neutral colors**: 50, 100, 300, 500, 700, 900. They are used for text, borders, and surfaces. Steps 200, 400, 600, and 800 are missing because no role uses them for now: a step is added when it is needed, not to complete the series.
- **Brand colors**: 600 and 700. Step 600 is the base color. Step 700, darker, is used for the *hover* state and the focus outline.
- **Status colors**: `danger` with 600 and 700, for destructive actions. A similar scale will be added for success or warning messages: it is the exercise of this chapter.
- **Spacing**: xs 4px, sm 8px, md 16px, lg 24px, xl 32px. The base step is 4 px: all values are multiples of it, and they are easy to remember.
- **Radii**: sm 4px and md 8px. Two values are enough for a consistent system.
- **Typography**: system font, four sizes (from 14 to 24 px), three weights, and a line height of 1.5. The system font avoids downloads and external dependencies.

The number of values is deliberately low. Every extra value is one more choice the AI can make at random.

## The missing token

Sometimes a screen needs a color the system does not have. The temptation is to write it directly in the component. The correct procedure is different:

1. Ask yourself whether a suitable role already exists. Almost always it does. If the case concerns a single screen, also ask yourself whether that screen really needs to be different from the others.
2. If you really need a new role, first add the primitive token, if a new value is needed.
3. Then add the semantic token that uses it, with its `$description`, and copy both into `tokens.css`.
4. Only then use it in the component.

This way the new color stays in the system, and the next screen finds it.

If you work with an AI assistant, the procedure changes in one respect: the assistant does not add tokens on its own. `CLAUDE.md` asks it to report the case and propose the addition, and you decide. This is how you prevent every request from leaving a new token in the system.

## Contrast is a property of tokens

A color is not evaluated on its own: it is evaluated next to the color it sits on. The most widely used criterion is level AA of the WCAG, the international guidelines for the accessibility of web content. It requires at least:

- **4.5:1** for normal text;
- **3:1** for large text (from 24 px, or from 18.7 px in bold);
- **3:1** for the non-text elements needed to understand the interface, such as the focus outline or the border of a field.

For the colors of the system:

| Pair | Ratio | Threshold | Result |
|---|---|---|---|
| White text on `action.primary` | 5.83:1 | 4.5:1 | Passes |
| White text on `action.danger` | 4.83:1 | 4.5:1 | Passes |
| `text.secondary` text on white | 10.35:1 | 4.5:1 | Passes |
| `text.muted` text on white | 4.76:1 | 4.5:1 | Passes |
| `text.muted` text on `surface.subtle` | 4.34:1 | 4.5:1 | Fails |
| `focus` outline on white | 7.84:1 | 3:1 | Passes |
| `border.default` border on white | 1.48:1 | 3:1 | Depends on use |

*Table 2.4: contrast ratios of the color pairs of the system.*

The fifth pair is an instructive case. The `text.muted` color on `surface.subtle` is used in the component only for the disabled state, which the WCAG exempt from the requirement. But if the same combination appeared in normal text, the page would not be accessible. That is why the `$description` of `text.muted` says so explicitly.

The last pair shows another nuance. The border of the secondary button does not reach 3:1, but it is not what makes the button recognizable: the text already does that, and it has high contrast. The requirement applies to the elements *needed* to understand the interface. If the same border were the only sign of a text field, it would not be enough.

The lesson: choose the roles thinking about where they will be used together, and write in the description the combinations to avoid. Chapter 17 shows how to check these ratios automatically. The check starts from a list of pairs: whoever adds a role also adds the pairs it appears in, because a role without pairs is not checked.

## The repository after this chapter

This chapter has its own version of the design system, in `design-system/chapter-02/`. It is a complete copy of the chapter 1 version, with a few changes. The `chapter-01/` folder stays as it was, so you can compare the two versions.

These are the changes:

- `tokens/tokens.json`: the primitive tokens are those of chapter 1, already written according to the DTCG specification (colors as `colorSpace`/`components` objects, dimensions as `value`/`unit`). What is new is the `semantic` section, with a `$description` for every role. The focus color, which in chapter 1 was a value of its own, is now the semantic token `focus` and points to `brand.700`.
- `tokens/tokens.css`: it contains the same variables, with the semantic tokens defined as references to the primitive tokens.
- `components/button/button.css`: for colors it now uses only semantic tokens, for example `var(--color-action-primary)`.
- `docs/usage-rules.md`: the table of cases to avoid has a row that forbids primitive color tokens in components.
- `CLAUDE.md`, at the root of the code base: it now names `chapter-02/` as the active version, and explains to the assistant the difference between primitive and semantic tokens.

The `button` component has not changed its look. Only the way it asks for colors changes: before, it said "use brand 600"; now it says "use the color of the primary action."

This also explains the test in chapter 1. A brand color is made of several primitive tokens: `brand.600` for the base color and `brand.700` for the *hover* state and the focus. To really change the brand, you have to change both primitive tokens, together. The semantic tokens are not touched.

The file `tokens.css` is still a copy of `tokens.json`, updated by hand. From chapter 6 it will be generated automatically, and the two versions will no longer be able to diverge.

## Try it: add a success color

Now add a role that the system does not have yet: success, for example the confirmation of an order. Do not modify `chapter-02/`: copy it to a folder of your own (for example `exercise-02/`, next to it in `design-system/`) and work there, so the chapter version stays intact.

1. In `tokens.json`, in the `color` section, add a `green` scale with the value 600 `#16a34a`. Derive the `components` with the console line shown earlier in this chapter.
2. In the `semantic.color` section, add `feedback.success` with the reference `{color.green.600}` and a `$description`.
3. Copy the two variables into `tokens.css`: `--color-green-600: #16a34a;` among the primitive tokens and `--color-feedback-success: var(--color-green-600);` among the semantic tokens.
4. Create a `.button--success` class in `button.css` that uses `var(--color-feedback-success)` as the background and `var(--color-text-on-action)` as the text color.
5. Check the contrast of white text on that color with an online calculator. The ratio must be at least 4.5:1.

If you did step 5, you found 3.3:1: the chosen green fails. This is on purpose. A green this bright looks like the obvious choice, and it looks perfect until you measure it. Fix it where it should be fixed, that is, in the primitive token: add a darker `green.700` to the scale, `#15803d` (5.02:1), and make `feedback.success` point to `{color.green.700}`. The component does not change.

At the end, check that everything is consistent: the value in the JSON and in the CSS must be the same, and no component may contain a hex.

## Frequently asked questions

**Can I use a primitive color token directly in a page?**
Technically yes, but it is not recommended. A page that uses `--color-brand-600` says "this is the brand," not "this is the primary action." When the role changes, the page has to be found and fixed. With the semantic token, changing the map is enough.

**How many tokens do I need?**
As many as you actually use. The system in the book has a few dozen values, and each has a role. A design system with hundreds of tokens is almost always a system in which nobody knows which one to choose anymore. Add a token when a new role appears, not for the exception of a single screen.

**What about the dark theme?**
With semantic tokens it is a matter of the map, but the whole map must change together. In a dark theme, `surface.default` would point to `neutral.900` and `text.default` to `neutral.50`: changing only the text would give light text on a white background. You would also need new steps in the neutral scale, and a new contrast check. The components, however, do not change. Chapter 14 implements it: the structure makes it possible without rewriting a component.

**Do I have to rename existing tokens when I change my mind?**
With care. Renaming a token is a change that breaks all the screens that use it. If the name no longer fits, add the new name, migrate the screens, and remove the old one only at the end. Chapter 18 will explain how to manage these steps.

**Do I have to use the DTCG format?**
No. The rest of the chapter also works with a simpler JSON, or with CSS variables alone. The standard format pays off when you want automatic checks, several targets (web, apps, design tools), or a file that tools and AI understand without explanations. In this book we need all three.

## Summary

- A token is a design value with a name. The name describes the role or the step on a scale, never the appearance.
- Tokens follow the DTCG format: explicit types, references, and descriptions, in a file that tools and AI can read. It costs extra lines, and it is worth them.
- For colors there are two levels: primitive tokens say which color it is, semantic tokens what it is for. Spacing, radii, and fonts have only one level.
- Components use only semantic color tokens: this way a brand change does not touch the components.
- Contrast is a property of the color pair, not of the single color.

The next chapter builds the basic components: buttons, fields, and cards, with variants and states.

## Common mistakes

- **A token for every exception.** If every screen has its own color, the system no longer exists. Look for an existing role first.
- **Names tied to appearance.** `dark-blue` becomes wrong at the first brand change.
- **The component that uses the primitive color token.** `var(--color-brand-600)` inside a button ties the button to the brand: if the role changes, you have to find every place.
- **A copy out of sync.** If `tokens.css` and `tokens.json` diverge, the assistant follows the wrong file. The same holds for `hex` and `components` inside the JSON. Always check both.
- **Color as the only meaning.** Using red alone to signal an error is not enough: people who cannot tell colors apart do not see it. The `action.danger` role must come with a text or an icon. The token says *which* color, not *how* to get the message across.
- **Tokens without a description.** A token that nobody knows how to use is a useless token. Every semantic token has a `$description` that says where it is used and where it is not. For example, `action.primary` is used for a single button per screen, not for links. It is also the information the AI reads to choose the right token.
- **Semantic tokens that point to semantic tokens.** A role that points to another role, which in turn points to a primitive token, is hard to follow. A semantic token points to a primitive token, directly.

## Review questions

- What is the DTCG, and why is it better to use its format instead of an invented one?
- What is the difference between a primitive token and a semantic token?
- Why does the `button` component use `action.primary` for color, but `space.md` directly for spacing?
- Why is `dark-blue` a bad name for a token?
- What is the minimum contrast ratio for normal text, and for the focus outline, according to WCAG level AA?

## Exercise

Choose a screen you have already generated and list every color it uses. For each one, state the role: action, text, surface, border, or status. If you cannot give a color a role, it is probably a color that the system lacks or does not need.

## Chapter sources

Addresses checked in December 2026. The full list, with the chapters that use each source, is in Appendix D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
