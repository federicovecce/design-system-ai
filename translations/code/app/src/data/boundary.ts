// The boundary with the server (step C7). Here, and only here, the exchange data become
// application types: IsoDate for the day, IsoInstant for the instant, OrderStatus for the status.
// A value that is not valid makes the parsing fail, it does not pass silently.
import { parseIsoDate, parseIsoInstant, type IsoDate, type IsoInstant } from '@federicovecce/design-system';

import { ORDER_STATUSES, type OrderStatus } from './statuses.ts';
export { ORDER_STATUSES, type OrderStatus };

export type ServerOrder = {
  id: string;
  customer: string;
  status: string;
  total: number;
  dueDate: string;
  createdAt: string;
  shippingDate?: string;
};
// Totals are in euro. The currency belongs to the data, not to the user's format (chapter 11):
// with the en-US format a total still shows as euro, written the American way.
export const ORDER_CURRENCY = 'EUR';

export type Order = {
  id: string;
  customer: string;
  status: OrderStatus;
  total: number;
  dueDate: IsoDate;
  createdAt: IsoInstant;
  shippingDate?: IsoDate;
};

export function parseOrder(raw: ServerOrder): Order {
  const dueDate = parseIsoDate(raw.dueDate);
  const createdAt = parseIsoInstant(raw.createdAt);
  const status = (ORDER_STATUSES as readonly string[]).includes(raw.status) ? (raw.status as OrderStatus) : null;
  if (!dueDate || !createdAt || !status || !Number.isFinite(raw.total)) {
    throw new Error(`Order ${raw.id}: invalid data from the server`);
  }
  const shippingDate = raw.shippingDate ? parseIsoDate(raw.shippingDate) ?? undefined : undefined;
  return { id: raw.id, customer: raw.customer, status, total: raw.total, dueDate, createdAt, shippingDate };
}
