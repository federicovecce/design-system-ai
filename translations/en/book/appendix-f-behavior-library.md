<!--
Level: advanced
Status: translated from the Italian first edition (tag it-1.0)
-->
# Appendix F: adopting a behavior library

**Level: advanced.** By the end, you will know how to decide whether to put a library under a component of the design system, and what to check before you do.

Chapter 8 writes the combo box by hand to show the contract, and says that in a real project the right choice is often a behavior library. Here the choice is put to the test: the combo box of the chapter 15 version was rewritten, in a working copy, on top of React Aria. The book's repository does not use the library.

## What a behavior library does

A **behavior library** gives components keyboard handling, focus management, ARIA attributes, and positioning of lists, without imposing a style. Colors, spacing, and classes stay those of the design system.

It pays off when the component is hard: combo box, date picker, menu, dialog. For a button or a card it is not needed.

## Which library

| Library | Combo box | Note |
| --- | --- | --- |
| React Aria Components | yes, multiple too | used in the trial, version 1.23.0 |
| Base UI | yes | not tried |
| Radix Primitives | no | `radix-ui` 1.9.1 does not have one |

*Table F.1: three unstyled libraries, with respect to the combo box (December 2026).*

The table answers a single question. Before choosing, list the components you need in the coming months and check which ones each library has. One is enough: two behavior libraries are two different ways of handling focus and keyboard in the same application.

Adding a dependency is a decision to make with the team (rule 7 of `CLAUDE.md`).

## The trial: the combo box on React Aria

The condition was not to change the component's properties, so that the code of the pages stays as it is: `<ComboBox value={...} onChange={...} />`. The condition held, even though the behavior is not identical, as the next section shows. The file went from 282 to 218 lines, and `npm run check` passes.

The gain in lines is modest, because part of the contract is still yours to write: the chips, the hidden fields with the codes, the "No results." message, the form reset. The library takes over the keyboard, the attributes of the list, and the positioning.

In the browser, multiple choice, the chips, Backspace on an empty field, the values submitted by the form, and the reset stayed the same. To keep in the field a text that matches no item, the `allowsCustomValue` property was needed.

## What changes

The differences matter more than the similarities, because the types do not flag them.

**Enter after typing.** In the book's component the first item is already highlighted, and Enter chooses it. In the trial, typing `fr` and pressing Enter chooses nothing: you first need the down arrow. The `KeyboardChoice` story, run in Storybook, shows it: `fr` stays in the field and the value is empty. `npm run check` is green anyway, because it compiles the stories but does not run them.

**The rest of the page.** With the list open, the library puts `aria-hidden` on the rest of the page, including the component's label and hint. The hand-written component does not do this. The effect with a screen reader was not tested.

**The weight.** In the example application, the shared JavaScript file goes from 75.98 to 135.33 kB compressed (gzip). The first component also pays for the core of the library.

## Themes and brands: the portal

A **portal** is an element that React renders at a point in the document other than the component's. Unless you tell it otherwise, the library puts the list at the end of `<body>`: outside the container that carries `data-theme` and `data-brand`. In the trial, inside a box with the dark theme, the list appeared white.

This is the case of rule 13: a portal is added only after asking. The solution that was tested brings the list back inside the component:

```tsx
const container = useRef<HTMLDivElement | null>(null);

<div className="combo-box" ref={container}>
  <UNSAFE_PortalProvider getContainer={() => container.current}>
    <Popover
      containerPadding={0}
      offset={4}
      shouldFlip={false}
      style={{ width: 'var(--trigger-width)' }}
    >
      {/* list */}
    </Popover>
  </UNSAFE_PortalProvider>
</div>
```

`containerPadding={0}` keeps the list from shifting with respect to the field. `shouldFlip={false}` keeps it always below, as in chapter 4. The `UNSAFE_` prefix is the name the library gives to the function: check the documentation at every update.

The width is in `style` and not in the component's CSS. `--trigger-width` is a variable of the library, not a token, and in the CSS it would make `npm run check:tokens` fail.

## Dates and formats

React Aria's date components format according to the language or region of their `I18nProvider`. The design system keeps the language of the texts and the format chosen by the user separate (rule 17). The combination was not tested: before adopting a date picker, check that it respects the user preferences.

## Before adopting it

- [ ] You have the list of the components you need, and the library covers them.
- [ ] The dependency has been approved and the version is written in `package.json`.
- [ ] The component's public properties do not change.
- [ ] The stories with the `play` function have been run, not only compiled.
- [ ] You have tried the dark theme and the brands with the list open.
- [ ] You have tried the component with a screen reader.
- [ ] The component's README describes the differences in behavior.

## What the trial does not tell you

It is a single trial, on a single component and a single browser. Screen readers, touch devices, choosing with the mouse, and nested brands were not tested. Of the stories, one was run: `KeyboardChoice`.

## Sources

- **React Aria Components, ComboBox** (Adobe): `https://react-aria.adobe.com/ComboBox`.
- **React Aria, PortalProvider** (Adobe): `https://react-aria.adobe.com/PortalProvider`.
- **React Aria 1.16.0**, multiple-selection combo box: `https://react-aria.adobe.com/releases/v1-16-0`.
- **Radix UI**, package and included components: `https://www.npmjs.com/package/radix-ui`.
- **Base UI, Combobox**: `https://base-ui.com/react/components/combobox`.
