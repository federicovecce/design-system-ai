// Controlla il pacchetto come lo riceve un'applicazione: ogni file che package.json promette
// (le destinazioni di `exports`, `types`, `main`) deve essere dentro l'archivio che npm crea.
// Un file uscito da `files`, o rinominato dalla build, non dà errori a chi sviluppa il pacchetto:
// si rompe l'import nell'applicazione. Questo script lo trova prima, senza dipendenze.
// Va eseguito dopo `npm run build:lib` (lo fa `npm run check:pacchetto`).
// Uso: node scripts/controlla-pacchetto.mjs

import { readFileSync } from 'node:fs';
import { execFileSync, execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(radice, 'package.json'), 'utf8'));

// L'elenco dei file che `npm pack` metterebbe nell'archivio, senza crearlo e senza eseguire
// prepack (la build è già stata fatta). Su Windows npm è un file `.cmd` e senza shell
// `execFileSync('npm', ...)` fallisce con ENOENT: lì il comando, fisso e senza dati esterni,
// passa da `execSync`.
const opzioni = { cwd: radice, encoding: 'utf8' };
const uscita = process.platform === 'win32'
  ? execSync('npm pack --dry-run --json --ignore-scripts', opzioni)
  : execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], opzioni);
const impacchettati = new Set(JSON.parse(uscita)[0].files.map((f) => f.path));

// Tutte le destinazioni: le stringhe dentro `exports`, a ogni livello, più `types` e `main`.
const destinazioni = [];
(function raccogli(valore, dove) {
  if (typeof valore === 'string') destinazioni.push({ dove, file: valore.replace(/^\.\//, '') });
  else if (valore && typeof valore === 'object') for (const [k, v] of Object.entries(valore)) raccogli(v, `${dove} → ${k}`);
})(pkg.exports, 'exports');
for (const campo of ['types', 'main']) if (pkg[campo]) destinazioni.push({ dove: campo, file: pkg[campo].replace(/^\.\//, '') });

const errori = destinazioni.filter((d) => !impacchettati.has(d.file)).map((d) => `${d.dove}: ${d.file} non è nell'archivio`);

if (errori.length) {
  console.error(`${errori.length} file promessi da package.json mancano nell'archivio:`);
  for (const e of errori) console.error(`  ${e}`);
  console.error('\nControlla `files` in package.json e i nomi che produce la build (npm run build:lib).');
  process.exit(1);
}
console.log(`Pacchetto: ${destinazioni.length} destinazioni di package.json, tutte nell'archivio di ${impacchettati.size} file.`);
