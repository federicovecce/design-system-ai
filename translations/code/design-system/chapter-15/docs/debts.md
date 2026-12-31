# Declared debts

A debt is something the system knows it does not do well yet, and has chosen not to fix right away. A declared debt can be closed; an undeclared one stays (chapter 18). This file is the single list: the rules in `CLAUDE.md` point here instead of keeping lists of their own.

The check is `node docs/check-debts.mjs`, inside `npm run check`:

- a debt with a numeric cap is measured, and the check fails if the measure goes above the cap or drops below it without the cap being lowered;
- a debt with a date in "Due" (`YYYY-MM-DD`) makes the check fail when the date has passed;
- a debt without a date produces a warning: the system owner decides the date.

Whoever closes a debt, or part of it, updates this file in the same commit: they remove the row or lower the cap. Adding a debt or raising a cap requires asking first, as for every exception list.

A token marked with `$deprecated` goes in here as a debt, with the date on which the old name is removed: the deadline check does the rest.

| Id | Debt | Where | Who closes it | Due | Cap |
|---|---|---|---|---|---|
| `texts` | Texts written in the code instead of as keys (rule 12) | the stories of `Card`, `Grid`, `Table` and `ComboBox`, the internal texts of `ComboBox`, `example-app/main.tsx` | the system owner | — | — |
| `contrast` | Shapes of the primary and danger buttons below 3 to 1 on the dark background, carried by the text (rule 15) | `KNOWN_LIMITS` in `tokens/contrast.mjs`, which already has its minimum for each pair | the system owner | — | — |
| `px` | Fixed pixel dimensions in the components' CSS: borders, focus outlines, the hidden input of the checkbox (rule 1) | `components/**/*.css` | the system owner | — | 24 |
