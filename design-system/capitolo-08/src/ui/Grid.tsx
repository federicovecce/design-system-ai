import { Children, isValidElement, type ReactNode } from 'react';
import '../../components/grid/grid.css';

type GridProps = {
  children: ReactNode;
};

// La larghezza minima di una colonna è il token layout.column.min, uguale in tutto il sistema.
// Il componente non accetta un valore diverso: una larghezza nuova è un token nuovo, da proporre.
export function Grid({ children }: GridProps) {
  return (
    <ul className="grid">
      {/* Children.toArray dà a ogni figlio una chiave stabile: la riusa l'elemento della lista */}
      {Children.toArray(children).map((child, i) => (
        <li key={isValidElement(child) ? child.key : i} className="grid__item">
          {child}
        </li>
      ))}
    </ul>
  );
}
