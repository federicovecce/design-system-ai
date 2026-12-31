import type { MouseEvent, ReactNode } from 'react';
import { useTranslator } from '../i18n';
import { Button } from './Button';
import '../../components/top-bar/top-bar.css';

// Top bar: the header of the application, with the brand on the left and the session on the right.
// The component does not know how signing in works: it shows the state it receives (user signed in or not)
// and calls onSignIn or onSignOut. The brand (logo and name) belongs to the application and arrives as content.
export type SignedInUser = {
  name: string;
};

export type TopBarProps = {
  // Logo and name of the company or of the product. The logo is decorative: the name is the text of the link.
  brand: ReactNode;
  // The address of the home page: the brand is a link.
  brandHref: string;
  onNavigate?: (href: string) => void;
  user: SignedInUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
};

// The initials of the avatar: the first letter of the first two words of the name.
function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toLocaleUpperCase())
    .join('');
}

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function TopBar({ brand, brandHref, onNavigate, user, onSignIn, onSignOut }: TopBarProps) {
  const { t } = useTranslator();
  return (
    <header className="top-bar">
      <a
        className="top-bar__brand"
        href={brandHref}
        onClick={(event) => {
          if (onNavigate && isPlainClick(event)) {
            event.preventDefault();
            onNavigate(brandHref);
          }
        }}
      >
        {brand}
      </a>
      <div className="top-bar__session" role="group" aria-label={t('session.area')}>
        {user ? (
          <>
            <span className="top-bar__avatar" aria-hidden="true">
              {initials(user.name)}
            </span>
            <span className="top-bar__user">{user.name}</span>
            <Button variant="secondary" onClick={onSignOut}>
              {t('session.signOut')}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onSignIn}>
            {t('session.signIn')}
          </Button>
        )}
      </div>
    </header>
  );
}
