# Appendice A: lo standard DTCG

Questa appendice spiega il formato dei token usato nel repository, tipo per tipo. Non serve leggerla per seguire il libro: i capitoli 2 e 3 introducono i concetti che qui vengono approfonditi. È utile quando devi scrivere un token nuovo, controllare un file generato dall'AI o capire un errore di uno strumento di trasformazione.

La fonte è la specifica del Design Tokens Community Group (DTCG), versione 2025.10, pubblicata dal W3C come Community Group Report. La versione aggiornata sta a `https://www.w3.org/community/reports/design-tokens/`. Se una regola qui non corrisponde alla specifica, vale la specifica.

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

Il percorso del token è la catena dei nomi: `color.brand.600`. Il percorso è anche il nome che si usa nei riferimenti e, con qualche trasformazione, nel CSS.

Regole di base:

- Un token non può avere altri token dentro di sé. Se hai bisogno di un gruppo con un valore, usa un altro token figlio.
- Le chiavi che iniziano con `$` sono riservate alla specifica. Non usarle per i nomi dei token.
- Il tipo si può dichiarare sul token con `$type`, oppure su un gruppo, dove vale per tutti i figli che non lo sovrascrivono.

## Le proprietà riservate

| Proprietà | Dove | A cosa serve |
|---|---|---|
| `$value` | token | Il valore. Obbligatorio. |
| `$type` | token o gruppo | Il tipo del valore. Obbligatorio, a meno che non sia ereditato da un gruppo. |
| `$description` | token o gruppo | Testo leggibile su che cosa è e a che cosa serve. |
| `$extensions` | token o gruppo | Dati specifici di uno strumento. Non li legge chi non li conosce. |
| `$deprecated` | gruppo | Segnala un gruppo da non usare più. Si estende ai token figli, se non sovrascritti. |

Nel repository usiamo `$value`, `$type` e `$description`. Le altre due proprietà non servono per ora.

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

Il riferimento è un valore a tutti gli effetti: cambiando `color.brand.600`, cambia anche `semantic.color.action.primary`. Un riferimento che punta a un token inesistente è un errore, e uno strumento di verifica lo segnala.

Nel repository un riferimento è sempre l'intero valore, come `"{color.brand.600}"`. Non mescolarlo con altro testo, come `"rgb({color.brand.600})"`: non è un formato previsto dalla specifica, e alcuni strumenti lo rifiutano.

## I tipi semplici

### `color`

Un colore è un oggetto con tre campi:

- `colorSpace`: lo spazio colore, per esempio `"srgb"`.
- `components`: un elenco di numeri, uno per canale. Nello spazio `srgb` sono tre valori tra 0 e 1.
- `hex`: la rappresentazione esadecimale. È facoltativa, ma la usiamo perché rende il file leggibile.

Per trasformare un esadecimale nei componenti basta dividere ogni coppia di cifre per 255:

```js
"1f6f78".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
// [0.121569, 0.435294, 0.470588]
```

Un colore può avere anche un campo `alpha`, tra 0 e 1, per la trasparenza. Nel nostro repository non ne abbiamo bisogno.

Errore frequente: scrivere il colore come stringa, `"#1f6f78"`. È un formato che molti strumenti leggono, ma non è quello della specifica. Il file perde la verifica del tipo.

### `dimension`

Una dimensione è un numero con un'unità:

```json
"$value": { "value": 16, "unit": "px" }
```

Le unità ammesse sono `px` e `rem`. Il nostro repository usa `px` per le spaziature e i raggi, e `rem` per i font, così un utente che cambia la dimensione del carattere nel browser vede il testo ingrandirsi.

Errore frequente: scrivere `"16px"` come stringa. È il formato di CSS, non quello della specifica.

### `fontFamily`

Una famiglia di font è un nome, oppure un elenco di nomi in ordine di preferenza:

```json
"$value": ["Inter", "system-ui", "sans-serif"]
```

Il nome con spazi va scritto così com'è, senza virgolette CSS: `"Helvetica Neue"` è un solo elemento dell'elenco.

### `fontWeight`

Un peso è un numero da 1 a 1000, come `400` o `600`. La specifica ammette anche alcuni nomi, come `"thin"` o `"bold"`, che sono alias di un numero preciso. Nel repository usiamo solo numeri, perché sono quelli che ogni strumento legge senza ambiguità.

### `number`

Un numero puro, senza unità. Lo usiamo per valori che non sono dimensioni, come l'altezza di riga: `"$value": 1.5`.

### `duration`

Una durata è un numero con un'unità, `ms` o `s`:

```json
"$value": { "value": 200, "unit": "ms" }
```

### `cubicBezier`

Una curva di animazione è un elenco di quattro numeri, i due punti di controllo: `[0.4, 0, 0.2, 1]`.

Non usiamo ancora le durate e le curve, perché il repository non ha animazioni. Il formato è già pronto quando servirà.

## I tipi composti

La specifica definisce anche tipi che raggruppano più proprietà. Per esempio, `typography` ha `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing` e `lineHeight`, tutti dentro un solo token, e ciascuno può essere un valore o un riferimento a un token del tipo giusto. Il repository non li usa: teniamo ogni proprietà come token separato. Il motivo è pratico: un token semplice si riusa in più punti e si cambia in un solo posto. Un token composto si riusa solo nel suo insieme.

Quando scrivi un token composto, controlla la sezione della specifica del tipo prima di scrivere i campi: i nomi sono precisi, e un campo sbagliato può far fallire la trasformazione senza un messaggio chiaro.

## Come il repository usa lo standard

Il file `design-system/capitolo-03/tokens/tokens.json` segue queste regole:

- i colori primitivi sono oggetti con `colorSpace`, `components` e `hex`;
- le dimensioni sono oggetti con `value` e `unit`;
- i pesi dei font sono numeri;
- i ruoli semantici sono riferimenti del tipo `"{color.neutral.500}"`;
- ogni ruolo ha un `$description` che dice dove si usa.

Il file `tokens.css` è una copia scritta a mano. Non è generata dal JSON, e per questo va tenuta allineata: se aggiungi un token al JSON, aggiungilo anche al CSS.

## Come verificare un file

Un controllo minimo, fatto con uno script, cerca quattro cose:

1. Il file è JSON valido.
2. Ogni token ha `$value` e un `$type` (direttamente o dal gruppo).
3. Ogni valore del tipo `color` ha `colorSpace` e `components`; ogni `dimension` ha `value` e `unit`.
4. Ogni riferimento `{...}` punta a un token che esiste.

Non serve uno strumento complesso per questi controlli. Lo script più semplice è una dozzina di righe, e il capitolo 5 ne mostra uno.

## Errori tipici

**Il valore come stringa.** `"$value": "#1f6f78"` al posto dell'oggetto colore. Le trasformazioni funzionano spesso lo stesso, ma la verifica del tipo non parte.

**Il `$type` dimenticato.** Senza `$type` lo strumento non sa come trattare il valore, e lo tratta come testo.

**Il riferimento a un token rinominato.** Se rinomini `color.brand.600` senza aggiornare i riferimenti, i semantici puntano al nulla. Prima di rinominare, cerca dove il token è usato.

**Una chiave con `$` inventata.** `$colore` o `$nota` non sono proprietà della specifica. Per una nota usa `$description`.

**Il riferimento dentro una stringa.** `"rgba({color.brand.600}, 0.5)"` non è un formato previsto. Se ti serve un colore trasparente, definisci un token a parte con il campo `alpha`.

## Riepilogo

- Un token è un oggetto con `$value` e `$type`. Un gruppo è un oggetto senza `$value`.
- I riferimenti usano il percorso tra graffe e devono occupare tutto il valore.
- Ogni tipo ha una forma precisa: colori, dimensioni e font non si scrivono come stringhe CSS.
- Il formato è pensato per essere letto da strumenti diversi: la specifica, non le abitudini di un progetto, decide la forma dei dati.
