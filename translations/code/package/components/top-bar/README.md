# TopBar

The header of the application: the brand on the left, the user's session on the right.

## When to use it

- At the top of every page of an application, above the navigation and the content.
- On the sign-in page too: the brand is there, the session area shows Sign in.

Do not put the page title or the screen's actions in it: they belong in the page.

## Anatomy

1. **Header** (`.top-bar`): a `header` element.
2. **Brand** (`.top-bar__brand`): a link to the home page. The content is decided by the application: usually a decorative logo (`aria-hidden`) and the company name, which is the text of the link.
3. **Session** (`.top-bar__session`): a group with the name `session.area` ("Account").
   - with a signed-in user: avatar with the initials (decorative), user's name, "Sign out" button;
   - without a user: the "Sign in" button.

## States

- **Brand**: default, hover (underlined), visible focus with `color.focus`.
- **Session**: signed in or signed out. The buttons are `secondary`: the screen's primary stays in the page.

## Use in React

```tsx
import { TopBar } from '@federicovecce/design-system';

<TopBar
  brand={<><Logo /><span>{t('brand.name')}</span></>}
  brandHref="/"
  onNavigate={(href) => navigate(href)}
  user={user}                // { name } or null
  onSignIn={() => navigate('/sign-in')}
  onSignOut={signOut}
/>
```

The component does not handle signing in: it knows nothing about passwords or servers. It shows the state it receives and calls `onSignIn` or `onSignOut`. As for `Sidebar`, the brand link is a real link, and `onNavigate` leaves the page change to the application's router.

## Rules

- **The logo belongs to the application**, not to the design system: it arrives as the content of `brand`, with the colors of the theme's roles (for example `fill` with `action.primary`), so it changes with the theme.
- **Sign out is always written**, not just an icon.
- **Only one brand per header.** The user's name is text, not a link, until a profile page exists.
- **Missing**, and to be proposed if needed: a drop-down user menu, notifications, global search.
