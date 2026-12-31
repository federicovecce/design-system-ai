import { Children, isValidElement, type ReactNode } from 'react';
import '../../components/grid/grid.css';

type GridProps = {
  children: ReactNode;
};

// La larghezza minima di una colonna è il token layout.column.min, uguale in tutto il sistema.
// Il componente non accetta un valore diverso: una larghezza nuova è un token nuovo, da proporre.
// role="list" non è ridondante: Safari con VoiceOver toglie il ruolo di elenco a un <ul> che ha
// list-style: none, come questo, e lo screen reader non annuncia più quanti elementi ci sono.
export function Grid({ children }: GridProps) {
  return (
    <ul className="ds-grid" role="list">
      {/* Children.toArray dà a ogni figlio una chiave stabile: la riusa l'elemento della lista */}
      {Children.toArray(children).map((child, i) => (
        <li key={isValidElement(child) ? child.key : i} className="ds-grid__item">
          {child}
        </li>
      ))}
    </ul>
  );
}
