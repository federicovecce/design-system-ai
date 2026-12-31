import { parseOrder, type Order } from './boundary';
import { fetchOrders } from './server';

// The pages use the actions from here, not from server.ts: the data boundary is in this file.
export { deleteOrders, saveOrder, markShipped, type OrderData } from './server';

// Request for the orders already parsed at the boundary: the page receives only application types.
export async function fetchTypedOrders(signal?: AbortSignal): Promise<Order[]> {
  const raw = await fetchOrders(signal);
  return raw.map(parseOrder);
}
