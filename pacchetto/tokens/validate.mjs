// Controlla tokens.json prima della build. Esce con errore se trova problemi.
// Uso: node tokens/validate.mjs [percorso del file]

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cssName, collectTokens, collectOverrides, refTarget, resolveValue, indexByPath, COLOR_SCHEME_KEY } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] ?? join(here, 'tokens.json');

const ALLOWED_TYPES = new Set(['color', 'dimension', 'fontFamily', 'fontWeight', 'number']);
const errors = [];
const fail = (path, msg) => errors.push(`${path}: ${msg}`);

let root;
try {
  root = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
  console.error(`${file}: JSON non valido (${e.message})`);
  process.exit(1);
}

const tokens = collectTokens(root);
const byPath = indexByPath(tokens);

// La corrispondenza tra hex e components: ogni canale, moltiplicato per 255, deve essere
// a meno di mezzo punto dal byte esadecimale.
function hexMatchesComponents(hex, components) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return false;
  const bytes = [1, 2, 3].map((i) => parseInt(m[i], 16));
  return components.every((c, i) => Math.abs(c * 255 - bytes[i]) <= 0.5);
}

const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);

for (const token of tokens) {
  const { path, type, value } = token;

  if (type === undefined) {
    fail(path, 'manca $type: va scritto sul token o sul gruppo');
    continue;
  }
  if (!ALLOWED_TYPES.has(type)) {
    fail(path, `tipo "${type}" non ammesso (ammessi: ${[...ALLOWED_TYPES].join(', ')})`);
    continue;
  }

  // Un riferimento deve puntare a un token esistente dello stesso tipo, e non deve essere un ciclo.
  const target = refTarget(value);
  if (target !== null) {
    const t = byPath.get(target);
    if (!t) {
      fail(path, `riferimento {${target}} che non esiste`);
      continue;
    }
    if (t.type !== type) fail(path, `riferimento a {${target}}, che è di tipo "${t.type}" e non "${type}"`);
    try {
      resolveValue(byPath, path);
    } catch (e) {
      fail(path, e.message);
    }
    continue;
  }

  switch (type) {
    case 'color': {
      if (typeof value !== 'object' || value.colorSpace !== 'srgb') {
        fail(path, 'il colore deve avere colorSpace "srgb"');
        break;
      }
      if (!Array.isArray(value.components) || value.components.length !== 3 || !value.components.every((c) => isNumber(c) && c >= 0 && c <= 1)) {
        fail(path, 'components deve essere una lista di tre numeri tra 0 e 1');
        break;
      }
      // hex è facoltativo nello standard; se c'è, deve dire lo stesso colore di components.
      if (value.hex !== undefined && !hexMatchesComponents(value.hex, value.components)) {
        fail(path, `hex ${value.hex} non corrisponde a components`);
      }
      break;
    }
    case 'dimension': {
      if (typeof value !== 'object' || !isNumber(value.value) || !['px', 'rem'].includes(value.unit)) {
        fail(path, 'la dimensione deve avere value numerico e unit "px" o "rem"');
      }
      break;
    }
    case 'fontFamily': {
      const names = Array.isArray(value) ? value : [value];
      if (!names.length || !names.every((n) => typeof n === 'string' && n.length > 0)) {
        fail(path, 'fontFamily deve essere una stringa o una lista di stringhe');
      }
      break;
    }
    case 'fontWeight': {
      if (!isNumber(value) || value < 1 || value > 1000) fail(path, 'fontWeight deve essere un numero tra 1 e 1000');
      break;
    }
    case 'number': {
      if (!isNumber(value)) fail(path, 'number deve essere un numero');
      break;
    }
  }
}

// Struttura del file, su tutto l'albero (temi e marchi compresi):
// - un nome di token o di gruppo non contiene ".", "{" o "}", che servono ai riferimenti;
// - una chiave con "$" è una di quelle dello standard che il repository supporta;
// - un token (un oggetto con $value) non ha figli.
const CHIAVI_AMMESSE = new Set(['$value', '$type', '$description', '$extensions', '$deprecated', '$schema']);
const CHIAVI_NON_SUPPORTATE = new Set(['$root', '$extends', '$ref']);
const deprecati = [];
(function walk(node, path) {
  if (node === null || typeof node !== 'object' || Array.isArray(node)) return;
  const isToken = '$value' in node;
  for (const [key, child] of Object.entries(node)) {
    const where = path ? `${path}.${key}` : key;
    if (key.startsWith('$')) {
      if (CHIAVI_NON_SUPPORTATE.has(key)) fail(where, `${key} è prevista dallo standard, ma non è supportata da questo repository`);
      else if (!CHIAVI_AMMESSE.has(key)) fail(where, `proprietà sconosciuta ${key}`);
      continue;
    }
    if (/[.{}]/.test(key)) fail(where, `il nome "${key}" contiene ".", "{" o "}", che servono ai riferimenti`);
    if (isToken) {
      fail(where, 'un token con $value non può avere figli');
      continue;
    }
    walk(child, where);
  }
  if ('$deprecated' in node) deprecati.push({ path, isToken, value: node.$value, deprecated: node.$deprecated });
})(root, '');

// $deprecated: true, false (non deprecato: annulla il valore di un gruppo, come dice lo standard),
// oppure una stringa che dice che cosa usare. Su un gruppo se ne controlla solo la forma: gli
// avvisi di usage.mjs e le regole qui sotto leggono il campo sui token. Se la stringa nomina un token
// (un percorso con i punti, come semantic.color.action.primary), quel token deve esistere.
// Durante la migrazione, ogni tema e ogni marchio che sostituisce il nome nuovo sostituisce anche
// il vecchio (capitolo 18): altrimenti il vecchio nome perde il colore del tema o del marchio.
const gruppiDiPrimoLivello = new Set(Object.keys(root).filter((k) => !k.startsWith('$')));
const overrides = ['themes', 'brands'].flatMap((group) => collectOverrides(root, group).map((o) => ({ ...o, group })));
for (const d of deprecati) {
  if (d.path.startsWith('themes.') || d.path.startsWith('brands.')) {
    fail(d.path, '$deprecated si scrive sul token di base, non nella sostituzione di un tema o di un marchio');
    continue;
  }
  if (typeof d.deprecated !== 'boolean' && (typeof d.deprecated !== 'string' || d.deprecated.trim() === '')) {
    fail(d.path, '$deprecated vale true, false oppure una stringa che dice che cosa usare');
    continue;
  }
  if (d.deprecated === false || !d.isToken) continue;
  const nominati = typeof d.deprecated === 'string'
    ? [...d.deprecated.matchAll(/\b[A-Za-z][\w-]*(?:\.[\w-]+)+/g)].map((m) => m[0]).filter((p) => gruppiDiPrimoLivello.has(p.split('.')[0]))
    : [];
  for (const nome of nominati) {
    if (!byPath.has(nome)) fail(d.path, `$deprecated nomina ${nome}, che non esiste`);
  }
  const nuovo = nominati.find((n) => byPath.has(n)) ?? refTarget(d.value);
  if (!nuovo) continue;
  for (const o of overrides) {
    const paths = new Set(o.tokens.map((t) => t.path));
    if (paths.has(nuovo) && !paths.has(d.path)) {
      fail(`${o.group}.${o.name}`, `sostituisce ${nuovo} ma non ${d.path}, che è deprecato a suo favore: durante la migrazione sostituisci anche il vecchio nome`);
    }
  }
}

// I ruoli semantici hanno una descrizione: è scritto nell'appendice A e nel capitolo 6.
for (const token of tokens) {
  if (token.path.startsWith('semantic.') && !token.description) {
    fail(token.path, 'un ruolo semantico deve avere $description');
  }
}

// Temi e marchi: ogni voce sostituisce un ruolo di semantic esistente, dello stesso tipo,
// con un riferimento a un primitivo. Un valore fisso nel tema sfuggirebbe alla regola dei primitivi.
for (const group of ['themes', 'brands']) {
  for (const o of collectOverrides(root, group)) {
    // Un tema dice se è chiaro o scuro: il nome del tema non basta (alto-contrasto non è un valore di color-scheme).
    if (group === 'themes' && !['light', 'dark'].includes(o.colorScheme)) {
      fail(`${group}.${o.name}`, `manca $extensions["${COLOR_SCHEME_KEY}"], con valore "light" o "dark"`);
    }
    for (const t of o.tokens) {
      const where = `${group}.${o.name}.${t.path}`;
      const base = byPath.get(t.path);
      if (t.type === undefined) fail(where, 'manca $type');
      if (!t.path.startsWith('semantic.')) fail(where, 'un tema può sostituire solo i ruoli di semantic');
      else if (!base) fail(where, 'sostituisce un ruolo che non esiste in semantic');
      else if (base.type !== t.type) fail(where, `tipo "${t.type}" diverso dal ruolo base ("${base.type}")`);
      const target = refTarget(t.value);
      if (target === null) fail(where, 'il valore deve essere un riferimento a un primitivo, per esempio "{color.neutral.900}"');
      else if (!byPath.has(target)) fail(where, `riferimento {${target}} che non esiste`);
      else if (target.startsWith('semantic.')) fail(where, `riferimento a un altro ruolo ({${target}}): un tema punta a un primitivo`);
      else if (byPath.get(target).type !== t.type) fail(where, `riferimento a {${target}} di tipo diverso`);
    }
  }
}

// Due token diversi non possono dare la stessa variabile CSS.
const seenVars = new Map();
for (const token of tokens) {
  const name = cssName(token.path);
  if (seenVars.has(name)) fail(token.path, `stesso nome CSS ${name} di ${seenVars.get(name)}`);
  else seenVars.set(name, token.path);
}

if (errors.length) {
  console.error(`${file}: ${errors.length} ${errors.length === 1 ? 'problema' : 'problemi'}`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log(`${file}: ${tokens.length} token validi.`);
