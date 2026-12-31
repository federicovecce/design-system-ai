<!--
Level: intermediate
Dependencies: chapter 8
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 9: Storybook

**Level: intermediate.** By the end of this chapter, you will know how to document the components in Storybook with one story for each state, and how to test their accessibility and interactions.

A design system that nobody can browse does not get used. In the previous chapters you saw the components in two ways: in the example `.html` files and in the example application, where a button appears only on the page where someone put it. To see all the variants and all the states, you had to edit the page.

Storybook solves this problem. It is a catalog: it shows every component in every variant and state, outside the application, and it lets you change the properties from a panel. It also becomes the place where the components are verified: an automated check can run on every story.

Version of the design system: `design-system/chapter-09/`.

## What Storybook is

Storybook is a workshop for components: a program that shows every story of every component on a page separate from the application. It opens at `http://localhost:6006` and is divided into three areas:

- on the left, the **sidebar** with the list of stories, grouped by the title that each one declares;
- in the center, the **preview**: the component, rendered with the real styles of the design system;
- on the right, the **panel** with the Controls, Actions, Interactions, and Accessibility tabs.

![The Storybook catalog with the sidebar on the left, the preview of the button in the center, and the panel with Controls and Interactions on the right; at the top, the address with args=variant:danger](images/09-01-catalog-three-areas.svg)

*Figure 9.1: the three areas of the catalog: sidebar, preview, and panel.*

Several people use it:

- **Developers**, while they write or change a component, without having to build a whole page.
- **Designers**, who check the variants and the states without opening the code.
- **Testers**, who can try the keyboard and the focus on every state.
- **The AI assistant**, which can read the stories to understand how a component is used before writing code.

### How it works inside

Storybook works in two pieces that talk to each other:

- **the interface (manager)**: the page with the sidebar and the panels;
- **the preview**: a separate `iframe`, `iframe.html`, where the chosen story is rendered. The component lives there, and that is where the `play` functions and the accessibility check run.

When you choose a story, the interface tells the preview which story to load and with which arguments. The preview renders it and sends back the results: errors, violations, test steps. This is why a broken story does not break the sidebar: the error stays in its preview.

![The working scheme: the *.stories.tsx files, read by main.ts, become the sidebar; the interface sends the story to the preview, a separate iframe, which returns errors, violations, and test steps](images/09-02-manager-preview.svg)

*Figure 9.2: the Storybook interface and the preview, a separate iframe, talk to each other.*

The step that makes all this possible is **indexing**. At startup, Storybook looks for the files that match the pattern written in `.storybook/main.ts`:

```ts
stories: ['../src/**/*.stories.@(ts|tsx)'],
```

For each file it reads `meta` (the title, the component, the shared arguments) and the exports, one per story. With this list it builds the sidebar: the title `Components/ComboBox` creates the group `Components` and the item `ComboBox`, and every export becomes a child item. The name of the export is made readable: `KeyboardChoice` appears as "Keyboard Choice".

The format of these files is called Component Story Format (CSF). It is not a new language: it is a normal TypeScript module. A story is an object with the arguments to pass to the component, and it can contain a function (`render`, `play`) when it needs more than simply passing properties.

Storybook is installed in the design system package, like the token build and the example application. The `package.json` of `design-system/chapter-09/` has three new packages in the development dependencies:

- `storybook`, the program;
- `@storybook/react-vite`, which tells it how to read React components using Vite, the same tool as the application;
- `@storybook/addon-a11y`, the accessibility check (more on this later).

The new scripts are:

```bash
npm run storybook
```

It starts the catalog at `http://localhost:6006`.

```bash
npm run build:storybook
```

It produces the static version in `storybook-static/`, which you can publish like a website. The folder is excluded from Git with `.gitignore`, like `dist/`.

### Arguments

The arguments (`args`) are the properties that a story passes to the component. They come from three places, from the most general to the most specific:

1. `meta.args`, shared by all the stories of the file (for example `label: 'Country'` in ComboBox);
2. the `args` of the single story, which override the shared ones (for example `required: true`);
3. the Controls panel, which changes them while you look at the story.

The changes made from the panel stay in the preview until you decide otherwise. Storybook writes them in the page address, at the end, as `&args=variant:danger`: they survive a reload, and you can send the link to a colleague to show them a precise case. A link, however, is not a check: nobody checks it again when the component changes.

You make the changes to the story code yourself, in the file: the panel does not rewrite the file. After every change to the file, run `npm run check`, as for any other change.

When a component needs a state that changes (a chosen value, a typed text), a fixed argument is not enough. This is why the `ComboBox` stories use a small helper component with `useState`: the value lives inside the story, as in the application.

### Global configuration

`.storybook/preview.tsx` applies to all the stories. In the repository it does two things:

- it imports `styles/app.css` and `tokens/tokens.css`, so every component appears with the same styles as the application. If that file lost an import, the catalog would show components without colors and without spacing: the error is in the configuration, not in the component;
- it defines the widths of the Viewport selector, one for each breakpoint of chapter 5. The section on the toolbar covers this.

### The work cycle

While you work, you keep `npm run storybook` open. Storybook uses Vite, like the application: when you save a component or a story, the preview updates by itself. `npm run build:storybook` is for something else: it produces the static version of the catalog, a folder (`storybook-static/`) of HTML, CSS, and JavaScript files. To open it you need neither Node nor the dependencies, but you do need a static file server: opened from disk with a double click on `index.html`, it does not work. You publish it like a website or attach it to a review.

## Stories

A story is a component in a precise state. The story file sits next to the component, in `src/ui/`, and is named `*.stories.tsx`:

```text
src/ui/
  Button.tsx
  Button.stories.tsx
  Input.tsx
  Input.stories.tsx
  ComboBox.tsx
  ComboBox.stories.tsx
  Table.tsx
  Table.stories.tsx
  Card.tsx
  Card.stories.tsx
  Grid.tsx
  Grid.stories.tsx
```

The file has two parts. The first, `meta`, says which component it is and what it is called in the catalog. The second is a list of stories: each story is an export with the arguments that the component receives.

```tsx
const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', variant: 'primary' },
} satisfies Meta<typeof Button>;

export default meta;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', children: 'Cancel' } };
```

The `satisfies Meta<typeof Button>` puts TypeScript to work: if a story passes a property that the component does not accept, the `npm run typecheck` check reports it. So the stories become a check of the contract we wrote in chapter 8: the type of `Button` decides which combinations are valid.

### One story per variant and per state

Every variant and every state of chapter 3 and chapter 8 becomes a story. For `Button` they are:

- `Primary`, `Secondary`, and `Danger`: the three variants;
- `Disabled`: the button cannot be pressed;
- `IconOnly`: the icon-only case, which requires `aria-label`;
- `LongText`: the case where the text is longer than the space.

For `Input` the stories are `Default`, `WithHint`, `WithError`, `Disabled`, and `ReadOnly`. For `ComboBox` there are `Single`, `SingleRequired`, `SingleError`, and `Multiple`, plus two stories that use the keyboard by themselves: `OpenList` and `KeyboardChoice`. `Grid` has no variants, because the minimum width of the columns is a token: its stories change the content (`Default`, `ManyItems`, `DifferentHeights`), and you test the width with the Viewport selector.

The focus state does not appear in a story as a fixed state: focus depends on the keyboard. You test it in the catalog by pressing Tab on the story. The error state, on the other hand, is a property (`error`), and so it has a story.

### Controls

The arguments of a story appear in the **Controls** panel. You can change the text of a button, switch from one variant to another, or turn on `disabled` without touching the code. Which controls appear, and of which type, is decided in `argTypes`:

```tsx
argTypes: {
  variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
  children: { control: 'text' },
  disabled: { control: 'boolean' },
},
```

With `inline-radio` the three variants appear as visible choices, instead of as a dropdown menu. `text` gives a text box, `boolean` a toggle.

Storybook usually derives the controls by itself, by reading the component's types. In this project it cannot: the repository uses TypeScript 7.0, which does not offer the interface Storybook uses to read the types. According to the Storybook documentation page on TypeScript (section "TypeScript 7"), at the time of writing (December 2026) support for React arrives with TypeScript 7.1, still in a preview version; the `argTypes` written by hand remain valid afterward too. When `npm run storybook` starts, a warning says so (*Storybook found TypeScript 7.0.2 as the `typescript` package*), and without `argTypes` the panel would show only the arguments written in `args`, or the message "This story has no controls".

There are two ways forward. The first, suggested by the warning itself, is to install TypeScript 6 next to 7, only for Storybook: it is one more dependency. The second, chosen here, is to declare the useful controls by hand in `argTypes`. It takes a few lines per component, and it has an advantage: the panel shows only the properties that make sense to change, not the hundreds that a `button` inherits from the browser.

### Stories for the difficult cases

The best stories are not the happy ones. Every component has at least one story with a difficult case:

- **Long text**: `Button/LongText` and `Card/LongTitle` check that the layout does not break.
- **No data**: `Table/NoData` shows the empty table. Today you see only the headers, without a message saying that there are no orders. The story makes a limit of the component visible: an empty state is a new property, and you ask before adding it (rule 10). It is the exercise of this chapter.
- **Many rows**: `Table/ManyRows` has forty rows. It is there to check scrolling and sorting with more data.
- **Different content**: `Grid/DifferentHeights` puts cards with texts of different lengths in the same row. The grid cells all take the height of the tallest one, but each card stays as tall as its text: the bottom borders do not line up. The story does not hide it: if the design wants cards of the same height, that is a change to the component, to be requested.
- **Error**: `Input/WithError` and `ComboBox/SingleError` show the message and `aria-invalid`.
- **Open list**: `ComboBox/OpenList` opens the list with the down arrow. Without this story, the accessibility check would never see the options (more on this later).

The stories with state use a small helper component. `ComboBox` is controlled: the value lives outside the component, so a story that only passes `value` cannot be used. The helper component holds the state:

```tsx
function SingleCombo(args: FieldArgs) {
  const [value, setValue] = useState<string | null>(null);
  return <ComboBox {...args} name="country" options={countries} value={value} onChange={setValue} />;
}
```

This way the story works like the application: choosing a country in the catalog really changes the value. In `meta`, the `component` is `SingleCombo`, not `ComboBox`, and `argTypes` declares the properties of the helper component (label, hint, error, required): they are the ones that make sense to change from the panel. `value` and `onChange` stay inside the story.

### Conventions

Three rules make the catalog easy to read.

1. **Names.** The `title` follows the form `Group/Component`. Here the group is `Components`, but in a larger design system it can be `Basic`, `Advanced`, `Layout`. The name of the story is a short description of the state (`WithError`, `IconOnly`), not a number.
2. **Order.** First the default story, then the states, then the difficult cases. Anyone who opens the catalog sees the normal use right away.
3. **Folders.** A story sits next to its component. There is no separate `stories/` folder: when the component moves, the story moves with it.

## Generated documentation

Storybook can create a documentation page for every component, by reading the TypeScript types and the comments. The `ButtonProps` type says which properties exist, which are required, and which values are allowed: the page shows them without anyone writing them again. It needs one more package, and reading the types has the same limit as the controls: with TypeScript 7.0 the property table would stay empty.

This chapter does not turn on the documentation page: the catalog shows the stories and the controls panel. The main reason is not technical: generated documentation says **what** a component accepts, not **when** to use it. The when needs sentences written by hand, and they stay in the file `docs/usage-rules.md`. The `README.md` of every component remains as an explanation for anyone reading the repository, and at the end it has a "Stories" section that points to the story file and the group in the catalog.

The tokens follow the same principle. The colors, spacing, and fonts come from `tokens.json` and are already in `tokens.css`. A token catalog (a page with all the colors and all the spacing) is useful and you can get it with a story that reads the tokens, but it is not built here: chapter 6 has already shown where the values come from.

## Tests inside Storybook

A catalog is useful only if its stories stay true: when a component changes, a story must tell you whether it broke. Storybook lets you verify on four levels, from the most automatic to the most human. This chapter uses three of them.

| Level | What it verifies | Where you see it | In this chapter |
|---|---|---|---|
| Types | That the stories pass valid properties | `npm run typecheck` | yes, and it blocks `check` |
| Accessibility | That the story has no known violations | Accessibility panel | yes, on all the stories |
| Interaction | That a sequence of keys gives the expected result | Interactions panel | yes, two stories |
| Visual | That the appearance has not changed from before | outside the catalog | no, chapter 17 |

*Table 9.1: the four levels of verification of the stories.*

![The four levels of verification, from the most automatic to the most human: types, accessibility, and interaction are in this chapter, visual is deferred to chapter 17](images/09-03-four-test-levels.svg)

*Figure 9.3: the four levels of verification, from the most automatic to the most human.*

### First level: types

The `satisfies Meta<typeof Button>` and the arguments of the stories are checked by the compiler. A story with `variant: 'tertiary'` does not compile; an `iconOnly` without `aria-label` does not compile. `npm run typecheck` checks all the `*.stories.tsx` files, and this is why `check` fails if a story does not respect the component's contract. The type is already the test of the contract: there is no need to write it again.

### Second level: automated accessibility

`@storybook/addon-a11y` runs axe, a rule engine for accessibility, on the preview every time a story is shown. The Accessibility panel splits the result into three groups:

- **Violations**: problems that axe considers certain, for example a button without an accessible name or a field without a label;
- **Passes**: the rules checked and passed;
- **Inconclusive**: checks that axe cannot decide by itself, to be verified by hand.

In the repository's catalog, all the stories show zero violations. The number of passed rules changes from story to story, and also with the axe version: what matters is zero violations.

Axe runs on each story when you open it, not on all of them together. To check them all automatically you need a runner, like the Vitest addon described later: that is a decision of chapter 17. With the runner, `parameters.a11y.test` says for each story what to do with the violations: `'error'` makes the test fail, `'todo'` reports them without failing, `'off'` skips the check.

Axe checks only what is on the page at that moment. In the ComboBox stories the list is closed, and therefore hidden: the `listbox` and `option` roles, and their link to the field, are not checked. This is why the `OpenList` story exists: its `play` function (described later) opens the list, and the accessibility check runs after the `play` function, on the visible list. In general, a state that appears only after an action needs a story that performs that action.

Axe does not see everything. It does not know whether the text of a button is clear, whether the Tab order makes sense, or whether the announcement for the screen reader is the right one. The automated check verifies the rules; the judgment stays with people: chapter 3 teaches you to test the keyboard by hand, and chapter 17 collects the manual checks in a checklist.

### Third level: interaction tests with the `play` function

A story can contain a `play` function: a sequence of actions, as if a user were using the component, followed by checks. When you open the story, Storybook runs it and the Interactions panel shows every step, with PASS or FAIL.

It is the "keyboard test" of chapter 3, written once and run again every time the component changes. Here is the `KeyboardChoice` story of ComboBox:

```tsx
export const KeyboardChoice: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Country' });
    // type clicks the field and types letter by letter, like a person
    await userEvent.type(field, 'fr');
    await waitFor(() => expect(field).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(field).toHaveValue('France'));
    // The real value, the one that goes into the form, is the hidden field with the code
    await expect(canvasElement.querySelector('input[name="country"]')).toHaveValue('fr');
  },
};
```

Read the code as a sequence:

- `within(canvasElement)` limits the search to the preview of the story, not to the whole catalog page;
- `getByRole('combobox', { name: 'Country' })` finds the field the way a screen reader would find it: by role and by name, not by CSS class. If the name changes, the story notices;
- `userEvent` simulates the action: `type` clicks the field and types the letters one at a time, `keyboard` presses a key. The actions are asynchronous, so every `await` is mandatory;
- `expect` checks the state. `toHaveValue` reads the text field; the last line reads the hidden field `country`, that is, the value the form would send;
- `waitFor` waits for React to update the page before checking. Without it, the assertion can read the previous state.

When a check fails, the panel shows the step, the expected value, and the received one. If the field does not open the list, for example, the message is `Expected the element to have attribute: aria-expanded="true" Received: aria-expanded="false"`: a precise clue about the wrong step.

#### When simulated typing does not reach React

`userEvent.type` simulates the keyboard inside the preview page, and it needs that page to have the browser's focus. If the window is not in the foreground, for example because the catalog tab is in the background or the browser is covered by another window, the letters appear in the field but React does not receive the change: the list does not open, and the Interactions panel shows `Received: aria-expanded="false"`. All it takes is a click in the preview, then the button in the Interactions panel that reruns the story: with the focus, the story passes.

The lesson applies in general. Before changing a story that fails, try with the real keyboard in the browser: if it works there, the defect is in the simulation or in the environment, not in the component. And do not replace the simulated typing with shortcuts that write the value directly into the field: the story would pass, but it would no longer simulate a person typing.

#### When the `play` function runs

Today `npm run check` does not run the `play` functions: it checks the types and builds the catalog, but it does not act out the scenes. The scenes run when you open the story in the catalog. To run them all together, without opening them one by one, Storybook uses the Vitest addon, which opens the stories in a test browser and reports PASS or FAIL for each one; the same run can also perform the accessibility check. It needs the addon, Vitest, and a test browser: they are extra dependencies, and this chapter does not install them. Once they are installed, the rule in `CLAUDE.md` will become: every story with a `play` function passes the tests before a change.

### Fourth level: visual tests (not in this chapter)

A visual test takes a picture of every story and compares it with the picture of the previous version. If a pixel changes, the test reports the difference. It protects against unintended changes of color, spacing, and font, and for the tokens of chapter 6 it is the natural check. It has a cost, though: the pictures depend on the operating system and the browser, so you need a fixed environment and a service that compares the images. The topic comes back in chapter 17.

### How to write a test in a story

1. Start from a known state: the story decides the initial value, with the `args` or with the state of the helper component (in `SingleCombo` it is `null`). Do not take for granted that the field is empty.
2. Look for elements by role and name (`getByRole`), never by CSS class.
3. Every action has its own `await`.
4. After an action that updates the page, wait with `waitFor` before checking.
5. Check two things: the result visible to the person using the component (the text in the field) and the data that goes into the form (the hidden value).
6. One story, one scene: if the story does two different things, they become two stories.

## The toolbar

The bar at the top of the preview offers some tools that are useful for the design system:

- **Viewport** (*Viewport size*): changes the width of the preview. Without configuration it offers generic phones and tablets; in `preview.tsx` we set our own widths: 360 px (below the first breakpoint) and the three breakpoints of chapter 5, `sm` 30rem, `md` 48rem, and `lg` 64rem (480, 768, and 1024 px with the default font size). With `Grid/ManyItems` you see the number of columns change.
- **Background** (*Preview background*): changes the color behind the component, useful to check the contrast.
- **Grid, measurements, and outlines** (*Grid visibility*, *Measure tool*, *Outline tool*): show a grid, the distances in pixels, and the outline of every element, to verify that the spacing is that of the tokens.
- **Vision filter**: simulates some vision deficiencies, for example color blindness or blurred vision. It is there to check that a state is not communicated by color alone, as chapter 3 requires.
- **Zoom and full screen** (*Change zoom level*, *Enter full screen*): enlarge the preview, useful to check the details or for a presentation.
- **Isolation** (*Open in isolation mode*): opens the story by itself, without the sidebar and the panels.

In chapter 10 (translations) and in chapter 14 (multi-brand themes) the bar will also have a language selector and a theme selector. In this chapter we have not added them yet: there are no translations or alternative themes to show.

## Publishing the catalog

`npm run build:storybook` produces a static folder. That folder is a website: you can publish it on any server, or on a service that rebuilds it at every change to the main branch.

For the design system, the value is in the preview for every proposed change: anyone who opens a change request sees the catalog as it is after the change, without downloading the code. The designer looks at it, approves, or asks for a correction. You can automate this step with a hosting service, but in this repository it is done by hand: the local catalog (`npm run storybook`) is enough to learn.

## Storybook and AI

The stories are also usage examples. An AI assistant that reads `src/ui/Button.stories.tsx` immediately sees the variants, the valid properties, and the correct way to use `iconOnly` with `aria-label`. It is more reliable than prose documentation alone, because the stories are checked by the compiler.

Three things make this useful:

1. **A rule in `CLAUDE.md`**: every component has a story file, and every new variant has its story. Rule 11 of the file says exactly this.
2. **Example prompt**: ask the assistant to write the stories of an existing component. You then verify the result with `npm run build:storybook` and with the Accessibility panel.
3. **Connecting the assistant to the catalog**: there are tools that let the assistant query the catalog instead of reading the files, and one of them is an MCP server. This chapter does not turn it on: the repository is small and the files are enough. It becomes useful with a larger catalog.

## The repository after this chapter

The code for this chapter is in `design-system/chapter-09/`. Compared with chapter 8, these change:

- `.storybook/main.ts` and `.storybook/preview.tsx`: the Storybook configuration. The second file loads `app.css` and `tokens.css`, so the stories use the same styles as the application, and it defines the widths of the Viewport selector.
- `src/ui/*.stories.tsx`: a story file for each of the six components, with the variants, the states, and the difficult cases.
- `components/*/README.md`: a "Stories" section that says where the component's stories are.
- `package.json`: the Storybook dependencies and the `storybook` and `build:storybook` scripts. The `check` script now also builds the catalog, so an error in a story blocks the check.
- `.gitignore`: excludes `storybook-static/`.
- `CLAUDE.md`: rule 11 on stories.

The `design-system/chapter-08/` folder does not change: it stays as the historical version.

## Try it

1. Go to the design system folder and install the dependencies, if you have not done it yet:

   ```bash
   cd design-system/chapter-09
   npm ci
   ```

2. Start the catalog:

   ```bash
   npm run storybook
   ```

   The terminal shows the TypeScript 7 warning described in the section on controls: it is expected, and the catalog works. The same warning also appears in `npm run build:storybook`, and therefore in `npm run check`.

3. Open `http://localhost:6006`. In the sidebar you find `Components`, with `Button`, `Card`, `ComboBox`, `Grid`, `Input`, and `Table`.

4. Open `Components / Button / Primary`. Change `variant` in the Controls panel from `primary` to `danger`: the color changes. Look at the page address: at the end there is `args=variant:danger`.

5. Open `Components / ComboBox / Single`. Type `fr` in the field: France appears. Choose France with Enter. The value changes, and the text field shows the choice.
   Then open `Components / ComboBox / Keyboard Choice`: the story types, chooses, and checks by itself. In the Interactions panel the result must be PASS. If it is FAIL with `aria-expanded="false"`, click in the preview and rerun the story: see the section "When simulated typing does not reach React".

6. Open `Components / Table / Many Rows`. Click the `Total` header twice: the rows already start in ascending order, and on the second click the order is reversed.

7. Open `Components / Grid / Many Items` and choose the widths in the Viewport selector, from 360 px to `lg`: the columns go from one to more than one.

8. Open the **Accessibility** panel on any story, and then on `Components / ComboBox / Open List`. The violation count must be zero.

9. Stop the catalog with Ctrl+C. Then create the static version:

   ```bash
   npm run build:storybook
   ```

   The `storybook-static/` folder appears in the project and must not be committed.

10. Run the full check:

    ```bash
    npm run check
    ```

    The check must finish without errors, and the last step must be the Storybook build. During the catalog build two warnings appear: the one about TypeScript 7, already seen, and one about some files larger than 500 kB. The catalog is a separate site and does not go into the application, whose build does not give this warning. Neither of the two is an error.

## Frequently asked questions

**Do I have to write a story for every component?**
Yes, for the components in `src/ui/`. It is a rule of the repository, written in `CLAUDE.md`. For a whole page, it is enough that its components have stories.

**Do stories replace tests?**
No. A story shows a state. The accessibility check verifies the rules on that state. A `play` function verifies a sequence of actions, as in the `KeyboardChoice` story. The visual test, which compares the appearance over time, is deferred to chapter 17. And none of these checks replaces testing with the keyboard and the screen reader done by a person.

**Why not use the documentation generated by Storybook?**
Because it generates only what the code says. The people who read the design system need guidance on when to use a component, and that has to be written by hand.

**Can I use Storybook with another framework, like Vue?**
Yes, Storybook supports several frameworks. Replace the `@storybook/react-vite` package with the one for your framework. The rest of the chapter, that is, the stories and the controls, stays the same.

**Why does the catalog read `app.css` and not a separate file?**
Because the catalog must show the same styles as the application. A separate CSS for the catalog would drift away from the application, and the catalog would stop being a check.

## Summary

Storybook is the catalog of the design system. It shows every component in every variant and state, outside the application. Every component has a story file next to it, with one story for each state. The Controls panel lets you try the properties without touching the code. The accessibility check verifies each story when you open it (to verify them all automatically you need a runner, a decision of chapter 17), and the `play` function acts out a sequence of actions and checks the result. The `check` script also builds the catalog, so a broken story blocks the work like a broken component. The stories are also examples for the AI assistant, and this is why rule 11 of `CLAUDE.md` requires every new variant to have its story.

## Common mistakes

- **The story does not appear in the sidebar.** The file is not named `*.stories.tsx`, or it is not inside `src/`. The path in `.storybook/main.ts` is `../src/**/*.stories.@(ts|tsx)`.
- **The component appears without styles.** The `preview.tsx` file must import `../styles/app.css` and `../tokens/tokens.css`. Without them, the component is there but has no colors or spacing.
- **The `ComboBox` story does not change value.** `ComboBox` is controlled: if the story passes a fixed value and does not update the state, the choice seems not to work. Use a helper component with `useState`, as in this chapter.
- **`check` fails on the story but not on the application.** The story passes a property that the component does not accept. The compiler message says which one. Do not change the component to make the story pass: fix the story.
- **The `play` function reports FAIL, with `Received: aria-expanded="false"`.** The letters are in the field, but the list did not open: the simulated typing did not reach React, usually because the catalog page did not have the focus. Click in the preview and rerun the story; then try the real keyboard in the browser: if it works there, the defect is not in the component.
- **The Controls panel is empty, or shows "This story has no controls".** With TypeScript 7.0 Storybook does not read the component's types. Declare the controls in `argTypes`, as in the stories of this chapter.
- **The Accessibility panel reports a violation.** Read the description: usually a label is missing, or an element has the wrong role. Fix the component, not the story.

## Review questions

The chapter is complete when:

- `npm run storybook` starts the catalog without errors;
- every component in `src/ui/`, `Grid` included, has its story file;
- the Accessibility panel shows zero violations on the stories, including `ComboBox/OpenList`;
- the Viewport selector offers the `sm`, `md`, and `lg` breakpoints;
- the `KeyboardChoice` story shows PASS in the Interactions panel;
- `npm run check` finishes without errors, including the Storybook build.

## Exercise

Add a story to `Button` for the loading state: a button that shows "Saving…" and cannot be pressed. The state does not exist in the component yet, so you cannot add it to the story. First ask for the addition, as rule 10 of `CLAUDE.md` says: if the component does not do what is needed, report it. Then write the story.

As a smaller variant, start from the `Table/NoData` story: today the empty table shows only the headers. Write the report you would make (rule 10): what the people using the table should see, which property the component would need (for example a text for the empty state), and how the story would change. Do not modify the component: the report is the result of the exercise.

## Chapter sources

Addresses checked in December 2026. The complete list, with the chapters that use each source, is in Appendix D.

- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *TypeScript* (Storybook), `https://storybook.js.org/docs/configure/integration/typescript`.
- *Accessibility tests* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Vitest addon* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
