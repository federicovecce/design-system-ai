import { useId, useState, type ReactNode } from 'react';
import '../../components/table/table.css';

export type Column<T> = {
  key: keyof T & string;
  header: string;
  align?: 'start' | 'end';
  render?: (row: T) => ReactNode;
};

type SortState<T> = { key: keyof T & string; direction: 'ascending' | 'descending' } | null;

type TableProps<T extends object> = {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
};

// Ordina per numero se entrambi i valori sono numeri, altrimenti per testo in italiano.
// numeric: true confronta le cifre dentro il testo come numeri: "999" prima di "1100".
function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'it', { numeric: true });
}

export function Table<T extends object>({ caption, columns, rows, getRowKey }: TableProps<T>) {
  const captionId = useId();
  const [sort, setSort] = useState<SortState<T>>(null);

  const sorted = sort
    ? [...rows].sort((x, y) => {
        const result = compare(x[sort.key], y[sort.key]);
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
    <div className="table-wrap" tabIndex={0} role="region" aria-labelledby={captionId}>
      <table className="table">
        <caption id={captionId} className="table__caption">
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((col) => {
              // aria-sort solo sulla colonna ordinata: ARIA lo chiede su una intestazione alla volta.
              const active = sort?.key === col.key ? sort.direction : undefined;
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={col.align === 'end' ? 'table__cell--num' : undefined}
                  aria-sort={active}
                >
                  <button className="table__sort" type="button" onClick={() => toggle(col.key)}>
                    {col.header}{' '}
                    <span className="table__sort-mark" aria-hidden="true">
                      {active === 'ascending' ? '▲' : active === 'descending' ? '▼' : ''}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={getRowKey(row)}>
              {columns.map((col) => (
                <td key={col.key} className={col.align === 'end' ? 'table__cell--num' : undefined}>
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
