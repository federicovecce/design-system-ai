// Controlla che CLAUDE.md, i file di ai/, applicazione/CLAUDE.md e i file di applicazione/ai/
// non rimandino al nulla,
// e che la versione attiva sia scritta in un punto solo.
// Una regola che cita un file spostato o un comando rinominato non dà errori: l'assistente
// la legge, cerca il file, non lo trova e sceglie da solo. Questo script lo trova prima.
//
// Verifica cinque cose:
// 1. ogni percorso scritto tra apici inversi esiste: quelli che iniziano con design-system/,
//    ai/, book/ o applicazione/ dalla radice del repository, gli altri (src/..., tokens/..., docs/...) dalla
//    versione attiva dichiarata in CLAUDE.md;
// 2. ogni comando `npm run <nome>` esiste negli script della versione attiva;
// 3. la versione attiva è scritta per intero solo dove serve: i file di ai/ non nominano
//    nessuna cartella design-system/capitolo-NN (i loro percorsi sono relativi alla versione
//    attiva), e le righe del README principale che indicano la versione attiva nominano quella
//    di CLAUDE.md. In CLAUDE.md ogni cartella design-system/capitolo-NN scritta per intero è
//    quella attiva, e la cartella in cui entrano l'hook .githooks/pre-commit e i workflow di
//    .github/workflows/ è quella attiva: altrimenti, cambiando versione, le righe rimaste
//    indietro punterebbero a una cartella storica che esiste, e nessun rimando risulterebbe rotto.
//    Così il passaggio a una versione nuova cambia la riga della versione attiva, e questo
//    controllo segnala tutte le altre.
// 4. applicazione/CLAUDE.md e i file di applicazione/ai/, con le loro basi: i percorsi partono da applicazione/ (book/ e
//    design-system/, applicazione/ e pacchetto/ dalla radice), gli `npm run` sono quelli di applicazione/package.json, e i
//    percorsi dentro node_modules/ del pacchetto si cercano nel file .tgz che package.json
//    installa, così il controllo non chiede npm install. I file devono citare la versione del
//    pacchetto installata e, se nomina una cartella design-system/capitolo-NN, quella attiva.
//
// 5. CLAUDE.md e applicazione/CLAUDE.md restano sotto due tetti: 200 righe ciascuno (l'obiettivo
//    della documentazione di Claude Code) e 32 KiB (il limite predefinito di Codex). Il limite di
//    Codex vale per la somma dei file che unisce: avviato in applicazione/, legge il file della
//    radice e quello della cartella, quindi il tetto in byte vale anche per i due file insieme.
//    Il segnale vero di un file troppo lungo è una regola ignorata (capitolo 16); il tetto ferma
//    la crescita prima.
//
// Uso, dalla radice del repository: node ai/controlla-regole.mjs [file]
// Senza argomenti controlla CLAUDE.md, i file .md di ai/, il README principale,
// applicazione/CLAUDE.md e i file .md di applicazione/ai/.
// Con un file controlla solo i rimandi di quel file, con la versione attiva scritta nel file stesso
// (per i file dell'applicazione, quella del CLAUDE.md della radice).
// Esce con codice 1 se trova un problema.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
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
      const base = /^(design-system|ai|book|applicazione)\//.test(citato) ? radice : cartellaAttiva;
      if (!existsSync(join(base, citato))) errori.push(`${nome}:${i + 1}: \`${citato}\` non esiste`);
    }
  });
  return { errori, controllati };
}

// I file dentro un pacchetto .tgz di npm (un archivio tar compresso, con i file sotto package/):
// nome del file → contenuto.
function fileDelPacchetto(tgz) {
  const tar = gunzipSync(readFileSync(tgz));
  const file = new Map();
  const testo = (inizio, lunghezza) => tar.subarray(inizio, inizio + lunghezza).toString('utf8').replace(/\0.*$/s, '');
  for (let pos = 0; pos + 512 <= tar.length && tar[pos] !== 0; ) {
    const prefisso = testo(pos + 345, 155);
    const nome = (prefisso ? `${prefisso}/` : '') + testo(pos, 100);
    const dimensione = parseInt(testo(pos + 124, 12).trim() || '0', 8);
    file.set(nome.replace(/^package\//, ''), tar.subarray(pos + 512, pos + 512 + dimensione));
    pos += 512 + Math.ceil(dimensione / 512) * 512;
  }
  return file;
}

// Un file dell'applicazione (il suo CLAUDE.md o un file di applicazione/ai/): percorsi, comandi,
// pacchetto installato e versione attiva.
function controllaApplicazione(file, attiva) {
  const cartella = join(radice, 'applicazione');
  const nome = relative(radice, file);
  const pkg = JSON.parse(readFileSync(join(cartella, 'package.json'), 'utf8'));
  const script = pkg.scripts ?? {};
  // Il pacchetto del design system: la dipendenza installata da un file .tgz.
  const [nomePacchetto, origine] = Object.entries(pkg.dependencies ?? {}).find(([, v]) => /^file:.*\.tgz$/.test(v)) ?? [];
  const tgz = origine && resolve(cartella, origine.slice('file:'.length));
  const contenuto = tgz && existsSync(tgz) ? fileDelPacchetto(tgz) : null;
  const versionePacchetto = contenuto?.has('package.json') ? JSON.parse(contenuto.get('package.json').toString('utf8')).version : undefined;
  const prefissoPacchetto = nomePacchetto && `node_modules/${nomePacchetto}/`;
  const errori = [];
  let controllati = 0;
  if (nomePacchetto && !contenuto) errori.push(`${nome}: il pacchetto ${origine} di applicazione/package.json non esiste`);
  readFileSync(file, 'utf8').split('\n').forEach((riga, i) => {
    const dove = `${nome}:${i + 1}`;
    for (const [, citato] of riga.matchAll(/`([^`]+)`/g)) {
      const comando = citato.match(/^npm run ([\w:-]+)$/);
      if (comando) {
        controllati++;
        if (!(comando[1] in script)) errori.push(`${dove}: \`${citato}\` non esiste in applicazione/package.json`);
        continue;
      }
      if (/^design-system\/capitolo-\d+\/?$/.test(citato)) {
        controllati++;
        if (citato.replace(/\/$/, '') !== attiva) errori.push(`${dove}: nomina \`${citato}\`, ma la versione attiva in CLAUDE.md è \`${attiva}\``);
        continue;
      }
      // I percorsi del pacchetto hanno lo scope (@nome/), che il modello dei percorsi non ammette.
      if (prefissoPacchetto && citato.startsWith(prefissoPacchetto) && percorso.test(citato.slice(prefissoPacchetto.length) || 'x/')) {
        controllati++;
        const interno = citato.slice(prefissoPacchetto.length);
        const esiste = interno === '' || contenuto?.has(interno) || [...(contenuto?.keys() ?? [])].some((n) => n.startsWith(interno.endsWith('/') ? interno : `${interno}/`));
        if (contenuto && !esiste) errori.push(`${dove}: \`${citato}\` non è nel pacchetto ${relative(radice, tgz)}`);
        continue;
      }
      if (!percorso.test(citato) || !citato.includes('/') || citato.includes('NN')) continue;
      if (citato.startsWith('node_modules/')) continue;
      controllati++;
      const base = /^(design-system|book|applicazione|pacchetto)\//.test(citato) ? radice : cartella;
      if (!existsSync(join(base, citato))) errori.push(`${dove}: \`${citato}\` non esiste`);
    }
    // La versione del pacchetto scritta nel file è quella che package.json installa.
    for (const [, scritta] of riga.matchAll(/versione (\d+\.\d+\.\d+)/g)) {
      if (versionePacchetto && riga.includes(prefissoPacchetto) && scritta !== versionePacchetto) {
        errori.push(`${dove}: dice versione ${scritta}, ma applicazione/package.json installa la ${versionePacchetto}`);
      }
    }
  });
  return { nome, attiva, errori, controllati };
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
  // In CLAUDE.md, nell'hook prima del commit e nei workflow: solo la versione attiva.
  const daGuardare = [
    'CLAUDE.md',
    '.githooks/pre-commit',
    ...(existsSync(join(radice, '.github', 'workflows'))
      ? readdirSync(join(radice, '.github', 'workflows')).filter((f) => /\.ya?ml$/.test(f)).map((f) => `.github/workflows/${f}`)
      : []),
  ].filter((f) => existsSync(join(radice, f)));
  for (const f of daGuardare) {
    readFileSync(join(radice, f), 'utf8').split('\n').forEach((riga, i) => {
      for (const [trovata] of riga.matchAll(/design-system\/capitolo-\d+/g)) {
        if (trovata !== attiva) errori.push(`${f}:${i + 1}: nomina \`${trovata}\`, ma la versione attiva in CLAUDE.md è \`${attiva}\``);
      }
    });
  }
  return errori;
}

// Tetti di lunghezza per i file di istruzioni: righe e byte.
const TETTO_RIGHE = 200;
const TETTO_BYTE = 32 * 1024;
let ultimaSomma = 0;
function controllaLunghezza() {
  const errori = [];
  let totale = 0;
  const presenti = ['CLAUDE.md', 'applicazione/CLAUDE.md'].filter((f) => existsSync(join(radice, f)));
  for (const f of presenti) {
    const testo = readFileSync(join(radice, f), 'utf8');
    const righe = testo.split('\n').length - (testo.endsWith('\n') ? 1 : 0);
    const byte = Buffer.byteLength(testo);
    totale += byte;
    if (righe > TETTO_RIGHE) errori.push(`${f}: ${righe} righe, oltre il tetto di ${TETTO_RIGHE}: sposta il dettaglio in docs/ o nel README del componente`);
    if (byte > TETTO_BYTE) errori.push(`${f}: ${byte} byte, oltre il tetto di ${TETTO_BYTE} (il limite predefinito di Codex)`);
  }
  // Codex unisce i file dalla radice alla cartella di partenza, e il limite vale per la somma.
  if (presenti.length > 1 && totale > TETTO_BYTE) {
    errori.push(`${presenti.join(' + ')}: ${totale} byte insieme, oltre il tetto di ${TETTO_BYTE}: Codex avviato in applicazione/ li unisce, e il limite vale per la somma`);
  }
  ultimaSomma = totale;
  return errori;
}

// Il CLAUDE.md dell'applicazione e i file .md di applicazione/ai/, se esistono.
function fileDellApplicazione() {
  const cartella = join(radice, 'applicazione');
  const cartellaAi = join(cartella, 'ai');
  return [
    ...(existsSync(join(cartella, 'CLAUDE.md')) ? [join(cartella, 'CLAUDE.md')] : []),
    ...(existsSync(cartellaAi) ? readdirSync(cartellaAi).filter((f) => f.endsWith('.md')).map((f) => join(cartellaAi, f)) : []),
  ];
}

const argomento = process.argv[2];
const risultati = [];
let erroriVersioni = [];

if (argomento && fileDellApplicazione().includes(resolve(radice, argomento))) {
  // I file dell'applicazione non dichiarano la versione attiva: la prendono dal CLAUDE.md della radice.
  risultati.push(controllaApplicazione(resolve(radice, argomento), versioneAttiva(join(radice, 'CLAUDE.md'))));
} else if (argomento) {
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
  erroriVersioni = [...controllaVersioni(attiva), ...controllaLunghezza()];
  for (const f of fileDellApplicazione()) risultati.push(controllaApplicazione(f, attiva));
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
  console.error(`${erroriVersioni.length} problemi di versione o di lunghezza dei file di istruzioni:`);
  for (const e of erroriVersioni) console.error(`  ${e}`);
}
if (falliti) process.exit(1);
if (!argomento) {
  console.log('Versione attiva: scritta per intero solo in CLAUDE.md e nelle righe del README che la indicano; hook e workflow entrano nella stessa cartella.');
  console.log(`Lunghezza: CLAUDE.md e applicazione/CLAUDE.md sotto ${TETTO_RIGHE} righe e ${TETTO_BYTE / 1024} KiB, anche insieme (${ultimaSomma} byte).`);
}
