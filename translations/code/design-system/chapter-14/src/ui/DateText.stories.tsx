import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateText } from './DateText';
import { asIsoDate, parseLocalDateTime, parseIsoInstant, type LocalDateTime, type IsoInstant } from '../date/iso';

const dueDate = asIsoDate('2026-12-13');
const newYearsEve = asIsoDate('2026-12-31');
const order = parseIsoInstant('2026-12-13T09:30:00Z') as IsoInstant;
const opening = parseLocalDateTime('2026-12-14T09:00') as LocalDateTime;

// Fixed dates, never "today": the story must give the same result every day. Only the Instant
// story still changes with the time zone of whoever opens it: that is the intended behavior (chapter 13).
const meta = {
  title: 'Components/DateText',
  component: DateText,
  args: { kind: 'day', value: dueDate, style: 'medium' },
  argTypes: {
    kind: { control: 'inline-radio', options: ['day', 'instant', 'local'] },
    style: { control: 'inline-radio', options: ['short', 'medium', 'long'] },
  },
} satisfies Meta<typeof DateText>;

export default meta;
type Story = StoryObj<typeof meta>;

// A calendar day: the due date of an invoice.
export const Day: Story = {};

export const DayLong: Story = { args: { style: 'long' } };

// An instant: the order was created at 9:30 UTC. The text changes with the time zone chosen in the toolbar
// (the default is the browser's).
export const Instant: Story = {
  args: { kind: 'instant', value: order, style: 'short' },
};

// The same instant in the time zone of the event's place: in New York it is 4:30, and the time zone name says where.
export const InstantInNewYorkTimeZone: Story = {
  args: { kind: 'instant', value: order, style: 'short', timeZone: 'America/New_York', withTimeZone: true },
};

// The calendar day has no time zone: a due date of December 13 stays December 13 everywhere.
export const DayWithoutTimeZone: Story = { args: { value: dueDate } };

// A local date and time: the store opens at 9, and it stays 9 for anyone who looks at it.
export const LocalTime: Story = {
  args: { kind: 'local', value: opening, style: 'medium' },
};

// New Year's Eve: the last day of the year, where a shift of one day also changes the year.
export const EndOfYear: Story = { args: { value: newYearsEve } };

// In the dark theme: DateText has no colors of its own, it inherits the text of the container. The story checks it:
// with the dark theme the date must be light on the dark background, without one extra line of CSS.
export const InstantDarkTheme: Story = {
  parameters: { theme: 'dark' },
  args: { kind: 'instant', value: order, style: 'short', timeZone: 'America/New_York', withTimeZone: true },
};
