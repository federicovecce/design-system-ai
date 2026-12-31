// Check of dates in the code: no fixed date passed to `new Date(string)`, no
// `toISOString()` to get the day, no offset or day length written by hand. Run it with `npm run check:dates`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const roots = ['src', 'example-app'];
const allowed = new Set(['src/date/iso.ts', 'src/date/check-dates.mjs', 'src/date/iso.test.mjs']);
const rules = [
  { name: 'new Date with a hand-written ISO date: use dateFromIsoDate', pattern: /new Date\(\s*['"`]\d{4}-\d{2}-\d{2}['"`]\s*\)/ },
  { name: 'toISOString() to get a day: use isoDateFromDate', pattern: /toISOString\(\)\.(slice|substring)\(0,\s*10\)|toISOString\(\)\.split\(['"]T['"]\)/ },
  // Chapter 13: the time zone offset is derived from the instant (timezones.ts), not from getTimezoneOffset.
  { name: 'getTimezoneOffset: the offset comes from offsetOf (timezones.ts)', pattern: /getTimezoneOffset\(/, except: new Set(['src/date/timezones.ts']) },
  // A hand-written offset (+01:00) does not change with daylight saving time.
  { name: 'hand-written offset: use offsetOf or an IANA time zone', pattern: /['"`][+-](0\d|1[0-4]):[0-5]\d['"`]/, except: new Set(['src/date/timezones.test.mjs']) },
  // A day added in milliseconds: on the days of the clock change the day lasts 23 or 25 hours.
  // An hour in milliseconds is still allowed: "in two hours" is a duration, and an hour always lasts an hour.
  // timezones.ts uses the UTC day only to search for offsets; the tests measure durations.
  {
    name: 'a day in milliseconds: use sameTimeTomorrow, addDays or dayRangeInTimeZone',
    pattern: /\b86_?400_?000\b|24\s*\*\s*60\s*\*\s*60\s*\*\s*1000|24\s*\*\s*3_?600_?000/,
    except: new Set(['src/date/timezones.ts', 'src/date/timezones.test.mjs']),
  },
  { name: 'Date.parse with a hand-written ISO date: use parseIsoDate or parseIsoInstant', pattern: /Date\.parse\(\s*['"`]\d{4}-\d{2}-\d{2}/ },
  { name: 'valueAsDate is UTC midnight: read value with parseIsoDate', pattern: /\.valueAsDate\b/ },
];
// The check only looks for forms recognizable in the text. It does not see `new Date(variable)` or a Date
// passed to JSON.stringify: those are stopped by the types (IsoDate is not a Date) and by review.

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const filePath = join(dir, name);
    if (name === 'node_modules') return [];
    return statSync(filePath).isDirectory() ? files(filePath) : /\.(ts|tsx|mjs)$/.test(name) ? [filePath] : [];
  });
}

const errors = [];
for (const root of roots) {
  for (const filePath of files(root)) {
    const rel = relative('.', filePath).split('\\').join('/');
    if (allowed.has(rel)) continue;
    readFileSync(filePath, 'utf8').split('\n').forEach((line, i) => {
      for (const rule of rules) {
        if (rule.except?.has(rel)) continue;
        if (rule.pattern.test(line)) errors.push(`${rel}:${i + 1}: ${rule.name}`);
      }
    });
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Dates: no direct use that shifts the day and no hand-written offset.');
