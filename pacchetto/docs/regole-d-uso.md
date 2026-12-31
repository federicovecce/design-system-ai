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
| `new Intl.NumberFormat('it-IT', …)` in un componente o in una pagina | `useFormati()` da `src/i18n`: il formato viene dal contesto delle preferenze |
| `parseFloat('1.234,5')` o `new Date(testo)` su un campo digitato | `leggiNumero(testo, regione)` e `leggiData(testo, regione)` da `src/i18n/formati.ts` |
| Importo salvato come `"1.120,00 €"` | Il numero `1120` e la valuta `EUR`: il formato lo scrive il contesto |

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
| `barra-laterale` | La navigazione principale dell'applicazione, sempre visibile | Azioni sulla pagina (usa `Button`) o sotto-sezioni di una pagina | Mettere la pagina attuale solo nel colore: serve `aria-current="page"` |
| `barra-superiore` | La testata dell'applicazione: marchio e sessione (Accedi, Esci) | Titolo della pagina o azioni della schermata: stanno nella pagina | Un pulsante Esci senza testo, solo con un'icona e senza `aria-label` |

## Date e fusi orari (capitoli 12 e 13)

- Un istante si salva in UTC (`IstanteIso`) e si mostra nel fuso dell'utente o dell'evento. Il giorno di calendario (`DataIso`) e la data e ora locali (`DataOraLocale`) non si convertono e non si mostrano nel fuso delle preferenze.
- Il fuso si salva come nome IANA nella forma di `fusoCanonico`: `Europe/Rome`, non `+01:00`, `CET` o `europe/rome`.
- Ogni ora mostrata dichiara il suo fuso: con `conFuso` se appartiene a un altro luogo, o una volta nell'etichetta della colonna o del campo se è quello dell'utente. Per un luogo lontano il nome lungo (`nomeFuso(..., 'lungo')`) è più chiaro della sigla, che è ambigua e che un lettore di schermo legge lettera per lettera.
- Quando due ore della stessa riga cadono in giorni diversi, la seconda lo segnala ("00:30 (+1)").
- Un appuntamento futuro nel luogo si salva come ora locale con il fuso, mai come sola ora UTC. Una ricorrenza si salva come regola (giorno, ora, fuso): `prossimeOccorrenze`.
- Nessuno scostamento scritto a mano (`+01:00`), nessun `getTimezoneOffset` e nessun giorno in millisecondi (`86_400_000`): `npm run check:date` li segnala. Un'ora in millisecondi è ammessa per una durata ("tra due ore").
- "Domani alla stessa ora" è `stessaOraDomani`, mai una somma di 24 ore: nei giorni del cambio d'ora ne durano 23 o 25.
- Un campo che accetta un'ora locale dichiara il fuso nell'etichetta e controlla `esitoOra` prima di salvarla: un'ora inesistente si segnala, un'ora ripetuta si decide con `istanteDaOra(..., 'prima' | 'dopo')`.
- Un filtro "oggi" o una scadenza usano `intervalloGiornoNelFuso` e mandano al server due istanti, non un giorno.
- Un'esportazione per una persona scrive le ore in un fuso solo, dichiarato nell'intestazione; per un programma scrive gli istanti in UTC con la `Z`.
- I lavori tecnici pianificati usano UTC; quelli legati alla giornata di un luogo evitano la fascia tra l'01:00 e le 03:00.
- Casi da evitare: l'ora del server mostrata all'utente, `new Date().getHours()` per un'ora che va mostrata, `toISOString().slice(0, 10)` come giorno di calendario, una sigla di fuso salvata nei dati.

## Testi e traduzioni (capitolo 10)

- Nessun testo nuovo dell'interfaccia scritto direttamente in un componente, una storia o una pagina: si usa una chiave di `src/i18n/messaggi.ts`.
- Ogni chiave ha un commento con il contesto: dove compare il testo, chi lo legge, quanto può essere lungo. I termini con una traduzione fissa e il tono di ogni lingua stanno in `src/i18n/glossario.md`.
- Non ancora convertiti, e quindi ancora in italiano: le storie di `Card`, `Grid`, `Table` e `ComboBox`, i testi interni del `ComboBox` ("Nessun risultato.", "Rimuovi …", "… scelte") e `example-app/main.tsx` (`example-app/enterprise.tsx` usa già le chiavi).
- Le chiavi si chiamano per ruolo (`azione.salva`, `campo.emailErrore`), non per contenuto.
- Ogni chiave esiste in italiano, inglese e tedesco, con le stesse variabili. `npm run check:i18n` lo verifica.
- I plurali si scrivono con `plurale()` di `useTraduttore()`, mai con un `if` sul numero. Date, numeri e valute si formattano con `useFormati()`, nel formato scelto dall'utente e non nella lingua dei testi: vedi la sezione sui formati (regola 17).
- Il layout si progetta sul testo più lungo tra le lingue supportate: niente larghezze fisse per le etichette.
- Casi da evitare: concatenare frasi con variabili (`'Hai ' + n + ' ordini'`), scrivere una frase in due parti, fissare la lingua di un ordinamento (`localeCompare(…, 'it')`).

## Temi e marchi (capitolo 14)

- Un componente non ha colori legati a un tema: usa solo i ruoli semantici. Il tema scuro e il marchio 2 cambiano i valori dei ruoli, non il codice del componente.
- Il tema scuro si attiva con `data-theme="dark"` su un elemento o su una sua radice; il marchio 2 con `data-brand="marchio-2"`. Non scrivere condizioni sul tema nel codice.
- Un colore di testo deve passare 4,5 a 1 nel tema in cui appare. Su `surface.default` del tema scuro, il rosso di `danger 600` non passa come testo: per il testo d'errore si usa `text.danger`, che nel tema scuro vale `danger 400`.
- Un marchio sostituisce solo `action.primary`, `action.primaryHover` e `focus`: spaziature, font, raggi e comportamento restano quelli del design system. Nel tema scuro il focus resta quello del tema, perché il tema vince sul marchio, anche quando `data-brand` sta su un elemento dentro quello con `data-theme`.
- L'attributo cambia le variabili, non dipinge lo sfondo: il contenitore che riceve `data-theme` deve usare `surface.default` come sfondo e `text.default` come colore del testo.
- Il tema chiaro è il valore di partenza: `:root` dichiara solo `color-scheme: light`, e non esiste un blocco `[data-theme="light"]` che rimetta i suoi valori. Dentro un contenitore scuro non si può tornare al chiaro.
- Nel tema scuro `surface.subtle` è `neutral.800`, un gradino sotto `border.default` (`neutral.700`): così un bordo sopra una superficie attenuata si vede, e il bordo del campo in sola lettura dà 3,07 a 1. Due ruoli che si sovrappongono non prendono lo stesso primitivo.
- Limiti noti del tema scuro: la forma dei pulsanti primario e di pericolo contro il fondo è vicina o sotto i 3 a 1, e si regge sul testo. La correzione chiede un primitivo nuovo: è una proposta aperta, non un valore da cambiare al volo.
- Con Tailwind non si usa la variante `dark:`: il controllo `npm run lint:css` la segnala.
