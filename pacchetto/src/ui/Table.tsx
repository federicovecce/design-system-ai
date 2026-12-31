import { useId, useState, type ReactNode } from 'react';
import '../../components/table/table.css';
import { useFormati } from '../i18n';

export type Column<T> = {
  key: keyof T & string;
  // Di norma un testo. Con sortable: false può essere anche un controllo, per esempio una casella "seleziona tutti"
  header: ReactNode;
  align?: 'start' | 'end';
  render?: (row: T) => ReactNode;
  // Predefinito true: l'intestazione diventa un pulsante di ordinamento. Con false l'intestazione
  // mostra header così com'è, senza pulsante.
  sortable?: boolean;
};

type SortState<T> = { key: keyof T & string; direction: 'ascending' | 'descending' } | null;

type TableProps<T extends object> = {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
};

export function Table<T extends object>({ caption, columns, rows, getRowKey }: TableProps<T>) {
  const captionId = useId();
  const [sort, setSort] = useState<SortState<T>>(null);
  // Il confronto segue la lingua e la regione correnti, non una lingua fissa.
  const { confronta } = useFormati();

  const sorted = sort
    ? [...rows].sort((x, y) => {
        const result = confronta(x[sort.key], y[sort.key]);
        return sort.direction === 'ascending' ? result : -result;
      })
    : rows;

  function toggle(key: keyof T & string) {
    setSort((current) => {
      if (current?.key === key) {
        return { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' };
      }
      return { key, direction: 'ascending' };
    });
  }

  return (
    <div className="ds-table-wrap" tabIndex={0} role="region" aria-labelledby={captionId}>
      <table className="ds-table">
        <caption id={captionId} className="ds-table__caption">
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((col) => {
              const sortable = col.sortable !== false;
              // aria-sort solo sulla colonna ordinata: ARIA lo chiede su una intestazione alla volta.
              // Le altre, ordinabili o no, non hanno l'attributo.
              const active = sortable && sort?.key === col.key ? sort.direction : undefined;
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={col.align === 'end' ? 'ds-table__cell--num' : undefined}
                  aria-sort={active}
                >
                  {sortable ? (
                    <button className="ds-table__sort" type="button" onClick={() => toggle(col.key)}>
                      {col.header}{' '}
                      <span className="ds-table__sort-mark" aria-hidden="true">
                        {active === 'ascending' ? '▲' : active === 'descending' ? '▼' : ''}
                      </span>
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={getRowKey(row)}>
              {columns.map((col) => (
                <td key={col.key} className={col.align === 'end' ? 'ds-table__cell--num' : undefined}>
                  {col.render ? col.render(row) : String(row[col.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
