<!--
Level: intermediate
Dependencies: chapter 10
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 11: formats and user preferences

**Level: intermediate.** By the end of this chapter, you will know how to separate the language from the format, collect the user's preferences, and format and read numbers, amounts, and dates according to the region.

Chapter 10 tied everything to the language: once a language was chosen, dates, numbers, and currencies followed that language too. In enterprise applications that is not enough. Someone who works in English from Milan wants the texts in English, but dates with the day before the month, the decimal comma, and 24-hour time. Someone who works in Italian in New York wants the opposite. This chapter separates the language from the format, collects the user's preferences in a single place, and brings into the design system the functions that format data and those that read what the user types.

Design system version: `design-system/chapter-11/`.

![Two separate choices, language and format, entering the same screen: the language decides the texts, the format decides numbers, dates, and times](images/11-01-language-and-format-two-choices.svg)

*Figure 11.1: the language decides the texts, the format decides numbers, dates, and times; the data stays in neutral form.*

## Language and format are two choices

The language decides the words: "Open orders", "Amount", "Date". The format decides how the data is written: the decimal separator, the thousands separator, the order of day and month, 12-hour or 24-hour time, the currency symbol and its position. They are two different decisions, and often made by different people.

The most common case is a person who works in one language and lives in another country. A Swiss consultant who reads the application in English, but wants numbers written the way they are written in Zurich. An employee in Vienna who uses the application in German and wants dates in the Austrian format. The second case is the company: a group that imposes a single format on all its employees, even when the language changes from one branch to another.

In chapter 10 this was not possible. A single value, `Language`, drove texts and formats together: choosing English meant American dates, and there was no way to keep English with Italian dates. The design system now has two separate contexts:

- `LanguageProvider` decides the texts, taken from the dictionaries in `src/i18n/messages.ts`;
- `FormatProvider` decides region, hours, currency, and first day of the week, with the values in `src/i18n/formats.ts`.

Who decides what, in short:

| What | Decided by |
| --- | --- |
| texts and plurals | the language |
| the number inside a plural ("12,345 orders") | the format: with a `FormatProvider`, `plural` writes the number with the user's region |
| numbers, amounts, dates, month names, relative time, sorting | the region |
| 12-hour or 24-hour time, currency, first day of the week | the preference, with the region as the default |
| time zone | the preference, only for instants (chapter 13) |

*Table 11.1: what the language, the region, and the preference decide.*

The table brings out a surprising case: a page in English with the `it-IT` format shows relative time in Italian, "ieri" (yesterday), because relative time belongs to the region, and the region carries a language with it. The next section explains why.

The value of `region` is a language code in the BCP 47 format, the same one Intl receives: a language and a country. `en-US` is the English of the United States, `en-GB` that of the United Kingdom, `it-IT` the Italian of Italy, `it-CH` that of Switzerland, `de-AT` the German of Austria. The book calls it "region" because here it serves only the formats, but it also contains a language, and the next section explains why that matters. The repository supports six regions (`en-US`, `en-GB`, `it-IT`, `de-DE`, `es-ES`, `fr-FR`), and the list is in `regions`. Adding one means adding the entry and its default value, not rewriting the components.

### The format carries a language

Separating language and format has a cost that is worth declaring right away. With the English language and the `it-IT` format, the date in the `medium` style is `13 dic 2026`: the abbreviated month is in Italian, inside a page in English. This happens because the name of the month is part of the format, not of the text, and Intl takes it from the language of the region code.

There are three ways to handle the problem, and none is perfect:

- **Accept it.** Whoever chooses an Italian format usually also reads Italian, and `dic` does not confuse them. It is the repository's choice.
- **Use the numeric styles when the two languages differ.** `13/12/2026` has no words, and so it has no language. It costs the readability of the month in letters, which is the reason `medium` is the default.
- **Compose a code with the language of the texts and the country of the format**, such as `en-IT`. Intl accepts it, but the result depends on the data the browser knows for that combination: in Node, `en-IT` writes `13 Dec 2026` but also `€1,234.50`, with the English separators. The Italian number format is lost, and that is exactly what the user had asked for.

For this reason the preference stays a whole code, and the design system does not try to combine it with the language of the texts. If the product wants the months in the language of the texts, the right approach is the numeric style, chosen by the screen and not by the formatter.

## Where preferences come from

An application learns the user's preferences from three sources, and they must be used in this order:

1. **The user's explicit choice**, made in the preferences screen or in the application's selector. It takes precedence over everything.
2. **The company setting**, when the employee has chosen nothing but the organization imposes a format. The company profile provides it at sign-in.
3. **The browser**, which declares the preferred languages with `navigator.languages` and the code it uses for formats with `Intl.DateTimeFormat().resolvedOptions().locale`. It is the most useful starting point, but it is a guess, and weaker than it looks. In most browsers that code follows the language of the browser's interface, not the regional settings of the operating system: someone with Chrome in English on a Windows PC configured for Italy usually gets `en-US`. A computer in English may belong to a person who wants Italian dates, and the browser does not know it.

The browser's value must then be mapped to a supported region. `navigator.languages` may contain `it-CH`, `en-IE`, or only `pt`, which the repository does not support. The simplest rule is to look for the first supported region with the same language (`it-CH` becomes `it-IT`), and otherwise use the company's default. It is not a perfect rule: a Swiss user will get the Italian thousands dot and not the Swiss apostrophe. That is why the explicit choice stays the first source, and the preferences screen must be easy to find.

The profile saved in the application contains the explicit choice and the company setting. The browser is not saved: it is read every time, because it changes if the user changes computer or system. A case to avoid is saving the browser's region in the profile as if it were a choice: at the first visit from a different computer, the dates change for no visible reason.

For the design system this step matters little, because the component does not know where the value comes from. The code that decides the source lives in the application, and the provider receives the result, as it receives the language.

## The list of preferences

The preferences to offer are few. Every extra preference is a choice the user has to understand, and a panel with twenty options does not get read. In the repository the `Preferences` type has four:

| Preference | Values | Example |
| --- | --- | --- |
| `region` | `en-US`, `en-GB`, `it-IT`, `de-DE`, `es-ES`, `fr-FR` | separators, date order, currency symbol |
| `hourCycle` | `'24'` or `'12'` | 17:05 or 5:05 PM |
| `currency` | ISO 4217 code | `EUR`, `USD`, `GBP` |
| `firstDay` | `'monday'` or `'sunday'` | the first column of the calendar |

*Table 11.2: the user's preferences and their values.*

Hours are a separate preference because they do not always follow the region. An American user who works for a European company may want all the United States formats but 24-hour time, which they already use for shifts or flight times. A user in London may want the opposite, the 12-hour clock they use in speech. The language code can express the same choice with a Unicode extension, such as `en-GB-u-hc-h23` (hours from 0 to 23) or `de-DE-u-fw-mon` (Monday as the first day). The repository uses Intl's `hourCycle` option instead of the extension, because it is more readable in the code. For hours the two forms give the same result: `de-DE-u-hc-h12` and `hourCycle: 'h12'` both write `5 PM`. The `-u-fw-` extension, instead, changes only the first day that `Intl.Locale` returns, because no formatter uses it.

The default value of the currency is not an opinion: it depends on the country where the application is used, not on the language. Someone who works in English from Milan probably needs the euro.

## The design system: a context for preferences

The code of `src/i18n/formats.ts` holds three things together: the `Preferences` type, the `createFormatters` function that builds all the formatters from a set of preferences, and the functions that read what the user types. The provider lives in `src/i18n/index.tsx`, next to `LanguageProvider`:

```tsx
<LanguageProvider language="en">
  <FormatProvider region="it-IT">
    <Orders />
  </FormatProvider>
</LanguageProvider>
```

Here the page is in English, but numbers, amounts, and dates follow Italy. A component that wants to format a piece of data uses `useFormatters()`:

```tsx
function Amount({ value }: { value: number }) {
  return <>{useFormatters().amount(value, 'EUR')}</>;
}
```

The available formatters are `number`, `amount`, `percent`, `compact`, `date`, `time`, `range`, `relativeTime`, and `compare`. They are created once per change of preferences, with `useMemo`, and not for every row of a table: an `Intl.NumberFormat` created for every cell of a thousand rows is a needless expense. The formatters that depend on an argument, such as `amount` with its currency or `number` with its decimals, are created on first use and kept in memory inside `createFormatters`: a table with a thousand amounts in dollars creates a single formatter for the dollar.

The rule is that no component, story, or page calls `Intl` directly. Chapter 10 already had cases like this: `Formats.stories.tsx` called `Intl` with the current language, while `Table.stories.tsx` and `example-app/main.tsx` had scattered `new Intl.NumberFormat('it-IT', …)` calls. The problem is not the result, which was correct for Italian, but that the code hard-coded the format in several places: changing region meant finding them all. The `npm run check:formats` check now looks for four things: the use of `Intl.` outside the formats module, the methods `toLocaleString`, `toLocaleDateString`, and `toLocaleTimeString`, which use Intl behind the scenes, language codes written by hand such as `'it-IT'`, and `localeCompare`, which sorts texts outside the region's comparison. The formats module and the translator (`src/i18n/translator.ts`, for the plural) are the only exceptions, and they are listed in the check; chapter 13 will add the time zones module.

The translator's plural deserves a line. "12,345 open orders" has a text, which follows the language, and a number, which follows the format. That is why the translator leaves `index.tsx` and moves to its own file, `src/i18n/translator.ts`, which receives the language and, if there is one, the region. Inside a `FormatProvider`, `useTranslator()` also reads the region, and `plural` writes the number with it: texts in English with the Italian format give "12.345 open orders". Without a `FormatProvider`, as in chapter 10, the number follows the language. A test in `formats.test.mjs` pins down the three cases.

The design system provides the functions, the application chooses the preferences. The `Table` component does not know whether the user wants American dates: it receives a `Date` value and the formatter from the context. This is the boundary: the design system says how to format, the application says what the user wants.

## Numbers and amounts

The decimal separator and the thousands separator are not the same all over the world. In English you write `1,234.56`, in Italian `1.234,56`, in Swiss German `1'234.56`, and in French `1 234,56`, with a narrow space that does not wrap. Intl knows these rules, and the code must not write them. The rules also change over time: the Swiss apostrophe was typographic (`’`) in earlier versions of the Unicode data, and it has become the keyboard one (`'`). An application that writes the separators by hand falls behind; one that uses Intl updates with the browser.

The surprises are real. In Italian, according to the Unicode data that Intl uses, the thousands separator appears only from 10,000 up: `1120,00 €` but `12.500,00 €`. In German it does not: `1.120,00 €`. And the English of India groups the digits two by two after the first three: `en-IN` writes `12,34,567.5`. It is a rule few people know, and one that whoever writes the separators by hand is sure to get wrong. A test in the repository pins it down (`it.amount(1120)`): not to check Intl, but to notice if it changes one day, as happened with the Swiss apostrophe. The rule also holds for reading: `1234,5` and `1.234,5` are both valid in Italian, and `parseNumber` accepts both.

Fixed decimals are for amounts, not for quantities. The `number(n, decimals)` formatter accepts them; without decimals, Intl shows at most three. The rounding is Intl's, with the half rounded away from zero: `number(2.345, 2)` gives `2,35` in Italian.

Large figures are shortened with compact notation: `compact(1200000)` gives `1.2M` in English and `1,2 Mln` in Italian. It is useful in charts, summary cards, and column headers. It is not used for amounts the user must compare: 1.2M and 1.25M are easily confused.

Percentages are passed as fractions, as Intl does: `percent(0.125)` gives `12.5%` in `en-US`. If you have a value already in percent, that is 12.5, divide it by a hundred first.

### The currency belongs to the data, the format to the user

An amount has two separate properties: the currency, which comes from the data (an order in dollars stays in dollars), and the format, which comes from the user (that dollar is read the way the person looking at it reads it). That is why `amount(value, currency)` takes the currency as an argument, and uses the preference's default currency only if it is missing.

The same amount, 1120 euros, is written `€1,120.00` for a user in the United States or the United Kingdom (with the currency EUR), `1120,00 €` for an Italian user, and `1.120,00 €` for a German one. The numeric value does not change, and in the database it stays `1120` with the currency `EUR`. No saved data contains the formatted text.

Several currencies in the same table are a normal case: a column with orders in euros and in dollars. Every row carries its own currency, and the formatter uses it. The total per currency must be computed per currency, not by adding euros and dollars together.

### Not all currencies have two decimals

It is easy to think that an amount always has two decimals. It does not: the Japanese yen has none, the Kuwaiti dinar has three. With the region `en-US`, `amount(1500, 'JPY')` writes `¥1,500` and `amount(1500, 'KWD')` writes `KWD 1,500.000`, because Intl knows the decimals of every currency. That is why `amount` does not accept a number of decimals: a `toFixed(2)` or a `number(n, 2)` used for an amount is wrong as soon as the currency changes.

The same goes for the symbol. In Italian an amount in dollars is written `38,50 USD`, not `$38,50`: the `$` symbol is used by many currencies (US, Canadian, and Australian dollars), and Intl shows it only where there is no ambiguity. For an American user an amount in Canadian dollars is `CA$38.50`. There is nothing to fix: it is the rule that avoids confusing two different currencies with the same sign.

### Calculations on amounts

The format solves the writing, not the calculations. In JavaScript `0.1 + 0.2` is `0.30000000000000004`: `amount` writes it in euros as `€0.30`, and the defect disappears from the screen, but it stays in the data. Added up a thousand times, or compared with `===`, it produces a one-cent difference nobody can explain.

The design system's rule is simple: the design system shows amounts, it does not compute them. Totals, discounts, and taxes are computed on the server, or in the application with amounts in minor units (cents, as integers) or with a decimal library. This choice belongs to the product, and the chapter only points it out: the formatter receives a number that is already right.

### Negative amounts

A negative amount has two common forms: with the minus sign (`-$38.50`) and, in accounting documents, in parentheses (`($38.50)`). Intl knows both, with the option `currencySign: 'accounting'`. The repository uses only the minus sign, which reads in every language; the accounting form is added if a product asks for it, as an option of `amount`, not as a formatter written by hand in a page. Some regions, such as Sweden and Norway, write the typographic minus (`−`, a different character from the hyphen): one more reason not to compare the first character of an amount by hand to find out whether it is negative.

### In a table

A number in a table is aligned to the right, with fixed-width digits, because the column is read from top to bottom and the separators must fall one under the other. The repository already does this: the column with `align: 'end'` adds the class `table__cell--num`, which uses tabular figures. A negative number must stay readable even without color: the minus sign is there, and it is the one Intl writes.

Sorting is a separate case, and the section on sorting covers it.

## Dates and times on display

A date can be written in three styles, and each has its use. In the repository they are `short`, `medium`, and `long`:

- `short`, like `12/13/26`: for dense tables, where space is tight. But it is also the most ambiguous format.
- `medium`, like `Dec 13, 2026`: the default. There is no doubt about day and month, and it fits in a column.
- `long`, like `December 13, 2026`: for a detail panel, a letter, a title.

The short format is the one that produces the most errors, and it is the reason `03/04/2026` is not read the same way everywhere: for an American it is March 4, for an Italian April 3. No table should leave the reader guessing. If space is tight, the month in letters is shorter than it seems: `Dec 13` against `12/13`, with only one character more.

Times follow the same logic. `time(d)` writes `17:05` in 24-hour time and `5:05 PM` in 12-hour time, and adds seconds only when they are needed: in a log or a deadline. In a normal interface seconds are noise. In 24-hour time the hour always has two digits (`09:05`), in 12-hour time it does not (`9:05 AM`): these are the habits of those who use one form or the other, and the function follows them. Beware of AM and PM: with 12-hour time, readers may not know that half past midnight is `12:30 AM`. For a deadline at midnight the safest choice is to avoid the time and write the day: "by the end of December 13", not "by 12:00 AM on the 14th".

### Relative time

"Yesterday", "tomorrow", "in 3 days" are more readable than a date for recent things: a notification, the last sign-in, an expected delivery. `relativeTime(d, reference)` produces them with `Intl.RelativeTimeFormat`, using calendar days and not exact hours: yesterday's notification at 11:50 PM is "yesterday" even at 12:10 AM today, and not "in 0 days".

From seven days on, the function returns the complete date. It is a deliberate choice: "in 40 days" forces the reader to do the math, and the date says right away which day it is. The limit is written in the code of `relativeTime` (beyond six days, the date), and it is changed there if the product has different needs. With the option `numeric: 'auto'`, some languages also have a name for two days: Italian writes "dopodomani" and German "übermorgen" (the day after tomorrow). English has no such word in Intl: `en-US` writes "in 2 days" and "2 days ago".

Relative time has a problem the date format does not have: it changes on its own. A page opened at 10 AM says "today" and at 6 PM it still says "today", but the next day that same notification says "yesterday" only if the page is redrawn. For screens that stay open for a long time, relative time must be recomputed at intervals, or accompanied by the exact date on hover.

### Ranges

A range is written in compact form: "Dec 3 – 5, 2026" instead of "Dec 3, 2026 – Dec 5, 2026". `range(from, to)` uses Intl's `formatRange`, which also knows when the two ends fall in the same month or the same year. A range that crosses the year stays complete: "Dec 28, 2026 – Jan 3, 2027". The form changes a lot from one region to another: in British English the same December range is "3 – 5 Dec 2026", in German "03.–05.12.2026". It is a case where writing it by hand almost always leads to an error.

### The first day of the week

In calendars the first day changes with the region: in most of Europe (for example Italy and Germany) it is Monday, in the United States Sunday. The repository keeps it in the `firstDay` preference, and the formatters' `firstDay` returns the Intl number (1 for Monday, 7 for Sunday), ready for a calendar component. The design system does not have a calendar yet: when it has one, the component will use this value and will not decide on its own. The defaults of `preferencesFor` are written by hand for the six regions. The standard exposes them with the `getWeekInfo()` method of `Intl.Locale`, from Chrome 130, Firefox 153, Safari 17, and Node 24; Node 22 only has the old `weekInfo` property (verified in December 2026 on the MDN data and on Node 22.23). If you read it today, try both: `locale.getWeekInfo?.() ?? locale.weekInfo`. For six regions the value written in the code is safer, and the test holds it in place. Watch out for a difference in numbering: Intl and `firstDay` count like ISO, 1 for Monday and 7 for Sunday; `src/date/iso.ts` counts like JavaScript's `getDay()`, 0 for Sunday. From ISO to `getDay()` you go with `n % 7`, the other way with `n === 0 ? 7 : n`.

## Reading what the user types

The reverse problem is harder. One user types `1.234,5` and another `1,234.5`: they are the same number, written according to two different conventions. The code that receives them must know which convention the writer uses, because the same string can mean two different things.

The correct way is to interpret the text according to the user's format, and then save the result in neutral form: a number with the decimal point, `1234.5`, which the database and the APIs read without ambiguity. The format is never saved in the data.

`parseNumber(text, region)` does this. It derives the separators from Intl (`separatorsFor`), and checks that the text has the right shape: a thousands group must have exactly three digits, and the decimal must be the region's. Spaces, the currency symbol, and the typographic minus are allowed, because a number pasted from a spreadsheet carries them along. The result is this:

| Text | Region | Result |
| --- | --- | --- |
| `1.234,5` | `it-IT` | `1234.5` |
| `1,234.5` | `en-US` | `1234.5` |
| `1,234.5` | `it-IT` | `null`: it is not a number in Italian |
| `1.234,5` | `en-US` | `null`: the group `,` must come before the decimal `.` |
| `1.5` | `it-IT` | `null`: in Italian the dot is a thousands group, and `1.5` does not have three digits in it |
| `1.234,50 €` | `it-IT` | `1234.5`: the currency symbol is ignored |
| `1.234` | `it-IT` | `1234` |
| `1.234` | `en-US` | `1.234`: the same text, a number a thousand times smaller |

*Table 11.3: how `parseNumber` interprets a text based on the region.*

The case of `1.5` is the most important. An Italian who writes `1.5` probably means a decimal value, but the system cannot know whether they mean one and a half or fifteen. The repository's choice is to reject the text and show a message, not to guess. An application that guesses produces wrong amounts without anyone noticing.

The last two rows show the limit of this defense. `1.234` is a valid number both in Italian and in English, and it means two different things: 1234 for an Italian, a little more than one for an American. The text has the right shape in both regions, and no rule on the shape can reject it. It really happens, for example when a user with the `en-US` format pastes a number copied from an Italian document.

The defense, in this case, is in the interface: the field shows the value read, rewritten in the user's format, as soon as the user leaves the field. Someone with the `en-US` format who pastes `1.234` into an amount field, thinking of one thousand two hundred thirty-four dollars, sees `1.23` appear: the difference gets noticed. For large amounts or for operations that cannot be undone, the confirmation sums up the value in words or with the currency, before saving it.

### Pasted text and different digits

A typed number and a pasted number are not the same thing. Whoever copies from a spreadsheet brings along non-breaking spaces, sometimes an apostrophe as the thousands separator, the typographic minus sign, or the currency symbol. `parseNumber` removes spaces of every kind, the symbol, and the typographic minus; not the apostrophe, because none of the six regions uses it. With a Swiss region it would have to be added, and Intl would say so through `separatorsFor`.

Not all regions write Latin digits. In Egyptian Arabic `1234.5` is written `١٬٢٣٤٫٥`, with different digits and separators. The repository does not support regions with non-Latin digits, and `parseNumber` would reject them. If the product adds them, reading must convert the digits before checking the shape; for writing, Intl already handles them, and a code such as `ar-EG-u-nu-latn` asks for Latin digits for those who prefer them. Chapter 10 covered right-to-left languages; digits are a different problem, and an application can have one without the other.

![The same text read according to the region: 1.234,5 in Italian is 1234.5; 1,234.5 in English is the same number; 1,234.5 in Italian is rejected with a message](images/11-02-parse-number-two-regions.svg)

*Figure 11.2: the same text read according to the user's region: a valid number, the same number, or an error.*

Typed dates follow the same rule. `parseDate(text, region)` accepts `dd/mm/yyyy` with a dot, slash, hyphen, or space, and derives the order of day and month from Intl: `03/04/2026` is April 3 in `it-IT` and March 4 in `en-US`. A date that does not exist, such as `02/31/2026` in `en-US`, returns `null`: it does not become March 3, as `new Date()` would do with a wrong text.

`parseDate` returns a `Date` at local midnight, and this is where the most common error with dates comes from: saving it with `toISOString()`. In Italy midnight on December 13 is 11 PM on December 12 in UTC, and `toISOString()` writes `2026-12-12T23:00:00.000Z`: the saved day is the day before. It happens east of Greenwich, so an American reader does not see it on their own computer; there the error shows up elsewhere, with `new Date('YYYY-MM-DD')` (chapter 12). Chapter 12 covers the neutral form of dates and the functions that go from a `Date` to a calendar date; here it is enough to know that `parseDate` produces a value to show or to convert, not a string to save.

The accepted format is deliberately strict. The repository does not read a two-digit year (`12/13/26`), nor "April 3, 2026", nor "yesterday", nor even the ISO date `2026-12-13` typed by hand: for those you need a date picker, which is a component to propose, not to invent in the page. The limit must be written in the error message, with an example in the user's format: "Write the date like this: 12/13/2026."

### The number input

The `<input type="number">` field looks like the solution, but it is not, for this problem. The format it accepts depends on the browser and on the browser's language, not on the application's preferences: one accepts the comma, another only the dot, none accepts thousands separators. An Italian user who writes `1.234,5` may see the field reject the text, and the value the code reads is empty, without a message. The number field has other defects for amounts too: the mouse wheel changes the value, and the arrows increase it by one. The attribute `inputmode="decimal"` opens the numeric keyboard on the phone, but it does not change the accepted format.

That is why an amount field is a text field, with `inputmode="decimal"` and with the text read at the right moment. When? While the user is typing, the value must not be reformatted: it would move the cursor under their fingers. When they leave the field, the text is normalized with the number formatter, with the decimals of the field's currency (two for the euro) and without a symbol: in `en-US`, `12345.5` becomes `12,345.50`, and the neutral value, `12345.5`, goes into the application state. If the user comes back to the field, the text with separators is read again without errors. The currency is not in the field: it is a label next to it, written with the formatter, or in the hint, as the order form in Appendix C does ("Amount in euro"). This way the round trip "leave, come back, read again" works only on the number, and does not depend on how each region writes the currency symbol or code. `parseNumber` still accepts the symbol, but for pasted text, not for the field's round trip. If the text cannot be read, the field shows the error and does not erase what the user wrote. The error, like every text, comes from the dictionaries, and it contains an example written with the formatter, not by hand: "Write the amount like this: 1,234.50" in `en-US`, or `1234,50` in `it-IT`, which, as you saw, has no thousands dot.

The design system does not have a number field or an amount field yet. The chapter marks the need: a component that handles this cycle (typing, leaving, error, neutral value) is safer than ten pages that reinvent it. But creating it without asking violates rule 10, and the repository leaves it as a proposal.

## Sorting and search

Chapter 10 had left a note: the `Table` sorted text with the fixed language `'en'`. A user working in German or Italian saw the same order as an English speaker, by the rules of English and not of their own language. In chapter 11 the table uses `compare` from the context, and follows the current region.

The comparison has three rules, and all three must be respected together:

- **Numbers are sorted by value**, not as text. Without this, `999` comes after `1100`, because the first character is `9`.
- **Dates are sorted by instant**, not by the formatted string. `12/13/2026` does not sort well as text: `01/02/2027` would come before `12/13/2026`.
- **Texts are sorted according to the region**, with `Intl.Collator` and `numeric: true`. This way `10` comes after `9` even inside a text such as "Order 10", and `è` falls near `e`, not after `z`.

The first and second points are the ones most often gotten wrong: a column of dates sorted as text seems to work as long as the dates are all in the same year and the same format. The third is the one chapter 10 did not see.

The third point hides a choice: alphabetical order depends on the language, not on the country. In German `ä` is sorted with `a`, in Swedish after `z`. The repository sorts with the region of the format, because it is the only complete code available to the formatter; for the six supported regions the result matches the one of the language. If one day the product has Swedish, the collator will have to receive the language of the texts, which is the one in which the user reads the names.

Two details complete the rule. The collator does not use `sensitivity: 'base'`, which would make `e` and `è` equal: with that option, in a column with both words the order between the two would depend on the order of the data. Without it, the base letters decide first, and with equal letters the accents decide and then the capitals, as a dictionary does: `perche`, `Perche`, `perché`, `pèrche` (the Italian word for "why", with and without accents) always come out in this order, whatever order they start from, and a test verifies it. Empty cells must be handled separately: today `compare` sorts them as text, and a `null` value becomes the word "null". A table with many empty fields should put them all at the bottom, in both directions; the repository does not do it yet, and it is a limit to declare in the `Table` documentation.

Search follows a similar rule. `normalizeForSearch` removes accents and capitals before the comparison, so "perche" finds "perché" and "Muller" finds "Müller". The comparison happens on the normalized text on both sides, not only on the query: a name with the accent in the database and one without must find each other with the same query.

The function removes the marks, but it does not transliterate. In German the spelling of "Müller" without the umlaut is "Mueller", with the `e`, and "Mueller" does not find "Müller": the two normalized texts are `mueller` and `muller`. The same goes for `ß`, which is written `ss`. A search on German names needs one more rule, which replaces `ü` with `ue` on both sides; it is a rule of the language, and it should be added only if the product requires it, with a test.

Other cases that normalization does not cover, to know before promising an "accent-insensitive" search: `ł`, `ø`, `đ`, and `ß` do not change, because they are not letters with an accent but different letters, and "Lodz" does not find "Łódź"; in Japanese it removes the mark that changes the syllable, and `ガ` becomes `カ`, another syllable; in Turkish the dotless `ı` does not find `i`. All of these need transliteration, which the chapter leaves among the proposals.

Another limit must be declared: normalization removes accents, but in some languages an accent changes the meaning. In German `schön` and `schon` are different words, and for that search you have to accept that both come back. Someone looking for a proper name is almost always happy with the broader result; someone looking for a technical term may not be.

## The preferences screen

Whoever changes language or format must see the result right away. A well-made preferences screen has three parts: the choice of the language, the choice of the format, and a live preview that shows the same date, the same amount, and the same number written with the two choices. The preview helps to understand the consequences before confirming: a person who chooses `en-GB` must see the date change from `Dec 13, 2026` to `13 Dec 2026` and the time from `5:05 PM` to `17:05`.

The choice must apply without reloading the page: the two providers are high in the component tree, and changing the value redraws them all. Saving to the profile happens after confirmation, not at every click, because a preview that saves at every keystroke is a trap: the user who tries `de-DE` out of curiosity ends up with a changed profile.

The names of the regions in the selector are interface text, and they go in the language of the texts. In the repository the `regions` list has them in English ("Germany (de-DE)"), written in the code: that is fine for the Storybook toolbar, which developers use, but in a screen for the user it would violate rule 12. No dictionary keys are needed: `Intl.DisplayNames` knows the names of countries, languages, and currencies in every language (`DE` is "Germany" in English and "Deutschland" in German, `USD` is "US-Dollar" in German). Like every use of Intl, it must be added to `formats.ts`, not to the screen.

The repository does not contain this screen yet. It must be built with the existing components: `Card` for the panel, `ComboBox` for the choice of the region, `Button` for confirming and for canceling. Chapter 15 will introduce screen patterns, and this will be an edit screen. If a component is missing for a selector with a preview, it must be proposed, not created.

## Lists, units, and names

Numbers and dates are the most common formats, but not the only ones. Three cases show up early in every application, and Intl covers them all. The repository does not have them yet; when they are needed, they are added to `formats.ts` under the same rule.

- **Lists.** "red, green, and blue" in American English, with the comma before the conjunction, and "red, green and blue" in British English. `Intl.ListFormat` writes them by the rule of the language, even with "or" instead of "and". A list joined with `join(', ')` and an `' and '` written by hand is text in the code, and it gets the punctuation wrong in half the languages.
- **Units of measure.** `12.5 kg`, `60 miles per hour`, `1 kilometer`: `Intl.NumberFormat` with `style: 'unit'` writes the unit in the right language, abbreviated or in full, and with the plural. Be careful not to confuse writing with conversion: Intl writes miles, but it does not convert kilometers into miles. The metric or imperial system is one more preference, which the repository does not have, and which is not deduced from the region without asking.
- **Names of countries, languages, and currencies.** `Intl.DisplayNames` knows them in every language, as seen for the preferences screen. It is the way to show "US Dollar" in a table footnote without adding dozens of keys to the dictionaries.

Lists and names follow the language of the texts, not the format: they are words, not data. It is the same separation as in the rest of the chapter, applied at the border. A list formatter must therefore be created with the language of `LanguageProvider`, and the formats module must receive it.

## Off the screen

The user's preferences do not apply only in the browser. An enterprise application produces emails, PDFs, exports, and notifications, and each of these is written elsewhere, often on the server. If the server formats a date with its own default format, the user who chose `en-GB` receives American dates in the email, and the preferences screen seems not to work.

There are three rules:

- **Preferences live in the profile, not only in the browser.** The server reads them from there when it writes an email or a PDF, and uses the same functions, or functions with the same tests. `createFormatters` does not depend on React, and it also runs in Node.
- **A document for a person uses that person's preferences.** An invoice printed for a customer uses the customer's preferences, not those of the employee who prints it.
- **A file for a program uses the neutral form.** An export that ends up in another system writes numbers with the dot and dates in ISO, and declares it in the header or in the documentation.

The hard case is the CSV file opened in Excel. Excel reads the CSV with the computer's settings: in Italy and in many European countries it expects the semicolon as the column separator and the comma as the decimal. A CSV in neutral form, with commas between the columns and the dot in the decimals, opens in a single column, or with the figures turned into dates. With American or British settings the same CSV opens correctly, and that is exactly why the defect tends to arrive from European colleagues. There is no solution that works for everyone: either you produce two exports, one for programs and one for people, or you export in a format that carries the types, such as a real Excel file. In both cases the choice must be made and documented, not left to chance.

Two details of the CSV for people. Excel recognizes the UTF-8 encoding only if the file starts with the BOM, three invisible bytes (`EF BB BF`): without it, "café" becomes "cafÃ©". And a cell that starts with `=`, `+`, `-`, or `@` is read as a formula: a customer name such as `=HYPERLINK(...)` becomes a link nobody wrote. The defense is to put an apostrophe in front of these cells, which Excel then shows as text.

## Accessibility of formats

A screen reader reads what is written, and some formats read badly. `1.2M` may be read letter by letter; `Dec 13` as "Dec 13", without understanding that it is December. For compact numbers Intl offers the long form (`compactDisplay: 'long'` writes `1.2 million`), suitable when space allows. For dates, chapter 12 introduces the `time` element with the date in ISO form in the `datetime` attribute.

Relative time has the same problem in another form: "yesterday" is clear to whoever reads it, but the exact value must be reachable even without a mouse. A tooltip that appears only on hover is not enough: the complete date must also be available to the keyboard and to the screen reader, for example as hidden text or in the attribute of the `time` element.

## In the catalog and in the tests

The Storybook catalog now has two selectors in the toolbar: Language, which already existed, and Format, which chooses the region. The value of Format reaches every story from the global context, like the language, and a story can set it with `globals`. The `Translations/Formats` story shows an order count with its plural, a number, an amount, a percentage, a date, a time, and a relative time; the stories `UnitedStatesFormat` and `GermanLanguageAndFormat` set them to another combination of language and format.

The tests compare the strings that Intl produces, with one caution: Intl uses non-breaking spaces, and the euro symbol follows a space that is not the one on a keyboard. `formats.test.mjs` normalizes spaces before comparing, and verifies the values that matter: the separator, the position of the symbol, the shape of the date, the reading of numbers and dates.

These tests depend on Intl's data, which changes with the version of Node and of the browser. It happened with the Swiss apostrophe, and it can happen with the abbreviation of a month or with the space before the percent sign. A test that fails after an update is not necessarily an error in the code: it must be read, and if the new format is right, the test is updated. For the cases where only one part matters, such as the separator, `formatToParts` lets you verify that part without depending on the rest of the string. The user's browser can also have data different from Node's: a PDF written on the server and a page shown in the browser can differ by a space.

The tests run with `node --test`, without new dependencies: Node reads the TypeScript file directly, as the dictionary check does. You need Node 22.18 or later, as `package.json` declares. The repository does not add a test library: rule 7 asks to confirm it with the user, and these checks do not need one.

A limit of the tests: they verify the functions, not the rendering in the browser. The Storybook check (`build:storybook`) says that the stories compile, but not that the format selector is visible and readable. That is verified by opening the catalog, as for every new story.

## Checks

`npm run check:formats` does two things. The first searches the files of the design system and of the application for the use of `Intl.` and for language codes written by hand, and reports every line with its file and line number. The second runs the tests. Both are inside `npm run check`, after the dictionary check.

The check is not perfect. It looks for text, not for meaning: a string `'it-IT'` inside a comment gets reported, and a format built in pieces (`'it' + '-IT'`) passes. The check is there to stop habits, not to prove the code is correct. For that there are the tests and the review.

## Rules for AI

An AI assistant that writes an interface tends to write `toFixed(2)` for an amount, `new Date(text)` for a typed date, and `'it-IT'` for the region. They are three different habits, and all three break the system. The repository's `CLAUDE.md` now has a rule for formats, number 17. In short, it says three things. Numbers, amounts, percentages, dates, and times are formatted and read only with the functions of `src/i18n/formats.ts` (`useFormatters()`), never with `Intl`, with `toLocaleString`, or with language codes written by hand (`'it-IT'`), and texts are sorted with `compare`. The language of the texts and the user's format are two separate choices: one is not deduced from the other. A number or a date typed by the user is read with `parseNumber` or `parseDate`, not with `parseFloat` or `new Date(text)`, and saved in neutral form.

Every part of the rule answers an error seen in the chapter. The ban on direct `Intl` avoids fixed formats scattered across the code. The separation between language and format avoids deducing the dates from English. Reading with `parseNumber` avoids `1.234,5` becoming `1.234`, that is, a number wrong by a factor of a thousand.

The example prompt in the repository asks for a table with amounts and dates in the user's format. It is in `ai/example-prompts.md`, and it tells the assistant to go through the formatters without writing regions by hand.

Rule 17 enters `CLAUDE.md` with this chapter, and from here it applies to every active version: all the following versions, up to 15, contain `formats.ts` and the `check:formats` check.

## The repository after this chapter

The repository has a new version, `design-system/chapter-11/`, a copy of the chapter 10 version with the formats module. Little changes for those who use the components: `Table` sorts with the current region, and `Table.stories.tsx` and `example-app/main.tsx` format amounts with `useFormatters()` instead of `Intl`. No new components, no new dependencies.

Left out, and pointed out by the chapter as proposals: the amount field, the calendar, the preferences screen, lists, units and names with `Intl.DisplayNames`, transliteration for German search, empty cells at the bottom of the sort.

The new module is `src/i18n/formats.ts`. The translator moves to `src/i18n/translator.ts`, because the number inside the plural follows the region; the providers and hooks stay in `src/i18n/index.tsx`, and the check lives in `src/i18n/check-formats.mjs`. The figures of the chapter are in the `images/` folder next to the chapters, with names that start with `11-`.

## Try it

From the folder `design-system/chapter-11/`:

```bash
npm ci
npm run check:formats
npm run storybook
```

In the catalog open `Translations/Formats`. With the Language selector on English and Format on `de-DE`, the date must appear as `13.12.2026`, and the number with the comma. Then change Format to `en-US`: the date becomes `Dec 13, 2026` and the time `5:05 PM`, while the texts stay in English. Finally set Format to `it-IT` with the English language: the date is `13 dic 2026`, with the month in Italian, as the section on the format that carries a language explains.

## Frequently asked questions

**Why is `1.5` rejected in Italian and not read as one and a half?** Because the system cannot know whether the writer means one and a half or fifteen. An error message with an example is better than a wrong amount.

**Can I have the user's format without the provider?** Yes: `createFormatters(preferencesFor('en-US'))` gives the formatters outside React, for example in an export or a script. Inside a component, the provider is the right way, because it keeps the preferences in a single place.

**Why is the currency not in the format?** Because the currency belongs to the data. An order in dollars stays in dollars even for an Italian user. The format says how that dollar is written.

**Why, with the English language and the Italian format, are the months in Italian?** Because the name of the month is part of the format, and the format is a whole code. If the product wants the months in the language of the texts, it uses the numeric style of the date; composing a code such as `en-IT` also changes the number separators.

**If `1.234` is valid in two regions, how do you avoid the error?** Not with the reading, which cannot know what the user meant, but with the interface: the field rewrites the value read in the user's format, and important operations show a summary before confirmation.

**Do I need a date library?** Not in this chapter. `Intl` covers formatting, reading with the region's rules, and relative time. Calculations (business days, time zones, recurrences) are the topic of chapters 12 and 13, which choose a few functions of their own instead of a library, and say when the choice should be revisited.

## Summary

- Language and format are two separate choices, with two separate providers: `LanguageProvider` and `FormatProvider`. The format brings with it the month names of its language.
- The format preferences are region, hours, currency, and first day; they are chosen in a precise order and are not saved from the browser.
- Numbers, amounts, dates, and times go through `formats.ts`, which uses Intl and does not write formats by hand.
- Amounts are saved as number and currency, with the decimals of the currency; the design system shows them, it does not compute them.
- Typed dates and numbers are read with the user's region, and when they cannot be read they are rejected. When a text is valid in two regions, the interface shows the value read.
- Relative time works for the week; beyond that, the date.
- Sorting follows the value for numbers and dates, and the region for texts.
- Preferences also apply off the screen: in emails, PDFs, and exports.
- `npm run check:formats` checks the use of Intl and runs the format tests.

## Common mistakes

- **An `Intl.NumberFormat('it-IT')` in the component.** The format is fixed in the code, and changing region requires looking for it. Use `useFormatters()`, or pass the formatter as a property if the component is not under a provider.
- **A date sorted as text.** It works as long as the dates are in the same year and the same format. Sort the `Date` value, as `compare` does.
- **An amount saved as formatted text.** `"1.120,00 €"` cannot be added, compared, or read in another region. Save `1120` and the currency.
- **`parseFloat` on Italian input.** `parseFloat('1.234,5')` is `1.234`, without an error: a number wrong by a factor of a thousand that no check reports. Use `parseNumber`.
- **The format chosen from the language.** An `en` code that brings American dates along: the language does not say the format, and the provider exists precisely to separate them.
- **Two decimals for every amount.** `toFixed(2)` or `number(n, 2)` are wrong with the yen and with the Kuwaiti dinar. Use `amount`, which knows the decimals of the currency.
- **Amounts computed with JavaScript's decimal numbers.** `0.1 + 0.2` is not `0.3`. The format hides the defect, but the data stays wrong. Calculations are done in cents, or on the server.
- **The email with the server's format.** Preferences apply to everything the user reads, not only to the page.
- **`toISOString()` on a date read by `parseDate`.** East of Greenwich (in Italy, for example) the saved day is the day before. Chapter 12 explains how to save a calendar date.
- **Relative time in a page left open for a long time.** "Today" stays "today" until the page is redrawn. Recompute it at intervals, or show the exact date.

## Review questions

- Every date, time, amount, and number of the component goes through `useFormatters()` or `formats.ts`.
- No region code is written by hand outside the module, except as a default value.
- Amounts are saved as number and currency, never as text.
- A typed number is read with `parseNumber`, and an invalid value shows an error with an example.
- `Table` sorts by value for numbers and dates, and by region for texts.
- No amount uses a fixed number of decimals: the decimals come from the currency.
- Emails, PDFs, and exports for people use the user's preferences; files for other programs use the neutral form.
- `npm run check:formats` passes.

## Exercise

Add a "Delivery" column to the orders table, with one date per row. Show it in the `medium` format, and when the date is within six days show it as relative time. Sort the column by date, not by text, and check that the table works with `Language` on German and `Format` on `en-US`. Then add a test to `formats.test.mjs` for the date range that crosses the year (December 28 – January 3): what does `range` print?

## Chapter sources

Addresses checked in December 2026. The complete list, with the chapters that use each source, is in Appendix D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
