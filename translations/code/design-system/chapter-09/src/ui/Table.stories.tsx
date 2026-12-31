import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table, type Column } from './Table';

type Order = { id: string; customer: string; status: string; total: number };

const orders: Order[] = [
  { id: '1042', customer: 'Northwind Ltd', status: 'Shipped', total: 249 },
  { id: '1043', customer: 'Harper', status: 'In preparation', total: 38.5 },
  { id: '1044', customer: 'Bluestone Inc', status: 'To be confirmed', total: 1120 },
];

// Same format as the example application: Intl writes the currency, not hand-written code.
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'customer', header: 'Customer' },
  { key: 'status', header: 'Status' },
  { key: 'total', header: 'Total', align: 'end', render: (o) => euro.format(o.total) },
];

const meta = {
  title: 'Components/Table',
  component: Table,
  args: { caption: 'Recent orders', columns, rows: orders, getRowKey: (o: Order) => o.id },
  argTypes: { caption: { control: 'text' } },
} satisfies Meta<typeof Table<Order>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// No data: today the table shows only the headers, without a message.
// The story makes the limit visible: an empty state must be requested as a new property (rule 10).
export const NoData: Story = { args: { rows: [] } };

// Many rows: the story checks scrolling and sorting with more data.
export const ManyRows: Story = {
  args: {
    rows: Array.from({ length: 40 }, (_, i) => ({
      id: String(1000 + i),
      customer: `Customer ${i + 1}`,
      status: i % 2 ? 'Shipped' : 'To be confirmed',
      total: 10 + i * 7.5,
    })),
  },
};
