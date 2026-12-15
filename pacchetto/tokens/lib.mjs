// Lettura e risoluzione dei token DTCG. Nessuna dipendenza esterna.
// Usato da build.mjs (genera i file) e validate.mjs (controlla tokens.json).

// Gruppi che non entrano nel nome della variabile CSS: nel JSON servono
// a organizzare, nel CSS il nome parte dal ruolo o dal valore.
const DROP_PREFIXES = ['semantic.', 'typography.'];

// Dal percorso DTCG al nome della variabile CSS.
// color.action.primaryHover (con semantic. davanti) -> --color-action-primary-hover
export function cssName(path) {
  let p = path;
  for (const prefix of DROP_PREFIXES) {
    if (p.startsWith(prefix)) p = p.slice(prefix.length);
  }
  const kebab = p.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  return '--' + kebab.replace(/\./g, '-');
}

// Raccoglie tutte le foglie (i token veri) con il loro percorso.
// I gruppi hanno chiavi che non iniziano con $; le foglie hanno $value.
// Il tipo segue la regola DTCG: quello del token, altrimenti quello del gruppo più vicino.
// Un token senza tipo che è un riferimento prende il tipo del token a cui punta (vedi resolveTypes).
// Gruppi di primo livello che non sono token di base: temi e marchi (vedi collectOverrides).
export const OVERRIDE_GROUPS = ['themes', 'brands'];

// Chiave di $extensions con cui un tema dice se è chiaro o scuro.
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

// Un riferimento senza tipo, né proprio né del gruppo, eredita il tipo del token a cui punta.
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

// Il colore come esadecimale, calcolato da components. Nello standard DTCG components è il
// valore vero, hex è facoltativo: per questo la build scrive questo, non il campo hex.
export function hexFromComponents(components) {
  return '#' + components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
}

// Una stringa "{a.b.c}" è un riferimento. Restituisce il percorso o null.
export function refTarget(value) {
  if (typeof value !== 'string') return null;
  const m = /^\{([^{}]+)\}$/.exec(value);
  return m ? m[1] : null;
}

// Segue i riferimenti fino al valore finale. Lancia un errore su cicli o percorsi inesistenti.
export function resolveValue(byPath, path, seen = new Set()) {
  if (seen.has(path)) throw new Error(`riferimento circolare su ${path}`);
  const token = byPath.get(path);
  if (!token) throw new Error(`riferimento a ${path}, che non esiste`);
  const target = refTarget(token.value);
  if (target === null) return token.value;
  seen.add(path);
  return resolveValue(byPath, target, seen);
}

// Temi (themes) e marchi (brands): ogni voce sostituisce alcuni ruoli semantici di semantic.
// Restituisce, per ogni voce, il nome e i suoi token con il percorso completo (semantic.color...).
export function collectOverrides(root, group) {
  const node = root[group] ?? {};
  return Object.entries(node)
    .filter(([name]) => !name.startsWith('$'))
    .map(([name, body]) => ({
      name,
      tokens: collectTokens(body),
      // Solo per i temi: 'light' o 'dark', dichiarato in $extensions. Diventa color-scheme nel CSS.
      colorScheme: body.$extensions?.[COLOR_SCHEME_KEY],
    }));
}

export function indexByPath(tokens) {
  return new Map(tokens.map((t) => [t.path, t]));
}
