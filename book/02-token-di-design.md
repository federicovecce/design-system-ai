<!--
Livello: base
Dipendenze: capitolo 1
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 2: token di design

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: base.** Alla fine del capitolo saprai definire i token in formato DTCG, distinguere primitivi e semantici, dare loro un nome e controllare il contrasto delle coppie di colori.

Il capitolo 1 ha detto che colori, spaziature e font devono essere dati, non valori sparsi nel codice. Questo capitolo li definisce: come si scrivono, come si chiamano e come si organizzano, in modo che un cambio di brand si faccia in un punto solo.

## Che cos'è un token

Un token è un valore di design con un nome. Il nome è quello che leggono le persone, i componenti e l'AI; il valore è quello che cambia quando il brand cambia.

Nel file `design-system/capitolo-02/tokens/tokens.json` ogni token ha un valore e un tipo, scritti secondo uno standard: il formato del Design Tokens Community Group, descritto nella prossima sezione. Ecco un colore:

```json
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
```

Nel CSS, lo stesso token è una variabile:

```css
--color-brand-600: #1f6f78;
```

## Lo standard: il formato DTCG

### Che cos'è

Il Design Tokens Community Group (DTCG) è un gruppo di lavoro aperto, ospitato dal W3C, che riunisce persone dei principali strumenti di design e sviluppo. Il suo compito è definire un formato comune per scrivere i token in un file JSON. La prima versione stabile della specifica è la 2025.10, ed è quella che usa il libro.

Una precisazione: un Community Group del W3C non produce standard ufficiali del W3C, come lo sono HTML o CSS. La specifica DTCG è un accordo tra chi costruisce gli strumenti. È però l'unico formato comune per i token, ed è quello verso cui gli strumenti stanno convergendo.

### Cosa definisce

La specifica fissa poche regole, tutte visibili nel `tokens.json` del repository:

- **Token e gruppi.** Un token è un oggetto con `$value`. Un oggetto senza `$value` è un gruppo, che serve a organizzare i nomi: `color` → `brand` → `600`.
- **Il simbolo `$`.** Le proprietà della specifica iniziano con `$` (`$value`, `$type`, `$description`), così non si confondono con i nomi dei token.
- **Tipi espliciti.** `$type` dice che cosa è il valore: `color`, `dimension`, `fontFamily`, `fontWeight`, `number` e altri ancora, come `duration` o `shadow`.
- **Valori strutturati.** Un colore è un oggetto con lo spazio colore (`colorSpace`), i componenti numerici e, facoltativo, l'`hex`. Una dimensione ha un numero e un'unità: `{ "value": 16, "unit": "px" }`. Una famiglia di font è un elenco di nomi; un peso è un numero, come `500`.
- **Riferimenti.** Un token può puntare a un altro con il suo percorso tra parentesi graffe: `"{color.brand.600}"`. È così che si scrivono i token semantici.
- **Descrizioni.** `$description` spiega a cosa serve un token. Per l'AI, come mostra il resto del capitolo, è la parte più utile.

Lo standard ha molti tipi e regole che questo capitolo usa solo in parte. Per ciascuno, con esempi e gli errori più comuni, c'è l'[Appendice A: lo standard DTCG](appendice-a-dtcg.md).

### Perché usarlo

Si potrebbe inventare un formato proprio, più corto. Ci sono quattro buoni motivi per non farlo.

1. **Non devi spiegare il formato a nessuno.** Uno strumento o un collega che conosce la specifica legge il file senza istruzioni. Lo stesso vale per l'AI: la specifica è pubblica e documentata, quindi il modello ne conosce la struttura e la rispetta quando aggiunge un token.
2. **I tipi permettono controlli.** Se un token dice `"$type": "color"`, uno script può verificare che il valore sia davvero un colore, e che ogni riferimento punti a un token esistente. Con un formato libero ogni controllo va scritto da zero. Il capitolo 6 usa proprio questi tipi.
3. **Un file, più destinazioni.** Strumenti di trasformazione come Style Dictionary o Terrazzo leggono il formato DTCG e generano CSS, codice per app iOS e Android, o variabili per gli strumenti di design. Il file dei token resta la fonte di verità, e le copie si generano invece di scriverle a mano.
4. **Il formato non scade.** Quando cambi strumento, i token restano validi. Un formato inventato per un progetto va migrato ogni volta.

### Cosa costa

Lo standard ha anche un prezzo, ed è giusto vederlo.

- **È lungo.** Un colore occupa una decina di righe invece di una. Il file è meno comodo da leggere a colpo d'occhio di un elenco di variabili CSS.
- **Non si scrive a memoria.** I `components` di un colore sono i valori di rosso, verde e blu divisi per 255. Nessuno li calcola a mente: più avanti trovi come ricavarli.
- **L'`hex` è una seconda copia.** Resta perché è leggibile e quasi tutti gli strumenti lo capiscono, ma deve corrispondere ai `components`. Il controllo del capitolo 6 verificherà anche questo.
- **Il supporto è ancora in corso.** Gli strumenti adottano le novità della versione 2025.10, come i colori a oggetto, una versione alla volta. Prima di scegliere uno strumento di trasformazione, controlla quale versione della specifica legge.

Perché accettarlo, allora, in un libro che nel capitolo 1 chiedeva file semplici? Perché "semplice" non vuol dire "corto". Un formato noto, con tipi espliciti e descrizioni, è più facile da capire per una persona nuova e per l'AI di un formato breve che solo tu conosci. La lunghezza è un costo di scrittura; il formato inventato è un costo di comprensione, che si paga ogni volta che qualcuno legge il file.

### Come si scrive un colore

Per aggiungere un colore conviene partire dall'hex e ricavare i `components`. Apri la console del browser (F12, scheda Console) e incolla questa riga, con il tuo colore al posto di `16a34a`:

```js
"16a34a".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
```

Il risultato, `[0.086275, 0.639216, 0.290196]`, va nel campo `components`, e l'hex nel campo `hex`. Se lavori con un assistente AI, puoi anche chiedergli di aggiungere il token: conosce la specifica e fa il calcolo. Controlla però che l'hex sia quello che hai chiesto.

## Due livelli di token: primitivi e semantici

Per i colori il sistema ha due livelli di token.

| Livello | Esempio | Domanda a cui risponde | Chi lo usa |
|---|---|---|---|
| **Primitivo** | `color.brand.600` = `#1f6f78` | Quale colore è? | Solo i token semantici |
| **Semantico** | `semantic.color.action.primary` → `color.brand.600` | A cosa serve? | Componenti e pagine |

*Tabella 2.1: i due livelli dei token di colore.*

Il semantico punta a un primitivo. Il componente `button` non sa che `action.primary` è verde petrolio: sa solo che è il colore dell'azione principale.

Questo separa due cose che cambiano per motivi diversi:

- Se il brand cambia colore, modifichi il primitivo. Tutti i ruoli che puntano a quel valore cambiano insieme, e i componenti non si toccano.
- Se cambia il ruolo di un colore (ad esempio l'azione principale passa dal colore del brand a un colore più scuro), modifichi il semantico. Il primitivo resta com'è.

Lo stesso meccanismo rende possibile un tema scuro: ne parlano le domande frequenti.

### E le spaziature, i raggi e i font?

Spaziature, raggi e tipografia hanno un solo livello: il componente usa direttamente `--space-md`, `--radius-md` o `--font-size-md`. È una scelta voluta. Per un colore la domanda "a cosa serve?" ha risposte molto diverse (azione, testo, bordo, errore), e il valore cambia spesso con il brand. Una spaziatura `md` invece vuol dire già "lo spazio medio", e un cambio di brand raramente la tocca.

Un livello semantico anche per le spaziature (per esempio `space.inset.button`) diventa utile quando il sistema cresce e più componenti devono cambiare insieme. Per ora aggiungerebbe nomi senza aggiungere significato. La regola del sistema è quindi: **per i colori, i componenti usano solo i semantici; per tutto il resto, usano i token di scala.**

Nel repository, `tokens.json` ha due parti: i primitivi, in `color`, `space`, `radius` e `typography`, e i semantici dei colori, in `semantic.color`. I semantici sono tutti riferimenti, per esempio `"{color.brand.600}"`, e ognuno ha una `$description` che dice dove si usa.

![Tre blocchi collegati da frecce: primitivi, semantici e componenti. I primitivi dicono quale colore è, i semantici a cosa serve, i componenti usano i semantici per i colori](images/02-01-due-livelli-token.svg)

*Figura 2.1: i due livelli di token e chi li usa. Le frecce seguono il percorso del valore: dal primitivo al semantico, dal semantico al componente.*

### Dal file al pulsante: il percorso di un colore

Un colore attraversa quattro passi prima di apparire su una pagina. Seguiamolo per l'azione principale del pulsante.

1. **`tokens.json`**: `color.brand.600` contiene il colore `#1f6f78`, scritto come oggetto secondo la specifica. `semantic.color.action.primary` contiene il riferimento `{color.brand.600}`.
2. **`tokens.css`**: `--color-brand-600: #1f6f78;` e `--color-action-primary: var(--color-brand-600);`.
3. **`button.css`**: `.button--primary { background-color: var(--color-action-primary); }`.
4. **Il browser** applica il colore all'elemento `<button class="button button--primary">`.

Se un giorno il brand cambia, il percorso resta lo stesso. Cambi il passo 1, il valore cambia in fondo alla catena, e il pulsante non si tocca.

Il nome cambia leggermente passando dal JSON al CSS. Questa tabella mostra le corrispondenze del sistema:

| Nel JSON | Nel CSS |
|---|---|
| `color.brand.600` | `--color-brand-600` |
| `semantic.color.action.primary` | `--color-action-primary` |
| `semantic.color.action.primaryHover` | `--color-action-primary-hover` |
| `space.md` | `--space-md` |
| `radius.md` | `--radius-md` |
| `typography.fontSize.md` | `--font-size-md` |
| `typography.fontWeight.medium` | `--font-weight-medium` |
| `typography.lineHeight.body` | `--line-height-body` |

*Tabella 2.2: come i nomi dei token passano dal JSON al CSS.*

Le regole sono tre: i gruppi `semantic` e `typography` scompaiono, i punti diventano trattini, e i nomi in *camel case* (`primaryHover`, `fontSize`) diventano *kebab case* (`primary-hover`, `font-size`). La corrispondenza è manuale in questa versione: dal capitolo 6 sarà uno script ad applicarla.

## Come si nomina un token

Il nome è la parte più importante e la più sottovalutata. Quattro regole:

1. **Nomina per ruolo o per scala, mai per aspetto.** `action.primary` (ruolo) e `brand.600` (scala) vanno bene. `blu-scuro` no: il blu può diventare verde, e il nome resterebbe sbagliato.
2. **Usa una struttura regolare:** categoria, ruolo, eventuale stato. Per esempio la categoria `color`, il ruolo `action.primary` e lo stato *hover* danno `semantic.color.action.primaryHover`. Lo stato (*hover*, *focus*, *disabilitato*) non è una variante: la variante è una versione del componente, come `primary` o `danger`.
3. **Usa una numerazione regolare.** I numeri 50, 100, 300, 500, 700, 900 indicano la luminosità: più il numero è alto, più il colore è scuro. Non tutti i gradini devono esistere: la numerazione lascia spazio per aggiungere un gradino in mezzo, quando serve, senza rinominare gli altri.
4. **Tieni pochi token.** Se due token hanno lo stesso ruolo e lo stesso valore, tienine uno. Centinaia di token che nessuno usa sono peggio di venti usati da tutti.

| Da evitare | Meglio | Perché |
|---|---|---|
| `blu-scuro` | `action.primaryHover` | Il nome dice a cosa serve, non come appare |
| `grigio2` | `text.muted` | Il nome dice quando usarlo |
| `colore1` | `brand.600` | Una scala ha un significato in ordine |
| `button-bg` | `action.primary` | In un sistema piccolo, un ruolo condiviso vale per tutti i componenti e non solo per il pulsante. Quando serve un terzo livello, quello dei token di componente, lo tratta il capitolo 14 |

*Tabella 2.3: nomi di token da evitare e alternative migliori.*

## Le scale del sistema

Ogni famiglia di token ha una scala piccola e chiara.

- **Colori neutri**: 50, 100, 300, 500, 700, 900. Servono per testo, bordi e superfici. Mancano 200, 400, 600 e 800 perché per ora nessun ruolo li usa: un gradino si aggiunge quando serve, non per completare la serie.
- **Colori di marca**: 600 e 700. Il 600 è il colore base. Il 700, più scuro, serve allo stato *hover* e al contorno del focus.
- **Colori di stato**: `danger` con 600 e 700, per le azioni distruttive. Per messaggi di successo o avviso si aggiungerà una scala analoga: è l'esercizio di questo capitolo.
- **Spaziature**: xs 4px, sm 8px, md 16px, lg 24px, xl 32px. Il passo base è 4 px: tutti i valori sono multipli, e sono facili da ricordare.
- **Raggi**: sm 4px e md 8px. Due soli valori bastano per un sistema coerente.
- **Tipografia**: font di sistema, quattro dimensioni (da 14 a 24 px), tre pesi e un'interlinea di 1,5. Il font di sistema evita download e dipendenze esterne.

Il numero di valori è volutamente basso. Ogni valore in più è una scelta in più che l'AI può fare a caso.

## Il token che non c'è

Capita che una schermata richieda un colore non previsto. La tentazione è scriverlo direttamente nel componente. La procedura corretta è un'altra:

1. Chiediti se esiste già un ruolo adatto. Quasi sempre sì. Se il caso riguarda una sola schermata, chiediti anche se quella schermata deve davvero essere diversa dalle altre.
2. Se serve davvero un ruolo nuovo, aggiungi prima il primitivo, se serve un valore nuovo.
3. Poi aggiungi il semantico che lo usa, con la sua `$description`, e riporta entrambi in `tokens.css`.
4. Solo dopo usalo nel componente.

Così il nuovo colore resta nel sistema, e la prossima schermata lo trova.

Se lavori con un assistente AI, la procedura cambia in un punto: l'assistente non aggiunge token da solo. `CLAUDE.md` gli chiede di segnalare il caso e proporre l'aggiunta, che decidi tu. È il modo per evitare che ogni richiesta lasci un token nuovo nel sistema.

## Il contrasto è una proprietà dei token

Un colore non si valuta da solo: si valuta accanto al colore su cui sta. Il criterio più usato è il livello AA delle WCAG, le linee guida internazionali per l'accessibilità dei contenuti web. Chiede almeno:

- **4,5:1** per il testo normale;
- **3:1** per il testo grande (da 24 px, o da 18,7 px in grassetto);
- **3:1** per gli elementi non testuali necessari a capire l'interfaccia, come il contorno del focus o il bordo di un campo.

Per i colori del sistema:

| Coppia | Rapporto | Soglia | Esito |
|---|---|---|---|
| Testo bianco su `action.primary` | 5,83:1 | 4,5:1 | Passa |
| Testo bianco su `action.danger` | 4,83:1 | 4,5:1 | Passa |
| Testo `text.secondary` su bianco | 10,35:1 | 4,5:1 | Passa |
| Testo `text.muted` su bianco | 4,76:1 | 4,5:1 | Passa |
| Testo `text.muted` su `surface.subtle` | 4,34:1 | 4,5:1 | Non passa |
| Contorno `focus` su bianco | 7,84:1 | 3:1 | Passa |
| Bordo `border.default` su bianco | 1,48:1 | 3:1 | Vedi sotto |

*Tabella 2.4: rapporti di contrasto delle coppie di colori del sistema.*

La quinta coppia è un caso istruttivo. Il colore `text.muted` su `surface.subtle` è usato nel componente solo per lo stato disabilitato, che le WCAG esentano dal requisito. Ma se lo stesso accostamento comparisse in un testo normale, la pagina non sarebbe accessibile. Per questo la `$description` di `text.muted` lo dice esplicitamente.

L'ultima coppia mostra un'altra sfumatura. Il bordo del pulsante secondario non raggiunge 3:1, ma non serve a riconoscere il pulsante: lo fa già il testo, che ha un contrasto alto. Il requisito vale per gli elementi *necessari* a capire l'interfaccia. Se lo stesso bordo fosse l'unico segno che indica un campo di testo, non basterebbe.

La lezione: scegli i ruoli pensando a dove verranno usati insieme, e scrivi nella descrizione le combinazioni da evitare. Il capitolo 17 mostra come controllare questi rapporti in automatico. Il controllo parte da un elenco di coppie: chi aggiunge un ruolo aggiunge anche le coppie in cui compare, perché un ruolo senza coppie non è controllato.

## Il repository dopo questo capitolo

Questo capitolo ha la sua versione del design system, in `design-system/capitolo-02/`. È una copia completa della versione del capitolo 1, con alcune modifiche. La cartella `capitolo-01/` resta com'era, così puoi confrontare le due versioni.

Le modifiche sono queste:

- `tokens/tokens.json`: i primitivi sono quelli del capitolo 1, già scritti secondo la specifica DTCG (colori come oggetti `colorSpace`/`components`, dimensioni come `value`/`unit`). La novità è la sezione `semantic`, con una `$description` per ogni ruolo. Il colore del focus, che nel capitolo 1 era un valore a sé, ora è il semantico `focus` e punta a `brand.700`.
- `tokens/tokens.css`: contiene le stesse variabili, con i semantici definiti come riferimenti ai primitivi.
- `components/button/button.css`: per i colori ora usa solo i semantici, per esempio `var(--color-action-primary)`.
- `docs/regole-d-uso.md`: la tabella dei casi da evitare ha una riga che vieta i primitivi di colore nei componenti.
- `CLAUDE.md`, nella radice del repository: ora indica `capitolo-02/` come versione attiva, e spiega all'assistente la differenza tra primitivi e semantici.

Il componente `button` non ha cambiato aspetto. Cambia solo il modo in cui chiede i colori: prima diceva "usa il brand 600", ora dice "usa il colore dell'azione primaria".

Questo chiarisce anche la prova del capitolo 1. Un colore di marca è fatto di più primitivi: `brand.600` per il colore base e `brand.700` per lo stato *hover* e il focus. Per cambiare davvero la marca devi cambiare entrambi i primitivi, insieme. I semantici non si toccano.

Il file `tokens.css` è ancora una copia di `tokens.json`, aggiornata a mano. Dal capitolo 6 verrà generato in automatico, e le due versioni non potranno più divergere.

## Prova: aggiungi un colore di successo

Ora aggiungi un ruolo che il sistema non ha ancora: il successo, per esempio la conferma di un ordine. Non modificare `capitolo-02/`: copiala in una cartella tua (per esempio `design-system/esercizio-02/`) e lavora lì, così la versione del capitolo resta intatta.

1. In `tokens.json`, nella sezione `color`, aggiungi una scala `green` con il valore 600 `#16a34a`. Ricava i `components` con la riga per la console vista sopra.
2. Nella sezione `semantic.color`, aggiungi `feedback.success` con riferimento `{color.green.600}` e una `$description`.
3. Riporta le due variabili in `tokens.css`: `--color-green-600: #16a34a;` tra i primitivi e `--color-feedback-success: var(--color-green-600);` tra i semantici.
4. Crea una classe `.button--success` in `button.css` che usa `var(--color-feedback-success)` come sfondo e `var(--color-text-on-action)` come testo.
5. Verifica il contrasto del testo bianco su quel colore con un calcolatore online. Il rapporto deve essere almeno 4,5:1.

Se hai fatto il passo 5, hai trovato 3,3:1: il verde scelto non passa. È voluto. Un verde così brillante sembra la scelta ovvia, e sembra perfetto finché non lo misuri. Correggilo dove va corretto, cioè nel primitivo: aggiungi alla scala un `green.700` più scuro, `#15803d` (5,02:1), e fai puntare `feedback.success` a `{color.green.700}`. Il componente non cambia.

Alla fine controlla che tutto sia coerente: il valore nel JSON e nel CSS deve essere lo stesso, e nessun componente deve contenere un hex.

## Domande frequenti

**Posso usare un primitivo di colore direttamente in una pagina?**
Tecnicamente sì, ma è sconsigliato. Una pagina che usa `--color-brand-600` dice "questo è il brand", non "questa è l'azione principale". Quando il ruolo cambia, la pagina va cercata e corretta. Con il semantico, basta cambiare la mappa.

**Quanti token servono?**
Quanti ne usi davvero. Il sistema del libro ha poche decine di valori, e ognuno ha un ruolo. Un design system con centinaia di token è quasi sempre un sistema in cui nessuno sa più quale scegliere. Aggiungi un token quando nasce un ruolo nuovo, non per l'eccezione di una singola schermata.

**E il tema scuro?**
Con i semantici è una questione di mappa, ma la mappa va cambiata tutta insieme. In un tema scuro `surface.default` punterebbe a `neutral.900` e `text.default` a `neutral.50`: cambiare solo il testo darebbe testo chiaro su sfondo bianco. Servirebbero anche nuovi gradini nella scala dei neutri, e un nuovo controllo dei contrasti. I componenti, però, non cambiano. Lo implementa il capitolo 14: la struttura lo rende possibile senza riscrivere un componente.

**Devo rinominare i token già esistenti quando cambio idea?**
Con cautela. Rinominare un token è un cambio che rompe tutte le schermate che lo usano. Se il nome non va più bene, aggiungi il nuovo nome, migra le schermate, e solo alla fine rimuovi il vecchio. Il capitolo 18 spiegherà come gestire questi passaggi.

**Devo per forza usare il formato DTCG?**
No. Il resto del capitolo funziona anche con un JSON più semplice, o con le sole variabili CSS. Il formato standard conviene quando vuoi controlli automatici, più destinazioni (web, app, strumenti di design) o un file che strumenti e AI capiscono senza spiegazioni. In questo libro ci servono tutte e tre le cose.

## Riepilogo

- Un token è un valore di design con un nome. Il nome descrive il ruolo o il gradino di una scala, mai l'aspetto.
- I token seguono il formato DTCG: tipi espliciti, riferimenti e descrizioni, in un file che strumenti e AI sanno leggere. Costa righe in più, e le vale.
- Per i colori ci sono due livelli: i primitivi dicono quale colore è, i semantici a cosa serve. Spaziature, raggi e font hanno un livello solo.
- I componenti usano solo i semantici di colore: così un cambio di brand non tocca i componenti.
- Il contrasto è una proprietà della coppia di colori, non del colore singolo.

Il prossimo capitolo costruisce i componenti base: pulsanti, campi e card, con varianti e stati.

## Errori comuni

- **Token per ogni eccezione.** Se ogni schermata ha il suo colore, il sistema non esiste più. Cerca prima un ruolo esistente.
- **Nomi legati all'aspetto.** `blu-scuro` diventa sbagliato al primo cambio di brand.
- **Il componente che usa il primitivo di colore.** `var(--color-brand-600)` dentro un pulsante lega il pulsante al brand: se il ruolo cambia, bisogna cercare tutti i punti.
- **Copia non allineata.** Se `tokens.css` e `tokens.json` divergono, l'assistente segue il file sbagliato. Lo stesso vale per `hex` e `components` dentro il JSON. Controlla sempre entrambi.
- **Il colore come unico significato.** Usare il rosso soltanto per indicare un errore non basta: chi non distingue i colori non lo vede. Il ruolo `action.danger` deve accompagnarsi a un testo o a un'icona. Il token dice *quale* colore, non *come* far capire il messaggio.
- **Token senza descrizione.** Un token che nessuno sa usare è un token inutile. Ogni semantico ha una `$description` che dice dove si usa e dove no. Per esempio, `action.primary` si usa per un solo pulsante per schermata, non per i link. È anche l'informazione che l'AI legge per scegliere il token giusto.
- **Semantici che puntano a semantici.** Un ruolo che punta a un altro ruolo, che a sua volta punta a un primitivo, è difficile da seguire. Un semantico punta a un primitivo, direttamente.

## Verifica

- Che cos'è il DTCG, e perché conviene usare il suo formato invece di uno inventato?
- Qual è la differenza tra un primitivo e un semantico?
- Perché il componente `button` usa `action.primary` per il colore, ma `space.md` direttamente per la spaziatura?
- Perché `blu-scuro` è un cattivo nome per un token?
- Qual è il rapporto di contrasto minimo per il testo normale, e quale per il contorno del focus, secondo il livello AA delle WCAG?

## Esercizio

Scegli una schermata che hai già generato ed elenca ogni colore che usa. Per ciascuno, indica il ruolo: azione, testo, superficie, bordo o stato. Se non riesci a dare un ruolo a un colore, probabilmente è un colore che nel sistema manca o che non serve.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *Design Tokens Community Group, specifica 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
