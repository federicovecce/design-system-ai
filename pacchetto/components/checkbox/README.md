# Checkbox

Casella di spunta: sceglie una o più opzioni indipendenti, oppure seleziona righe da portare a un'azione di gruppo.

## Quando usarla

- Per opzioni che si possono scegliere insieme: includere gli ordini spediti, accettare le condizioni.
- Per selezionare righe di una tabella o di un elenco, per poi applicare un'azione di gruppo.
- Per l'intestazione di un gruppo che dice "seleziona tutti", con lo stato indeterminato quando solo alcune voci sono scelte.

Non usarla per una scelta fra più opzioni esclusive: per quella servono radio button. Non usarla per attivare o disattivare un'impostazione che prende effetto subito: per quello serve un interruttore, che il sistema non ha ancora.

## Anatomia

1. **Etichetta** (`label.checkbox`): avvolge il campo e il testo. Cliccare il testo sceglie la casella.
2. **Campo** (`input.checkbox__input`): il campo nativo, di tipo `checkbox`. È nascosto dalla grafica, ma resta nel tab order e nell'albero di accessibilità.
3. **Riquadro** (`.checkbox__box`): mostra lo stato: vuoto, con la spunta, o con la barra per lo stato indeterminato.
4. **Testo** (`.checkbox__text`): l'etichetta visibile.

## Stati

| Stato | Come si riconosce | Note |
|---|---|---|
| Non selezionata | riquadro vuoto | stato di partenza |
| Selezionata | riquadro pieno con la spunta | `checked` |
| Indeterminata | riquadro pieno con una barra | `indeterminate`, solo per gruppi |
| Focus da tastiera | contorno sul riquadro | `:focus-visible`, non rimuoverlo |
| Disabilitata | riquadro grigio, testo attenuato | `disabled`: non si raggiunge con Tab |

## Regole

- **Ogni casella ha un'etichetta visibile.** Il testo dice che cosa si sceglie, non "Opzione 1". Senza testo visibile il campo non si riconosce.
- **Lo stato indeterminato va impostato sul campo nativo**, cioè con la proprietà `indeterminate`, non con un attributo. Il componente lo fa da solo quando riceve la prop `indeterminate`.
- **"Seleziona tutti" è indeterminato** quando solo alcune voci sono scelte. Quando è scelto o non scelto, lo stato è quello vero, senza indeterminato.
- **Non aggiungere colori o dimensioni a mano.** Il riquadro usa i token `--color-action-primary`, `--color-border-input`, `--space-lg`.
- **Il focus resta visibile.** Non nascondere il contorno del riquadro.
- **`className` serve al posizionamento**, non all'aspetto: va sull'etichetta che contiene la casella, per margini o allineamento. Il CSS del componente non sta in un `@layer` e vince sulle utility di Tailwind: una classe che cambia colori o dimensioni non ha effetto.

## Esempio

```tsx
import { Checkbox } from '../src';

<Checkbox
  label="Includi gli ordini spediti"
  name="spediti"
  checked={includiSpediti}
  onChange={(e) => setIncludiSpediti(e.target.checked)}
/>
```

Per un gruppo con "seleziona tutti": vedi la storia `GruppoConSelezioneTutti`.

## Storie

Il componente React `Checkbox` ha le sue storie in `src/ui/Checkbox.stories.tsx`: una per stato, il gruppo con "seleziona tutti" e tutti gli stati nei due temi. Le etichette delle storie sono chiavi di `src/i18n/messaggi.ts`: si leggono in ogni lingua del selettore. Si aprono con `npm run storybook`, nel gruppo `Componenti/Checkbox`.
