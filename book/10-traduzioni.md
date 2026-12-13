# Capitolo 10: traduzioni e localizzazione

Un'applicazione enterprise parla quasi sempre più lingue. Tradurre non è solo sostituire le parole: cambiano la lunghezza dei testi, i plurali, i formati di date e numeri, a volte la direzione di lettura. Questo capitolo prepara il design system a tutto questo, e automatizza le traduzioni con l'AI.

Versione del design system: `design-system/capitolo-10/`.

## Tradurre e localizzare

Tre parole si usano come se fossero la stessa cosa, e non lo sono:

- **Internazionalizzazione** (*i18n*, dalle 18 lettere tra la *i* e la *n*): preparare il codice perché possa parlare più lingue. Si fa una volta, e riguarda la struttura: nessun testo scritto dentro i componenti, date e numeri formattati dal browser, plurali gestiti dal programma.
- **Localizzazione** (*l10n*): adattare il prodotto a un mercato. Include la traduzione, ma anche le valute, i formati, i colori che in un paese significano altro, i testi legali di quel paese.
- **Traduzione**: scrivere in un'altra lingua le frasi già esistenti. È il pezzo più visibile, e spesso quello meno rischioso se la struttura è stata preparata bene.

Il design system copre la parte che si ripete in ogni schermata: i componenti, le loro etichette di default, i formati. L'applicazione copre i testi di prodotto: "Ordine spedito", "Il pagamento è stato rifiutato". Il confine tra i due conta, perché decide dove vive ogni testo.

Conviene pensarci ora, e non a prodotto finito. Un testo scritto dentro un componente, quando il prodotto ha già cento schermate, si cerca a mano in cento file. Una struttura a chiavi costa poco all'inizio e molto di più da rifare alla fine.

## Nessun testo nel codice: solo chiavi

Nei capitoli precedenti i testi stavano dentro i file: `<button>Salva</button>`, `label="Email"`, `<p>Ordini aperti: 3</p>`. Il codice conosceva le parole. Per tradurre bisognava cercarle una per una.

Il metodo è un altro. Il codice conosce una **chiave**, un nome che dice a cosa serve il testo. I testi stanno in un file a parte, uno per lingua:

![A sinistra il testo scritto nel codice, a destra la chiave e i tre dizionari con la sua traduzione](images/37-chiavi-fuori-dal-codice.svg)

Il file con l'italiano è la lingua di partenza: è l'unico che una persona scrive a mano. Le altre lingue hanno le stesse chiavi. In questo repository il file è `src/i18n/messaggi.ts`:

```ts
export const it = {
  'azione.salva': 'Salva',
  'campo.email': 'Email',
  'ordini.one': '{n} ordine aperto',
  'ordini.other': '{n} ordini aperti',
};

export type Dizionario = typeof it;

export const en: Dizionario = {
  'azione.salva': 'Save',
  'campo.email': 'Email',
  'ordini.one': '{n} open order',
  'ordini.other': '{n} open orders',
};
```

Due dettagli contano:

- **Il nome dice il ruolo, non il contenuto.** `azione.salva` resta valido anche se domani il pulsante dice "Conferma". `pulsante.salva-ora` invecchia con il testo. È lo stesso principio dei token del capitolo 2: `--color-action-primary` dice a cosa serve, non che colore è.
- **Il tipo protegge le chiavi.** `Dizionario` è il tipo del dizionario italiano. Il dizionario inglese è dichiarato con quel tipo: se manca una chiave, o se ne ha una che l'italiano non ha, il compilatore si ferma. Una chiave che non esiste non compila, come una variante di `Button` che non esiste.

Per le applicazioni vere esistono librerie pronte, come **i18next** con **react-i18next**, o **FormatJS** (il nucleo di `react-intl`). Fanno le stesse cose: caricano i dizionari, scelgono la lingua, sostituiscono le variabili, gestiscono i plurali. In questo repository non ne aggiungiamo nessuna. La regola 7 di `CLAUDE.md` chiede conferma per ogni dipendenza nuova, e il meccanismo che serve qui è piccolo: un dizionario per lingua, una funzione `t()`, un contesto React che dice quale lingua usare. Il giorno in cui serve di più (caricare le lingue a richiesta, gestire centinaia di chiavi), la libreria si aggiunge, e le chiavi restano le stesse.

La funzione `t()` è il cuore del meccanismo. Riceve una chiave e restituisce il testo nella lingua corrente, con le variabili sostituite:

```ts
const { t } = useTraduttore();
t('azione.salva');                      // "Salva" in italiano, "Save" in inglese
t('campo.emailErrore');                 // "Manca la @ nell'indirizzo." (o la traduzione)
```

Il componente non sa in quale lingua sta parlando. Riceve il testo già tradotto, come riceve `label` oggi.

## I testi dentro i componenti

Un design system ha testi propri, che non vengono dalla pagina. Il `ComboBox` mostra "Nessun risultato." quando la ricerca non trova niente. I chip con le scelte hanno un pulsante di rimozione con l'etichetta "Rimuovi Francia", letta dagli screen reader. Anche gli `aria-label` sono testi, e vanno tradotti quanto il resto.

Ci sono due strade per questi testi:

1. **Il testo arriva come proprietà.** È la strada del `Button` e dell'`Input`: l'etichetta, il suggerimento e l'errore li passa chi usa il componente, già tradotti. Il componente non cambia, e lo stesso `Input` serve in ogni lingua.
2. **Il design system porta messaggi predefiniti, da sovrascrivere.** È la strada del `ComboBox`: se la proprietà `emptyMessage` non c'è, compare il testo di default. Comodo, ma il default è scritto in italiano dentro il componente. Un default è un testo nel codice, anche se è pensato per essere cambiato.

Nel nostro `ComboBox` ci sono testi scritti dentro il componente: il messaggio di default "Nessun risultato.", e le etichette "Rimuovi …" e "… scelte". Il repository li lascia così, per una ragione precisa: la regola 10 di `CLAUDE.md` vieta di aggiungere proprietà ai componenti senza chiedere. Il compito corretto è segnalare il problema e proporre la modifica, come nell'esercizio del capitolo 9. La proposta è di passare le etichette come proprietà, con un valore di default in italiano che però sia documentato come tale, e aggiungere le chiavi al dizionario.

Nelle storie, invece, i testi sono già chiavi. `Button.stories.tsx` non scrive "Salva": scrive `chiave: 'azione.salva'`, e un piccolo wrapper traduce la chiave e passa il testo al `Button`:

```tsx
function PulsanteTradotto({ chiave, variant, disabled }: ArgomentiTradotti) {
  const t = useTraduttore();
  return <Button variant={variant} disabled={disabled}>{t.t(chiave)}</Button>;
}
```

Lo stesso schema vale per `Input.stories.tsx`, con etichetta, suggerimento ed errore. Il componente `Button` e il componente `Input` restano uguali a prima: non ricevono nulla di nuovo.

I messaggi di errore dei campi, già visti nel capitolo 3, vanno trattati allo stesso modo. "Manca la @ nell'indirizzo." è un testo di prodotto, non del componente: il componente mostra l'errore che riceve, e chi scrive la pagina sceglie la chiave, `campo.emailErrore`, e la traduzione.

## Plurali, variabili e formati

### Non concatenare le stringhe

Il testo "Hai 3 ordini aperti" si scrive spesso così:

```ts
'Hai ' + n + ' ordini aperti'   // sbagliato
```

Funziona in italiano, ma non in altre lingue. In tedesco il verbo va alla fine della frase; in giapponese l'ordine delle parole è un altro; in polacco i sostantivi cambiano forma con il numero in modo più complicato dell'italiano. Un testo con una variabile va scritto come un'unica frase con un segnaposto:

```ts
'ordini.other': '{n} ordini aperti'
```

Il codice sostituisce `{n}`, e la frase resta intera: il traduttore può spostare la variabile dove la lingua la vuole.

### Plurali

Il plurale non è "uno" o "più di uno". L'inglese ha due forme; l'italiano e il tedesco ne hanno due, ma le regole differiscono; altre lingue ne hanno sei. Il formato standard per questo è **ICU** (*International Components for Unicode*), che scrive tutte le forme in una sola chiave:

```text
{n, plural, one {# ordine aperto} other {# ordini aperti}}
```

Nel repository il formato è più semplice: due chiavi, `.one` e `.other`, e il browser sceglie la forma con `Intl.PluralRules`. È la stessa logica, con meno sintassi da imparare:

```ts
export function plurale(base: ChiavePlurale, n: number): string {
  const categoria = new Intl.PluralRules(lingua).select(n);   // 'one' oppure 'other'
  // ...sceglie base.one o base.other e sostituisce {n}
}
```

Il browser conosce le regole di ogni lingua. Non le scriviamo noi: `new Intl.PluralRules('ru').select(3)` restituisce la categoria giusta per il russo, anche se noi non ne traduciamo le forme.

### Date, numeri, valute

Le date e i numeri non si scrivono a mano: si formattano con **`Intl`**, l'API del browser per i formati locali.

```ts
new Intl.DateTimeFormat('de', { dateStyle: 'long' }).format(data);   // "13. Dezember 2026"
new Intl.NumberFormat('it', { style: 'currency', currency: 'EUR' }).format(1120); // "1.120,00 €"
```

La storia `Traduzioni/Formati` mostra le tre cose nella lingua scelta: il plurale, la data e l'importo. Con `n` a 1 compare "1 ordine", con 3 "3 ordini aperti", con 0 la forma `other`. Il separatore delle migliaia cambia da una lingua all'altra, e lo decide il browser, non il nostro codice.

### Ordinamento e ricerca

Anche l'ordine alfabetico dipende dalla lingua. In svedese la *ä* viene dopo la *z*; in tedesco la *ö* si ordina come la *o*. Per ordinare una lista si usa `localeCompare` con la lingua corrente, o `Intl.Collator(lingua)` quando i confronti sono molti. La tabella del repository ordina con `localeCompare`, ma la lingua è fissa: `'it'`, scritto nel componente. È un testo nascosto nel codice, come le etichette della combo box, e chi usa la tabella in inglese ordina secondo le regole italiane. Anche questo passa dal contesto della lingua, e va corretto con lo stesso metodo.

## L'interfaccia che si adatta

### I testi si allungano

La stessa frase, in lingue diverse, ha lunghezze diverse. Il tedesco e il francese superano spesso l'inglese del 20 o 30 per cento, e il tedesco può raddoppiare una parola composta. Una larghezza fissa rompe il layout nella lingua più lunga:

![Pulsanti con larghezza fissa che escono dal bordo in tedesco, e pulsanti con larghezza flessibile che si adattano al testo](images/39-testo-allungato-tre-lingue.svg)

La regola pratica è questa: il layout si progetta sul testo più lungo, non sul proprio. I pulsanti crescono con il testo, con un massimo ragionevole. Le tabelle e le card non hanno larghezze fisse per le etichette. Il caso `TestoLungo` del `Button` esiste proprio per questo: la storia mostra una frase lunga, e va guardata in ogni lingua.

### Lingue da destra a sinistra

L'arabo e l'ebraico si leggono da destra a sinistra. Non lo supportiamo in questo repository, ma il design system deve poterlo fare senza riscrivere tutto. Tre cose servono:

- l'attributo `dir="rtl"` sul contenitore, che il browser usa per invertire l'ordine di lettura;
- le proprietà logiche di CSS al posto di quelle fisiche: `margin-inline-start` invece di `margin-left`, `padding-inline-end` invece di `padding-right`;
- le utility logiche di Tailwind, come `ms-` e `me-`, che seguono la direzione della lingua.

Le icone richiedono una scelta. Una freccia "avanti" si specchia in arabo; un orologio o il simbolo di un video no. Un'icona che indica una direzione si specchia; una che rappresenta un oggetto reale no.

### L'attributo lang

Il browser e lo screen reader usano l'attributo `lang` per scegliere la pronuncia e per sillabare correttamente le parole. Una pagina in inglese con un testo in italiano dentro deve avere `lang="it"` su quel testo. Nel repository l'attributo è sul contenitore di ogni storia: il decoratore di `preview.tsx` lo imposta con la lingua scelta. In un'applicazione vera va messo sull'elemento `html` al cambio di lingua.

## Il selettore di lingua in Storybook

Nel capitolo 9 la barra degli strumenti di Storybook aveva già il selettore Viewport e lo sfondo. Ora ha anche la lingua:

![La barra degli strumenti di Storybook con il selettore Lingua aperto: Italiano, English, Deutsch](images/38-selettore-lingua-storybook.svg)

Il selettore è una voce `globalTypes` in `.storybook/preview.tsx`. Il valore scelto arriva a ogni storia in `context.globals.lingua`, e un decoratore lo passa al `LinguaProvider` e imposta `lang` sul contenitore:

```tsx
globalTypes: {
  lingua: {
    defaultValue: 'it',
    toolbar: { title: 'Lingua', icon: 'globe', items: lingue.map((l) => ({ value: l.codice, title: l.nome })) },
  },
},
decorators: [
  (Storia, contesto) => (
    <LinguaProvider lingua={contesto.globals.lingua}>
      <div lang={contesto.globals.lingua}><Storia /></div>
    </LinguaProvider>
  ),
],
```

Il vantaggio è che ogni storia si vede in ogni lingua senza scrivere una storia per lingua. Un link come `?globals=lingua:de` apre direttamente la versione tedesca, utile per un controllo rapido o per un collega che vuole vedere il problema.

Una cosa va ricordata: il selettore cambia la lingua dei testi, non il componente. Se un testo non è una chiave, il selettore non lo cambia, e questo è il modo più rapido per trovare un testo rimasto nel codice.

## Traduzioni automatiche con l'AI

Tradurre dieci chiavi a mano è facile. Tradurne mille, ogni volta che una schermata cambia, no. Il flusso che proponiamo è questo:

![Il flusso in cinque passi: testo in italiano, chiavi mancanti, traduzione con l'AI, revisione umana, controllo](images/40-flusso-traduzione-ai.svg)

1. **Si scrive solo l'italiano.** Chi lavora sulla schermata aggiunge le chiavi in `messaggi.ts`, con il nome che dice il ruolo.
2. **Uno script trova le chiavi mancanti.** Confronta le lingue e segnala quello che non c'è in inglese o in tedesco.
3. **L'AI traduce le chiavi mancanti.** Ma non da sola: riceve il glossario e il contesto di ogni chiave.
4. **Una persona rivede.** Per i testi legali, per i messaggi di errore critici e per il tono.
5. **Il controllo verifica.** Chiavi e variabili devono coincidere.

### Il glossario

Un prodotto ha termini che non si traducono, o che si traducono sempre allo stesso modo. "Ordine" deve essere "Bestellung" ovunque, non "Auftrag" in una schermata e "Bestellung" in un'altra. Il glossario è un elenco di termini con la traduzione fissa, e il prompt lo include ogni volta:

```text
Termini fissi (non tradurre o tradurre sempre così):
- Ordine → Bestellung (de), Order (en)
- Carrello → Warenkorb (de), Cart (en)
- "Design system" non si traduce.
```

### Il contesto per ogni chiave

Il traduttore, umano o automatico, indovina il significato da una parola sola. `Chiudi` può essere "chiudi una finestra" (*Schließen*) o "chiudi un ordine" (*abschließen*). Per questo ogni chiave ha una descrizione: dove compare, chi la legge, quanto può essere lunga. Il modo di scrivere la descrizione è un commento sopra la chiave, come nell'esempio:

```ts
// Pulsante con sola icona nella barra della finestra: chiude il pannello.
// Il testo diventa aria-label: lo legge lo screen reader. Massimo 12 caratteri.
'azione.chiudi': 'Chiudi',
```

### Variabili e plurali

La traduzione deve conservare le variabili. "Hai {n} ordini" in tedesco può diventare "Sie haben {n} offene Bestellungen", ma non "Sie haben {nome} offene Bestellungen" se la variabile si chiama `n`. Il controllo automatico confronta le variabili di ogni chiave, e lo script `check:i18n` lo fa per ogni lingua.

### Che cosa rivedere a mano

L'AI traduce bene i testi semplici e ripetitivi. Non è affidabile per:

- i testi legali e le informative sulla privacy, dove una parola cambia il significato giuridico;
- i messaggi di errore critici, per esempio quelli di un pagamento rifiutato, dove il tono sbagliato allarma o rassicura troppo;
- il tono di marca, che una macchina non conosce se nessuno glielo spiega.

### Tenere traccia di quello che è tradotto a macchina

Un testo tradotto dall'AI e un testo rivisto da una persona non sono la stessa cosa, e chi gestisce il prodotto deve poterli distinguere. La strada semplice è un campo `stato` per ogni chiave (`macchina` o `rivisto`), o un file a parte con la data della revisione. Il repository non lo implementa in questo capitolo: lo segnaliamo come passo successivo, quando le lingue saranno più di tre.

## Controlli

Un testo mancante o una variabile sbagliata sono errori piccoli che si vedono tardi, spesso in produzione. Il repository ne controlla tre tipi.

- **Chiavi mancanti e in più.** Il compilatore lo fa già per le lingue dichiarate con il tipo `Dizionario`. Lo script `src/i18n/controlla.mjs` lo ripete in modo leggibile, e segnala anche le chiavi che l'italiano non ha.
- **Variabili diverse.** Un `{n}` nell'italiano e un `{nome}` nel tedesco fanno passare il compilatore, perché sono stringhe, ma non la frase. Lo script confronta l'insieme delle variabili di ogni chiave.
- **Testi scritti nel codice.** Una regola di lint che cerca stringhe in italiano dentro i componenti e nelle pagine non è in questo capitolo, e nemmeno la correzione della lingua fissa della tabella. Sarebbe il passo successivo: un linter con l'elenco dei testi ammessi, come quello dei valori fissi nel capitolo 7.

Lo script gira dentro `npm run check`, come i controlli dei token e del CSS. Un dizionario sbagliato blocca il lavoro come un componente rotto. Se il repository avrà una pipeline di integrazione continua, lo stesso comando potrà girare su ogni richiesta di modifica.

## Il repository dopo questo capitolo

La versione attiva del design system è `design-system/capitolo-10/`. Rispetto al capitolo 9 cambiano:

- `src/i18n/messaggi.ts`: il dizionario, con l'italiano come lingua di partenza e l'inglese e il tedesco con le stesse chiavi.
- `src/i18n/index.tsx`: il traduttore `t()`, la funzione `plurale()`, il `LinguaProvider` e gli hook `useLingua` e `useTraduttore`. Il tipo `Chiave` è il contratto: una chiave che non esiste non compila.
- `src/i18n/controlla.mjs`: il controllo di chiavi e variabili, eseguito dallo script `check:i18n`.
- `src/i18n/Formati.stories.tsx`: la storia con plurali, data e valuta nella lingua scelta.
- `src/ui/Button.stories.tsx` e `src/ui/Input.stories.tsx`: le storie passano chiavi, e un wrapper le traduce. Il componente non cambia.
- `.storybook/preview.tsx`: il selettore di lingua nella barra degli strumenti e il decoratore che imposta `lang`.
- `src/index.ts`: esporta il provider e gli hook della traduzione.
- `package.json`: lo script `check:i18n`, incluso in `check`.

I componenti `Button`, `Input`, `Card`, `Grid`, `Table` e `ComboBox` non cambiano. Il `ComboBox` ha ancora i suoi testi in italiano, come descritto sopra: è la segnalazione dell'esercizio.

L'applicazione di esempio in `example-app/` resta in italiano: non ha ancora il selettore di lingua. Il capitolo mostra il metodo nelle storie, che è più piccolo.

La cartella `design-system/capitolo-09/` non cambia: resta la versione storica.

## Prova

1. Entra nella cartella del design system e installa le dipendenze, se non l'hai già fatto:

   ```powershell
   cd design-system/capitolo-10
   npm ci
   ```

2. Controlla i dizionari:

   ```powershell
   npm run check:i18n
   ```

   Il risultato è una riga con il numero di chiavi e di lingue, senza errori.

3. Avvia il catalogo:

   ```powershell
   npm run storybook
   ```

4. Apri `http://localhost:6006/?path=/story/componenti-button--primario`. Nella barra degli strumenti trovi **Lingua**, con Italiano selezionato. Il pulsante dice "Salva".

5. Cambia la lingua in **English**: il pulsante diventa "Save". Cambia in **Deutsch**: diventa "Speichern". Il componente è lo stesso: è cambiata solo la chiave tradotta.

6. Apri `Componenti / Button / Testo Lungo` in Deutsch: la frase "Rückerstattungsantrag an den Kundenservice senden" deve stare nel pulsante senza uscire dal bordo.

7. Apri `Componenti / Input / Errore` e passa a Deutsch: l'errore diventa "Im Adressfeld fehlt das @-Zeichen." e il campo resta con il bordo di errore.

8. Apri `Traduzioni / Formati / Piu Ordini`. In Deutsch il testo dice "3 offene Bestellungen", la data "13. Dezember 2026" e l'importo "1.120,00 €". Poi apri `Nessuno`: la forma è quella del plurale, `other`, con 0.

9. Apri il pannello **Accessibility** su `Componenti / Button / Solo Icona` in English: l'`aria-label` è "Close", e il conteggio delle violazioni è zero.

10. Esegui il controllo completo:

    ```powershell
    npm run check
    ```

    Il controllo deve terminare senza errori. Compaiono gli stessi avvisi del capitolo 9 sulla dimensione dei file del catalogo: non sono errori.

## Errori tipici

- **Il testo è in italiano anche con l'inglese selezionato.** La storia scrive il testo a mano invece di passare una chiave. Cerca la stringa nella storia: deve diventare una chiave tradotta dal wrapper.
- **Il compilatore dice che manca una chiave in `en`.** Hai aggiunto una chiave all'italiano e non alle altre lingue. Il tipo `Dizionario` lo segnala: aggiungi la traduzione, anche provvisoria, nello stesso commit.
- **`check:i18n` segnala "variabili diverse".** La traduzione ha cambiato o tolto una variabile, per esempio `{n}` diventato `{numero}`. Correggi la traduzione, non la chiave.
- **Il plurale non cambia.** Con `plurale()` la chiave deve esistere in entrambe le forme, `.one` e `.other`. Se manca `.one`, la funzione usa `.other` per tutti i numeri.
- **Il pulsante con la traduzione lunga rompe il layout.** La larghezza è fissa. Togli la larghezza fissa dal componente o dal contenitore, e controlla con la storia `TestoLungo` in ogni lingua.
- **La traduzione automatica ha cambiato un termine del prodotto.** Il glossario non era nel prompt, o il termine non c'era. Aggiungilo al glossario e rigenera la chiave.
- **La combo box mostra "Nessun risultato." in inglese.** Il testo sta dentro il componente, non passa dalla pagina. È il caso della segnalazione descritta sopra: il componente va cambiato, con una proprietà in più, dopo la conferma.

## Domande frequenti

**Perché non usiamo i18next?**
Perché aggiungere una dipendenza richiede la conferma, come dice la regola 7 di `CLAUDE.md`. Il meccanismo di questo capitolo è piccolo e spiegabile in una pagina. Con i18next la struttura è la stessa: chiavi, dizionari, una funzione `t()`.

**Posso tenere i testi in un database?**
Sì, per i contenuti che cambiano senza un rilascio, come le descrizioni di un catalogo. I testi dell'interfaccia restano nei file del repository, perché cambiano insieme al codice e devono essere verificati con il codice.

**Serve tradurre anche i nomi dei token?**
No. I token sono valori di design, non testi. Nel codice il nome `--color-action-primary` non si vede mai all'utente.

**Come scelgo le lingue da supportare?**
Dal mercato e dalle richieste, non dal gusto. Ogni lingua in più è un dizionario da mantenere per tutta la vita del prodotto. Due o tre lingue ben controllate valgono più di dieci tradotte a metà.

**Posso fidarmi della traduzione automatica?**
Per i testi semplici e ripetitivi, quasi sempre sì, con il glossario e il contesto. Per i testi legali, le informative e i messaggi critici no: la revisione umana è obbligatoria, e il controllo automatico non la sostituisce.

**Perché le storie passano una chiave e non il testo?**
Perché così la storia si vede in ogni lingua con il selettore, senza scrivere una storia per lingua. È anche il modo in cui la pagina dovrebbe usare il design system: una chiave, non una stringa.

## Verifica

Il capitolo è completo quando:

- `npm run check:i18n` termina senza errori, con le stesse chiavi e variabili in italiano, inglese e tedesco;
- il selettore Lingua in Storybook cambia il testo di `Button` e `Input` senza cambiare il componente;
- la storia `Traduzioni/Formati` mostra plurale, data e valuta nella lingua scelta;
- il pannello Accessibility mostra zero violazioni sulle storie di `Button` e `Input` in ogni lingua;
- `npm run check` termina senza errori.

## Esercizio

Aggiungi una quarta lingua, il francese (`fr`), per le sole chiavi di `Button` e `Input`. Segui il flusso del capitolo: scrivi la traduzione, poi esegui `check:i18n`. Il controllo deve segnalare la chiave mancante finché non la aggiungi.

Poi scrivi la segnalazione per il `ComboBox`, come chiede la regola 10 di `CLAUDE.md`: quali testi dentro il componente andrebbero passati come proprietà (`emptyMessage` esiste già; le etichette "Rimuovi …" e "… scelte" no), quale sarebbe il nuovo tipo, e come cambierebbe la storia `Lista Aperta`. Non modificare il componente: la segnalazione è il risultato dell'esercizio.

## Riepilogo

Tradurre un'applicazione comincia dalla struttura. Il codice conosce chiavi, non testi; i testi stanno in un dizionario per lingua, con l'italiano come lingua di partenza. Il tipo `Dizionario` impedisce di dimenticare una chiave, e `Intl` formatta date, numeri, valute e plurali secondo la lingua. Il selettore in Storybook mostra ogni storia in ogni lingua, e il controllo `check:i18n` verifica chiavi e variabili. L'AI traduce le chiavi mancanti con il glossario e il contesto di ogni chiave, ma una persona rivede i testi legali, i messaggi critici e il tono. I componenti del design system non cambiano: il `ComboBox` ha ancora testi in italiano, e la segnalazione è il prossimo passo.
