<!--
Level: advanced
Dependencies: chapters 11 and 12
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 13: time zones

**Level: advanced.** By the end of this chapter, you will know how to save, show, and enter instants and local times in different time zones, handling daylight saving time.

An enterprise application has users, customers, and servers in different places. The same instant is 9:00 in Milan, 8:00 in London, and 3:00 in New York, and each person expects to read their own time. Chapter 12 separated the day from the instant: a birthday is a day, the creation of an order is an instant. This chapter deals with instants and local times: how to save them, which time zone to show them in, how to let users enter them, and what happens when the clock of a place changes.

The ISO format of chapter 12 is the same here too. An instant is written `2026-12-13T08:00:00Z`, with the `Z` that means "UTC". For the calendar date, the three kinds of date, and the ISO format, the reference is chapter 12. The examples take the point of view of a company based in Milan: their time zone is `Europe/Rome`, whose dates and offsets the tests verify.

Design system version: `design-system/chapter-13/`. It starts from the version of chapter 12 and adds the module `src/date/timezones.ts`, the time zone among the format preferences, and the `timeZone` and `withTimeZone` properties of the `DateText` component.

## The same instant, different times

A meeting set for 9:00 in Milan is a single moment. Someone reading it in London sees it at 8:00, and in New York at 3:00 in the morning. Nobody is wrong: each person reads the same instant on their own clock. The problem starts when the software forgets this difference.

The typical errors are two, and they almost always come from the same habit: writing the time the server has in mind.

- **The server time shown to the user.** The server runs in UTC, or in the time zone of the data center. An order created at 8:00 UTC appears at 8:00 in Milan, an hour earlier than the real time, and the customer in New York sees it at 8:00, five hours after the moment it happened for them.
- **The appointment that slips by an hour.** A meeting set for 9:00 in Milan in December is saved as 8:00 UTC. At the end of March the European Union, Italy included, switches to daylight saving time, 8:00 UTC becomes 10:00 in Milan, and the every-Monday meeting slides by an hour without anyone having changed anything.

The two problems have the same root: the time was saved without the place it belongs to, or with the wrong place. The rules of this chapter avoid it.

![An instant saved in UTC and read by three boxes: Milan reads 09:00, London 08:00, and New York 03:00. There is only one value; what changes is the clock it is read with](images/13-01-same-instant-three-clocks.svg)

*Figure 13.1: a single instant saved in UTC, read with three clocks: Milan, London, and New York.*

## UTC, offset, time zone

Three words are used as synonyms, and they are not.

- **UTC** is the reference: the universal clock, with no daylight saving time and no countries. An instant saved in UTC never changes meaning.
- **The offset** is the difference from UTC at a precise instant: `+01:00` means "one hour ahead of UTC". It holds for that moment, not for a place. An hour later the offset can be different.
- **The time zone** is the name of a place with its rules, for example `Europe/Rome`. From the time zone you get the offset for every instant, and the time zone knows when it changes.

The difference matters because the offset is not enough to describe a place. Milan in December is `+01:00`; in July it is `+02:00`. If you save `+01:00` for "Milan", in July the appointment is wrong by an hour. Saving only the offset saves a snapshot, not the rule.

The repository shows it in the code. The function `offsetOf` in `src/date/timezones.ts` receives an instant and a time zone and returns the offset of that moment. In the chapter's examples, instants and days are written as text for brevity; in TypeScript code they go through `parseIsoInstant` and `asIsoDate`, as in chapter 12.

```ts
offsetOf('2026-12-13T08:00:00Z', 'Europe/Rome')  // "+01:00"
offsetOf('2026-07-13T08:00:00Z', 'Europe/Rome')  // "+02:00"
```

### UTC, GMT, and Z

Three notations cause confusion. `Z` at the end of an instant means offset zero: it is UTC. GMT is the historical name of Greenwich time, and today it is mostly the name of British standard time: the `Europe/London` time zone is GMT in winter and BST in summer, so "London time" and "UTC" coincide only for about five months a year, from late October to late March. In code and data you write UTC; GMT appears only as text that `Intl` produces for the user ("GMT-5").

### Time zone names

The time zone is written as an IANA name, in the form `Continent/City`. The IANA time zone database (also called tz or zoneinfo) is the public list of time zones and their history, and operating systems, databases, and browsers use it.

`Intl`, however, accepts much more than the design system wants in its data. It accepts `+01:00`, which is a fixed offset; `CET` and `EST`, which are abbreviations; `Etc/GMT+1`, which is a fixed zone with the sign reversed (it means UTC−1, by a convention of Unix systems); and `europe/rome` in lowercase. All values that, once saved, produce errors later. This is why the repository has two functions:

- `canonicalTimeZone(text)` returns the name under which the time zone is saved, or `null`. It rejects offsets, abbreviations, and fixed zones, allows `UTC`, and fixes capitalization: `europe/rome` becomes `Europe/Rome`.
- `isValidTimeZone(name)` tells whether the name is already in the form in which it is saved. A value that comes from outside (an API, an imported file) goes through `canonicalTimeZone` first.

```ts
canonicalTimeZone('europe/rome')    // "Europe/Rome"
canonicalTimeZone('+01:00')         // null: an offset is not a place
canonicalTimeZone('CET')            // null: an abbreviation is not a place
canonicalTimeZone('Asia/Calcutta')  // "Asia/Kolkata"
isValidTimeZone('Europa/Roma')      // false
```

The last example shows a lesser-known problem. The IANA database renames time zones when a city's name changes: `Europe/Kiev` became `Europe/Kyiv`, `Asia/Calcutta` became `Asia/Kolkata`. JavaScript engines, however, follow the CLDR identifiers, which never change, and return the old name even when they receive the new one: asked for `Europe/Kyiv`, Node 22.23 and Chromium 158 answer `Europe/Kiev` (verified in December 2026). For an application that shows the time zone name to a Ukrainian user, this is not a detail. The repository keeps a small table of renamed zones, and both `canonicalTimeZone` and `availableTimeZones` return the current name. The table covers the most visible names; a missing name stays as the runtime writes it, which is still valid. If one day an engine returns the current name already, the table will do nothing: it must not be removed, because other engines may lag behind.

### The database changes

The time zone database is not fixed once and for all. Countries change their rules, and they do it often: in recent years Brazil abolished daylight saving time (2019), so did Mexico for almost the whole country (2022), Egypt brought it back (2023), Kazakhstan unified its time zones (2024), and Greenland changed time zone and then adopted daylight saving time. Each time the database publishes a new version, and systems receive it with their updates.

The design system does not copy the database into the code: it asks the runtime through `Intl`, and `availableTimeZones()` returns the list that runtime knows. The consequence to keep in mind is that the browser and the server can have different versions of the database. An updated server and a browser a year old, for a country that has just changed its rules, compute two different instants for the same future local time. The section "What to save" explains why the right data makes this problem harmless.

## Daylight saving time

Twice a year the clock of many countries changes. In Italy, as in the rest of Central Europe, the clock goes from 02:00 to 03:00 on the last Sunday of March, and back from 03:00 to 02:00 on the last Sunday of October. The United States changes on other dates: in 2026, on March 8 and November 1. The day of the change has strange hours, and software must take them into account in three ways.

**The time that does not exist.** On March 29, 2026, 02:30 is not there: the clock jumps from 02:00 to 03:00. A field that accepts "02:30" and saves it as an instant does not know where to place it. The design system distinguishes three cases with `localTimeStatus`: the time is normal, does not exist, or repeats.

**The time that exists twice.** On October 25, 2026, the clock goes back from 03:00 to 02:00, and 02:30 repeats. Which of the two is meant? The answer lies in how you choose: `instantFromLocalTime` with `'earlier'` takes the first occurrence (00:30 UTC), with `'later'` the second (01:30 UTC). It must be decided and written down, not left to chance.

**Days of 23 and 25 hours.** March 29 has 23 hours: it runs from 23:00 UTC on the 28th to 22:00 UTC on the 29th. October 25 has 25. A calculation that adds 24 hours to an instant is wrong two days a year, without anyone noticing.

![Two timelines of the Rome clock. On March 29, 02:30 does not exist and the clock jumps to 03:00. On October 25, 02:30 repeats, once at 00:30 UTC and once at 01:30 UTC](images/13-02-dst-jump-and-repeat.svg)

*Figure 13.2: on March 29, 02:30 does not exist; on October 25 it exists twice, at 00:30 and at 01:30 UTC.*

The difference between "in 24 hours" and "tomorrow at the same time" is the most common form of the error. On Saturday, March 28, at 09:00 in Rome, "in 24 hours" is Sunday at 10:00 in Rome, while "tomorrow at the same time" is Sunday at 09:00. The two phrases say different things, and a reminder must use the one the user has in mind. The design system has the second, which also keeps seconds and milliseconds:

```ts
sameTimeTomorrow('2026-03-28T08:00:00Z', 'Europe/Rome')  // "2026-03-29T07:00:00.000Z": Sunday at 09:00
```

The functions that turn a local time into an instant follow the same rule as calendars (RFC 5545): `instantFromShiftedLocalTime` moves a nonexistent time forward by as much as the clock jumps, so 02:30 on March 29 becomes 03:30, and for a repeated time it takes the first occurrence. It never returns `null`, and it is the right choice for recurrences. `instantFromLocalTime`, instead, returns `null` for a time that does not exist: it is the right choice for a field, where the user must be warned.

## The world is not your time zone

If you write code with only your own time zone in mind, you think of daylight saving time as "one hour forward in spring, one hour back in fall". The rest of the world has different rules, and each one breaks a different assumption. The repository's tests pin down some of them, because they are where a calculation written with one country in mind breaks.

- **Non-whole offsets.** India is at `+05:30`, Nepal at `+05:45`, part of Australia at `+09:30`. A calculation that rounds to the hour is wrong by half an hour or by three quarters of an hour.
- **Half-hour daylight saving time.** Lord Howe Island, in Australia, moves the clock by thirty minutes: in winter it is `+10:30`, in summer `+11:00`. On October 4, 2026, 02:15 does not exist.
- **The southern hemisphere.** In Sydney daylight saving time runs from October to April. On April 5, 2026, 02:30 repeats, while in Europe daylight saving time has just begun. A meeting between Milan and Sydney changes its distance four times a year, not two.
- **The change at midnight.** In some countries the clock used to change at midnight: in São Paulo, on November 4, 2018, the clock went from 00:00 to 01:00, and that day began at one o'clock. Code that builds "the start of the day" with `T00:00` finds a time that does not exist. `dayRangeInTimeZone` uses `instantFromShiftedLocalTime` and returns the first existing instant of the day.
- **A skipped day.** Samoa, at the end of 2011, moved the date line: December 29 was followed by December 31. December 30, 2011, does not exist in Samoa, and `dayRangeInTimeZone` returns a range of zero length, in which no order can fall.
- **Rules that do not follow the seasons.** Morocco is at `+01:00` for most of the year, but goes back to `+00:00` during Ramadan, which falls in a different period every year. No "March and October" rule describes it.
- **Local mean time.** Before time zones existed, every city had its own time, with seconds: Rome was `+00:49:56`. The offset written as RFC 3339 has no seconds, and `offsetOf` rounds it to `+00:50`. It concerns only historical dates, but an archive of nineteenth-century documents falls right into it.

The lesson is a single one: you do not write a rule about time in the code. You ask the time zone, for the instant you need.

## What to save

The basic rule is simple: **instants are saved in UTC and converted only when shown.** The database contains `2026-12-13T08:00:00Z`. On the Orders screen the customer in Milan sees 09:00, the one in New York 03:00. The value in the data is the same for everyone, and this makes comparisons, sorting, and filters correct without thinking about it.

Some data, however, are not instants.

**Future events in a place.** An appointment set for "9:00 in Milan on May 10" is written by a person in a place. If you save only the UTC computed today, and the government changes the rules in the meantime, the appointment moves for no reason. For these cases you save the local time and the time zone: `2026-05-10T09:00` (the `LocalDateTime` type of chapter 12) with `Europe/Rome`. The UTC value is computed when needed, with `instantFromLocalTime`, and recomputed if the database changes.

This is also the answer to the problem of different databases in the browser and the server. If the data is the local time with the time zone, the error of an old database stays in the computation of an instant, which can be redone; it does not enter the data.

**Recurring appointments.** "Every Monday at 9:00" follows the place, not UTC. A recurring appointment saved as a list of UTC instants moves by an hour twice a year. Saved as a rule (day of the week, local time, time zone), it stays at 9:00 in Milan all year. The function `nextOccurrences` computes the instants from a rule:

```ts
nextOccurrences({ weekday: 1, time: '09:00', timeZone: 'Europe/Rome' }, '2026-03-23', 2)
// ["2026-03-23T08:00:00.000Z", "2026-03-30T07:00:00.000Z"]
```

On Monday, March 23, 09:00 is 08:00 UTC, because daylight saving time has not started yet. On Monday the 30th it is 07:00 UTC. In UTC the value changes; in the place it does not.

The function checks the rule before computing: a time written `9:00`, a time zone `Europa/Roma`, or a day `7` are rejected with a message that says what is wrong with the rule. It is a deliberate choice: without the check, the error would come from inside, with a message about a time built by the function, which whoever wrote the rule does not recognize. The repository's rule covers only the weekly recurrence, with no end date and no exceptions. A real calendar needs them, and the format to imitate is that of RFC 5545 (`RRULE`), which provides for them.

**The calendar date is not converted.** A birthday, a payment due date, a closing day are calendar days, not instants. December 13 is December 13 in Milan, in London, and in New York. Converting it into an instant would mean choosing a time zone in place of the user, and the due date would slip by a day for anyone to the west. Chapter 12 uses the `IsoDate` type for this, and the `DateText` component with `kind: 'day'` never shows a time.

The type of data decides the rule. This is why the `DateText` component receives `kind: 'day'`, `'instant'`, or `'local'`, and does not infer the behavior from the value. The time zone of the preferences applies only to instants: a day and a local date and time are shown as they are written, whatever time zone the user has chosen.

### In the database

Database types follow the same distinction, but their names are misleading.

- In PostgreSQL, `timestamptz` ("with time zone") does not save the time zone: it converts to UTC on input, using the value's offset or the session time zone, and saves the instant. It is the right type for instants. `timestamp` ("without time zone") saves the clock as written: it is the type for the `LocalDateTime`, and it needs a column with the time zone next to it.
- In MySQL, `TIMESTAMP` converts from the session time zone to UTC and has a limit at 2038; `DATETIME` saves the clock without conversions. The session time zone decides what goes in, and it must be set to UTC in the connection.
- In SQL Server, `datetimeoffset` saves the instant with the offset, but not the time zone: for a future event it is not enough, for the reason given in "UTC, offset, time zone".

For a future event in a place, the design that holds up is: the local time (`timestamp` or `DATETIME`), the time zone (text, written by `canonicalTimeZone`) and, if needed for filters, the computed instant in a derived column, recomputed when the time zone database changes. The derived column is convenient for searching; the real data are the first two.

### In APIs

On input, an API can receive instants with any offset: `2026-12-13T09:00:00+01:00` and `2026-12-13T08:00:00Z` are the same instant. The server recognizes them with `parseIsoInstant` and saves them in UTC. The offset the caller provided does not tell the time zone: `+01:00` can be Rome, Paris, or Lagos. If the time zone is needed, it travels in a separate field, with the IANA name.

For the case of the future event there is a standard format that holds the two things together: RFC 9557, from 2024, adds the time zone in square brackets to RFC 3339, `2026-05-10T09:00:00+02:00[Europe/Rome]`. It is the format `Temporal` uses (chapter 12). The repository does not read it yet; it is the way to go when an API offers it.

## Which time zone to use

There is no single "right" time zone for a screen. There are three, and each answers a different question.

- **The user's time zone.** It answers "when did it happen for me?". It is usually the browser's, read with `browserTimeZone()`. If the user has chosen a time zone in their profile, it is the profile's: the preference sits next to the other format preferences of chapter 11, and it is passed to `FormatProvider` with the `timeZone` property.
- **The event's time zone.** It answers "what time does it take place?". The Milan–New York flight leaves at 10:15 Milan time: someone reading it in New York must see Milan time, and must know it. This is why `DateText` accepts `timeZone` and `withTimeZone`.
- **The company's time zone.** It answers "when is it due?", for accounting closings and tax deadlines. A financial statement closes at midnight in the country that receives it, not at the midnight of whoever prepares it.

The decision must be made field by field, and written in the field's documentation. A "Due date" field without a declared time zone causes arguments for years.

### The traveling user

The browser's time zone changes with the device's location. A Milan user on a business trip to New York opens the application and sees all times shifted by six hours. Is that what they want? It depends on the screen. For "when did this message arrive", yes: they want the clock of where they are now. For the calendar of meetings in Milan, no: they want the time of the meeting's place.

Two rules keep the case under control. The first: a time zone chosen in the profile prevails over the browser's, and the preferences screen shows both when they differ ("Your profile time zone is Rome; this device is in New York"). The second: for bookings and events what counts is the event's time zone, not the current one. The design system does not decide for the application whether to warn the user when the two time zones diverge; the choice must be written down, like all those in this chapter.

## Showing a time

To show a time, the design system uses the formatters of `formats.ts`, which pass the `timeZone` option to `Intl.DateTimeFormat`. The format decides the appearance (24 or 12 hours, order, separators), the time zone decides the clock. They are two different choices, and they stay separate in the code too: `date`, `time`, and `dateTime` receive the time zone as their last parameter, and without it they use the one in the preferences.

```tsx
// order.created is the instant 2026-12-13T08:00:00Z
<DateText kind="instant" value={order.created} style="short" timeZone="America/New_York" withTimeZone />
// shows "12/13/26, 3:00 AM EST" in en-US: the short time zone name is written by Intl
```

A note on the code. Chapter 12 asks you not to compose date and time by concatenating texts, and `dateTime` produces them with a single formatter. The time zone name is an exception, because of a limit of `Intl`: the `timeZoneName` option does not combine with `dateStyle` and `timeStyle`, and the formatter throws an error. The component asks for the name separately, with the `timeZoneName` formatter, and adds it after the date and time. In all the repository's regions the time zone name goes at the end, so the result is correct; for a region that wanted it elsewhere, the way is to compose the parts with `formatToParts`.

### The time zone name

The time zone name next to the time (`withTimeZone`) is needed when the time belongs to another place, and you must say where it comes from: "3:00 AM EST" says that it is a different time, "3:00 AM" does not. When the time is in the user's time zone, the name in the value is superfluous and gets in the way: the component leaves it out unless you pass `withTimeZone`, and the time zone is declared once, in the label of the column or field ("Created (Rome time)").

`Intl` knows four styles of name, and `timeZoneName` offers them all:

| Style | en-US, Chicago in December | it-IT, Chicago in December |
| --- | --- | --- |
| `short` (default) | CST | GMT-6 |
| `generic` | CT | Ora Chicago |
| `long` | Central Standard Time | Ora standard centrale USA |
| `offset` | GMT-6 | GMT-6 |

*Table 13.1: the four styles of a time zone name.*

The short style has two flaws. It is ambiguous: CST is the American central time, that of Cuba, and that of China. And it depends on the region: in Italian, `Intl` has the abbreviation for Rome ("CET") but not for Chicago, and writes the offset. For a time in a distant place, the long or the generic style is clearer. Today `DateText` uses the short style; adding a property to choose the style is a change to the component's contract, and it must be proposed before making it.

### Two times on the same line, and the day that changes

Showing two times is useful in many cases: an appointment in another country, an order with the customer's time and the warehouse's. The clearest form is the event's time as the first value, and the user's in parentheses: "9:00 AM Milan (3:00 AM New York)". The design system does not impose an order; the screen decides it, and the rule must be written once.

When the two times fall on different days, the second must be marked. An event at 15:30 UTC on December 13 is at 16:30 in Milan and at 00:30 on the 14th in Tokyo. Does writing "4:30 PM Milan (12:30 AM Tokyo)" make it clear to someone in Tokyo that it is the night between the 13th and the 14th, or the night between the 12th and the 13th? The airline convention solves it: "12:30 AM (+1)", meaning the next day. The day is obtained by comparing `dayInTimeZone` in the two time zones, with `daysBetween`. The `DateText` component does not show the indicator yet: it is an addition to propose, with the indicator's text in the five languages in `messages.ts`.

### "Today", "yesterday", and relative time

"Today" and "yesterday" depend on the time zone. An order created at 23:30 UTC on December 12 is from the 13th for someone in Milan, and from the 12th for someone in New York. The relative time of `formats.ts` compares the days in the user's time zone, not the server's: this is why `relativeTime` uses `dayInTimeZone` with the time zone of the preferences.

### Accessibility

A screen reader reads abbreviations one letter at a time: "GMT-5" becomes "G M T minus five", "CET" becomes "C E T". For a time in the user's time zone the problem does not arise, because the name is not shown. For a time in another place, the long style ("Eastern Standard Time") is easier to listen to than the abbreviation. The `time` element of chapter 12 does not help: the reader reads the text, not the `datetime` attribute. The text is what counts.

## Entering a time

The field where the user types a time is the most delicate point. Writing "09:00" does not say where. The repository does not yet have a component for entering date and time with a time zone, and it must not be built without proposing it: this section describes its contract, that is, what whoever builds it must make it do.

- **The time zone is declared.** It is usually the event's time zone, if there is one, otherwise the user's. The label or the hint says it: "Milan time". A field that does not declare the time zone silently produces a wrong appointment.
- **The value is a local date and time with the time zone.** The field returns `2026-05-10T09:00` with `Europe/Rome`, not an instant: the instant is computed by whoever saves, if needed, with `instantFromLocalTime`.
- **A time that does not exist is flagged.** On March 29 at 02:30 in Milan, the field checks `localTimeStatus` and shows an error: "This time does not exist on March 29 in Milan, because the clock jumps from 2:00 AM to 3:00 AM. Choose another time." Alternatively it moves it with `instantFromShiftedLocalTime`, saying so. The choice must be made once, for the whole product.
- **A repeated time is asked about.** On October 25 at 02:30 there are two instants. The field asks which one ("before or after the clock change?"), or picks the first occurrence by a written rule.
- **A preview in the user's time zone.** If the field's time zone is not the user's, the field shows below the value the corresponding time for them: "For you: 3:00 AM in New York". It is the check that the person typing does at a glance.

The texts of these messages are interface texts, and they follow the rule of chapter 10: a key in `messages.ts`, in English, Italian, German, Spanish, and French, with variables for the time, the day, and the place. The keys are added together with the component.

### The time zone selector

The time zone selector, too, is a component to propose before building it. The repository provides the pieces it needs, and this section says how to put them together.

- **The list.** `availableTimeZones()` returns a little over four hundred names, with the current names in place of the old ones and with `UTC`. It is sorted by name, but a list of four hundred entries is searched, not scrolled: the component to use is the `ComboBox`, which filters as you type.
- **Search by city.** A user searches for "Milan", and in the IANA database there is no Milan: there is `Europe/Rome`, the largest city of the time zone. `Intl` does not help, because `Intl.DisplayNames` has no names for time zones. Search by city needs a table written by the project, with the cities its users really search for and their names in the five languages. It is a product decision, not a design system one.
- **The label of each entry.** The IANA name is for the program; the person needs the time zone name and the current offset: "CT (GMT-6)". `timeZoneName` with the `generic` and `offset` styles produces them. The generic style is not uniform: in `en-US`, `Intl` writes "CT" for Chicago and "Italy Time" for Rome; in Italian it writes "Ora Chicago" for Chicago and "CET" for Rome. For a uniform list the long style is better, or the city name from the project's table.
- **The default value.** It is the browser's time zone, and the selector shows it plainly, not as an empty entry.

The selector is not needed on every screen. It is needed where the user must choose a place for an event. Where the time zone is implicit (the screen of your own calendar) it is not needed, and adding it confuses.

## Filters, grouping, and due dates

"Today's orders": whose today? For a manager in Milan, today's orders are those created between midnight in Milan and the next midnight. For a warehouse in New York, they are a different range of UTC instants, of 24 hours, or of 23 or 25 on the day of the clock change.

The rule is to translate the day of the time zone into a range of instants, and send the server the range, not the day:

```ts
const { from, to } = dayRangeInTimeZone('2026-12-13', 'Europe/Rome')
// from: "2026-12-12T23:00:00.000Z", to: "2026-12-13T23:00:00.000Z"
// filter on the server: created >= from AND created < to
```

The server does not need to know the user's time zone. It receives two instants, makes two comparisons, and the result is correct even on days of 23 and 25 hours. The same holds for daily totals: a report shared between Milan and New York groups by day in the report's time zone, written in the title ("Orders by day, Rome time"), not in the server's. A grouping done by the database with the date function must be done in the right time zone: in PostgreSQL `date(created AT TIME ZONE 'Europe/Rome')`, not `date(created)`, which uses the session time zone.

Due dates are the same problem seen from the other side. "By December 31" is a calendar day, but the question "is it still on time?" concerns an instant. The due date is saved as a day plus the time zone that governs it, that of the company or the body that sets it, and the check is done with the range: everything that arrives before `dayRangeInTimeZone('2026-12-31', 'Europe/Rome').to`, that is, before 23:00 UTC on the 31st, is on time. A user in New York who submits at 20:00 on December 31, their time, is late: in Rome it is 2:00 on January 1. The screen must tell them beforehand: "Due December 31 at midnight, Rome time (6:00 PM for you)".

## Durations and clock

Two operations look alike and are not the same thing.

- **A duration** is an amount of time: "in two hours", "the session expires after 30 minutes", the countdown of an auction. It is computed on instants, in milliseconds, and does not depend on the time zone. Two hours are always two hours, even on the night of the clock change.
- **A calendar step** is a move of the local clock: "tomorrow at 9", "next Monday", "in a month". It is computed on local time, with the time zone, and the real duration changes: from Saturday to Sunday, on March 29, 23 hours pass.

The error comes from using the first for the second: "tomorrow" as 24 hours, "next week" as 7 × 24 hours. `npm run check:dates` looks for the day written in milliseconds (`86_400_000`, `24 * 60 * 60 * 1000`) and reports it; an hour in milliseconds is still allowed, because "in two hours" is a true duration.

The countdown is a duration, but its finish line often is not. "The offer expires at midnight" is midnight where? The finish line is computed once, with the right time zone, as an instant; then the countdown is the difference between two instants.

## Scheduled jobs and reminders

A job scheduled every night at 02:30 Rome time does not run on March 29, because 02:30 does not exist, and on October 25 it may run twice. What the scheduler does depends on the implementation: some recover the skipped run, others do not; some avoid the double run, others do not. The rules that hold up are two. Technical jobs (backups, cleanups, synchronizations) are scheduled in UTC, which has no clock changes. Jobs tied to the day of a place (the 8:00 summary for the Milan team) are scheduled in the place's time zone, outside the window in which the European clock changes fall. In Europe (European Union and United Kingdom) the clock changes at 01:00 UTC in all countries together, that is, between 01:00 (London, Lisbon) and 04:00 (Helsinki, Athens) local time: on March 29, 2026, London went from 01 to 02, Rome from 02 to 03, Helsinki from 03 to 04. If a job must stay in that window, its time is checked with `localTimeStatus`, which tells whether it exists, repeats, or is missing.

A reminder for a user is computed as an instant, at the moment it is set, starting from the event's local time and its time zone: the 9:00 Milan meeting with a reminder 15 minutes before is an instant, 06:45 UTC in summer. If the event recurs, the reminder is recomputed for each occurrence from `nextOccurrences`, not shifted by a week in milliseconds.

## Exporting and sharing

A time that leaves the application loses its context, and must be written so that whoever receives it understands it.

- **Calendar invitations.** An `.ics` file (RFC 5545) writes the time with its time zone, `DTSTART;TZID=Europe/Rome:20260510T090000`, and includes the definition of the time zone (`VTIMEZONE`). This way the calendar of the person receiving the invitation, in New York, shows 3:00 and keeps showing the right time even if the clock change falls between the sending and the meeting. An invitation written in UTC works for a single event, but for a recurrence it reproduces the problem of the list of instants.
- **CSV and Excel.** A spreadsheet does not know time zones: a cell with `2026-12-13 09:00` is a clock, with no place. For a file meant for a program, you export instants in ISO with the `Z`. For a file meant for a person, you export times in a single time zone, written in the column header: "Created (Rome time)". A column with times from different time zones, without saying so, is unreadable.
- **Texts to copy.** A time copied into a message ("let's talk at 9") does not carry the time zone with it. Where the interface offers a "Copy" button, the copied text includes the time zone name, even if it is not on screen.

## Server-side rendering

The repository builds an application that runs in the browser. Many React applications, however, produce the first version of the page on the server, and then the browser "hydrates" it, that is, connects the code to the text already there. If the server shows the time in its time zone and the browser in the user's, the text differs, and React reports a hydration error, or replaces the text with a visible jump.

The server does not know the browser's time zone: the first request does not contain it. There are three solutions. The time zone is a preference saved in the profile, and the server knows it. Or the browser sends it in a cookie, from the second request on. Or times are shown only after hydration, with a placeholder before. The `DateText` component is ready for the first solution: it reads the time zone from `FormatProvider`, which receives the same value on the server and in the browser.

## The tool

The repository uses `Intl` and its own functions in `src/date/timezones.ts`. `Intl` already does the hard part: it knows the time zone database, the offset for every instant, the time zone names in each language, and the daylight saving time of each region. It does not do the domain part: computing a local time from its time zone in a reversible way, telling whether it is nonexistent or repeated, moving forward a day without losing the time. For that you need the functions of this chapter.

| Function | What it does |
| --- | --- |
| `browserTimeZone()` | The computer's time zone, with the current name |
| `canonicalTimeZone(text)`, `isValidTimeZone(name)` | The name under which the time zone is saved, and whether a name already is |
| `availableTimeZones()` | The list of the runtime's time zones, for a selector |
| `offsetOf(instant, timeZone)` | The offset at an instant, such as `+01:00` |
| `dateAndTimeInTimeZone(instant, timeZone)`, `dayInTimeZone` | The clock of a place at an instant, and its day |
| `localTimeStatus(localTime, timeZone)` | Whether a local time is normal, nonexistent, or repeated |
| `instantFromLocalTime`, `instantFromShiftedLocalTime` | From a local time to the instant: with `null` or with the calendar shift |
| `dayRangeInTimeZone(date, timeZone)` | Where a day starts and ends, for filters |
| `sameTimeTomorrow(instant, timeZone)` | The next day, at the same local time |
| `nextOccurrences(rule, from, count)` | The instants of a weekly recurrence |

*Table 13.2: the functions of `timezones.ts`.*

There is a single technique, and it is worth knowing. To know the clock of a place at an instant, you ask `Intl` to write the numeric parts (year, month, day, hours, minutes, seconds) in that time zone, and from the difference with UTC you derive the offset. The reverse path, from the clock to the instant, tries the offsets of the day before and the day after, and keeps those that match: none if the time does not exist, two if it repeats. The formatter that reads the parts is created once per time zone and kept in memory: creating one for each conversion costs more than the conversion itself, and a table of a thousand rows would ask for a thousand.

### Why custom functions

Chapter 12 had written that its functions do not cover time zones, and that when the project needed them the way would be a library or `Temporal`. This chapter takes another road, and the choice needs explaining.

`Temporal.ZonedDateTime` is the standard solution: an object that carries the time zone with it, with correct calendar arithmetic and the RFC 9557 format. But Node 22, the repository's minimum version, does not have it (`typeof Temporal` is `undefined`), and in browsers support arrived at different times: Chrome 144, Firefox 139, Safari 27.3, and Node from 26 (verified in December 2026 on MDN data). A library (`Luxon`, or `date-fns` with its time zone module) solves everything, but it is a new dependency, and rule 7 of `CLAUDE.md` requires the user's confirmation.

The functions of `timezones.ts` are few, they rely on the `Intl` database and do not copy it, and the tests pin down the hard cases. It is a solution that holds up for this repository. When `Temporal` is available where needed, the functions of `timezones.ts` will remain the facade and only their insides will change: whoever uses the design system does not change any code. If the cases grow (recurrences with exceptions, shared calendars, historical time zones), the choice is made again with the user.

A warning about the rule: the design system never computes a fixed offset. In the code you will not find `'+01:00'` written by hand, nor `getTimezoneOffset`, nor a day in milliseconds outside `iso.ts` and `timezones.ts` (which use it for UTC arithmetic and to search for offsets), and `npm run check:dates` reports all three. The check looks for recognizable forms in the text: a `+ 3600000` hidden in a variable escapes it, and there review and tests are needed. The offset is asked of the time zone for the instant you need.

## The Orders screen

The Orders screen of chapter 15 shows the order date, which is a calendar day (`IsoDate`) and has no time zone. When the screen also has the date and time of creation, that value will be an instant. Its column will show the time in the user's time zone, with the `DateText` component, and the time zone written once in the header:

```tsx
<DateText kind="instant" value={order.created} style="short" />
```

The order detail will need a second line: the customer's time, in the customer's time zone, with the time zone name. It serves the staff who answer the phone: "they ordered at 23:40 from London". The line will use `timeZone={order.customerTimeZone}` and `withTimeZone`. The customer's time zone is part of the order's data, saved next to the instant, because the staff's browser time zone does not tell it. The "Today's orders" filter sends the server the range of `dayRangeInTimeZone` in the user's time zone, and the CSV export writes the instant in UTC for programs, or Rome time with the time zone in the header for people.

This is the point where chapter 12 and chapter 13 meet. The invoice date is a day (`kind: 'day'`), the creation time is an instant, the delivery time agreed with the customer is a local time with its time zone. The component distinguishes them by kind, and the reader sees the difference.

## In the catalog and in the tests

The most useful tool for time zones is the Storybook catalog, which now has a Time zone selector next to Language and Format. Changing it renders every date and time story in the chosen time zone, without touching the code. The `Components/DateText` story shows the same instant in the chosen time zone, in New York's, and with the time zone name; the stories of the day and of the local date and time do not change, because they have no time zone.

Tests, however, must be done in code, not by eye. The file `src/date/timezones.test.mjs` runs with `npm run check:timezones` and covers the cases that break:

- the same instant read in three time zones, with the day that changes;
- the offset that changes between December and July;
- time zone names: offsets and abbreviations rejected, capitalization and old names fixed;
- the nonexistent time and the repeated time of March 29 and October 25, 2026;
- days of 23 and 25 hours;
- the recurrence that stays at 9:00 local time across the clock change, and the invalid rule rejected;
- the difference between "tomorrow at the same time" and "in 24 hours", with seconds kept;
- the time zones of the rest of the world: India and Nepal, Lord Howe, Sydney, São Paulo in 2018, Samoa in 2011, Morocco.

The most important test is the one that fixes the time zone. A test that passes in Milan and fails in New York is not a test: it is a habit. This is why the tests pass the time zone explicitly, and do not rely on the machine's. In addition, the last test repeats the conversions with the machine's time zone changed five times (Rome, Los Angeles, Kiritimati, Kolkata, and UTC), with the same method as chapter 12: it assigns `process.env.TZ`, which Node rereads immediately. `formats.test.mjs` also has its time zone tests: the same instant in two time zones with two different formatters, the four styles of the name, and the trap of the calendar day shown in the time zone of the preferences.

That trap deserves two lines. `dateFromIsoDate` builds midnight of the day in the computer's time zone. If you show it in the New York time zone from a computer in Rome, midnight on the 13th becomes 18:00 on the 12th, and the due date moves by a day. This is why the `DateText` component shows days and local dates and times in the browser's time zone, and uses the time zone of the preferences only for instants.

## Rules for AI

An AI assistant that writes code with dates and times repeats the same errors: it uses `new Date()` and `getHours()`, adds 24 hours, writes `+01:00`, saves a time zone as "CET". The repository's rules make the expected behavior explicit. They are in `CLAUDE.md`, in the section "Time zones (chapter 13)", and they are these:

- instants are saved in UTC; local time is saved only with its time zone, for future events in a place;
- the time zone is saved as an IANA name in the form of `canonicalTimeZone`, never as an offset or an abbreviation;
- a time in another place is shown with the time zone name (`withTimeZone`); a time in the user's time zone declares the time zone once, in the label of the column or field;
- no calculations with fixed offsets, with `getTimezoneOffset`, or with a day in milliseconds: use `offsetOf`, `instantFromLocalTime`, and the other functions of `timezones.ts`;
- the server time is never shown to the user;
- "tomorrow at the same time" uses `sameTimeTomorrow`, never a sum of 24 hours;
- a nonexistent or repeated time is recognized with `localTimeStatus` and handled with a written choice;
- a filter on a day sends the server the range of `dayRangeInTimeZone`.

The example prompt is a screen with appointments between offices in different time zones. The text is in `ai/example-prompts.md`: it asks the assistant to use the event's time zone for the time, the user's for the reminder, to flag the times that do not exist on the day of the clock change, and to stop and propose before creating a field or a time zone selector.

## The repository after this chapter

The version of chapter 13 is in `design-system/chapter-13/`. It starts from chapter 12 and adds:

- `src/date/timezones.ts`: the time zone functions, with the table of renamed zones and the formatters kept in memory per time zone, with no new dependencies.
- `src/date/timezones.test.mjs`: the time zone tests, including those of the rest of the world and the runs with the machine's time zone changed; the command `npm run check:timezones`, added to `npm run check`.
- In `src/i18n/formats.ts`: the time zone among the preferences, the `timeZone` parameter of `date`, `time`, and `dateTime`, and `timeZoneName` with its four styles. `formats.ts` and `timezones.ts` are the only files that call `Intl` for the time.
- In `src/ui/DateText.tsx`: the `timeZone` and `withTimeZone` properties for the instant; the day and the local date and time stay in the browser's time zone.
- In `src/date/check-dates.mjs`: the rules on `getTimezoneOffset`, on offsets written by hand, and on the day in milliseconds.
- The Time zone selector in the Storybook toolbar and the stories of the `DateText` component with the time zone.

Compared with chapter 12, what changes is the way an instant is shown and the functions that convert it; the theme and the existing components stay the same. Versions 14 and 15 start from this one: the themes and the Orders screen already find formats, dates, and time zones.

## Try it

To verify that the chapter works, you do four tests.

1. From the `design-system/chapter-13/` folder, run `npm run check:timezones`. All 25 tests must pass.
2. Open Storybook with `npm run storybook`, choose the story `Components/DateText/Instant` and the time zone "Milan (Europe/Rome)": the 9:30 UTC order reads 10:30 AM. Then choose "New York (America/New_York)": for the same instant the time moves to 4:30 AM. The `Day` story, instead, does not change.
3. Set the operating system's time zone to `Europe/Rome`, then to `America/New_York`, and reopen the instant story with a time zone chosen in the toolbar. The result must stay that of the chosen time zone, not that of the system. With "Browser time zone", instead, it follows the system, and that is correct.
4. Call `localTimeStatus('2026-03-29T02:30', 'Europe/Rome')` and then `instantFromShiftedLocalTime` with the same value: the first must say `nonexistent`, the second must return `2026-03-29T01:30:00.000Z`. A field that accepts a local time must do the same check before saving it. To call the two functions from the terminal, in the `design-system/chapter-13/` folder:

   ```bash
   node -e "import('./src/date/timezones.ts').then((m) => console.log(m.localTimeStatus('2026-03-29T02:30', 'Europe/Rome'), m.instantFromShiftedLocalTime('2026-03-29T02:30', 'Europe/Rome')))"
   ```

## Frequently asked questions

**Why not save everything in the user's local time?** Because the user changes time zone (travel, relocation) and the data would keep the wrong label. An instant in UTC means the same for everyone; a local time means something only with its time zone.

**Is the offset really not enough?** It is enough for an instant, not for a place. To know the time in Milan six months from now, you need to know that Milan is `Europe/Rome`, that is, the rule, not today's offset.

**Then why not save the instant with its offset, like `2026-12-13T09:00:00+01:00`?** Because the offset does not tell the place: `+01:00` is Rome, Paris, and Lagos, and only two of the three change time in March. For a past instant the offset adds nothing to UTC; for a future event it is not enough. If the place is needed, the time zone is saved in a separate field.

**Doesn't the browser already have everything?** It has the computer's clock and the system time zone. The system time zone is not the customer's, and there is nothing about the customer in the staff's browser. The design system reads the browser's time zone as the default, and lets users choose others.

**How reliable is `Intl` for daylight saving time?** As reliable as the database of the runtime that runs it. An old version of the engine can have outdated rules; the update comes with the system or the browser. This is why the repository's tests pin dates in 2026, and why for a future event you save the local time with the time zone: an old database gets a calculation wrong, not the data.

**What about leap seconds?** The design system ignores them, like `Date`, which counts every day as 86,400 seconds. For a business application the error is at most one second, and it is not visible. The General Conference on Weights and Measures (CGPM) decided in 2022 to stop adding them by 2035.

**Is a time zone selector needed on every screen?** No. It is needed where the user must choose a place for an event. Where the time zone is implicit (the screen of your own calendar) it is not needed, and adding it confuses.

**What happens if the European Union abolishes daylight saving time?** The debate has been going on for years. If it happens, the database will publish the new rules, and data saved the way this chapter asks will stay correct: past instants do not change, future events are local times with the time zone, and recurrences are rules. The only data to recompute are the derived columns.

## Summary

- An instant is saved in UTC and shown in the time zone of the viewer or in that of the event's place.
- The offset is the value of an instant; the time zone is the rule of the place, and it is saved as an IANA name in the form of `canonicalTimeZone`.
- Daylight saving time creates times that do not exist and times that repeat, and days of 23 and 25 hours; around the world there are also half-hour offsets, changes at midnight, and skipped days. They must be handled with dedicated functions, not with sums of milliseconds.
- Future events are saved as local time with the time zone, recurring appointments as a rule, and calendar days are not converted.
- Filters and due dates translate a day into a range of instants in the right time zone.
- The code in `src/date/timezones.ts`, the formatters of `formats.ts`, and the `DateText` component give the chapter its shape; the tests in `src/date/timezones.test.mjs` pin down its cases, in several time zones.

## Common mistakes

- **The server time.** `new Date(order.created).getHours()` returns the time of the time zone where the code runs, not the user's. The rule is to use `DateText` with `kind: 'instant'`.
- **The fixed offset.** Saving `+01:00` for a place is wrong from late March to late October. Saving the time zone `Europe/Rome` is correct.
- **The abbreviation as a time zone.** "CET" or "EST" in the data do not tell the place and do not tell when the time changes. The time zone is saved as an IANA name, passed through `canonicalTimeZone`.
- **The 24 hours.** Adding a day in milliseconds to an instant is wrong on the days of the clock change. Use `sameTimeTomorrow`, or `addDays` on the calendar day.
- **The implicit time zone.** A field that accepts "09:00" without saying which place the time belongs to silently produces wrong appointments. Declaring it in the label is the first thing to do.
- **The calendar day in the wrong time zone.** A due date shown in the time zone of the preferences, instead of as a day, moves by a day for anyone who chose a time zone to the west.
- **Tests in your own time zone.** A test that passes only on the computer of whoever wrote it proves nothing. The time zone must be passed explicitly, and the tests are repeated with the machine's time zone changed.
- **The filter on the UTC day.** Filtering "today" with `new Date().toISOString().slice(0, 10)` uses the UTC day. The correct filter is the range of `dayRangeInTimeZone`.
- **The recurrence as a UTC list.** Saving the instants of every Monday as UTC fixes a year's schedule and shifts it by an hour twice a year. Save the rule.
- **The future event as an instant.** An appointment a year from now saved only in UTC moves if the country changes its rules. Save the local time and the time zone.
- **The nightly job at 02:30.** On the days of the clock change it does not run, or runs twice. Technical jobs are scheduled in UTC.

## Review questions

- The same instant read from three time zones shows three different times, and the value does not change.
- The time zones in the data are IANA names in the form of `canonicalTimeZone`: no offsets and no abbreviations.
- The nonexistent time of March 29 and the repeated one of October 25 are recognized, and the choice is written in the code.
- The day of the clock change lasts 23 or 25 hours, and "tomorrow at the same time" is not "in 24 hours".
- A recurring appointment stays at the same local time across the clock change.
- A calendar day does not change with the time zone chosen in the preferences.
- No offsets written by hand, `getTimezoneOffset`, or day in milliseconds appear in the code outside `iso.ts` and `timezones.ts`: `npm run check:dates` confirms it.
- `npm run check` in the `design-system/chapter-13/` folder finishes without errors.

## Exercise

A company with offices in Milan, London, and New York organizes a recurring meeting every Tuesday at 15:00 Milan time. The first is on March 17, 2026. Write the rule, compute with `nextOccurrences` the first three dates in UTC, and check that the third, March 31, is 13:00 UTC: there daylight saving time is already in effect and the rule stays at 15:00 in Milan.

Then decide which time to write in the invitation for New York. Between March 8 and 29, 2026, New York is already on daylight saving time and Milan is not: the meeting at 15:00 in Milan is at 10:00 in New York. The rest of the year it is at 9:00, except the week between the end of October and the beginning of November, when Milan goes back to standard time and New York not yet: there it is at 10:00 again. Whoever writes the invitation has two choices: set the Milan time and let New York read its own, or write both times. Which of the two do you choose, and why? And how would you write the `.ics` file so that the New York calendar follows these shifts on its own?

Finally, add Sydney to the list of offices. What time is the meeting for Sydney on March 31, and what time on April 7? Why does it change, if in Milan the clock did not move between the two dates?

## Chapter sources

Addresses checked in December 2026. The complete list, with the chapters that use each source, is in Appendix D.

- *ISO 8601-1:2019* (ISO, 2019), with amendment Amd 1:2022: page in the ISO catalog, `https://www.iso.org/standard/70907.html`, and page of the ISO/TC 154 committee, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *RFC 9557, Date and Time on the Internet: Timestamps with Additional Information* (IETF, 2024), `https://www.rfc-editor.org/rfc/rfc9557`.
- *Time Zones* (IANA), page of the tz database, `https://www.iana.org/time-zones`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
- *Temporal documentation* (TC39), `https://tc39.es/proposal-temporal/docs/`, and support in browsers and in Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
