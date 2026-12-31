// Fake server: test data of the orders behind a single access point.
// The scenario is chosen with ?scenario=normal | slow | error | action-error in the address
// (for testing), and it lasts until the next page load:
// - error: reading and actions fail;
// - action-error: reading succeeds, actions (saving, marking as shipped, deleting) fail.
// The fake server is not a real server. It speaks the exchange format: dates arrive
// as ISO text (YYYY-MM-DD for the day, RFC 3339 for the instant). The conversion
// to application types happens only in src/data/boundary.ts.

export type ServerOrder = {
  id: string;
  customer: string;
  status: string;
  total: number;
  dueDate: string;
  createdAt: string;
  shippingDate?: string;
};

// Twelve orders, so the pagination (five per page) has more than one page.
const ORDERS: ServerOrder[] = [
  { id: 'O-1001', customer: 'Bennett', status: 'pending', total: 120.5, dueDate: '2026-12-31', createdAt: '2026-12-14T09:30:00Z' },
  { id: 'O-1002', customer: 'Harper', status: 'processing', total: 89, dueDate: '2027-01-01', createdAt: '2026-12-14T23:15:00Z' },
  { id: 'O-1003', customer: 'Walsh', status: 'shipped', total: 240.75, dueDate: '2026-12-15', createdAt: '2026-12-15T06:00:00Z' },
  { id: 'O-1004', customer: 'Novak', status: 'pending', total: 15, dueDate: '2027-01-08', createdAt: '2026-12-10T10:00:00Z' },
  { id: 'O-1005', customer: 'Silva', status: 'processing', total: 310, dueDate: '2026-12-20', createdAt: '2026-12-11T12:00:00Z' },
  { id: 'O-1006', customer: 'Fischer', status: 'shipped', total: 64.9, dueDate: '2026-12-18', createdAt: '2026-12-09T08:45:00Z' },
  { id: 'O-1007', customer: 'Larsen', status: 'pending', total: 42, dueDate: '2027-01-10', createdAt: '2026-12-12T16:20:00Z' },
  { id: 'O-1008', customer: 'Moreau', status: 'shipped', total: 175.2, dueDate: '2026-12-22', createdAt: '2026-12-08T11:05:00Z' },
  { id: 'O-1009', customer: 'Kowalski', status: 'processing', total: 28.4, dueDate: '2027-01-05', createdAt: '2026-12-13T07:30:00Z' },
  { id: 'O-1010', customer: 'Dubois', status: 'pending', total: 510, dueDate: '2026-12-29', createdAt: '2026-12-14T18:00:00Z' },
  { id: 'O-1011', customer: 'Tanaka', status: 'shipped', total: 77.8, dueDate: '2026-12-24', createdAt: '2026-12-07T14:10:00Z' },
  { id: 'O-1012', customer: 'Okafor', status: 'processing', total: 133, dueDate: '2027-01-15', createdAt: '2026-12-15T09:00:00Z' },
];

export type Scenario = 'normal' | 'slow' | 'error' | 'action-error';

function initialScenario(): Scenario {
  const value = new URLSearchParams(globalThis.location?.search ?? '').get('scenario');
  return value === 'slow' || value === 'error' || value === 'action-error' ? value : 'normal';
}

const scenario: Scenario = initialScenario();
const actionsFail = scenario === 'error' || scenario === 'action-error';

export function fetchOrders(signal?: AbortSignal): Promise<ServerOrder[]> {
  return new Promise((resolve, reject) => {
    const delay = scenario === 'slow' ? 1500 : 300;
    const timer = setTimeout(() => {
      if (scenario === 'error') reject(new Error('Fake server: request failed'));
      else resolve(ORDERS.map((o) => ({ ...o })));
    }, delay);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    });
  });
}

// Marks the given orders as shipped. Changes the fake data in memory.
// In the error scenarios the action fails and no status changes.
export function markShipped(ids: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (actionsFail) {
        reject(new Error('Fake server: update failed'));
        return;
      }
      for (const o of ORDERS) if (ids.includes(o.id)) o.status = 'shipped';
      resolve();
    }, 300);
  });
}

// Saves an order: creates (id null) or updates. In the error scenarios saving fails,
// so you can check that the form stays open with the data entered.
export type OrderData = Omit<ServerOrder, 'id' | 'createdAt'>;

export function saveOrder(id: string | null, data: OrderData): Promise<ServerOrder> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (actionsFail) {
        reject(new Error('Fake server: save failed'));
        return;
      }
      if (id === null) {
        const number = Math.max(...ORDERS.map((o) => Number(o.id.slice(2)))) + 1;
        const created: ServerOrder = { ...data, id: `O-${number}`, createdAt: new Date().toISOString() };
        ORDERS.push(created);
        resolve({ ...created });
        return;
      }
      const existing = ORDERS.find((o) => o.id === id);
      if (!existing) {
        reject(new Error('Fake server: order does not exist'));
        return;
      }
      Object.assign(existing, data);
      resolve({ ...existing });
    }, 500);
  });
}

// Deletes the given orders. In the error scenarios deletion fails and nothing is deleted.
export function deleteOrders(ids: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (actionsFail) {
        reject(new Error('Fake server: deletion failed'));
        return;
      }
      for (let i = ORDERS.length - 1; i >= 0; i--) if (ids.includes(ORDERS[i].id)) ORDERS.splice(i, 1);
      resolve();
    }, 300);
  });
}
