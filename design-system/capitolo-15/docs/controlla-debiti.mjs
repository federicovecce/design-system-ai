// Controllo dei debiti dichiarati (capitolo 18): docs/debiti.md è l'elenco unico, e questo script
// impedisce che un debito cresca senza che nessuno se ne accorga.
// - Ogni riga della tabella ha un id, che cosa è, dove sta e chi lo chiude.
// - Un debito con un tetto numerico si misura: oggi i valori in pixel nel CSS dei componenti
//   (id "px"). Se la misura supera il tetto, il controllo fallisce. Chi chiude una parte del
//   debito abbassa il tetto nello stesso commit; alzarlo si chiede prima (CLAUDE.md).
// - Un debito con una data in "Entro" (AAAA-MM-GG) scaduta fa fallire il controllo: si chiude,
//   o chi possiede il sistema sposta la data e lo scrive. Senza data, lo script lo ricorda.
// Uso: node docs/controlla-debiti.mjs (dentro npm run check)

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = join(dirname(fileURLToPath(import.meta.url)), '..');
const testo = readFileSync(join(radice, 'docs', 'debiti.md'), 'utf8');

// Le righe della tabella: | Id | Debito | Dove | Chi lo chiude | Entro | Tetto |
const righe = testo
  .split('\n')
  .filter((r) => /^\|\s*`[\w-]+`\s*\|/.test(r))
  .map((r) => r.split('|').slice(1, -1).map((c) => c.trim()));

// Le misure che lo script sa fare, per id.
function pixelNeiComponenti() {
  const file = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? file(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
    );
  const trovati = [];
  for (const f of file(join(radice, 'components'))) {
    // I commenti non contano: un "1px" in una spiegazione non è un valore.
    const css = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    css.split('\n').forEach((riga, i) => {
      for (const m of riga.matchAll(/(?<![\w.-])\d+(\.\d+)?px\b/g)) trovati.push(`${relative(radice, f)}:${i + 1}: ${m[0]}`);
    });
  }
  return trovati;
}
const misure = { px: pixelNeiComponenti };

const oggi = new Date().toISOString().slice(0, 10);
const errori = [];
const avvisi = [];
const riepilogo = [];

if (!righe.length) errori.push('docs/debiti.md: nessuna riga nella tabella dei debiti');
for (const [idCella, debito, dove, chi, entro, tetto] of righe) {
  const id = idCella.replace(/`/g, '');
  if (!debito || !dove || !chi) errori.push(`${id}: servono il debito, dove sta e chi lo chiude`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(entro ?? '')) {
    if (entro < oggi) errori.push(`${id}: scaduto il ${entro}. Chiudilo, o chi possiede il sistema sposta la data e lo scrive`);
  } else {
    avvisi.push(`${id}: senza data in "Entro": la decide chi possiede il sistema`);
  }
  if (/^\d+$/.test(tetto ?? '')) {
    const misura = misure[id];
    if (!misura) {
      errori.push(`${id}: ha un tetto, ma lo script non sa misurarlo`);
      continue;
    }
    const trovati = misura();
    riepilogo.push(`${id}: ${trovati.length} su un tetto di ${tetto}`);
    if (trovati.length > Number(tetto)) {
      errori.push(`${id}: ${trovati.length}, oltre il tetto di ${tetto}. Il debito non cresce: usa un token, o chiedi prima di alzare il tetto.\n${trovati.map((t) => `      ${t}`).join('\n')}`);
    } else if (trovati.length < Number(tetto)) {
      errori.push(`${id}: ${trovati.length}, sotto il tetto di ${tetto}. Bene: abbassa il tetto a ${trovati.length} in docs/debiti.md, così non risale.`);
    }
  }
}

for (const a of avvisi) console.log(`  avviso: ${a}`);
if (errori.length) {
  console.error(errori.length === 1 ? '1 problema nei debiti dichiarati:' : `${errori.length} problemi nei debiti dichiarati:`);
  for (const e of errori) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`Debiti: ${righe.length} ${righe.length === 1 ? 'dichiarato' : 'dichiarati'} in docs/debiti.md${riepilogo.length ? `; ${riepilogo.join('; ')}` : ''}.`);
