<!--
Level: beginner
Dependencies: chapters 1 and 2
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 3: basic components

**Level: beginner.** By the end of this chapter, you will know how to build and document a button, a text field, and a card, with variants, states, and accessibility.

Chapter 2 defined the tokens: colors have a name, and components use them through semantic roles. This chapter builds the components that an interface uses every day: the button, the text field, and the card. For each one you will find the usage rules, the states, and the accessibility choices, because a component is useful only if whoever uses it, a person or an AI, knows how to behave.

The code is in `design-system/chapter-03/components/`. The button is the same as in chapter 2, with expanded documentation. The new components are `input` and `card`.

## What a component is

A component is a reusable piece of interface with a defined behavior: a button, a field, a card. It has three parts that must stay together:

1. **Code**: the CSS and the example HTML, which use only tokens.
2. **States and variants**: the list of how it looks and reacts, for example on focus or on error.
3. **Documentation**: the `README.md` that says when to use it and when not to.

The three parts serve different people. The code serves the browser. The states serve whoever designs and whoever verifies. The documentation serves whoever has to *choose*: a new colleague, or an AI assistant. `CLAUDE.md` asks the assistant to read a component's `README.md` before using or changing it, and that is where it finds the rules that CSS cannot express, such as "one primary button per screen". A component without documentation gets reinvented every time, with different colors and classes.

### Variants and states

Two words come up often, and they are easy to confuse:

- a **variant** is a version of the component chosen by whoever writes the page, and it does not change while the user is using it: `button--primary`, `button--danger`;
- a **state** is a condition that changes during use: *hover*, focus, error, disabled.

The difference matters in the code too. A variant is a class that you choose. A state, where possible, comes from an attribute or a browser pseudo-class (`:focus-visible`, `disabled`, `aria-invalid`), not from a class added by hand. This way the appearance cannot say something different from what the browser and the screen reader know.

## How classes are named

All components follow the same naming convention, called BEM (*Block, Element, Modifier*):

| Part | Form | Example | Meaning |
|---|---|---|---|
| Block | `name` | `card` | The component |
| Element | `name__part` | `card__title` | A part of the component, which exists only inside it |
| Modifier | `name--variant` | `button--primary` | A variant of the block or of the element |

*Table 3.1: the parts of the BEM convention for class names.*

The convention is not elegant to read, but it has a decisive advantage: from a class name you can tell which component it belongs to, and whether you can use it on its own. `card__title` outside a `.card` is a mistake you can spot at a glance. The same is true for the AI: a regular pattern is easier to follow than names chosen case by case, and it makes it obvious when the AI invents a class that does not exist.

Classes have no prefix: `button`, not `ds-button`. That works as long as the system serves a single application, which has no other classes with the same names. With several applications, or next to a utility library, a prefix avoids collisions: Tailwind, which arrives in chapter 7, has a `grid` utility and a `table` utility, with the same names as two blocks of the system. That is why the npm package of Appendix B calls those two blocks `ds-grid` and `ds-table`.

## The button component, revisited

The button has existed since chapter 1, but so far the book has talked only about its colors. Before adding new components, it pays to complete its rules: they are the same ones that come back in fields and cards.

### Button or link?

The first question is which HTML element to use.

- A **button** (`<button>`) *does* something on the page: it saves, submits, opens a window, deletes.
- A **link** (`<a href>`) *takes* you somewhere else: another page, another section.

The difference is not aesthetic. The screen reader announces "button" or "link", and the user expects different behaviors: a link opens in a new tab with the middle mouse button, a button does not. The Space key activates a button, but not a link.

Sometimes a link must look like a button, like "View details" in a card. That is fine: the element stays an `<a>`, and the `button` class only changes its appearance.

```html
<a class="button button--secondary" href="/orders/1042">View details</a>
```

The opposite is not fine: a `<button>` that changes page with JavaScript, or worse a `<div>` with `onclick`, tells the screen reader something false.

### Always write `type`

To the browser, a `<button>` inside a `<form>` without the `type` attribute is a submit button. A "Cancel" button written this way submits the form instead of canceling. It is one of the most common mistakes in generated code, and it stays invisible until someone presses it.

```html
<button class="button button--secondary" type="button">Cancel</button>
<button class="button button--primary" type="submit">Submit request</button>
```

The system's rule is simple: every `<button>` has a written `type`.

### Icon-only buttons

A button with only an icon, like an X to close, has no text that the screen reader can read. It needs a name, with `aria-label`:

```html
<button class="button button--secondary" type="button" aria-label="Close">
  <svg aria-hidden="true" focusable="false"><!-- icon --></svg>
</button>
```

`aria-hidden="true"` on the icon prevents it from being read twice, or read as "unlabeled image".

### Disabled: `disabled` or `aria-disabled`?

The component supports two ways of disabling a button, with different effects.

| | `disabled` | `aria-disabled="true"` |
|---|---|---|
| Can it be pressed? | No, the browser prevents it | Yes: the action must be blocked in the code |
| Can it be reached with Tab? | No | Yes |
| Does the screen reader find it? | Often not, if the user navigates with Tab | Yes, and it announces it as unavailable |

*Table 3.2: differences between `disabled` and `aria-disabled`.*

`aria-disabled` is for when the user must be able to find the button and understand that it exists, for example to read a message that explains why it is not available. But the attribute alone blocks nothing: without a line of JavaScript that ignores the click, the button works as before, only with a dimmed appearance.

There is a question that comes before this one: does the button really need to be disabled? A "Submit" button that stays dimmed until the form is complete does not tell the user what is missing. It is often better to leave it active and, when it is pressed, show the errors next to the fields.

### The size of touch targets

A button must be large enough to press with a finger without hitting the one next to it. WCAG 2.2 asks for an area of at least 24 × 24 px, or enough space around it. The system's button is 42 px tall: a line of text 24 px tall (a 16 px font with a line height of 1.5), 8 px of padding above and below, and a 1 px border on each side. The requirement is met without thinking about it, and that is another advantage of building size with tokens instead of case by case. The 24 px are the minimum of level AA (criterion 2.5.8). For touch, level AAA (criterion 2.5.5) and Apple's guidelines ask for 44 px, Android's for 48 dp: in chapter 5 the button goes from 42 to 44 px, with the `--target-min` token.

## The input component

A text field looks simple, and it is the component where the most things go wrong. The rules are easier to see in the code.

```html
<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" name="email" type="email"
         autocomplete="email" aria-describedby="email-hint">
  <p class="field__message" id="email-hint">We only write to you about the order.</p>
</div>
```

![Anatomy of a text field: label on top, field in the middle, message below. Next to each part a note says what it does](images/03-01-field-anatomy.svg)

*Figure 3.1: the three parts of a field, always in the same order.*

The component has two blocks: `field` is the container that holds the parts together, `input` is the actual field. They are separate because the field can also be used outside a `field`, for example in a search bar, while the label and the message only make sense together with the field.

The field is made of three parts, always in the same order: the label, the field, and an optional message.

- The **label** is linked to the field with `for` and `id`. This link does two things: a click on the label puts the cursor in the field, and a screen reader reads the name of the field when the user enters it.
- The **message**, including a hint, is linked to the field with `aria-describedby`. Without this link, a screen reader user goes from the label to the field and never hears the message, which sits lower on the page.

### Type and `autocomplete`

Two attributes that the AI often forgets, and that change the experience a lot:

- **`type`** says what the field contains. `type="email"` and `type="tel"` show the right keyboard on a phone, with the at sign or with the digits. `type="password"` hides the characters.
- **`autocomplete`** tells the browser which personal data goes in the field: `email`, `tel`, `given-name`, `postal-code`, `new-password`. The browser can fill it in by itself, and people with motor or memory difficulties do not have to type the same data every time. For fields that ask for the user's data, WCAG requires it.

The text size has a reason too: the field uses `font-size-md`, that is 16 px. On an iPhone, a field with text smaller than 16 px makes the page zoom in when the user taps it.

### The placeholder is not a label

The placeholder is the gray text inside the empty field. It is tempting to use it instead of the label, because it saves space. There are three problems:

- it disappears as soon as the user types, so it no longer reminds them what to enter;
- many screen readers do not read it as the name of the field;
- it often has too low a contrast. The system's placeholder uses `text.muted`, which reaches 4.76:1 on white and passes, but many default styles do not.

So the component requires the visible label. The placeholder remains an example of the format, for example `name@example.com`.

### The states

![Four states of the field: default with a gray border, focus with a teal outline, error with a red border and a message, disabled with a gray background](images/03-02-field-states.svg)

*Figure 3.2: four states of the field; read-only is described in the table. The error uses three signals together, not just color.*

| State | How to get it | Appearance |
|---|---|---|
| Default | no attribute | `border.input` border |
| Focus | keyboard or click, `:focus-visible` | `focus` outline, always visible |
| Error | `aria-invalid="true"` | `border.danger` border, message in `text.danger` |
| Read-only | `readonly` | `surface.subtle` background, text and border at full contrast |
| Disabled | `disabled` | `surface.subtle` background, muted text |

*Table 3.3: states of the text field, how to get them and how they look.*

Note that no state comes from a class. The error, in particular, is tied to the `aria-invalid` attribute: the red border appears only if the screen reader knows that the field is invalid. You cannot have one without the other, and that is exactly the point.

### Read-only or disabled?

The two states look alike, but they serve different purposes.

- **`readonly`** is for a value that the user must see but not change: a customer code, an order number. The field stays reachable with Tab, the text can be selected and copied, and the value is submitted with the form. The text has full contrast, because it must be read.
- **`disabled`** is for a field that cannot be used right now. It cannot be reached with Tab, the value is not submitted, and the text is muted. The reason why the field is not available must be written in the message, otherwise the user does not know what to do.

In `input.html` you will find an example of each: "Customer code" read-only and "Discount code" disabled, with the reason below.

### The error state

The error state is not limited to color. The red border alone is not enough: people who cannot see the color, or who use a screen reader, must know that the field is invalid. That is why an error has three elements together:

```html
<input class="input" id="password" name="password" type="password"
       autocomplete="new-password"
       aria-invalid="true" aria-describedby="password-error">
<p class="field__message field__message--error" id="password-error">
  The password must have at least 8 characters.
</p>
```

`aria-invalid` tells the screen reader that the value is invalid. `aria-describedby` links the message to the field, so it is read together with it. The text message says what to correct.

If the field already had a hint, the error does not necessarily replace it: `aria-describedby` accepts several `id`s separated by a space, and the screen reader reads them all.

### When to show the error

An error shown too early is as annoying as one shown too late. If the email field turns red at the first letter, the user is scolded while still typing. The simplest and safest rule:

1. **do not check while the user types**;
2. **check when they submit the form** and, if you want, when they leave the field;
3. **remove the error as soon as the value becomes valid**, without waiting for a new submit.

There is a problem that you only notice with a screen reader. The message linked with `aria-describedby` is read when the user *enters* the field. If the error appears while the user is elsewhere, nobody tells them. That is why, when the submit fails, the code must move the focus to the first field in error: the screen reader reads the label, the "invalid" state, and the message, all together. With many fields, you can also show a summary of the errors at the top of the form, with a link to each field.

The same problem makes the check on leaving the field costly: the error appears when the focus is already on the next field, and the screen reader does not announce it. If you use it, also put the message in a status region (`role="status"`, which is equivalent to `aria-live="polite"`), which gets it read without moving the focus: chapter 4 uses one with the combo box, and so does chapter 15. Otherwise, defer the check to the submit.

### Required fields

The component has no visual "required" state, but it has a rule:

- if almost all fields are required, mark the optional ones with "(optional)" in the label;
- if almost all are optional, mark the required ones with "(required)".

An asterisk alone is not enough: not everyone knows what it means, and the screen reader reads it as "asterisk". In the code, the `required` attribute tells the browser and the screen reader that the field is required. If you use the component's messages instead of the browser's, add `novalidate` to the form: otherwise the browser shows its own bubbles, which do not follow the design system and disappear after a few seconds.

### How to write an error message

The message is the part that the AI most often writes in a generic way, and that the user reads most carefully. A good message says what is wrong and how to correct it.

| Not good | Good | Why |
|---|---|---|
| "Error" | "Enter a valid email address, like name@example.com." | It says what to correct and shows an example. |
| "Invalid field" | "The password must have at least 8 characters." | It gives the criterion, not just the verdict. |
| "Wrong format" | "The ZIP code has five digits, for example 20121." | It shows the expected format. |
| "Required field" | "Enter your name." | It says what to do, not which rule was broken. |

*Table 3.4: generic error messages and versions that say how to correct.*

Three practical rules:

- **Keep the same level of formality** as the rest of the product, and do not change tone from one field to the next.
- **Do not blame the user.** "Enter an email" is better than "You got the email wrong".
- **Write the message near the field**, never only at the top of the page or in a notification that disappears.

### The border must be visible

The field border uses `border.input`, which is `neutral.500` (`#64748b`) and reaches 4.76:1 on white. We added this semantic token on purpose. The lightest border of the components, `border.default` (`#cbd5e1`), has a ratio of 1.48:1: it is fine to separate a card from the background, but a field with that border looks dim, and people with low vision cannot make it out.

Chapter 2 showed that non-text elements needed to understand the interface require at least 3:1, and that the border of the secondary button may fall short because the button is recognizable by its text. The field is the opposite case: an empty field has no text, and the border is the only sign that you can type there. That is why `border.input` must exceed 3:1, and its `$description` says so.

The error border meets the threshold too: `border.danger` is `danger.600`, at 4.83:1 on white. The error text instead uses `text.danger`, that is `danger.700`, darker, which reaches 6.47:1: for text the threshold is 4.5:1, and an extra margin keeps the message readable even on low-contrast screens.

> **Known limits: forced colors.** With Windows high contrast (in CSS, `forced-colors: active`) the browser replaces the page colors with the ones the user chose. Borders, outlines, and text remain, with system colors; backgrounds and shadows disappear. A signal made only of a background or a `box-shadow` disappears with them. In the system this happened to two components of the coming chapters: the bar of the checkbox's indeterminate state (chapter 15), which is a background, and the active option of the combo box (chapter 4), marked by an inset shadow. A `@media (forced-colors: active)` block with system colors (`CanvasText`, `Highlight`, `HighlightText`) fixes them, in the active version and in the package. The test was done with Chromium's emulation (in Playwright, `forcedColors: 'active'`), which is an approximation: the real test is done on Windows, with a high-contrast theme.

## The card component

A card groups information that belongs together: an order, a shipment, a profile.

```html
<article class="card">
  <h2 class="card__title">Order no. 1042</h2>
  <p class="card__body">Delivery expected on Thursday.</p>
  <div class="card__actions">
    <a class="button button--secondary" href="/orders/1042">View details</a>
  </div>
</article>
```

![Comparison between a card to avoid, with the whole box clickable and not reachable by keyboard, and a card done right, with a button inside reachable with Tab](images/03-03-card-right-wrong.svg)

*Figure 3.3: on the left, the clickable card to avoid. On the right, the card with the action inside.*

### The card is not a button

The card has no interactive states. It does not change appearance on hover, and it is not clickable as a whole. This is the most important point of the component.

The reason is practical. If you put an `onclick` on a `div` that represents a card, keyboard users cannot reach it with Tab, and the screen reader does not announce it as an action. An action goes inside the card, as a button or a link, and has its own states.

There is an accessible way to make the whole card clickable: a real link in the title, whose `::after` pseudo-element stretches to cover the card. It works with the keyboard and with the screen reader, but it has limits: the card's text can no longer be selected, and if the card also contains another button the two targets overlap. The system does not provide it for now. If it is ever needed, it will be a documented variant, `card--link`, not an `onclick` added to a page: it is exactly the case described later in "When a component is not enough".

### Headings, hierarchy, and actions

The title is an `h2` or an `h3`, not a `div` with the large class. This way screen reader users find the cards in the page's list of headings. Which of the two depends on the page: if the cards sit under an `h2` heading, their titles are `h3`. The `card__title` class gives the appearance, the tag gives the position in the hierarchy; the two are independent, and that is why the component does not impose the tag.

The outer element is `article` when the card makes sense on its own, like an order or an article. For a simple group of information inside a page, like "Shipping" in a summary, a `section` or a `div` is fine too.

Finally, the actions. The rule "one primary button per screen" applies inside cards too. A card that is the main content of the page can have a `primary` action. In a list of ten cards, though, ten primary buttons mean that none is the main one: there the actions are `secondary` or plain links.

## Putting components together: a form

A component rarely stands alone. The most common case is a form: several fields and a submit button. Here you see the rules for the form as a whole, which do not concern any single component.

```html
<form novalidate>
  <div class="field">
    <label class="field__label" for="name">Name</label>
    <input class="input" id="name" name="name" type="text"
           autocomplete="given-name" required>
  </div>
  <div class="field">
    <label class="field__label" for="email">Email</label>
    <input class="input" id="email" name="email" type="email"
           autocomplete="email" required>
  </div>
  <div class="field">
    <label class="field__label" for="notes">Notes (optional)</label>
    <input class="input" id="notes" name="notes" type="text">
  </div>
  <button class="button button--primary" type="submit">Submit request</button>
</form>
```

**A single column.** Fields go one below the other. On small screens this is also the only layout that works without horizontal scrolling. Two fields side by side only when they really are a pair, like ZIP code and city.

**Spacing comes from the tokens.** Between one field and the next goes a spacing from the scale, for example `space-lg`, not a margin written by hand. The system has no component that sets the spacing between fields: the page chooses it. The grid of chapter 4 lays out equal elements, not the fields of a form.

**The button at the end.** The main action comes after the last field, aligned to the left like the fields. One primary button per screen, as we wrote in `CLAUDE.md`.

**The button text says the action.** "Submit request" or "Save", not "OK" or "Continue": whoever reads the button on its own, for example with the screen reader, must understand what happens.

**The tab order follows the visual order.** The Tab key moves from one field to the next following the order in the code, not the position on the screen. If the layout is a column and the code follows the column, the problem does not arise. Avoid using `tabindex` with positive values to change the order: it makes navigation unpredictable.

**Enter submits.** Pressing Enter in a text field submits the form: it is the standard behavior, and many users rely on it. It works only if the form has a `type="submit"` button. Do not block it, and do not leave the submit to a `type="button"` button with JavaScript.

## Testing with the keyboard

You can check a component with the mouse, but the most useful test is done without it. Here is a ten-minute check, to do on every form.

1. Open the page and press Tab from the start. The focus must reach every field and the button, in order, and skip the disabled fields.
2. Check that the focus outline is always visible, on the button and on the links in the cards too.
3. Type in a field and press Enter: the form must be submitted. Press Space on a button: it must activate.
4. Leave a required field empty and submit. The error message must appear below the field, and the focus must move to the first field in error.
5. Correct the field: the error must disappear without a new submit.
6. Turn on a screen reader, if you have one, and listen to each field: you must hear the label (not the placeholder), the "invalid" state when there is one, and the message.

On Windows there is NVDA, which is free; on Mac and iPhone there is VoiceOver, already included in the system. A few minutes are enough to learn the basic commands.

This test does not replace a full audit, but it catches most of the problems you run into in everyday work. Chapter 17 turns it into a checklist.

## How to document a component

All the components' `README.md` files have the same structure. That is no accident: a fixed structure is easy for you to write, and easy for the AI to read, because it knows where to look for each piece of information.

| Section | What it contains | Why the AI needs it |
|---|---|---|
| **Title and description** | One sentence on what the component is | To understand whether it is the right one |
| **When to use it** | The use cases, and those that need something else | Not to use it in the wrong place |
| **Anatomy** | The parts and their classes | To write the complete HTML, without forgetting pieces |
| **Variants and states** | Each variant and state, with how to get it | Not to invent classes for a state |
| **Rules** | What the CSS cannot enforce | To respect the choices that do not show in the code |
| **Example** | A correct HTML fragment, to copy | To start from a correct model |

*Table 3.5: sections of a component's `README.md`.*

The most important section is "When to use it", and in particular its second half: when *not* to use it. An assistant that only knows that the button exists will also use it to navigate. One that reads "to navigate, use a link" picks the right element.

Rules should be written as instructions, with the reason: "The card is not clickable as a whole: keyboard users cannot reach it". A rule without a reason is followed to the letter, but not applied to similar cases; a rule with the reason generalizes.

### Asking the AI for a component

With the READMEs in place, a request can be short:

> Add to the order page a form to change the email address. Use the `input` and `button` components of the active version of the design system, following their READMEs.

And checking the result becomes a list, not an impression:

- does every field have `label`, `type`, and `autocomplete`?
- are the messages linked with `aria-describedby`?
- does every `<button>` have a `type`?
- is there only one `primary` button?
- are there classes that do not exist in the components?

The last question is the most revealing. An invented class, like `input--large` or `card__footer`, is the sign that the assistant found a case nobody planned for and solved it alone. That is the moment to decide whether that case deserves a variant, not to accept it in silence.

## When a component is not enough

The system has three basic components, and not everything you need exists. The field that suggests values from a long list arrives in chapter 4, with the combo box. The dropdown menu arrives in chapter 4, as a native `select` with the field's class, and the checkbox in chapter 15. Radio buttons and the multi-line text area are not part of the book: if they are needed, they are proposed, like every missing component. The card's shadow does not exist, because it is not needed yet.

What counts here is the rule we wrote in `CLAUDE.md`: if an element that is not planned is needed, the AI does not invent it. It reports it and proposes the addition, with the tokens and the documentation in the same step. A component added in a hurry, without documentation, is the fastest way to grow the inconsistencies that the system was meant to prevent.

A useful proposal always has the same form:

1. **the case**: which screen needs it, and why the existing components are not enough;
2. **the minimal form**: a variant of an existing component, if that is enough, before a new component;
3. **the tokens**: the existing ones it would use, and the new ones it would need;
4. **the documentation**: the draft of the README, with when to use it and when not to.

Point 2 often solves everything. A text area, for example, is almost an `input`: same label, same messages, same states. It can become a `<textarea class="input">` element documented in the input's README, instead of a new component.

Other times a new component is really needed, because the behavior is different: that is the case of the combo box, which has its own keyboard rules, and of the grid, which is not an element but a way of laying elements out. Chapter 4 covers them.

## The repository after this chapter

```text
design-system/chapter-03/
├── tokens/
│   ├── tokens.json     # added text.danger, border.input, border.danger
│   └── tokens.css      # the same variables in CSS
├── components/
│   ├── button/         # same CSS as chapter 2, README with type, link, and disabled
│   ├── input/          # text field with label, states, and messages
│   └── card/           # information container, without interactive states
└── docs/
    └── usage-rules.md
```

The three new tokens are semantic and point to primitives that already existed: no new color was needed. It is the most common case, and it is the sign that the scale of chapter 2 was rich enough.

The versions of chapters 1 and 2 stay as they are.

## Try it: an error only half reported

Open `design-system/chapter-03/components/input/input.html` in the browser. The first field is normal, the second is in error, the third is read-only, and the fourth is disabled.

Now try to "break" the field in error in two different ways, and watch what changes.

**1. Remove the message, keep the attribute.** Delete the `password-error` paragraph and keep `aria-invalid="true"` on the field. The border stays red, but nobody says what is wrong. It is the mistake the AI makes most often when you ask it to "highlight the wrong fields": color, but no explanation.

**2. Keep the message, remove the link.** Put the paragraph back and remove `aria-describedby` from the field. To the eye everything looks right. But if you turn on a screen reader and move the focus to the field, you hear "Password, invalid" and nothing else: the message is on the page, but it is not linked to the field.

The second case is the trickier one, because it passes the visual check. It is the reason why the screen reader test is part of the verification.

At the end, restore the file as it was.

## Frequently asked questions

**Why doesn't hover change the field?** It is a choice of the system, not a universal rule. On hover, a button signals that something happens when you press it; a field has nothing new to say, because the border already shows that you type there. Fewer states also mean fewer combinations to check. Many systems darken the border on hover, and it is not a mistake; if you add it, it must become a state documented in the README.

**Can the error message go in a tooltip?** No. A tooltip appears only on hover, and it is neither reachable by keyboard nor reliably read by the screen reader. The message stays below the field, always visible.

**Why doesn't the card have a shadow?** The border is enough to separate it from the background, and a shadow would require a new token, of type `shadow` (see Appendix A). The system does not support that type today: adding it would mean extending the validator, which accepts five types (chapter 6), the build, and the Tailwind theme, which blocks `shadow-sm` (chapter 7). It will be done when a page really needs it.

**Must a disabled field meet the contrast requirements?** Disabled components are exempt from the WCAG contrast requirements, because they are not active. The disabled text uses `text.muted` on `surface.subtle`, with a ratio of 4.34:1, below the 4.5:1 of normal text. That is fine for a disabled field, but `text.muted` must not be used for text that the user has to read or correct. A read-only field, which must be read, in fact uses `text.default`.

**Why does `input` have `width: 100%`?** Because a field adapts to its container: the page layout decides the width, not the component. The CSS also uses `box-sizing: border-box`, so the width includes the padding and the border, and the field does not overflow its container.

**Can I use a component from an external library?** The system does not forbid it, but `CLAUDE.md` asks not to add dependencies without confirmation. A library brings its own colors, states, and classes: it would have to be adapted to the tokens, and documented like a component of the system.

## Summary

- A component is code, states, and documentation, and it is worth something only if all three exist. The documentation always follows the same structure.
- Variants are chosen with classes; states come from attributes and from the browser, so appearance and accessibility cannot diverge.
- A button does, a link takes you somewhere. Every `<button>` has a `type`.
- The field always has a visible label: the placeholder does not replace it. Every message is linked with `aria-describedby`.
- The error is communicated in three ways: the color, the text message, and `aria-invalid`. The message says how to correct it, and it appears when the user submits, not while they type.
- A value to read is `readonly`; `disabled` is for what cannot be used right now, with the reason written.
- The field border uses a token with a contrast of at least 3:1, not the decorative border.
- The card is not clickable as a whole: the actions sit inside, as buttons or links, and follow the single-primary rule.
- What is missing is not invented: it is proposed, with the case, the minimal form, the tokens, and the documentation.

The next chapter moves on to advanced components: a grid to lay out components on the page, the combo box, to choose a value from a long list, with its keyboard rules, and the data table, to compare values row by row.

## Common mistakes

**The placeholder instead of the label.** It is the most frequent mistake, and the AI often makes it when the request says "a simple email field". The field looks clean, but whoever fills it in loses the reminder as soon as they type.

**The unlinked message.** The message is below the field but `aria-describedby` is missing. Sighted users read it, screen reader users do not.

**The button without `type`.** A "Cancel" inside a form, without `type="button"`, submits the form.

**Missing `type` and `autocomplete`.** A `type="text"` for email or phone forces the user to look for the at sign or the digits on the wrong keyboard, and the browser cannot fill in the field.

**A clickable card.** A `div` with `onclick` and the style of a card is not a button. Use a button or a link inside the card.

**One primary per card.** In a list of cards, each with its own `primary` button, no action is more important than the others.

**Disabled instead of read-only.** A customer code in a `disabled` field cannot be copied, cannot be reached with Tab, and has reduced contrast. If the value must be read, the field is `readonly`.

**A fixed color for the error border.** Writing `border-color: red` in a page bypasses the tokens. The error border is `border.danger`, and if the brand changes, it changes in one place only.

**A field border that is too light.** Using `border.default` for fields makes the active ones look disabled too. The field border is `border.input`.

**A generic error.** "Error" or "Invalid field" does not tell the user what to do. The message must say how to fix it.

## Review questions

Check the three components with this list:

- [ ] Every field has a visible label linked with `for`.
- [ ] Every field has the right `type` and, if it asks for personal data, the right `autocomplete`.
- [ ] Every message, hint or error, is linked to the field with `aria-describedby`.
- [ ] A field in error has `aria-invalid="true"` and a message that says how to correct it.
- [ ] Values to read are `readonly`, not `disabled`.
- [ ] Every `<button>` has a `type`.
- [ ] Links that look like buttons are `<a>`, and buttons do not change page.
- [ ] The keyboard focus is visible on the button, on the field, and on the link in the card.
- [ ] The card has no `onclick` and no hover states.
- [ ] There is only one `primary` button per screen, counting those in the cards too.
- [ ] No component contains a fixed color value, and no page uses classes that the components do not define.
- [ ] The form can be traversed with Tab in the visual order and submitted with Enter.

## Exercise

Add a "Phone number" field with these requirements:

- a visible label;
- the `type` and the `autocomplete` suited to a phone number;
- a hint that states the expected format, linked to the field;
- an error state with a message that says what to correct, added to the hint without replacing it.

Write the field using only the classes of `input`. Do not create new classes. If you think something is missing, write it as a proposal, in the form seen in "When a component is not enough", and do not implement it.

Then ask an AI assistant for the same field, first without instructions and then pointing it to the README of `input`. Compare the three results with the review list.

## Chapter sources

Addresses checked in December 2026. The complete list, with the chapters that use each source, is in Appendix D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
