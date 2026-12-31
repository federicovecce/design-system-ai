// Controllo delle date nel codice: nessuna data fissa passata a `new Date(stringa)` e nessun
// `toISOString()` per ricavare il giorno. Si esegue con `npm run check:date`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const radici = ['src', 'example-app'];
const consentiti = new Set(['src/date/iso.ts', 'src/date/controlla-date.mjs', 'src/date/iso.test.mjs']);
const regole = [
  { nome: 'new Date con una data ISO scritta a mano: usa dateDaDataIso', cerca: /new Date\(\s*['"`]\d{4}-\d{2}-\d{2}['"`]\s*\)/ },
  { nome: 'toISOString() per ricavare un giorno: usa dataIsoDaDate', cerca: /toISOString\(\)\.(slice|substring)\(0,\s*10\)|toISOString\(\)\.split\(['"]T['"]\)/ },
  { nome: 'Date.parse con una data ISO scritta a mano: usa parseDataIso o parseIstanteIso', cerca: /Date\.parse\(\s*['"`]\d{4}-\d{2}-\d{2}/ },
  { nome: 'valueAsDate è la mezzanotte UTC: leggi value con parseDataIso', cerca: /\.valueAsDate\b/ },
];
// Il controllo cerca solo forme riconoscibili nel testo. Non vede `new Date(variabile)` né un Date
// passato a JSON.stringify: quelli li fermano i tipi (DataIso non è un Date) e la revisione.

function file(dir) {
  return readdirSync(dir).flatMap((nome) => {
    const percorso = join(dir, nome);
    if (nome === 'node_modules') return [];
    return statSync(percorso).isDirectory() ? file(percorso) : /\.(ts|tsx|mjs)$/.test(nome) ? [percorso] : [];
  });
}

const errori = [];
for (const radice of radici) {
  for (const percorso of file(radice)) {
    const rel = relative('.', percorso).split('\\').join('/');
    if (consentiti.has(rel)) continue;
    readFileSync(percorso, 'utf8').split('\n').forEach((riga, i) => {
      for (const regola of regole) if (regola.cerca.test(riga)) errori.push(`${rel}:${i + 1}: ${regola.nome}`);
    });
  }
}

if (errori.length) {
  console.error(errori.join('\n'));
  process.exit(1);
}
console.log('Date: nessun uso diretto che sposta il giorno.');
