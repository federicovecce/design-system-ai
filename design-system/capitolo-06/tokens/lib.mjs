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
export function collectTokens(root) {
  const out = [];
  (function walk(node, path) {
    if (node === null || typeof node !== 'object') return;
    if ('$value' in node) {
      out.push({ path, type: node.$type, value: node.$value, description: node.$description });
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      walk(child, path ? `${path}.${key}` : key);
    }
  })(root, '');
  return out;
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

export function indexByPath(tokens) {
  return new Map(tokens.map((t) => [t.path, t]));
}
