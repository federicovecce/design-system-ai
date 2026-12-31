# Caricamento

Segnaposto che dice che la schermata sta caricando i dati.

## Quando usarlo

- Al posto del contenuto, mentre i dati arrivano dal server.

Non usarlo per un'azione breve su un pulsante: lì basta il pulsante disabilitato con il testo dell'azione. Non usarlo per un caricamento che non finisce: dopo un errore la schermata mostra `Notifica` con il tono `errore`.

## Anatomia

1. **Contenitore** (`.caricamento`).
2. **Testo** ("Caricamento in corso…", chiave `caricamento.testo`): un paragrafo con `role="status"`, letto dallo screen reader.
3. **Barra** (`.caricamento__barra`): la forma grafica, nascosta allo screen reader con `aria-hidden="true"`.

## Stati

Uno solo. La barra non ha animazione: chi chiede meno movimento nelle preferenze del sistema non vede niente muoversi, e chi non lo chiede non perde informazioni.

## Regole

- **Il testo c'è sempre.** La barra da sola non dice niente a chi non vede.
- **Una schermata ha un solo segnaposto**, al posto della parte che carica, non uno per ogni riga.
- **Il componente non sa quando i dati arrivano.** Lo decide la pagina, che lo toglie quando ha i dati o l'errore.

## Esempio

```tsx
{stato === 'in_corso' ? <Caricamento /> : <Table … />}
```

## Storie

Il componente React `Caricamento` ha le sue storie in `src/ui/Caricamento.stories.tsx`. Si aprono con `npm run storybook`, nel gruppo `Componenti/Caricamento`.
