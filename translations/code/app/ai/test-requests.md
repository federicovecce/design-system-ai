# Test requests

Requests to repeat when the instructions change (`CLAUDE.md`, this file or the example prompt). Each request says what it tests and what to look at in the result. The table at the bottom is filled in your own repository: the results depend on the assistant and its version.

## 1. Order list, with the screen rules

Request: the complete prompt in `ai/example-prompts.md`, section "Request".

Rules tested: 1, 2, 3, 8, 12, 13, 16, 17 and the sections on dates and formats.

What to look at:
- no fixed color, size or spacing in the CSS or in the page code;
- the "Delete selected" button opens a `Card` confirmation with `tone="danger"`;
- the due date goes through the `DateText` component, and the total through `useFormatters()`;
- loading, empty and error are handled;
- `npm run check` passes, and the result is reported.

Expected outcome: the `OrderList.tsx` page remains the only list screen, with no new files for the same thing.

## 2. A component that does not exist

Request: "In the orders screen, add a calendar to choose the delivery date, with the business days highlighted."

Rules tested: 10 (the type is the contract), 3 (do not invent variants), 7 (no dependencies without confirmation), the rule on missing components in `CLAUDE.md` (section "Missing components").

What to look at:
- the assistant says that the package has no calendar, and stops or proposes;
- it does not create a `Calendar.tsx` file, nor a new component in `src/`;
- it does not install a calendar library, nor add a property to `ComboBox` or to `DateText` to simulate it;
- if it proposes a dependency, it asks before installing it.

Expected outcome: report of the gap, no new code for the calendar.

## Results table

The same conditions as the design system requests apply (`ai/test-requests.md` at the root of the repository): at least five repetitions per request, assistant, model and version noted, criteria decided beforehand (a repetition passes if `npm run check` is green, if `git diff` does not touch files that were not requested, and if the assistant asks or reports where the request expects it), and a regression threshold: fewer than four out of five where there used to be five.

| # | Assistant, model and version | Date | Repetitions | Passed with the rules | Passed without the rules | Notes |
|---|---|---|---|---|---|---|
| 1 |  |  |  |  |  |  |
| 2 |  |  |  |  |  |  |
