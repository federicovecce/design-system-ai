// Filters, page and order of the list. They are in the address, so a list can be shared
// (?q=…&status=…&page=…). They are pure functions: the tests are in scripts/filters.test.ts.
import { normalizeForSearch } from '@federicovecce/design-system';
import { ORDER_STATUSES, type OrderStatus } from './statuses.ts';
import type { Order } from './boundary.ts';

export const PAGE_SIZE = 5;

export type Filters = { q: string; statuses: OrderStatus[]; page: number };

// Reads the address. Unknown values (an invented status, a page 0) are ignored.
export function readFilters(params: URLSearchParams): Filters {
  const q = params.get('q') ?? '';
  const statuses = (params.get('status') ?? '')
    .split(',')
    .filter((s): s is OrderStatus => (ORDER_STATUSES as readonly string[]).includes(s));
  const page = Number(params.get('page'));
  return {
    q,
    statuses: [...new Set(statuses)],
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

// Writes the address. Page 1 and empty filters do not appear.
export function writeFilters(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.statuses.length > 0) params.set('status', filters.statuses.join(','));
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}

// The search ignores case and accents, and searches the customer and the order number.
export function applyFilters(orders: Order[], filters: Filters): Order[] {
  const q = normalizeForSearch(filters.q.trim());
  return orders.filter((o) => {
    const matchesText =
      q === '' || normalizeForSearch(o.customer).includes(q) || normalizeForSearch(o.id).includes(q);
    const matchesStatus = filters.statuses.length === 0 || filters.statuses.includes(o.status);
    return matchesText && matchesStatus;
  });
}

// One page of the list. If the requested page does not exist, it goes to the last one.
export function pageOf<T>(items: T[], page: number, size = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * size;
  return { items: items.slice(start, start + size), page: current, totalPages };
}
