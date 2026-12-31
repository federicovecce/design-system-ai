# Appendice A: lo standard DTCG

Questa appendice spiega il formato dei token usato nel repository, tipo per tipo. Non serve leggerla per seguire il libro: i capitoli 2 e 3 introducono i concetti che qui vengono approfonditi. È utile quando devi scrivere un token nuovo, controllare un file generato dall'AI o capire un errore di uno strumento di trasformazione.

La fonte è la specifica del Design Tokens Community Group (DTCG), versione 2025.10. Il DTCG l'ha pubblicata il 28 ottobre 2025 come *Final Community Group Report*, e la specifica stessa si dichiara stabile. È ospitata dal W3C ma non è uno standard W3C, come spiega il capitolo 2. L'indirizzo è `https://www.designtokens.org/TR/2025.10/`, diviso in tre moduli: il formato (`/format/`), i colori (`/color/`) e il resolver per temi e modalità (`/resolver/`). Se una regola qui non corrisponde alla specifica, vale la specifica.

## Riepilogo dei tipi

| Tipo | Forma del valore | Esempio |
|---|---|---|
| `color` | oggetto con `colorSpace`, `components` e, facoltativi, `alpha` e `hex` | `{ "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588], "hex": "#1f6f78" }` |
| `dimension` | oggetto con `value` e `unit` (`px` o `rem`) | `{ "value": 16, "unit": "px" }` |
| `fontFamily` | una stringa o un elenco di stringhe | `["system-ui", "sans-serif"]` |
| `fontWeight` | un numero da 1 a 1000 o un nome fisso | `500` oppure `"medium"` |
| `duration` | oggetto con `value` e `unit` (`ms` o `s`) | `{ "value": 200, "unit": "ms" }` |
| `cubicBezier` | quattro numeri | `[0.4, 0, 0.2, 1]` |
| `number` | un numero senza unità | `1.5` |
| `strokeStyle`, `border`, `transition`, `shadow`, `gradient`, `typography` | tipi composti: un oggetto (o un elenco) di valori dei tipi sopra | vedi "I tipi composti" |

*Tabella A.1: i tipi DTCG, con la forma del valore e un esempio.*

## Il file come albero

Un file di token è un oggetto JSON. Ogni nodo è un **gruppo**, cioè un oggetto che contiene altri nodi, oppure un **token**, cioè un oggetto che ha `$value`.

```json
{
  "color": {
    "brand": {
      "600": {
        "$value": { "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588], "hex": "#1f6f78" },
        "$type": "color"
      }
    }
  }
}
```

Il percorso del token è la catena dei nomi: `color.brand.600`. Il percorso è anche il nome che si usa nei riferimenti e, con le trasformazioni descritte nel capitolo 2, nel CSS.

![Il file come albero: color e brand sono gruppi senza valore, 600 è un token con $value e $type; a destra il percorso color.brand.600 e le due regole su $value e figli](images/a-01-albero-token-dtcg.svg)

*Figura A.1: il file come albero. I gruppi non hanno valore; il token ha `$value` e `$type`, e il suo percorso è il nome usato nei riferimenti.*

### Regole sui nomi

- Un nome non può iniziare con `$`: le chiavi con `$` sono riservate alla specifica.
- Un nome non può contenere `.`, `{` o `}`, perché sono i caratteri dei riferimenti. `1.5` come nome di un token è un errore: va scritto, per esempio, `1-5`.
- I nomi distinguono maiuscole e minuscole: `primaryHover` e `primaryhover` sono due token diversi. È valido, ma è una fonte di errori, e alcuni strumenti lo segnalano.

Queste regole sono le prime da controllare in un file generato dall'AI.

### Gruppi e token

Un oggetto non può avere sia `$value` sia dei figli: è un errore. Se un gruppo ha bisogno di un valore suo, la specifica prevede il nome riservato `$root`:

```json
"accent": {
  "$root": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588] } },
  "light": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.4, 0.6, 0.62] } }
}
```

Il token base si richiama con `{accent.$root}`. Scrivere `{accent}` è un errore, perché `accent` è un gruppo e non un token.

Un gruppo può anche ereditare i token di un altro gruppo con `$extends`, e poi aggiungere o sovrascrivere solo quello che cambia. `$extends` può puntare solo a un gruppo, mai a un token, e le catene circolari sono vietate. Nel repository non lo usiamo.

## Le proprietà riservate

| Proprietà | Dove | A cosa serve |
|---|---|---|
| `$value` | token | Il valore. Obbligatorio. |
| `$type` | token o gruppo | Il tipo del valore. Su un gruppo vale per tutti i figli che non lo sovrascrivono. |
| `$description` | token o gruppo | Testo leggibile su che cosa è e a che cosa serve. |
| `$deprecated` | token o gruppo | Segnala un token da non usare più: `true`, oppure una stringa che spiega cosa usare al suo posto. `false` dice che non è deprecato, e su un token annulla il valore ereditato dal gruppo. Il valore resta, così i riferimenti non si rompono. |
| `$extensions` | token o gruppo | Dati specifici di uno strumento. Chi non li conosce li ignora. |
| `$root` | dentro un gruppo | Il token base del gruppo. |
| `$extends` | gruppo | Eredita i token da un altro gruppo. |
| `$ref` | al posto di `$value`, o di una parte del valore | Riferimento in formato JSON Pointer (vedi "I riferimenti"). |

*Tabella A.2: le proprietà riservate del formato DTCG.*

Nel repository usiamo `$value`, `$type` e `$description`, e dal capitolo 14 `$extensions` per dichiarare se un tema è chiaro o scuro. `$deprecated` è ammesso e, dal capitolo 18, letto da due controlli: `tokens/validate.mjs` verifica che valga `true`, `false` o una stringa, che il sostituto nominato esista, e che durante la migrazione ogni tema e ogni marchio sostituiscano anche il vecchio nome; `tokens/usage.mjs` avvisa quando un componente lo usa. Oggi nessun token è deprecato. `$root`, `$extends` e `$ref` sono dello standard, ma la build del repository non li gestisce: `validate.mjs` li rifiuta con un messaggio che lo dice, invece di saltarli in silenzio.

### Come si stabilisce il tipo

Il tipo di un token si stabilisce in quest'ordine:

1. se il valore è un riferimento, il tipo è quello del token a cui punta;
2. altrimenti vale il `$type` del token, o quello del gruppo più vicino che lo dichiara;
3. altrimenti il token **non è valido**.

La specifica vieta agli strumenti di indovinare il tipo guardando il valore: `{ "value": 16, "unit": "px" }` senza `$type` non diventa una dimensione per deduzione.

![Il tipo di un token in tre passi: se il valore è un riferimento, il tipo è quello del token puntato; altrimenti il $type del token o del gruppo; altrimenti il token non è valido. Sotto, una dimensione senza $type che non diventa una dimensione](images/a-02-tipo-del-token.svg)

*Figura A.2: come si stabilisce il tipo di un token, in tre passi. Il tipo non si deduce mai dal valore.*

## I riferimenti

Un valore può essere il riferimento a un altro token, scritto come percorso tra graffe:

```json
"semantic": {
  "color": {
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$type": "color"
      }
    }
  }
}
```

Il riferimento è un valore a tutti gli effetti: cambiando `color.brand.600`, cambia anche `semantic.color.action.primary`. Un riferimento che punta a un token inesistente è un errore, e così un riferimento circolare. Uno strumento di verifica li segnala entrambi.

Le graffe hanno due limiti:

- **Puntano solo a token interi.** `{color.brand.600}` dà tutto il colore; con le graffe non c'è modo di prendere solo una delle sue componenti.
- **Occupano tutto il valore.** `"{color.brand.600}"` è valido. La specifica non prevede stringhe che mescolano un riferimento con altro testo, come `"rgba({color.brand.600}, 0.5)"` o `"{space.md} + 4px"`: non sono riferimenti, e gli strumenti non sono tenuti a risolverle.

Per puntare a una parte di un valore la specifica usa un secondo formato, `$ref`, con un percorso JSON Pointer. Qui un colore prende il canale rosso e quello verde da `color.brand.600`, e cambia solo il blu:

```json
"brand-variant": {
  "$type": "color",
  "$value": {
    "colorSpace": "srgb",
    "components": [
      { "$ref": "#/color/brand/600/$value/components/0" },
      { "$ref": "#/color/brand/600/$value/components/1" },
      0.7
    ]
  }
}
```

Lo stesso formato può sostituire anche un token intero: `"$ref": "#/color/brand/600/$value"`, scritto al posto di `$value`, equivale a `"$value": "{color.brand.600}"`.

La figura seguente mette a confronto i due formati: le graffe occupano tutto il valore, `$ref` può puntare a una sua parte.

![Confronto tra graffe e $ref: "{color.brand.600}" è valido perché occupa tutto il valore, la stringa rgba con le graffe dentro non lo è; $ref raggiunge la prima componente del colore con un percorso JSON Pointer](images/a-03-graffe-contro-ref.svg)

*Figura A.3: le graffe puntano a un token intero e occupano tutto il valore; `$ref` può raggiungere una parte del valore.*

Gli strumenti devono supportare entrambi i formati. Nel repository usiamo solo le graffe, che sono più leggibili e bastano per i nostri riferimenti a token interi.

Dentro un tipo composto, ogni campo può essere un valore o un riferimento con le graffe: un'ombra può prendere il colore da `{color.neutral.900}` e lo spostamento da `{space.xs}`.

## I tipi semplici

### `color`

Un colore è un oggetto con questi campi:

- `colorSpace` (obbligatorio): lo spazio colore. Oltre a `"srgb"`, la specifica ammette tra gli altri `"display-p3"`, `"oklch"`, `"oklab"`, `"hsl"`, `"lab"` e `"lch"`.
- `components` (obbligatorio): un elenco di numeri, uno per canale. Nello spazio `srgb` sono tre valori tra 0 e 1. Un canale può valere anche `"none"`, come in CSS, quando non ha significato (per esempio la tinta di un grigio in `oklch`).
- `alpha` (facoltativo): la trasparenza, tra 0 e 1. Se manca vale 1, cioè colore pieno.
- `hex` (facoltativo): la rappresentazione esadecimale a sei cifre. La usiamo perché rende il file leggibile, ma deve corrispondere ai `components`.

Per trasformare un esadecimale nei componenti basta dividere ogni coppia di cifre per 255:

```js
"1f6f78".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
// [0.121569, 0.435294, 0.470588]
```

Errore frequente: scrivere il colore come stringa, `"#1f6f78"`. Molti strumenti lo accettano per abitudine, ma la specifica definisce il colore solo come oggetto.

### `dimension`

Una dimensione è un numero con un'unità, che è sempre obbligatoria, anche quando il numero è zero:

```json
"$value": { "value": 16, "unit": "px" }
```

Le unità ammesse sono solo `px` e `rem`. Il nostro repository usa `px` per spaziature e raggi. Fino al capitolo 4 li usa anche per i font, con un costo: un utente che nel browser aumenta la dimensione predefinita del carattere non vede crescere i testi fissati in `px`. Per questo il capitolo 5 converte le dimensioni dei font in `rem` (16 px = 1 rem).

Dal capitolo 4 i token di layout (`layout.column.min`, `layout.list.max`) sono invece in `rem`. Lì il motivo è proprio quello appena detto: se l'utente ingrandisce il testo, anche le colonne e l'elenco devono allargarsi, altrimenti il testo più grande non ci sta.

Errore frequente: scrivere `"16px"` come stringa. È il formato di CSS, non quello della specifica.

### `fontFamily`

Una famiglia di font è una stringa con un solo nome, oppure un elenco di nomi in ordine di preferenza:

```json
"$value": ["Inter", "system-ui", "sans-serif"]
```

Il nome con spazi va scritto così com'è, senza virgolette CSS: `"Helvetica Neue"` è un solo elemento dell'elenco.

### `fontWeight`

Un peso è un numero da 1 a 1000, oppure uno di questi nomi:

| Numero | Nomi ammessi |
|---|---|
| 100 | `thin`, `hairline` |
| 200 | `extra-light`, `ultra-light` |
| 300 | `light` |
| 400 | `normal`, `regular`, `book` |
| 500 | `medium` |
| 600 | `semi-bold`, `demi-bold` |
| 700 | `bold` |
| 800 | `extra-bold`, `ultra-bold` |
| 900 | `black`, `heavy` |
| 950 | `extra-black`, `ultra-black` |

*Tabella A.3: nomi ammessi per i pesi dei font.*

Un nome è esattamente equivalente al suo numero. Qualunque altra stringa non è valida, anche se cambia solo per una maiuscola (`"Bold"`), e gli strumenti devono rifiutarla. Nel repository usiamo solo numeri, che si copiano in CSS così come sono.

### `number`

Un numero puro, senza unità. Lo usiamo per valori che non sono dimensioni, come l'altezza di riga: `"$value": 1.5`.

### `duration`

Una durata è un numero con un'unità, `ms` o `s`:

```json
"$value": { "value": 200, "unit": "ms" }
```

### `cubicBezier`

Una curva di animazione è un elenco di quattro numeri: le coordinate x e y dei due punti di controllo, `[P1x, P1y, P2x, P2y]`. Le due x devono stare tra 0 e 1; le y possono avere qualsiasi valore, anche fuori da quell'intervallo, per ottenere un effetto di rimbalzo.

```json
"$value": [0.4, 0, 0.2, 1]
```

Non usiamo ancora le durate e le curve, perché il repository non ha animazioni. Il formato è già pronto quando servirà.

## I tipi composti

La specifica definisce anche tipi che raggruppano più valori in un solo token. Ogni campo è un valore del tipo indicato o un riferimento a un token di quel tipo.

| Tipo | Campi |
|---|---|
| `strokeStyle` | una parola (`solid`, `dashed`, `dotted`, `double`, `groove`, `ridge`, `outset`, `inset`), oppure un oggetto con `dashArray` (elenco di dimensioni) e `lineCap` (`round`, `butt` o `square`) |
| `border` | `color`, `width` (dimensione), `style` (stroke style) |
| `transition` | `duration`, `delay` (durate), `timingFunction` (cubic Bézier) |
| `shadow` | `color`, `offsetX`, `offsetY`, `blur`, `spread` (dimensioni) e, facoltativo, `inset`. Il valore può essere anche un elenco di ombre sovrapposte. |
| `gradient` | un elenco di punti, ciascuno con `color` e `position` (un numero tra 0 e 1) |
| `typography` | `fontFamily`, `fontSize` (dimensione), `fontWeight`, `letterSpacing` (dimensione), `lineHeight` (numero, moltiplicatore di `fontSize`) |

*Tabella A.4: i tipi composti e i loro campi.*

Un esempio di ombra che usa i riferimenti:

```json
"shadow": {
  "card": {
    "$type": "shadow",
    "$value": {
      "color": "{color.neutral.900}",
      "offsetX": { "value": 0, "unit": "px" },
      "offsetY": "{space.xs}",
      "blur": "{space.sm}",
      "spread": { "value": 0, "unit": "px" }
    }
  }
}
```

Il repository non usa tipi composti: teniamo ogni proprietà come token separato. Il motivo è pratico: un token semplice si riusa in più punti e si cambia in un solo posto. Un token composto si riusa solo nel suo insieme. Quando un gruppo di valori va sempre usato insieme, come i livelli di un titolo, un token `typography` diventa comodo.

Quando scrivi un token composto, controlla la sezione della specifica del tipo prima di scrivere i campi: i nomi sono precisi, e un campo sbagliato può far fallire la trasformazione senza un messaggio chiaro.

## Temi e modalità: il modulo Resolver

Il capitolo 2 spiega che un tema scuro si ottiene cambiando la mappa tra semantici e primitivi. La specifica 2025.10 ha un modulo apposta per descrivere questa mappa: il **Resolver**.

Un file resolver, con estensione `.resolver.json`, non è un file di token. Dice quali insiemi di token combinare e in che ordine, in base a uno o più *modificatori*, come un tema chiaro o scuro, o una densità normale o compatta. Uno strumento legge il resolver, sceglie gli insiemi giusti per la combinazione richiesta e produce i token completi per quel contesto.

Nel repository non lo usiamo. Il capitolo 14 aggiunge un tema scuro e un secondo marchio con una convenzione più semplice, dentro lo stesso `tokens.json`: i gruppi `themes` e `brands`. Quando temi e marchi diventano molti, il Resolver è il formato da usare invece di inventarne uno.

## Nomi e tipi di file

La specifica consiglia l'estensione `.tokens.json` (o `.tokens`) e il tipo `application/design-tokens+json`. Gli strumenti devono accettare anche il normale `application/json`. Il repository usa `tokens.json`, che funziona ma non segue la convenzione: un nome come `design.tokens.json` aiuterebbe alcuni strumenti a riconoscere il file da soli.

## Come il repository usa lo standard

Dalla versione `capitolo-02/` in poi, il file `tokens/tokens.json` segue queste regole:

- i colori primitivi sono oggetti con `colorSpace`, `components` e `hex`;
- le dimensioni sono oggetti con `value` e `unit`: in `px` spaziature e raggi, in `rem` i token di layout (dal capitolo 4) e le dimensioni dei font (dal capitolo 5);
- i pesi dei font sono numeri;
- i ruoli semantici sono riferimenti con le graffe, del tipo `"{color.neutral.500}"`;
- ogni ruolo ha una `$description` che dice dove si usa.

La versione da usare per il lavoro nuovo è quella indicata in `CLAUDE.md`.

Fino al capitolo 5 il file `tokens.css` è una copia scritta a mano, da tenere allineata: se aggiungi un token al JSON, lo aggiungi anche al CSS. Dal capitolo 6 è generato dal JSON e non si modifica più a mano.

## Come verificare un file

Un controllo minimo, fatto con uno script, cerca queste cose:

1. Il file è JSON valido.
2. Nessun nome inizia con `$` (a parte le proprietà della specifica) né contiene `.`, `{` o `}`.
3. Nessun oggetto ha sia `$value` sia dei figli.
4. Ogni token ha un tipo: proprio, ereditato dal gruppo o preso dal token a cui punta.
5. Ogni valore ha la forma del suo tipo: un `color` ha `colorSpace` e `components`, una `dimension` ha `value` e un `unit` ammesso, e così via.
6. Ogni riferimento `{...}` punta a un token che esiste, senza cicli.
7. Dove c'è un `hex`, corrisponde ai `components`.

![I sette controlli su un file di token, ognuno con un riquadro da spuntare: JSON valido, nomi, struttura a token e gruppi, tipi, forma dei valori, riferimenti e hex](images/a-04-sette-controlli-token.svg)

*Figura A.4: i sette controlli minimi su un file di token.*

Non serve uno strumento complesso: è uno script breve, `tokens/validate.mjs`, introdotto nel capitolo 6. Al punto 2 lo script è più severo della specifica: accetta solo le chiavi `$value`, `$type`, `$description`, `$extensions`, `$deprecated` e `$schema`. Una chiave inventata, come `$colore`, è una "proprietà sconosciuta"; per `$root`, `$extends` e `$ref` il messaggio dice che la chiave "è prevista dallo standard, ma non è supportata da questo repository". Lo script controlla anche le regole del repository che lo standard non ha: i temi e i marchi del capitolo 14, e `$deprecated` come detto sopra.

## Errori comuni

**Il valore come stringa.** `"$value": "#1f6f78"` al posto dell'oggetto colore, o `"16px"` al posto dell'oggetto dimensione. Le trasformazioni a volte funzionano lo stesso, ma il file non rispetta la specifica e un controllo lo rifiuta.

**Il `$type` dimenticato.** Se il valore non è un riferimento e nessun gruppo dichiara il tipo, il token non è valido. Gli strumenti non devono indovinarlo.

**Il punto nel nome.** Un token chiamato `1.5` dentro `space` sembra innocuo, ma il punto spezza il percorso: `{space.1.5}` non punta a quel token. Usa un trattino.

**Il riferimento a un gruppo.** `{color.brand}` non è un riferimento valido, perché `brand` è un gruppo. Se il gruppo deve avere un valore suo, usa `$root`.

**Il riferimento a un token rinominato.** Se rinomini `color.brand.600` senza aggiornare i riferimenti, i semantici puntano al nulla. Prima di rinominare, cerca dove il token è usato, oppure segna il vecchio nome con `$deprecated` finché la migrazione non è finita.

**Una chiave con `$` inventata.** `$colore` o `$nota` non sono proprietà della specifica. Per una nota usa `$description`; per i dati di uno strumento, `$extensions`. Nel repository `validate.mjs` la rifiuta come proprietà sconosciuta.

**Il riferimento dentro una stringa.** `"rgba({color.brand.600}, 0.5)"` non è un riferimento: le graffe devono occupare tutto il valore. Se ti serve un colore trasparente, definisci un token a parte con il campo `alpha`.

**`hex` e `components` diversi.** Se correggi l'hex a mano e dimentichi i `components`, strumenti diversi mostreranno colori diversi a seconda del campo che leggono. Ricalcola sempre i `components` dall'hex.

## Riepilogo

- Un token è un oggetto con `$value` e un tipo, dichiarato, ereditato o preso dal riferimento. Un gruppo è un oggetto senza `$value`; se gli serve un valore, usa `$root`.
- I nomi non contengono `.`, `{` o `}` e non iniziano con `$`.
- I riferimenti con le graffe puntano a token interi e occupano tutto il valore; per le parti di un valore c'è `$ref`.
- Ogni tipo ha una forma precisa: colori e dimensioni sono oggetti, non stringhe CSS.
- Temi e modalità hanno un modulo apposito, il Resolver.
- Il formato è pensato per essere letto da strumenti diversi: la specifica, non le abitudini di un progetto, decide la forma dei dati.
