import type { MouseEvent } from 'react';
import { useTranslator } from '../i18n';
import '../../components/sidebar/sidebar.css';

// Sidebar: the main navigation of the application, always visible.
// The component does not know the router: it receives the items and the current item, and with onNavigate
// leaves the page change to the application. The links stay real links (href), so
// a click with Ctrl or with the middle button opens the page in a new tab.
export type NavItem = {
  href: string;
  label: string;
};

export type SidebarProps = {
  items: NavItem[];
  // The href of the item of the current page: it receives aria-current="page".
  current?: string;
  // If present, a plain click does not reload the page: the application navigates by itself.
  onNavigate?: (href: string) => void;
};

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function Sidebar({ items, current, onNavigate }: SidebarProps) {
  const { t } = useTranslator();
  return (
    <nav className="sidebar" aria-label={t('navigation.main')}>
      <ul className="sidebar__list">
        {items.map((item) => (
          <li key={item.href}>
            <a
              className="sidebar__item"
              href={item.href}
              aria-current={item.href === current ? 'page' : undefined}
              onClick={(event) => {
                if (onNavigate && isPlainClick(event)) {
                  event.preventDefault();
                  onNavigate(item.href);
                }
              }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
