# Istruzioni per l'assistente AI

Queste regole valgono per ogni modifica a interfacce in questo repository. Leggile prima di scrivere codice.

## Fonti di verità

- **Versione attiva: `design-system/capitolo-15/`.** Usa solo questa cartella. Tutte le altre cartelle `design-system/capitolo-NN/` sono versioni storiche: non modificarle.
- Colori, spaziature, font e raggi: `design-system/capitolo-15/tokens/tokens.json`. Da questo file si generano `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css`.
- Componenti disponibili: `design-system/capitolo-15/src/ui/` (React e TypeScript), con il loro CSS in `design-system/capitolo-15/components/`. Prima di creare un elemento nuovo, controlla se esiste già.
- Regole d'uso dettagliate e casi da evitare: `design-system/capitolo-15/docs/regole-d-uso.md`.
- Testi dell'interfaccia: `design-system/capitolo-15/src/i18n/messaggi.ts` (italiano, inglese, tedesco). Termini con traduzione fissa e tono: `design-system/capitolo-15/src/i18n/glossario.md`.
- **File generati: `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css` non si modificano a mano.** Per cambiare un token modifica `tokens/tokens.json`, poi esegui `npm run build:tokens` dalla cartella `design-system/capitolo-15/`, e infine `npm run check`. Se un controllo fallisce, correggi `tokens.json` o il componente, mai i file generati.

## Regole da rispettare

1. **Usa solo token.** Non scrivere valori di colore (`#...`, `rgb(...)`), dimensioni di font o spaziature fisse nei componenti o nelle pagine. Usa le variabili CSS semantiche per i colori, es. `var(--color-action-primary)`, `var(--color-text-default)`, e per spaziature e font `var(--space-md)`, `var(--font-size-md)`. I primitivi (`--color-brand-600`, `--color-neutral-900`) non si usano nei componenti: servono solo a definire i semantici.
2. **Riusa i componenti.** Per i pulsanti usa `button` con una variante (`button--primary`, `button--secondary`, `button--danger`). Non creare pulsanti con `div` o stili inline.
3. **Non inventare varianti.** Se serve un aspetto non previsto, chiedi prima. Non aggiungere classi nuove senza aggiornare la documentazione del componente.
4. **Un pulsante primario per schermata**, quando possibile.
5. **Accessibilità.** Usa elementi semantici (`button`, `a`, `label`, `input`). Non rimuovere mai il focus visibile. Ogni pulsante con sola icona ha `aria-label`.
6. **Testi chiari.** I pulsanti descrivono l'azione ("Salva", "Elimina"), non "OK" o "Clicca qui".
7. **Niente dipendenze nuove** per stili o componenti senza confermarlo con l'utente.
8. **Con Tailwind usa solo le utility del tema**: `bg-action-primary`, `text-text-danger`, `p-md`, `text-md`. Non scrivere valori arbitrari (`bg-[#1f6f78]`, `p-[13px]`), spaziature numeriche (`p-4`, `gap-2`) o classi della palette predefinita (`bg-blue-500`, `shadow-sm`, `font-bold`): non esistono nel tema. Le utility servono al layout; pulsanti e campi restano componenti. `sm:`, `md:`, `lg:` e `@sm:`, `@md:`, `@lg:` usano le soglie del sistema (30, 48 e 64 rem), non i valori predefiniti di Tailwind. Non scrivere `max-w-md`, `w-sm` e simili: con il nostro tema prendono la spaziatura (`max-w-md` vale 16px). Per una larghezza di contenitore scrivi `max-w-(--container-md)`. Il controllo è `npm run lint:css`, che compila il CSS e verifica che ogni classe esista.
9. **Due nomi per lo stesso token.** Nel CSS dei componenti usa le variabili di `tokens.css` (`--space-md`, `--font-size-md`, `--line-height-body`). Le variabili del tema di Tailwind (`--spacing-md`, `--text-md`, `--leading-body`) esistono solo dove è caricato Tailwind: non usarle nei componenti.
10. **Componenti React.** Importa i componenti da `src/` (`import { Button } from '../src'`); non riscriverli nella pagina. Non aggiungere proprietà né varianti ai componenti senza chiedere: il tipo è il contratto. Se il componente non fa quello che serve, segnalalo.
11. **Storie.** Ogni componente in `src/ui/` ha un file `*.stories.tsx` con una storia per ogni variante e stato. Una variante nuova senza storia non è finita. Le storie si verificano con `npm run build:storybook` (dentro `check`) e con il pannello Accessibility, che deve restare senza violazioni.
12. **Nessun testo nel codice.** I testi nuovi dell'interfaccia non si scrivono in componenti, storie o pagine: si usa una chiave e la funzione `t()` (o il wrapper della storia). Una chiave nuova si aggiunge prima in italiano in `src/i18n/messaggi.ts`, con un commento che dice dove compare il testo, poi in inglese e in tedesco, con le stesse variabili. Per tradurre usa i termini di `src/i18n/glossario.md` e il commento della chiave; se un termine del prodotto manca dal glossario, segnalalo. `npm run check:i18n` (dentro `check`) verifica chiavi e variabili. Non scrivere una traduzione dentro un componente o una storia: le traduzioni stanno solo in `messaggi.ts`. Le chiavi si chiamano per ruolo (`azione.salva`), non per contenuto. **Non ancora convertiti:** le storie di `Card`, `Grid`, `Table` e `ComboBox`, i testi interni del `ComboBox`, la lingua di ordinamento della `Table` e `example-app/main.tsx` sono ancora in italiano (`example-app/enterprise.tsx` usa già le chiavi). Non aggiungere altri testi fissi in questi file, e non convertirli senza chiedere.
13. **Temi e marchi nei componenti.** Nei componenti e nelle pagine non compare un colore legato a un tema o a un marchio: si usano solo i ruoli semantici, come sempre. Nel codice non ci sono condizioni sul tema o sul marchio, come `if (tema === 'scuro')`: il tema è l'attributo `data-theme` che il CSS legge, e il marchio è `data-brand`. Con Tailwind non usare la variante `dark:`: le utility dei ruoli (`bg-surface-default`) cambiano già con il tema, e `npm run lint:css` la rifiuta.
14. **Temi e marchi nei token.** Un tema (`themes`) o un marchio (`brands`) in `tokens.json` sostituisce solo ruoli già presenti in `semantic`, e ogni sostituzione è un riferimento a un primitivo, mai un valore fisso né un altro ruolo. Un tema dichiara in `$extensions` se è chiaro o scuro (`"design-system-ai.color-scheme": "dark"`). Un marchio nuovo è una voce in `brands`: non si copiano componenti. Se tema e marchio sostituiscono lo stesso ruolo, vince il tema, anche quando `data-brand` sta su un elemento dentro quello con `data-theme`: lo garantisce un blocco generato dalla build, non l'ordine degli attributi nella pagina. `themes` e `brands` sono una convenzione di questo progetto, non dello standard DTCG. I primitivi nuovi si propongono prima, come ogni token.
15. **Contrasto per tema.** Un ruolo o un colore cambiato nel tema scuro si verifica con il suo contrasto sul fondo scuro: testo almeno 4,5 a 1, bordi dei campi e focus almeno 3 a 1. Un ruolo che non passa si corregge nel tema, non nel componente. Il pannello Accessibility non vede tutte le coppie: calcola anche un bordo sopra `surface.subtle` (il campo in sola lettura) e la forma di un pulsante contro il fondo. Nel tema scuro `surface.subtle` è `neutral.800` proprio perché con `neutral.700` il bordo del campo in sola lettura non passava. Limiti noti, da non correggere senza chiedere: la forma dei pulsanti primario e di pericolo sul fondo scuro è vicina o sotto i 3 a 1 e si regge sul testo. Un marchio nuovo si verifica anche sul fondo scuro.
16. **Schermate.** Ogni schermata che carica dati gestisce caricamento, vuoto ed errore, oppure dichiara quali non gestisce e perché. Le schermate seguono i modelli in `docs/schermate-enterprise.md`, e usano solo i componenti di `src/`. Se manca un componente (per esempio la paginazione, il segnaposto di caricamento o il messaggio di notifica), segnalalo e non crearlo.
17. **Formati.** Numeri, importi, percentuali, date e ore si formattano e si leggono solo con le funzioni di `src/i18n/formati.ts` (`useFormati()`), mai con `Intl` né con codici di lingua scritti a mano (`'it-IT'`). La lingua dei testi (`LinguaProvider`) e il formato dell'utente (`FormatoProvider`) sono due scelte separate: non si deduce uno dall'altro. I valori si salvano in forma neutra: il numero con il punto decimale, la data come valore, non come testo formattato. Un numero o una data digitati dall'utente si leggono con `leggiNumero` o `leggiData`, non con `parseFloat` o `new Date(testo)`. Il controllo è `npm run check:formati`. La regola vale dalla versione attiva che contiene `formati.ts` (capitolo 11).

## Date (capitolo 12)

Queste regole valgono per il codice che lavora con le date. La versione attiva (`capitolo-15`) non ha ancora il modulo delle date: quando il libro la attiverà, le regole si applicano lì.

- Nei dati e negli scambi le date sono solo ISO: `AAAA-MM-GG` per i giorni, RFC 3339 per gli istanti. Il modulo di riferimento è `design-system/capitolo-12/src/date/iso.ts`.
- Ogni campo che contiene una data dichiara il suo tipo: `DataIso` per il giorno di calendario, `IstanteIso` per l'istante con fuso, `DataOraLocale` per una data e ora senza fuso. Il tipo non cambia lungo il percorso.
- Non scrivere `new Date(stringa)` né `Date.parse` su una data: per un giorno usa `dateDaDataIso`, per riconoscere un testo che arriva da un'API usa `parseDataIso`, `parseIstanteIso` o `parseDataOraLocale`. Un testo digitato dall'utente si legge con `leggiData`.
- Non mettere un `Date` nei dati che si salvano o si mandano: `JSON.stringify` lo scrive come istante UTC e può spostare il giorno. Non usare `toISOString()` per ricavare il giorno, né `valueAsDate` di un campo data.
- La visualizzazione passa dai formattatori (`useFormati`: `data`, `ora`, `dataOra`) e dal componente `Data`. Non comporre data e ora concatenando testi. In un campo di testo la data si scrive con `dataPerCampo`, che `leggiData` rilegge.
- "Oggi" si ottiene con `oggi()`; nei test e nelle storie si passa un orologio fisso. I calcoli sul calendario usano le funzioni di `iso.ts` (`aggiungiGiorni`, `aggiungiMesi`, `aggiungiGiorniLavorativi`), con le festività passate come lista.
- Il controllo è `npm run check:date`.

## Fusi orari (capitolo 13)

Queste regole valgono per ogni schermata che mostra o salva date e ore. Le funzioni sono in `src/date/iso.ts` (giorni) e `src/date/fusi.ts` (istanti e fusi), e il componente è `Data` (`src/ui/Data.tsx`).

- Gli istanti si salvano in UTC; l'ora locale si salva solo con il suo fuso (`DataOraLocale` più il fuso), per gli eventi futuri nel luogo. Le ricorrenze si salvano come regola (`prossimeOccorrenze`), mai come lista di istanti.
- Il fuso si salva come nome IANA nella forma restituita da `fusoCanonico` (`Europe/Rome`, `Europe/Kyiv`), mai come scostamento (`+01:00`) né come sigla (`CET`). Un valore che arriva da fuori passa da `fusoCanonico`.
- Un'ora di un altro luogo si mostra con il nome del fuso (`conFuso`); un'ora nel fuso dell'utente dichiara il fuso una volta, nell'etichetta della colonna o del campo. Il nome si chiede a `nomeFuso`, che ha quattro forme (`breve`, `generico`, `lungo`, `scostamento`).
- Il giorno di calendario e la data e ora locali non si mostrano nel fuso delle preferenze: il componente `Data` li mostra come sono scritti. Il fuso delle preferenze vale solo per gli istanti.
- Mai calcoli con scostamenti fissi, né con `getTimezoneOffset`, né con un giorno in millisecondi (`86_400_000`): usa `scostamentoDi`, `istanteDaOra` e le altre funzioni di `fusi.ts`.
- L'ora del server non si mostra mai all'utente.
- "Domani alla stessa ora" è `stessaOraDomani`, mai una somma di 24 ore.
- Un'ora inesistente o ripetuta (cambio d'ora) si riconosce con `esitoOra` e si gestisce con una scelta scritta (`istanteDaOra` con `'prima'` o `'dopo'`, oppure `istanteDaOraSpostata`), non si salva a caso.
- Un filtro su un giorno manda al server l'intervallo di `intervalloGiornoNelFuso`, non il giorno.
- Il campo per inserire un'ora con il fuso e il selettore del fuso non esistono ancora: se servono, segnalalo e non crearli. Lo stesso vale per nuove proprietà del componente `Data` (forma del nome del fuso, indicatore del giorno dopo).
- I controlli sono `npm run check:date` e `npm run check:fusi`.

Queste regole sono scritte per la versione del capitolo 13. La versione attiva qui sopra è ancora il capitolo 15, che non le contiene: finché non viene ricostruita sopra il capitolo 13, valgono per il codice nuovo nella cartella `design-system/capitolo-13/`.

## Come lavorare

- Prima di modificare un componente, leggi il suo `README.md`.
- Se un token non copre il caso che ti serve, non inventarne uno al volo: segnalalo e proponi l'aggiunta. Dopo la conferma, aggiungilo solo a `tokens.json`, con la `$description`, e rigenera.
- Modifica un token esistente solo dopo aver verificato dove è usato.
- Non pubblicare, committare o fare push senza una richiesta esplicita dell'utente.

## Esempio

Richiesta: "Aggiungi un pulsante per confermare l'ordine."

Da fare:

```html
<button class="button button--primary" type="button">Conferma ordine</button>
```

Da non fare:

```html
<div style="background:#1f6f78;color:#fff;padding:12px;border-radius:6px" onclick="confirmOrder()">Conferma</div>
```

Il secondo esempio ha colori fissi, un `div` al posto di un `button`, nessun focus da tastiera e un testo generico.
