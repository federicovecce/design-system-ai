<!--
Level: advanced
Dependencies: chapters 2, 16, and 17, Appendices A and B
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 18: evolution

**Level: advanced.** By the end of this chapter, you will know how to change the design system without breaking the applications: how to add, rename, retire, notify, and decide who approves.

A design system is never finished. A brand color changes, a component nobody had planned for is born, a name chosen at the start no longer fits, a new version of a tool the system depends on comes out. Every change touches applications that cannot be seen from the system's repository, and some of those applications are not updated by anyone for months.

This is mostly a chapter about method. It adds no components or tokens, and it does not change the active version of the design system, which stays `design-system/chapter-15/`. What it explains is how to change without breaking: how to add, how to rename, how to retire, how to notify whoever uses the system, and who decides what goes in.

The chapter has no new components, so it does not create a chapter-18 folder in `design-system/`: `design-system/README.md` says so too, and so does the text that follows. Instead it adds three checks to the active version, so that the rules for changes that can be verified do not stay on paper: the reading of `$deprecated` in `tokens/validate.mjs` and in `tokens/usage.mjs`, and the file of declared debts, `docs/debts.md`, with its check. The concrete rules for changes are already written elsewhere, in the repository and in Appendix B. Here they are referred to by name, with their reason, without copying them.

## Promises to keep

Other chapters have pointed to this one:

- Chapter 2: how to rename a token without breaking the screens that use it. Chapter 2 says that renaming is the change that breaks the most screens, and that it must be done in three steps. The section "Three steps", later in this chapter, is the follow-up.
- Appendix A: the use of `$deprecated`, the field of the standard that marks a token no longer to be used.
- Appendix B: versions, changelog, and maintenance. The appendix gives the steps; this chapter says why they are those.

## What breaking means

A design system has a contract: the set of names and behaviors the applications count on. In the book's repository the contract is made of these pieces:

- the names of the tokens, which become CSS variables: `semantic.color.action.primary` is `--color-action-primary`, and it is used in every component and every page;
- the names of the component classes and of their variants, such as `button--danger`;
- the properties and variants of the React components: the type of `Button` is a contract, as rule 10 of `CLAUDE.md` says;
- the text keys, such as `action.save`, which the languages share;
- the Tailwind utilities that the theme exposes, such as `bg-action-primary`.

A change falls into one of three families. Appendix B lists them with an example of how the version number changes; here what matters is the distinction:

- **adds**: a new token, variant, or component. Whoever uses the system does not have to change anything;
- **fixes**: an error that does not touch the contract, such as a typo or a focus that could not be seen;
- **breaks**: a name removed or renamed, a property that no longer exists, a changed default value.

The third family is the one to handle with care, but the boundary is not always sharp. A color that changes value does not touch anyone's code: it is a visible change, but it does not touch the contract. Whoever has visual tests, though, sees the difference on every screen. There is only one case in which a color change breaks beyond discussion: when it pushes a pair below the minimum contrast, because it makes a text or a border unreadable. That case does not reach the applications, because `tokens/contrast.mjs` stops it before the build. For all the other color changes the book chooses to write them in the changelog as additions, as Appendix B does, and to state them prominently; another organization may decide differently. It is not a technical rule: it is a choice to write once, in a document that does not change with every version, and to apply every time (see "Versions and changelog").

### Who notices the break

A break is discovered in different places, and the farther the place, the more it costs.

In the reference repository the checks of `npm run check` catch many breaks before the commit. The first to stop, when a role is removed, is `tokens/validate.mjs`: if a theme or a brand still replaces that role, validation stops before the build. Inside `check:tokens` there are also `tokens/fixed-colors.mjs`, which finds colors written by hand, and `tokens/contrast.mjs`, which recomputes the contrast when a role changes value. The TypeScript compiler (`npm run typecheck`) reports a property removed from a component. `tokens/usage.mjs` reports a CSS variable that no longer exists in the components: the browser, on its own, would ignore the rule without saying anything, as the script's comment explains. `styles/lint.mjs` (`npm run lint:css`) reports a Tailwind class that the theme does not have. `src/i18n/check.mjs` (`npm run check:i18n`) reports a text key missing in a language. These checks run only inside the system's repository.

In the applications the break arrives later: at a build, at a visual test if there is one, or through a user. That is why the first point of the procedure is not technical but a notice, and the section on breaking changes deals with it. Chapter 17 lists what the system does not check yet.

In the book, versions are `chapter-NN` folders. In a real project they are version numbers, and the number tells whoever uses the package how much to expect, as Appendix B explains.

## Adding

Adding is the most frequent change and the least dangerous, provided it is done in the right place.

- **A new token.** You follow the procedure "The missing token" of chapter 2: first the primitive, then the semantic role that uses it, then the documentation. In the repository it is added only to `tokens/tokens.json`, with the `$description`, and regenerated with `npm run build:tokens`. The generated files are not touched by hand, as the section "Sources of truth" of `CLAUDE.md` says.
- **A new variant or property.** It becomes a type: a string the type does not allow does not compile. The story must be added too, because a variant without a story is not finished (rule 11).
- **A new component.** The rule for entering the system is in "What goes into the design system" of `CLAUDE.md`: a structure becomes a component when it appears in three screens with the same behavior. Until then it stays in the page that uses it, built with the existing components. The reference case is the checkbox of chapter 15: the list page needed it, the component was missing, and we added it after confirmation, as rule 10 requires. It is a declared exception to the three-screen rule: a basic element like the checkbox cannot be built in the page with the existing components, and redoing it on every screen would be worse than adding it.
- **Saying no.** A request can be an exception, not a new role. An exception born from one screen, with a need that does not repeat, does not deserve a token. It is solved in the page, with a comment that says why and until when (see "Exceptions", later in this chapter).

## Renaming and retiring

Renaming and retiring are the changes that break. They have a single procedure, and the reason is that a name in use cannot be changed in one pass without someone, somewhere, noticing too late.

### Three steps

The procedure has three steps, as chapter 2 explains and as Appendix B repeats:

![Three boxes in a row: add the new name next to the old one, migrate the screens, remove the old one only when nobody uses it anymore](images/18-01-three-step-rename.svg)

*Figure 18.1: renaming in three steps. The old name is removed only when the search finds no more uses.*

1. **Add the new one.** The new token or property comes in next to the old one, with the same value in every theme and with every brand. Nothing breaks: the screens keep using the old name. For a token, "the same value" has a trap, explained in the section "The old name in themes and brands".
2. **Migrate.** The screens move to the new name, one at a time or with a repetitive change, as described later in this chapter. During this step the old and the new exist together.
3. **Remove the old one.** Only when the search finds no more uses and the applications have moved over is the old name removed, and the version that removes it is a breaking version.

The third step is not done in the same commit as the first. Putting the three steps together is the most common mistake in this procedure, because it erases any chance of noticing a forgotten use.

### The old name in themes and brands

The first step looks the simplest: you copy the token with the new name. In this system that is not enough, because a role has a value for every theme and every brand.

Take a role called `action.main` that you want to rename to `action.primary`. Brand 2 replaces the role: after the rename, the entry in `brands` replaces `action.primary`, and the build writes the purple color only for `--color-action-primary`. The old name stays at the base green. Every screen not yet migrated loses the brand color, exactly during the step in which "nothing breaks".

Pointing the old name to the new one, with `"$value": "{semantic.color.action.primary}"`, helps only in part. Validation accepts it, and the build writes `--color-action-main: var(--color-action-primary)`. But the browser resolves a variable only once, in the element where it is declared, and the children inherit the value already computed. We tried it in a test page, with the same CSS rule: with `data-brand` on the `html` element the old name follows the brand; with `data-brand` on a container, as the Storybook story does (the wrapper in `.storybook/preview.tsx`) and as pages with a nested brand do, it stays green.

The rule that works is this: during the migration, every theme and every brand that replaces the new name also replaces the old one, with the same primitive. The `brand-2` entry has two extra lines as long as the old name exists, and loses them in the third step. `tokens/validate.mjs` verifies it, on one condition: that the old name is marked with `$deprecated` (next section). If a theme or a brand replaces the new name and not the old one, validation stops with a message that names both.

### `$deprecated`

The DTCG standard provides `$deprecated` to mark a token no longer to be used. Appendix A describes it: its value is `true`, or a string that says what to use instead of the token; `false` says that the token is not deprecated, and serves to cancel a `$deprecated` written on the group. The value stays, so references do not break. An example, with an invented name:

```json
"action": {
  "main": {
    "$value": "{semantic.color.action.primary}",
    "$type": "color",
    "$description": "Primary button. Replaced by action.primary: see the changelog. Every theme and every brand that replaces action.primary also replaces this role, as long as it exists.",
    "$deprecated": "Use semantic.color.action.primary"
  }
}
```

The standard says what the field means, not what a tool must do with it. In the repository two scripts of the `tokens/` folder read it, inside `npm run check:tokens`:

- `validate.mjs` stops the build in three cases: `$deprecated` is not `true`, `false`, or a string; the string names a token that does not exist (in the example, `semantic.color.action.primary` must be there); a theme or a brand replaces the new name and not the old one. It takes the new name from the string, or from the reference in `$value`. It also rejects a `$deprecated` written inside `themes` or `brands`: the field goes on the token itself, not on a replacement. On a group it checks only that the value has one of those three forms: the other checks, and the warning of `usage.mjs`, read the field written on the token.
- `usage.mjs` warns when a component's CSS uses the variable of a deprecated token, and repeats the string with the replacement. It is a warning, not an error: the old name stays valid until the third step.

`build.mjs` does not read the field: a deprecated token produces the same variables as a normal token, because the screens not yet migrated need them. Today no token in the repository is deprecated, so the two checks say nothing: we tried them on copies of `tokens.json` with a deprecated token used by a component, with a nonexistent replacement, and with a brand that replaced only the new name.

The field says that the name is leaving, not when. The deadline goes in `docs/debts.md`, like every other debt (section "Declared debts"): a row with the token and the date on which the old name is removed. The deadline check does the rest, and when the date passes `npm run check` stops.

### Retiring a property or a component

For a React property or component the mechanism is the same, with the tools the code has. The notice step (Appendix B, step 1 of the sequence for breaking versions) says what will disappear: in the component's README, in the changelog, and in the code if possible. TypeScript has a `@deprecated` annotation that editors show struck through: it is not used in the repository, but it is available without new dependencies.

The old component or property stays exported in the version that announces the retirement. They are removed in the next version, the breaking one.

### How long to keep the old one

Appendix B says to keep the old and the new together for at least one version, when possible. It does not set a number of months, and this chapter does not set one either. The duration is measured in versions, not in calendar time: a version that never comes out frees nothing. How long to keep the old one is a decision of whoever owns the system, to be written in the changelog, with the date or the version in which the old one is removed.

## Versions and changelog

The version number has three parts, and the criterion for raising one or the other is in "Versions and changelog" of Appendix B: three questions in a row, in order. It is not repeated here.

What this chapter adds is the work around the number:

- **The changelog**, written for whoever uses the system. One entry per version, with three sections: what was added, what changed, and the section "To do in applications". The last one is the most used, and it is worth writing even when the answer is "nothing".
- **The criterion for the value of a color.** As said earlier, the book treats it as an addition and states it prominently in the changelog. Whoever has visual tests or a brand that controls every pixel may decide that it is a break. The choice does not go in the changelog, which has one entry per version: it is written once in a document that stays, for example the initial decisions of Appendix B or `docs/usage-rules.md`, and always applied in the same way. What goes in the changelog is the consequence: which section every color change ends up in.
- **More packages, more changelogs.** With a single package, the changelog is written by hand. When there is more than one package in the same repository, it is worth using a tool such as Changesets, which collects a note for every change and computes the versions, or conventional commits, which derive the number from the commit message. The repository uses neither.
- **The prerelease.** Before a breaking version it is worth publishing a prerelease, to verify the migration guide on a real application. npm allows it without new tools: a number with a suffix, such as `2.0.0-beta.0`, published with `npm publish --tag next`. The `next` tag keeps `npm install` from choosing it instead of the latest stable version: only whoever asks for it by name installs it. The suffix also matters for ranges: a prerelease such as `1.5.0-beta.0` stays outside `^1.4.2`, even though the number would fit, because npm excludes versions with a suffix from a range that does not name them. For `2.0.0-beta.0` the first number is already enough. Appendix B does not describe it and the repository does not provide for it: if an organization uses it, it must be written down as a procedure.

In the repository the changelog and the version number exist only for the package of the appendices, in the `package/` folder. Its `package.json` is at version 1.1.0, and `package/CHANGELOG.md` has two entries: 1.0.0, the package born at step 6 of Appendix B, and 1.1.0, with the components added at step C4 of Appendix C. The 1.1.0 entry has the three sections of this chapter, and the section "To do in applications" is there even though it says "Nothing". The `design-system/chapter-NN/` folders instead have no changelog: the `package.json` of `design-system/chapter-15/` carries a number (`0.15.0`) that does not follow the criterion of this chapter, because it is a folder number, not a promise to whoever uses a package.

## Migrating the applications

A design system that changes has applications that change at different speeds. This is the practical problem.

### Several applications on different versions

Appendix B points out that npm's default range (`^1.4.2`) allows fixes and additions and never a breaking version. Allowing is not receiving: the installed version is the one in `package-lock.json`, and it stays that one until someone updates. An application stuck on an old version is normal, and must be treated as a fact, not as an error.

How many versions to support at the same time is not written anywhere. It is a decision of whoever owns the system and of how much maintenance costs. A simple criterion is to support the current version and one previous version, and to say clearly when the previous one stops receiving fixes. It is a proposal: the reference repository does not support more than one.

### The migration guide

The guide lives in the changelog, in the section with the migration steps, and Appendix B says how to write it: what to search for in the code, and what to replace it with. A good guide is a list of searches and replacements, not a story. An example of the form:

- search for `--color-action-main` in all the code and replace it with `--color-action-primary`;
- search for `variant="primary-old"` and use `variant="primary"`;
- after the changes, the application's `npm run check` and a read-through of the screens with primary buttons.

Written this way, the guide can be given to an AI assistant without rewriting it.

### Having the assistant do the migration

A migration is a job the assistant does well if it has clear rules, and badly if you ask it to "update everything". The recommended method follows the rules already in `CLAUDE.md`, without adding any:

1. **The list first.** Ask the assistant to search for the places to change and return a list, without modifying anything. It is the same pattern as the review prompt in `ai/example-prompts.md`, which reads and does not touch.
2. **Then the changes, in small groups.** One screen or one folder at a time, with the check after each group.
3. **The checks.** The check of the work is the application's `npm run check`: the TypeScript compilation, the build, and `lint:css` if the application has copied it. The package of Appendix B does not carry the system's check scripts with it, so a CSS variable that no longer exists, in an application, is reported by nobody: that is why the search of the next step remains necessary. A check that fails is fixed at the source, not worked around (rule of the section "How to work").
4. **The read-through.** A person reads the result, with the checklist of chapter 17. For texts and tone, the human read-through remains mandatory, as chapter 10 requires.

The rules are not a technical constraint of the system: they are the way the work becomes repeatable.

### Automated changes for repetitive changes

A rename that touches a hundred files is done with a controlled search and replace, or with a script that searches and rewrites. The risk is always the same: the replacement also finds what it should not have found. The remedy is to search first and count, then replace, then search again: the old name must stay at zero. A name that is also in a string, in a comment, or in a generated file must be handled separately. In the repository, `tokens/usage.mjs` finds the CSS variables left without a matching token; the applications need an equivalent check, which the system does not provide yet.

## Keeping everything aligned

A change to the system almost always touches five places in the repository: the token or the component, the stories, the documentation, the texts, the rules. If the contract changes, there is a sixth one outside the repository: the applications, which learn about it from the changelog.

![Five places in the repository, each with its check or with reading alone, and a sixth outside: the applications, reached by the changelog](images/18-02-five-places-of-a-change.svg)

*Figure 18.2: the five places a change touches in the repository, each with its check, and the sixth outside: the applications.*

In the repository each one has its own file:

| Place | Where it is | What the system checks |
|---|---|---|
| Token or component | `tokens/tokens.json`, `components/`, `src/ui/` | build, `validate.mjs`, `usage.mjs`, `typecheck` |
| Stories | `src/ui/*.stories.tsx` | `build:storybook`, Accessibility panel |
| Documentation | the component's `README.md`, `docs/usage-rules.md` | nothing: it is read |
| Texts | `src/i18n/messages.ts` | `check:i18n` |
| Rules | `CLAUDE.md` | `ai/check-rules.mjs`, for the paths |

*Table 18.1: where each part of the system is and what checks it.*

The last column says the most important thing. The documentation and the rules have no check that knows whether they tell the truth. That is why the checklist for a change to the contract must have the items the checks do not cover:

- is it written in the changelog, with the section "To do in applications"?
- do the stories cover the new variant or name, in the dark theme and in brand 2?
- does the component's `README.md` say which names are retired and what replaces them?
- are the new texts in all five languages, with the comment above the key?
- are the rules of `CLAUDE.md` that cite the old name updated?

This list is a proposal: it is not written in `CLAUDE.md` or in any file of the repository.

### Declared debts

A living system has debts, and the way to manage them is to declare them. A declared debt can be closed; an undeclared one stays. Until chapter 17 the debts were inside the rules of `CLAUDE.md`, each with its own list, and chapter 16 showed that a list inside a rule ages without anyone noticing.

From this chapter on they are in a single file, `design-system/chapter-15/docs/debts.md`: a table with an identifier, what the debt is, where it is, who closes it (a role, not a name), by when, and a cap if the debt can be counted. Rules 1, 12, and 15 of `CLAUDE.md` point to the file. Today there are three entries:

| Id | Debt | How it is measured |
|---|---|---|
| `texts` | stories and internal texts not yet in text keys (rule 12) | not counted: it is a list of files |
| `contrast` | the shapes of the primary and danger buttons below 3 to 1 on the dark background (rule 15) | in `tokens/contrast.mjs`, pair by pair |
| `px` | the fixed pixel sizes in the components' CSS (rule 1) | `check:debts` counts them: 24 today, and the cap is 24 |

*Table 18.2: the declared debts and how they are measured.*

The check is `npm run check:debts` (`docs/check-debts.mjs`), inside `npm run check` right after `check:tokens`. It reads the table and fails in three cases:

- a date in "Due" has passed: the debt is closed, or whoever owns the system moves the date and writes it down. The check depends on the calendar: the day after the deadline it fails on `main` too, and on unrelated pull requests, without anyone having changed any code. This is intended, but you need to know it;
- the pixel values in the CSS files of `components/` exceed the cap: someone has added one;
- the values drop below the cap and the cap stays where it is: someone has removed one without lowering it.

The third case looks fussy, and it is the most useful. A cap that does not come down leaves room: whoever removes two `px` and whoever adds two the next day would pass without anyone noticing. This way the cap follows the measure, and a debt can only go down. A debt without a date makes nothing fail: the script reminds you of it with a warning, and the date is decided by whoever owns the system. Today the three entries have no date, and the warning appears on every run.

On fixed sizes, chapter 17 left a choice open: either thickness tokens, or a list of exceptions. The cap on `px` is a lighter path, which holds the debt still in the meantime: as long as the values stay within the 24 declared, the check accepts them, and going over the cap makes it fail. Turning them into tokens remains an open decision.

Contrast is the same pattern in another file. `KNOWN_LIMITS` in `tokens/contrast.mjs` lists the five pairs that are below the threshold, each with today's ratio as its minimum. If a pair gets worse, the script stops; if it improves until it passes the threshold, it stops all the same and asks for the entry to be removed. `debts.md` cites it without copying the numbers, so there is a single source. A color that improves raises the minimum in the commit that changes it, and the `Check-modified` line of chapter 17 makes it visible.

Before adding a debt or raising a cap you ask, as for every exception list: `CLAUDE.md` says so, and it puts `docs/check-debts.mjs` in the list of protected scripts. The table file is not in the list, and a change to it does not require the `Check-modified` line: whoever reviews the change sees it, and with `CODEOWNERS` (section "Who owns the system") that can be a specific person. Whoever closes a debt, or part of it, removes the row or lowers the cap in the same commit.

## Updating the tools

The design system depends on tools that change: Tailwind, React, Storybook, TypeScript, Vite. Their versions are in the `devDependencies` of `package.json`, with the `^` range, so a minor update arrives by itself if you run `npm update`.

The repository does not say when to update. This chapter proposes two rules, which are not yet in `CLAUDE.md`:

- **One dependency at a time.** An update of Tailwind and one of React together make it impossible to tell which one broke what. The remedy is one commit per dependency.
- **With the checks as a safety net.** Every update goes through `npm run check`. Chapter 17 explains which checks exist and which do not: an update that passes `check` but changes the look of a screen must be read by hand.

Adding a new dependency is another matter: rule 7 of `CLAUDE.md` requires the user's confirmation before doing it.

### The token standard evolves

The DTCG standard is not standing still. The Resolver module, described in Appendix A and previewed in chapter 14, is the standard's format for themes and modes. The repository does not use it: themes and brands live in `themes` and `brands` inside `tokens.json`, a convention of the project that chapter 14 explains. Moving to the Resolver is a change of format, and it should be made when the number of themes and brands makes the single file awkward, not before. Chapter 14 points out the moment: when the brands ask for different colors in the dark theme, one entry for each pair is no longer enough.

## Who decides

A design system without someone who decides becomes a collection of exceptions. The book says what must be decided, and it cannot say who does it: that depends on the organization.

### Who owns the system

Every system has an owner, and their name must be written in the initial decisions, as the checklist of Appendix B provides. The book cannot name them. A missing name produces requests without answers, and the first consequence is that teams go their own way.

On GitHub the owner can also be written in a file, `CODEOWNERS`, at the root of the repository or in `.github/`. Each line associates a path with a person or a team:

```text
/design-system/chapter-15/tokens/  @acme/design-system
/design-system/chapter-15/docs/    @acme/design-system
/ai/                               @acme/design-system
/.githooks/                        @acme/design-system
/.github/                          @acme/design-system
```

On its own, the file requests a review from those people. With the rule on the `main` branch that chapter 17 recommends for the pipeline, and with the option that requires approval from the code owners, a change to the tokens, to the declared debts, or to the checks is not merged without their yes. The last three lines matter more than they seem: on a pull request the workflow that runs is the one written in the pull request itself, and whoever could modify it without approval could remove exactly the check that concerns them. It is the complement of the `Check-modified` line: the line makes the change visible, `CODEOWNERS` says who must approve it. The book's repository does not have the file, because it has a single author; `@acme/design-system` is an invented name.

### How a request arrives and how it is evaluated

Appendix B lists three questions, in this order:

1. **Does something already do it?** Often yes, with another name. The answer is a pointer to the documentation, and perhaps a description to improve.
2. **Is it needed by more than one screen?** If it is needed only once, it stays in the application, built with the tokens. A component comes in when it appears in three screens, as `CLAUDE.md` says; a token or a variant can come in earlier, because they cost less.
3. **Is it a token, a variant, or a component?** The token is the smallest change; the component the largest.

A request arrives written in four lines: the problem, with the screen where it arises; what is added; why what exists is not enough; what changes for whoever already uses the system. The fourth line is the one many requests leave out, and without it the evaluation cannot be done.

### Contributions from teams

A team building a screen can propose a component or a token. For the proposal to be accepted it needs: the request in four lines; the screen that motivates it; the stories of the new part, in the light theme and in the dark one; the documentation, with the cases to avoid; and, for texts, the keys in all five languages. A contribution without these pieces is a draft, and must be treated as such.

### Exceptions

An exception is a screen that, for a good reason, does not follow the system. Appendix B says how to handle it: it is not hidden, it is written in the code with a comment that says why and until when. An exception without a deadline is an undocumented variant.

Whoever grants the exception is the system owner, or a person they delegate to. The grant is written in a row of `docs/debts.md`, with the date on which it expires: the deadline check reminds everyone when it passes. When it expires, the exception goes back to the rule or becomes a request.

### The role of the assistant

The assistant proposes, it does not decide. `CLAUDE.md` says so in several places: ask when a token does not cover the case, do not add variants without asking, do not create components the system does not have, do not publish, commit, or push without an explicit request. The decisions of this chapter stay in the hands of whoever owns the system, and the assistant makes them visible: it lists what changes, where, and what breaks.

## Knowing whether the system is used

A design system has value if it is used. The repository does not measure use: no script of the system counts how many components appear in the applications. This is the first limit to acknowledge.

The signs of weak use are those of Appendix B: fixed colors and sizes in the applications, buttons and fields recreated in the pages, an assistant that ignores the components, applications stuck on an old version, requests that stop arriving. The last one is the most serious, and no script finds it.

To measure without turning it into a ranking, it is worth counting three things per application, over time: the values outside the tokens, the recreated components, the installed version of the system. A number that goes up or down tells you whether the system is drifting away from the applications. A comparison between teams, written in public, pushes them to hide problems instead of solving them.

A first measure needs no tools. These lines, run in an application's folder, count the files that import the package, the lines with a fixed color (the same searches as `tokens/fixed-colors.mjs`, for hexadecimals and color functions), and the installed version:

```bash
package='@federicovecce/design-system'
total=$(find src -name '*.tsx' | wc -l)
using=$(grep -rl --include='*.tsx' "from '$package'" src | wc -l)
echo "TSX files that import the package: $using of $total"
colors=$(grep -rEn --include='*.css' --include='*.ts' --include='*.tsx' \
  -e '#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b' \
  -e '\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(' src | wc -l)
echo "Lines with a fixed color: $colors"
node -p "'Installed version: ' + require('./package-lock.json').packages['node_modules/$package'].version"
```

On the application of Appendix C it gives 8 files out of 11, no fixed color, and version 1.1.0. The three files that do not import the package are the entry point, the logo, and the page title, and none of the three should: the number must not be read on its own. What counts is how it changes over time, saved at every version. The recreated components, the third measure, cannot be counted with a search: they are found by rereading the screens.

Listening to whoever uses the system is the check missing from every list. Four questions are enough to start: what are you missing; what is awkward for you; what do you redo from scratch every time; what have you built without the system, and why.

## When to start over

There are moments when a deep overhaul costs less than many small changes. The signs are recognizable:

- the exceptions outnumber the screens that follow the system, or they expire without anyone renewing them;
- the declared debts grow faster than they are closed;
- the migrations cost more than the changes that caused them, and the applications stay on old versions by choice, not by oversight;
- many role names no longer describe their use, and three-step renames pile up faster than the applications manage to migrate.

When a deep overhaul is necessary, two major versions coexist for a while. The book does it with the `chapter-NN` folders: the previous folder stays as it is, and the new one starts from a copy. In a real project it can be done with two packages with different names, or with two folders; the rule is the same: the old version is no longer modified, and the new one is built in parallel. Whoever migrates, migrates when ready, with their guide.

## Rules for AI

`CLAUDE.md` does not yet contain the rules of this chapter. The chapter proposes them here, without having added them to the file:

- do not rename or remove a token, a component, or a property without the three-step procedure;
- every change to the contract updates stories and documentation, and the changelog when it exists;
- a retired name is not used in new code.

Adding them is a change to `CLAUDE.md`, which this chapter does not make: it must be decided and done like any other rule, and if the new text cites paths or commands, the reference check, `node ai/check-rules.mjs`, verifies them.

An example prompt for renaming a semantic role across the whole repository would be a case for `ai/example-prompts.md`. This chapter does not add it: the right request is the same as in the step "The list first", earlier in this chapter, with the list of occurrences as the first result and the change only after confirmation.

## The repository after this chapter

These files change:

- 18-evolution.md, this chapter;
- images/18-01-three-step-rename.svg and images/18-02-five-places-of-a-change.svg, new;
- `design-system/chapter-15/docs/debts.md` and `design-system/chapter-15/docs/check-debts.mjs`, new, and the `check:debts` script in the `package.json` of the active version, inside `check`;
- `design-system/chapter-15/tokens/validate.mjs` and `tokens/usage.mjs`: the reading of `$deprecated`, with the same change in `package/tokens/`;
- `CLAUDE.md`: rules 1, 12, and 15 point to `docs/debts.md`, and `docs/check-debts.mjs` joins the list of protected scripts;
- `design-system/README.md`: a row in the table and a paragraph for chapter 18, without a folder;
- appendix-b-design-system-from-scratch.md: in the question "Is it needed by more than one screen?" the criterion for a component is the one in `CLAUDE.md`, three screens with the same behavior;
- `ai/example-prompts.md`: the prompts that ask for `npm run check` point to the active version;
- the root `README.md`: the entry for chapter 18, checked off and with the link to the chapter.

The tokens, the components, and Appendix C do not change. The test requests in `ai/test-requests.md` stay as they are.

## Try it

This exercise does not require modifying the system. It shows how many places a name touches.

1. Choose a semantic role of `design-system/chapter-15/tokens/tokens.json`, for example `action.primary`.
2. Imagine renaming it. Before searching, write by hand the list of files that would change.
3. Search for its CSS variable in the `design-system/chapter-15/` folder, with a text search: `--color-action-primary`. Do not search the whole repository: you would also find the historical versions, which are not touched, and the text of the book. Count the occurrences per folder: components, pages, stories, documentation. Also search for the Tailwind utility, `action-primary`, and for the role in `tokens.json`. The generated files (`tokens.css`, `tokens.ts`, `theme.css`) and the scripts of `tokens/` are handled separately: the former are regenerated, the latter are read.
4. Compare your list with the search. In the reference the role appears in more places than anyone remembers: the CSS of the button and of the checkbox, the checkbox README and a comment in its stories, `docs/usage-rules.md`, the `bg-action-primary` utility in `examples/button-tailwind.html`, the token name in `tokens/example.ts`, the `brand-2` entry and its description in `tokens.json`, and the list of pairs of `tokens/contrast.mjs`. The last one is a check script: `CLAUDE.md` asks you not to change its lists without asking, so a rename also goes through an explicit request.
5. Now look at what the checks would say. Copy the chapter 15 folder into a folder of your own, run `npm install`, and in the copy remove the `action.primary` role from `tokens.json`. `npm run check:tokens` stops right away, at validation: brand 2 replaces a role that no longer exists. Then run `node tokens/usage.mjs`: it lists the five lines of `button.css` and `checkbox.css` that still use the variable. The book's repository does not change.

The comparison between your list and the search is the lesson: whoever renames from memory always forgets something. The second lesson is the order of the checks: the first to stop is the brand, not the component.

## Frequently asked questions

**Can I rename a token directly?**
Only inside the reference repository, and only if no application uses it. The checks cover part of the uses: `validate.mjs` stops a theme or a brand that replaces the removed name, `usage.mjs` reports the variables left in the CSS of `components/`, `lint:css` the Tailwind utilities that no longer exist. Nothing checks the documentation: `docs/usage-rules.md` and the READMEs cite the variables by name, and must be searched by hand. For the applications the notice step and the migration remain necessary, because the checks do not see them.

**Is a color that changes value a break?**
The book treats it as an addition, and states it prominently in the changelog. If your organization has visual tests that see it as a break, write it as a break. The choice matters less than consistency: write it once in a document that stays, not in a changelog entry.

**How long do I keep the old name?**
At least one version, when possible. The exact number is not in the book: whoever owns the system decides it, and writes it in the changelog.

**Should I use `$deprecated`, or is the documentation enough?**
Use both, plus a row in `docs/debts.md`. The standard's field tells the machine and whoever reads the token: in the repository `validate.mjs` verifies themes and brands and `usage.mjs` warns whoever uses it. The documentation says why and how to migrate, and the debt row says when the old name is removed.

**Who writes the changelog?**
Whoever owns the system, with a contribution from whoever made the change. The changelog is written for whoever uses the system, not for whoever builds it.

## Summary

A design system evolves without breaking what exists if every change is classified (adds, fixes, breaks), if whoever breaks follows the three-step procedure, and if whoever uses the system knows what changes before it changes. The repository has the checks that catch many breaks in the system itself, including a retired name forgotten in a theme and a debt that grows; the applications see them later. The concrete rules for changes are in `design-system/chapter-15/docs/usage-rules.md`, in the section "How to change the design system"; version numbering, the changelog, and the migration steps are in Appendix B. This chapter says why, and leaves the decisions to whoever owns the system.

## Common mistakes

- **Removing the old one in the same commit that adds the new one.** No time is left for the migration, and a forgotten use breaks in production.
- **Copying the token with the new name and forgetting themes and brands.** The old name stays at the base value, and the screens not migrated lose the brand color. During the migration, every theme and every brand replaces both names.
- **Changing the value of a role without searching for where it is used.** `CLAUDE.md` requires it in "How to work": you search first, then you change.
- **Marking a token as retired only in the README.** The signal must be where whoever writes the code reads it: the `$description`, the `$deprecated`, and the changelog.
- **An exception without a deadline.** It becomes an undocumented variant, and sooner or later someone copies it.
- **Writing `$deprecated` in the JSON and believing that is enough.** `usage.mjs` warns only for the components' CSS, and only inside the system's repository: the applications do not get the warning, and read it in the changelog. And without a row in `docs/debts.md`, the old name has no removal date.
- **Raising a debt's cap to make the check pass.** The check has not been satisfied: it has been half switched off. A cap is raised only after asking, and whoever reviews the change must be able to see it in the commit message.
- **Asking the assistant to "update everything".** Without a list and without checks, the change is a guess, not a piece of work.
- **Not writing the fourth line of the request.** Without the change for whoever uses the system, nothing can be evaluated.

## Review questions

- Does a renamed name go through the three steps, in three separate commits or versions?
- During the migration, does every theme and every brand that replaces the new name also replace the old one?
- Does the old name still appear in the code, in the stories, or in the documentation? Does the search say zero?
- Does the changelog have the section "To do in applications", even when the answer is "nothing"?
- Does the old name have `$deprecated`, and does `npm run check:tokens` pass?
- Does every exception and every deprecated token have a row in `docs/debts.md`, with a date?
- Does `npm run check:debts` pass, and is the `px` cap equal to the measure?
- Is the system owner written down somewhere?

## Exercise

Take a name in the reference repository that you would like to change, for example a role of `tokens.json`. Write, without modifying anything:

1. the new name and the reason;
2. the list of places that change, with the search that finds them;
3. the `$description` and the `$deprecated` of the old name, and the lines every theme and every brand must add so as not to stop `validate.mjs`;
4. the section "To do in applications" of the next version;
5. the row of `docs/debts.md`, with the date on which the old name is removed.

To see the checks at work, repeat the exercise in a copy of the chapter 15 folder, as in step 5 of "Try it": write the new name and the old one with `$deprecated`, and see what `npm run check:tokens` and `node tokens/usage.mjs` say. Then remove one of the brand 2 lines and look at the message.

If step 3 has no answer, the name is not ready to be changed yet.

## Chapter sources

Addresses checked in December 2026. The complete list, with the chapters that use each source, is in Appendix D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Semantic Versioning* (semver.org), `https://semver.org/`.
- *node-semver*, npm's version ranges (npm), `https://github.com/npm/node-semver`.
- *npm publish* and *npm dist-tag* (npm), `https://docs.npmjs.com/cli/commands/npm-publish/` and `https://docs.npmjs.com/cli/commands/npm-dist-tag/`.
- *Changesets* (Changesets), `https://github.com/changesets/changesets`.
- *Conventional Commits* (Conventional Commits), `https://www.conventionalcommits.org/`.
- *About code owners* (GitHub), `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners`.
- *About rulesets* and *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` and `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
