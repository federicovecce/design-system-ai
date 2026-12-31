// Hand-written example of using tokens.ts. It also serves as a test for the type check:
// npm run typecheck must pass. If the line with @ts-expect-error stopped being
// an error, the check would fail.

import { tokens, cssVar, type TokenName } from './tokens.ts';

const name: TokenName = 'semantic.color.action.primary';

// @ts-expect-error: "primay" is not a token, and the compiler reports it.
const typo: TokenName = 'semantic.color.action.primay';

// A value for code, for example a chart with the brand color.
export const chartColor: string = tokens['color.brand.600'];

// A breakpoint for JavaScript: CSS variables do not work in @media, matchMedia accepts the value.
export const breakpoint: string = `(min-width: ${tokens['layout.breakpoint.md']})`;

// The variable name, to write var(...) in a computed style.
export const background: string = `var(${cssVar[name]})`;

void typo;
