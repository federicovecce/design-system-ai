// Controlla che CLAUDE.md e i file di ai/ non rimandino al nulla, e che la versione attiva
// sia scritta in un punto solo.
// Una regola che cita un file spostato o un comando rinominato non dà errori: l'assistente
// la legge, cerca il file, non lo trova e sceglie da solo. Questo script lo trova prima.
//
// Verifica tre cose:
// 1. ogni percorso scritto tra apici inversi esiste: quelli che iniziano con design-system/,
//    ai/ o book/ dalla radice del repository, gli altri (src/..., tokens/..., docs/...) dalla
//    versione attiva dichiarata in CLAUDE.md;
// 2. ogni comando `npm run <nome>` esiste negli script della versione attiva;
// 3. la versione attiva è scritta per intero solo dove serve: i file di ai/ non nominano
//    nessuna cartella design-system/capitolo-NN (i loro percorsi sono relativi alla versione
//    attiva), e le righe del README principale che indicano la versione attiva nominano quella
//    di CLAUDE.md. Così il passaggio a una versione nuova è una riga di CLAUDE.md, più le righe
//    che questo controllo segnala.
//
// Uso, dalla radice del repository: node ai/controlla-regole.mjs [file]
// Senza argomenti controlla CLAUDE.md, i file .md di ai/ e il README principale.
// Con un file controlla solo i rimandi di quel file, con la versione attiva scritta nel file stesso.
// Esce con codice 1 se trova un problema.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function versioneAttiva(file) {
  const testo = readFileSync(file, 'utf8');
  return testo.match(/Versione attiva: `(design-system\/capitolo-\d+)\/?`/)?.[1];
}

// Un percorso: lettere, cifre, punti, trattini e barre, con un'estensione nota o una barra finale.
// Esclude i modelli (*.stories.tsx, <nome>, capitolo-NN) e i frammenti di codice.
const percorso = /^(?:\.\.?\/)?[\w.-]+(?:\/[\w.-]+)*(?:\.(?:md|ts|tsx|json|css|mjs|html)|\/)$/;

function controllaRimandi(file, attiva) {
  const nome = relative(radice, file);
  const cartellaAttiva = join(radice, attiva);
  const script = JSON.parse(readFileSync(join(cartellaAttiva, 'package.json'), 'utf8')).scripts ?? {};
  const errori = [];
  let controllati = 0;
  readFileSync(file, 'utf8').split('\n').forEach((riga, i) => {
    for (const [, citato] of riga.matchAll(/`([^`]+)`/g)) {
      const comando = citato.match(/^npm run ([\w:-]+)$/);
      if (comando) {
        controllati++;
        if (!(comando[1] in script)) errori.push(`${nome}:${i + 1}: \`${citato}\` non esiste in ${attiva}/package.json`);
        continue;
      }
      if (!percorso.test(citato) || !citato.includes('/') || citato.includes('NN')) continue;
      controllati++;
      const base = /^(design-system|ai|book)\//.test(citato) ? radice : cartellaAttiva;
      if (!existsSync(join(base, citato))) errori.push(`${nome}:${i + 1}: \`${citato}\` non esiste`);
    }
  });
  return { errori, controllati };
}

// Le righe che nominano una versione dove dovrebbe esserci solo quella attiva.
function controllaVersioni(attiva) {
  const errori = [];
  const cartellaAi = join(radice, 'ai');
  for (const f of readdirSync(cartellaAi).filter((f) => f.endsWith('.md'))) {
    readFileSync(join(cartellaAi, f), 'utf8').split('\n').forEach((riga, i) => {
      const trovata = riga.match(/design-system\/capitolo-\d+/);
      if (trovata) errori.push(`ai/${f}:${i + 1}: nomina \`${trovata[0]}\`: scrivi il percorso relativo alla versione attiva, indicata in CLAUDE.md`);
    });
  }
  // Nel README principale: la riga dell'albero marcata "(attiva)" e il comando di avvio.
  readFileSync(join(radice, 'README.md'), 'utf8').split('\n').forEach((riga, i) => {
    const indicaAttiva = /\(attiva\)/.test(riga) || /^cd .*design-system\/capitolo-\d+/.test(riga);
    const versione = riga.match(/capitolo-\d+/)?.[0];
    if (indicaAttiva && versione && !attiva.endsWith(versione)) {
      errori.push(`README.md:${i + 1}: indica \`${versione}\` come versione attiva, ma CLAUDE.md dice \`${attiva}\``);
    }
  });
  return errori;
}

const argomento = process.argv[2];
const risultati = [];
let erroriVersioni = [];

if (argomento) {
  const file = resolve(radice, argomento);
  const attiva = versioneAttiva(file);
  if (!attiva) {
    console.error(`${relative(radice, file)}: manca la riga "Versione attiva: \`design-system/capitolo-NN/\`".`);
    process.exit(1);
  }
  risultati.push({ nome: relative(radice, file), attiva, ...controllaRimandi(file, attiva) });
} else {
  const claude = join(radice, 'CLAUDE.md');
  const attiva = versioneAttiva(claude);
  if (!attiva) {
    console.error('CLAUDE.md: manca la riga "Versione attiva: `design-system/capitolo-NN/`".');
    process.exit(1);
  }
  const daControllare = [claude, ...readdirSync(join(radice, 'ai')).filter((f) => f.endsWith('.md')).map((f) => join(radice, 'ai', f))];
  for (const f of daControllare) risultati.push({ nome: relative(radice, f), attiva, ...controllaRimandi(f, attiva) });
  erroriVersioni = controllaVersioni(attiva);
}

let falliti = erroriVersioni.length;
for (const r of risultati) {
  if (r.errori.length) {
    falliti += r.errori.length;
    console.error(`${r.nome}: ${r.errori.length} rimandi rotti su ${r.controllati}`);
    for (const e of r.errori) console.error(`  ${e}`);
  } else {
    console.log(`${r.nome}: ${r.controllati} rimandi controllati, tutti esistono (versione attiva ${r.attiva}).`);
  }
}
if (erroriVersioni.length) {
  console.error(`${erroriVersioni.length} righe nominano una cartella di versione dove non devono:`);
  for (const e of erroriVersioni) console.error(`  ${e}`);
}
if (falliti) process.exit(1);
if (!argomento) console.log('Versione attiva: scritta per intero solo in CLAUDE.md e nelle righe del README che la indicano.');
