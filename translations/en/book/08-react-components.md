<!--
Level: intermediate
Dependencies: chapters 3, 4, 6, and 7
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 8: components in React

**Level: intermediate.** By the end of this chapter, you will know how to write components in React and TypeScript, with variants and accessibility rules checked by the types, and how to use them in an application.

Up to now a component was a piece of HTML to copy, with its classes. That works as long as the copies are few. In an enterprise application it becomes code: you import it, configure it with properties, and the compiler reports the wrong uses. An invented variant, a button without text that has no `aria-label`, a field that does not receive its error message: in chapter 3 you found these errors by hand, and here you find them before opening the page.

This chapter rewrites the components of chapters 3 and 4 in React and TypeScript, and builds the example application that uses them.

Design system version: `design-system/chapter-08/`. React components: `design-system/chapter-08/src/ui/`. Example application: `design-system/chapter-08/example-app/`.

## From markup to component

In chapter 3 the button is an element with two classes: `button button--primary`. Whoever uses it must remember the classes, the `type`, the disabled state. Every page that copies it can do it differently, and the copies drift apart: a `<button>` without `type` inside a form submits the form, and nobody notices until it happens.

A React component wraps all of this in a function. Whoever uses it writes `<Button variant="primary">Save</Button>`. The default `type` is already in the component, the component adds the classes itself, and the variant is a value the compiler checks.

```tsx
import { Button } from '../src';

<Button variant="primary" type="submit">Save</Button>
```

Why React? It is not the only way: a design system can be written for Vue, for Angular, or only as web components. React is the most widespread, and the code that AI assistants produce for React is the most reliable, because the examples in the training data are countless. The contract, however, does not change: the variants, states, and accessibility rules of chapters 3 and 4 apply in any technology. Only who enforces them changes.

A React component, in short, is a function that receives properties and returns the element to show. Properties are data; state is what the component remembers between one action and the next, like the text typed in a field. This chapter does not teach React: it uses only functions, properties, and state, with the hooks `useState` and `useId`; the combo box also uses `useRef` and `useEffect`, to reach the field and its form.

## Variants become types

The button of chapter 3 has three variants. In HTML, `button--tertiary` is just a class: the browser accepts it, nothing happens, and the button stays gray. In React, the variant is a type:

```tsx
export type ButtonVariant = 'primary' | 'secondary' | 'danger';
```

![Two tests on the variant: variant tertiary does not compile, because it is not in the ButtonVariant type; variant primary compiles and produces the system button](images/08-01-variants-as-types.svg)

*Figure 8.1: the variant is a type: `tertiary` does not compile, `primary` does.*

If whoever writes the code passes `variant="tertiary"`, the compiler reports the error before the page runs. The proof is in the file `example-app/error-examples.tsx`, which contains the error marked with `@ts-expect-error`: if the compiler stopped reporting it, the check would fail.

### The icon-only button

The rule of chapter 3 says that a button without visible text needs `aria-label`. How do you enforce it? With two possible shapes of the type:

```tsx
type CommonProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'children'> & {
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
};

export type ButtonProps =
  | (CommonProps & { iconOnly?: false; 'aria-label'?: string })
  | (CommonProps & { iconOnly: true; 'aria-label': string });
```

The normal button needs nothing. The button with `iconOnly` must have `aria-label`, otherwise it does not compile. It is not a convention you can forget: it is a rule of the type.

```tsx
<Button iconOnly aria-label="Close">×</Button>   // compiles
<Button iconOnly>×</Button>                       // error: aria-label is missing
```

The second case is in the test file, with its expected error. When the compiler reports it, the rule works.

### The properties of the HTML element

The component does not reinvent the properties of the button. It inherits those of the element with `ComponentPropsWithRef<'button'>`: `disabled`, `onClick`, `form`, `aria-*`, all the ones the browser knows, plus `ref`, which lets the page reach the element, for example to move the focus there. The only things that change are the `type`, which has a default value, and the `children`, which are required: a button without content makes no sense.

The component passes the properties to the `<button>` and adds its classes. The classes are not written by hand: they are composed from the variant and from the class that whoever uses the component may add.

```tsx
const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ');
return <button {...rest} type={type} className={classes} />;
```

The disabled state uses the native `disabled` attribute, as in chapter 3: a disabled button does not receive keyboard focus and cannot be pressed. The component does not introduce another convention.

## The basic components

### Button

The button has already been described: variants as a type, `type="button"` as the default, icon-only with a required `aria-label`, and the properties of the HTML element.

### Input

The field of chapter 3 has three parts: label, hint text, error message. In chapter 3 you had to link them by hand, with `id`, `aria-describedby`, and `aria-invalid`. The React component links them by itself:

```tsx
const inputId = id ?? generated;          // generated comes from useId()
const hintId = `${inputId}-hint`;
const errorId = `${inputId}-error`;

const describedBy =
  [rest['aria-describedby'], hint ? hintId : null, error ? errorId : null]
    .filter(Boolean).join(' ') || undefined;
```

![The Input component with an error message: label, field with aria-invalid, hint text, and error message linked by the ids generated with useId](images/08-02-react-field.svg)

*Figure 8.2: the `Input` component links the label, hint, and error to the field by itself.*

Whoever uses the component writes `<Input label="Email" hint="We only write to you about your order." error={error} />`. They do not have to remember the ids, or which field is in error: the `aria-invalid` attribute appears when there is an `error`, and the message is linked to the field.

`useId` generates a unique id for each field, even when the same component appears several times on the page. This is why ids written by hand are not used: they would repeat.

The field's properties come from `ComponentPropsWithRef<'input'>`, which includes `ref`. Without it, the page could not move the focus to the first field in error, as chapter 3 requires. In React 19 `ref` is a property like the others, and the component passes it to the `input`. `forwardRef` is no longer needed; you still find it in React 18-style code, and it is what the AI often proposes.

### Card

The card has a fixed structure: a title, a body, and actions at the bottom. The title is a heading, and its level depends on where the card sits on the page: an `h2` in the main section, an `h3` inside a section. This is why the component has the `level` property, with allowed values 2, 3, and 4:

```tsx
<Card title="Personal details" level={2}>...</Card>
```

A title with the wrong level gives no error in the browser, but it breaks the structure that screen readers use for navigation. The type allows only the levels the system provides.

## The advanced components

### Grid

The grid of chapter 4 uses `repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr))`. The React component does not repeat the formula: it uses the CSS of chapter 4, which reads the token.

```tsx
<Grid>
  <Card title="Open orders">...</Card>
  <Card title="Deletion">...</Card>
</Grid>
```

The component has no property to change the minimum width. A property like `minColumn="12rem"` would accept any string: it would be a value written by hand, the same problem as `p-[13px]` in chapter 7. If a grid really needs narrower columns, that width becomes a new token, proposed and documented. Then the type can accept only token names, not just any value.

Each child becomes a list item, so the grid stays a list for screen reader users (with the exception of Safari with VoiceOver, seen in chapter 4).

### Table

The table of chapter 4 has columns with headers, sorting, and number alignment. The component is generic: the type of the data determines the columns, and the compiler checks that they exist.

```tsx
type Order = { id: string; customer: string; status: string; total: number };

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'total', header: 'Total', align: 'end' },
];
```

The key of a column is a field of `Order`: if you write `key: 'totle'`, the compiler answers that `"totle"` is not among `"customer" | "id" | "status" | "total"`, and suggests `"total"`.

Sorting compares numbers as numbers, and text in English with the `numeric: true` option:

```tsx
function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'en', { numeric: true });
}
```

Without `numeric: true`, the text "1100" would come before "999", because the comparison stops at the first different digit. The case is common: order numbers are strings, not numbers. The sorted header receives `aria-sort` with `ascending` or `descending`, and the others do not have the attribute, as in chapter 4: ARIA wants it on one column at a time.

The table caption gives its name to the scrolling region (`aria-labelledby`). Its `id` comes from `useId`, as in the fields: two tables on the same page do not steal each other's name.

### ComboBox

The combo box is the hardest component in the book. In chapter 4 it was a script of about 260 lines, with the keyboard, the field state, and the chips handled by hand. In React the state is declared, and the behavior follows from the state:

```tsx
const [query, setQuery] = useState(() => labelOf(options, singleValue));
const [open, setOpen] = useState(false);
const [active, setActive] = useState(-1);
```

The visible options are those that contain the typed text. There is no need to update the list by hand: it is a calculation on the state. In multiple mode the items already chosen stay in the list with `aria-selected="true"` and the check mark, as in chapter 4: Enter on a chosen item removes it, and the highlight stays where it is.

![The two modes of the combo box: in single choice the value is a string or null, in multiple choice it is a list of strings with the chips](images/08-03-combo-modes.svg)

*Figure 8.3: the two modes of the combo box, separated by the type of the value.*

The combo box has two modes, and the type separates them. In single mode the value is a string or `null`; in multiple mode it is a list:

```tsx
type SingleProps = {
  multiple?: false;
  value: string | null;
  onChange: (value: string | null) => void;
};

type MultipleProps = {
  multiple: true;
  value: string[];
  onChange: (values: string[]) => void;
};
```

Passing a list to a single combo box does not compile, and the same goes for the opposite mode. The test file verifies it with an expected error.

The compiler, however, does not check the relationship between the text and the value, which are two different things. The text is what the user sees and types, "France"; the value is what the form submits, `fr`. The component keeps them aligned in three places:

- **When the user types.** If the text is no longer the label of the choice, for example `Francex`, the value goes back to `null`. Otherwise the form would submit `fr` while the user sees a different text.
- **When the value changes from outside.** If the page passes an initial value, or clears it with Cancel, the text follows: it shows "Italy" for `it`, and empties for `null`. The form reset is handled separately, because the value may already be `null` when the text no longer matches the choice: see "Form reset" later in this chapter.
- **When the form submits.** The field name (`name="country"`) is not on the text field, but on a hidden field with the value. The form receives `country=fr`, not `country=France`.

In multiple mode the choices become chips, and each chip has a button to remove it with `aria-label="Remove Italian"`. A hidden field for each choice brings the value to the form, with the same field name. Backspace on an empty field removes the last chip.

The list opens with the arrow keys or by typing, not when the field receives focus: someone moving through the form with Tab does not see lists opening and closing at every step. The keys are those of chapter 4, with two differences: while you type, the first item is already highlighted, so Enter chooses it without using the arrows, and in multiple mode the filter text stays after the choice. The mouse also does what it did: hovering over an option highlights it, clicking chooses it.

The component also accepts `hint`, the hint text, linked with `aria-describedby` as in `Input`, and a `ref` that reaches the text field.

### Who checks the errors

In chapter 4 the combo box checked the required value by itself, when the form was submitted. In React the check moves to the page: `required` sets `aria-required`, but the message is decided by whoever uses the component, and passed with `error`. The reason is that in React there is only one form. If every component validated on its own, the page would have several places deciding whether the form can be submitted, and none that knows which field is the first in error. The page, instead, knows them all: it checks, shows the messages, and moves the focus to the first wrong field, thanks to the `ref`.

![Three states of the combo box: closed with the chosen value, open with a highlighted item linked from the field, and no results announced as a status message](images/08-04-combo-states.svg)

*Figure 8.4: three states of the combo box: closed, open with a highlighted item, no results.*

The message for the empty list is passed with the `emptyMessage` property (the default is "No results."; the example page uses "No country found. Try the first few letters."). It sits in a `role="status"` region that is always present on the page, whose text changes. The screen reader announces it when it changes, while an element that appears out of nowhere is often not read.

### Build or reuse?

The combo box is hard to write well: keyboard, announcements to screen readers, positioning of the list, focus management. There are libraries that do this work without imposing a style, for example React Aria and Base UI (Radix, popular for other components, has no combo box). The book does not use them: the combo box is written by hand because the book wants to show the contract. For a real project, the right choice is often a behavior library under your own components. The style stays the design system's; the library does the hard behavior. This choice must be made with the team and written in the component's README. Appendix F puts it to the test on the combo box.

## The example application

The example application is the "Customer area" page. It serves two purposes: showing how the components of `src/ui/` are used in a real page, and offering a test bench in the browser for what the compiler does not see, like the keyboard and the screen reader.

### How it is made

Four files make it up, all in `design-system/chapter-08/`:

- `example-app/index.html`: an empty page with a `root` `div` and the `main.tsx` script. The language is `en`.
- `example-app/main.tsx`: all the logic of the page, from the data to the components, plus the form.
- `vite.config.ts`: tells Vite that the root is `example-app/`, enables React and Tailwind, uses port 5173, and writes the build to `dist-app/`.
- `example-app/error-examples.tsx`: not part of the page. It is the test file for the compiler, described later in this chapter.

The design system comes in with a single import, `import { Button, Card, ComboBox, Grid, Input, Table } from '../src'`. The entry point `src/index.ts` exports the components, so the page does not know the internal files.

The styles come from two places. `styles/app.css` loads Tailwind for the layout (`mx-auto`, `flex`, `gap-md`, `max-w-(--container-md)`), and `tokens/tokens.css` brings the color and spacing variables. Each component imports its own CSS from `components/`, so the page does not have to.

### How to start it

From the `design-system/chapter-08/` folder:

```bash
npm install
npm run dev
```

Vite prints the address, usually `http://localhost:5173/`. The port is fixed (`strictPort`): if it is taken, the command fails instead of changing port. For the production build there is `npm run build:app`, which writes to `dist-app/`.

### The page, from top to bottom

- **Title.** An `h1` "Customer area", the only first-level heading.
- **"Personal details" card (level 2).** It contains the profile form. Level 2 because it is a main section under the title.
- **The form.** Four controls:
  1. **Email** (`Input`): a `type="email"` field, with the hint "We only write to you about your order." and an error message that appears only after an attempt to submit.
  2. **Country of residence** (single-choice `ComboBox`, required): Italy, France, Germany, Spain. Typing filters the list; Enter or a click chooses; Esc closes.
  3. **Languages spoken** (multiple `ComboBox`): the choices become chips with the "×" button to remove them. Backspace on an empty field removes the last one.
  4. **Save** (primary `Button`, `type="submit"`) and **Cancel** (secondary `Button`, `type="reset"`), which brings the form back to its initial state.
  5. Under the buttons, the `role="status"` region that says "Details saved." after a successful submit.
- **"Open orders" and "Deletion" cards (level 3)**, inside a `Grid` that lays them out in adaptive columns. The second has a `danger` "Delete" button among its actions, which does nothing here.
- **"Orders this month" table.** Three rows (1042, 1043, 1044) with the columns Order, Customer, Status, and Total. A click on a header sorts, the second click reverses. The Total column is right-aligned and shows `249,00 €`, formatted with `Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })`, so in the Italian format. In Italian, thousands are separated from 10,000 up: `1120,00 €`, but `12.500,00 €`. It is not worth writing the formatting by hand.
- **"×" button** at the bottom, with `iconOnly` and `aria-label="Close"`. It does nothing: it shows the rule of the type.

### How the form state works

The form keeps five values in React: `email`, `country`, `selectedLanguages`, `errors`, and `saved`. Every field is controlled: the value lives in React and the component receives it as a property. No `FormData` is read.

When Save is pressed, the `submit` function checks that the email contains `@` and that the country is not `null`. The errors go into `errors`, and the focus goes to the first wrong field, with the component's `ref`:

```tsx
if (newErrors.email) emailRef.current?.focus();
else if (newErrors.country) countryRef.current?.focus();
```

If there are no errors, `saved` becomes `true`. The status region is always on the page, empty, and only the text changes:

```tsx
<p role="status">{saved ? 'Details saved.' : ''}</p>
```

Writing `{saved && <p role="status">Details saved.</p>}` would be shorter, but the element would appear out of nowhere, and many screen readers do not read it. It is the same rule as the "No country found" message. Every later change to the fields clears the message, which would otherwise talk about data that is now different.

Cancel is a `type="reset"`. The native reset, however, is not enough: the controlled fields live in React, and the browser does not know how to bring them back to the start. The form listens for the `reset` event and sets all the values back to the initial state, errors included.

The check is done by hand. The form has `noValidate`, so the browser does not show its own messages: the ones you see belong to the design system, with `aria-invalid` and `aria-describedby` linked to the field.

### Form reset

The page puts its values back, but part of the state does not belong to the page: the text typed in the combo box lives inside the component, and neither the browser nor the page reaches it. This is why the component also listens for the `reset` event of its form. When it arrives, it clears the text, closes the list, and, if there is a choice, removes it: `null` for single mode, an empty list for multiple mode.

```tsx
// The listener is attached again on every render, so it always reads the current values.
useEffect(() => {
  const form = inputRef.current?.form;
  if (!form) return;
  function onReset() {
    setQuery('');
    close();
    if (props.multiple === true) {
      if (props.value.length > 0) props.onChange([]);
    } else if (props.value !== null) {
      props.onChange(null);
    }
  }
  form.addEventListener('reset', onReset);
  return () => form.removeEventListener('reset', onReset);
});
```

The effect has no dependency list, and it is a deliberate exception, not a pattern to copy: it is attached again on every render so that `onReset` always reads the current value and `onChange`. React 19.2 has `useEffectEvent` for the same purpose; the system does not use it because it would require whoever uses the system to have at least that version. The listener is on the form, not on the button, because the reset comes from the form. The field has two refs: the page's, which arrives with `ref`, and the internal one, which is used to reach the form. The component joins them in a single function, `setInputRef`.

To try it in the browser, first close the list with Esc. While it is open, the list sits on top of the part of the page below the field (chapter 4), buttons included: in multiple mode it stays open after every choice, and a click where Cancel is lands on the option covering it, which is chosen or removed. It is not a defect of the reset, but it is an effect of the overlapping list worth knowing.

### What each component shows

- **Input.** The `id` comes from `useId`. The hint and the error are linked to the field with `aria-describedby`, and with an error `aria-invalid="true"` appears.
- **ComboBox.** The type decides the mode. With `multiple` the value is a list, and the component writes a hidden field `name="languages"` for each choice. In single mode the value is a string or `null`, and a single hidden field `name="country"` carries the value. In both cases the form receives the values, not the labels.
- **Table.** The columns are typed (`key: keyof Order`): `key: 'totle'` does not compile. The comparison is numeric for numbers and in English for text, with digits read as numbers.

### The file of expected errors

`example-app/error-examples.tsx` contains three wrong uses, each preceded by `@ts-expect-error`:

- `variant="tertiary"` on the button;
- `<Button iconOnly>` without `aria-label`;
- a single-choice `ComboBox` with `value={['it']}`.

`npm run typecheck` passes only if each of them gives an error. If one stopped giving it, the `@ts-expect-error` would become unused and the check would fail. The file is never run.

### What to verify in the browser

With the server running, try these behaviors:

- the focus on "Country of residence" does not open the list; the down arrow does;
- single-choice combo box: type "fr", Enter, text "France", list closed, and `country=fr` in the form;
- changing the text after the choice clears the value, and Save reports "Choose a country from the list.", with the focus on the field;
- typing "zz" shows "No country found";
- multiple mode: Enter on "Italian" creates the chip and the hidden field `languages=it`, the item stays in the list with `aria-selected="true"`, a second Enter removes it; Backspace on an empty field removes the last chip;
- empty email: "Enter a valid email address." with `aria-invalid="true"`, and the focus on the email field;
- Cancel clears email, country, languages, and errors, even when the country was typed without being chosen;
- sorting on Total: 38,50 €, 249,00 €, 1120,00 €, with `aria-sort="ascending"`.

Delete and Close do nothing: they are there to show the `danger` variant and the rule of the icon-only button.

## Documentation

Each component still has its `README.md`, as in the previous chapters. What stays written by hand, and what do the types already say?

- **In the README:** when to use the component, what not to do, how it behaves with the keyboard, the usage rules the type cannot express (for example "only one primary action per screen").
- **In the types:** which variants exist, which properties are required, which combinations do not compile. A README that lists the variants can fall out of sync with the code; the type cannot, because the compiler checks it.

This is why the README describes the use of the component, that is, what the type does not say, and leaves the list of allowed properties to the `ButtonProps` type.

## Rules for the AI

The rules go into `CLAUDE.md`:

- import the components from `src/`, do not rewrite them in the code of a page;
- do not add a property to a component without asking: it is a change to the system's contract;
- for a new interface, use the existing components and report what is missing;
- the type is the source: if the assistant wants to pass a variant the type does not allow, it should not add it to the type: it should ask.

The example prompt changes accordingly:

> Create a sign-up screen in `example-app/`. Use the components from `src/` (`Input`, `ComboBox`, `Button`). Do not rewrite the components and do not add properties: if something is missing, tell me.

The point is the same as in chapter 7: not "make it look nice", but "use what we have". An assistant that rewrites the combo box gets a combo box that looks right, and that fails the keyboard tests.

## The repository after this chapter

```text
design-system/chapter-08/
├── package.json          # scripts: dev, build:app, typecheck, check, plus those of chapters 6 and 7
├── tsconfig.json         # JSX, Vite types, strict checking
├── vite.config.ts        # root example-app/, React and Tailwind plugins
├── src/
│   ├── index.ts          # entry point of the design system
│   └── ui/               # Button, Input, Card, Grid, Table, ComboBox in TSX
├── .gitignore            # excludes node_modules/, dist/, and dist-app/
├── example-app/
│   ├── index.html
│   ├── main.tsx          # example application
│   └── error-examples.tsx # expected compiler errors
├── components/           # CSS and HTML of chapters 3 and 4, unchanged and used by the components
├── examples/             # HTML pages with Tailwind from chapter 7
├── styles/               # Tailwind, as in chapter 7
├── tokens/               # generated tokens, as in chapter 6
├── dist/                 # CSS built by build:css, not in the repository
└── dist-app/             # build of the application, not in the repository
```

The components' CSS files stay in `components/`. The React components import them, so the visual behavior does not change from the previous chapters: only the way they are used changes.

In `package.json`, `react` and `react-dom` are development dependencies: here they serve only to run the example application. When the design system becomes a package to install in other applications, they will move to the `peerDependencies`. That way the application that uses it brings its own copy of React, and two copies do not end up on the same page.

The class check of chapter 7 now also reads `src/` and `example-app/`, and `npm run lint:css` builds the CSS first. It checks the classes written in full in an attribute, like `className="mx-auto flex gap-md"`: there a wrong class is reported as in an HTML page. It does not check classes composed in code, like the button's array ``['button', `button--${variant}`, className]`` or the values of a map: for those, what remains is the type, which limits the variants, and review.

## Try it

Open a terminal in the `design-system/chapter-08/` folder.

1. Run `npm install`, then `npm run check`. It must pass: tokens, CSS, classes, types, and the application build. With recent versions of npm the installation may warn that the install script of `@parcel/watcher` is not approved: it is a warning, and the book's commands work anyway.
2. Run `npm run dev` and open the page shown in the terminal.
3. Press "Save" with the fields empty: the two error messages must appear, and the focus must go to the email field.
4. In the "Country of residence" field, type `fr`, press the down arrow and Enter. The field must show "France" and the list must close.
5. Type one more letter. Press Esc, type a valid email, and press "Save": the form must report "Choose a country from the list.", with the focus on the country.
6. In the "Languages spoken" field, press the down arrow and Enter: a chip with the language must appear, and the item must stay in the list with the check mark. Press Enter again: the chip must disappear.
7. Press Esc to close the list of languages, then "Cancel": email, country, and languages must go back to empty. Repeat the test after typing "Francex" in the country without choosing: the text must clear anyway.
8. Click the "Total" header of the table: the rows must sort in ascending order, and the header must declare `aria-sort="ascending"`.
9. In `example-app/error-examples.tsx`, remove a `@ts-expect-error`, then run `npm run typecheck`. It must fail and point to the line, now without the marker, with its type error.

## Frequently asked questions

**Does the design system have to be in React?** It does not. It has to be a contract: variants, states, accessibility. The book uses React for the reasons given at the start of the chapter, but the contract of chapter 3 is valid in Vue or in web components too.

**Why types and not just tests?** Tests check the cases someone thought of writing. Types check every use, even those nobody foresaw, and they do it before the code runs. Tests stay useful for behavior; types for the contract.

**Can I use a component library instead of writing them?** Yes, with the same caution as in chapter 1: a library imposes a style, and the design system must decide the style. For the hard behavior, like the combo box, an unstyled library is often the best choice. It must be decided with the team and documented.

**What happens if a component changes its properties?** The type changes, and the compiler reports all the uses to update. It is the main advantage of this chapter: a change to the contract does not spread silently.

## Summary

- A React component is a function with properties: the default `type`, the classes, and the link between label, hint, and error live inside it, not in the page that uses it.
- Variants are types: an invented variant does not compile.
- Accessibility rules become types when possible: `aria-label` required for icon-only, the value of the single or multiple combo box.
- Hard behavior, like the combo box, must be tested in the browser: the compiler does not see the keyboard.
- The example application imports the components from `src/` and does not copy them.

In the next chapter the components are documented and tested in isolation with Storybook.

## Common mistakes

**A variant the type does not know.** `variant="tertiary"` does not compile. If the assistant adds it to the page, the compiler reports it. You do not add a variant to the type without asking.

**An icon-only button without `aria-label`.** With `iconOnly` it does not compile. Without `iconOnly`, the component cannot know that the text is missing: whoever uses the button must declare it.

**Ids written by hand in the fields.** `id="email"` repeated in two places on the page breaks `aria-describedby`. The component uses `useId`.

**A value that does not match the text.** In the single-choice combo box, the value must be cleared when the text changes, and the text must be updated when the value changes from outside. In the component the field handler and the comparison with the previous value do this, but whoever writes a new combo box must remember it.

**A status message that appears out of nowhere.** `{saved && <p role="status">…</p>}` creates the region together with the message, and the screen reader often does not read it. The region must always be written, and only the text changes.

**A field without `ref`.** A component that does not accept `ref` prevents the page from moving the focus to the first error. This is why `Input` and `ComboBox` accept it.

**A list of options that changes on every render.** `options={[...]}` written inside the component creates a new array on every render. The component does not suffer from it, but for long lists it is better to define it outside the function.

**Rewriting the component in the page.** A combo box copied into the page drifts from the system at the first fix. The component should have been imported.

## Review questions

- [ ] `npm run check` passes: tokens, CSS, classes, types, and build.
- [ ] `error-examples.tsx` has three `@ts-expect-error`, and removing one makes the typecheck fail.
- [ ] The single-choice combo box clears the value when the text changes, shows the value it receives from the page, and submits the value, not the label.
- [ ] In multiple mode the chosen items have `aria-selected="true"`, Enter removes them, and Backspace on an empty field removes the last chip.
- [ ] After a submit with errors the focus is on the first wrong field.
- [ ] "Details saved." appears in a `role="status"` region already present on the page.
- [ ] The table sorts numbers as numbers, and `aria-sort` follows the state.
- [ ] No component is copied into the example application: they all come from `src/`.

## Exercise

Add Home and End navigation to `ComboBox`, which moves to the first and the last visible option. Then:

1. write the change to the keyboard handler in `src/ui/ComboBox.tsx`;
2. check with `npm run typecheck` that the type does not change;
3. verify the two cases in the browser: with the list open, Home and End move the highlight to the first and the last option; with the list closed they do nothing special, and the cursor moves to the start or the end of the text, as in any field.

The ARIA reference pattern leaves the choice free when the list is open: Home can also bring the cursor back to the start of the text. Whatever choice you make, write it in the component's README.

## Chapter sources

Addresses checked in December 2026. The full list, with the chapters that use each source, is in Appendix D.

- *React Aria Components, ComboBox* (Adobe), `https://react-aria.adobe.com/ComboBox`.
- *Base UI, Combobox* (Base UI), `https://base-ui.com/react/components/combobox`.
- *Radix UI* (npm), `https://www.npmjs.com/package/radix-ui`.
