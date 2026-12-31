// Genera tokens.css e tokens.ts da tokens.json.
// Uso: node tokens/build.mjs           (scrive i file)
//      node tokens/build.mjs --check   (esce con errore se i file generati non sono aggiornati)

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cssName, collectTokens, collectOverrides, refTarget, resolveValue, indexByPath, hexFromComponents } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(here, 'tokens.json');
const OUT_CSS = join(here, 'tokens.css');
const OUT_TS = join(here, 'tokens.ts');

const tokensJson = JSON.parse(readFileSync(SOURCE, 'utf8'));
const tokens = collectTokens(tokensJson);
const byPath = indexByPath(tokens);

// Temi e marchi: [data-theme="dark"] e [data-brand="marchio-2"] sostituiscono alcuni ruoli.
// Il selettore è un attributo, non :root: così un tema si applica anche a un singolo contenitore.
// I marchi vengono prima dei temi. I due selettori hanno la stessa specificità, quindi sullo stesso
// elemento vince il blocco scritto dopo: se marchio e tema sostituiscono lo stesso ruolo (focus),
// vale il tema, che ha il contrasto controllato sul proprio fondo.
const brands = collectOverrides(tokensJson, 'brands');
const themes = collectOverrides(tokensJson, 'themes');
// Ruoli che almeno un marchio sostituisce.
const brandRoles = new Set(brands.flatMap((b) => b.tokens.map((t) => t.path)));

const overrides = [
  ...brands.map((o) => ({ ...o, selector: `[data-brand="${o.name}"]` })),
  ...themes.flatMap((o) => {
    const block = { ...o, selector: `[data-theme="${o.name}"]`, scheme: o.colorScheme };
    // Se il marchio sta su un elemento dentro quello del tema, la variabile più vicina sarebbe
    // quella del marchio. Questo secondo blocco ripete, sull'elemento del marchio, i ruoli che
    // tema e marchio sostituiscono entrambi: così il tema vince anche quando sono annidati.
    const shared = o.tokens.filter((t) => brandRoles.has(t.path));
    if (shared.length === 0) return [block];
    return [block, { name: o.name, tokens: shared, selector: `[data-theme="${o.name}"] [data-brand]` }];
  }),
];

// Lo schema del tema di partenza, quello dei ruoli di semantic: chiaro. I temi di themes
// dichiarano il proprio in $extensions, e il loro blocco lo sostituisce: ha la stessa
// specificità di :root e viene dopo nel file.
const BASE_SCHEME = 'light';

// Un blocco CSS per tema o marchio. rows: coppie [nome della variabile, valore].
function overrideBlock(o, rows) {
  const lines = [`${o.selector} {`];
  // color-scheme, perché i controlli nativi (barre di scorrimento, campi) seguano il tema.
  // Il valore è quello dichiarato dal tema (light o dark), non il suo nome.
  if (o.scheme) lines.push(`  color-scheme: ${o.scheme};`);
  for (const [name, value] of rows) lines.push(`  ${name}: ${value};`);
  lines.push('}', '');
  return lines;
}

// Valore di un token senza riferimenti, nella forma che il CSS accetta.
function formatValue(type, value) {
  switch (type) {
    case 'color':
      return hexFromComponents(value.components);
    case 'dimension':
      return `${value.value}${value.unit}`;
    case 'fontFamily': {
      const names = Array.isArray(value) ? value : [value];
      return names.map((n) => (/\s/.test(n) ? `"${n}"` : n)).join(', ');
    }
    default:
      return String(value); // fontWeight, number
  }
}

// Valore CSS di un token. Un riferimento diventa var(--nome), così il CSS resta leggibile
// e cambiare un primitivo cambia tutti i semantici che lo usano.
function cssValue(token) {
  const target = refTarget(token.value);
  if (target !== null) return `var(${cssName(target)})`;
  return formatValue(token.type, token.value);
}

// Il gruppo di primo livello (color, space, typography...) diventa un commento nel CSS.
function topGroup(path) {
  return path.split('.')[0];
}

export function buildCss() {
  const lines = [
    '/*',
    ' * Generato da tokens/build.mjs a partire da tokens.json. Non modificare a mano.',
    ' * Per cambiare un valore, cambia tokens.json e rigenera: npm run build:tokens',
    ' */',
    ':root {',
    // Il tema di partenza è chiaro, e lo dichiara come i temi di themes: senza questa riga, con
    // <meta name="color-scheme" content="light dark"> e il sistema operativo scuro, una pagina
    // nel tema chiaro avrebbe barre di scorrimento e controlli nativi scuri.
    `  color-scheme: ${BASE_SCHEME};`,
    '',
  ];
  let current = null;
  for (const token of tokens) {
    const group = topGroup(token.path);
    if (group !== current) {
      if (current !== null) lines.push('');
      lines.push(`  /* ${group} */`);
      current = group;
    }
    lines.push(`  ${cssName(token.path)}: ${cssValue(token)};`);
  }
  lines.push('}', '');
  for (const o of overrides) {
    lines.push(...overrideBlock(o, o.tokens.map((t) => [cssName(t.path), cssValue(t)])));
  }
  return lines.join('\n');
}

export function buildTs() {
  const resolved = {};
  const cssVars = {};
  for (const token of tokens) {
    // Il tipo è quello del token di partenza: un riferimento eredita il valore finale.
    const raw = resolveValue(byPath, token.path);
    resolved[token.path] = formatValue(token.type, raw);
    cssVars[token.path] = cssName(token.path);
  }
  const row = (k, v) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`;
  const lines = [
    '// Generato da tokens/build.mjs a partire da tokens.json. Non modificare a mano.',
    '',
    '// Valori pronti per il CSS: i riferimenti sono già sostituiti con il valore finale.',
    'export const tokens = {',
    ...Object.entries(resolved).map(([k, v]) => row(k, v)),
    '} as const;',
    '',
    '// Ogni nome di token è un tipo: un nome sbagliato non compila.',
    'export type TokenName = keyof typeof tokens;',
    '',
    '// I token di colore, per gli strumenti che li devono trattare a parte.',
    'export type ColorToken = Extract<TokenName, `color.${string}`>;',
    '',
    '// Nome della variabile CSS di ogni token.',
    'export const cssVar: Record<TokenName, string> = {',
    ...Object.entries(cssVars).map(([k, v]) => row(k, v)),
    '};',
    '',
  ];
  return lines.join('\n');
}

// Nome del token nel tema di Tailwind 4: il prefisso decide quali utility lo usano.
// I primitivi (color.brand, color.neutral...) non entrano: nelle utility vanno solo i semantici.
// Resta fuori anche layout.list.max: è un'altezza (l'elenco della combo box), e nel namespace
// --container-* diventerebbe una larghezza (max-w-list-max).
const THEME_RULES = [
  [/^semantic\.color\./, (p) => cssName(p)],
  [/^space\./, (p) => `--spacing-${p.split('.').slice(1).join('-')}`],
  [/^radius\./, (p) => `--radius-${p.split('.').slice(1).join('-')}`],
  [/^typography\.fontSize\./, (p) => `--text-${p.split('.').slice(2).join('-')}`],
  [/^typography\.fontFamily\./, (p) => `--font-${p.split('.').slice(2).join('-')}`],
  [/^typography\.fontWeight\./, (p) => `--font-weight-${p.split('.').slice(2).join('-')}`],
  [/^typography\.lineHeight\./, (p) => `--leading-${p.split('.').slice(2).join('-')}`],
  [/^layout\.breakpoint\./, (p) => `--breakpoint-${p.split('.').slice(2).join('-')}`],
  // Altezza minima dei controlli: min-h-target-min.
  [/^target\./, (p) => `--spacing-target-${p.split('.').slice(1).join('-')}`],
  // Larghezza della colonna della griglia: min-w-column-min.
  [/^layout\.column\./, (p) => `--container-${p.split('.').slice(1).join('-')}`],
];

// Le soglie di layout servono anche ai contenitori (@md:, @lg:): stesso valore, altro namespace.
function themeNames(path) {
  for (const [re, name] of THEME_RULES) {
    if (!re.test(path)) continue;
    const primary = name(path);
    if (/^layout\.breakpoint\./.test(path)) return [primary, primary.replace('--breakpoint-', '--container-')];
    return [primary];
  }
  return [];
}

// Il tema predefinito si svuota per intero, così contiene solo i token del sistema.
// Svuotare un namespace alla volta non basta: --font-*: initial, per esempio, lascia
// --font-weight-bold, e restano ombre, sfocature, animazioni, spaziatura delle lettere.
const THEME_NAMESPACES = ['--*'];

export function buildTheme() {
  const lines = [
    '/*',
    ' * Generato da tokens/build.mjs a partire da tokens.json. Non modificare a mano.',
    ' * Tailwind legge questo blocco con @import in styles/app.css.',
    ' */',
    '@theme {',
    ...THEME_NAMESPACES.map((ns) => `  ${ns}: initial;`),
  ];
  let current = null;
  for (const token of tokens) {
    const names = themeNames(token.path);
    if (names.length === 0) continue;
    const group = topGroup(token.path);
    if (group !== current) {
      lines.push('', `  /* ${group} */`);
      current = group;
    }
    // Il tema contiene valori finali. Un riferimento come var(--color-brand-600) funzionerebbe
    // solo se la pagina carica anche tokens.css: i primitivi nel tema non ci sono.
    const value = formatValue(token.type, resolveValue(byPath, token.path));
    for (const name of names) lines.push(`  ${name}: ${value};`);
  }
  lines.push('}', '');
  // @theme accetta solo variabili: lo schema del tema di partenza sta in un blocco a sé, prima
  // dei blocchi dei temi, che lo sostituiscono.
  lines.push(':root {', `  color-scheme: ${BASE_SCHEME};`, '}', '');
  // Lo stesso tema, con valori finali: Tailwind non carica tokens.css, e le utility leggono queste variabili.
  for (const o of overrides) {
    const rows = o.tokens.flatMap((t) => {
      const value = formatValue(t.type, resolveValue(byPath, refTarget(t.value)));
      return themeNames(t.path).map((name) => [name, value]);
    });
    if (rows.length) lines.push(...overrideBlock(o, rows));
  }
  return lines.join('\n');
}

const check = process.argv.includes('--check');
const OUT_THEME = join(here, 'theme.css');
const outputs = [
  [OUT_CSS, buildCss()],
  [OUT_TS, buildTs()],
  [OUT_THEME, buildTheme()],
];

if (check) {
  let stale = [];
  for (const [file, content] of outputs) {
    let current = '';
    try {
      current = readFileSync(file, 'utf8');
    } catch {
      // file mancante: è stale
    }
    // Le fini riga non contano: su Windows Git può scrivere i file con \r\n.
    if (current.replace(/\r\n/g, '\n') !== content) stale.push(file);
  }
  if (stale.length) {
    console.error('File generati non aggiornati (esegui npm run build:tokens):');
    for (const f of stale) console.error('  ' + f);
    process.exit(1);
  }
  console.log('File generati aggiornati.');
} else {
  for (const [file, content] of outputs) {
    writeFileSync(file, content, 'utf8');
    console.log('scritto ' + file);
  }
}
