import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { Grid } from './Grid';

// One example card per order: the grid can only be judged with real content inside.
function orders(count: number) {
  return Array.from({ length: count }, (_, i) => (
    <Card key={i} title={`Order no. ${1042 + i}`} level={3}>
      {i % 2 ? 'Shipped.' : 'In preparation.'}
    </Card>
  ));
}

// Grid has no variants: the minimum column width is a token.
// The stories change the content; the width is tested with the Viewport selector.
const meta = {
  title: 'Components/Grid',
  component: Grid,
  args: { children: orders(3) },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Many items: the columns fill up and the rows wrap.
export const ManyItems: Story = { args: { children: orders(12) } };

// Content of different heights: the cells of a row all have the height of the tallest,
// but each card is only as tall as its text, so the bottom borders do not line up.
// The story makes the behavior visible: changing it is a change to the component, to be requested.
export const DifferentHeights: Story = {
  args: {
    children: [
      <Card key="a" title="Order no. 1042" level={3}>
        Shipped.
      </Card>,
      <Card key="b" title="Order no. 1043" level={3}>
        In preparation. The courier picks up the parcel tomorrow morning; delivery is expected by
        Thursday, barring delays due to bad weather.
      </Card>,
      <Card key="c" title="Order no. 1044 with a title that wraps onto two lines" level={3}>
        To be confirmed.
      </Card>,
    ],
  },
};

// Dark theme: borders and surfaces of the cards in the grid.
export const DarkTheme: Story = { parameters: { theme: 'dark' } };
