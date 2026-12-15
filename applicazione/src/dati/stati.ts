// Gli stati di un ordine nel dominio dell'applicazione. Il file non importa nulla, così i test
// possono leggerlo senza risolvere altri moduli.
export const STATI_ORDINE = ['da_confermare', 'in_preparazione', 'spedito'] as const;
export type StatoOrdine = (typeof STATI_ORDINE)[number];
