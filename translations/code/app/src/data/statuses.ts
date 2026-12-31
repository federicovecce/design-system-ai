// The statuses of an order in the application domain. The file imports nothing, so the tests
// can read it without resolving other modules.
export const ORDER_STATUSES = ['pending', 'processing', 'shipped'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
