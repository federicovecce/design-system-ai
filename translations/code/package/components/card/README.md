# Card

Container for a group of information that belongs together: an order, a profile, a shipment.

## When to use it

- To group related information that the user reads as a block.
- When several groups on the same screen need to be visually separated.

Do not use it for everything: a page made only of cards loses hierarchy, and the user cannot tell what matters most.

## Anatomy

1. **Title** (`.card__title`): a section heading. Use an `h2` or `h3` element, depending on the page hierarchy, not a `div`.
2. **Body** (`.card__body`): the content, usually a paragraph.
3. **Actions** (`.card__actions`, optional): the buttons or links the user can use.

## Variants

- **`tone="default"`** (the value when it is missing): the informational card.
- **`tone="danger"`**: the confirmation of a destructive action, for example a deletion. The border uses the `border.danger` role. The button that performs the action is `danger`, not `primary`. The tone does not change the text: the title and the sentence say what happens.

## States

The card has no interactive states. It does not change appearance on hover, and it is not an element to press. The actions inside the card are elements of their own, with their own states: those of the button.

## Rules

- **The card is not clickable as a whole.** Do not put an `onclick` on a `div` that is a card: keyboard users cannot reach it, and the screen reader does not announce it as an action. If an action is needed, use a button or a link inside the card.
- **The title is a real heading.** Use `h2` or `h3`, so screen reader users find the card in the list of headings.
- **No shadows, for now.** The card stands out with the `border.default` border. A token for shadows does not exist in the system yet: we will add it only when it is really needed.
- **The `primary` variant only if the card is the main content of the screen.** In a list of cards, the actions are `secondary` or links: ten cards with ten primary buttons no longer have a main action.
- **A link that looks like a button is fine** if the action leads to another page, like "View details": the element stays an `<a>`, the `button` class only changes its appearance.

## Example

```html
<article class="card">
  <h2 class="card__title">Order no. 1042</h2>
  <p class="card__body">Delivery expected on Thursday.</p>
  <div class="card__actions">
    <a class="button button--primary" href="#">View details</a>
  </div>
</article>
```

See `card.html` for a card with actions and one without.

## Stories

The React `Card` component has its stories in `src/ui/Card.stories.tsx`: one per variant and per state, including the difficult cases. Open them with `npm run storybook`, in the `Components/Card` group.
