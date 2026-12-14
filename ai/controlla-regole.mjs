// Controlla che CLAUDE.md non rimandi al nulla.
// Una regola che cita un file spostato o un comando rinominato non dà errori: l'assistente
// la legge, cerca il file, non lo trova e sceglie da solo. Questo script lo trova prima.
//
// Verifica due cose:
// 1. ogni percorso scritto tra apici inversi esiste: quelli che iniziano con design-system/
//    o ai/ dalla radice del repository, gli altri (src/..., tokens/..., docs/...) dalla
//    versione attiva dichiarata nel file;
// 2. ogni comando `npm run <nome>` esiste negli script della versione attiva.
//
// Uso, dalla radice del repository: node ai/controlla-regole.mjs [file]
// Senza argomenti controlla CLAUDE.md. Esce con codice 1 se trova un rimando rotto.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = resolve(radice, process.argv[2] ?? 'CLAUDE.md');
const nome = relative(radice, file);
const testo = readFileSync(file, 'utf8');

const attiva = testo.match(/Versione attiva: `(design-system\/capitolo-\d+)\/?`/)?.[1];
if (!attiva) {
  console.error(`${nome}: manca la riga "Versione attiva: \`design-system/capitolo-NN/\`".`);
  process.exit(1);
}
const cartellaAttiva = join(radice, attiva);
const script = JSON.parse(readFileSync(join(cartellaAttiva, 'package.json'), 'utf8')).scripts ?? {};

// Un percorso: lettere, cifre, punti, trattini e barre, con un'estensione nota o una barra finale.
// Esclude i modelli (*.stories.tsx, <nome>, capitolo-NN) e i frammenti di codice.
const percorso = /^(?:\.\.?\/)?[\w.-]+(?:\/[\w.-]+)*(?:\.(?:md|ts|tsx|json|css|mjs|html)|\/)$/;

const errori = [];
let controllati = 0;
const righe = testo.split('\n');
righe.forEach((riga, i) => {
  for (const [, citato] of riga.matchAll(/`([^`]+)`/g)) {
    const comando = citato.match(/^npm run ([\w:-]+)$/);
    if (comando) {
      controllati++;
      if (!(comando[1] in script)) errori.push(`${i + 1}: \`${citato}\` non esiste in ${attiva}/package.json`);
      continue;
    }
    if (!percorso.test(citato) || !citato.includes('/') || citato.includes('NN')) continue;
    controllati++;
    const base = /^(design-system|ai)\//.test(citato) ? radice : cartellaAttiva;
    if (!existsSync(join(base, citato))) errori.push(`${i + 1}: \`${citato}\` non esiste`);
  }
});

if (errori.length) {
  console.error(`${nome}: ${errori.length} rimandi rotti su ${controllati}`);
  for (const e of errori) console.error(`  riga ${e}`);
  process.exit(1);
}
console.log(`${nome}: ${controllati} rimandi controllati, tutti esistono (versione attiva ${attiva}).`);
