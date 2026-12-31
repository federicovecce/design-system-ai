<!--
Level: beginner
Dependencies: none
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 1: why a design system helps AI

**Level: beginner.** By the end of this chapter, you will know how to explain why an AI assistant produces generic interfaces, and which three parts of a design system give it the context it lacks.

Ask an AI assistant: "Make me a login page." You will almost certainly get a working page, with an email field, a password field, a button, and a "Forgot password?" link. But the button's blue comes from the most popular framework, not from your product. The corner radius is different from that of the other buttons, the font is the one the model prefers and not yours, and the keyboard focus outline may have been removed with `outline: none` because it looks "cleaner."

This is not a flaw of the assistant. It is the result you should expect when you give it no information about your product. It made an average choice, which means a generic one.

This chapter shows the problem, and why a design system is the solution.

## Before you start

To follow the book, you need:

- a text editor, for example Visual Studio Code;
- a modern browser, to open the example pages;
- Node.js 22.18 or later (an LTS version is fine), which you need from chapter 6 for the token build and then for the example application;
- a basic knowledge of HTML and CSS. JavaScript and TypeScript are needed from chapter 6, React from chapter 8, and the book explains as much as you need.

For this chapter you do not need to install anything. The browser is enough.

Browsers, standards, and tools change faster than a book. Where a statement depends on a version (browser support for a feature, the behavior of a tool), you find it in the form "(verified in December 2026 on …)" with the source or the version tested. It means that on that date the statement was true as written: if you read much later, check the source again before relying on it.

## The problem: generic code, inconsistent interfaces

When you work with an AI assistant across several screens, this often happens:

- every page uses a slightly different blue;
- the space between elements changes from one screen to the next;
- there are three different ways of writing a "Save" button;
- some buttons have visible focus, others do not.

Each single change looks reasonable. The overall result does not. The product looks as if it were built by different people who never talked to each other, because in practice that is what happened: every request was treated as a blank slate.

The problem grows over time. The more code you generate, the more scattered values you find in the project, and the more expensive it becomes to fix them one by one.

![Comparison between four buttons without rules, with different colors, shapes, and fonts, and four consistent buttons that use the same tokens](images/01-01-without-vs-with-rules.svg)

*Figure 1.1: on the left, buttons generated without guidance. On the right, buttons that use the same tokens and components.*

## Why AI does not guess your style

A language model has learned from huge amounts of public code. That code is varied: company websites, templates, tutorials, examples written in a hurry. When it gets no guidance, the model produces the most probable combination, not the right one for you.

This does not mean that AI is useless for interfaces. It means that the information about your style must live somewhere the AI can read. If you do not write it down, it cannot use it.

## What a design system is

A design system is the set of rules and components that define how an interface is built. This book considers three parts of it:

1. **Design tokens**: the base values, such as colors, spacing, fonts, and radii. They are data, not code. Chapter 2 introduces them.
2. **Components**: reusable elements such as buttons, fields, and cards, with documented variants and states. Chapter 3 introduces them.
3. **Usage rules**: what to do, what not to do, and how to use tokens and components. They grow chapter after chapter inside `CLAUDE.md`; chapter 16 reorganizes them and explains how to write them in a form the AI can read.

![Three connected blocks: tokens, components, and usage rules, with the chapter that covers each one](images/01-02-three-parts-design-system.svg)

*Figure 1.2: the three parts of a design system and the chapters that cover them.*

The design system does not need to be complete for you to start. A small, clear system, kept up to date, works better than a large, ambiguous one, and it grows together with the product.

The book follows one principle from beginning to end: the design system must be readable both by a person and by an AI assistant. For this reason:

- the values are in plain files (JSON, Markdown, CSS), not in a database or a proprietary tool;
- every rule has a reason and an example;
- the components have documentation next to the code.

If a file is clear to a colleague, it is probably clear to the AI too.

## What changes with rules

Compare two requests.

**Without rules:**

> Make me a login page.

**With rules:**

> Make me a login page. Use the `button` component from `design-system/chapter-01/components/button` with the `primary` variant for submitting. Do not use colors or fonts outside the tokens in `design-system/chapter-01/tokens/`. The keyboard focus must stay visible.

In the second request, the AI has three precise references: a component to reuse, a variant to use, and a set of values to respect. The result is closer to your product, and the differences from the other screens become rarer and easier to notice.

Rewriting these instructions with every request, however, is tedious, and sooner or later you forget one. That is why you write them once, in a file the assistant reads before it works: in this book it is `CLAUDE.md`, at the root of the code base.

**Claude Code or Codex.** The examples in the book use Claude Code, the assistant from Anthropic, which reads `CLAUDE.md`. If you work with Codex, the coding assistant from OpenAI that you can also use from ChatGPT, the method is the same: only the file names change. Codex reads `AGENTS.md` where Claude Code reads `CLAUDE.md`, with the same content, in the same location. Every time the book says `CLAUDE.md`, read `AGENTS.md` if you use Codex. The full table of correspondences is in chapter 16, in the section "If you use Codex". Other tools have equivalent files, such as the editor's project rules: the content and the reasoning do not change.

![Four-step flow: the request, reading CLAUDE.md, using tokens and components, code consistent with the product](images/01-03-ai-request-flow.svg)

*Figure 1.3: with rules, the request goes through CLAUDE.md and the tokens before it reaches the code.*

Note that the design system does not make the AI more intelligent. It gives it context. It is the difference between a new colleague who has never seen the project and one who knows it.

### Code before and after

Here is how the same button changes. First, as an assistant often generates it without guidance:

```html
<button style="background:#3b82f6;color:white;padding:10px 20px;border-radius:9999px;font-family:Inter,sans-serif;outline:none" onclick="save()">Save</button>
```

It is a `button`, so it works from the keyboard. But the color, the shape, and the font are the model's choices, and `outline: none` removes the focus indicator: keyboard users no longer see where they are. With a framework like Tailwind the problem is the same, only written with classes such as `bg-blue-500 rounded-full`.

After, with the component and the tokens:

```html
<button class="button button--primary" type="button" onclick="save()">Save</button>
```

In the second example, no color, font, or spacing is written by hand: those values come from the component, which in turn uses the tokens. Visible focus is also defined in the component, once and for all, and no screen can forget it. The design system is not only about looks: it also carries basic accessibility with it. In Europe, accessibility is not just good practice: Directive (EU) 2019/882, the European Accessibility Act, applies from June 28, 2025, with some longer deadlines, to the products and services listed in its annex. For digital content, the technical reference is the European standard EN 301 549. The version cited in the Official Journal, and therefore the legal reference, is V3.2.1, which refers to WCAG 2.1 level AA and is harmonized for Directive (EU) 2016/2102 on public sector websites and applications. ETSI published V4.1.1, aligned with WCAG 2.2, on September 2, 2026, but its citation in the Official Journal is still pending (verified in December 2026; the addresses are in Appendix D). Before relying on it, check which version is in force. Other jurisdictions have their own accessibility rules: if your product is sold outside the European Union, check the ones that apply to it.

## The cost of inconsistency

Imagine that your brand color changes. If the colors are written by hand, you have to find every occurrence of `#1f6f78` in dozens of files, change it, and hope you have not missed one. Usually you miss a few, and the page ends up with two colors that nobody remembers choosing.

With tokens, every color lives in one place. You change the brand tokens, and all the screens that use `var(--color-brand-600)` change together, without touching either the components or the pages.

This is the concrete advantage of a design system: it is not about writing faster, it is about being able to change a decision in one place only. It holds for people, and it holds even more for AI, which generates code in large amounts and does not remember the choices made in previous screens.

## What a design system does not do

A design system gives the AI the right context, but it does not guarantee that the AI respects it. The assistant can still write a color by hand, invent a variant, or ignore a rule, especially in long requests.

That is why rules must always come with a check: reread the result with a checklist and, in chapter 17, add automatic checks that flag values written outside the tokens. The design system reduces errors and makes them easy to recognize. It does not eliminate them on its own.

## Where to start

This book is for anyone who wants to build interfaces with AI: people who have just started writing code, people who develop software every day, and people who design systems and must make a team respect their choices. They start from very different places, but they reach the same problem.

**If you are a beginner**, and perhaps you build mostly by asking the AI for code and trying the result (so-called *vibe coding*), you get something visible in a few minutes. But every new request can change the look of what already works, and without a reference you cannot tell whether a screen is "right" or just different. The design system is that reference: it lets you judge the result and ask for precise corrections.

**If you already develop software** (front end, back end, or full stack), you know that consistency is a quality requirement, just like performance and security. With AI the risk is different: the model generates fast and locally. Each file can be correct on its own, while the system as a whole becomes inconsistent. The design system is the constraint the AI must respect, with a clear line between what is reusable and what must be invented case by case.

**If you design the system** (architect, tech lead, product builder), you have one more responsibility: deciding the rules that the team and the AI must follow. The box at the end of this section lists the first decisions to make.

In all three cases the sequence is the same:

1. **Define the tokens**: colors, spacing, fonts. They are the visual foundations of the product.
2. **Create the basic components**: at least buttons and fields, with their variants.
3. **Write the rules for the AI**: a file such as `CLAUDE.md` that says what to reuse and what to avoid.
4. **Only then, ask for features**: every new screen starts from these references.

Skipping the first three steps to get straight to the features means building on foundations that keep changing. Fixing inconsistency later, screen by screen, costs much more than defining things at the start.

> **For those who design the system: the first decisions**
>
> - **Who owns the design system.** One person or a small team is responsible for tokens and components; otherwise every developer or assistant adds a variant of their own.
> - **How it is versioned.** Adding a token or a variant breaks nothing. Renaming or removing one breaks the screens that use it, and must be treated as such.
> - **When a pattern becomes a component.** A simple rule: when the same structure appears in three screens with the same behavior.
> - **What stays out.** The design system covers the look and behavior of the interface. Business logic stays in the application code.
>
> Chapters 16 (the rules) and 18 (who decides, how a request arrives) come back to these decisions.

## What you find in the repository

The book and the design system live in the same repository, `design-system-ai`, at `github.com/federicovecce/design-system-ai`. You do not need a separate repository: the design system is a folder of the project, and the example application uses it. The Italian code is at the root of the repository. The English code base of this edition is the folder `translations/code/`: it has the same structure, with English names. Every path in this book is relative to that folder, which the book calls the root of the code base.

> **The repository is the one from the end of the book.** When you download it, the repository already contains all the chapters, all the versions of the design system (from `chapter-01/` to `chapter-15/`), the package, and the application of Appendix C. `CLAUDE.md` is also the final one: it names `design-system/chapter-15/` as the active version and contains rules that the book explains later. When a chapter says that `CLAUDE.md` "now names" its version, or shows what the repository looks like "after this chapter," it describes the state at that point of the book. To see that state, open the chapter's `design-system/chapter-NN/` folder: the earlier versions stay as they were.

Here is the part of the code base that this chapter needs.

### The part of the repository for this chapter

```text
translations/code/
├── README.md
├── CLAUDE.md                 # rules the assistant reads before writing code
├── design-system/
│   ├── README.md             # versions of the design system, one per chapter
│   └── chapter-01/           # complete version at the end of chapter 1
│       ├── tokens/
│       │   ├── tokens.json   # source of truth: colors, spacing, typography, radii
│       │   └── tokens.css    # copy of the same values as CSS variables
│       ├── components/
│       │   └── button/       # first component: CSS, HTML example, documentation
│       └── docs/
│           └── usage-rules.md  # usage rules and cases to avoid
└── ai/
    └── example-prompts.md    # example prompts for the assistant
```

The tree shows only what you need now: the version of the design system with the first component, the rules, and the example prompts. The chapters of this English edition are not in this folder: they are in the folder `translations/en/book/` of the same repository, in Markdown, with their figures in `images/`. The pointer to the example application of the Italian repository is not in this folder either. The other folders of the code base (the later versions of the design system, `package/`, `app/`, and the others) are introduced by the chapters that use them.

Each folder has a precise role:

- `design-system/chapter-01/tokens/`: the base values. The source of truth is `tokens.json`; `tokens.css` is a copy of it that the browser can use directly. For now the copy is kept by hand, and the two versions must be changed together. From chapter 6, the second is generated from the first by a script, so they cannot diverge.
- `design-system/chapter-01/components/`: the reusable components, each in its own folder with the documentation next to the code.
- `design-system/chapter-01/docs/`: the usage rules, which chapter 16 takes up again in a form the AI can read.
- `design-system/README.md`: the design system evolves with the book. Every chapter has its complete version in a `chapter-NN` folder, so you can compare two chapters and see what changed. The later versions arrive with the chapters that introduce them.
- `ai/`: example prompts to use with the assistant.
- `CLAUDE.md`: the rules the assistant reads before working on this code base.
- `design-system/chapter-NN/example-app/`: the example application. From chapter 8, it lives inside every version of the design system.

## Glossary

Some terms will recur throughout the book:

- **Token**: a design value given by name, such as `color-brand-600`, `color-focus`, or `space-md`. The name can indicate a step on a scale (`brand-600`, `space-md`) or a role (`focus`); chapter 2 explains why it pays to distinguish the two kinds.
- **Component**: a reusable interface element, such as a button, with its look and behavior.
- **Variant**: a version of a component with a different look or purpose, such as `primary` or `danger` for the button.
- **State**: the condition of an element at a given moment, such as *hover*, *focus*, or *disabled*.
- **Source of truth**: the file in which a value is defined authoritatively. Everything else copies it or uses it.
- **Visible focus**: the visual indication that shows which element is selected with the keyboard. It must never be removed.
- **Usage rule**: an instruction on how to use the design system, with a reason and an example.
- **CLAUDE.md**: the instructions file that Claude Code reads before working on a repository. Other tools use equivalent files with different names.
- **AGENTS.md**: the instructions file of Codex, the equivalent of `CLAUDE.md`. Same content, same location.

## Try it now

You can see the design system in action without installing anything.

1. Open `design-system/chapter-01/components/button/button.html` in the browser. You will see all the variants of the button and their states.
2. Open `design-system/chapter-01/tokens/tokens.css` in the editor and change `--color-brand-600` from `#1f6f78` to `#7c3aed` (a purple). You change the CSS and not the JSON only because it is the file the browser reads: it is a test, and you undo it at the end.
3. Reload the page. The `primary` button turns purple, without you touching the component.
4. Hover over the button: the hover keeps the original color, because it uses a separate token, `--color-brand-700`. This is what "you change the brand tokens" meant: a brand color is made of several tokens, and they must be changed together. Chapter 2 shows how to organize them so that this is easy.
5. Put the original value back before moving on, so that `tokens.css` matches `tokens.json` again.

## Summary

- Without information about your style, AI produces generic code.
- The problem grows with every generated screen, and without tokens changing a decision costs more and more.
- A design system gives the AI tokens, components, and rules to reuse.
- The design system comes before features: tokens, components, rules, then everything else.
- Rules must be written in files the AI can read, not only in a chat.
- Rules reduce errors, but the result must always be checked.

The next chapter defines design tokens: colors, spacing, and typography as data.

## Common mistakes

People who work with an AI assistant for the first time tend to repeat some mistakes. Here they are, with the fix.

- **Accepting the first version without rereading it.** The result looks finished because it works. Check at least colors, fonts, states, and focus with the checklist in chapter 17.
- **Asking to "make it prettier" without references.** Without rules, "prettier" means something different with every request. Name the component and the variant to use.
- **Keeping the style only in the chat.** Rules explained in one conversation do not reach the next one: a new session starts from scratch. Write them in `CLAUDE.md`, where they stay for every session.
- **Re-creating a component instead of reusing it.** Every copy is a place where the style can diverge. If the component exists, use it.
- **Changing a token in the middle of a project without checking where it is used.** The change spreads to the whole interface. Check the impact first, then make the change.

## Review questions

Before moving on to chapter 2, can you answer these questions?

- Why does a design system help an AI that does not know your product?
- What is the difference between a token and a component?
- Which file is the source of truth for colors in this repository, and which one is a copy of it?
- Why do rules go in a file and not in a chat?
- What can a design system not guarantee on its own?

## Exercise

Take a screen you recently generated with an AI assistant. Note down:

1. how many different colors it uses;
2. how many different font sizes;
3. whether the buttons all look the same;
4. whether the keyboard focus is visible.

You do not need to fix anything yet. Your answers are the measure of the problem, and the next chapters reduce it.

## Chapter sources

Addresses checked in December 2026. The full list, with the chapters that use each source, is in Appendix D.

- *Directive (EU) 2019/882, European Accessibility Act* (European Union, 2019), `https://eur-lex.europa.eu/eli/dir/2019/882/oj`.
- *Web Content Accessibility Guidelines (WCAG) 2.1* (W3C, 2018), `https://www.w3.org/TR/WCAG21/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *EN 301 549 V3.2.1* (ETSI, CEN, and CENELEC, 2021), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`.
- *EN 301 549 V4.1.1* (ETSI, CEN, and CENELEC, 2026), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`.
- *OpenAI Codex, `AGENTS.md`* (OpenAI), `https://learn.chatgpt.com/docs/agent-configuration/agents-md`.
