<!--
Level: intermediate
Dependencies: chapters 8 and 9
Status: translated from the Italian first edition (tag it-1.0)
-->
# Chapter 10: translations and localization

**Level: intermediate.** By the end of this chapter, you will know how to take the texts out of the code with keys and dictionaries, handle plurals and formats, and translate the missing keys with AI under your control.

An enterprise application almost always speaks several languages. Translating is not just replacing words: the length of the texts changes, and so do the plurals, the formats of dates and numbers, and sometimes the reading direction. This chapter prepares the design system for all of this, and automates translations with AI.

Design system version: `design-system/chapter-10/`.

## Translating and localizing

Three words are used as if they were the same thing, and they are not:

- **Internationalization**: preparing the code so that it can speak several languages. It is abbreviated **i18n**: the *i*, the 18 letters in the middle of the word *internationalization*, the *n*. It is developer work and it is done once: it concerns the structure, not the words.
- **Localization** (**l10n**, from *localization*): adapting the product to a market. It includes translation, but also currencies, formats, units of measure, the legal texts of that country, and images and colors that mean something else elsewhere.
- **Translation**: writing the existing sentences in another language. It is the most visible part, and the least risky if the structure has been prepared well.

The order matters. Without internationalization, every localization is a copy of the code. With internationalization done well, adding a language means adding a file.

### What i18n covers

Internationalizing does not just mean "taking the texts out of the code". It is six things, and this chapter touches all of them:

1. **The texts**: out of the code, in one file per language.
2. **Variables and plurals**: "1 order" and "3 orders" are the same sentence, with rules that change from language to language.
3. **Formats**: dates, numbers, currencies, units. `13/12/2026` in Italy is `12/13/2026` in the United States.
4. **Sorting and search**: alphabetical order is not the same everywhere.
5. **Space**: translated texts are longer or shorter, and the layout must hold.
6. **Direction**: some languages are read from right to left.

### A language has a code

Every language is identified by a standard code, the same as the HTML `lang` attribute (the standard is called BCP 47). The code has a required part and an optional one:

- `it`, `en`, `de`: the language only.
- `it-CH`, `en-GB`, `de-CH`: the language and the country. The country does not change the words, or changes them little, but it changes the formats: the same amount in euro is `1.120,00 €` in `de` and `EUR 1'120.00` in `de-CH` (with the keyboard apostrophe in recent Unicode data, with the typographic one `’` in earlier data: chapter 11 tells the story of the change); the same date is `13/12/26` in `it` and `12/13/26` in `en-US`.

The pair of language and country is called a ***locale***. It is the word you meet in every library: `locale="it"`, `lng: 'de'`. This chapter uses five codes without a country, `en`, `it`, `de`, `es`, and `fr`: they are enough until the product has to tell apart, for example, Germany from Switzerland.

### The pieces of an i18n system

All internationalization systems, from the smallest to the most complete library, have the same four pieces:

![The four pieces: current language, message catalog, translation function, format. Below, the name of each piece in the repository, in i18next, and in react-intl](images/10-01-i18n-system-pieces.svg)

*Figure 10.1: the four pieces of every i18n system, with their names in the repository, in i18next, and in react-intl.*

- **The current language.** A single value for the whole application, which every component can read. Where it comes from is a product choice: the preference saved by the user, then the browser language (`navigator.languages`), then a fallback language.
- **The message catalog.** One dictionary per language: each key corresponds to a text. Here it is called a *dictionary*; libraries call it *messages*, *resources*, or *catalog*.
- **The translation function.** By convention it is called `t()`. It receives a key and the variables, looks up the text in the dictionary of the current language, and replaces the variables.
- **The format.** The rules that depend on the language: which plural form to use, how to write a number or a date. They are not written by hand: the browser provides them, with the `Intl` API.

Two more pieces appear when the product grows. The **fallback language**: if a key is missing in `de-CH`, the system tries `de`, then the source language, instead of showing a gap. And **loading on demand**: with twenty languages you do not ship twenty dictionaries to the browser, only the one you need.

### Design system and application

The design system covers the part that repeats on every screen: the components, their default texts, the formats. The application covers the product texts: "Order shipped", "The payment was declined". The boundary matters, because it decides where each text lives.

It pays to think about it now, not when the product is finished. A text written inside a component, when the product already has a hundred screens, has to be searched for by hand in a hundred files. A key-based structure costs little at the start and much more to redo at the end.

## No text in the code: only keys

In the previous chapters the texts were inside the files: `<button>Save</button>`, `label="Email"`, `<p>Open orders: 3</p>`. The code knew the words. To translate, you had to find them one by one.

The method is different. The code knows a **key**, a name that says what the text is for. The texts are in a separate file, one per language:

![On the left, the text written in the code; on the right, the key and three dictionaries with its translation](images/10-02-keys-outside-code.svg)

*Figure 10.2: the code knows only the key; the texts are in one dictionary per language, with the same keys.*

The English file is the source language: it is the only one a person writes by hand. The other languages have the same keys. In this repository the file is `src/i18n/messages.ts`:

```ts
export const en = {
  'action.save': 'Save',
  'field.email': 'Email',
  'orders.one': '{n} open order',
  'orders.other': '{n} open orders',
};

export type Messages = typeof en;

export const it: Dictionary = {
  'action.save': 'Salva',
  'field.email': 'Email',
  'orders.one': '{n} ordine aperto',
  'orders.other': '{n} ordini aperti',
};
```

Two details matter:

- **The name says the role, not the content.** `action.save` stays valid even if tomorrow the button says "Confirm". `button.save-now` ages with the text. It is the same principle as the tokens of chapter 2: `--color-action-primary` says what it is for, not what color it is.
- **The type protects the keys.** `Messages` is the type of the English dictionary. The other dictionaries are declared with the type `Dictionary`, built on the English keys: if a key is missing, or if a dictionary has one that English does not have, the compiler stops. A key that does not exist does not compile, like a `Button` variant that does not exist. In the real file the type has a single exception, for the plurals of other languages: the section on plurals explains it.

This mechanism is written by hand, in a few dozen lines: one dictionary per language, a `t()` function, a React context with the current language. Real applications usually use a library, and the section "i18n libraries" later presents them and explains why none was added here.

The `t()` function is the heart of the mechanism. It receives a key and returns the text in the current language, with the variables replaced:

```ts
const { t } = useTranslator();
t('action.save');                       // "Save" in English, "Salva" in Italian
t('field.emailError');                  // "The @ is missing from the address." (or the translation)
```

The current language comes from the `LanguageProvider`, which wraps the application or, in Storybook, every story:

```tsx
<LanguageProvider language="de">
  <App />
</LanguageProvider>
```

The component does not know which language it is speaking. It receives the text already translated, just as it receives `label` today.

The repository's mechanism has no fallback language, and not by oversight: the `Dictionary` type forces every language to have all the keys, so a missing key is a compile error and not a gap to cover while the application runs.

## i18n libraries

Writing the mechanism by hand helps you understand it. In a product you almost always use a library, because the hard cases (twenty languages, dictionaries loaded on demand, sentences with a link inside) are already solved. The two most widespread in the React world are i18next and FormatJS. They have the same four pieces as the previous figure, with different names and choices.

### i18next and react-i18next

**i18next** is a generic JavaScript library: it knows nothing about React, and it also works on a server or in an app without a framework. **react-i18next** is the piece that connects it to React: it provides the `useTranslation()` hook and re-renders the components when the language changes. They are installed together.

The configuration is done once, at startup:

```ts
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

i18next.use(initReactI18next).init({
  lng: 'en',                 // current language
  fallbackLng: 'en',         // fallback language, if a key is missing
  keySeparator: false,       // our keys have a dot in the name
  interpolation: { escapeValue: false },   // React already protects from HTML
  resources: {
    en: { translation: { 'action.save': 'Save', orders_one: '{{count}} open order', orders_other: '{{count}} open orders' } },
    it: { translation: { 'action.save': 'Salva', orders_one: '{{count}} ordine aperto', orders_other: '{{count}} ordini aperti' } },
  },
});
```

And in the components you use it like this:

```tsx
import { useTranslation } from 'react-i18next';

function Summary({ n }: { n: number }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <p>{t('orders', { count: n })}</p>
      <Button onClick={() => i18n.changeLanguage('it')}>{t('action.save')}</Button>
    </>
  );
}
```

Things to know:

- **Variables are written with two braces**, `{{count}}`, not one.
- **The plural is a suffix of the key.** You ask for `t('orders', { count: 3 })` and the library looks for `orders_one` or `orders_other`, choosing with the same rules as `Intl.PluralRules`. It is the scheme we copied in the repository with `.one` and `.other`.
- **The dot in keys has a meaning.** For i18next, `action.save` means "the entry `save` inside the object `action`". If the keys are flat, like those of the repository, you turn this off with `keySeparator: false`; otherwise you write the dictionary as nested objects.
- **Namespaces** split the dictionary into several files (`common`, `orders`, `invoices`), to be loaded only where needed.
- **Plugins** add the optional pieces: `i18next-browser-languagedetector` chooses the initial language from the browser, `i18next-http-backend` downloads the dictionaries on demand, `i18next-icu` reads messages in ICU format.
- **The `Trans` component** translates sentences that contain elements, for example a link in the middle of the text, without splitting them into three keys.
- **Types** are connected by declaring the source dictionary in the library's `CustomTypeOptions` type: from then on `t('action.svae')` does not compile, as with the repository's `MessageKey` type.

It is the most common choice when you need flexibility: many plugins, many frameworks, lots of documentation.

### FormatJS and react-intl

**FormatJS** is a family of libraries built around the standards: the ICU message format and the `Intl` API. **react-intl** is its React part.

The main difference is the message format. With FormatJS the plural is not in two keys: it is inside the text, written in ICU syntax.

```tsx
import { FormattedMessage, IntlProvider, useIntl } from 'react-intl';

const en = {
  'action.save': 'Save',
  'orders': '{n, plural, one {# open order} other {# open orders}}',
};

function Summary({ n }: { n: number }) {
  const intl = useIntl();
  return (
    <>
      <p><FormattedMessage id="orders" values={{ n }} /></p>
      <Button>{intl.formatMessage({ id: 'action.save' })}</Button>
    </>
  );
}

<IntlProvider locale="en" defaultLocale="en" messages={en}>
  <Summary n={3} />
</IntlProvider>
```

Things to know:

- **`IntlProvider`** is the counterpart of the repository's `LanguageProvider`: it receives the *locale* and the dictionary of that language. To change language, you change the two properties.
- **Two ways to translate**: the `<FormattedMessage>` component inside the JSX, and the `intl.formatMessage()` function where you need a string, for example for an `aria-label` or for the `label` property of an `Input`.
- **The translator sees the whole sentence.** With ICU all the plural forms are in a single text: whoever translates into Polish adds the forms their language needs without touching the code.
- **Components for formats**: `<FormattedNumber>`, `<FormattedDate>`, `<FormattedRelativeTime>` are wrappers around `Intl`.
- **Message extraction.** The source text can be written next to the key, in the code (`defaultMessage`), and a command-line tool extracts it into a file for the translators. It is convenient, but it is the opposite of the repository's rule: here the text lives only in the dictionary.

It is the natural choice when the translations go through an agency or a translation platform: ICU is the format those tools know.

### The others

- **Lingui**: ICU messages like FormatJS, but written in the code with macros (`<Trans>Save</Trans>`) and extracted into catalogs. The catalogs are compiled before publication, and the part that reaches the browser is small.
- **Framework libraries**: if you use Next.js, you find `next-intl`, which adds to these same concepts the per-language addresses (`/en/orders`, `/de/bestellungen`) and translation on the server.
- **MessageFormat 2**: the new version of the Unicode standard for messages, designed to replace the ICU syntax. There is a proposal to bring it into the language as `Intl.MessageFormat`, but browsers do not offer it yet. For now it is something to know, not to use.

### Comparison

| | The repository's mechanism | i18next + react-i18next | FormatJS (react-intl) |
|---|---|---|---|
| Variable | `{n}` | `{{count}}` | `{n}` |
| Plural | two keys: `orders.one`, `orders.other` | two keys: `orders_one`, `orders_other` | one ICU message |
| Who chooses the form | `Intl.PluralRules` | `Intl.PluralRules` | `Intl.PluralRules` |
| Current language | `LanguageProvider` | `i18n.changeLanguage()` | `IntlProvider locale` |
| Translation | `useTranslator()`: `t()` | `useTranslation()`: `t()` | `useIntl()`: `formatMessage()` |
| Fallback language | no: missing keys do not compile | yes, `fallbackLng` | partly: `defaultMessage`, the source text written next to the key |
| Dictionaries on demand | no | yes, with a plugin | yes, the application loads them |
| Keys checked by types | yes, `MessageKey` type | yes, to be configured | yes, to be configured |
| Dates and numbers | `Intl` directly | `Intl` directly, or formats in the messages | components and functions on `Intl` |

*Table 10.1: the book's mechanism compared with i18next and FormatJS.*

The "who chooses the form" row is the most instructive: underneath, they all use the browser. The libraries do not contain the rules of the languages; they organize the dictionaries and call `Intl`.

### Why no library here, and when to add one

This repository does not add any, for two reasons. Rule 7 of `CLAUDE.md` asks for confirmation for every new dependency. And with five languages and about a dozen keys, the hand-written mechanism is enough, and it reads in one page.

The signs that it is time to move to a library:

- the languages no longer fit in one file, and must be loaded on demand;
- you need sentences with elements inside (a link, bold text);
- the translations are done by someone outside the team, with their own tools and formats;
- you need a fallback language, because the translations arrive after the release.

The switch costs little if the rules of this chapter have been followed. The keys stay the same, the dictionaries change little (the braces of the variables, the names of the plural keys), and `useTranslator()` becomes `useTranslation()` or `useIntl()`. The design system components do not change at all, because they receive texts already translated: that is the advantage of not having put translation inside the components.

## Texts inside components

A design system has texts of its own, which do not come from the page. The `ComboBox` shows "No results." when the search finds nothing. The chips with the choices have a remove button labeled "Remove France", read by screen readers. `aria-label` values are texts too, and need translating as much as the rest.

There are two ways to handle these texts:

1. **The text arrives as a property.** This is the way of `Button` and `Input`: the label, the hint, and the error are passed by whoever uses the component, already translated. The component does not change, and the same `Input` works in every language.
2. **The design system carries default messages, to be overridden.** This is the way of `ComboBox`: if the `emptyMessage` property is missing, the default text appears. Convenient, but the default text is written in English inside the component. A default text is a text in the code, even if it is meant to be changed.

The repository's `ComboBox` has texts written inside the component: the default message "No results.", and the labels "Remove …" and "… selected". The repository leaves them that way, for a precise reason: rule 10 of `CLAUDE.md` forbids adding properties to components without asking. The correct task is to report the problem and propose the change, as in the exercise of chapter 9. The proposal is to pass the labels as properties, with a default value in the source language that is documented as such, and to add the keys to the dictionary.

In the `Button` and `Input` stories, on the other hand, the texts are already keys. `Button.stories.tsx` does not write "Save": it writes `messageKey: 'action.save'`, and a small wrapper translates the key and passes the text to the `Button`:

```tsx
function TranslatedButton({ messageKey, variant, disabled, iconOnly }: TranslatedArgs) {
  const { t } = useTranslator();
  if (iconOnly) {
    return (
      <Button variant={variant} disabled={disabled} iconOnly aria-label={t(messageKey)}>
        <span aria-hidden="true">×</span>
      </Button>
    );
  }
  return <Button variant={variant} disabled={disabled}>{t(messageKey)}</Button>;
}
```

With `iconOnly` the key does not become visible text but the `aria-label`: the name the screen reader reads is translated like everything else.

The same scheme applies to `Input.stories.tsx`, with label, hint, and error. The `Button` component and the `Input` component stay the same as before: they receive nothing new.

The wrapper has a cost, and it should be said. In the story file, `component` is no longer `Button`: it is `TranslatedButton`. The Controls panel therefore shows the wrapper's arguments, `messageKey` and its own `iconOnly`, and not the real properties of the component, `children` and `iconOnly`. Whoever opens the story to learn how to use `Button` has to read the wrapper, or the component's README. It is an acceptable compromise in a catalog that serves to check the languages; in a catalog that serves mainly as documentation, it would be better to keep `component: Button` and translate inside the story's `render` function.

The stories of `Card`, `Grid`, `Table`, and `ComboBox`, instead, stay in English: their texts are example data (customer names, countries, order statuses), and converting them all would have filled the dictionary with keys that teach nothing new. With the selector on Deutsch they still show "Recent orders" and "Edit". It is not a hidden oversight: rule 12 of `CLAUDE.md` points to the `texts` debt in `docs/debts.md` (the debt register is born in chapter 18), which lists these files as not yet converted, so an AI assistant knows that the fixed texts it finds there are not a model to copy.

The error messages of the fields, already seen in chapter 3, must be treated the same way. "The @ is missing from the address." is a product text, not a component text: the component shows the error it receives, and whoever writes the page chooses the key, `field.emailError`, and the translation.

## Plurals, variables, and formats

### Do not concatenate strings

The text "You have 3 open orders" is often written like this:

```ts
'You have ' + n + ' open orders'   // wrong
```

It works in English, but not in other languages. In German the verb goes at the end of the sentence; in Japanese the word order is different; in Polish nouns change form with the number in a more complicated way than in English. A text with a variable must be written as a single sentence with a placeholder:

```ts
'orders.other': '{n} open orders'
```

The code replaces `{n}`, and the sentence stays whole: the translator can move the variable to wherever the language wants it.

### Plurals

The plural is not "one" or "more than one". The Unicode standard has six categories: `zero`, `one`, `two`, `few`, `many`, `other`. Each language uses some of them:

| Language | Categories | Example |
|---|---|---|
| English, German | `one`, `other` | 1 order, 3 orders |
| Italian | `one`, `many`, `other` | 1 ordine, 3 ordini; `many` only for round millions |
| Russian, Polish | `one`, `few`, `many`, `other` | in Russian 1 is `one`, 3 is `few`, 5 is `many` |
| Arabic | all six | |
| Japanese | only `other` | no plural |

*Table 10.2: plural categories in some languages.*

`other` exists in every language: it is the fallback form. Watch out for the names: `one` does not mean "the number 1". In Russian 21 is also `one`, and in Italian 0 is `other` ("0 ordini"). If zero needs a different sentence, such as "No open orders", it is a separate key, which the page chooses with `n === 0`: it is the equivalent of `=0` in the ICU message format.

These rules are not written by hand. The browser knows them, and you query them with `Intl.PluralRules`:

```ts
new Intl.PluralRules('it').select(1);   // "one"
new Intl.PluralRules('it').select(0);   // "other"
new Intl.PluralRules('ru').select(3);   // "few"
```

The most widespread format for writing messages with plurals is **ICU MessageFormat** (ICU stands for *International Components for Unicode*). It puts all the forms in a single text; `#` is the number, already formatted:

```text
{n, plural, one {# open order} other {# open orders}}
```

The same format handles choices that do not depend on a number, with `select`. It is used for gender, and in general for any sentence that changes according to a value. The example is in Italian, because the English "Welcome" does not change with gender: *Benvenuta* is the feminine form, *Benvenuto* the masculine, and *Ti diamo il benvenuto* ("we welcome you") avoids the choice:

```text
{gender, select, female {Benvenuta} male {Benvenuto} other {Ti diamo il benvenuto}}
```

Here too there is `other`, and it is required: it is the text for when the value is not known. Often the best solution is to write the sentence so that gender is not needed.

In the repository the format is simpler: two keys, `.one` and `.other`, and the browser chooses the form with `Intl.PluralRules`. It is the same logic, with less syntax to learn:

```ts
export function plural(base: PluralKey, n: number): string {
  const category = new Intl.PluralRules(language).select(n);   // 'one' or 'other'
  // ...chooses base.one or base.other and replaces {n}
}
```

If the form the browser asks for is not in the dictionary, `plural()` uses `.other`. This happens in Italian with a million, which the browser classifies as `many`: the repository has no `orders.many`, and the Italian text is "1.000.000 ordini aperti". It is acceptable, not perfect: the `many` category exists precisely because careful Italian writes "1.000.000 di ordini aperti", with a preposition before the noun. Whoever really has numbers of that size adds the key `orders.many` to the Italian dictionary.

Here the `Dictionary` type shows a limit. Russian needs `orders.few` and `orders.many`, which English does not have, and a type that demands "the same keys as English, and no others" would reject them. That is why in the real file the type has an exception written on purpose:

```ts
export type Messages = typeof en;   // the keys are decided by English

// All the English keys, required, plus the plural forms of other languages, optional.
export type Dictionary = Messages & { [K in `${PluralBase}.${'zero' | 'two' | 'few' | 'many'}`]?: string };
```

`PluralBase` is the list of names that have an `.other` form: today only `orders`. A Russian dictionary can therefore have `orders.few` and `orders.many`, but not any extra key. The code of `plural()` does not change, and the check script compares the variables of those forms with those of `orders.other`.

### Dates, numbers, currencies

Dates and numbers are not written by hand: they are formatted with **`Intl`**. It is the internationalization API of the JavaScript language: it is already in the browser and in Node, and there is nothing to install. The data it uses (month names, separators, currency symbols, plural rules) comes from a public repository maintained by the Unicode Consortium, the CLDR, the same one operating systems use. That is why the format it produces is the one the user sees in the rest of their computer.

It is always used the same way: you create a formatter with the language and the options, then you pass it the value.

```ts
new Intl.DateTimeFormat('de', { dateStyle: 'long' }).format(date);                 // "13. Dezember 2026"
new Intl.NumberFormat('it', { style: 'currency', currency: 'EUR' }).format(1120);  // "1120,00 €"
new Intl.NumberFormat('de', { style: 'currency', currency: 'EUR' }).format(1120);  // "1.120,00 €"
new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(1120); // "€1,120.00"
```

Currency and language are two separate things: the amount stays in euro, what changes is how it is written. And the details are surprising: in Italian the thousands separator appears only from 10,000 up, as a comment in the example app points out. These are rules that you get wrong by hand.

The available formatters:

| Formatter | What it does | Example in English |
|---|---|---|
| `Intl.DateTimeFormat` | dates and times | `December 13, 2026` |
| `Intl.NumberFormat` | numbers, currencies, percentages, units | `12.5 km` |
| `Intl.PluralRules` | plural category | `one`, `other` |
| `Intl.RelativeTimeFormat` | relative time | `yesterday`, `in 3 days` |
| `Intl.ListFormat` | lists inside a sentence | `Italy, France, and Germany` |
| `Intl.Collator` | comparison for alphabetical order | |
| `Intl.DisplayNames` | names of languages, countries, and currencies | `German` for `de` |
| `Intl.Segmenter` | splitting text into words and characters | |

*Table 10.3: `Intl` formatters with an example in English.*

`Intl.ListFormat` deserves attention: the commas and the final "and" are texts, and writing them by hand with `join(', ')` is another form of concatenation.

The `Translations/Formats` story shows the three things in the chosen language: the plural, the date, and the amount. With `n` at 1 it shows "1 open order", with 3 "3 open orders", with 0 the `other` form. The separators change from one language to another, and the browser decides them, not the repository's code.

### Sorting and search

Alphabetical order also depends on the language. In Swedish *ä* comes after *z*: "apple, zebra, äpple". In German *ä* is sorted together with *a*: "apple, äpple, zebra". Search has the same problem: whoever types "cafe" expects to find "café", and `Intl.Collator` with the `sensitivity: 'base'` option compares while ignoring accents and case. To sort a list you use `localeCompare` with the current language, or `Intl.Collator(language)` when there are many comparisons. The repository's table sorts with `localeCompare`, but the language is fixed: `'en'`, written in the component. It is a text hidden in the code, like the labels of the combo box, and whoever uses the table in German sorts by English rules. This too goes through the language context, and must be fixed with the same method.

## The interface that adapts

### Texts get longer

The same sentence has different lengths in different languages. German and French often exceed English by 20 or 30 percent, and German can double the length of a compound word. A fixed width breaks the layout in the longest language:

![Buttons with a fixed width that overflow the edge in German, and buttons with a flexible width that adapt to the text](images/10-03-text-length-three-languages.svg)

*Figure 10.3: with a fixed width the German text overflows the button; with a flexible width the button follows the text.*

The practical rule is this: the layout is designed around the longest text, not your own. Buttons grow with the text, up to a reasonable maximum. Tables and cards do not have fixed widths for labels. The `LongText` case of the `Button` exists precisely for this: the story shows a long sentence, and you should look at it in every language.

### Right-to-left languages

Arabic and Hebrew are read from right to left. This repository does not support them, but the design system must be able to do it without rewriting everything. Three things are needed:

- the `dir="rtl"` attribute on the container, which the browser uses to reverse the reading order;
- CSS logical properties instead of physical ones: `margin-inline-start` instead of `margin-left`, `padding-inline-end` instead of `padding-right`;
- Tailwind's logical utilities, such as `ms-` and `me-`, which follow the direction of the language.

The CSS of the components is almost ready: the table aligns with `text-align: start` and `end`, not with `left` and `right`. One physical point remains, a `float: right` in `combo-box.css`, to be changed to `float: inline-end` the day a right-to-left language is needed.

Icons require a choice. A "forward" arrow is mirrored in Arabic; a clock or the symbol of a video is not. An icon that indicates a direction is mirrored; one that represents a real object is not.

### The lang attribute

The browser and the screen reader use the `lang` attribute to choose the pronunciation and to break lines by splitting words into syllables, when the CSS asks for it with `hyphens: auto`. A page in English with an Italian text inside must have `lang="it"` on that text. In the repository the attribute is on the container of every story: the decorator in `preview.tsx` sets it with the chosen language. In a real application it goes on the `html` element when the language changes.

### Pseudo-localization

To discover layout problems you do not need to wait for the translations. **Pseudo-localization** is a fake language, generated by a program from the source language: each letter is replaced by a similar one with an accent, the text is lengthened by a third and enclosed in square brackets.

### Two pseudo-localized texts

```text
Save                 →  [Šàvé···]
3 open orders        →  [3 öþéñ öŕðéŕš······]
```

The text stays readable for developers, and it shows three defects at a glance:

- a text **without accents** is written in the code and does not go through the dictionary;
- a text **without the closing bracket** is truncated by the layout;
- a sentence with **brackets in the middle** was built by joining several pieces.

By convention the fake language has the code `en-XA`, and there is one for the right-to-left direction, `ar-XB`. The repository does not have it yet: adding it to the Storybook selector is the last exercise at the end of the chapter.

## The language selector in Storybook

In chapter 9 the Storybook toolbar already had the Viewport selector and the background. Now it also has the language:

![The Storybook toolbar with the Language selector open: English, Italiano, Deutsch, Español, Français](images/10-04-storybook-language-selector.svg)

*Figure 10.4: the Language selector in the Storybook toolbar changes the text of the story, not the component.*

The selector is a `globalTypes` entry in `.storybook/preview.tsx`. The initial value lives in `initialGlobals`: since Storybook 11 it is no longer written as `defaultValue` inside `globalTypes`, an option that version 11 removed and that you still find in many examples online. The chosen value reaches every story in `context.globals.language`, and a decorator passes it to the `LanguageProvider` and sets `lang` on the container:

```tsx
initialGlobals: { language: 'en' },
globalTypes: {
  language: {
    toolbar: { title: 'Language', icon: 'globe', items: languages.map((l) => ({ value: l.code, title: l.name })) },
  },
},
decorators: [
  (Story, context) => {
    // If the value is not a supported language, English applies.
    const chosen = languages.find((l) => l.code === context.globals.language);
    const language: Language = chosen ? chosen.code : 'en';
    return (
      <LanguageProvider language={language}>
        <div lang={language}><Story /></div>
      </LanguageProvider>
    );
  },
],
```

The advantage is that every story can be seen in every language without writing one story per language. A link such as `?globals=language:de` opens the German version directly, useful for a quick check or for a colleague who wants to see the problem.

Precisely because the value can come from an address typed by hand, the decorator does not trust it: `?globals=language:pt`, with a language the repository does not have, shows the story in English. Without that check the translator would look for a dictionary that does not exist, and the story would show an error instead of the component.

One thing should be remembered: the selector changes the language of the texts, not the component. If a text is not a key, the selector does not change it, and this is the fastest way to find a text left in the code.

## Automatic translations with AI

Translating ten keys by hand is easy. Translating a thousand, every time a screen changes, is not. The proposed flow is this:

![The flow in five steps: text in English, missing keys, translation with AI, human review, check](images/10-05-ai-translation-flow.svg)

*Figure 10.5: the translation flow with AI, from the English text to the final check, with review by a person.*

1. **Only English is written.** Whoever works on the screen adds the keys to `messages.ts`, with the name that says the role.
2. **A script finds the missing keys.** `npm run check:i18n` compares the languages and reports what is missing in Italian, German, Spanish, or French.
3. **The AI translates the missing keys.** But not on its own: it receives the glossary and the context of each key.
4. **A person reviews.** For legal texts, for critical error messages, and for the tone.
5. **The check verifies.** Keys and variables must match.

### The glossary

A product has terms that are not translated, or that are always translated the same way. "Order" must be "Bestellung" everywhere, not "Auftrag" on one screen and "Bestellung" on another. The glossary is a list of terms with their fixed translation. In the repository it is the file `src/i18n/glossary.md`:

```md
| English | Italiano | Deutsch | Español | Français | Note |
|---|---|---|---|---|---|
| Order | Ordine | Bestellung | Pedido | Commande | In German never "Auftrag" |
| Email | Email | E-Mail | Correo electrónico | E-mail | In English without a hyphen |
| Design system | Design system | Design system | Design system | Design system | Not translated |
```

The same file states the tone of each language. English has no formal and informal "you", so the file only asks for short sentences without exclamation marks. Italian uses the informal "tu", German the formal "Sie", Spanish the informal "tú", and French the formal "vous". It is a file and not a piece of prompt to copy around, for two reasons: the human translator reads it too, and the assistant finds it on its own, because `CLAUDE.md` lists it among the sources of truth.

### The context for each key

The translator, human or automatic, guesses the meaning from a single word. `Close` can be "close a window" (*Schließen*) or "close an order" (*abschließen*). That is why every key has a description: where it appears, who reads it, how long it can be. The description is a comment above the key, in the English dictionary. In `messages.ts` it is written like this:

```ts
// Icon-only button: closes a panel or a window, not an order.
// The text becomes the aria-label: the screen reader reads it. At most 12 characters.
'action.close': 'Close',
```

### Variables and plurals

The translation must keep the variables. "You have {n} orders" in German can become "Sie haben {n} offene Bestellungen", but not "Sie haben {name} offene Bestellungen" if the variable is called `n`. The automatic check compares the variables of each key, and the `check:i18n` script does it for every language.

### The prompt

With the glossary and the comments in the repository, the request to the assistant is short. It does not have to repeat the rules: it has to say where they are.

```text
I added the key action.export in English to src/i18n/messages.ts.
Add the translations in Italian, German, Spanish, and French, in the same file.

- Use the terms and the tone of src/i18n/glossary.md.
- Read the comment above the key: it says where the text appears and how long it can be.
- Keep the variables between braces, with the same name.
- Do not change the English text or the other keys.
- If a product term is missing from the glossary, do not invent it: report it.
- At the end, run npm run check:i18n and report the result.
```

The last two lines are the most useful. The second-to-last turns a doubt into a question, instead of into a plausible and wrong translation. The last makes the work end with a proof, not with a "done".

### An example from start to finish

The key in this example is not in the repository: it serves to show the flow. In the English dictionary, add a button that exports the table in a format chosen by the user:

```ts
// Button above the orders table. {format} is an acronym that is not translated: CSV, PDF.
'action.export': 'Export as {format}',
```

The check immediately says what is missing, language by language:

```text
> npm run check:i18n

de: missing key "action.export"
es: missing key "action.export"
fr: missing key "action.export"
it: missing key "action.export"
```

Give the prompt to the assistant. A hasty German translation could be this one, with the variable written as a German noun, with a capital letter:

```ts
'action.export': 'Als {Format} exportieren',
```

The compiler does not notice, because it is a string like any other. The check does:

```text
de: different variables in "action.export" (en: {format}, de: {Format})
```

Once the variable is corrected, `Als {format} exportieren`, the check goes back to the line without errors. What remains is the step that no script does: a person who speaks German reads the sentence in the story, with the selector on Deutsch.

A practical detail: as long as the translations are missing, `npm run typecheck` fails too, because the `Dictionary` type demands the key in every language. This is intentional. `check:i18n` comes first in the `check` command precisely because its message is easier to read than the compiler's.

### What to review by hand

AI translates simple, repetitive texts well. It is not reliable for:

- legal texts and privacy notices, where one word changes the legal meaning;
- critical error messages, for example those of a declined payment, where the wrong tone alarms or reassures too much;
- the brand tone, which a machine does not know unless someone explains it.

### Keeping track of what is machine-translated

A text translated by AI and a text reviewed by a person are not the same thing, and whoever manages the product must be able to tell them apart. The simple way is a `status` field for each key (`machine` or `reviewed`), or a separate file with the date of the review. The repository does not implement it in this chapter: it remains a next step, for when there are more than five languages.

## Checks

A missing text or a wrong variable are small errors that show up late, often in production. The repository checks three kinds of them.

- **Missing and extra keys.** The compiler already does this for the languages declared with the `Dictionary` type. The script `src/i18n/check.mjs` repeats it in a readable way, and also reports the keys that English does not have. It has no hand-written list of languages: it checks every dictionary exported by `messages.ts`, so a new language enters the check on its own.
- **Different variables.** An `{n}` in English and a `{name}` in German let the compiler pass, because they are strings, but not the sentence. The script compares the set of variables of each key, including the extra plural forms, such as `orders.few`.
- **Texts written in the code.** A lint rule that looks for strings in the source language inside components and pages is not in this chapter, and neither is the fix of the table's fixed language. It would be the next step: a linter with the list of allowed texts, like the one for fixed values in chapter 7.

The script runs inside `npm run check`, like the checks of the tokens and the CSS. A wrong dictionary blocks the work like a broken component. If the repository gets a CI pipeline, the same command can run on every change request.

## The repository after this chapter

The active version of the design system is `design-system/chapter-10/`. Compared with chapter 9, these change:

- `src/i18n/messages.ts`: the dictionary, with English as the source language and Italian, German, Spanish, and French with the same keys. Every English key has a comment with the context.
- `src/i18n/glossary.md`: the terms with a fixed translation and the tone of each language.
- `src/i18n/index.tsx`: the translator `t()`, the `plural()` function, the `LanguageProvider`, and the `useLanguage` and `useTranslator` hooks. The `MessageKey` type is the contract: a key that does not exist does not compile.
- `src/i18n/check.mjs`: the check of keys and variables, run by the `check:i18n` script.
- `src/i18n/Formats.stories.tsx`: the story with plurals, date, and currency in the chosen language.
- `src/ui/Button.stories.tsx` and `src/ui/Input.stories.tsx`: the stories pass keys, and a wrapper translates them. The component does not change.
- `.storybook/preview.tsx`: the language selector in the toolbar and the decorator that sets `lang` and falls back to English if the requested language does not exist.
- `src/index.ts`: exports the translation provider and hooks.
- `package.json`: the `check:i18n` script, included in `check`.
- `CLAUDE.md` and `docs/usage-rules.md`: rule 12, "no text in the code". The files not yet converted are the `texts` debt, which from chapter 18 lives in `docs/debts.md`.

The `Button`, `Input`, `Card`, `Grid`, `Table`, and `ComboBox` components do not change. The `ComboBox` still has its texts written inside it, as described earlier: that is what the exercise asks you to report.

The example app in `example-app/` keeps its texts written in the code, like the stories of `Card`, `Grid`, `Table`, and `ComboBox`: they have no keys yet. The chapter shows the method in the `Button` and `Input` stories, which is smaller.

The folder `design-system/chapter-09/` does not change: it remains the historical version.

## Try it

1. Enter the design system folder and install the dependencies, if you have not already done so:

   ```bash
   cd design-system/chapter-10
   npm ci
   ```

2. Check the dictionaries:

   ```bash
   npm run check:i18n
   ```

   The result is one line with the number of keys and languages, with no errors.

3. Start the catalog:

   ```bash
   npm run storybook
   ```

4. Open `http://localhost:6006/?path=/story/components-button--primary`. In the toolbar you find **Language**, with English selected. The button says "Save".

5. Change the language to **Italiano**: the button becomes "Salva". Change to **Deutsch**: it becomes "Speichern". The component is the same: only the dictionary in which the key is looked up has changed. The page address shows `globals=language:de`; if you change it by hand to `language:pt`, a language the repository does not have, the story goes back to English instead of breaking.

6. Open `Components / Button / Long Text` in Deutsch: the sentence "Rückerstattungsantrag an den Kundenservice senden" must fit in the button without overflowing the edge.

7. Open `Components / Input / With Error` and switch to Deutsch: the error becomes "In der Adresse fehlt das @-Zeichen." and the field keeps the error border.

8. Open `Translations / Formats / Several Orders`. In Deutsch the text says "3 offene Bestellungen", the date "13. Dezember 2026", and the amount "1.120,00 €". Then open `None`: the form is the plural one, `other`, with 0.

9. Open the **Accessibility** panel on `Components / Button / Icon Only` in Deutsch: the `aria-label` is "Schließen", and the violation count is zero.

10. Run the full check:

    ```bash
    npm run check
    ```

    The check must finish without errors. The same warnings as in chapter 9 about the size of the catalog files appear: they are not errors.

## Frequently asked questions

**Why not use i18next?**
Because adding a dependency requires confirmation, as rule 7 of `CLAUDE.md` says, and with five languages the hand-written mechanism is enough. With i18next the structure is the same: keys, dictionaries, a `t()` function. The section "i18n libraries" lists the signs that tell you when to move to a library.

**Is i18next or FormatJS better?**
It depends on who translates. If the translations go through an agency or a platform, FormatJS's ICU format is the one their tools know. If you need flexibility, with dictionaries loaded on demand and many plugins, i18next is the most common choice. For the design system the choice makes no difference: the components receive texts already translated.

**What is the difference between `en` and `en-US`?**
`en` is the language, `en-US` is the language in a country. The words are almost always the same; the formats change. `en-GB`, British English, writes dates differently from `en-US`. You start from the language alone, and add the country when a market requires it.

**Does `Intl` work in all browsers?**
Yes, for the formatters of this chapter: they have been in the language for years. The result can change slightly from one browser version to another, because the language data gets updated. That is why a test should not compare a formatted date with a fixed string without knowing that the string can change: chapter 11 shows how to write these tests and what to do when they fail after an update.

**Can I keep the texts in a database?**
Yes, for content that changes without a release, such as the descriptions in a catalog. The interface texts stay in the repository files, because they change together with the code and must be verified with the code.

**Do token names need translating too?**
No. Tokens are design values, not texts. In the code the name `--color-action-primary` is never seen by the user.

**How do I choose the languages to support?**
From the market and from requests, not from taste. Every extra language is a dictionary to maintain for the whole life of the product. Two or three well-checked languages are worth more than ten half-translated ones.

**Can I trust automatic translation?**
For simple, repetitive texts, almost always yes, with the glossary and the context. For legal texts, notices, and critical messages, no: human review is mandatory, and the automatic check does not replace it.

**Why do the stories pass a key and not the text?**
Because that way the story can be seen in every language with the selector, without writing one story per language. It is also the way the page should use the design system: a key, not a string.

## Summary

Translating an application starts from the structure, that is, from internationalization. Every i18n system has four pieces: the current language, one dictionary per language, a `t()` function, and the formats, which come from `Intl`. Libraries such as i18next and FormatJS organize these pieces and add the fallback language and loading on demand; here the mechanism is written by hand, and moving to a library would change neither the keys nor the components. The code knows keys, not texts; the texts are in one dictionary per language, with English as the source language. The `Dictionary` type prevents you from forgetting a key, and `Intl` formats dates, numbers, currencies, and plurals according to the language. The selector in Storybook shows every story in every language, and the `check:i18n` check verifies keys and variables. AI translates the missing keys with the glossary and the context of each key, but a person reviews the legal texts, the critical messages, and the tone. The design system components do not change: the `ComboBox` still has texts written inside it, and the report is the next step.

## Common mistakes

- **The text stays in the source language with another language selected.** The story writes the text by hand instead of passing a key. Look for the string in the story: it must become a key translated by the wrapper.
- **The compiler says a key is missing in `it`.** You added a key to English and not to the other languages. The `Dictionary` type reports it: add the translation, even a provisional one, in the same commit.
- **`check:i18n` reports "different variables".** The translation changed or removed a variable, for example `{n}` turned into `{number}`. Fix the translation, not the key.
- **The plural does not change.** With `plural()` the key must exist in both forms, `.one` and `.other`. If `.one` is missing, the function uses `.other` for every number.
- **The compiler rejects a key that exists in only one language.** Every language has the English keys and no others. The only exceptions are the plural forms `.zero`, `.two`, `.few`, and `.many` of a name that already has `.other`.
- **The button with the long translation breaks the layout.** The width is fixed. Remove the fixed width from the component or the container, and check with the `LongText` story in every language.
- **The automatic translation changed a product term.** The glossary was not in the prompt, or the term was not in it. Add it to the glossary and regenerate the key.
- **The combo box shows "No results." in German.** The text lives inside the component, it does not come from the page. It is the case of the report described earlier: the component must be changed, with one more property, after confirmation.
- **A `Table` or `Card` story stays in English with another language.** It is not your mistake: those stories do not have keys yet, and they are in the `texts` debt that rule 12 points to.

## Review questions

The chapter is complete when:

- `npm run check:i18n` finishes without errors, with the same keys and variables in English, Italian, German, Spanish, and French;
- the Language selector in Storybook changes the text of `Button` and `Input` without changing the component;
- the `Translations/Formats` story shows plural, date, and currency in the chosen language;
- the Accessibility panel shows zero violations on the `Button` and `Input` stories in every language;
- `npm run check` finishes without errors.

## Exercise

Add a sixth language, Portuguese (`pt`). Three changes are needed, and the compiler guides you from one to the next:

1. in `src/i18n/messages.ts`, a dictionary `export const pt: Dictionary` with all the keys: the type does not accept a half-done language;
2. in `src/i18n/index.tsx`, the code `'pt'` in the `Language` type, the entry in the `languages` list, and the dictionary in `dictionaries`;
3. nothing else: the Storybook selector reads the `languages` list, and the check script finds the dictionary on its own.

For the translations, use the chapter's prompt, with the glossary. Then put the check to the test: change `{n}` to `{numero}` in the Portuguese `orders.other` and run `npm run check:i18n`. It must report the different variables; put `{n}` back and it must return without errors, with 6 languages in the message.

Then write the report for the `ComboBox`, as rule 10 of `CLAUDE.md` asks: which texts inside the component should be passed as properties (`emptyMessage` already exists; the labels "Remove …" and "… selected" do not), what the new type would be, and how the `Open List` story would change. Do not modify the component: the report is the result of the exercise.

As a third step, a longer one, add pseudo-localization: a function that transforms the English dictionary, the source language, into the fake language `en-XA`, without touching the variables between braces, and one more entry in the Storybook selector. Then look at the `ComboBox` and `Table` stories with that language: the texts left without accents are those still written in the code.

## Chapter sources

Addresses checked in December 2026. The complete list, with the chapters that use each source, is in Appendix D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
