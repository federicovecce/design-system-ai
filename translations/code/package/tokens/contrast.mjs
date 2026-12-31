// Contrast check: for each combination of theme and brand it computes the WCAG 2 ratio
// of the role pairs that components actually use, and compares it with the threshold.
// No external dependencies: the formula is the WCAG 2.2 one, sRGB relative luminance.
//
// Exits with 1 if a pair is below the threshold and is not a known limit, if a known limit drops
// below its minimum, or if a known limit is no longer needed. A known limit is always printed, with
// its reason: it is not hidden.
// Adding a pair, changing a threshold or a known limit requires asking first (CLAUDE.md).
// It is the repository version of the appendix B script: in addition it lists the button shapes,
// as known limits, and the subtle surface.
// Usage: node tokens/contrast.mjs (inside npm run check:tokens)

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { collectTokens, collectOverrides, indexByPath, resolveValue } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));

// The pairs: foreground, background, threshold, and where they appear.
// Text 4.5 to 1; field borders, focus and button shapes 3 to 1 (WCAG 1.4.3 and 1.4.11).
const PAIRS = [
  ['text.default', 'surface.default', 4.5, 'main text'],
  ['text.default', 'surface.subtle', 4.5, 'text on the subtle surface'],
  ['text.secondary', 'surface.default', 4.5, 'labels and secondary text'],
  ['text.secondary', 'surface.subtle', 4.5, 'table headers'],
  ['text.muted', 'surface.default', 4.5, 'hints and placeholders'],
  ['text.danger', 'surface.default', 4.5, 'field error message'],
  ['text.onAction', 'action.primary', 4.5, 'primary button text'],
  ['text.onAction', 'action.primaryHover', 4.5, 'primary button, on mouse hover'],
  ['text.onAction', 'action.danger', 4.5, 'danger button text'],
  ['text.onAction', 'action.dangerHover', 4.5, 'danger button, on mouse hover'],
  ['border.input', 'surface.default', 3, 'field border'],
  ['border.input', 'surface.subtle', 3, 'read-only field border'],
  ['border.danger', 'surface.default', 3, 'border of the field with an error'],
  ['focus', 'surface.default', 3, 'focus outline'],
  ['focus', 'surface.subtle', 3, 'focus outline on the subtle surface'],
  ['action.primary', 'surface.default', 3, 'primary button shape'],
  ['action.primaryHover', 'surface.default', 3, 'primary button shape, on mouse hover'],
  ['action.danger', 'surface.default', 3, 'danger button shape'],
  ['action.dangerHover', 'surface.default', 3, 'danger button shape, on mouse hover'],
];

// Known limits (CLAUDE.md, rule 15): the shape of the primary and danger buttons on the dark
// background is below 3 to 1 and relies on the text. Each entry is an exact pair, with today's
// ratio as the minimum: the limit can only improve. If the pair goes back above the threshold, the
// entry must be removed, and the script says so.
const KNOWN_LIMITS = [
  { theme: 'dark', brand: 'default', foreground: 'action.primaryHover', background: 'surface.default', min: 2.28, reason: 'the button shape relies on the text (rule 15)' },
  { theme: 'dark', brand: 'default', foreground: 'action.dangerHover', background: 'surface.default', min: 2.76, reason: 'the button shape relies on the text (rule 15)' },
  { theme: 'dark', brand: 'brand-2', foreground: 'action.primary', background: 'surface.default', min: 2.42, reason: 'the button shape and the box of the checked checkbox rely on the text and the check mark (rule 15)' },
  { theme: 'dark', brand: 'brand-2', foreground: 'action.primaryHover', background: 'surface.default', min: 1.85, reason: 'the button shape relies on the text (rule 15)' },
  { theme: 'dark', brand: 'brand-2', foreground: 'action.dangerHover', background: 'surface.default', min: 2.76, reason: 'the button shape relies on the text (rule 15)' },
];
// Margin for rounding the minimums to two decimals.
const TOLERANCE = 0.01;

function luminance(components) {
  const lin = components.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function ratio(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

const base = collectTokens(root);
const themes = [{ name: 'light', tokens: [] }, ...collectOverrides(root, 'themes')];
const brands = [{ name: 'default', tokens: [] }, ...collectOverrides(root, 'brands')];

// The value of a role in a combination: first the theme, then the brand, then semantic.
// It is the same order as the build: if theme and brand replace the same role, the theme wins.
function color(role, theme, brand) {
  const path = `semantic.color.${role}`;
  const override = theme.tokens.find((t) => t.path === path) ?? brand.tokens.find((t) => t.path === path);
  const index = indexByPath(override ? [...base.filter((t) => t.path !== path), override] : base);
  const value = resolveValue(index, path);
  return value.components;
}

const format = (n) => n.toFixed(2);
const errors = [];
const limits = [];
let checked = 0;

for (const theme of themes) {
  for (const brand of brands) {
    for (const [foreground, background, threshold, where] of PAIRS) {
      const r = ratio(color(foreground, theme, brand), color(background, theme, brand));
      checked++;
      const limit = KNOWN_LIMITS.find(
        (l) => l.theme === theme.name && l.brand === brand.name && l.foreground === foreground && l.background === background,
      );
      const line = `${theme.name} + ${brand.name}: ${foreground} on ${background} gives ${format(r)} to 1, threshold ${format(threshold)} (${where})`;
      if (r >= threshold) {
        if (limit) errors.push(`${line}: the known limit is no longer needed, remove the entry from KNOWN_LIMITS`);
        continue;
      }
      if (!limit) errors.push(line);
      else if (r < limit.min - TOLERANCE) errors.push(`${line}: known limit got worse, the minimum is ${format(limit.min)}`);
      else limits.push(`${line}: known limit, ${limit.reason}`);
    }
  }
}

if (limits.length) {
  console.log(limits.length === 1 ? "1 known limit, below the threshold but declared:" : `${limits.length} known limits, below the threshold but declared:`);
  for (const l of limits) console.log('  ' + l);
}
if (errors.length) {
  console.error(`${errors.length} contrast ${errors.length === 1 ? "problem" : "problems"}:`);
  for (const e of errors) console.error('  ' + e);
  console.error('\nA role that fails is fixed in the theme or the brand, not in the component (rule 15).');
  console.error('Known limits are not added or widened without asking.');
  process.exit(1);
}
console.log(`Contrast: ${checked} pairs in ${themes.length * brands.length} theme and brand combinations, none below the threshold outside the known limits.`);
