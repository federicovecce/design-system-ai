# Appendice B: un design system da zero

I capitoli costruiscono il design system un pezzo alla volta, spiegando ogni scelta. Questa appendice fa il percorso inverso: parte da una cartella vuota e arriva, passo dopo passo, a un design system funzionante, con un catalogo Storybook e un pacchetto pronto da installare nelle applicazioni future.

Niente spiegazioni lunghe. Per ogni passo ci sono due cose: che cosa fare, e il rimando al capitolo che lo motiva. Il dettaglio sta nei capitoli.

Riferimento: `design-system/capitolo-09/`. Questa appendice non introduce una versione nuova: ogni comando e ogni file citato esiste in quella cartella, salvo dove lo dice esplicitamente.

![I sette passi, dalla cartella vuota al design system, con la manutenzione in fondo](images/b01-sette-passi.svg)

## Prima di iniziare

A chi serve: a chi ha letto il libro e vuole il proprio sistema, non quello di esempio.

Cosa si ottiene alla fine:

- un repository con token, componenti React tipizzati e regole per l'AI;
- un catalogo Storybook, generato con un comando, da pubblicare come sito statico;
- un pacchetto installabile in una nuova applicazione.

### Le decisioni da prendere prima di scrivere codice

Queste scelte cambiano i passi successivi, quindi conviene prenderle prima:

- **Nome e marchio.** Il nome del pacchetto e della cartella, e il marchio da cui partono i colori.
- **Lingue.** Quali lingue supporta l'interfaccia e quale è quella predefinita (capitolo 10).
- **Temi.** Oltre al tema chiaro, serve il tema scuro? Ci sono più marchi? (capitolo 11).
- **Applicazioni.** Quante e quali applicazioni useranno il sistema, e con quale stack. Il libro usa React, TypeScript e Tailwind, ma nulla vieta una scelta diversa per i componenti: cambia il passo 3.
- **Registro.** Il pacchetto va su un registro privato aziendale o pubblico? Serve per il passo 6.

### Strumenti

Il repository di riferimento richiede:

- **Node.js 22.18 o superiore**: è il valore di `engines` in `package.json`;
- **npm**, che arriva con Node;
- un editor e Git.

Il repository di riferimento non è ancora pronto per la pubblicazione. Questa tabella dice che cosa c'è già e che cosa scrivi tu. Ogni voce è stata verificata sui file del repository.

| Che cosa | Nel repository di riferimento | Dove |
| --- | --- | --- |
| Token in formato DTCG, build e controllo | sì | `tokens/` |
| Componenti React: Button, Input, Card, Grid, ComboBox, Table | sì, con storie | `src/ui/` |
| Componenti Dialogo e Notifica | no | da scrivere (passo 3) |
| Lingue e tema scuro | no | da scrivere (passo 4) |
| Pacchetto npm pubblicabile | no: `package.json` ha `"private": true` e non ha `exports` né `files` | da scrivere (passo 6) |
| Controllo automatico dei contrasti | no: il capitolo 2 lo tratta come proprietà dei token, ma nessuno script lo verifica | da scegliere (passo 2) |
| Lint del codice TypeScript e formattazione | no: c'è il controllo di tipi `tsc` e il lint CSS | da scegliere (passo 1) |
| Test di interazione con `play` | no: l'addon di Vitest non è installato (capitolo 9) | da aggiungere quando serve |
| Test visivi | no (capitolo 14) | da aggiungere quando serve |
| Pipeline di integrazione continua | no: non c'è nessun file di workflow | da scrivere (passo 5) |
| Istruzioni per l'AI | sì, `CLAUDE.md` in radice; la versione completa è nel capitolo 13 | radice |

## Passo 1: il repository

Crea la cartella, inizializza Git e installa le dipendenze. Il repository di riferimento usa un solo `package.json` per tutti i pezzi: è la scelta più semplice finché il sistema è uno solo.

```powershell
mkdir mio-design-system
cd mio-design-system
git init
```

La struttura di riferimento è questa:

![Le cartelle del repository di riferimento: CLAUDE.md, tokens, components, src, docs, example-app, styles e .storybook](images/b02-struttura-repository.svg)

- `tokens/`: il file dei token e gli script che generano il CSS, i tipi e il tema di Tailwind;
- `components/`: per ogni componente, CSS, HTML di esempio e README;
- `src/`: i componenti React con le storie;
- `docs/`: le regole d'uso;
- `example-app/`: un'applicazione di prova, che importa solo da `src/`;
- `styles/`: il punto di ingresso di Tailwind e il controllo delle classi;
- `.storybook/`: la configurazione del catalogo.

Il `package.json` del repository di riferimento ha TypeScript, Vite, React, Tailwind e Storybook come dipendenze di sviluppo. Il file `tsconfig.json` controlla i file dei token, i componenti, le storie e l'applicazione di prova. Il `.gitignore` esclude `node_modules/`, `dist/`, `dist-app/` e `storybook-static/`: copiali così come sono.

Il `package.json` di riferimento non configura un linter né un formattatore per il codice TypeScript. Se li vuoi, sono dipendenze in più: chiedile prima di aggiungerle, come vuole la regola 7 di `CLAUDE.md`.

Poi installa e verifica che il progetto parta:

```powershell
npm install
npm run typecheck
```

Infine scrivi il primo `CLAUDE.md`, ancora quasi vuoto: una riga per la cartella dei token, una per i componenti, una che dice di usare solo i token. Le regole complete arrivano dopo, nel passo 5 (capitolo 13).

Riferimenti: [capitolo 6](06-dai-token-al-codice.md) per la struttura e la build, [capitolo 8](08-componenti-react.md) per TypeScript e la cartella dei componenti.

## Passo 2: i token

### Scegli i valori

Il primo lavoro non è di codice. Scegli colori, font, spaziature e raggi, e decidi come si chiamano i ruoli: non "blu" ma `action.primary`. Il capitolo 2 spiega perché i nomi contano più dei valori. Il file di riferimento ha cinque scale di spaziatura (da `xs` a `xl`), due raggi (`sm`, `md`) e i font come famiglie, dimensioni, pesi e altezze di riga.

### Scrivi `tokens.json` in formato DTCG

Il file sta in `tokens/tokens.json` e segue lo standard DTCG. Ogni token ha un `$value` e un `$type`. I colori si scrivono come oggetti con `colorSpace`, `components` e `hex`, e i due devono corrispondere: il controllo ne segnala la differenza.

```json
{
  "color": {
    "brand": {
      "600": {
        "$value": {
          "colorSpace": "srgb",
          "components": [0.121569, 0.435294, 0.470588],
          "hex": "#1f6f78"
        },
        "$type": "color"
      }
    }
  }
}
```

I primitivi stanno nei gruppi `color`, `space`, `radius` e `typography`. I semantici stanno in `semantic` e assegnano un ruolo a un primitivo, con un riferimento tra graffe:

```json
"semantic": {
  "color": {
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$type": "color",
        "$description": "Sfondo dell'azione principale della schermata. Uno per schermata."
      }
    }
  }
}
```

Ogni ruolo semantico deve avere la sua `$description`: il controllo la richiede. Il repository ha anche i gruppi `layout` (larghezze e altezze di layout) e `target` (altezza minima dei controlli toccabili, 2,75 rem, cioè 44 px).

Il formato, tipo per tipo, è spiegato nell'[appendice A](appendice-a-dtcg.md). Il capitolo 2 spiega la scelta dei due livelli, primitivi e semantici.

### Valida, genera, controlla

Tre comandi, da eseguire in quest'ordine dalla cartella del design system:

```powershell
npm run validate:tokens
npm run build:tokens
npm run check:tokens
```

- `validate:tokens` controlla il file prima della build: tipi ammessi, riferimenti che esistono, colori coerenti, nomi CSS non duplicati.
- `build:tokens` valida, poi scrive `tokens/tokens.css`, `tokens/tokens.ts` e `tokens/theme.css`.
- `check:tokens` valida, verifica che i file generati siano aggiornati (`build --check`) e che i componenti usino solo variabili che esistono (`usage.mjs`).

![La catena dei token: il file validato, costruito e controllato; sotto, i controlli che girano dentro npm run check](images/b03-pipeline-token-e-controlli.svg)

I file generati non si modificano a mano. Se un controllo fallisce, correggi `tokens.json` o il componente, mai il file generato.

### Il contrasto

Nel repository di riferimento il contrasto non è verificato da uno script: il controllo è manuale. Prima di andare avanti, verifica con uno strumento di tua scelta il rapporto tra testo e sfondo di ogni coppia di ruoli che vanno insieme, sia nel tema chiaro sia, quando ci sarà, in quello scuro. Se vuoi che il controllo sia automatico, è un controllo nuovo da aggiungere allo script di validazione, e va deciso prima.

Riferimenti: [capitolo 2](02-token-di-design.md) per primitivi, semantici e contrasto; [capitolo 6](06-dai-token-al-codice.md) per la build, i riferimenti e i file generati; [capitolo 7](07-tailwind-css.md) per il tema di Tailwind.

## Passo 3: i componenti

### L'ordine

Costruisci un componente alla volta, nell'ordine che segue: ogni componente usa quelli prima di lui.

![Gli otto componenti in ordine. Verdi: presenti nel repository di riferimento, con il capitolo che li spiega. Tratteggiati: Dialogo e Notifica, da scrivere](images/b04-ordine-componenti.svg)

Ci si ferma quando si ha l'insieme minimo per costruire una prima applicazione. Per la maggior parte dei progetti sono pulsante, campo, card, griglia e combo box. La tabella serve solo se l'applicazione mostra dati. Dialogo e notifica non hanno un capitolo: si scrivono con lo stesso schema degli altri.

### Per ogni componente

Ogni componente ha quattro parti:

1. **Il CSS e l'esempio HTML** in `components/<nome>/`: un `README.md` che dice quali varianti e stati esistono, il file `.css` che usa solo variabili di `tokens.css`, e un `.html` che le mostra tutte.
2. **Il componente React** in `src/ui/<Nome>.tsx`: le varianti sono tipi (una stringa non valida non compila), gli argomenti sono proprietà tipizzate, e chi usa l'icona senza testo deve passare un `aria-label`.
3. **Le storie** in `src/ui/<Nome>.stories.tsx`: una per variante e per stato, più i casi difficili (testo lungo, nessun dato, stato di errore). Una variante senza storia non è finita.
4. **L'esportazione** in `src/index.ts`, che è il solo punto da cui le applicazioni importano.

Le varianti si concordano prima di scriverle. Le regole 3 e 10 di `CLAUDE.md` dicono di non aggiungere varianti né proprietà senza chiedere.

Il pulsante di riferimento ha tre varianti (`primary`, `secondary`, `danger`) e gli stati `default`, `hover`, `focus-visible` e `disabled`. Il focus visibile non si rimuove mai.

Per verificare un componente:

```powershell
npm run typecheck
npm run storybook
```

`typecheck` controlla anche le storie: una storia con una variante inesistente non compila. `storybook` apre il catalogo su `http://localhost:6006`, dove si prova la tastiera a mano e si controlla il pannello Accessibility, che deve restare senza violazioni.

Riferimenti: [capitolo 3](03-componenti-base.md) per pulsante, campo e card; [capitolo 4](04-componenti-avanzati.md) per griglia, combo box e tabella; [capitolo 8](08-componenti-react.md) per i tipi e i componenti React; [capitolo 9](09-storybook.md) per le storie e il catalogo.

## Passo 4: lingue e temi

Questo passo viene dopo i componenti, perché le lingue e i temi toccano ogni componente. Nel repository di riferimento non esistono ancora né le lingue né il tema scuro: sono da costruire.

![Ogni lingua va controllata in ogni tema. Le celle tratteggiate sono il tema scuro, da creare nei token](images/b05-lingue-e-temi-in-storybook.svg)

- **Testi predefiniti.** I messaggi dei componenti (per esempio il testo del pulsante di chiusura) stanno in un file per lingua, non nei componenti. Il capitolo 10 spiega come si scrivono, i plurali e le date.
- **Tema scuro.** Il tema è un insieme di token semantici con valori diversi: i componenti non cambiano. Il capitolo 11 spiega come si aggiunge un secondo tema senza copiare i componenti, e come si gestiscono più marchi.
- **Verifica.** Apri in Storybook ogni storia in ogni combinazione lingua-tema, e controlla che il contrasto e il focus reggano.

Le lingue e i temi sono scelte tue, decise nelle "decisioni da prendere" in apertura.

## Passo 5: regole e controlli

### Il `CLAUDE.md` completo

Il file di istruzioni per l'AI è in radice. Le regole d'uso dettagliate stanno in `docs/regole-d-uso.md`, e il `CLAUDE.md` le ripete in forma sintetica. Quando il sistema è completo, il `CLAUDE.md` va distribuito insieme al pacchetto (passo 7). La versione completa, con gli esempi di cosa fare e cosa non fare, è nel capitolo 13, ancora da pubblicare nel libro.

### I controlli

Il repository di riferimento ha questi controlli, tutti con un comando nel `package.json`:

| Comando | Che cosa controlla |
| --- | --- |
| `npm run check:tokens` | token validi, file generati aggiornati, variabili esistenti |
| `npm run lint:css` | le classi Tailwind esistono nel tema, nessun valore arbitrario |
| `npm run typecheck` | tipi dei componenti, delle storie e dell'applicazione di prova |
| `npm run build:app` | l'applicazione di prova compila |
| `npm run build:storybook` | il catalogo si costruisce |

`npm run check` esegue tutti questi controlli in sequenza. Usalo prima di ogni modifica e prima di ogni pubblicazione.

![Il comando check come sequenza di controlli: token, classi, tipi, applicazione e catalogo](images/b03-pipeline-token-e-controlli.svg)

Due cose che il controllo non fa. Non esegue le funzioni `play` delle storie: si aprono una per una nel catalogo, oppure si aggiunge l'addon di Vitest (capitolo 9). Non verifica l'aspetto visivo: è il quarto livello del capitolo 9 e il tema del capitolo 14, con la lista di verifica manuale.

### La pipeline di integrazione

Il repository di riferimento non ha un file di workflow. Una pipeline minima esegue, in un ambiente pulito, questi due comandi:

```powershell
npm ci
npm run check
```

Se la pipeline usa un servizio di integrazione continua, la scelta è tua; i comandi restano gli stessi.

Riferimenti: [capitolo 6](06-dai-token-al-codice.md) per i controlli sui token; [capitolo 7](07-tailwind-css.md) per `lint:css`; [capitolo 9](09-storybook.md) per il catalogo e i test; capitolo 14, ancora da pubblicare, per i test visivi e la lista di verifica.

## Passo 6: pubblicare

### Il pacchetto

Nel repository di riferimento il pacchetto non è pubblicabile così com'è. Il `package.json` ha `"private": true`, e non dichiara quali file esporre. Per pubblicare servono queste scelte, da fare nell'ordine:

1. **Che cosa esporre.** Il pacchetto può contenere i file generati, i componenti React in TypeScript, il CSS dei componenti e le regole. Va deciso se si pubblicano i sorgenti TypeScript o una build già compilata: nel repository di riferimento non c'è una build della libreria, c'è solo quella dell'applicazione di prova e del catalogo. Una build della libreria richiede uno strumento in più, da chiedere prima.
2. **Il campo `files` e il campo `exports`**, che dicono che cosa entra nel pacchetto e come si importa. Il nome del pacchetto è una scelta tua: nel repository di riferimento il nome di lavoro è `design-system-capitolo-09`.
3. **La versione.** Il numero di versione e il registro delle modifiche sono argomento del capitolo 15 (evoluzione), che nel libro è ancora da pubblicare.

![Dalle sorgenti al pacchetto, e dal codice al catalogo Storybook, che è già pronto](images/b06-pacchetto-e-catalogo.svg)

### Il registro

Il pacchetto va su un registro privato dell'azienda o su uno pubblico. Il registro privato limita l'accesso al pacchetto a chi è dentro l'azienda; quello pubblico è accessibile a chiunque. È una decisione da prendere in apertura, prima di scrivere il passo 6, non una scelta tecnica.

### Il catalogo

Il catalogo si genera con un comando del repository di riferimento:

```powershell
npm run build:storybook
```

Il risultato sta in `storybook-static/`, un sito statico. Lo si pubblica su un servizio di hosting di file statici: la scelta del servizio è tua, e il catalogo è visibile a chiunque abbia il suo indirizzo.

Riferimenti: [capitolo 9](09-storybook.md) per il catalogo; capitolo 15, ancora da pubblicare, per versioni e registro delle modifiche.

## Passo 7: usarlo in una nuova applicazione

- **Installare il pacchetto** e importare il tema e i componenti. Nel repository di riferimento l'applicazione di prova fa già così: importa i componenti da `src/` e il tema da `tokens/theme.css` tramite il CSS di ingresso di Tailwind. Nel pacchetto pubblicato, l'import ha il nome che hai scelto nel passo 6.
- **Portare le istruzioni per l'AI.** Il `CLAUDE.md` del pacchetto va copiato nella radice della nuova applicazione. Senza, l'assistente non legge le regole.
- **Un modello di progetto pronto da copiare.** L'applicazione di prova del repository (`design-system/capitolo-09/example-app/`) è il modello: una pagina, componenti dal pacchetto, nessun colore fisso. Copiala come punto di partenza.
- **La prima schermata generata dall'AI.** Chiedi una schermata con un prompt che cita il sistema, come negli esempi del repository (`ai/prompt-di-esempio.md`). Il capitolo 12, sulle schermate enterprise (form lunghi, tabelle con molti dati, stati di caricamento, vuoto ed errore), è ancora da pubblicare nel libro.

Riferimenti: [capitolo 8](08-componenti-react.md) per l'applicazione di esempio; capitolo 12 per le schermate complesse.

## Mantenerlo nel tempo

Un design system cambia dopo il primo rilascio. Tre cose da decidere presto:

- **Aggiornare le applicazioni.** Ogni applicazione usa una versione del pacchetto. Un aggiornamento non deve rompere i componenti esistenti: il capitolo 15 tratta l'evoluzione del sistema senza rompere ciò che esiste.
- **Chi decide che cosa entra.** Una richiesta passa da una proposta, e una proposta da una decisione: un nuovo componente o una variante nuova si chiede prima. Le regole d'uso in `docs/regole-d-uso.md` hanno già una sezione "Come cambiare il design system".
- **I segnali che il sistema non viene usato.** Le applicazioni che ricreano pulsanti con `div` stilizzati, o che scrivono colori fissi, dicono che il sistema è incompleto o difficile da trovare. Il rimedio è aggiungere il pezzo mancante, non tollerare la deviazione.

## Lista di controllo finale

Da spuntare, in ordine:

- [ ] Decisioni prese: nome, marchio, lingue, temi, applicazioni, registro.
- [ ] Repository creato, `npm install` e `npm run typecheck` funzionano.
- [ ] `tokens.json` scritto in formato DTCG, con una `$description` per ogni ruolo semantico.
- [ ] `npm run validate:tokens`, `npm run build:tokens` e `npm run check:tokens` passano.
- [ ] Contrasto verificato per le coppie di ruoli che vanno insieme.
- [ ] Componenti dell'insieme minimo: tipi, stati, README, CSS, storie.
- [ ] Storybook apre tutte le storie; il pannello Accessibility non segnala violazioni.
- [ ] Lingue e temi, se previsti, verificati in ogni combinazione.
- [ ] `CLAUDE.md` completo, copiato nel pacchetto.
- [ ] `npm run check` passa.
- [ ] Pacchetto con `files`, `exports` e versione; registro scelto.
- [ ] `npm run build:storybook` produce il catalogo, pubblicato.
- [ ] Prima applicazione che installa il pacchetto e genera una schermata.
