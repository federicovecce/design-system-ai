<!--
Livello: intermedio
Dipendenze: capitoli 8 e 9
Stato: bozza del 24/12/2026 alle ore 19:50, da rivedere
-->
# Capitolo 10: traduzioni e localizzazione

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai togliere i testi dal codice usando chiavi e dizionari, gestire plurali e formati, e tradurre le chiavi mancanti con l'AI sotto il tuo controllo.

Un'applicazione enterprise parla quasi sempre più lingue. Tradurre non è solo sostituire le parole: cambiano la lunghezza dei testi, i plurali, i formati di date e numeri, a volte la direzione di lettura. Questo capitolo prepara il design system a tutto questo, e automatizza le traduzioni con l'AI.

Versione del design system: `design-system/capitolo-10/`.

## Tradurre e localizzare

Tre parole si usano come se fossero la stessa cosa, e non lo sono:

- **Internazionalizzazione**: preparare il codice perché possa parlare più lingue. Si abbrevia **i18n**: la *i*, le 18 lettere in mezzo alla parola inglese *internationalization*, la *n*. È un lavoro da sviluppatori e si fa una volta: riguarda la struttura, non le parole.
- **Localizzazione** (**l10n**, da *localization*): adattare il prodotto a un mercato. Include la traduzione, ma anche le valute, i formati, le unità di misura, i testi legali di quel paese, le immagini e i colori che altrove significano altro.
- **Traduzione**: scrivere in un'altra lingua le frasi già esistenti. È la parte più visibile, e la meno rischiosa se la struttura è stata preparata bene.

L'ordine conta. Senza internazionalizzazione, ogni localizzazione è una copia del codice. Con l'internazionalizzazione fatta bene, aggiungere una lingua significa aggiungere un file.

### Che cosa copre l'i18n

Internazionalizzare non vuol dire solo "togliere i testi dal codice". Sono sei cose, e questo capitolo le tocca tutte:

1. **I testi**: fuori dal codice, in un file per lingua.
2. **Le variabili e i plurali**: "1 ordine" e "3 ordini" sono la stessa frase, con regole che cambiano da lingua a lingua.
3. **I formati**: date, numeri, valute, unità. `13/12/2026` in Italia è `12/13/2026` negli Stati Uniti.
4. **L'ordinamento e la ricerca**: l'ordine alfabetico non è uguale ovunque.
5. **Lo spazio**: i testi tradotti sono più lunghi o più corti, e il layout deve reggere.
6. **La direzione**: alcune lingue si leggono da destra a sinistra.

### La lingua ha un codice

Ogni lingua si indica con un codice standard, lo stesso dell'attributo `lang` dell'HTML (lo standard si chiama BCP 47). Il codice ha una parte obbligatoria e una facoltativa:

- `it`, `en`, `de`: solo la lingua.
- `it-CH`, `en-GB`, `de-CH`: la lingua e il paese. Il paese non cambia le parole, o le cambia poco, ma cambia i formati: lo stesso importo in euro è `1.120,00 €` in `de` e `EUR 1'120.00` in `de-CH` (con l'apostrofo della tastiera nei dati Unicode recenti, con quello tipografico `’` nei precedenti: il capitolo 11 racconta il cambio); la stessa data è `13/12/26` in `it` e `12/13/26` in `en-US`.

La coppia lingua e paese si chiama ***locale***. È la parola che si incontra in tutte le librerie: `locale="it"`, `lng: 'de'`. Questo capitolo usa tre codici senza paese, `it`, `en` e `de`: bastano finché il prodotto non deve distinguere, per esempio, la Germania dalla Svizzera.

### I pezzi di un sistema di i18n

Tutti i sistemi di internazionalizzazione, dal più piccolo alla libreria più completa, hanno gli stessi quattro pezzi:

![I quattro pezzi: lingua corrente, catalogo dei messaggi, funzione di traduzione, formato. Sotto, il nome di ogni pezzo nel repository, in i18next e in react-intl](images/10-01-pezzi-sistema-i18n.svg)

*Figura 10.1: i quattro pezzi di ogni sistema di i18n, con il loro nome nel repository, in i18next e in react-intl.*

- **La lingua corrente.** Un valore unico per tutta l'applicazione, che ogni componente può leggere. Da dove arriva è una scelta di prodotto: la preferenza salvata dall'utente, poi la lingua del browser (`navigator.languages`), poi una lingua di riserva.
- **Il catalogo dei messaggi.** Un dizionario per lingua: a ogni chiave corrisponde un testo. Qui si chiama *dizionario*; le librerie lo chiamano *messages*, *resources* o *catalog*.
- **La funzione di traduzione.** Per convenzione si chiama `t()`. Riceve una chiave e le variabili, cerca il testo nel dizionario della lingua corrente e sostituisce le variabili.
- **Il formato.** Le regole che dipendono dalla lingua: quale forma del plurale usare, come scrivere un numero o una data. Non si scrivono a mano: le fornisce il browser, con l'API `Intl`.

Due pezzi in più compaiono quando il prodotto cresce. La **lingua di riserva** (*fallback*): se una chiave manca in `de-CH` si prova `de`, poi la lingua di partenza, invece di mostrare un buco. E il **caricamento a richiesta**: con venti lingue non si spediscono venti dizionari al browser, ma solo quello che serve.

### Design system e applicazione

Il design system copre la parte che si ripete in ogni schermata: i componenti, i loro testi predefiniti, i formati. L'applicazione copre i testi di prodotto: "Ordine spedito", "Il pagamento è stato rifiutato". Il confine conta, perché decide dove vive ogni testo.

Conviene pensarci ora, e non a prodotto finito. Un testo scritto dentro un componente, quando il prodotto ha già cento schermate, si cerca a mano in cento file. Una struttura a chiavi costa poco all'inizio e molto di più da rifare alla fine.

## Nessun testo nel codice: solo chiavi

Nei capitoli precedenti i testi stavano dentro i file: `<button>Salva</button>`, `label="Email"`, `<p>Ordini aperti: 3</p>`. Il codice conosceva le parole. Per tradurre bisognava cercarle una per una.

Il metodo è un altro. Il codice conosce una **chiave**, un nome che dice a cosa serve il testo. I testi stanno in un file a parte, uno per lingua:

![A sinistra il testo scritto nel codice, a destra la chiave e i tre dizionari con la sua traduzione](images/10-02-chiavi-fuori-dal-codice.svg)

*Figura 10.2: il codice conosce solo la chiave; i testi stanno in un dizionario per lingua, con le stesse chiavi.*

Il file con l'italiano è la lingua di partenza: è l'unico che una persona scrive a mano. Le altre lingue hanno le stesse chiavi. In questo repository il file è `src/i18n/messaggi.ts`:

```ts
export const it = {
  'azione.salva': 'Salva',
  'campo.email': 'Email',
  'ordini.one': '{n} ordine aperto',
  'ordini.other': '{n} ordini aperti',
};

export type Testi = typeof it;

export const en: Dizionario = {
  'azione.salva': 'Save',
  'campo.email': 'Email',
  'ordini.one': '{n} open order',
  'ordini.other': '{n} open orders',
};
```

Due dettagli contano:

- **Il nome dice il ruolo, non il contenuto.** `azione.salva` resta valido anche se domani il pulsante dice "Conferma". `pulsante.salva-ora` invecchia con il testo. È lo stesso principio dei token del capitolo 2: `--color-action-primary` dice a cosa serve, non che colore è.
- **Il tipo protegge le chiavi.** `Testi` è il tipo del dizionario italiano. Il dizionario inglese è dichiarato con il tipo `Dizionario`, costruito sulle chiavi dell'italiano: se manca una chiave, o se ne ha una che l'italiano non ha, il compilatore si ferma. Una chiave che non esiste non compila, come una variante di `Button` che non esiste. Nel file vero il tipo ha una sola eccezione, per i plurali delle altre lingue: la spiega la sezione sui plurali.

Questo meccanismo è scritto a mano, in poche decine di righe: un dizionario per lingua, una funzione `t()`, un contesto React con la lingua corrente. Le applicazioni vere usano di solito una libreria, e la sezione "Le librerie di i18n" più avanti le presenta e spiega perché qui non ne abbiamo aggiunta una.

La funzione `t()` è il cuore del meccanismo. Riceve una chiave e restituisce il testo nella lingua corrente, con le variabili sostituite:

```ts
const { t } = useTraduttore();
t('azione.salva');                      // "Salva" in italiano, "Save" in inglese
t('campo.emailErrore');                 // "Manca la @ nell'indirizzo." (o la traduzione)
```

La lingua corrente arriva dal `LinguaProvider`, che avvolge l'applicazione o, in Storybook, ogni storia:

```tsx
<LinguaProvider lingua="de">
  <App />
</LinguaProvider>
```

Il componente non sa in quale lingua sta parlando. Riceve il testo già tradotto, come riceve `label` oggi.

Il meccanismo del repository non ha una lingua di riserva, e non per dimenticanza: il tipo `Dizionario` obbliga ogni lingua ad avere tutte le chiavi, quindi una chiave mancante è un errore di compilazione e non un buco da coprire mentre l'applicazione gira.

## Le librerie di i18n

Scrivere a mano il meccanismo serve a capirlo. In un prodotto si usa quasi sempre una libreria, perché i casi difficili (venti lingue, dizionari caricati a richiesta, frasi con dentro un link) sono già risolti. Le due più diffuse nel mondo React sono i18next e FormatJS. Hanno gli stessi quattro pezzi della figura precedente, con nomi e scelte diverse.

### i18next e react-i18next

**i18next** è una libreria JavaScript generica: non sa niente di React, e funziona anche su un server o in un'app senza framework. **react-i18next** è il pezzo che la collega a React: fornisce l'hook `useTranslation()` e fa ridisegnare i componenti quando la lingua cambia. Si installano insieme.

La configurazione si fa una volta, all'avvio:

```ts
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

i18next.use(initReactI18next).init({
  lng: 'it',                 // lingua corrente
  fallbackLng: 'it',         // lingua di riserva, se una chiave manca
  keySeparator: false,       // le nostre chiavi hanno il punto nel nome
  interpolation: { escapeValue: false },   // React protegge già dall'HTML
  resources: {
    it: { translation: { 'azione.salva': 'Salva', ordini_one: '{{count}} ordine aperto', ordini_other: '{{count}} ordini aperti' } },
    en: { translation: { 'azione.salva': 'Save', ordini_one: '{{count}} open order', ordini_other: '{{count}} open orders' } },
  },
});
```

E nei componenti si usa così:

```tsx
import { useTranslation } from 'react-i18next';

function Riepilogo({ n }: { n: number }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <p>{t('ordini', { count: n })}</p>
      <Button onClick={() => i18n.changeLanguage('en')}>{t('azione.salva')}</Button>
    </>
  );
}
```

Le cose da sapere:

- **Le variabili si scrivono con due graffe**, `{{count}}`, non una.
- **Il plurale è un suffisso della chiave.** Si chiede `t('ordini', { count: 3 })` e la libreria cerca `ordini_one` o `ordini_other`, scegliendo con le stesse regole di `Intl.PluralRules`. È lo schema che abbiamo copiato nel repository con `.one` e `.other`.
- **Il punto nelle chiavi ha un significato.** Per i18next `azione.salva` vuol dire "la voce `salva` dentro l'oggetto `azione`". Se le chiavi sono piatte, come quelle del repository, si spegne con `keySeparator: false`; altrimenti si scrive il dizionario a oggetti annidati.
- **I namespace** dividono il dizionario in più file (`comune`, `ordini`, `fatture`), da caricare solo dove servono.
- **I plugin** aggiungono i pezzi facoltativi: `i18next-browser-languagedetector` sceglie la lingua iniziale dal browser, `i18next-http-backend` scarica i dizionari a richiesta, `i18next-icu` fa leggere i messaggi in formato ICU.
- **Il componente `Trans`** traduce le frasi che contengono elementi, per esempio un link in mezzo al testo, senza spezzarle in tre chiavi.
- **I tipi** si collegano dichiarando il dizionario di partenza nel tipo `CustomTypeOptions` della libreria: da quel momento `t('azione.slava')` non compila, come con il tipo `Chiave` del repository.

È la scelta più comune quando serve flessibilità: tanti plugin, tanti framework, molta documentazione.

### FormatJS e react-intl

**FormatJS** è una famiglia di librerie costruite attorno agli standard: il formato dei messaggi ICU e l'API `Intl`. **react-intl** è la sua parte per React.

La differenza principale è il formato del messaggio. Con FormatJS il plurale non sta in due chiavi: sta dentro il testo, scritto nella sintassi ICU.

```tsx
import { FormattedMessage, IntlProvider, useIntl } from 'react-intl';

const it = {
  'azione.salva': 'Salva',
  'ordini': '{n, plural, one {# ordine aperto} other {# ordini aperti}}',
};

function Riepilogo({ n }: { n: number }) {
  const intl = useIntl();
  return (
    <>
      <p><FormattedMessage id="ordini" values={{ n }} /></p>
      <Button>{intl.formatMessage({ id: 'azione.salva' })}</Button>
    </>
  );
}

<IntlProvider locale="it" defaultLocale="it" messages={it}>
  <Riepilogo n={3} />
</IntlProvider>
```

Le cose da sapere:

- **`IntlProvider`** è il corrispondente del `LinguaProvider` del repository: riceve il *locale* e il dizionario di quella lingua. Per cambiare lingua si cambiano le due proprietà.
- **Due modi di tradurre**: il componente `<FormattedMessage>` dentro il JSX, e la funzione `intl.formatMessage()` dove serve una stringa, per esempio per un `aria-label` o per la proprietà `label` di un `Input`.
- **Il traduttore vede la frase intera.** Con ICU tutte le forme del plurale stanno in un solo testo: chi traduce in polacco aggiunge le forme che servono alla sua lingua senza toccare il codice.
- **Componenti per i formati**: `<FormattedNumber>`, `<FormattedDate>`, `<FormattedRelativeTime>` sono involucri di `Intl`.
- **Estrazione dei messaggi.** Il testo di partenza si può scrivere accanto alla chiave, nel codice (`defaultMessage`), e uno strumento a riga di comando lo estrae in un file per i traduttori. È comodo, ma è l'opposto della regola del repository: qui il testo sta solo nel dizionario.

È la scelta naturale quando le traduzioni passano da un'agenzia o da una piattaforma di traduzione: ICU è il formato che quegli strumenti conoscono.

### Le altre

- **Lingui**: messaggi ICU come FormatJS, ma scritti nel codice con macro (`<Trans>Salva</Trans>`) ed estratti in cataloghi. I cataloghi vengono compilati prima della pubblicazione, e la parte che arriva al browser è piccola.
- **Le librerie dei framework**: chi usa Next.js trova `next-intl`, che aggiunge a questi stessi concetti gli indirizzi per lingua (`/it/ordini`, `/de/bestellungen`) e la traduzione sul server.
- **MessageFormat 2**: la nuova versione dello standard Unicode per i messaggi, pensata per sostituire la sintassi ICU. C'è una proposta per portarla nel linguaggio come `Intl.MessageFormat`, ma i browser non la offrono ancora. Per ora è una cosa da conoscere, non da usare.

### Confronto

| | Il meccanismo del repository | i18next + react-i18next | FormatJS (react-intl) |
|---|---|---|---|
| Variabile | `{n}` | `{{count}}` | `{n}` |
| Plurale | due chiavi: `ordini.one`, `ordini.other` | due chiavi: `ordini_one`, `ordini_other` | un messaggio ICU |
| Chi sceglie la forma | `Intl.PluralRules` | `Intl.PluralRules` | `Intl.PluralRules` |
| Lingua corrente | `LinguaProvider` | `i18n.changeLanguage()` | `IntlProvider locale` |
| Traduzione | `useTraduttore()`: `t()` | `useTranslation()`: `t()` | `useIntl()`: `formatMessage()` |
| Lingua di riserva | no: le chiavi mancanti non compilano | sì, `fallbackLng` | in parte: `defaultMessage`, il testo di partenza scritto accanto alla chiave |
| Dizionari a richiesta | no | sì, con un plugin | sì, li carica l'applicazione |
| Chiavi controllate dai tipi | sì, tipo `Chiave` | sì, da configurare | sì, da configurare |
| Date e numeri | `Intl` direttamente | `Intl` direttamente, o formati nei messaggi | componenti e funzioni su `Intl` |

*Tabella 10.1: il meccanismo del libro a confronto con i18next e FormatJS.*

La riga "chi sceglie la forma" è la più istruttiva: sotto, tutte usano il browser. Le librerie non contengono le regole delle lingue; organizzano i dizionari e chiamano `Intl`.

### Perché qui nessuna libreria, e quando aggiungerla

Questo repository non ne aggiunge nessuna, per due ragioni. La regola 7 di `CLAUDE.md` chiede conferma per ogni dipendenza nuova. E con tre lingue e una decina di chiavi il meccanismo a mano basta, e si legge in una pagina.

I segnali che è ora di passare a una libreria:

- le lingue non stanno più in un file solo, e vanno caricate a richiesta;
- servono frasi con elementi dentro (un link, un grassetto);
- le traduzioni le fa qualcuno fuori dal gruppo, con i suoi strumenti e i suoi formati;
- serve una lingua di riserva, perché le traduzioni arrivano dopo il rilascio.

Il passaggio costa poco se le regole di questo capitolo sono state rispettate. Le chiavi restano le stesse, i dizionari cambiano poco (le graffe delle variabili, il nome delle chiavi dei plurali), e `useTraduttore()` diventa `useTranslation()` o `useIntl()`. I componenti del design system non cambiano affatto, perché ricevono testi già tradotti: è il vantaggio di non aver messo la traduzione dentro i componenti.

## I testi dentro i componenti

Un design system ha testi propri, che non vengono dalla pagina. Il `ComboBox` mostra "Nessun risultato." quando la ricerca non trova niente. I chip con le scelte hanno un pulsante di rimozione con l'etichetta "Rimuovi Francia", letta dai lettori di schermo. Anche gli `aria-label` sono testi, e vanno tradotti quanto il resto.

Ci sono due strade per questi testi:

1. **Il testo arriva come proprietà.** È la strada del `Button` e dell'`Input`: l'etichetta, il suggerimento e l'errore li passa chi usa il componente, già tradotti. Il componente non cambia, e lo stesso `Input` serve in ogni lingua.
2. **Il design system porta messaggi predefiniti, da sovrascrivere.** È la strada del `ComboBox`: se la proprietà `emptyMessage` non c'è, compare il testo predefinito. Comodo, ma il testo predefinito è scritto in italiano dentro il componente. Un testo predefinito è un testo nel codice, anche se è pensato per essere cambiato.

Nel `ComboBox` del repository ci sono testi scritti dentro il componente: il messaggio predefinito "Nessun risultato.", e le etichette "Rimuovi …" e "… scelte". Il repository li lascia così, per una ragione precisa: la regola 10 di `CLAUDE.md` vieta di aggiungere proprietà ai componenti senza chiedere. Il compito corretto è segnalare il problema e proporre la modifica, come nell'esercizio del capitolo 9. La proposta è di passare le etichette come proprietà, con un valore predefinito in italiano che però sia documentato come tale, e aggiungere le chiavi al dizionario.

Nelle storie di `Button` e `Input`, invece, i testi sono già chiavi. `Button.stories.tsx` non scrive "Salva": scrive `chiave: 'azione.salva'`, e un piccolo wrapper traduce la chiave e passa il testo al `Button`:

```tsx
function PulsanteTradotto({ chiave, variant, disabled, soloIcona }: ArgomentiTradotti) {
  const { t } = useTraduttore();
  if (soloIcona) {
    return (
      <Button variant={variant} disabled={disabled} iconOnly aria-label={t(chiave)}>
        <span aria-hidden="true">×</span>
      </Button>
    );
  }
  return <Button variant={variant} disabled={disabled}>{t(chiave)}</Button>;
}
```

Con `soloIcona` la chiave non diventa testo visibile ma `aria-label`: il nome che legge il lettore di schermo è tradotto come tutto il resto.

Lo stesso schema vale per `Input.stories.tsx`, con etichetta, suggerimento ed errore. Il componente `Button` e il componente `Input` restano uguali a prima: non ricevono nulla di nuovo.

Il wrapper ha un prezzo, e va detto. Nel file della storia `component` non è più `Button`: è `PulsanteTradotto`. Il pannello Controls mostra quindi gli argomenti del wrapper, `chiave` e `soloIcona`, e non le proprietà vere del componente, `children` e `iconOnly`. Chi apre la storia per imparare a usare `Button` deve leggere il wrapper, o il README del componente. È un compromesso accettabile in un catalogo che serve a controllare le lingue; in un catalogo che serve soprattutto da documentazione converrebbe tenere `component: Button` e tradurre dentro la funzione `render` della storia.

Le storie di `Card`, `Grid`, `Table` e `ComboBox` restano invece in italiano: i loro testi sono dati di esempio (nomi di clienti, paesi, stati di un ordine), e convertirli tutti avrebbe riempito il dizionario di chiavi che non insegnano niente di nuovo. Con il selettore su English mostrano ancora "Ordini recenti" e "Modifica". Non è una svista nascosta: la regola 12 di `CLAUDE.md` rimanda al debito `testi` di `docs/debiti.md` (il registro dei debiti nasce nel capitolo 18), che elenca questi file come non ancora convertiti, così un assistente AI sa che i testi fissi che trova lì non sono un modello da copiare.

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

Il plurale non è "uno" o "più di uno". Lo standard Unicode prevede sei categorie: `zero`, `one`, `two`, `few`, `many`, `other`. Ogni lingua ne usa alcune:

| Lingua | Categorie | Esempio |
|---|---|---|
| Inglese, tedesco | `one`, `other` | 1 order, 3 orders |
| Italiano | `one`, `many`, `other` | 1 ordine, 3 ordini; `many` solo per i milioni tondi |
| Russo, polacco | `one`, `few`, `many`, `other` | in russo 1 è `one`, 3 è `few`, 5 è `many` |
| Arabo | tutte e sei | |
| Giapponese | solo `other` | nessun plurale |

*Tabella 10.2: categorie del plurale in alcune lingue.*

`other` esiste in ogni lingua: è la forma di riserva. Attenzione ai nomi: `one` non vuol dire "il numero 1". In russo anche 21 è `one`, e in italiano 0 è `other` ("0 ordini"). Se lo zero vuole una frase diversa, come "Nessun ordine aperto", è una chiave a parte, che la pagina sceglie con `n === 0`: è l'equivalente di `=0` nel formato dei messaggi ICU.

Queste regole non si scrivono a mano. Le conosce il browser, e si interrogano con `Intl.PluralRules`:

```ts
new Intl.PluralRules('it').select(1);   // "one"
new Intl.PluralRules('it').select(0);   // "other"
new Intl.PluralRules('ru').select(3);   // "few"
```

Il formato più diffuso per scrivere i messaggi con plurali è **ICU MessageFormat** (ICU sta per *International Components for Unicode*). Mette tutte le forme in un solo testo; `#` è il numero, già formattato:

```text
{n, plural, one {# ordine aperto} other {# ordini aperti}}
```

Lo stesso formato gestisce le scelte che non dipendono da un numero, con `select`. Serve per il genere, e in generale per ogni frase che cambia secondo un valore:

```text
{genere, select, femminile {Benvenuta} maschile {Benvenuto} other {Ti diamo il benvenuto}}
```

Anche qui c'è `other`, obbligatorio: è il testo per quando il valore non è noto. Spesso la soluzione migliore è scrivere la frase in modo che il genere non serva.

Nel repository il formato è più semplice: due chiavi, `.one` e `.other`, e il browser sceglie la forma con `Intl.PluralRules`. È la stessa logica, con meno sintassi da imparare:

```ts
export function plurale(base: ChiavePlurale, n: number): string {
  const categoria = new Intl.PluralRules(lingua).select(n);   // 'one' oppure 'other'
  // ...sceglie base.one o base.other e sostituisce {n}
}
```

Se la forma chiesta dal browser non c'è nel dizionario, `plurale()` usa `.other`. Succede in italiano con un milione, che il browser classifica come `many`: il repository non ha `ordini.many`, e compare "1.000.000 ordini aperti". È accettabile, non perfetto: la categoria `many` esiste proprio perché l'italiano curato scrive "1.000.000 di ordini aperti". Chi ha davvero numeri di quella taglia aggiunge la chiave `ordini.many`.

Qui il tipo `Dizionario` mostra un limite. Il russo ha bisogno di `ordini.few` e `ordini.many`, che l'italiano non ha, e un tipo che pretende "le stesse chiavi dell'italiano, e nessun'altra" le rifiuterebbe. Per questo nel file vero il tipo ha un'eccezione scritta apposta:

```ts
export type Testi = typeof it;   // le chiavi le decide l'italiano

// Tutte le chiavi dell'italiano, obbligatorie, più le forme del plurale di altre lingue, facoltative.
export type Dizionario = Testi & { [K in `${BasePlurale}.${'zero' | 'two' | 'few' | 'many'}`]?: string };
```

`BasePlurale` è l'elenco dei nomi che hanno una forma `.other`: oggi solo `ordini`. Un dizionario russo può quindi avere `ordini.few` e `ordini.many`, ma non una chiave qualsiasi in più. Il codice di `plurale()` non cambia, e lo script di controllo confronta le variabili di quelle forme con quelle di `ordini.other`.

### Date, numeri, valute

Le date e i numeri non si scrivono a mano: si formattano con **`Intl`**. È l'API di internazionalizzazione del linguaggio JavaScript: è già nel browser e in Node, non si installa. I dati che usa (nomi dei mesi, separatori, simboli delle valute, regole dei plurali) vengono da un archivio pubblico curato dal consorzio Unicode, il CLDR, lo stesso che usano i sistemi operativi. Per questo il formato che produce è quello che l'utente vede nel resto del suo computer.

Si usa sempre nello stesso modo: si crea un formattatore con la lingua e le opzioni, poi gli si passa il valore.

```ts
new Intl.DateTimeFormat('de', { dateStyle: 'long' }).format(data);                 // "13. Dezember 2026"
new Intl.NumberFormat('it', { style: 'currency', currency: 'EUR' }).format(1120);  // "1120,00 €"
new Intl.NumberFormat('de', { style: 'currency', currency: 'EUR' }).format(1120);  // "1.120,00 €"
new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(1120); // "€1,120.00"
```

La valuta e la lingua sono due cose separate: l'importo resta in euro, cambia come lo si scrive. E i dettagli sorprendono: in italiano il separatore delle migliaia compare solo da 10.000 in su, come ricorda un commento nell'applicazione di esempio. Sono regole che a mano si sbagliano.

I formattatori disponibili:

| Formattatore | Che cosa fa | Esempio in italiano |
|---|---|---|
| `Intl.DateTimeFormat` | date e ore | `13 dicembre 2026` |
| `Intl.NumberFormat` | numeri, valute, percentuali, unità | `12,5 km` |
| `Intl.PluralRules` | categoria del plurale | `one`, `other` |
| `Intl.RelativeTimeFormat` | tempo relativo | `ieri`, `tra 3 giorni` |
| `Intl.ListFormat` | elenchi dentro una frase | `Italia, Francia e Germania` |
| `Intl.Collator` | confronto per l'ordine alfabetico | |
| `Intl.DisplayNames` | nomi di lingue, paesi e valute | `tedesco` per `de` |
| `Intl.Segmenter` | divisione del testo in parole e caratteri | |

*Tabella 10.3: formattatori di `Intl` con un esempio in italiano.*

`Intl.ListFormat` merita attenzione: la virgola e la "e" finale sono testi, e scriverli a mano con `join(', ')` è un'altra forma di concatenazione.

La storia `Traduzioni/Formati` mostra le tre cose nella lingua scelta: il plurale, la data e l'importo. Con `n` a 1 compare "1 ordine aperto", con 3 "3 ordini aperti", con 0 la forma `other`. I separatori cambiano da una lingua all'altra, e li decide il browser, non il codice del repository.

### Ordinamento e ricerca

Anche l'ordine alfabetico dipende dalla lingua. In svedese la *ä* viene dopo la *z*: "apple, zebra, äpple". In tedesco la *ä* si ordina insieme alla *a*: "apple, äpple, zebra". La ricerca ha lo stesso problema: chi scrive "citta" si aspetta di trovare "città", e `Intl.Collator` con l'opzione `sensitivity: 'base'` confronta ignorando accenti e maiuscole. Per ordinare una lista si usa `localeCompare` con la lingua corrente, o `Intl.Collator(lingua)` quando i confronti sono molti. La tabella del repository ordina con `localeCompare`, ma la lingua è fissa: `'it'`, scritto nel componente. È un testo nascosto nel codice, come le etichette della combo box, e chi usa la tabella in inglese ordina secondo le regole italiane. Anche questo passa dal contesto della lingua, e va corretto con lo stesso metodo.

## L'interfaccia che si adatta

### I testi si allungano

La stessa frase, in lingue diverse, ha lunghezze diverse. Il tedesco e il francese superano spesso l'inglese del 20 o 30 per cento, e il tedesco può raddoppiare una parola composta. Una larghezza fissa rompe il layout nella lingua più lunga:

![Pulsanti con larghezza fissa che escono dal bordo in tedesco, e pulsanti con larghezza flessibile che si adattano al testo](images/10-03-testo-allungato-tre-lingue.svg)

*Figura 10.3: con la larghezza fissa il testo tedesco esce dal pulsante; con la larghezza flessibile il pulsante segue il testo.*

La regola pratica è questa: il layout si progetta sul testo più lungo, non sul proprio. I pulsanti crescono con il testo, con un massimo ragionevole. Le tabelle e le card non hanno larghezze fisse per le etichette. Il caso `TestoLungo` del `Button` esiste proprio per questo: la storia mostra una frase lunga, e va guardata in ogni lingua.

### Lingue da destra a sinistra

L'arabo e l'ebraico si leggono da destra a sinistra. Questo repository non lo supporta, ma il design system deve poterlo fare senza riscrivere tutto. Tre cose servono:

- l'attributo `dir="rtl"` sul contenitore, che il browser usa per invertire l'ordine di lettura;
- le proprietà logiche di CSS al posto di quelle fisiche: `margin-inline-start` invece di `margin-left`, `padding-inline-end` invece di `padding-right`;
- le utility logiche di Tailwind, come `ms-` e `me-`, che seguono la direzione della lingua.

Il CSS dei componenti è quasi pronto: la tabella allinea con `text-align: start` ed `end`, non con `left` e `right`. Resta un punto fisico, un `float: right` in `combo-box.css`, da cambiare in `float: inline-end` il giorno in cui servirà una lingua da destra a sinistra.

Le icone richiedono una scelta. Una freccia "avanti" si specchia in arabo; un orologio o il simbolo di un video no. Un'icona che indica una direzione si specchia; una che rappresenta un oggetto reale no.

### L'attributo lang

Il browser e il lettore di schermo usano l'attributo `lang` per scegliere la pronuncia e per andare a capo dividendo le parole in sillabe, quando il CSS lo chiede con `hyphens: auto`. Una pagina in inglese con un testo in italiano dentro deve avere `lang="it"` su quel testo. Nel repository l'attributo è sul contenitore di ogni storia: il decoratore di `preview.tsx` lo imposta con la lingua scelta. In un'applicazione vera va messo sull'elemento `html` al cambio di lingua.

### La pseudo-localizzazione

Per scoprire i problemi di layout non serve aspettare le traduzioni. La **pseudo-localizzazione** è una lingua finta, generata da un programma a partire dalla lingua di partenza: ogni lettera è sostituita da una simile con un accento, il testo è allungato di un terzo e chiuso tra parentesi quadre.

### Due testi pseudo-localizzati

```text
Salva                →  [Šàļvà···]
3 ordini aperti      →  [3 öŕðîñî àþéŕţî······]
```

Il testo resta leggibile per chi sviluppa, e mostra tre difetti a colpo d'occhio:

- un testo **senza accenti** è scritto nel codice e non passa dal dizionario;
- un testo **senza la parentesi di chiusura** è troncato dal layout;
- una frase con **parentesi a metà** è stata costruita unendo più pezzi.

Per convenzione la lingua finta ha il codice `en-XA`, e ne esiste una per la direzione da destra a sinistra, `ar-XB`. Nel repository non c'è ancora: aggiungerla al selettore di Storybook è l'ultimo esercizio in fondo al capitolo.

## Il selettore di lingua in Storybook

Nel capitolo 9 la barra degli strumenti di Storybook aveva già il selettore Viewport e lo sfondo. Ora ha anche la lingua:

![La barra degli strumenti di Storybook con il selettore Lingua aperto: Italiano, English, Deutsch](images/10-04-selettore-lingua-storybook.svg)

*Figura 10.4: il selettore Lingua nella barra di Storybook cambia il testo della storia, non il componente.*

Il selettore è una voce `globalTypes` in `.storybook/preview.tsx`. Il valore iniziale sta in `initialGlobals`: da Storybook 11 non si scrive più come `defaultValue` dentro `globalTypes`, un'opzione che la versione 11 ha tolto e che si trova ancora in molti esempi in rete. Il valore scelto arriva a ogni storia in `context.globals.lingua`, e un decoratore lo passa al `LinguaProvider` e imposta `lang` sul contenitore:

```tsx
initialGlobals: { lingua: 'it' },
globalTypes: {
  lingua: {
    toolbar: { title: 'Lingua', icon: 'globe', items: lingue.map((l) => ({ value: l.codice, title: l.nome })) },
  },
},
decorators: [
  (Storia, contesto) => {
    // Se il valore non è una lingua prevista, vale l'italiano.
    const scelta = lingue.find((l) => l.codice === contesto.globals.lingua);
    const lingua = scelta ? scelta.codice : 'it';
    return (
      <LinguaProvider lingua={lingua}>
        <div lang={lingua}><Storia /></div>
      </LinguaProvider>
    );
  },
],
```

Il vantaggio è che ogni storia si vede in ogni lingua senza scrivere una storia per lingua. Un link come `?globals=lingua:de` apre direttamente la versione tedesca, utile per un controllo rapido o per un collega che vuole vedere il problema.

Proprio perché il valore può arrivare da un indirizzo scritto a mano, il decoratore non si fida: `?globals=lingua:fr`, con una lingua che il repository non ha, mostra la storia in italiano. Senza quel controllo il traduttore cercherebbe un dizionario che non esiste, e la storia mostrerebbe un errore al posto del componente.

Una cosa va ricordata: il selettore cambia la lingua dei testi, non il componente. Se un testo non è una chiave, il selettore non lo cambia, e questo è il modo più rapido per trovare un testo rimasto nel codice.

## Traduzioni automatiche con l'AI

Tradurre dieci chiavi a mano è facile. Tradurne mille, ogni volta che una schermata cambia, no. Il flusso proposto è questo:

![Il flusso in cinque passi: testo in italiano, chiavi mancanti, traduzione con l'AI, revisione umana, controllo](images/10-05-flusso-traduzione-ai.svg)

*Figura 10.5: il flusso delle traduzioni con l'AI, dal testo italiano al controllo finale, con la revisione di una persona.*

1. **Si scrive solo l'italiano.** Chi lavora sulla schermata aggiunge le chiavi in `messaggi.ts`, con il nome che dice il ruolo.
2. **Uno script trova le chiavi mancanti.** `npm run check:i18n` confronta le lingue e segnala quello che non c'è in inglese o in tedesco.
3. **L'AI traduce le chiavi mancanti.** Ma non da sola: riceve il glossario e il contesto di ogni chiave.
4. **Una persona rivede.** Per i testi legali, per i messaggi di errore critici e per il tono.
5. **Il controllo verifica.** Chiavi e variabili devono coincidere.

### Il glossario

Un prodotto ha termini che non si traducono, o che si traducono sempre allo stesso modo. "Ordine" deve essere "Bestellung" ovunque, non "Auftrag" in una schermata e "Bestellung" in un'altra. Il glossario è un elenco di termini con la traduzione fissa. Nel repository è il file `src/i18n/glossario.md`:

```md
| Italiano | English | Deutsch | Nota |
|---|---|---|---|
| Ordine | Order | Bestellung | Mai "Auftrag" |
| Email | Email | E-Mail | In inglese senza trattino |
| Design system | Design system | Design system | Non si traduce |
```

Lo stesso file dice il tono di ogni lingua: in italiano si dà del tu, in tedesco si usa la forma di cortesia con "Sie". È un file e non un pezzo di prompt da ricopiare, per due ragioni: lo legge anche il traduttore umano, e l'assistente lo trova da solo, perché `CLAUDE.md` lo indica tra le fonti di verità.

### Il contesto per ogni chiave

Il traduttore, umano o automatico, indovina il significato da una parola sola. `Chiudi` può essere "chiudi una finestra" (*Schließen*) o "chiudi un ordine" (*abschließen*). Per questo ogni chiave ha una descrizione: dove compare, chi la legge, quanto può essere lunga. La descrizione è un commento sopra la chiave, nel dizionario italiano. In `messaggi.ts` è scritta così:

```ts
// Pulsante con sola icona: chiude un pannello o una finestra, non un ordine.
// Il testo diventa aria-label: lo legge il lettore di schermo. Massimo 12 caratteri.
'azione.chiudi': 'Chiudi',
```

### Variabili e plurali

La traduzione deve conservare le variabili. "Hai {n} ordini" in tedesco può diventare "Sie haben {n} offene Bestellungen", ma non "Sie haben {nome} offene Bestellungen" se la variabile si chiama `n`. Il controllo automatico confronta le variabili di ogni chiave, e lo script `check:i18n` lo fa per ogni lingua.

### Il prompt

Con il glossario e i commenti nel repository, la richiesta all'assistente è corta. Non deve ripetere le regole: deve dire dove sono.

```text
Ho aggiunto in italiano la chiave azione.esporta in src/i18n/messaggi.ts.
Aggiungi la traduzione in inglese e in tedesco, nello stesso file.

- Usa i termini e il tono di src/i18n/glossario.md.
- Leggi il commento sopra la chiave: dice dove compare il testo e quanto può essere lungo.
- Conserva le variabili tra graffe, con lo stesso nome.
- Non cambiare il testo italiano né le altre chiavi.
- Se un termine del prodotto manca dal glossario, non inventarlo: segnalalo.
- Alla fine esegui npm run check:i18n e riporta il risultato.
```

Le ultime due righe sono le più utili. La penultima trasforma un dubbio in una domanda, invece che in una traduzione plausibile e sbagliata. L'ultima fa chiudere il lavoro con una prova, non con un "fatto".

### Un esempio dall'inizio alla fine

La chiave di questo esempio non è nel repository: serve a vedere il flusso. Aggiungi all'italiano un pulsante che esporta la tabella in un formato scelto dall'utente:

```ts
// Pulsante sopra la tabella degli ordini. {formato} è una sigla che non si traduce: CSV, PDF.
'azione.esporta': 'Esporta in {formato}',
```

Il controllo dice subito che cosa manca, lingua per lingua:

```text
> npm run check:i18n

de: manca la chiave "azione.esporta"
en: manca la chiave "azione.esporta"
```

Passa il prompt all'assistente. Una traduzione frettolosa del tedesco potrebbe essere questa, con la variabile tradotta insieme alla frase:

```ts
'azione.esporta': 'Als {format} exportieren',
```

Il compilatore non se ne accorge, perché è una stringa come un'altra. Il controllo sì:

```text
de: variabili diverse in "azione.esporta" (it: {formato}, de: {format})
```

Corretta la variabile, `Als {formato} exportieren`, il controllo torna alla riga senza errori. Resta il passo che nessuno script fa: una persona che parla tedesco legge la frase nella storia, con il selettore su Deutsch.

Un dettaglio pratico: finché le traduzioni mancano, anche `npm run typecheck` fallisce, perché il tipo `Dizionario` pretende la chiave in ogni lingua. È voluto. `check:i18n` viene prima nel comando `check` proprio perché il suo messaggio si legge meglio di quello del compilatore.

### Che cosa rivedere a mano

L'AI traduce bene i testi semplici e ripetitivi. Non è affidabile per:

- i testi legali e le informative sulla privacy, dove una parola cambia il significato giuridico;
- i messaggi di errore critici, per esempio quelli di un pagamento rifiutato, dove il tono sbagliato allarma o rassicura troppo;
- il tono di marca, che una macchina non conosce se nessuno glielo spiega.

### Tenere traccia di quello che è tradotto a macchina

Un testo tradotto dall'AI e un testo rivisto da una persona non sono la stessa cosa, e chi gestisce il prodotto deve poterli distinguere. La strada semplice è un campo `stato` per ogni chiave (`macchina` o `rivisto`), o un file a parte con la data della revisione. Il repository non lo implementa in questo capitolo: resta come passo successivo, quando le lingue saranno più di tre.

## Controlli

Un testo mancante o una variabile sbagliata sono errori piccoli che si vedono tardi, spesso in produzione. Il repository ne controlla tre tipi.

- **Chiavi mancanti e in più.** Il compilatore lo fa già per le lingue dichiarate con il tipo `Dizionario`. Lo script `src/i18n/controlla.mjs` lo ripete in modo leggibile, e segnala anche le chiavi che l'italiano non ha. Non ha un elenco di lingue scritto a mano: controlla ogni dizionario esportato da `messaggi.ts`, quindi una lingua nuova entra nel controllo da sola.
- **Variabili diverse.** Un `{n}` nell'italiano e un `{nome}` nel tedesco fanno passare il compilatore, perché sono stringhe, ma non la frase. Lo script confronta l'insieme delle variabili di ogni chiave, comprese le forme del plurale in più, come `ordini.few`.
- **Testi scritti nel codice.** Una regola di lint che cerca stringhe in italiano dentro i componenti e nelle pagine non è in questo capitolo, e nemmeno la correzione della lingua fissa della tabella. Sarebbe il passo successivo: un linter con l'elenco dei testi ammessi, come quello dei valori fissi nel capitolo 7.

Lo script gira dentro `npm run check`, come i controlli dei token e del CSS. Un dizionario sbagliato blocca il lavoro come un componente rotto. Se il repository avrà una pipeline di integrazione continua, lo stesso comando potrà girare su ogni richiesta di modifica.

## Il repository dopo questo capitolo

La versione attiva del design system è `design-system/capitolo-10/`. Rispetto al capitolo 9 cambiano:

- `src/i18n/messaggi.ts`: il dizionario, con l'italiano come lingua di partenza e l'inglese e il tedesco con le stesse chiavi. Ogni chiave italiana ha un commento con il contesto.
- `src/i18n/glossario.md`: i termini con una traduzione fissa e il tono di ogni lingua.
- `src/i18n/index.tsx`: il traduttore `t()`, la funzione `plurale()`, il `LinguaProvider` e gli hook `useLingua` e `useTraduttore`. Il tipo `Chiave` è il contratto: una chiave che non esiste non compila.
- `src/i18n/controlla.mjs`: il controllo di chiavi e variabili, eseguito dallo script `check:i18n`.
- `src/i18n/Formati.stories.tsx`: la storia con plurali, data e valuta nella lingua scelta.
- `src/ui/Button.stories.tsx` e `src/ui/Input.stories.tsx`: le storie passano chiavi, e un wrapper le traduce. Il componente non cambia.
- `.storybook/preview.tsx`: il selettore di lingua nella barra degli strumenti e il decoratore che imposta `lang` e ripiega sull'italiano se la lingua chiesta non esiste.
- `src/index.ts`: esporta il provider e gli hook della traduzione.
- `package.json`: lo script `check:i18n`, incluso in `check`.
- `CLAUDE.md` e `docs/regole-d-uso.md`: la regola 12, "nessun testo nel codice". I file non ancora convertiti sono il debito `testi`, che dal capitolo 18 sta in `docs/debiti.md`.

I componenti `Button`, `Input`, `Card`, `Grid`, `Table` e `ComboBox` non cambiano. Il `ComboBox` ha ancora i suoi testi in italiano, come descritto sopra: è la segnalazione dell'esercizio.

L'applicazione di esempio in `example-app/` resta in italiano, come le storie di `Card`, `Grid`, `Table` e `ComboBox`: non hanno ancora chiavi. Il capitolo mostra il metodo nelle storie di `Button` e `Input`, che è più piccolo.

La cartella `design-system/capitolo-09/` non cambia: resta la versione storica.

## Prova

1. Entra nella cartella del design system e installa le dipendenze, se non l'hai già fatto:

   ```bash
   cd design-system/capitolo-10
   npm ci
   ```

2. Controlla i dizionari:

   ```bash
   npm run check:i18n
   ```

   Il risultato è una riga con il numero di chiavi e di lingue, senza errori.

3. Avvia il catalogo:

   ```bash
   npm run storybook
   ```

4. Apri `http://localhost:6006/?path=/story/componenti-button--primario`. Nella barra degli strumenti trovi **Lingua**, con Italiano selezionato. Il pulsante dice "Salva".

5. Cambia la lingua in **English**: il pulsante diventa "Save". Cambia in **Deutsch**: diventa "Speichern". Il componente è lo stesso: è cambiato solo il dizionario in cui si cerca la chiave. Nell'indirizzo della pagina compare `globals=lingua:de`; se lo cambi a mano in `lingua:fr`, una lingua che il repository non ha, la storia torna in italiano invece di rompersi.

6. Apri `Componenti / Button / Testo Lungo` in Deutsch: la frase "Rückerstattungsantrag an den Kundenservice senden" deve stare nel pulsante senza uscire dal bordo.

7. Apri `Componenti / Input / Errore` e passa a Deutsch: l'errore diventa "In der Adresse fehlt das @-Zeichen." e il campo resta con il bordo di errore.

8. Apri `Traduzioni / Formati / Piu Ordini`. In Deutsch il testo dice "3 offene Bestellungen", la data "13. Dezember 2026" e l'importo "1.120,00 €". Poi apri `Nessuno`: la forma è quella del plurale, `other`, con 0.

9. Apri il pannello **Accessibility** su `Componenti / Button / Solo Icona` in English: l'`aria-label` è "Close", e il conteggio delle violazioni è zero.

10. Esegui il controllo completo:

    ```bash
    npm run check
    ```

    Il controllo deve terminare senza errori. Compaiono gli stessi avvisi del capitolo 9 sulla dimensione dei file del catalogo: non sono errori.

## Domande frequenti

**Perché non usare i18next?**
Perché aggiungere una dipendenza richiede la conferma, come dice la regola 7 di `CLAUDE.md`, e con tre lingue il meccanismo a mano basta. Con i18next la struttura è la stessa: chiavi, dizionari, una funzione `t()`. La sezione "Le librerie di i18n" elenca i segnali che dicono quando passare a una libreria.

**Meglio i18next o FormatJS?**
Dipende da chi traduce. Se le traduzioni passano da un'agenzia o da una piattaforma, il formato ICU di FormatJS è quello che i loro strumenti conoscono. Se serve flessibilità, con dizionari caricati a richiesta e molti plugin, i18next è la scelta più comune. Per il design system la scelta è indifferente: i componenti ricevono testi già tradotti.

**Che differenza c'è tra `it` e `it-IT`?**
`it` è la lingua, `it-IT` è la lingua in un paese. Le parole sono quasi sempre le stesse; cambiano i formati. `it-CH`, l'italiano della Svizzera, scrive i numeri e le valute in modo diverso da `it-IT`. Si parte dalla sola lingua, e si aggiunge il paese quando un mercato lo richiede.

**`Intl` funziona in tutti i browser?**
Sì, per i formattatori di questo capitolo: sono nel linguaggio da anni. Il risultato può cambiare leggermente da una versione all'altra del browser, perché i dati delle lingue vengono aggiornati. Per questo un test non dovrebbe confrontare una data formattata con una stringa fissa senza sapere che quella stringa può cambiare: il capitolo 11 mostra come scrivere questi test e cosa fare quando falliscono dopo un aggiornamento.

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

## Riepilogo

Tradurre un'applicazione comincia dalla struttura, cioè dall'internazionalizzazione. Ogni sistema di i18n ha quattro pezzi: la lingua corrente, un dizionario per lingua, una funzione `t()` e i formati, che vengono da `Intl`. Le librerie come i18next e FormatJS organizzano questi pezzi e aggiungono la lingua di riserva e il caricamento a richiesta; qui il meccanismo è scritto a mano, e passare a una libreria non cambierebbe le chiavi né i componenti. Il codice conosce chiavi, non testi; i testi stanno in un dizionario per lingua, con l'italiano come lingua di partenza. Il tipo `Dizionario` impedisce di dimenticare una chiave, e `Intl` formatta date, numeri, valute e plurali secondo la lingua. Il selettore in Storybook mostra ogni storia in ogni lingua, e il controllo `check:i18n` verifica chiavi e variabili. L'AI traduce le chiavi mancanti con il glossario e il contesto di ogni chiave, ma una persona rivede i testi legali, i messaggi critici e il tono. I componenti del design system non cambiano: il `ComboBox` ha ancora testi in italiano, e la segnalazione è il prossimo passo.

## Errori comuni

- **Il testo è in italiano anche con l'inglese selezionato.** La storia scrive il testo a mano invece di passare una chiave. Cerca la stringa nella storia: deve diventare una chiave tradotta dal wrapper.
- **Il compilatore dice che manca una chiave in `en`.** Hai aggiunto una chiave all'italiano e non alle altre lingue. Il tipo `Dizionario` lo segnala: aggiungi la traduzione, anche provvisoria, nello stesso commit.
- **`check:i18n` segnala "variabili diverse".** La traduzione ha cambiato o tolto una variabile, per esempio `{n}` diventato `{numero}`. Correggi la traduzione, non la chiave.
- **Il plurale non cambia.** Con `plurale()` la chiave deve esistere in entrambe le forme, `.one` e `.other`. Se manca `.one`, la funzione usa `.other` per tutti i numeri.
- **Il compilatore rifiuta una chiave che esiste solo in una lingua.** Ogni lingua ha le chiavi dell'italiano e nessun'altra. Fanno eccezione solo le forme del plurale `.zero`, `.two`, `.few` e `.many` di un nome che ha già `.other`.
- **Il pulsante con la traduzione lunga rompe il layout.** La larghezza è fissa. Togli la larghezza fissa dal componente o dal contenitore, e controlla con la storia `TestoLungo` in ogni lingua.
- **La traduzione automatica ha cambiato un termine del prodotto.** Il glossario non era nel prompt, o il termine non c'era. Aggiungilo al glossario e rigenera la chiave.
- **La combo box mostra "Nessun risultato." in inglese.** Il testo sta dentro il componente, non passa dalla pagina. È il caso della segnalazione descritta sopra: il componente va cambiato, con una proprietà in più, dopo la conferma.
- **Una storia di `Table` o `Card` resta in italiano con un'altra lingua.** Non è un errore tuo: quelle storie non hanno ancora chiavi, e sono nel debito `testi` a cui rimanda la regola 12.

## Verifica

Il capitolo è completo quando:

- `npm run check:i18n` termina senza errori, con le stesse chiavi e variabili in italiano, inglese e tedesco;
- il selettore Lingua in Storybook cambia il testo di `Button` e `Input` senza cambiare il componente;
- la storia `Traduzioni/Formati` mostra plurale, data e valuta nella lingua scelta;
- il pannello Accessibility mostra zero violazioni sulle storie di `Button` e `Input` in ogni lingua;
- `npm run check` termina senza errori.

## Esercizio

Aggiungi una quarta lingua, il francese (`fr`). Servono tre modifiche, e il compilatore ti guida da una all'altra:

1. in `src/i18n/messaggi.ts`, un dizionario `export const fr: Dizionario` con tutte le chiavi: il tipo non accetta una lingua a metà;
2. in `src/i18n/index.tsx`, il codice `'fr'` nel tipo `Lingua`, la voce nell'elenco `lingue` e il dizionario in `dizionari`;
3. nient'altro: il selettore di Storybook legge l'elenco `lingue`, e lo script di controllo trova il dizionario da solo.

Per le traduzioni usa il prompt del capitolo, con il glossario. Poi metti alla prova il controllo: cambia `{n}` in `{nombre}` in `ordini.other` del francese ed esegui `npm run check:i18n`. Deve segnalare le variabili diverse; rimetti `{n}` e deve tornare senza errori, con 4 lingue nel messaggio.

Poi scrivi la segnalazione per il `ComboBox`, come chiede la regola 10 di `CLAUDE.md`: quali testi dentro il componente andrebbero passati come proprietà (`emptyMessage` esiste già; le etichette "Rimuovi …" e "… scelte" no), quale sarebbe il nuovo tipo, e come cambierebbe la storia `Lista Aperta`. Non modificare il componente: la segnalazione è il risultato dell'esercizio.

Come terzo passo, più lungo, aggiungi la pseudo-localizzazione: una funzione che trasforma il dizionario italiano nella lingua finta `en-XA`, senza toccare le variabili tra graffe, e una voce in più nel selettore di Storybook. Poi guarda le storie di `ComboBox` e `Table` con quella lingua: i testi rimasti senza accenti sono quelli ancora scritti nel codice.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMA-402, la specifica di `Intl`* (TC39), `https://tc39.es/ecma402/`.
