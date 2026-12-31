import { useFormatters } from '../i18n';
import {
  dateFromIsoDate,
  type IsoDate,
  type LocalDateTime,
  type IsoInstant,
} from '../date/iso';
import { browserTimeZone } from '../date/timezones';

type DateStyle = 'short' | 'medium' | 'long';

// A date shown to a person. The kind of data is a property, not a guess:
// - `day`: a calendar day (a due date, a birthday), with no time and no time zone;
// - `instant`: a point in time (the creation of an order). It is shown in the time zone given with `timeZone`
//   (the place of the event), or else in the user's. `withTimeZone` adds the time zone name (CET, EST);
// - `local`: a local date and time (a store opening), with no time zone.
// In the DOM the value is always in ISO form in the `dateTime` attribute; the text is the user's.
export type DateTextProps =
  | { kind: 'day'; value: IsoDate; style?: DateStyle }
  | { kind: 'instant'; value: IsoInstant; style?: DateStyle; withTime?: boolean; timeZone?: string; withTimeZone?: boolean }
  | { kind: 'local'; value: LocalDateTime; style?: DateStyle };

export function DateText(props: DateTextProps) {
  const formatters = useFormatters();
  const style = props.style ?? 'medium';

  // The day and the local date and time have no time zone. dateFromIsoDate builds midnight in the browser's
  // time zone, and it is read back there; localDateTime works in UTC, so a time inside the daylight saving
  // jump stays as written. The time zone of the preferences applies only to instants.
  if (props.kind === 'day') {
    return <time dateTime={props.value}>{formatters.date(dateFromIsoDate(props.value), style, browserTimeZone())}</time>;
  }

  if (props.kind === 'local') {
    return <time dateTime={props.value}>{formatters.localDateTime(props.value, style)}</time>;
  }

  // The instant: date and time in the given time zone, or in the user's. Date and time come from a single
  // formatter, because the order and the punctuation between the two depend on the region.
  const instant = new Date(props.value);
  const text =
    props.withTime === false ? formatters.date(instant, style, props.timeZone) : formatters.dateTime(instant, style, props.timeZone);
  const name = props.withTimeZone ? ` ${formatters.timeZoneName(instant, props.timeZone)}` : '';
  return <time dateTime={props.value}>{`${text}${name}`}</time>;
}
