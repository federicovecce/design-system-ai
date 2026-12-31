import { useId, useState, type ReactNode } from 'react';
import '../../components/table/table.css';
import { useFormatters } from '../i18n';

export type Column<T> = {
  key: keyof T & string;
  // Usually a text. With sortable: false it can also be a control, for example a "select all" checkbox
  header: ReactNode;
  align?: 'start' | 'end';
  render?: (row: T) => ReactNode;
  // Default true: the header becomes a sort button. With false the header
  // shows header as it is, without a button.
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
  // The comparison follows the current language and region, not a fixed language.
  const { compare } = useFormatters();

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
    <div className="ds-table-wrap" tabIndex={0} role="region" aria-labelledby={captionId}>
      <table className="ds-table">
        <caption id={captionId} className="ds-table__caption">
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((col) => {
              const sortable = col.sortable !== false;
              // aria-sort only on the sorted column: ARIA asks for it on one header at a time.
              // The others, sortable or not, do not have the attribute.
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
