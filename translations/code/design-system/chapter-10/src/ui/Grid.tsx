import { Children, isValidElement, type ReactNode } from 'react';
import '../../components/grid/grid.css';

type GridProps = {
  children: ReactNode;
};

// The minimum width of a column is the token layout.column.min, the same across the whole system.
// The component does not accept a different value: a new width is a new token, to be proposed.
export function Grid({ children }: GridProps) {
  return (
    <ul className="grid">
      {/* Children.toArray gives each child a stable key: the list item reuses it */}
      {Children.toArray(children).map((child, i) => (
        <li key={isValidElement(child) ? child.key : i} className="grid__item">
          {child}
        </li>
      ))}
    </ul>
  );
}
