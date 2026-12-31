// Controlla le classi Tailwind usate in src/. Adattato da pacchetto/styles/lint.mjs.
// Cinque regole:
// 1. niente valori arbitrari (bg-[#1f6f78], p-[13px]): il valore non segue il token;
// 2. niente scala numerica (p-4, gap-2, w-8): il tema ha solo i nomi dei token (p-md, gap-sm);
// 3. niente dimensioni con i nomi della spaziatura (max-w-md vale 16px, non 48rem);
// 4. ogni classe deve esistere: o è una utility nel CSS compilato, o è una classe di un
//    componente del pacchetto. Così cadono bg-blue-500, shadow-sm e i refusi, che Tailwind
//    ignora in silenzio;
// 5. niente variante dark: (dark:bg-surface-subtle): il tema cambia i ruoli da solo.
// La regola 4 legge il CSS compilato in dist/controllo-css: lo script npm run lint:css
// lo produce prima di questo controllo.
// Uso: node scripts/controlla-classi.mjs

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const SCAN = ['src'];
const COMPILATO = join(ROOT, 'dist', 'controllo-css');
const PACCHETTO = join(ROOT, 'node_modules', '@federicovecce', 'design-system');

// Tutti i file di un tipo, in qualsiasi sottocartella.
function files(dir, re) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full, re);
    return re.test(entry.name) ? [full] : [];
  });
}

// I nomi delle classi dichiarate in un CSS: .hover\:bg-action-primary-hover diventa
// hover:bg-action-primary-hover, togliendo le barre che proteggono i caratteri speciali.
function classesIn(css) {
  const out = new Set();
  for (const m of css.matchAll(/\.((?:\\.|[\w-])+)/g)) out.add(m[1].replace(/\\(.)/g, '$1'));
  return out;
}

const compilati = files(COMPILATO, /\.css$/);
if (compilati.length === 0) {
  console.error('Manca il CSS compilato in dist/controllo-css: esegui npm run lint:css, non questo script da solo.');
  process.exit(1);
}
const known = new Set();
for (const file of compilati) {
  for (const name of classesIn(readFileSync(file, 'utf8'))) known.add(name);
}
// Le classi dei componenti del pacchetto, già in CSS.
for (const name of classesIn(readFileSync(join(PACCHETTO, 'dist-lib', 'components.css'), 'utf8'))) {
  known.add(name);
}
// Classi senza stile che il pacchetto usa come aggancio, come querySelector('.combo-box__input').
for (const m of readFileSync(join(PACCHETTO, 'dist-lib', 'index.js'), 'utf8').matchAll(/['"`]\.([\w-]+)/g)) {
  known.add(m[1]);
}

const SPACING = 'p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y'
  + '|w|h|size|min-w|min-h|max-w|max-h|inset|inset-x|inset-y|top|right|bottom|left|start|end|translate-x|translate-y';
const RULES = [
  { test: (c) => /\[[^\]]*\]/.test(c), msg: 'valore arbitrario: usa un token del tema' },
  {
    // La parte dopo l'ultimo ":" è la utility; il prefisso è la variante (md:, hover:).
    test: (c) => new RegExp(`^-?(${SPACING})-\\d`).test(c.split(':').pop()),
    msg: 'scala numerica: usa il nome del token (p-md, gap-sm)',
  },
  {
    // max-w-md, w-sm...: Tailwind cerca il nome prima nella scala di spaziatura, quindi
    // max-w-md vale 16px, non una larghezza di contenitore. Compila, ma quasi mai è voluto.
    test: (c) => /^(w|h|size|min-w|min-h|max-w|max-h)-(xs|sm|md|lg|xl)$/.test(c.split(':').pop()),
    msg: 'dimensione presa dalla scala di spaziatura: per una larghezza usa max-w-(--container-md)',
  },
  {
    // dark:bg-..., md:dark:text-...: una variante tra i prefissi.
    test: (c) => c.split(':').slice(0, -1).includes('dark'),
    msg: 'variante dark: il tema scuro cambia i ruoli semantici, non servono classi per tema',
  },
  { test: (c) => !known.has(c), msg: 'classe che non esiste nel tema né nei componenti' },
];

// class="...", class='...', className="...", className={'...'} e el.className = '...'.
const CLASS_ATTR = /\bclass(?:Name)?\s*=\s*(?:\{\s*)?(["'`])([^"'`]*)\1/g;

const errors = [];
let controllate = 0;
for (const dir of SCAN) {
  for (const file of files(join(ROOT, dir), /\.(html|js|jsx|ts|tsx)$/)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(CLASS_ATTR)) {
      if (m[2].includes('${')) continue; // classe composta a runtime: non si può controllare qui
      const line = text.slice(0, m.index).split('\n').length;
      for (const cls of m[2].split(/\s+/).filter(Boolean)) {
        controllate += 1;
        // Una classe che viola una regola dà un solo messaggio: il primo è il più preciso.
        const rule = RULES.find((r) => r.test(cls));
        if (rule) errors.push(`${relative(ROOT, file)}:${line}: "${cls}" — ${rule.msg}`);
      }
    }
  }
}

if (errors.length) {
  console.error(errors.length === 1 ? '1 classe non ammessa:' : `${errors.length} classi non ammesse:`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log(`Classi: ${controllate} usate in src/, tutte ammesse.`);
