<!--
Level: intermediate
Dependencies: chapters 10 and 11
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 12: dates, ISO format, and display format

**Level: intermediate.** By the end of this chapter, you will know how to choose the right data type for each date, save it in ISO format, and show it and read it without shifting the day.

A date lives in two forms. In data it is a precise value, always written the same way: `2026-12-13`. On screen it is a text for a person: "December 13, 2026", "12/13/26", "next Sunday". Errors arise when the two forms get mixed up: you save the text, you sort on the displayed format, you convert with a function that shifts the day. This chapter fixes the form of the data, the display form, and the conversions between the two, in both directions.

Chapter 11 already set the general rule: data is saved in neutral form, and the format only serves to show it and read it. Here the rule applies to dates, which are the case where a mistake costs the most. A date that shifts by one day makes no noise: it appears in the table, in the email, in the PDF, and nobody notices until a complaint arrives.

Design system version: `design-system/chapter-12/`. It starts from the chapter 11 version, because dates use the formatters and the preferences that chapter 11 introduces.

## Two forms of the same date

The form in the data serves the program: it is compared, sorted, saved in a database, sent to an API. The form on screen serves a person: it must be readable in their language and in their way of writing dates.

The first form is chosen once. The second changes with the user. An order created on December 13, 2026 is the same day for an American user, who reads it as "12/13/2026", and for an Italian user, who reads it as "13/12/2026". In the database it is a single date.

![Two columns side by side: in the data the date is 2026-12-13, a single form; on screen the same date becomes December 13, 2026 or 12/13/26 depending on the region](images/12-01-two-forms-of-the-date.svg)

*Figure 12.1: in the data the date has a single form, ISO; on screen it takes the user's format, and it is always rebuilt from the data.*

The repository's rule fits in one sentence: one form in data and exchanges, the user's form on screen. The text is always derived from the data. The reverse path, from text to data, exists in only one place: when the user types a date, and there it goes through a parsing function that can reject the text.

What happens when you save the displayed text? Three problems, one after the other. The first is sorting: sorted as text, the dates `01/12/2026`, `02/01/2026`, and `13/12/2025` end up in the wrong order, and January 2026 appears before December 2025. The second is reading: with another region the same string becomes another date. The third is conversion: every rewrite of the string into another format risks swapping day and month. `"03/12/2026"` does not say by itself whether it is December 3 or March 12.

## The ISO 8601 format

ISO 8601 is the international standard for writing dates and times. The format of the day is the simplest: `YYYY-MM-DD`, with a four-digit year and a two-digit month and day.

```text
2026-12-13
```

It has one property that is worth more than any other: alphabetical order matches chronological order. `2026-02-01` comes before `2026-12-01` even when sorted as text, without reading it and without knowing the language of whoever looks at it. Every database, every spreadsheet, and every language sorts it this way.

The property holds only if the form is always the same: four digits for the year, two for the month and the day. `2026-1-3` breaks it, and so does a year with five digits or with a sign, which ISO allows for historical dates. The repository accepts only years from `0000` to `9999`.

The format depends neither on the time zone nor on the language. `2026-12-13` is the same day in Rome, in New York, and in Tokyo.

### The time, the date with time, and the offset

When the time is also needed, ISO adds a `T` and the time in `hh:mm:ss` format:

```text
2026-12-13T09:30:00
```

This form has no time zone: it is a local time, "9:30 on a given day, wherever the person who wrote it is". For an instant, that is, a precise point in time, you add the time zone, in two ways: the `Z`, which means UTC, or the offset from UTC.

```text
2026-12-13T09:30:00Z        # UTC: 9:30 in Greenwich
2026-12-13T10:30:00+01:00   # the same instant, seen from Rome in winter
```

Chapter 13 is devoted to time zones and daylight saving time. Here it is enough to know that the two notations express the same instant, and that a date and time without a time zone does not identify an instant.

### ISO 8601 and RFC 3339

RFC 3339 is a profile of ISO 8601 designed for the Internet: it takes a few forms of the standard and makes them mandatory. For instants it requires the time zone, the `Z` or the offset. It allows lowercase `t` and `z` and, as an application choice, a space instead of the `T`. It also has a convention that ISO does not have: the offset `-00:00` says "the time is in UTC, but we do not know the local time zone".

When an API deals with instants, the form to use is the RFC 3339 one with an uppercase `T`, because every language reads it without surprises. The repository accepts the `T` and not the space. For the calendar date the form stays `YYYY-MM-DD`.

The repository departs from RFC 3339 in three points, declared in the comment of `parseIsoInstant`. It accepts minutes without seconds (`T09:00Z`), which RFC 3339 does not allow. It rejects the leap second `:60`, which `Date` cannot represent. It accepts `-00:00`, but treats it as UTC, and loses the meaning of "local time zone unknown".

### Durations, intervals, and weeks

ISO also defines durations (`P3D` for three days, `PT2H` for two hours), intervals (`2026-12-01/2026-12-31`), and weeks (`2026-W51`, the fifty-first week of 2026). The repository does not use durations and intervals in interfaces: forms need two dates, and the duration is calculated. They are useful in exchanges between systems, when an API has to describe a period. Weeks have a trap of their own, which the chapter covers in the section on calculations.

### What is not ISO

Some forms look like dates but, in the repository's sense, are not:

- `13/12/2026`: a regional format (Italian, British, Spanish...). It depends on the region, so it does not belong in data.
- `12-13-2026`: month before day, as in the United States. It is not ISO.
- `2026-12-13 10:00`: the `T` is missing, and if it is an instant the time zone is missing. Different browsers and versions of JavaScript have read it in different ways: as local time, as UTC, or as an invalid date.
- `2026-1-3`: the zeros are missing. Comparison as text gets it wrong.

The function that recognizes a date, `parseIsoDate`, rejects all these forms and accepts only `YYYY-MM-DD`.

## Three different data types

"Date" does not always mean the same thing. The repository has three types, and the type must be chosen for each field, because each one behaves differently.

- **The calendar date.** A payment due date, a birthday. It has no time and no time zone: December 31 is December 31 everywhere. It is written `2026-12-31`.
- **The instant.** The moment an order was created. It is a point in time, and the day it falls on depends on the time zone of whoever looks at it. It is written `2026-12-13T09:30:00Z`.
- **The local date and time.** A store opening at 9:00. It has no time zone, because 9:00 is the local time of the place, even for someone looking at it from Tokyo. It is written `2026-12-13T09:00`, without `Z`.

The difference is not theoretical. A due date, which is a calendar date, saved as an instant at UTC midnight appears as the previous day to anyone west of Greenwich. An instant saved as a day loses its time, and the saved day depends on the time zone of whoever calculates it: two orders created at 23:30 and 00:30 Rome time end up on two different days if the day is calculated by a computer in Rome, and on the same day if it is calculated by a server in London, where it is 22:30 and 23:30. An opening at 9:00 saved as an instant changes its time when daylight saving time changes.

The type must be written in the code. The repository uses three distinct types in TypeScript:

```ts
export type IsoDate = string & { readonly __brand: 'IsoDate' };             // the calendar date
export type IsoInstant = string & { readonly __brand: 'IsoInstant' };       // the instant, with time zone
export type LocalDateTime = string & { readonly __brand: 'LocalDateTime' }; // date and time, without time zone
```

At runtime they are strings. The `__brand` mark exists only for the compiler: an arbitrary string is not an `IsoDate`, and to get one you go through a function that checks the text (`parseIsoDate`, `parseIsoInstant`, `parseLocalDateTime`). This way a function that wants a day does not receive an instant by mistake, and the compiler reports it.

There is a caveat. The mark can be forced with `as IsoDate`, and the compiler believes it. In the repository the cast appears only inside `iso.ts`, where the text has just been checked or built. An `as IsoDate` in a page is an error to flag in review.

The most frequent problem is this: a "due date" field that shows the previous day in a colleague's browser, because the value was treated as an instant. The rule is simple: every field declares its type, and the type does not change along the way.

## The traps of `Date`

JavaScript's `Date` type is where most date bugs originate. It is not wrong: it is an instant, and it behaves like one. The problem is that it is also used for calendar dates.

- **`new Date('2026-12-13')` is UTC midnight.** On a computer west of Greenwich the local day is December 12. East of Greenwich (in Italy, for example) the day looks right; west of it (in the Americas) it is the day before. The result depends on the time zone of the computer running the code. `new Date('2026-12-13T00:00')`, without a time zone, is instead local midnight: two almost identical notations, two different instants.
- **Months are counted from zero.** `new Date(2026, 11, 13)` is December 13: December is month 11.
- **Out-of-range values slide.** `new Date(2026, 1, 31)` is not an error: it becomes March 3. V8's `Date.parse` does the same with `2026-02-30T10:00:00Z`, which becomes March 2.
- **The years 0 to 99 become 1900-something.** `new Date(50, 0, 1)` and `Date.UTC(50, 0, 1)` are 1950. It is a rare case, but an ISO date like `0050-01-01` is valid, and a function that passes it this way shifts it by 1900 years.
- **Non-ISO formats are interpreted differently.** `new Date('13/12/2026')` is invalid in some environments and gives a wrong date in others.
- **`toISOString()` changes the day.** The method converts to UTC. `new Date(2026, 11, 13, 0, 30).toISOString()` gives `2026-12-12T23:30:00.000Z`: in Rome it is the 13th, in UTC it is the 12th. This method must not be used for the local day.
- **`JSON.stringify` calls `toISOString()`.** An object `{ dueDate: new Date(2026, 11, 13) }` sent to an API becomes `{"dueDate":"2026-12-12T23:00:00.000Z"}` if the computer is in Rome. The server receives the 12th. The bug does not show in the code: there is no conversion written anywhere. The section on the boundary with the server comes back to it.

The correct code, without a dedicated function, splits the ISO string by hand and uses the constructor with numbers, which is local:

```ts
const [year, month, day] = iso.split('-').map(Number);
return dateFormat.format(new Date(year, month - 1, day));
```

It is correct, but it is a line every screen would have to repeat, and someone who does not know the trap can get it wrong. The chapter moves the operation into a single function, `dateFromIsoDate`.

## The tool

JavaScript has a new standard, `Temporal`, expected in ES2027, with distinct types for each case: `PlainDate` for the calendar date, `Instant` for the instant, `PlainDateTime` for the local date and time. It is the cleanest solution, and the repository's three types follow its names. But Node 22, the repository's minimum version, does not have it: `typeof Temporal` returns `undefined`. In browsers support arrived at different times: Chrome 144, Firefox 139, Safari 27.3, and Node from version 26 (verified in December 2026 on MDN data). As long as the repository's minimum is Node 22, the decision stands.

There are two alternatives. A date library (for example `date-fns` or `Luxon`) solves the difficult cases, but it is a new dependency, and rule 7 of `CLAUDE.md` requires the user's confirmation. The second is to write a few functions of your own, for the only case the repository uses, without time zone calculations.

The repository takes the second route, in `design-system/chapter-12/src/date/iso.ts`. The file works on text and numbers, in UTC where needed, and uses `Date` only where the value enters `Intl` or the component. The main functions:

| Function | What it does |
| --- | --- |
| `parseIsoDate(text)` | Returns the date if it exists, otherwise `null` |
| `asIsoDate(text)` | Same as above, but throws an error: for data already declared as dates |
| `parseIsoInstant(text)` | Accepts an instant only with a time zone, and only if date, time, and offset exist |
| `parseLocalDateTime(text)` | Accepts a date and time without a time zone, such as `2026-12-14T09:00` |
| `isoDateFromDate(d)` | From `Date` to ISO text, using the local day |
| `dateFromIsoDate(date)` | From ISO text to a `Date` at local midnight |
| `today(clock)` | Today's date, with the clock as a parameter |
| `addDays`, `addMonths` | Calendar arithmetic, without hours and without time zone |
| `daysBetween` | Days between two dates, with sign |
| `startOfWeek`, `startOfMonth`, `endOfMonth` | Boundaries of a period |
| `businessDaysBetween`, `addBusinessDays` | Count business days and move by a given number, with holidays passed as a list |
| `isoWeek(date)` | Number and year of the ISO week |
| `ageInYears(birth, on)` | Age on a date, also for someone born on February 29 |
| `isInRange(d, start, end)` | True if a date is in a range, ends included or excluded |

*Table 12.1: the functions of `iso.ts`.*

Three choices deserve an explanation. Holidays are not in the code: they change by country, by region, and by company, and a fixed list would become wrong within a few months. Whoever uses the function passes them as a list. `addMonths` truncates to the day that exists: January 31 plus one month gives February 28, not March 3. Month arithmetic cannot invent a day. And the file never uses `Date.UTC(year, …)` alone, because of the trap of the years 0 to 99: it builds dates with `setUTCFullYear`, which takes the year as it is.

The decision has a cost. The functions cover the repository's case and nothing else: no time zones, no daylight saving time, no calendars other than the Gregorian. When the project needs them, the way forward is the library or `Temporal`, and the choice must be made with the user.

## From data to display

The data enters the system as ISO and leaves it as ISO. When it needs to be shown, it goes through a single function that chooses the user's format. Chapter 11 introduced the formatters (`useFormatters`), which depend on the region and the preferences, not on the language of the texts.

The path goes in one direction only:

![Diagram with two paths: from typed text to data, with parseDate and isoDateFromDate; from data to display, with dateFromIsoDate, the region's formatter, and the time element](images/12-02-iso-text-conversions.svg)

*Figure 12.2: the two directions of conversion, from typed text to data and from data to display, with one function per step.*

From data to text: the ISO date becomes a `Date` at local midnight with `dateFromIsoDate`, then the region's formatter writes it. The `date` formatter of chapter 11 has three styles; in `en-US` they are `short` (12/13/26), `medium` (Dec 13, 2026), and `long` (December 13, 2026). The choice of style belongs to the screen, not to the data.

Why does local midnight work? Because the `Date` created and the formatter use the same time zone, the computer's. The day goes in as the 13th and the formatter reads it as the 13th. If one day the formatter received a different time zone, for example that of the event in chapter 13, a calendar date should not go through there: the time zone does not concern days.

### Date and time together

For an instant or a local date and time you also need the time. The temptation is to join the two formatters of chapter 11: `date(d) + ' ' + time(d)`. The result looks right at first glance, but it is not right in general, because the region also decides how date and time are joined:

| Region | Medium style | Long style |
| --- | --- | --- |
| en-US | Dec 13, 2026, 10:30 AM | December 13, 2026 at 10:30 AM |
| it-IT | 13 dic 2026, 10:30 | 13 dicembre 2026 alle ore 10:30 |
| de-DE | 13.12.2026, 10:30 | 13. Dezember 2026 um 10:30 |

*Table 12.2: date and time joined, in medium and long style, in three regions.*

Concatenation loses the comma and the preposition, and in other languages also the order of the parts. That is why `formats.ts` has one more formatter, `dateTime`, which asks `Intl` for date and time in one go, with the hour cycle chosen by the user. It is the same rule that chapter 10 applies to texts: you do not build a sentence from pieces.

### The `time` element

HTML has an element for dates, `<time>`, with a `datetime` attribute that holds the machine-readable form:

```html
<time datetime="2026-12-13">December 13, 2026</time>
```

The text is for the person; the attribute is for programs: search engines, scripts that read the page, tests, extensions. It is always ISO, whatever the language of the page.

A clarification, because the opposite idea is widespread: screen readers read the text of the element, not the attribute. `<time>` does not make a badly written date accessible. If the text is "12/13/26", the listener hears those numbers. Accessibility lies in the text you choose, and the section on accessibility comes back to it.

### The `DateText` component

The `DateText` component writes the `time` element. The data type is a property, not a guess:

```tsx
import { DateText, asIsoDate, parseIsoInstant, parseLocalDateTime } from '../src';

<DateText kind="day" value={asIsoDate('2026-12-13')} style="medium" />
<DateText kind="instant" value={order.createdAt} style="short" />
<DateText kind="local" value={store.opening} />
```

For the day, `value` is an `IsoDate`. For the instant it is an `IsoInstant`, and the component shows it with date and time in the time zone and format of the viewer; with `withTime={false}` it shows only the date. For the local date and time it is a `LocalDateTime`, shown as it is, without time zone conversions. There is a trap here. If the component rebuilt the time in the browser's time zone, a time that does not exist there would become another one: 02:30 on March 29, for someone in Italy (or elsewhere on Central European Time), would appear as 03:30; in the United States the same happens to 02:30 on March 8, 2026. That is why the `localDateTime` formatter builds the `Date` in UTC with the same digits, with `utcDateFromLocalDateTime`, and shows it in UTC, where daylight saving time does not exist. The component does not accept a `Date`: the conversion goes through `isoDateFromDate` in a single place, at the entrance.

The component has no fixed texts. The text comes from the formatters, and the page's only choice is the style. That is why it has no keys in the dictionaries.

### Calendars and digits

`Intl` does not always write the Gregorian calendar. Some regions have another default calendar:

| Region | `dateStyle: 'medium'` for December 13, 2026 | Calendar |
| --- | --- | --- |
| th-TH | 13 ธ.ค. 2569 | Buddhist |
| fa-IR | ۲۲ آذر ۱۴۰۵ | Persian |
| th-TH-u-ca-gregory | 13 ธ.ค. 2026 | Gregorian, forced |
| ar-SA | ١٣‏/١٢‏/٢٠٢٦ | Gregorian, with Arabic-Indic digits |
| ar-SA-u-ca-islamic-umalqura | ٤ رجب ١٤٤٨ هـ | Islamic, requested explicitly |

*Table 12.3: default calendars of some regions.*

The default calendar depends on the engine's CLDR data, and it can change from one version to another: for Saudi Arabia, for example, it is the Gregorian today. The values in the table were verified in December 2026 on Node 22.23 and Chromium.

For a Thai person 2569 is the right year: that is how they write it. But a program that reads that year as Gregorian is off by 543 years, and the parsing of typed dates in chapter 11, which derives the order of the fields from `Intl`, would take 2569 as the year. The data stays Gregorian in any case: ISO 8601 uses only that calendar.

The repository has six regions, all with the Gregorian calendar, and the problem does not arise. When you add a region, you check its default calendar. If it is not Gregorian, you decide with the user whether to show the region's calendar, only for display, or to force the Gregorian with the `-u-ca-gregory` extension of the region code. Digits are a separate choice: `fa-IR-u-ca-gregory` writes the year 2026 with Persian digits, `۲۰۲۶`. Chapter 11 showed how to choose the numbering system with `-u-nu-`.

## From typing to data

The user types a date, and the system must read it with the rules of their region. The result must become a valid `IsoDate`.

Chapter 11 already has the parsing function, `parseDate`. It reads `dd/mm/yyyy` in Italy and `mm/dd/yyyy` in the United States, with a dot, slash, hyphen, or space. The order of the fields comes from `Intl`, it is not written by hand. It returns a `Date` at local midnight, or `null` if the date does not exist. The step to `IsoDate` is `isoDateFromDate`:

```ts
const d = formatters.parseDate(text);              // null for 02/31/2026
const dueDate = d ? isoDateFromDate(d) : null;     // '2026-12-13', an IsoDate
```

The trickiest case is February 31. A naive parser, which passes the numbers to `new Date(2026, 1, 31)`, gets March 3 without warning. For a calculation this behavior is acceptable; for a typed date it is wrong, because the user made a mistake and the system must say so. That is why `parseDate` checks that the resulting `Date` has the same day, month, and year that were read, and otherwise returns `null`.

Dates that do not exist fall into two families. The first is days past the end of the month: the 31st in thirty-day months (April, June, September, November), February 30 and 31 always, February 29 in non-leap years. The second is out-of-range numbers: month 13, day 0. 2028 is a leap year, 2026 is not; 2100 will not be, because century years are leap years only if divisible by 400. `parseIsoDate('2026-02-29')` returns `null`, `parseIsoDate('2028-02-29')` returns the date.

### The two-digit year

`12/13/26` is a date with a two-digit year. In data it is not accepted: `26` can be 1926 or 2026, and the program cannot choose. A rule like "below 50 is 2000-something" works for a due date and fails for a date of birth. `parseDate` wants four digits, and for `12/13/26` it returns `null`.

The message must say so. A text like "Enter a date that exists" would be wrong: December 13, 2026 exists, the problem is how it is written. That is why the repository's message covers both cases.

### The error message

An error message is a text, and it goes through a key like every text (chapter 10). The key `field.dateError` says what to write, with an example in the user's format:

```text
en: Enter a valid date with a four-digit year, for example {example}.
it: Scrivi una data valida, con l'anno a quattro cifre, per esempio {example}.
de: Geben Sie ein gültiges Datum mit vierstelliger Jahreszahl ein, zum Beispiel {example}.
es: Escribe una fecha válida, con el año de cuatro cifras, por ejemplo {example}.
fr: Saisissez une date valide, avec l'année sur quatre chiffres, par exemple {example}.
```

The example comes from the region's formatter: the American user reads `12/13/2026`, the Italian `13/12/2026`, the German `13.12.2026`. The form is not written in a fixed string.

The `short` style is not right for the example, because in `en-US` it writes the year with two digits, `12/13/26`: the message would ask for four digits while showing two, and `parseDate` would reject the example itself. That is why `formats.ts` has a dedicated formatter, `dateForInput`, which writes the date in the form that `parseDate` reads back: day and month with two digits, year with four, in the order and with the separator of the region. A test checks the round trip: the text of `dateForInput`, passed to `parseDate`, returns the same date. The same formatter serves for the initial value of a text field that edits an already saved date.

German uses the polite form, as the glossary requires: "Geben Sie", not "Gib". In a new key it is the easiest mistake, because the "du" is shorter and a machine translator often chooses it; the `check:i18n` check does not see it, and only someone who rereads with the glossary stops it.

The same example serves before the error: as hint text under the field ("For example 12/13/2026"), so the user knows which form to use before getting it wrong.

## The date field

HTML has a native field, `<input type="date">`. Its value, the `value` property, is always ISO, `YYYY-MM-DD`, whatever format the user sees, or the empty string if the field is empty or incomplete. It is the most useful aspect of the field: the browser does the conversion, and the program receives the value already in the right format. You read it with `parseIsoDate(field.value)`.

The field also has `valueAsDate`, which looks more convenient and is not: it returns a `Date` at UTC midnight. West of Greenwich, `valueAsDate.getDate()` gives the previous day. `npm run check:dates` reports it.

The field's `min` and `max` limits are also written in ISO (`min="2026-12-16"`), and the browser prevents choosing a date outside them. They do not replace the check in the code: a value can also arrive from a paste or a script, and the check must be repeated on confirmation.

The native field has real limits:

- Its appearance follows the browser and the operating system. The design system does not control it.
- The displayed format follows the language of the browser or the system, not the format preferences of chapter 11. A user with a region different from the browser's setting sees a format they do not expect, different from that of the tables on the same page.
- It does not say on its own that the end of a range comes after the start.
- Support for calendars, periods, and keyboards varies between browsers.

The native field should be used when it is enough: a date of birth, a due date. When it matters that the field follows the format preferences, you use a text field (`Input`) read with `parseDate`, with the example in the hint text. The repository does not have a calendar component yet: a booking calendar with disabled days is proposed before it is built.

### Accessibility of a calendar

A visual calendar is difficult with the mouse and much more difficult with the keyboard. An accessible calendar must let you move between days with the arrows, between months with `Page Up` and `Page Down`, select with `Enter` or `Space`, and close with `Esc`. The active day has visible focus. Every day has a complete label for the screen reader, not just the number, and the change of month is announced. The text field always stays available: someone who knows the date types it faster than they can find it in a grid.

It is a small but not trivial component, and the chapter does not build it: first you need the decision on how it behaves.

### Date range

A range is built with two fields, one for the start and one for the end, or with a single component. Two fields work with the native field. The check between start and end must be done by hand: the end cannot come before the start, and the message is tied to the end field, not a generic error. With the native field, the `min` of the end can follow the value of the start.

## At the boundary with the server

The boundary is the point where data enters or leaves the application, and it is where dates break most often, because two systems write the same date in different ways.

The rule is to convert only once, at the entrance and at the exit. At the entrance the date arrives from the API or the form and is recognized with `parseIsoDate`, `parseIsoInstant`, or `parseLocalDateTime`. At the exit it leaves in ISO. In between, dates stay in their type, without intermediate conversions: every extra conversion is a chance to be off by a day.

The type distinguishes the incoming strings. An API that returns `"2026-12-13"` for a due date and `"2026-12-13T09:30:00Z"` for an order produces two different types in the code, `IsoDate` and `IsoInstant`, and the compiler prevents swapping them.

### Validating what arrives

Validating what arrives is the step most often missing. An API that returns `"2026-02-30"` must not be accepted without a check: `parseIsoDate` rejects it, and the screen shows an error instead of a wrong date.

For instants validation has one more trap. The solution that comes to mind first is to check the form with a regular expression and then ask `Date.parse` whether the value is valid. It seems prudent, but V8's `Date.parse` accepts `2026-02-30T10:00:00Z`, which becomes March 2, and `2026-12-13T24:00:00Z`, which becomes the next day. The repository's version checks every part: the date with `parseIsoDate`, the hour from 00 to 23, minutes and seconds from 00 to 59, the offset up to 23:59. The tests cover these cases, because a validation that rejects nothing is worse than none: it gives a sense of safety without the safety.

### JSON and `Date`

JSON has no type for dates. On the way out `JSON.stringify` turns a `Date` into a UTC instant; on the way in `JSON.parse` leaves the string as it is. There are two consequences.

On the way out, a `Date` used for a calendar date changes day without anyone asking:

```ts
JSON.stringify({ dueDate: new Date(2026, 11, 13) });
// in Rome: {"dueDate":"2026-12-12T23:00:00.000Z"}
JSON.stringify({ dueDate: isoDateFromDate(new Date(2026, 11, 13)) });
// everywhere: {"dueDate":"2026-12-13"}
```

That is why the data you save or send never contains a `Date`: it contains an `IsoDate`, which is a string and goes through JSON unchanged. The type helps: a field declared `IsoDate` does not accept a `Date`.

On the way in, a "reviver" that turns into a `Date` every string that looks like a date is convenient and dangerous: it turns calendar dates into instants too. The repository recognizes fields one by one, with their type.

### Databases, CSV, and Excel

Databases have different types for the three cases, and it pays to use the right one: a date-only type (in SQL `DATE`) for the day, a type with time zone (in PostgreSQL `timestamptz`) for the instant, a type without time zone (`timestamp`) for the local date and time. Many drivers convert the `DATE` type into a JavaScript `Date`, at local or UTC midnight depending on the driver, and the problem of this chapter reappears on the server. If the driver allows it, read the date as text.

In exports (chapter 11) dates go out in ISO when the file is for a program. A CSV with `13/12/2026` is readable only by someone who knows the region of whoever wrote it. Spreadsheets usually recognize `2026-12-13` as a date, but then show it in the format of the computer that opens the file: that is the right behavior, and it is the same principle as this chapter.

## "Today"

"Today" seems the simplest value, and it has two problems.

The first is that it depends on the time zone. At 23:30 Rome time on December 13, in Tokyo it is already the 14th and in New York it is still the afternoon of the 13th. "Today" is the calendar date of whoever is looking, and `today()` calculates it with the computer's local day. Chapter 13 explains when the right time zone is not the computer's, for example when a deadline is "by today, Milan time".

The second is that it changes. A test that compares a date with `new Date()` passes today and fails tomorrow; a story that shows "in 3 days" changes every day. That is why `today` receives the clock as a parameter:

```ts
today();                                        // the current day
today(() => new Date(2026, 11, 13, 23, 59));    // in tests and stories: always December 13
```

It is the same idea as the `reference` parameter of `relativeTime` in chapter 11. In application code you call `today()` without arguments; in tests and stories you pass a fixed clock.

## Calculations with dates

Calculations seem simple and go wrong easily. The repository does them with the chapter's functions, on the calendar date and in UTC. In the examples the dates are written as text for brevity: in TypeScript they are passed through `asIsoDate('2026-12-31')`, because the `IsoDate` type does not accept an arbitrary string.

Adding days is simple: `addDays('2026-12-31', 1)` gives `2027-01-01`, without shifting by an hour when daylight saving time changes. Adding months is more delicate: `addMonths('2026-01-31', 1)` gives `2026-02-28`. If the target month is shorter, the last day that exists is used. The consequence must be known: `addMonths` does not undo itself. January 31 plus one month is February 28, and February 28 minus one month is January 28.

Comparing two dates is done with `compareIsoDates`, which returns negative, zero, or positive, suitable for `sort`. The duration is calculated with `daysBetween`, with sign. The count is in calendar days: daylight saving time does not alter the result.

### Business days

Business days involve two different questions, and two functions.

"How many business days are there between December 7 and 13?" is `businessDaysBetween('2026-12-07', '2026-12-13')`: 5, with both ends included. If the end comes before the start, the result is 0.

"What day is three business days after Friday, December 11?" is `addBusinessDays('2026-12-11', 3)`: Wednesday the 16th. The starting day does not count, as in everyday language: "within three business days of the order" does not count the day of the order. With a negative number the function goes backward.

Both accept the list of holidays. A deadline "within two business days" of December 23 is the 28th if you pass the 25th (Christmas Day) as a holiday, the 25th if you do not. A deadline calculated without the holidays of the user's country is wrong precisely in the months when it matters most.

They also accept the weekend days, which are not Saturday and Sunday everywhere: in Egypt and Saudi Arabia they are Friday and Saturday. The default is Saturday and Sunday, that of the repository's six regions. The standard gives the weekend and the first day of the week of a region with the `getWeekInfo()` method of `Intl.Locale`; Node 22 has only the old `weekInfo` property. Whoever reads it today tries both: `locale.getWeekInfo?.() ?? locale.weekInfo` (support is covered in chapter 11). If it is needed, it will go into the format preferences, next to the first day of the week, and not into the date code.

### Start of the week and week number

The start and end of a period are calculated with `startOfWeek`, `startOfMonth`, and `endOfMonth`. The first day of the week is a user preference (chapter 11): in much of Europe (for example Italy and Germany) it is Monday, in the United States often Sunday. The function receives it as a parameter.

The week number is another matter. In much of Europe (for example Italy and Germany) the ISO week is used: it starts on Monday, and week 1 is the one that contains the first Thursday of the year. It follows that the year of the week is not always the year of the date:

```ts
isoWeek('2027-01-01'); // { year: 2026, week: 53 }
isoWeek('2029-12-31'); // { year: 2030, week: 1 }
```

A "week 1 of 2030" report that uses the year of the date puts December 31, 2029 in week 1 of 2029, that is, a year earlier. That is why `isoWeek` always returns the year together with the number. The United States often uses another numbering, with the week starting on Sunday and week 1 containing January 1: if a product shows it, the numbering is a preference to decide, not a detail.

### Age

Age on a date is calculated with `ageInYears(birth, on)`, not by dividing the days by 365.25: the division gets the birthday wrong. The special case is someone born on February 29. The function considers the year completed on March 1 in non-leap years. Some legal systems use February 28: when age has a legal effect (a minimum age for a service), the rule must be decided with someone who knows the country's laws, and written in a test.

## Partial dates

Not all dates have a day. The expiration of a payment card is a month and a year (`12/28`); a billing period is a month; a year of birth is sometimes just a year.

ISO has a form for these cases too: `2028-12` for the month, `2028` for the year. The repository does not use them yet, but the rule is the same: a type of its own, not an invented day. Saving a card's expiration as `2028-12-01` says something false, namely that the card expires on the first day of the month, while it usually stays valid until the last. When it is needed, the module will have an `IsoMonth` type with its parsing function, and the proposal must come before it is written.

## Dates in tables and filters

An orders table shows dates, sorts them, and filters them. Each of these steps has its own rule.

To sort, use the ISO value, not the displayed text. If you sorted the text `02/01/2026` and `12/01/2026`, December would end up after February only by chance, and `01/01/2027` would end up before both. The column shows the user's format, but sorting works on the data.

To filter by range you must decide whether the ends are included. A filter "from December 1 to 31" usually includes the 31st: the user is looking for that day's orders. `isInRange` is inclusive by default, and the exclusive case must be written explicitly, as in "before the 15th".

With instants the filter has a trap. The filter "up to December 31" applied to instants as `createdAt <= '2026-12-31T00:00'` excludes all of the 31st except midnight. The correct form is "before the start of the next day": `createdAt < start of January 1`, with the start calculated in the user's time zone (chapter 13). A filter on days is written with days; one on instants with an excluded end.

A screen that shows a column of dates uses `dateFromIsoDate` and the formatter, or directly the `DateText` component, and sorts with the ISO comparison.

## Accessibility of dates

Dates are text, and the rules of chapter 11 on formats apply: they are read aloud, and the short form is ambiguous for the listener too.

- **The long text where the short form is ambiguous.** "03/12/26" read by a screen reader is "zero three slash twelve slash twenty-six" or a date, depending on the reader. In dense tables the `short` style is fine for the eye, but important dates (a due date, a delivery date) are shown in the `medium` or `long` style, which state the month in words.
- **The expected format is in the hint text, not only in the placeholder.** The placeholder disappears when you type, and many screen readers do not read it. The format example goes in the hint linked with `aria-describedby`, as the `Input` component already does.
- **Relative time needs the date.** "In 3 days" is clear, but it does not say which day. Where it matters, the component or the cell also shows the date, or puts it in the `title` and in a text for screen readers.
- **The error is on the field.** The message of `field.dateError` is linked to the field and marks it as invalid, as for every field from chapter 3 onward; the `Input` component of chapter 8 does it on its own.

## In the catalog and in the tests

The Storybook catalog shows the `DateText` component with fixed dates. No story uses "today": such a story changes every day, and a visual test fails without the code having changed. The component has five stories: the day, the long day, the instant, the local date and time, and New Year's Eve (December 31: the case where a one-day shift also changes the year).

A fixed date is not enough to make a story stable. The `Instant` story shows 9:30 UTC in the time zone of whoever opens the catalog: 10:30 in Rome, 1:30 in Los Angeles. That is the component's intended behavior, but a visual test that compares it with a saved image must always run in the same time zone. Chapter 13 adds the time zone to the preferences, and from there the story will be able to fix it.

Tests on conversions must be written in both directions. From text to data: `parseIsoDate` recognizes the right forms and rejects the wrong ones, `parseDate` reads `13/12/2026` in Italian and `12/13/2026` in English. From data to text: `isoDateFromDate` and `dateFromIsoDate` stay on the same day, and the formatter writes the region's format. A one-way test is not enough: a conversion that works in one direction and fails in the other goes unnoticed.

They must also be written in several time zones. Many date errors do not show in your own time zone: UTC midnight of `new Date('2026-12-13')` is one in the morning of the same day in Rome, and the day looks right. The same code in Los Angeles shows the 12th. `iso.test.mjs` repeats the conversions in five time zones: Rome, Los Angeles, Kiritimati (fourteen hours ahead of UTC), Kolkata (with the half hour), and São Paulo. In Node it is enough to assign `process.env.TZ` for `Date` to change time zone; a small test function, `withTimeZone`, changes it and restores it. The dates chosen are those where errors show: January 1, December 31, February 29, the days of the clock change, and November 4, 2018, when in São Paulo the clock changed at midnight and the day started at one o'clock.

`npm run check:dates` runs two checks: `check-dates.mjs` and the tests of `iso.test.mjs`. The first looks in the code for the recognizable forms of typical errors: `new Date` or `Date.parse` with a hand-written ISO date, `toISOString()` cut to get the day, `valueAsDate`. The check has a limit, and it is fair to say so: it looks for text, and it does not see `new Date(variable)` or a `Date` passed to `JSON.stringify` inside an object. Those cases are stopped by the types, because an `IsoDate` is not a `Date`, and by review. A check that passes says that the most common forms are not there, not that the code is correct.

## Rules for AI

An AI assistant that writes code with dates has three dangerous habits: it uses `new Date(string)` because it is the first thing it finds, it writes the local format of the examples into the data, and it puts a `Date` inside the object it sends to the API because that is the type it has at hand. The rules go in `CLAUDE.md`, where the assistant reads them before every change.

The rules to add are these:

- In data and exchanges dates are ISO only: `YYYY-MM-DD` for days, RFC 3339 for instants.
- Every field that holds a date declares its type: `IsoDate` for the day, `IsoInstant` for the instant, `LocalDateTime` for the date and time without time zone. The type does not change along the way.
- Do not write `new Date(string)` or `Date.parse` on a date. For a day use `dateFromIsoDate`; to recognize a text that comes from an API use the `parse…` functions of `iso.ts`; for a typed text, `parseDate`.
- The data you save or send contains no `Date`. Do not use `toISOString()` to get the day, nor `valueAsDate`.
- Display goes through the formatters (`date`, `time`, `dateTime`, `localDateTime`) and the `DateText` component. Date and time are not composed by concatenating texts. In a text field the date is written with `dateForInput`, the form that `parseDate` reads back.
- "Today" is obtained with `today()`, and in tests with a fixed clock.

The rules go into `CLAUDE.md` as a separate section, "Dates (chapter 12)", and from here on they apply to every active version: all later versions, up to 15, contain `src/date/iso.ts` and the `check:dates` check.

The example prompt for the form with a due date is in `ai/example-prompts.md`. It says explicitly that the form does not exist and must be created in a new file: a prompt that refers to a nonexistent file leads the assistant to invent it or to modify the wrong one. The prompt asks for a field that produces an `IsoDate`, rejects dates that cannot be read with the `field.dateError` key, calculates the limit with `addBusinessDays` and `today()`, and touches no other files.

## The repository after this chapter

The chapter 12 version is in `design-system/chapter-12/`. It starts from chapter 11 and adds:

- `src/date/iso.ts`: the three date types and the functions on ISO dates, without new dependencies.
- `src/date/iso.test.mjs` and `src/date/check-dates.mjs`: the conversion tests, repeated in five time zones, and the check for typical errors.
- The formatters `dateTime`, `localDateTime`, and `dateForInput` in `src/i18n/formats.ts`, with their tests.
- `src/ui/DateText.tsx` and `src/ui/DateText.stories.tsx`: the component that shows a date, with the data type as a property, and its stories with fixed dates.
- The key `field.dateError` in the five dictionaries, with the example in the region's format.
- The command `npm run check:dates`, added to `npm run check`.

The previous versions do not change.

## Try it

Open `design-system/chapter-12/` and run `npm run check:dates`. The command must say that there are no direct uses that shift the day, and all tests must pass.

Then run `npm run check` from the same folder: tokens, translations, formats, dates, CSS, types, app build, and Storybook build must pass.

Then try a distant time zone. On macOS or Linux, `TZ=Pacific/Kiritimati npm run check:dates` must give the same result. To see an error, write in a file in `src/` a line with `new Date('2026-12-13')` and run the check again: it must report it. Then remove it.

Finally open Storybook (`npm run storybook`) and look for the `Components/DateText` story. Compare `Day` with `EndOfYear`: December 13 and 31. Change the format from the selector: the text changes, the date stays the same. Open `Instant` and `LocalTime` with the `en-US` format and then `it-IT`: the order of day and month and the hour cycle change, and date and time stay joined as the region wants.

## Frequently asked questions

**Why not use `Temporal`?** Because Node 22, the repository's minimum version, does not have it: it is a standard expected in ES2027, which arrived in Node with version 26. When support is there where it is needed, the choice is made again with the user; the repository's three types already correspond to the `Temporal` types.

**Why not a date library?** Because the repository needs few functions, and a new dependency must be confirmed (rule 7 of `CLAUDE.md`). If the cases grow, with time zones and different calendars, the library becomes the right choice: the decision belongs to the user.

**Is the native `type="date"` field enough?** For a date of birth or a due date, yes, if it is acceptable that the format follows the browser and not the user's preferences. It is not enough for a calendar with disabled days: that needs a component of its own, to be proposed before building it.

**Why does `addMonths` truncate the day?** Because February 31 does not exist. The nearest date the calendar has is February 28, or 29 in leap years.

**Does `businessDaysBetween` count the starting day?** Yes, because it counts the days of a range, ends included. `addBusinessDays` does not count it, because it answers "three business days after". They are two different questions.

**Does the `DateText` component show local time or UTC?** For the instant it shows the viewer's local time. For the local date and time it shows the time as written, without conversions. Chapter 13 explains how to choose the user's time zone versus that of the event.

**Should I sort on the displayed text for consistency?** No. The text changes with the region, and the order would change with the user. Sorting on the ISO data gives the same result for everyone.

**Is an `IsoDate` safe even if it comes from an `as IsoDate`?** No. The compiler trusts the cast. Outside `iso.ts` a date is obtained only from the functions that check it.

## Summary

Dates have two forms: the data, always ISO, and the text for the person, which depends on the region. The data type is chosen for each field: calendar date, instant with time zone, local date and time, each with its own TypeScript type and its own parsing function. `Date` is for showing, not for calculating on days or exchanging data: `new Date(string)`, `toISOString()`, `valueAsDate`, and `JSON.stringify` shift the day, and the repository checks them where it can. Validation checks every part, because `Date.parse` accepts dates that do not exist. Conversions go through a few functions, in both directions, and the tests try them in several time zones. Date and time are joined with `dateTime`, not by concatenating texts. The `DateText` component writes the `time` element with the ISO attribute, which serves programs; for people the text is what counts. Chapter 13 takes up the problem of time zones, where the instant type becomes decisive.

## Common mistakes

**Using `new Date('2026-12-13')` for a day.** It is UTC midnight, and west of Greenwich it is the previous day. The bug appears only for some users. The solution is `dateFromIsoDate`.

**Putting a `Date` in the data to send.** `JSON.stringify` writes it as a UTC instant, and in Rome midnight on the 13th becomes the 12th. The data holds the `IsoDate`.

**Saving the displayed text.** A date saved as `12/13/2026` cannot be sorted or read safely. The data is saved in ISO; the text is derived from the data.

**Sorting on the text.** `02/01/2027` comes before `13/12/2026` if you compare the strings. Sorting must be done on the ISO value.

**Using `toISOString()` or `valueAsDate` to get the day.** Both go through UTC. For the local day use `isoDateFromDate`; for the native field, `parseIsoDate(field.value)`.

**Treating a day as an instant.** A due date saved with time and time zone changes day with the time zone of the reader. The type must be chosen for each field.

**Validating an instant with `Date.parse`.** It accepts February 30 and 24:00 and shifts them. Use `parseIsoInstant`.

**Accepting February 31.** `new Date(2026, 1, 31)` becomes March 3 without warning. For a typed date, `parseDate` rejects it.

**Concatenating date and time.** `date(d) + ' ' + time(d)` loses the punctuation and the order of the region. Use `dateTime`.

**Using the year of the date for the week.** December 31, 2029 is in week 1 of 2030. `isoWeek` also returns the year.

**Using today's date in stories and tests.** The result changes every day. Pass a fixed clock to `today`.

**Testing dates only in your own time zone.** Many errors appear only west of Greenwich or far to the east. The tests run in several time zones.

**Putting holidays in the code.** They change by country and by company. They must be passed as a list.

## Review questions

- Does a date field save an `IsoDate`, not a text in the user's format and not a `Date`?
- Does every date field declare its type among day, instant, and local date and time?
- Does the code avoid `new Date(string)`, `Date.parse`, `toISOString()` for the day, and `valueAsDate`?
- Do the dates that arrive from the API go through `parseIsoDate`, `parseIsoInstant`, or `parseLocalDateTime`?
- Are February 31, February 29 of a non-leap year, and the two-digit year rejected, with a message that says what to write?
- Do date and time together go through `dateTime`?
- Does the sorting of a table use the ISO value, and does the filter on instants exclude the final end?
- Do stories and tests use fixed dates and a fixed clock?
- Do the conversion tests run in several time zones?
- Does `npm run check:dates` pass?

## Exercise

Add to an order form the field "expected delivery date", which must fall at least three business days after the order date. The field saves an `IsoDate`. The limit is calculated with `addBusinessDays`, with the list of holidays passed as a parameter; the order date comes from `today()`, with a fixed clock in the tests. The value `02/31/2026` and the value `12/13/26` produce the message of the `field.dateError` key. Write a test for an order of December 23, with Christmas Day and Boxing Day (December 25 and 26) among the holidays, and one for an order placed on a Friday. The list depends on the country: in the United States only December 25 is a federal holiday.

## Chapter sources

Addresses checked in December 2026. The complete list, with the chapters that use each source, is in Appendix D.

- *ISO 8601-1:2019* (ISO, 2019), with amendment Amd 1:2022: entry in the ISO catalog, `https://www.iso.org/standard/70907.html`, and page of the ISO/TC 154 committee, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
- *Temporal documentation* (TC39), `https://tc39.es/proposal-temporal/docs/`, and support in browsers and in Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
