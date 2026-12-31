// Validation of an order: a single schema, used by the form and by the tests.
// The error messages are text keys (step C10): the form translates them, there is no text here.
import { z } from 'zod';
import { parseIsoDate } from '@federicovecce/design-system';
import { ORDER_STATUSES } from './statuses.ts';

export const orderSchema = z
  .object({
    customer: z.string().trim().min(1, { error: 'form.error.customerEmpty' }),
    status: z.enum(ORDER_STATUSES, { error: 'form.error.statusEmpty' }),
    total: z
      .number({ error: 'form.error.totalInvalid' })
      .positive({ error: 'form.error.totalNotPositive' }),
    dueDate: z.string().refine((s) => parseIsoDate(s) !== null, { error: 'form.error.dueDateInvalid' }),
    shippingDate: z.string().optional(),
  })
  .superRefine((order, ctx) => {
    // The shipping field depends on the status: it is needed only for a shipped order.
    if (order.status === 'shipped') {
      if (!order.shippingDate || parseIsoDate(order.shippingDate) === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['shippingDate'],
          message: 'form.error.shippingDateRequired',
        });
      }
    }
  });

export type OrderDraft = z.infer<typeof orderSchema>;
