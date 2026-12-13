# Regole d'uso del design system

Queste regole valgono per chiunque scriva interfacce in questo progetto, persone o assistenti AI. Le stesse regole, in forma sintetica e leggibile dall'AI, sono in `../../../CLAUDE.md`.

## Regole generali

1. **Token prima di tutto.** Colori, spaziature, font e raggi vengono da `tokens/tokens.json` (da cui la build genera `tokens/tokens.css`, `tokens/tokens.ts` e il tema di Tailwind `tokens/theme.css`). Non scrivere valori come `#1f6f78`, `13px` o `Arial` direttamente nei componenti.
2. **Componenti prima di tutto.** Se esiste un componente (es. `button`), usalo. Non ricrearlo con un `div` stilizzato.
3. **Varianti, non stili nuovi.** Se serve un aspetto diverso, scegli una variante esistente. Creare una variante nuova richiede di aggiornare questa documentazione.
4. **Accessibilità di base.** Ogni elemento interattivo deve essere raggiungibile da tastiera, avere un focus visibile e un nome accessibile.

## Casi da evitare

| Evita | Usa invece |
|---|---|
| `style="color: #1f6f78"` | `class="button button--primary"` o una variabile semantica come `var(--color-action-primary)` |
| `color: var(--color-brand-600)` in un componente | `color: var(--color-action-primary)`: il primitivo cambia il valore, il semantico dice a cosa serve |
| `<div onclick="...">` come pulsante | `<button type="button">` |
| `font-size: 15px` | `var(--font-size-md)` |
| Più pulsanti `primary` nella stessa schermata | Un `primary` e gli altri `secondary` |
| Pulsante "Clicca qui" o "OK" | Testo che descrive l'azione: "Salva", "Invia" |
| Rimuovere `outline` sul focus | Lasciare il focus visibile |

## Come cambiare il design system

- Aggiungi o modifica un token solo in `tokens/tokens.json`, poi rigenera con `npm run build:tokens` e verifica con `npm run check`. I file generati non si modificano a mano. Un nuovo colore va prima nei primitivi, poi nel semantico che lo usa (vedi capitolo 2).
- Aggiorna la documentazione del componente se cambi varianti o stati.
- Non cambiare un token esistente senza verificare dove è usato: il cambio si propaga a tutta l'interfaccia.

## Tailwind (capitolo 7)

Le utility servono al layout della pagina: margini, colonne, allineamenti. Ciò che ha stati e varianti resta un componente.

| Evita | Usa invece |
|---|---|
| `bg-[#1f6f78]`, `p-[13px]` | `bg-action-primary`, `p-md`: il valore segue il token |
| `p-4`, `gap-2`, `w-8` | `p-md`, `gap-sm`: il tema ha solo i nomi dei token |
| `bg-blue-500`, `shadow-sm`, `font-bold` | Solo le utility del tema: le altre non compilano, e l'elemento resta senza stile |
| Un pulsante scritto con venti utility | `button button--primary` |
| `p-md` su un `.button` per cambiarne il padding | Una variante del componente: il CSS del componente batte le utility |
| `var(--spacing-md)` nel CSS di un componente | `var(--space-md)`: i nomi del tema (`--spacing-*`, `--text-*`, `--leading-*`) esistono solo dove è caricato Tailwind |
| `max-w-md`, `w-sm` e simili per una larghezza | `max-w-(--container-md)`: con il nostro tema `max-w-md` prende la spaziatura `md`, 16px |

Il controllo è `npm run lint:css`.

## Componenti avanzati (capitolo 4)

| Componente | Usare quando | Non usare quando | Errore da evitare |
|---|---|---|---|
| `grid` | Elementi uguali da disporre in colonne, come card | Form o dati da confrontare riga per riga | Riordinare gli elementi con CSS invece che nel codice |
| `combo-box` | Molte opzioni note, con filtro mentre si scrive | Poche opzioni: usa un `<select class="input">` | Spostare il focus sull'opzione invece di usare `aria-activedescendant` |
| `table` | Dati da confrontare riga per riga | Card o layout di pagina: usa la griglia | Intestazioni scritte come `td`, o un ordinamento senza `aria-sort` |

## Testi e traduzioni (capitolo 10)

- Nessun testo nuovo dell'interfaccia scritto direttamente in un componente, una storia o una pagina: si usa una chiave di `src/i18n/messaggi.ts`.
- Ogni chiave ha un commento con il contesto: dove compare il testo, chi lo legge, quanto può essere lungo. I termini con una traduzione fissa e il tono di ogni lingua stanno in `src/i18n/glossario.md`.
- Non ancora convertiti, e quindi ancora in italiano: le storie di `Card`, `Grid`, `Table` e `ComboBox`, i testi interni del `ComboBox` ("Nessun risultato.", "Rimuovi …", "… scelte"), la lingua di ordinamento della `Table` e `example-app/main.tsx` (`example-app/enterprise.tsx` usa già le chiavi).
- Le chiavi si chiamano per ruolo (`azione.salva`, `campo.emailErrore`), non per contenuto.
- Ogni chiave esiste in italiano, inglese e tedesco, con le stesse variabili. `npm run check:i18n` lo verifica.
- Le date, i numeri, le valute e i plurali si formattano con `Intl` e la lingua corrente, mai a mano.
- Il layout si progetta sul testo più lungo tra le lingue supportate: niente larghezze fisse per le etichette.
- Casi da evitare: concatenare frasi con variabili (`'Hai ' + n + ' ordini'`), scrivere una frase in due parti, fissare la lingua di un ordinamento (`localeCompare(…, 'it')`).

## Temi e marchi (capitolo 14)

- Un componente non ha colori legati a un tema: usa solo i ruoli semantici. Il tema scuro e il marchio 2 cambiano i valori dei ruoli, non il codice del componente.
- Il tema scuro si attiva con `data-theme="dark"` su un elemento o su una sua radice; il marchio 2 con `data-brand="marchio-2"`. Non scrivere condizioni sul tema nel codice.
- Un colore di testo deve passare 4,5 a 1 nel tema in cui appare. Su `surface.default` del tema scuro, il rosso di `danger 600` non passa come testo: per il testo d'errore si usa `text.danger`, che nel tema scuro vale `danger 400`.
- Un marchio sostituisce solo `action.primary`, `action.primaryHover` e `focus`: spaziature, font, raggi e comportamento restano quelli del design system. Nel tema scuro il focus resta quello del tema, perché il tema vince sul marchio, anche quando `data-brand` sta su un elemento dentro quello con `data-theme`.
- L'attributo cambia le variabili, non dipinge lo sfondo: il contenitore che riceve `data-theme` deve usare `surface.default` come sfondo e `text.default` come colore del testo.
- Non esiste un blocco per il tema chiaro: dentro un contenitore scuro non si può tornare al chiaro.
- Nel tema scuro `surface.subtle` è `neutral.800`, un gradino sotto `border.default` (`neutral.700`): così un bordo sopra una superficie attenuata si vede, e il bordo del campo in sola lettura dà 3,07 a 1. Due ruoli che si sovrappongono non prendono lo stesso primitivo.
- Limiti noti del tema scuro: la forma dei pulsanti primario e di pericolo contro il fondo è vicina o sotto i 3 a 1, e si regge sul testo. La correzione chiede un primitivo nuovo: è una proposta aperta, non un valore da cambiare al volo.
- Con Tailwind non si usa la variante `dark:`: il controllo `npm run lint:css` la segnala.
