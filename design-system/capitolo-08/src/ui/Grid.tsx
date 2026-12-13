import { Children, type CSSProperties, type ReactNode } from 'react';
import '../../components/grid/grid.css';

type GridProps = {
  // Larghezza minima di una colonna. Il valore predefinito è il token del sistema;
  // passarne un altro vale solo per questa griglia.
  minColumn?: string;
  children: ReactNode;
};

export function Grid({ minColumn, children }: GridProps) {
  const style = minColumn ? ({ '--layout-column-min': minColumn } as CSSProperties) : undefined;
  return (
    <ul className="grid" style={style}>
      {Children.toArray(children).map((child, i) => (
        <li key={i} className="grid__item">
          {child}
        </li>
      ))}
    </ul>
  );
}
