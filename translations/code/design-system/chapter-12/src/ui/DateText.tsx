import { useFormatters } from '../i18n';
import {
  dateFromIsoDate,
  type IsoDate,
  type LocalDateTime,
  type IsoInstant,
} from '../date/iso';

type DateStyle = 'short' | 'medium' | 'long';

// A date shown to a person. The kind of data is a property, not a guess:
// - `day`: a calendar day (a due date, a birthday), with no time and no time zone;
// - `instant`: a point in time (the creation of an order), which the user sees in their time zone;
// - `local`: a local date and time (a store opening), with no time zone, shown as written.
// In the DOM the value is always in ISO form in the `dateTime` attribute; the text is the user's.
export type DateTextProps =
  | { kind: 'day'; value: IsoDate; style?: DateStyle }
  | { kind: 'instant'; value: IsoInstant; style?: DateStyle; withTime?: boolean }
  | { kind: 'local'; value: LocalDateTime; style?: DateStyle };

export function DateText(props: DateTextProps) {
  const formatters = useFormatters();
  const style = props.style ?? 'medium';

  if (props.kind === 'day') {
    return <time dateTime={props.value}>{formatters.date(dateFromIsoDate(props.value), style)}</time>;
  }

  if (props.kind === 'local') {
    return <time dateTime={props.value}>{formatters.localDateTime(props.value, style)}</time>;
  }

  // The instant: date and time in the viewer's time zone. Date and time come from a single formatter,
  // because the order and the punctuation between the two depend on the region.
  const instant = new Date(props.value);
  const text = props.withTime === false ? formatters.date(instant, style) : formatters.dateTime(instant, style);
  return <time dateTime={props.value}>{text}</time>;
}
