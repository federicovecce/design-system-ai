// Reading and resolving DTCG tokens. No external dependencies.
// Used by build.mjs (generates the files) and validate.mjs (checks tokens.json).

// Groups that do not go into the CSS variable name: in the JSON they serve
// to organize, in the CSS the name starts from the role or the value.
const DROP_PREFIXES = ['semantic.', 'typography.'];

// From the DTCG path to the CSS variable name.
// color.action.primaryHover (with semantic. in front) -> --color-action-primary-hover
export function cssName(path) {
  let p = path;
  for (const prefix of DROP_PREFIXES) {
    if (p.startsWith(prefix)) p = p.slice(prefix.length);
  }
  const kebab = p.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  return '--' + kebab.replace(/\./g, '-');
}

// Collects all the leaves (the actual tokens) with their path.
// Groups have keys that do not start with $; leaves have $value.
// The type follows the DTCG rule: the token's own, otherwise the nearest group's.
// A token without a type that is a reference takes the type of the token it points to (see resolveTypes).
// Top-level groups that are not base tokens: themes and brands (see collectOverrides).
export const OVERRIDE_GROUPS = ['themes', 'brands'];

// Key in $extensions with which a theme says whether it is light or dark.
export const COLOR_SCHEME_KEY = 'design-system-ai.color-scheme';

export function collectTokens(root) {
  const out = [];
  (function walk(node, path, groupType) {
    if (node === null || typeof node !== 'object') return;
    if ('$value' in node) {
      out.push({ path, type: node.$type ?? groupType, value: node.$value, description: node.$description });
      return;
    }
    const type = node.$type ?? groupType;
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      if (path === '' && OVERRIDE_GROUPS.includes(key)) continue;
      walk(child, path ? `${path}.${key}` : key, type);
    }
  })(root, '', undefined);
  resolveTypes(out);
  return out;
}

// A reference without a type, neither its own nor its group's, inherits the type of the token it points to.
function resolveTypes(tokens) {
  const byPath = indexByPath(tokens);
  for (const token of tokens) {
    const seen = new Set();
    let current = token;
    while (current && current.type === undefined && !seen.has(current.path)) {
      seen.add(current.path);
      const target = refTarget(current.value);
      current = target === null ? null : byPath.get(target);
    }
    if (token.type === undefined && current) token.type = current.type;
  }
}

// The color as hexadecimal, computed from components. In the DTCG standard components is the
// actual value, hex is optional: that is why the build writes this, not the hex field.
export function hexFromComponents(components) {
  return '#' + components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
}

// A string "{a.b.c}" is a reference. Returns the path or null.
export function refTarget(value) {
  if (typeof value !== 'string') return null;
  const m = /^\{([^{}]+)\}$/.exec(value);
  return m ? m[1] : null;
}

// Follows references to the final value. Throws an error on cycles or nonexistent paths.
export function resolveValue(byPath, path, seen = new Set()) {
  if (seen.has(path)) throw new Error(`circular reference on ${path}`);
  const token = byPath.get(path);
  if (!token) throw new Error(`reference to ${path}, which does not exist`);
  const target = refTarget(token.value);
  if (target === null) return token.value;
  seen.add(path);
  return resolveValue(byPath, target, seen);
}

// Themes (themes) and brands (brands): each entry replaces some semantic roles of semantic.
// Returns, for each entry, the name and its tokens with the full path (semantic.color...).
export function collectOverrides(root, group) {
  const node = root[group] ?? {};
  return Object.entries(node)
    .filter(([name]) => !name.startsWith('$'))
    .map(([name, body]) => ({
      name,
      tokens: collectTokens(body),
      // Themes only: 'light' or 'dark', declared in $extensions. It becomes color-scheme in the CSS.
      colorScheme: body.$extensions?.[COLOR_SCHEME_KEY],
    }));
}

export function indexByPath(tokens) {
  return new Map(tokens.map((t) => [t.path, t]));
}
