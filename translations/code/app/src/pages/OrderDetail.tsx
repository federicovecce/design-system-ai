import { useCallback, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, Loading, Card, DateText, Notice, useFormatters } from '@federicovecce/design-system';
import { useAppTranslator, type MessageKey } from '../i18n/translator';
import { fetchTypedOrders } from '../data/orders';
import { useRequest } from '../data/useRequest';
import { ORDER_CURRENCY, type Order } from '../data/boundary.ts';
import { Title } from './Title';

const STATUS_KEY = {
  pending: 'status.pending',
  processing: 'status.processing',
  shipped: 'status.shipped',
} as const;

// The detail loads the order given in the address. The states are the same as the list:
// loading, error with a new attempt, order not found, data.
// The page has three levels: the link back to the list, the header (number, customer, action)
// and a Card with the order data, in a grid of labels and values.
export function OrderDetail() {
  const { id } = useParams();
  const { t } = useAppTranslator();
  const request = useCallback(
    (signal: AbortSignal) =>
      fetchTypedOrders(signal).then((list) => list.find((o) => o.id === id) ?? null),
    [id],
  );
  const { state, retry } = useRequest(request);

  // The error has a single region, always present and empty until needed: a region that is born
  // together with the text is often not read (Notice README).
  const error =
    state.status === 'error'
      ? t('error.loading')
      : state.status === 'success' && state.data === null
        ? t('detail.notFound')
        : null;

  return (
    <main className="flex max-w-(--container-md) flex-col gap-lg">
      <Link to="/orders" className="text-sm text-text-secondary">
        {t('detail.backToList')}
      </Link>

      {(state.status !== 'success' || state.data === null) && <Title messageKey="detail.title" />}
      <Notice tone="error">{error}</Notice>
      {state.status === 'loading' && <Loading />}
      {state.status === 'error' && (
        <div>
          <Button variant="secondary" onClick={retry}>{t('action.retry')}</Button>
        </div>
      )}
      {state.status === 'success' && state.data !== null && <OrderCard order={state.data} />}
    </main>
  );
}

function OrderCard({ order }: { order: Order }) {
  const { t } = useAppTranslator();
  const { amount } = useFormatters();
  const navigate = useNavigate();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <Title messageKey="detail.order" variables={{ id: order.id }} />
          <p className="text-lg text-text-secondary">{order.customer}</p>
        </div>
        <Button variant="primary" onClick={() => navigate(`/orders/${order.id}/edit`)}>
          {t('detail.edit')}
        </Button>
      </div>

      <Card title={t('detail.title')} level={2}>
        <dl className="flex flex-wrap gap-lg">
          <Field label="list.status">{t(STATUS_KEY[order.status])}</Field>
          <Field label="list.totalColumn">{amount(order.total, ORDER_CURRENCY)}</Field>
          <Field label="list.dueDateColumn"><DateText kind="day" value={order.dueDate} /></Field>
          <Field label="detail.createdOn"><DateText kind="instant" value={order.createdAt} /></Field>
          {order.shippingDate && (
            <Field label="form.shippingDateField"><DateText kind="day" value={order.shippingDate} /></Field>
          )}
        </dl>
      </Card>
    </>
  );
}

// A label and value pair: the label small and muted, the value prominent.
// The pairs wrap when a column would go below the layout.column.min token.
function Field({ label, children }: { label: MessageKey; children: ReactNode }) {
  const { t } = useAppTranslator();
  return (
    <div className="flex grow basis-(--container-column-min) flex-col gap-xs">
      <dt className="text-sm text-text-muted">{t(label)}</dt>
      <dd className="text-lg font-semibold text-text-default">{children}</dd>
    </div>
  );
}
