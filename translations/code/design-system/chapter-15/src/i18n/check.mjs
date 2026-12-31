// Check of the dictionaries: every language has the same keys as English and the same variables.
// Run it with `npm run check:i18n`. Node reads the TypeScript file of the texts directly.
import * as dictionaries from './messages.ts';

// Every dictionary exported by messages.ts is a language: a new language enters the check on its own.
const { en, ...languages } = dictionaries;
const errors = [];

// The variables of a text, for example {n}, in alphabetical order.
const variables = (text) =>
  [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

// The plural forms that English does not write but another language may have: `orders.few` is allowed
// if `orders.other` exists, and it is compared with that one.
const comparisonKey = (key) => {
  if (key in en) return key;
  const form = /^(.+)\.(zero|two|few|many)$/.exec(key);
  return form && `${form[1]}.other` in en ? `${form[1]}.other` : null;
};

for (const [name, dictionary] of Object.entries(languages)) {
  for (const key of Object.keys(en)) {
    if (!(key in dictionary)) errors.push(`${name}: missing key "${key}"`);
  }
  for (const key of Object.keys(dictionary)) {
    const comparison = comparisonKey(key);
    if (comparison === null) {
      errors.push(`${name}: extra key "${key}", not present in English`);
    } else if (variables(en[comparison]) !== variables(dictionary[key])) {
      errors.push(`${name}: different variables in "${key}" (en: {${variables(en[comparison])}}, ${name}: {${variables(dictionary[key])}})`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Translations: ${Object.keys(en).length} keys, ${Object.keys(languages).length + 1} languages, no problems.`);
