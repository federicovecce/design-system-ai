// Checks tokens.json before the build. Exits with an error if it finds problems.
// Usage: node tokens/validate.mjs [file path]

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
  console.error(`${file}: invalid JSON (${e.message})`);
  process.exit(1);
}

const tokens = collectTokens(root);
const byPath = indexByPath(tokens);

// The match between hex and components: each channel, multiplied by 255, must be
// within half a point of the hexadecimal byte.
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
    fail(path, '$type is missing: it must be written on the token or on the group');
    continue;
  }
  if (!ALLOWED_TYPES.has(type)) {
    fail(path, `type "${type}" not allowed (allowed: ${[...ALLOWED_TYPES].join(', ')})`);
    continue;
  }

  // A reference must point to an existing token of the same type, and must not be a cycle.
  const target = refTarget(value);
  if (target !== null) {
    const t = byPath.get(target);
    if (!t) {
      fail(path, `reference {${target}}, which does not exist`);
      continue;
    }
    if (t.type !== type) fail(path, `reference to {${target}}, which is of type "${t.type}" and not "${type}"`);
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
        fail(path, 'the color must have colorSpace "srgb"');
        break;
      }
      if (!Array.isArray(value.components) || value.components.length !== 3 || !value.components.every((c) => isNumber(c) && c >= 0 && c <= 1)) {
        fail(path, 'components must be a list of three numbers between 0 and 1');
        break;
      }
      // hex is optional in the standard; if present, it must describe the same color as components.
      if (value.hex !== undefined && !hexMatchesComponents(value.hex, value.components)) {
        fail(path, `hex ${value.hex} does not match components`);
      }
      break;
    }
    case 'dimension': {
      if (typeof value !== 'object' || !isNumber(value.value) || !['px', 'rem'].includes(value.unit)) {
        fail(path, 'the dimension must have a numeric value and unit "px" or "rem"');
      }
      break;
    }
    case 'fontFamily': {
      const names = Array.isArray(value) ? value : [value];
      if (!names.length || !names.every((n) => typeof n === 'string' && n.length > 0)) {
        fail(path, 'fontFamily must be a string or a list of strings');
      }
      break;
    }
    case 'fontWeight': {
      if (!isNumber(value) || value < 1 || value > 1000) fail(path, 'fontWeight must be a number between 1 and 1000');
      break;
    }
    case 'number': {
      if (!isNumber(value)) fail(path, 'number must be a number');
      break;
    }
  }
}

// File structure, over the whole tree (themes and brands included):
// - a token or group name does not contain ".", "{" or "}", which are used by references;
// - a key with "$" is one of the standard keys that the repository supports;
// - a token (an object with $value) has no children.
const ALLOWED_KEYS = new Set(['$value', '$type', '$description', '$extensions', '$deprecated', '$schema']);
const UNSUPPORTED_KEYS = new Set(['$root', '$extends', '$ref']);
const deprecatedEntries = [];
(function walk(node, path) {
  if (node === null || typeof node !== 'object' || Array.isArray(node)) return;
  const isToken = '$value' in node;
  for (const [key, child] of Object.entries(node)) {
    const where = path ? `${path}.${key}` : key;
    if (key.startsWith('$')) {
      if (UNSUPPORTED_KEYS.has(key)) fail(where, `${key} is defined by the standard, but is not supported by this repository`);
      else if (!ALLOWED_KEYS.has(key)) fail(where, `unknown property ${key}`);
      continue;
    }
    if (/[.{}]/.test(key)) fail(where, `the name "${key}" contains ".", "{" or "}", which are used by references`);
    if (isToken) {
      fail(where, 'a token with $value cannot have children');
      continue;
    }
    walk(child, where);
  }
  if ('$deprecated' in node) deprecatedEntries.push({ path, isToken, value: node.$value, deprecated: node.$deprecated });
})(root, '');

// $deprecated: true, false (not deprecated: it cancels a group's value, as the standard says),
// or a string that says what to use. On a group only its form is checked: the
// warnings of usage.mjs and the rules below read the field on tokens. If the string names a token
// (a dotted path, such as semantic.color.action.primary), that token must exist.
// During the migration, every theme and every brand that replaces the new name also replaces
// the old one (chapter 18): otherwise the old name loses the theme's or the brand's color.
const topLevelGroups = new Set(Object.keys(root).filter((k) => !k.startsWith('$')));
const overrides = ['themes', 'brands'].flatMap((group) => collectOverrides(root, group).map((o) => ({ ...o, group })));
for (const d of deprecatedEntries) {
  if (d.path.startsWith('themes.') || d.path.startsWith('brands.')) {
    fail(d.path, '$deprecated is written on the base token, not in the replacement of a theme or a brand');
    continue;
  }
  if (typeof d.deprecated !== 'boolean' && (typeof d.deprecated !== 'string' || d.deprecated.trim() === '')) {
    fail(d.path, '$deprecated is true, false or a string that says what to use');
    continue;
  }
  if (d.deprecated === false || !d.isToken) continue;
  const named = typeof d.deprecated === 'string'
    ? [...d.deprecated.matchAll(/\b[A-Za-z][\w-]*(?:\.[\w-]+)+/g)].map((m) => m[0]).filter((p) => topLevelGroups.has(p.split('.')[0]))
    : [];
  for (const name of named) {
    if (!byPath.has(name)) fail(d.path, `$deprecated names ${name}, which does not exist`);
  }
  const replacement = named.find((n) => byPath.has(n)) ?? refTarget(d.value);
  if (!replacement) continue;
  for (const o of overrides) {
    const paths = new Set(o.tokens.map((t) => t.path));
    if (paths.has(replacement) && !paths.has(d.path)) {
      fail(`${o.group}.${o.name}`, `replaces ${replacement} but not ${d.path}, which is deprecated in its favor: during the migration also replace the old name`);
    }
  }
}

// Semantic roles have a description: this is stated in appendix A and in chapter 6.
for (const token of tokens) {
  if (token.path.startsWith('semantic.') && !token.description) {
    fail(token.path, 'a semantic role must have $description');
  }
}

// Themes and brands: each entry replaces an existing semantic role, of the same type,
// with a reference to a primitive. A fixed value in the theme would escape the primitives rule.
for (const group of ['themes', 'brands']) {
  for (const o of collectOverrides(root, group)) {
    // A theme says whether it is light or dark: the theme name is not enough (high-contrast is not a color-scheme value).
    if (group === 'themes' && !['light', 'dark'].includes(o.colorScheme)) {
      fail(`${group}.${o.name}`, `$extensions["${COLOR_SCHEME_KEY}"] is missing, with value "light" or "dark"`);
    }
    for (const t of o.tokens) {
      const where = `${group}.${o.name}.${t.path}`;
      const base = byPath.get(t.path);
      if (t.type === undefined) fail(where, '$type is missing');
      if (!t.path.startsWith('semantic.')) fail(where, 'a theme can replace only the roles of semantic');
      else if (!base) fail(where, 'replaces a role that does not exist in semantic');
      else if (base.type !== t.type) fail(where, `type "${t.type}" differs from the base role ("${base.type}")`);
      const target = refTarget(t.value);
      if (target === null) fail(where, 'the value must be a reference to a primitive, for example "{color.neutral.900}"');
      else if (!byPath.has(target)) fail(where, `reference {${target}}, which does not exist`);
      else if (target.startsWith('semantic.')) fail(where, `reference to another role ({${target}}): a theme points to a primitive`);
      else if (byPath.get(target).type !== t.type) fail(where, `reference to {${target}} of a different type`);
    }
  }
}

// Two different tokens cannot produce the same CSS variable.
const seenVars = new Map();
for (const token of tokens) {
  const name = cssName(token.path);
  if (seenVars.has(name)) fail(token.path, `same CSS name ${name} as ${seenVars.get(name)}`);
  else seenVars.set(name, token.path);
}

if (errors.length) {
  console.error(`${file}: ${errors.length} ${errors.length === 1 ? 'problem' : 'problems'}`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log(`${file}: ${tokens.length} valid tokens.`);
