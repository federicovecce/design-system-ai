<!--
Livello: avanzato
Dipendenze: capitoli 2, 16 e 17, Appendici A e B
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 18: evoluzione

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: avanzato.** Alla fine del capitolo saprai cambiare il design system senza rompere le applicazioni: aggiungere, rinominare, ritirare, avvisare e decidere chi approva.

Un design system non è mai finito. Cambia un colore del marchio, nasce un componente che nessuno aveva previsto, un nome scelto all'inizio non va più bene, esce una versione nuova di uno strumento da cui il sistema dipende. Ogni modifica tocca applicazioni che non si vedono dal repository del sistema, e alcune di queste applicazioni non le aggiorna nessuno per mesi.

Questo è soprattutto un capitolo di metodo. Non aggiunge componenti né token, e non cambia la versione attiva del design system, che resta `design-system/capitolo-15/`. Quello che spiega è come cambiare senza rompere: come aggiungere, come rinominare, come ritirare, come avvisare chi usa il sistema, e chi decide che cosa entra.

Il capitolo non ha componenti nuovi, quindi non crea una cartella `design-system/capitolo-18/`: lo dichiarano anche il `design-system/README.md` e il testo qui sotto. Aggiunge invece tre controlli alla versione attiva, perché le regole di modifica che si possono verificare non restino sulla carta: la lettura di `$deprecated` in `tokens/validate.mjs` e in `tokens/usage.mjs`, e il file dei debiti dichiarati, `docs/debiti.md`, con il suo controllo. Le regole concrete di modifica sono già scritte altrove, nel repository e nell'Appendice B. Qui sono richiamate per nome, con il loro perché, senza copiarle.

## Promesse da mantenere

Altri capitoli hanno rimandato a questo:

- Capitolo 2: come rinominare un token senza rompere le schermate che lo usano. Il capitolo 2 dice che la rinomina è il cambio che rompe più schermate, e che va fatta in tre tempi. La sezione "Tre tempi" qui sotto è il seguito.
- Appendice A: l'uso di `$deprecated`, il campo dello standard che segna un token da non usare più.
- Appendice B: versioni, registro delle modifiche e manutenzione. L'appendice dà i passi; questo capitolo dice perché sono quelli.

## Che cosa significa rompere

Un design system ha un contratto: l'insieme di nomi e comportamenti su cui le applicazioni contano. Nel repository del libro il contratto è fatto di questi pezzi:

- i nomi dei token, che diventano variabili CSS: `semantic.color.action.primary` è `--color-action-primary`, e si usa in ogni componente e in ogni pagina;
- i nomi delle classi dei componenti e delle loro varianti, come `button--danger`;
- le proprietà e le varianti dei componenti React: il tipo di `Button` è un contratto, come dice la regola 10 di `CLAUDE.md`;
- le chiavi dei testi, come `azione.salva`, che le lingue condividono;
- le utility di Tailwind che il tema espone, come `bg-action-primary`.

Una modifica si può collocare in tre famiglie. L'Appendice B le elenca con l'esempio di come cambia il numero di versione; qui conta la distinzione:

- **aggiunge**: un token, una variante o un componente nuovi. Chi usa il sistema non deve cambiare nulla;
- **corregge**: un errore che non tocca il contratto, come un refuso o un focus che non si vedeva;
- **rompe**: un nome tolto o rinominato, una proprietà che non c'è più, un valore predefinito cambiato.

La terza famiglia è quella da trattare con cura, ma il confine non è sempre netto. Un colore che cambia valore non tocca il codice di nessuno: è un cambio visibile, ma non tocca il contratto. Chi ha test visivi, però, vede la differenza in ogni schermata. C'è un solo caso in cui un cambio di colore rompe senza discussione: quando fa scendere una coppia sotto il contrasto minimo, perché rende illeggibile un testo o un bordo. Quel caso non arriva alle applicazioni, perché `tokens/contrast.mjs` lo ferma prima della build. Per tutti gli altri cambi di colore il libro sceglie di scriverli nel registro come aggiunte, come fa l'Appendice B, e di dichiararli in evidenza; un'altra organizzazione può decidere diversamente. Non è una regola tecnica: è una scelta da scrivere una volta, in un documento che non cambia a ogni versione, e da applicare sempre (vedi "Versioni e registro delle modifiche").

### Chi si accorge della rottura

Una rottura si scopre in posti diversi, e più è lontano il posto, più costa.

Nel repository di riferimento i controlli di `npm run check` catturano molte rotture prima del commit. Il primo a fermarsi, quando si toglie un ruolo, è `tokens/validate.mjs`: se un tema o un marchio sostituisce ancora quel ruolo, la validazione si ferma prima della build. Dentro `check:tokens` girano anche `tokens/fixed-colors.mjs`, che trova i colori scritti a mano, e `tokens/contrast.mjs`, che ricalcola il contrasto quando un ruolo cambia valore. Il compilatore di TypeScript (`npm run typecheck`) segnala una proprietà tolta a un componente. `tokens/usage.mjs` segnala una variabile CSS che nei componenti non esiste più: il browser, da solo, ignorerebbe la regola senza dire nulla, come spiega il commento dello script. `styles/lint.mjs` (`npm run lint:css`) segnala una classe Tailwind che il tema non ha. `src/i18n/controlla.mjs` (`npm run check:i18n`) segnala una chiave di testo che manca in una lingua. Questi controlli girano solo dentro il repository del sistema.

Nelle applicazioni la rottura arriva dopo: a una build, a un test visivo se c'è, o a un utente. Per questo il primo punto della procedura non è tecnico ma di avviso, e lo tratta la sezione sui cambi che rompono. Il capitolo 17 elenca che cosa il sistema non controlla ancora.

Nel libro le versioni sono cartelle `capitolo-NN`. In un progetto vero sono numeri di versione, e il numero dice a chi usa il pacchetto quanto aspettarsi, come spiega l'Appendice B.

## Aggiungere

Aggiungere è la modifica più frequente e la meno pericolosa, a patto di farla nel posto giusto.

- **Un token nuovo.** Si segue la procedura "Il token che non c'è" del capitolo 2: prima il primitivo, poi il ruolo semantico che lo usa, poi la documentazione. Nel repository si aggiunge solo a `tokens/tokens.json`, con la `$description`, e si rigenera con `npm run build:tokens`. I file generati non si toccano a mano, come dice la sezione "Fonti di verità" di `CLAUDE.md`.
- **Una variante o una proprietà nuova.** Diventa un tipo: una stringa che il tipo non prevede non compila. Va aggiunta anche la storia, perché una variante senza storia non è finita (regola 11).
- **Un componente nuovo.** La regola per entrare nel sistema è in "Che cosa entra nel design system" di `CLAUDE.md`: una struttura diventa componente quando compare in tre schermate con lo stesso comportamento. Prima resta nella pagina che la usa, costruita con i componenti esistenti. Il caso di riferimento è la casella di spunta del capitolo 15: la pagina dell'elenco ne aveva bisogno, il componente mancava, e lo abbiamo aggiunto dopo la conferma, come chiede la regola 10. È un'eccezione dichiarata alla regola delle tre schermate: un elemento di base come la casella non si costruisce nella pagina con i componenti esistenti, e rifarla in ogni schermata sarebbe peggio che aggiungerla.
- **Dire di no.** Una richiesta può essere un'eccezione, non un ruolo nuovo. Un'eccezione che nasce da una schermata, con un'esigenza che non si ripete, non merita un token. Si risolve nella pagina, con un commento che dice perché e fino a quando (vedi "Le eccezioni" più avanti).

## Rinominare e ritirare

Rinominare e ritirare sono i cambi che rompono. Hanno una sola procedura, e il motivo è che un nome in uso non si può cambiare in un solo passaggio senza che qualcuno, da qualche parte, si accorga troppo tardi.

### Tre tempi

La procedura ha tre tempi, come spiega il capitolo 2 e come riprende l'Appendice B:

![Tre riquadri in fila: aggiungere il nuovo nome accanto al vecchio, migrare le schermate, togliere il vecchio solo quando nessuno lo usa più](images/18-01-tre-tempi-rinomina.svg)

*Figura 18.1: la rinomina in tre tempi. Il vecchio nome esce solo quando la ricerca non trova più usi.*

1. **Aggiungere il nuovo.** Il token o la proprietà nuovi entrano accanto ai vecchi, con lo stesso valore in ogni tema e con ogni marchio. Nulla si rompe: le schermate continuano a usare il nome vecchio. Per un token, "lo stesso valore" ha una trappola, spiegata nella sezione "Il vecchio nome nei temi e nei marchi".
2. **Migrare.** Le schermate passano al nome nuovo, una per una o con una modifica ripetitiva, come si dice più avanti. Durante questo tempo il vecchio e il nuovo esistono insieme.
3. **Togliere il vecchio.** Solo quando la ricerca non trova più usi e le applicazioni sono passate, il vecchio nome esce, e la versione che lo toglie è una versione che rompe.

Il terzo tempo non si fa nello stesso commit del primo. Mettere insieme i tre tempi è l'errore più comune in questa procedura, perché cancella ogni possibilità di accorgersi di un uso dimenticato.

### Il vecchio nome nei temi e nei marchi

Il primo tempo sembra il più semplice: si copia il token con il nome nuovo. In questo sistema non basta, perché un ruolo ha un valore per ogni tema e per ogni marchio.

Prendi un ruolo che si chiama `action.main` e che vuoi rinominare in `action.primary`. Il marchio 2 sostituisce il ruolo: dopo la rinomina, la voce di `brands` sostituisce `action.primary`, e la build scrive il colore viola solo per `--color-action-primary`. Il vecchio nome resta al verde di base. Ogni schermata che non è ancora migrata perde il colore del marchio, proprio nel tempo in cui "nulla si rompe".

Far puntare il vecchio nome al nuovo, con `"$value": "{semantic.color.action.primary}"`, aiuta solo in parte. La validazione lo accetta, e la build scrive `--color-action-main: var(--color-action-primary)`. Ma il browser risolve una variabile una volta sola, nell'elemento in cui è dichiarata, e i figli ereditano il valore già calcolato. L'abbiamo provato in una pagina di prova, con la stessa regola CSS: con `data-brand` sull'elemento `html` il vecchio nome segue il marchio; con `data-brand` su un contenitore, come fa la storia di Storybook (il wrapper in `.storybook/preview.tsx`) e come fanno le pagine con un marchio annidato, resta verde.

La regola che funziona è questa: durante la migrazione, ogni tema e ogni marchio che sostituisce il nome nuovo sostituisce anche il vecchio, con lo stesso primitivo. La voce `marchio-2` ha due righe in più finché il vecchio nome esiste, e le perde nel terzo tempo. Lo verifica `tokens/validate.mjs`, a una condizione: che il vecchio nome sia segnato con `$deprecated` (sezione seguente). Se un tema o un marchio sostituisce il nome nuovo e non il vecchio, la validazione si ferma con un messaggio che nomina tutti e due.

### `$deprecated`

Lo standard DTCG prevede `$deprecated` per segnare un token da non usare più. L'Appendice A lo descrive: vale `true`, oppure una stringa che dice che cosa usare al posto del token; `false` dice che il token non è deprecato, e serve ad annullare un `$deprecated` scritto sul gruppo. Il valore resta, così i riferimenti non si rompono. Un esempio, con un nome inventato:

```json
"action": {
  "main": {
    "$value": "{semantic.color.action.primary}",
    "$type": "color",
    "$description": "Pulsante primario. Sostituito da action.primary: vedi il registro. Ogni tema e ogni marchio che sostituisce action.primary sostituisce anche questo ruolo, finché esiste.",
    "$deprecated": "Usa semantic.color.action.primary"
  }
}
```

Lo standard dice che cosa significa il campo, non che cosa debba farne uno strumento. Nel repository lo leggono due script della cartella `tokens/`, dentro `npm run check:tokens`:

- `validate.mjs` ferma la build in tre casi: `$deprecated` non è `true`, `false` o una stringa; la stringa nomina un token che non esiste (nell'esempio, `semantic.color.action.primary` deve esserci); un tema o un marchio sostituisce il nome nuovo e non il vecchio. Il nome nuovo lo prende dalla stringa, o dal riferimento in `$value`. Rifiuta anche un `$deprecated` scritto dentro `themes` o `brands`: il campo va sul token di base. Su un gruppo controlla solo che il valore abbia una di quelle tre forme: gli altri controlli, e l'avviso di `usage.mjs`, leggono il campo scritto sul token.
- `usage.mjs` avvisa quando il CSS di un componente usa la variabile di un token deprecato, e ripete la stringa con la sostituzione. È un avviso, non un errore: il vecchio nome resta valido fino al terzo tempo.

`build.mjs` non legge il campo: un token deprecato produce le stesse variabili di un token normale, perché le schermate non ancora migrate ne hanno bisogno. Oggi nessun token del repository è deprecato, quindi i due controlli non dicono niente: li abbiamo provati su copie di `tokens.json` con un token deprecato usato da un componente, con un sostituto inesistente e con un marchio che sostituiva solo il nome nuovo.

Il campo dice che il nome esce, non quando. La scadenza va in `docs/debiti.md`, come ogni altro debito (sezione "I debiti dichiarati"): una riga con il token e la data in cui il vecchio nome esce. Il controllo delle scadenze fa il resto, e quando la data passa `npm run check` si ferma.

### Ritirare una proprietà o un componente

Per una proprietà o un componente React il meccanismo è lo stesso, con gli strumenti che ha il codice. Il passo di avviso (Appendice B, passo 1 della sequenza per le versioni che rompono) dice che cosa sparirà: nel README del componente, nel registro delle modifiche, e nel codice se possibile. TypeScript ha un'annotazione `@deprecated` che gli editor mostrano barrata: non è usata nel repository, ma è disponibile senza dipendenze nuove.

Il componente o la proprietà vecchi restano esportati nella versione in cui si annuncia il ritiro. Escono nella versione successiva, quella che rompe.

### Per quanto tempo tenere il vecchio

L'Appendice B dice di tenere il vecchio e il nuovo insieme per almeno una versione, quando è possibile. Non fissa un numero di mesi, e questo capitolo non lo fissa. La durata si misura in versioni, non in calendario: una versione che non esce mai non libera nulla. Quanto tenere il vecchio è una decisione di chi possiede il sistema, da scrivere nel registro, con la data o la versione in cui il vecchio esce.

## Versioni e registro delle modifiche

Il numero di versione ha tre parti, e il criterio per salire di una o dell'altra è in "Versioni e registro delle modifiche" dell'Appendice B: tre domande in fila, nell'ordine. Qui non si ripete.

Quello che questo capitolo aggiunge è il lavoro attorno al numero:

- **Il registro delle modifiche** scritto per chi usa il sistema. Una voce per versione, con tre sezioni: che cosa è stato aggiunto, che cosa è cambiato, e la sezione "Da fare nelle applicazioni". L'ultima è la più usata, e conviene scriverla anche quando la risposta è "niente".
- **Il criterio per il valore di un colore.** Come detto sopra, il libro lo tratta come aggiunta e lo scrive in evidenza nel registro. Chi ha test visivi o un marchio che controlla ogni pixel può decidere che è una rottura. La scelta non va nel registro, che ha una voce per versione: va scritta una volta in un documento che resta, per esempio le decisioni iniziali dell'Appendice B o `docs/regole-d-uso.md`, e applicata sempre allo stesso modo. Nel registro va la conseguenza: in quale sezione finisce ogni cambio di colore.
- **Più pacchetti, più registri.** Con un pacchetto solo, il registro si scrive a mano. Quando i pacchetti diventano più di uno, nello stesso repository, conviene uno strumento come Changesets, che raccoglie una nota per ogni modifica e calcola le versioni, o i commit convenzionali, che ricavano il numero dal messaggio di commit. Il repository non li usa.
- **La versione di prova.** Prima di una versione che rompe conviene pubblicarne una di prova, per verificare la guida di migrazione su un'applicazione vera. npm lo permette senza strumenti nuovi: un numero con un suffisso, come `2.0.0-beta.0`, pubblicato con `npm publish --tag next`. L'etichetta `next` evita che `npm install` la scelga al posto dell'ultima definitiva: la installa solo chi la chiede per nome. Il suffisso conta anche per gli intervalli: una versione di prova come `1.5.0-beta.0` resta fuori da `^1.4.2`, anche se il numero ci starebbe, perché npm esclude le versioni con suffisso da un intervallo che non le nomina. Per la `2.0.0-beta.0` basta già il primo numero. L'Appendice B non la descrive e il repository non la prevede: se un'organizzazione la usa, va scritta come procedura.

Nel repository il registro e il numero di versione esistono solo per il pacchetto delle appendici, nella cartella `pacchetto/`. Il `package.json` è alla versione 1.1.0, e `pacchetto/CHANGELOG.md` ha due voci: la 1.0.0, il pacchetto nato al passo 6 dell'Appendice B, e la 1.1.0, con i componenti aggiunti al passo C4 dell'Appendice C. La voce 1.1.0 ha le tre sezioni di questo capitolo, e la sezione "Da fare nelle applicazioni" c'è anche se dice "Niente". Le cartelle `design-system/capitolo-NN/` invece non hanno registro: il `package.json` di `design-system/capitolo-15/` riporta un numero (`0.15.0`) che non corrisponde al criterio di questo capitolo, perché è un numero di cartella, non una promessa a chi usa un pacchetto.

## Migrare le applicazioni

Un design system che cambia ha applicazioni che cambiano a velocità diverse. Il problema pratico è questo.

### Più applicazioni su versioni diverse

L'Appendice B ricorda che l'intervallo predefinito di npm (`^1.4.2`) ammette correzioni e aggiunte e mai una versione che rompe. Ammettere non è ricevere: la versione installata è quella in `package-lock.json`, e resta quella finché qualcuno non aggiorna. Un'applicazione ferma a una versione vecchia è normale, e va trattata come un dato, non come un errore.

Quante versioni sostenere insieme non è scritto da nessuna parte. È una decisione di chi possiede il sistema e di quanto costa la manutenzione. Un criterio semplice è sostenere la versione corrente e una precedente, e dire con chiarezza quando la precedente smette di ricevere correzioni. È una proposta: il repository di riferimento non ne sostiene più di una.

### La guida di migrazione

La guida sta nel registro, nella sezione dei passi di migrazione, e l'Appendice B dice come scriverla: che cosa cercare nel codice, con che cosa sostituirlo. Una buona guida è una lista di ricerche e sostituzioni, non un racconto. Esempio di forma:

- cerca `--color-action-main` in tutto il codice e sostituisci con `--color-action-primary`;
- cerca `variant="primary-old"` e usa `variant="primary"`;
- dopo le modifiche, `npm run check` dell'applicazione e la lettura delle schermate con i pulsanti primari.

Scritta così, la guida si può dare a un assistente AI senza riscriverla.

### Far fare la migrazione all'assistente

Una migrazione è un lavoro che l'assistente fa bene se ha regole chiare, e male se gli si chiede "aggiorna tutto". Il metodo consigliato segue le regole già in `CLAUDE.md`, senza aggiungerne:

1. **Prima l'elenco.** Chiedi all'assistente di cercare i punti da cambiare e di restituire un elenco, senza modificare nulla. È lo stesso schema del prompt di verifica in `ai/prompt-di-esempio.md`, che legge e non tocca.
2. **Poi le modifiche, a piccoli gruppi.** Una schermata o una cartella alla volta, con il controllo dopo ogni gruppo.
3. **I controlli.** Il controllo del lavoro è `npm run check` dell'applicazione: la compilazione di TypeScript, la build, e `lint:css` se l'applicazione lo ha copiato. Il pacchetto dell'Appendice B non porta con sé gli script di controllo del sistema, quindi una variabile CSS che non esiste più, in un'applicazione, non la segnala nessuno: per questo la ricerca del passo successivo resta necessaria. Un controllo che fallisce si corregge alla fonte, non si aggira (regola della sezione "Come lavorare").
4. **La rilettura.** Una persona legge il risultato, con la checklist del capitolo 17. Per i testi e per il tono, la rilettura umana resta obbligatoria, come chiede il capitolo 10.

Le regole non sono un vincolo tecnico del sistema: sono il modo in cui il lavoro si rende ripetibile.

### Modifiche automatiche per i cambi ripetitivi

Una rinomina che tocca cento file si fa con una ricerca e sostituzione controllata, o con uno script che cerca e riscrive. Il rischio è sempre lo stesso: la sostituzione trova anche ciò che non doveva trovare. Il rimedio è cercare prima e contare, poi sostituire, poi cercare di nuovo: il vecchio nome deve restare a zero. Un nome che sta anche in una stringa, in un commento o in un file generato va trattato a parte. Nel repository, `tokens/usage.mjs` trova le variabili CSS rimaste senza un token corrispondente; per le applicazioni serve un controllo equivalente, che il sistema non fornisce ancora.

## Tenere tutto allineato

Una modifica al sistema tocca quasi sempre cinque posti nel repository: il token o il componente, le storie, la documentazione, i testi, le regole. Se cambia il contratto, ce n'è un sesto fuori dal repository: le applicazioni, che lo sanno dal registro delle modifiche.

![Cinque posti nel repository, ognuno con il suo controllo o con la sola lettura, e un sesto fuori: le applicazioni, raggiunte dal registro delle modifiche](images/18-02-cinque-posti-di-una-modifica.svg)

*Figura 18.2: i cinque posti che una modifica tocca nel repository, ognuno con il suo controllo, e il sesto fuori: le applicazioni.*

Nel repository ognuno ha il suo file:

| Posto | Dove sta | Che cosa controlla il sistema |
|---|---|---|
| Token o componente | `tokens/tokens.json`, `components/`, `src/ui/` | build, `validate.mjs`, `usage.mjs`, `typecheck` |
| Storie | `src/ui/*.stories.tsx` | `build:storybook`, pannello Accessibility |
| Documentazione | `README.md` del componente, `docs/regole-d-uso.md` | niente: si legge |
| Testi | `src/i18n/messaggi.ts` | `check:i18n` |
| Regole | `CLAUDE.md` | `ai/controlla-regole.mjs`, per i percorsi |

*Tabella 18.1: dove sta ogni parte del sistema e che cosa la controlla.*

L'ultima colonna dice la cosa più importante. La documentazione e le regole non hanno un controllo che sappia se dicono il vero. Per questo la lista di controllo di una modifica al contratto deve avere le voci che i controlli non fanno:

- è scritto nel registro, con la sezione "Da fare nelle applicazioni"?
- le storie coprono la variante o il nome nuovo, nel tema scuro e nel marchio 2?
- il `README.md` del componente dice quali nomi sono ritirati e da che cosa sono sostituiti?
- i testi nuovi sono in tutte e tre le lingue, con il commento sopra la chiave?
- le regole di `CLAUDE.md` che citano il nome vecchio sono aggiornate?

Questa lista è una proposta: non è scritta in `CLAUDE.md` né in un file del repository.

### I debiti dichiarati

Un sistema vivo ha debiti, e il modo di gestirli è dichiararli. Un debito dichiarato si può chiudere; uno non dichiarato resta. Fino al capitolo 17 i debiti stavano dentro le regole di `CLAUDE.md`, ognuno con il suo elenco, e il capitolo 16 ha mostrato che un elenco dentro una regola invecchia senza che nessuno se ne accorga.

Da questo capitolo stanno in un file solo, `design-system/capitolo-15/docs/debiti.md`: una tabella con un identificativo, che cosa è il debito, dove sta, chi lo chiude (un ruolo, non un nome), entro quando, e un tetto se il debito si può contare. Le regole 1, 12 e 15 di `CLAUDE.md` rimandano al file. Le voci di oggi sono tre:

| Id | Debito | Come si misura |
|---|---|---|
| `testi` | storie e testi interni non ancora nelle chiavi di testo (regola 12) | non si conta: è un elenco di file |
| `contrasto` | le forme dei pulsanti primario e di pericolo sotto i 3 a 1 sul fondo scuro (regola 15) | in `tokens/contrast.mjs`, coppia per coppia |
| `px` | le dimensioni fisse in pixel nel CSS dei componenti (regola 1) | `check:debiti` le conta: oggi 24, e il tetto è 24 |

*Tabella 18.2: i debiti dichiarati e come si misurano.*

Il controllo è `npm run check:debiti` (`docs/controlla-debiti.mjs`), dentro `npm run check` subito dopo `check:tokens`. Legge la tabella e fallisce in tre casi:

- una data in "Entro" è passata: il debito si chiude, o chi possiede il sistema sposta la data e lo scrive. Il controllo dipende dal calendario: il giorno dopo la scadenza fallisce anche su `main` e sulle pull request che non c'entrano, senza che nessuno abbia cambiato codice. È voluto, ma va saputo;
- i valori in pixel nei file CSS di `components/` superano il tetto: qualcuno ne ha aggiunto uno;
- i valori scendono sotto il tetto e il tetto resta dov'è: qualcuno ne ha tolto uno senza abbassarlo.

Il terzo caso sembra pignolo, ed è il più utile. Un tetto che non scende lascia spazio: chi toglie due `px` e chi ne aggiunge due il giorno dopo passerebbe senza che nessuno se ne accorga. Così il tetto segue la misura, e un debito può solo calare. Un debito senza data non fa fallire nulla: lo script lo ricorda con un avviso, e la data la decide chi possiede il sistema. Oggi le tre voci non hanno data, e l'avviso compare a ogni esecuzione.

Sulle dimensioni fisse, il capitolo 17 lasciava aperta una scelta: o token di spessore, o un elenco di eccezioni. Il tetto sui `px` è una via più leggera, che intanto tiene fermo il debito: finché i valori restano nei 24 dichiarati il controllo li accetta, e superare il tetto lo fa fallire. Tokenizzarli resta una decisione aperta.

Il contrasto è lo stesso schema in un altro file. `LIMITI_NOTI` in `tokens/contrast.mjs` elenca le cinque coppie che stanno sotto la soglia, ognuna con il rapporto di oggi come minimo. Se una coppia peggiora, lo script si ferma; se migliora fino a passare la soglia, si ferma lo stesso e chiede di togliere la voce. `debiti.md` lo cita senza copiare i numeri, così la fonte resta una. Un colore che migliora alza il minimo nel commit che lo cambia, e la riga `Controllo-modificato` del capitolo 17 lo rende visibile.

Aggiungere un debito o alzare un tetto si chiede prima, come per ogni elenco di eccezioni: lo dice `CLAUDE.md`, che mette `docs/controlla-debiti.mjs` nell'elenco degli script protetti. Il file della tabella non è nell'elenco, e una sua modifica non chiede la riga `Controllo-modificato`: la vede chi rivede la modifica, e con `CODEOWNERS` (sezione "Chi possiede il sistema") può essere una persona precisa. Chi chiude un debito, o una sua parte, toglie la riga o abbassa il tetto nello stesso commit.

## Aggiornare gli strumenti

Il design system dipende da strumenti che cambiano: Tailwind, React, Storybook, TypeScript, Vite. Le loro versioni sono in `devDependencies` del `package.json`, con l'intervallo `^`, quindi un aggiornamento minore arriva da solo se si esegue `npm update`.

Il repository non dice quando aggiornare. Questo capitolo propone due regole, che non sono ancora in `CLAUDE.md`:

- **Una dipendenza alla volta.** Un aggiornamento di Tailwind e uno di React insieme rendono impossibile capire quale ha rotto che cosa. Il rimedio è un commit per dipendenza.
- **Con i controlli come rete.** Ogni aggiornamento passa da `npm run check`. Il capitolo 17 spiega quali controlli esistono e quali no: un aggiornamento che passa `check` ma cambia l'aspetto di una schermata va letto a mano.

Aggiungere una dipendenza nuova è un'altra cosa: la regola 7 di `CLAUDE.md` vuole la conferma dell'utente prima di farlo.

### Lo standard dei token che evolve

Lo standard DTCG non è fermo. Il modulo Resolver, descritto nell'Appendice A e anticipato nel capitolo 14, è il formato dello standard per temi e modalità. Il repository non lo usa: temi e marchi stanno in `themes` e `brands` dentro `tokens.json`, una convenzione del progetto che il capitolo 14 spiega. Passare al Resolver è una modifica al formato, e va fatta quando il numero di temi e marchi rende scomodo il file unico, non prima. Il capitolo 14 indica il punto: quando i marchi chiedono colori diversi nel tema scuro, una voce per ogni coppia non basta più.

## Chi decide

Un design system senza chi decide diventa una raccolta di eccezioni. Il libro dice che cosa va deciso, e non può dire chi lo fa: questo dipende dall'organizzazione.

### Chi possiede il sistema

Ogni sistema ha un responsabile, e il suo nome va scritto nelle decisioni iniziali, come prevede la lista di controllo dell'Appendice B. Il libro non può indicarlo. Un nome che manca produce richieste senza risposta, e la prima conseguenza è che le squadre fanno da sé.

Su GitHub il responsabile si può scrivere anche in un file, `CODEOWNERS`, nella radice del repository o in `.github/`. Ogni riga associa un percorso a una persona o a una squadra:

```text
/design-system/capitolo-15/tokens/  @acme/design-system
/design-system/capitolo-15/docs/    @acme/design-system
/ai/                                @acme/design-system
/.githooks/                         @acme/design-system
/.github/                           @acme/design-system
```

Da solo, il file chiede la revisione di quelle persone. Con la regola sul ramo `main` che il capitolo 17 consiglia per la pipeline, e con l'opzione che richiede l'approvazione dei responsabili, una modifica ai token, ai debiti dichiarati o ai controlli non si unisce senza il loro sì. Le ultime tre righe contano più di quanto sembri: su una pull request gira il workflow scritto nella pull request stessa, e chi potesse modificarlo senza approvazione potrebbe togliere proprio il controllo che lo riguarda. È il complemento della riga `Controllo-modificato`: la riga rende visibile la modifica, `CODEOWNERS` dice chi la deve approvare. Il repository del libro non ha il file, perché ha un autore solo; `@acme/design-system` è un nome inventato.

### Come arriva una richiesta e come viene valutata

L'Appendice B elenca tre domande, in quest'ordine:

1. **Esiste già qualcosa che lo fa?** Spesso sì, con un altro nome. La risposta è un rimando alla documentazione, e forse una descrizione da migliorare.
2. **Serve a più di una schermata?** Se serve una volta sola, resta nell'applicazione, costruito con i token. Un componente entra quando compare in tre schermate, come dice `CLAUDE.md`; un token o una variante possono entrare prima, perché costano meno.
3. **È un token, una variante o un componente?** Il token è la modifica più piccola; il componente la più grande.

Una richiesta arriva scritta in quattro righe: il problema, con la schermata in cui nasce; che cosa si aggiunge; perché quello che c'è non basta; che cosa cambia per chi già usa il sistema. La quarta riga è quella che molte richieste non scrivono, e senza di essa la valutazione non si può fare.

### Contributi dalle squadre

Una squadra che costruisce una schermata può proporre un componente o un token. Perché la proposta sia accettata servono: la richiesta nelle quattro righe; la schermata che la motiva; le storie della nuova parte, nel tema chiaro e in quello scuro; la documentazione, con i casi da evitare; e, per i testi, le chiavi nelle tre lingue. Un contributo senza questi pezzi è una bozza, e va trattato come tale.

### Le eccezioni

Un'eccezione è una schermata che per una buona ragione non segue il sistema. L'Appendice B dice come gestirla: non si nasconde, si scrive nel codice con un commento che dice perché e fino a quando. Un'eccezione senza scadenza è una variante non documentata.

Chi concede l'eccezione è il responsabile del sistema, o una persona a cui lo delega. La concessione va scritta in una riga di `docs/debiti.md`, con la data in cui scade: il controllo delle scadenze la ricorda a tutti quando passa. Quando scade, l'eccezione torna alla regola o diventa una richiesta.

### Il ruolo dell'assistente

L'assistente propone, non decide. `CLAUDE.md` lo dice in più punti: chiedi quando un token non copre il caso, non aggiungere varianti senza chiedere, non creare componenti che il sistema non ha, non pubblicare, committare o fare push senza una richiesta esplicita. Le decisioni di questo capitolo restano nelle mani di chi possiede il sistema, e l'assistente le rende visibili: elenca che cosa cambia, dove, e che cosa si rompe.

## Capire se il sistema è usato

Un design system ha valore se è usato. Il repository non misura l'uso: nessuno script del sistema conta quanti componenti compaiono nelle applicazioni. Questo è il primo limite da riconoscere.

I segnali che indicano un uso debole sono quelli dell'Appendice B: colori e misure fissi nelle applicazioni, pulsanti e campi ricreati nelle pagine, un assistente che ignora i componenti, applicazioni ferme a una versione vecchia, richieste che smettono di arrivare. L'ultimo è il più serio, e nessuno script lo trova.

Per misurare senza farne una classifica, conviene contare per applicazione, nel tempo, tre cose: i valori fuori dai token, i componenti ricreati, la versione del sistema installata. Un numero che sale o scende dice se il sistema si sta allontanando dalle applicazioni. Un confronto tra squadre, scritto in pubblico, le spinge a nascondere i problemi invece che a risolverli.

Una prima misura non chiede strumenti. Queste righe, eseguite nella cartella di un'applicazione, contano i file che importano il pacchetto, le righe con un colore fisso (le stesse ricerche di `tokens/fixed-colors.mjs`, per esadecimali e funzioni di colore) e la versione installata:

```bash
pacchetto='@federicovecce/design-system'
totale=$(find src -name '*.tsx' | wc -l)
usano=$(grep -rl --include='*.tsx' "from '$pacchetto'" src | wc -l)
echo "File .tsx che importano il pacchetto: $usano su $totale"
colori=$(grep -rEn --include='*.css' --include='*.ts' --include='*.tsx' \
  -e '#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b' \
  -e '\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(' src | wc -l)
echo "Righe con un colore fisso: $colori"
node -p "'Versione installata: ' + require('./package-lock.json').packages['node_modules/$pacchetto'].version"
```

Sull'applicazione dell'Appendice C dà 8 file su 11, nessun colore fisso e la versione 1.1.0. I tre file che non importano il pacchetto sono il punto d'ingresso, il logo e il titolo della pagina, e nessuno dei tre dovrebbe: il numero non va letto da solo. Conta come cambia nel tempo, salvato a ogni versione. I componenti ricreati, la terza misura, non si contano con una ricerca: si trovano rileggendo le schermate.

Ascoltare chi usa il sistema è il controllo che manca in ogni elenco. Quattro domande bastano per cominciare: che cosa ti manca; che cosa ti è scomodo; che cosa rifai da capo ogni volta; che cosa hai costruito senza il sistema, e perché.

## Quando ricominciare

Ci sono momenti in cui una revisione profonda costa meno di tante modifiche piccole. I segni sono riconoscibili:

- le eccezioni sono più delle schermate che seguono il sistema, o scadono senza che nessuno le rinnovi;
- i debiti dichiarati si allungano più in fretta di quanto si chiudano;
- le migrazioni costano più delle modifiche che le hanno causate, e le applicazioni restano ferme a versioni vecchie per scelta, non per dimenticanza;
- molti nomi di ruolo non descrivono più il loro uso, e le rinomine in tre tempi si accumulano più in fretta di quanto le applicazioni riescano a migrare.

Quando una revisione profonda è necessaria, due versioni maggiori convivono per un periodo. Il libro lo fa con le cartelle `capitolo-NN`: la cartella precedente resta com'è, e la nuova parte da una copia. In un progetto vero si può fare con due pacchetti di nome diverso, o con due cartelle; la regola è la stessa: la versione vecchia non si modifica più, e la nuova si costruisce in parallelo. Chi migra, migra quando è pronto, con la sua guida.

## Regole per l'AI

`CLAUDE.md` non contiene ancora le regole di questo capitolo. Il capitolo le propone qui, senza averle aggiunte al file:

- non rinominare e non togliere un token, un componente o una proprietà senza la procedura in tre tempi;
- ogni modifica al contratto aggiorna storie e documentazione, e il registro quando esisterà;
- un nome ritirato non si usa nel codice nuovo.

Aggiungerle è una modifica di `CLAUDE.md`, che questo capitolo non fa: va decisa e fatta come ogni altra regola, e se il nuovo testo cita percorsi o comandi, li verifica il controllo dei rimandi, `node ai/controlla-regole.mjs`.

Un prompt di esempio per la rinomina di un ruolo semantico in tutto il repository sarebbe il caso di `ai/prompt-di-esempio.md`. Questo capitolo non lo aggiunge: la richiesta giusta è la stessa del passo "Prima l'elenco" di sopra, con l'elenco delle occorrenze come primo risultato e la modifica solo dopo la conferma.

## Il repository dopo questo capitolo

Cambiano questi file:

- `book/18-evoluzione.md`, questo capitolo;
- `book/images/18-01-tre-tempi-rinomina.svg` e `book/images/18-02-cinque-posti-di-una-modifica.svg`, nuovi;
- `design-system/capitolo-15/docs/debiti.md` e `design-system/capitolo-15/docs/controlla-debiti.mjs`, nuovi, e lo script `check:debiti` nel `package.json` della versione attiva, dentro `check`;
- `design-system/capitolo-15/tokens/validate.mjs` e `tokens/usage.mjs`: la lettura di `$deprecated`, con la stessa modifica in `pacchetto/tokens/`;
- `CLAUDE.md`: le regole 1, 12 e 15 rimandano a `docs/debiti.md`, e `docs/controlla-debiti.mjs` entra nell'elenco degli script protetti;
- `design-system/README.md`: una riga nella tabella e un paragrafo per il capitolo 18, senza una cartella;
- `book/appendice-b-design-system-da-zero.md`: nella domanda "Serve a più di una schermata?" il criterio per un componente è quello di `CLAUDE.md`, tre schermate con lo stesso comportamento;
- `ai/prompt-di-esempio.md`: i prompt che chiedono `npm run check` rimandano alla versione attiva;
- `README.md` della radice: la voce del capitolo 18, spuntata e con il link al capitolo.

Non cambiano i token, i componenti né l'Appendice C. Le richieste di prova in `ai/richieste-di-prova.md` restano come sono.

## Prova

Questa prova non ha bisogno di modificare il sistema. Serve a vedere quanti punti tocca un nome.

1. Scegli un ruolo semantico di `design-system/capitolo-15/tokens/tokens.json`, per esempio `action.primary`.
2. Immagina di rinominarlo. Prima di cercare, scrivi a mano l'elenco dei file che cambierebbero.
3. Cerca la sua variabile CSS nella cartella `design-system/capitolo-15/`, con una ricerca testuale: `--color-action-primary`. Non cercare in tutto il repository: troveresti anche le versioni storiche, che non si toccano, e il testo del libro. Conta le occorrenze per cartella: componenti, pagine, storie, documentazione. Cerca anche la utility Tailwind, `action-primary`, e il ruolo in `tokens.json`. I file generati (`tokens.css`, `tokens.ts`, `theme.css`) e gli script di `tokens/` si trattano a parte: i primi si rigenerano, i secondi si leggono.
4. Confronta il tuo elenco con la ricerca. Nel riferimento il ruolo compare in più posti di quanti se ne ricordino: il CSS del pulsante e della casella di spunta, il README della casella e un commento nelle sue storie, `docs/regole-d-uso.md`, la utility `bg-action-primary` in `examples/bottone-tailwind.html`, il nome del token in `tokens/esempio.ts`, la voce `marchio-2` e la sua descrizione in `tokens.json`, e la lista delle coppie di `tokens/contrast.mjs`. L'ultima è uno script di controllo: `CLAUDE.md` chiede di non cambiarne gli elenchi senza chiedere, quindi una rinomina passa anche da una richiesta esplicita.
5. Ora guarda che cosa direbbero i controlli. Copia la cartella del capitolo 15 in una cartella tua, esegui `npm install`, e nella copia togli il ruolo `action.primary` da `tokens.json`. `npm run check:tokens` si ferma subito, alla validazione: il marchio 2 sostituisce un ruolo che non esiste più. Poi esegui `node tokens/usage.mjs`: elenca le cinque righe di `button.css` e `checkbox.css` che usano ancora la variabile. Il repository del libro non cambia.

Il confronto tra il tuo elenco e la ricerca è la lezione: chi rinomina a memoria dimentica sempre qualcosa. La seconda lezione è l'ordine dei controlli: il primo a fermarsi è il marchio, non il componente.

## Domande frequenti

**Posso rinominare un token direttamente?**
Solo dentro il repository di riferimento, e solo se nessuna applicazione lo usa. I controlli coprono una parte degli usi: `validate.mjs` ferma un tema o un marchio che sostituisce il nome tolto, `usage.mjs` segnala le variabili rimaste nel CSS di `components/`, `lint:css` le utility Tailwind che non esistono più. Nessuno controlla la documentazione: `docs/regole-d-uso.md` e i README citano le variabili per nome, e vanno cercati a mano. Per le applicazioni il passo di avviso e la migrazione restano necessari, perché i controlli non le vedono.

**Un colore che cambia valore è una rottura?**
Il libro lo tratta come aggiunta, e lo scrive in evidenza nel registro. Se la tua organizzazione ha test visivi che lo vedono come rottura, scrivilo come rottura. La scelta conta meno della coerenza: scrivila una volta in un documento che resta, non in una voce del registro.

**Quanto tempo tengo il vecchio nome?**
Almeno una versione, quando è possibile. Il numero preciso non è nel libro: lo decide chi possiede il sistema, e lo scrive nel registro.

**Devo usare `$deprecated` o basta la documentazione?**
Usa tutti e due, più una riga in `docs/debiti.md`. Il campo dello standard dice la cosa alla macchina e a chi legge il token: nel repository `validate.mjs` verifica temi e marchi e `usage.mjs` avvisa chi lo usa. La documentazione dice perché e come migrare, e la riga dei debiti dice quando il vecchio nome esce.

**Chi scrive il registro delle modifiche?**
Chi possiede il sistema, con un contributo da chi ha fatto la modifica. Il registro è scritto per chi usa il sistema, non per chi lo costruisce.

## Riepilogo

Un design system evolve senza rompere ciò che esiste se ogni modifica è classificata (aggiunge, corregge, rompe), se chi rompe segue la procedura in tre tempi, e se chi usa il sistema sa che cosa cambia prima che cambi. Il repository ha i controlli che catturano molte rotture nel sistema stesso, compresi un nome ritirato dimenticato in un tema e un debito che cresce; le applicazioni le vedono dopo. Le regole concrete di modifica sono in `design-system/capitolo-15/docs/regole-d-uso.md`, nella sezione "Come cambiare il design system"; la numerazione delle versioni, il registro e i passi di migrazione sono nell'Appendice B. Questo capitolo dice perché, e lascia le decisioni a chi possiede il sistema.

## Errori comuni

- **Togliere il vecchio nello stesso commit in cui si aggiunge il nuovo.** Non si lascia tempo per la migrazione, e un uso dimenticato si rompe in produzione.
- **Copiare il token con il nome nuovo e dimenticare temi e marchi.** Il vecchio nome resta al valore di base, e le schermate non migrate perdono il colore del marchio. Durante la migrazione, ogni tema e ogni marchio sostituisce tutti e due i nomi.
- **Cambiare il valore di un ruolo senza cercare dove è usato.** `CLAUDE.md` lo chiede in "Come lavorare": si cerca prima, poi si cambia.
- **Segnare un token come ritirato solo nel README.** Il segnale deve essere dove chi scrive il codice lo legge: la `$description`, il `$deprecated` e il registro.
- **Un'eccezione senza scadenza.** Diventa una variante non documentata, e prima o poi qualcuno la copia.
- **Scrivere `$deprecated` nel JSON e credere che basti.** `usage.mjs` avvisa solo per il CSS dei componenti, e solo dentro il repository del sistema: le applicazioni non ricevono l'avviso, e lo leggono nel registro. Senza una riga in `docs/debiti.md`, poi, il vecchio nome non ha una data di uscita.
- **Alzare il tetto di un debito per far passare il controllo.** Il controllo non è stato soddisfatto: è stato spento a metà. Un tetto si alza solo dopo averlo chiesto, e chi rivede la modifica deve poterlo vedere nel messaggio di commit.
- **Chiedere all'assistente di "aggiornare tutto".** Senza un elenco e senza controlli, la modifica è un'ipotesi, non un lavoro.
- **Non scrivere la quarta riga della richiesta.** Senza il cambiamento per chi usa il sistema non si può valutare nulla.

## Verifica

- Un nome rinominato passa per le tre fasi, in tre commit o tre versioni distinte?
- Durante la migrazione, ogni tema e ogni marchio che sostituisce il nome nuovo sostituisce anche il vecchio?
- Il vecchio nome compare ancora nel codice, nelle storie o nella documentazione? La ricerca dice zero?
- Il registro ha la sezione "Da fare nelle applicazioni", anche quando la risposta è "niente"?
- Il vecchio nome ha `$deprecated`, e `npm run check:tokens` passa?
- Ogni eccezione e ogni token deprecato hanno una riga in `docs/debiti.md`, con una data?
- `npm run check:debiti` passa, e il tetto dei `px` è uguale alla misura?
- Chi possiede il sistema è scritto da qualche parte?

## Esercizio

Prendi un nome del repository di riferimento che vorresti cambiare, per esempio un ruolo di `tokens.json`. Scrivi, senza modificare nulla:

1. il nuovo nome e il motivo;
2. l'elenco dei posti che cambiano, con la ricerca che li trova;
3. la `$description` e il `$deprecated` del vecchio nome, e le righe che ogni tema e ogni marchio devono aggiungere per non fermare `validate.mjs`;
4. la sezione "Da fare nelle applicazioni" della prossima versione;
5. la riga di `docs/debiti.md`, con la data in cui il vecchio esce.

Per vedere i controlli al lavoro, ripeti l'esercizio in una copia della cartella del capitolo 15, come al punto 5 della prova: scrivi il nome nuovo e il vecchio con `$deprecated`, e guarda che cosa dicono `npm run check:tokens` e `node tokens/usage.mjs`. Poi togli una delle righe del marchio 2 e guarda il messaggio.

Se il punto 3 non ha una risposta, il nome non è ancora pronto per essere cambiato.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *Design Tokens Community Group, specifica 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Semantic Versioning* (semver.org), `https://semver.org/`.
- *node-semver*, gli intervalli di versione di npm (npm), `https://github.com/npm/node-semver`.
- *npm publish* e *npm dist-tag* (npm), `https://docs.npmjs.com/cli/commands/npm-publish/` e `https://docs.npmjs.com/cli/commands/npm-dist-tag/`.
- *Changesets* (Changesets), `https://github.com/changesets/changesets`.
- *Conventional Commits* (Conventional Commits), `https://www.conventionalcommits.org/`.
- *About code owners* (GitHub), `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners`.
- *About rulesets* e *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` e `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
