// Esempio d'uso di tokens.ts, scritto a mano. Serve anche da prova per il controllo dei tipi:
// npm run typecheck deve passare. Se la riga con @ts-expect-error smettesse di essere
// un errore, il controllo fallirebbe.

import { tokens, cssVar, type TokenName } from './tokens.ts';

const nome: TokenName = 'semantic.color.action.primary';

// @ts-expect-error: "primay" non è un token, e il compilatore lo segnala.
const refuso: TokenName = 'semantic.color.action.primay';

// Un valore per il codice, per esempio un grafico con il colore di marca.
export const coloreGrafico: string = tokens['color.brand.600'];

// Una soglia per JavaScript: in @media le variabili CSS non funzionano, matchMedia accetta il valore.
export const soglia: string = `(min-width: ${tokens['layout.breakpoint.md']})`;

// Il nome della variabile, per scrivere var(...) in uno stile calcolato.
export const sfondo: string = `var(${cssVar[nome]})`;

void refuso;
