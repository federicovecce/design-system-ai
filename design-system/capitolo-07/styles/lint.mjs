// Controlla le classi Tailwind usate nelle pagine e nei componenti.
// Vieta due cose: i valori arbitrari (bg-[#1f6f78], p-[13px]) e la scala numerica
// di spaziature (p-4, gap-2): il tema ha solo i nomi dei token (p-md, gap-sm).
// Uso: node styles/lint.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const SCAN = ['examples', 'components'];

const RULES = [
  { re: /\[[^\]]*\]/, msg: 'valore arbitrario: usa un token del tema' },
  {
    re: /^(-)?(p|m|px|py|pt|pr|pb|pl|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|inset)-\d/,
    msg: 'spaziatura numerica: usa il nome del token (p-md, gap-sm)',
  },
];

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    return /\.html$/.test(entry.name) ? [full] : [];
  });
}

const errors = [];
for (const dir of SCAN) {
  for (const file of files(join(ROOT, dir))) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/class="([^"]*)"/g)) {
      const line = text.slice(0, m.index).split('\n').length;
      for (const cls of m[1].split(/\s+/).filter(Boolean)) {
        for (const rule of RULES) {
          if (rule.re.test(cls)) errors.push(`${relative(ROOT, file)}:${line}: "${cls}" — ${rule.msg}`);
        }
      }
    }
  }
}

if (errors.length) {
  console.error(`${errors.length} classi non ammesse:`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log('Utility: nessun valore arbitrario o spaziatura numerica.');
