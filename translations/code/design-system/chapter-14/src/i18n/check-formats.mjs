// Check of formats: no number, date or time is formatted or read outside formats.ts.
// Run it with `npm run check:formats`. It searches the files of the design system and of the application.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const roots = ['src', 'example-app', '.storybook'];
// The only files that may call Intl: the formats module, the translator's plural and the
// time zone conversions (chapter 13: src/date/timezones.ts, which reads the clock of a place).
const allowed = new Set(['src/i18n/formats.ts', 'src/i18n/translator.ts', 'src/date/timezones.ts']);
// A fixed language code is allowed only as the default value of the context and of the Storybook
// toolbar, or as the choice of a story (the line with `globals:`): not as the format of a piece of data.
// `timezones.ts` reads the parts of the clock with `en-US`: they are numbers read by the code, not shown.
const defaults = new Set(['src/i18n/formats.ts', 'src/i18n/index.tsx', '.storybook/preview.tsx', 'src/date/timezones.ts']);
const extensions = /\.(ts|tsx)$/;

const rules = [
  { name: 'Intl outside the formats module', pattern: /\bIntl\./, except: allowed },
  { name: 'fixed language code (for example "it-IT")', pattern: /['"`](en|it|de|es|fr)-[A-Z]{2}['"`]/, except: defaults, skipLine: /globals:/ },
  { name: 'localeCompare outside the formats module', pattern: /\.localeCompare\(/, except: new Set(['src/i18n/formats.ts']) },
  // toLocaleString and the like, without arguments, use the browser's language: it is Intl under another name.
  { name: 'toLocaleString, toLocaleDateString or toLocaleTimeString outside the formats module', pattern: /\.toLocale(Date|Time)?String\(/, except: allowed },
];

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const filePath = join(dir, name);
    if (name === 'node_modules' || name === 'storybook-static') return [];
    return statSync(filePath).isDirectory() ? files(filePath) : extensions.test(name) ? [filePath] : [];
  });
}

const errors = [];
for (const root of roots) {
  for (const filePath of files(root)) {
    const rel = relative('.', filePath).split('\\').join('/');
    const lines = readFileSync(filePath, 'utf8').split('\n');
    for (const rule of rules) {
      if (rule.except.has(rel)) continue;
      lines.forEach((line, i) => {
        if (rule.skipLine?.test(line)) return;
        if (rule.pattern.test(line)) errors.push(`${rel}:${i + 1}: ${rule.name}`);
      });
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error('\nNumbers, dates and times go through src/i18n/formats.ts (createFormatters, useFormatters).');
  process.exit(1);
}
console.log('Formats: no use of Intl or of language codes outside the formats module.');
