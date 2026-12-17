// Controlla chi tocca i controlli. Uno script di controllo, un test o il suo elenco di eccezioni
// si cambia solo dopo averlo chiesto (CLAUDE.md, "Come lavorare"): un controllo indebolito lascia
// passare `npm run check` senza che nessuno se ne accorga. Questo script non impedisce la
// modifica: chiede che il commit la dichiari, con una riga
//
//   Controllo-modificato: <motivo>
//
// nel messaggio. La riga può scriverla anche un assistente: serve a rendere la modifica
// visibile in revisione, dove la guarda chi possiede il sistema (capitolo 18).
//
// Uso, dalla radice del repository:
//   node ai/controlla-controlli.mjs --messaggio <file>   prima del commit (hook commit-msg):
//                                                         guarda i file in stage e il messaggio
//   node ai/controlla-controlli.mjs --da <riferimento>   nella pipeline: guarda ogni commit tra
//                                                         il riferimento e HEAD, esclusi i merge
// Esce con codice 1 se un commit tocca un controllo senza la riga.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Gli script di controllo dell'elenco di CLAUDE.md, in ogni cartella che li ha, più quelli
// arrivati dopo: questo script, il controllo dei debiti, del pacchetto e dell'applicazione,
// gli hook e il workflow dei controlli.
const CONTROLLI = [
  /(^|\/)tokens\/[^/]+\.mjs$/,
  /(^|\/)styles\/lint\.mjs$/,
  /(^|\/)src\/i18n\/controlla(-formati)?\.mjs$/,
  /(^|\/)src\/date\/controlla-date\.mjs$/,
  /\.test\.(mjs|ts)$/,
  /^ai\/controlla-[\w-]+\.mjs$/,
  /(^|\/)docs\/controlla-debiti\.mjs$/,
  /(^|\/)scripts\/controlla-[\w-]+\.mjs$/,
  /^\.githooks\//,
  /^\.github\/workflows\/check\.yml$/,
];
const RIGA = /^Controllo-modificato:[ \t]*\S/m;

const git = (...argomenti) => execFileSync('git', argomenti, { encoding: 'utf8' });
const controlliToccati = (file) => file.split('\n').filter((f) => f && CONTROLLI.some((r) => r.test(f)));

const [modo, valore] = process.argv.slice(2);
const errori = [];

if (modo === '--messaggio' && valore) {
  // Le righe che iniziano con # sono i commenti di git, non il messaggio.
  const messaggio = readFileSync(valore, 'utf8').split('\n').filter((r) => !r.startsWith('#')).join('\n');
  const toccati = controlliToccati(git('diff', '--cached', '--name-only'));
  if (toccati.length && !RIGA.test(messaggio)) {
    errori.push(`il commit modifica ${toccati.length} file di controllo:\n${toccati.map((f) => `    ${f}`).join('\n')}`);
  }
} else if (modo === '--da' && valore) {
  const commit = git('rev-list', '--no-merges', `${valore}..HEAD`).split('\n').filter(Boolean);
  for (const c of commit) {
    const toccati = controlliToccati(git('diff-tree', '--no-commit-id', '--name-only', '-r', c));
    if (toccati.length && !RIGA.test(git('log', '-1', '--format=%B', c))) {
      errori.push(`${c.slice(0, 7)} modifica ${toccati.length} file di controllo:\n${toccati.map((f) => `    ${f}`).join('\n')}`);
    }
  }
} else {
  console.error('Uso: node ai/controlla-controlli.mjs --messaggio <file> | --da <riferimento>');
  process.exit(2);
}

if (errori.length) {
  for (const e of errori) console.error(`  ${e}`);
  console.error('\nUn controllo si cambia solo dopo averlo chiesto. Se è stato chiesto, scrivilo nel messaggio');
  console.error('del commit con una riga "Controllo-modificato: <motivo>".');
  process.exit(1);
}
console.log('Controlli: nessuna modifica a uno script di controllo senza la riga "Controllo-modificato:".');
