<!--
Livello: base
Dipendenze: nessuna
Stato: bozza del 24/12/2026 alle ore 19:50, da rivedere
-->
# Capitolo 1: perché un design system aiuta l'AI

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: base.** Alla fine del capitolo saprai spiegare perché un assistente AI produce interfacce generiche e quali tre parti di un design system gli danno il contesto che manca.

Chiedi a un assistente AI: "Fammi una pagina di login". Otterrai quasi certamente una pagina funzionante, con un campo email, un campo password, un bottone e un link "Password dimenticata?". Ma il blu del bottone è quello del framework più diffuso, non quello del tuo prodotto. Il raggio degli angoli è diverso da quello degli altri bottoni, il font è quello che il modello preferisce e non il tuo, e magari il contorno del focus da tastiera è stato tolto con `outline: none` perché "più pulito".

Non è un difetto dell'assistente. È il risultato che ci si aspetta quando non gli dai nessuna informazione sul tuo prodotto. Ha fatto una scelta media, cioè generica.

Questo capitolo mostra il problema, e perché un design system è la soluzione.

## Prima di iniziare

Per seguire il libro ti servono:

- un editor di testo, ad esempio Visual Studio Code;
- un browser moderno, per aprire le pagine di esempio;
- Node.js 22.18 o successiva (una versione LTS va bene), che serve dal capitolo 6 per la build dei token e poi con l'applicazione di esempio;
- una conoscenza di base di HTML e CSS. JavaScript e TypeScript servono dal capitolo 6, React dal capitolo 8, e il libro spiega quanto basta.

Per questo capitolo non devi installare nulla. Basta il browser.

Browser, standard e strumenti cambiano più in fretta di un libro. Dove un'affermazione dipende da una versione (il supporto di una funzione nei browser, il comportamento di uno strumento) la trovi con la forma "(verificato a dicembre 2026 su …)" e la fonte o la versione provata. Vuol dire che a quella data la cosa era vera così: se leggi molto dopo, ricontrolla la fonte prima di contarci.

## Il problema: codice generico, interfacce incoerenti

Quando lavori con un assistente AI su più schermate, succede spesso questo:

- ogni pagina usa un blu leggermente diverso;
- lo spazio tra gli elementi cambia da una schermata all'altra;
- ci sono tre modi diversi di scrivere un pulsante "Salva";
- alcuni pulsanti hanno il focus visibile, altri no.

Ogni singola modifica sembra ragionevole. Il risultato complessivo non lo è. Il prodotto sembra costruito da persone diverse che non si sono mai parlate, perché in pratica è così: ogni richiesta è stata trattata come un foglio bianco.

Il problema cresce con il tempo. Più codice generi, più valori sparsi trovi nel progetto, e più diventa costoso correggerli uno per uno.

![Confronto tra quattro pulsanti senza regole, con colori, forme e font diversi, e quattro pulsanti coerenti che usano gli stessi token](images/01-01-senza-vs-con-regole.svg)

*Figura 1.1: a sinistra, pulsanti generati senza indicazioni. A destra, pulsanti che usano gli stessi token e componenti.*

## Perché l'AI non indovina il tuo stile

Un modello linguistico ha imparato da enormi quantità di codice pubblico. Quel codice è vario: ci sono siti aziendali, template, tutorial, esempi scritti in fretta. Quando non riceve indicazioni, il modello produce la combinazione più probabile, non quella giusta per te.

Questo non significa che l'AI sia inutile per l'interfaccia. Significa che le informazioni sul tuo stile devono stare da qualche parte che l'AI può leggere. Se non le scrivi, non può usarle.

## Che cos'è un design system

Un design system è l'insieme di regole e componenti che definiscono come si costruisce un'interfaccia. Questo libro ne considera tre parti:

1. **Token di design**: i valori base, come colori, spaziature, font e raggi. Sono dati, non codice. Li presenta il capitolo 2.
2. **Componenti**: elementi riutilizzabili come bottoni, campi e card, con varianti e stati documentati. Li presenta il capitolo 3.
3. **Regole d'uso**: cosa fare, cosa non fare e come usare token e componenti. Crescono capitolo dopo capitolo dentro `CLAUDE.md`; il capitolo 16 le riordina e spiega come scriverle in forma leggibile dall'AI.

![Tre blocchi collegati: token, componenti e regole d'uso, con il capitolo in cui vengono trattati](images/01-02-tre-parti-design-system.svg)

*Figura 1.2: le tre parti di un design system e i capitoli che le trattano.*

Non serve che il design system sia completo per iniziare. Un sistema piccolo e chiaro, tenuto aggiornato, funziona meglio di uno grande e ambiguo, e cresce insieme al prodotto.

Il principio che il libro segue dall'inizio alla fine è uno: il design system deve essere leggibile sia da una persona sia da un assistente AI. Per questo:

- i valori sono in file semplici (JSON, Markdown, CSS), non in un database o in un tool proprietario;
- ogni regola ha un motivo e un esempio;
- i componenti hanno una documentazione accanto al codice.

Se un file è chiaro per un collega, probabilmente è chiaro anche per l'AI.

## Cosa cambia con le regole

Confronta due richieste.

**Senza regole:**

> Fammi una pagina di login.

**Con regole:**

> Fammi una pagina di login. Usa il componente `button` di `design-system/capitolo-01/components/button` con la variante `primary` per l'invio. Non usare colori o font fuori dai token in `design-system/capitolo-01/tokens/`. Il focus da tastiera deve restare visibile.

Nella seconda richiesta l'AI ha tre riferimenti precisi: un componente da riusare, una variante da usare, un insieme di valori da rispettare. Il risultato è più vicino al tuo prodotto, e le differenze rispetto alle altre schermate diventano più rare e più facili da notare.

Riscrivere queste indicazioni a ogni richiesta, però, è scomodo e prima o poi ne dimentichi una. Per questo si scrivono una volta sola in un file che l'assistente legge prima di lavorare: in questo libro è `CLAUDE.md`, nella radice del repository.

**Claude Code o Codex.** Gli esempi del libro usano Claude Code, l'assistente di Anthropic, che legge `CLAUDE.md`. Se lavori con Codex, l'assistente per il codice di OpenAI che si usa anche da ChatGPT, il metodo è lo stesso: cambiano solo i nomi dei file. Codex legge `AGENTS.md` dove Claude Code legge `CLAUDE.md`, con lo stesso contenuto, nella stessa posizione. Ogni volta che il libro dice `CLAUDE.md`, con Codex leggi `AGENTS.md`. La tabella completa delle corrispondenze è nel capitolo 16, nella sezione "Se usi Codex". Altri strumenti hanno file equivalenti, come le regole di progetto dell'editor: il contenuto e il ragionamento non cambiano.

![Flusso in quattro passi: la richiesta, la lettura di CLAUDE.md, l'uso di token e componenti, il codice coerente con il prodotto](images/01-03-flusso-richiesta-ai.svg)

*Figura 1.3: con le regole, la richiesta passa da CLAUDE.md e dai token prima di arrivare al codice.*

Nota che il design system non rende l'AI più intelligente. Le dà contesto. È la stessa differenza che c'è tra un collega nuovo che non ha mai visto il progetto e uno che lo conosce.

### Codice prima e dopo

Ecco come cambia lo stesso pulsante. Prima, come lo genera spesso un assistente senza indicazioni:

```html
<button style="background:#3b82f6;color:white;padding:10px 20px;border-radius:9999px;font-family:Inter,sans-serif;outline:none" onclick="salva()">Salva</button>
```

È un `button`, quindi funziona da tastiera. Ma il colore, la forma e il font sono scelte del modello, e `outline: none` toglie il segno del focus: chi usa la tastiera non vede più dove si trova. Con un framework come Tailwind il problema è lo stesso, solo scritto con classi come `bg-blue-500 rounded-full`.

Dopo, con il componente e i token:

```html
<button class="button button--primary" type="button" onclick="salva()">Salva</button>
```

Nel secondo esempio non c'è nessun colore, font o spaziatura scritta a mano: quei valori arrivano dal componente, che a sua volta usa i token. Anche il focus visibile è definito nel componente, una volta per tutte, e nessuna schermata può dimenticarlo. Il design system non è solo estetica: porta con sé anche l'accessibilità di base. In Europa l'accessibilità non è solo una buona pratica: la direttiva (UE) 2019/882, l'European Accessibility Act, si applica dal 28 giugno 2025, con alcune scadenze più lunghe, ai prodotti e ai servizi elencati nel suo allegato. Per i contenuti digitali il riferimento tecnico è la norma europea EN 301 549. La versione citata in Gazzetta ufficiale, e quindi il riferimento legale, è la V3.2.1, che richiama le WCAG 2.1 livello AA ed è armonizzata per la direttiva (UE) 2016/2102 sui siti e le applicazioni del settore pubblico. ETSI ha pubblicato il 2 settembre 2026 la V4.1.1, allineata alle WCAG 2.2, ma la sua citazione in Gazzetta ufficiale è ancora attesa (verificato a dicembre 2026; gli indirizzi sono nell'Appendice D). Prima di contarci, controlla quale versione è in vigore.

## Il costo dell'incoerenza

Immagina che il colore del tuo brand cambi. Se i colori sono scritti a mano, devi trovare ogni occorrenza di `#1f6f78` in decine di file, cambiarla, e sperare di non averne persa una. Di solito ne manca qualcuna, e la pagina finisce con due colori che nessuno ricorda di aver scelto.

Con i token, ogni colore vive in un solo posto. Cambi i token del brand, e tutte le schermate che usano `var(--color-brand-600)` cambiano insieme, senza toccare né i componenti né le pagine.

Questo è il vantaggio concreto del design system: non è scrivere più in fretta, è poter cambiare una decisione in un punto solo. Vale per le persone, e vale ancora di più per l'AI, che genera codice in quantità e non ricorda le scelte fatte nelle schermate precedenti.

## Cosa il design system non fa

Un design system dà all'AI il contesto giusto, ma non garantisce che lo rispetti. L'assistente può ancora scrivere un colore a mano, inventare una variante o ignorare una regola, soprattutto in richieste lunghe.

Per questo le regole vanno sempre accompagnate da un controllo: rileggere il risultato con una checklist e, nel capitolo 17, aggiungere controlli automatici che segnalano i valori scritti fuori dai token. Il design system riduce gli errori e li rende facili da riconoscere. Non li elimina da solo.

## Da dove partire

Questo libro è per chiunque voglia costruire interfacce con l'AI: chi ha iniziato da poco a scrivere codice, chi sviluppa software ogni giorno e chi progetta sistemi e deve far rispettare le scelte a un team. Partono da punti molto diversi, ma arrivano allo stesso problema.

**Chi è agli inizi**, e magari costruisce soprattutto chiedendo il codice all'AI e provando il risultato (il cosiddetto *vibe coding*), ottiene qualcosa di visibile in pochi minuti. Ma ogni nuova richiesta può cambiare l'aspetto di ciò che già funziona, e senza un riferimento non sai dire se una schermata è "giusta" o solo diversa. Il design system è quel riferimento: ti permette di giudicare il risultato e di chiedere correzioni precise.

**Chi sviluppa già** (front-end, back-end o full stack) sa che la coerenza è un requisito di qualità, al pari di performance e sicurezza. Con l'AI il rischio è diverso: il modello genera in fretta e in modo locale. Ogni file può essere corretto preso da solo, mentre il sistema nel suo insieme diventa incoerente. Il design system è il vincolo che l'AI deve rispettare, con una differenza netta tra ciò che è riusabile e ciò che va inventato caso per caso.

**Chi progetta il sistema** (architetto, tech lead, product builder) ha una responsabilità in più: decidere le regole che il team e l'AI devono seguire. Il riquadro alla fine di questa sezione elenca le prime decisioni da prendere.

In tutti e tre i casi la sequenza è la stessa:

1. **Definisci i token**: colori, spaziature, font. Sono le fondamenta visive del prodotto.
2. **Crea i componenti base**: almeno pulsanti e campi, con le loro varianti.
3. **Scrivi le regole per l'AI**: un file come `CLAUDE.md` che dica cosa riusare e cosa evitare.
4. **Solo dopo, chiedi le funzionalità**: ogni schermata nuova parte da questi riferimenti.

Saltare i primi tre passi per arrivare subito alle funzionalità significa costruire su basi che cambiano. Correggere l'incoerenza dopo, schermata per schermata, costa molto di più che definirla all'inizio.

> **Per chi progetta il sistema: le prime decisioni**
>
> - **Chi è proprietario del design system.** Una persona o un piccolo team è responsabile di token e componenti, altrimenti ogni sviluppatore o assistente aggiunge una variante propria.
> - **Come si versiona.** Aggiungere un token o una variante non rompe nulla. Rinominarlo o rimuoverlo rompe le schermate che lo usano, e va trattato come tale.
> - **Quando un pattern diventa componente.** Una regola semplice: quando la stessa struttura compare in tre schermate con lo stesso comportamento.
> - **Cosa resta fuori.** Il design system copre aspetto e comportamento dell'interfaccia. La logica di business resta nel codice dell'applicazione.
>
> I capitoli 16 (le regole) e 18 (chi decide, come arriva una richiesta) riprendono queste decisioni.

## Cosa trovi nel repository

Il libro e il design system stanno nello stesso repository, `design-system-ai`. Non serve un repository separato: il design system è una cartella del progetto, e l'applicazione di esempio la usa.

> **Il repository è quello di fine libro.** Quando lo scarichi, il repository contiene già tutti i capitoli, tutte le versioni del design system (da `capitolo-01/` a `capitolo-15/`), il pacchetto e l'applicazione dell'Appendice C. Anche `CLAUDE.md` è quello finale: indica come versione attiva `design-system/capitolo-15/` e contiene regole che il libro spiega più avanti. Quando un capitolo dice che `CLAUDE.md` "ora indica" la sua versione, o mostra com'è fatto il repository "dopo questo capitolo", descrive lo stato a quel punto del libro. Per vedere quello stato, apri la cartella `design-system/capitolo-NN/` del capitolo: le versioni precedenti restano com'erano.

Qui sotto c'è la parte del repository che serve a questo capitolo.

### La parte del repository di questo capitolo

```text
design-system-ai/
├── README.md
├── CLAUDE.md                 # regole che l'assistente legge prima di scrivere codice
├── book/
│   ├── 01-perche-un-design-system.md
│   └── images/               # figure dei capitoli
├── example-app/              # rimando all'applicazione di esempio (dal capitolo 8)
├── design-system/
│   ├── README.md             # versioni del design system, una per capitolo
│   └── capitolo-01/          # versione completa alla fine del capitolo 1
│       ├── tokens/
│       │   ├── tokens.json   # fonte di verità: colori, spaziature, tipografia, raggi
│       │   └── tokens.css    # copia degli stessi valori come variabili CSS
│       ├── components/
│       │   └── button/       # primo componente: CSS, esempio HTML, documentazione
│       └── docs/
│           └── regole-d-uso.md  # regole d'uso e casi da evitare
└── ai/
    └── prompt-di-esempio.md  # prompt di esempio per l'assistente
```

L'albero mostra solo ciò che serve ora: il primo capitolo, la versione del design system con il primo componente e il rimando all'applicazione di esempio. Le altre cartelle del repository (le versioni successive del design system, `pacchetto/`, `applicazione/` e le altre) le presentano i capitoli che le usano.

Ogni cartella ha un ruolo preciso:

- `book/`: i capitoli in Markdown, nell'ordine di lettura.
- `design-system/capitolo-01/tokens/`: i valori base. La fonte di verità è `tokens.json`; `tokens.css` ne è una copia che il browser può usare direttamente. Per ora la copia è tenuta a mano, e le due versioni vanno cambiate insieme. Dal capitolo 6 la seconda si genera dalla prima con uno script, così non possono divergere.
- `design-system/capitolo-01/components/`: i componenti riutilizzabili, ciascuno nella sua cartella con la documentazione accanto al codice.
- `design-system/capitolo-01/docs/`: le regole d'uso, che il capitolo 16 riprende in forma leggibile dall'AI.
- `design-system/README.md`: il design system evolve con il libro. Ogni capitolo ha la sua versione completa in una cartella `capitolo-NN`, così puoi confrontare due capitoli e vedere cosa è cambiato. Le versioni successive arrivano con i capitoli che le introducono.
- `ai/`: prompt di esempio da usare con l'assistente.
- `CLAUDE.md`: le regole che l'assistente legge prima di lavorare su questo repository.
- `example-app/`: un rimando all'applicazione di esempio. Dal capitolo 8 l'applicazione sta dentro ogni versione del design system, in `design-system/capitolo-NN/example-app/`.

## Glossario

Alcuni termini ricorreranno in tutto il libro:

- **Token**: un valore di design dato per nome, come `color-brand-600`, `color-focus` o `space-md`. Il nome può indicare un gradino di una scala (`brand-600`, `space-md`) o un ruolo (`focus`); il capitolo 2 spiega perché conviene distinguere i due tipi.
- **Componente**: un elemento d'interfaccia riutilizzabile, come un pulsante, con il suo aspetto e comportamento.
- **Variante**: una versione di un componente con un aspetto o uno scopo diverso, come `primary` o `danger` per il pulsante.
- **Stato**: la condizione di un elemento in un dato momento, come *hover*, *focus*, *disabilitato*.
- **Fonte di verità**: il file in cui un valore è definito in modo autorevole. Tutto il resto lo copia o lo usa.
- **Focus visibile**: l'indicazione grafica che mostra quale elemento è selezionato con la tastiera. Non va mai rimossa.
- **Regola d'uso**: un'indicazione su come usare il design system, con un motivo e un esempio.
- **CLAUDE.md**: il file di istruzioni che Claude Code legge prima di lavorare su un repository. Altri strumenti usano file equivalenti con nomi diversi.
- **AGENTS.md**: il file di istruzioni di Codex, l'equivalente di `CLAUDE.md`. Stesso contenuto, stessa posizione.

## Prova subito

Puoi vedere il design system in azione senza installare nulla.

1. Apri `design-system/capitolo-01/components/button/button.html` nel browser. Vedrai tutte le varianti del pulsante e i loro stati.
2. Apri `design-system/capitolo-01/tokens/tokens.css` con l'editor e cambia `--color-brand-600` da `#1f6f78` a `#7c3aed` (un viola). Modifichi il CSS e non il JSON solo perché è il file che il browser legge: è una prova, e alla fine la annulli.
3. Ricarica la pagina. Il pulsante `primary` diventa viola, senza che tu tocchi il componente.
4. Passa il mouse sul pulsante: l'hover resta del colore originale, perché usa un token separato, `--color-brand-700`. Ecco che cosa voleva dire "cambi i token del brand": un colore di marca è fatto di più token, e vanno modificati insieme. Il capitolo 2 mostra come organizzarli perché sia facile farlo.
5. Rimetti il valore originale prima di passare oltre, così `tokens.css` torna uguale a `tokens.json`.

## Riepilogo

- Senza informazioni sul tuo stile, l'AI produce codice generico.
- Il problema cresce con ogni schermata generata, e senza token cambiare una decisione costa sempre di più.
- Un design system fornisce all'AI token, componenti e regole da riusare.
- Il design system viene prima delle funzionalità: token, componenti, regole, poi il resto.
- Le regole devono essere scritte in file che l'AI può leggere, non solo in una chat.
- Le regole riducono gli errori, ma il risultato va sempre controllato.

Il prossimo capitolo definisce i token di design: colori, spaziature e tipografia come dati.

## Errori comuni

Chi lavora con un assistente AI per la prima volta tende a ripetere alcuni errori. Eccoli, con la correzione.

- **Accettare la prima versione senza rileggerla.** Il risultato sembra finito perché funziona. Controlla almeno colori, font, stati e focus con la checklist del capitolo 17.
- **Chiedere "rendilo più bello" senza riferimenti.** Senza regole, "più bello" significa una cosa diversa a ogni richiesta. Indica il componente e la variante da usare.
- **Tenere lo stile solo nella chat.** Le regole spiegate in una conversazione non arrivano nella successiva: una nuova sessione riparte da zero. Scrivile in `CLAUDE.md`, dove restano per ogni sessione.
- **Ricreare un componente invece di riusarlo.** Ogni copia è un punto in cui lo stile può divergere. Se il componente esiste, usalo.
- **Cambiare un token a metà progetto senza controllare dove è usato.** Il cambio si propaga a tutta l'interfaccia. Prima verifica l'impatto, poi modifica.

## Verifica

Prima di passare al capitolo 2, sai rispondere a queste domande?

- Perché un design system aiuta un'AI che non conosce il tuo prodotto?
- Qual è la differenza tra un token e un componente?
- Quale file è la fonte di verità dei colori in questo repository, e quale ne è una copia?
- Perché le regole vanno in un file e non in una chat?
- Che cosa il design system non può garantire da solo?

## Esercizio

Prendi una schermata che hai generato con un assistente AI di recente. Annota:

1. quanti colori diversi usa;
2. quante dimensioni di font diverse;
3. se i pulsanti hanno tutti lo stesso aspetto;
4. se il focus da tastiera è visibile.

Non serve correggere nulla ancora. Le tue risposte sono la misura del problema, e i prossimi capitoli la riducono.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *Direttiva (UE) 2019/882, European Accessibility Act* (Unione europea, 2019), `https://eur-lex.europa.eu/eli/dir/2019/882/oj`.
- *Web Content Accessibility Guidelines (WCAG) 2.1* (W3C, 2018), `https://www.w3.org/TR/WCAG21/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *EN 301 549 V3.2.1* (ETSI, CEN e CENELEC, 2021), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`.
- *EN 301 549 V4.1.1* (ETSI, CEN e CENELEC, 2026), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`.
- *OpenAI Codex, `AGENTS.md`* (OpenAI), `https://learn.chatgpt.com/docs/agent-configuration/agents-md`.
