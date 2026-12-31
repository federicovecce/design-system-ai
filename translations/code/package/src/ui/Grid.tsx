import { Children, isValidElement, type ReactNode } from 'react';
import '../../components/grid/grid.css';

type GridProps = {
  children: ReactNode;
};

// The minimum width of a column is the token layout.column.min, the same across the whole system.
// The component does not accept a different value: a new width is a new token, to be proposed.
// role="list" is not redundant: Safari with VoiceOver removes the list role from a <ul> that has
// list-style: none, like this one, and the screen reader no longer announces how many items there are.
export function Grid({ children }: GridProps) {
  return (
    <ul className="ds-grid" role="list">
      {/* Children.toArray gives each child a stable key: the list item reuses it */}
      {Children.toArray(children).map((child, i) => (
        <li key={isValidElement(child) ? child.key : i} className="ds-grid__item">
          {child}
        </li>
      ))}
    </ul>
  );
}
