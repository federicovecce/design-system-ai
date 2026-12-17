# Paginazione

Sceglie la pagina di un elenco lungo: "Precedente", "Pagina 2 di 5", "Successiva".

## Quando usarla

- Sotto una tabella o un elenco diviso in pagine.

Non usarla per pochi elementi: un elenco che sta in una pagina non ha bisogno di pagine. Il componente non carica i dati: la pagina decide che cosa mostrare, o che cosa chiedere al server, in `onCambia`.

## Anatomia

1. **Contenitore** (`.paginazione`): un elemento `nav` con un nome accessibile (`paginazione.navigazione`), così chi naviga per punti di riferimento lo trova.
2. **Pulsanti** "Precedente" e "Successiva": il componente `Button` con la variante `secondary`.
3. **Stato** (`.paginazione__stato`): "Pagina 2 di 5", con `aria-live="polite"`, letto quando la pagina cambia.

## Stati

- **Prima pagina**: "Precedente" disabilitato.
- **Ultima pagina**: "Successiva" disabilitato.
- **Una pagina sola**: entrambi disabilitati. Con zero pagine il componente mostra comunque "Pagina 1 di 1".

## Regole

- **Le pagine partono da 1**, come le legge una persona.
- **Il componente non tiene lo stato.** La pagina corrente la tiene la pagina, possibilmente nell'indirizzo, così si condivide e il pulsante Indietro funziona.
- **Cambiando pagina, il focus resta sul pulsante** premuto, o va al titolo dell'elenco: lo decide la pagina, e lo fa sempre allo stesso modo.

## Esempio

```tsx
<Paginazione pagina={pagina} pagineTotali={pagine} onCambia={setPagina} />
```

## Storie

Il componente React `Paginazione` ha le sue storie in `src/ui/Paginazione.stories.tsx`. Si aprono con `npm run storybook`, nel gruppo `Componenti/Paginazione`.
