# Table

Tabella di dati: righe e colonne con un'intestazione, per confrontare valori dello stesso tipo.

## Quando usarla

- Per dati che l'utente deve confrontare riga per riga: ordini, movimenti, prodotti con prezzo e disponibilità.
- Quando ogni colonna ha un significato preciso e uguale per tutte le righe.

Non usarla per disporre elementi che hanno una propria struttura, come le card: per quelli serve la griglia. Non usarla per il layout di una pagina: una tabella serve a leggere dati, non a impaginare.

## Anatomia

Le classi hanno il prefisso `ds-`: `.table` avrebbe lo stesso nome della utility di Tailwind che imposta `display: table`, e in un'applicazione con Tailwind le due regole si scontrerebbero.

1. **Contenitore** (`.ds-table-wrap`): fa scorrere la tabella in orizzontale su schermi stretti. È focusabile (`tabindex="0"`) e ha un nome (`aria-labelledby`), così la tastiera può scorrerlo.
2. **Tabella** (`.ds-table`): la tabella vera e propria.
3. **Titolo** (`caption`, con classe `.ds-table__caption`): dice che cosa contiene la tabella. Va sempre presente.
4. **Intestazioni** (`th scope="col"`): una per colonna. Le righe hanno l'intestazione `th scope="row"` solo sulla prima colonna, quando identifica la riga.
5. **Celle** (`td`): i valori.
6. **Colonna numerica** (`.ds-table__cell--num`): allineata a destra, con cifre a larghezza uguale.

## Riflusso su schermi stretti

A 320 px di larghezza la tabella non va a capo: scorre in orizzontale dentro `.ds-table-wrap`. È un'eccezione dichiarata al criterio WCAG 1.4.10 (reflow), che ammette tabelle e contenuti che hanno bisogno di due dimensioni. Il contenitore resta focusabile, così lo scorrimento è raggiungibile con la tastiera. Non trasformare la tabella in schede senza un componente nuovo con il suo README.

## Ordinamento

Una colonna ordinabile ha un pulsante dentro la sua intestazione (`.ds-table__sort`). Il `th` dichiara lo stato con `aria-sort`:

| Valore | Significato |
|---|---|
| `ascending` | ordinata crescente |
| `descending` | ordinata decrescente |
| `none`, o attributo assente | non ordinata ora |

Quando l'utente attiva il pulsante, il codice della pagina ordina le righe e aggiorna `aria-sort` sulla colonna scelta e lo rimuove dalle altre: una sola colonna è ordinata alla volta. `table.html` contiene un esempio di questo codice, scritto nella pagina e non nel componente, perché la logica dipende dai dati (testi, numeri, date, o un ordinamento fatto dal server). Il segno ▲ o ▼ è decorativo (`aria-hidden`): lo stato lo comunica `aria-sort`. Non ordinare solo con uno script che cambia l'aspetto senza cambiare `aria-sort`: lo screen reader non saprebbe come sono ordinate le righe.

### Colonne non ordinabili

Il componente React `Table` segue lo stesso contratto: `aria-sort` sta solo sulla colonna ordinata, e le altre intestazioni non hanno l'attributo. Una colonna con `sortable: false` non ha il pulsante di ordinamento e non ha `aria-sort`: la sua intestazione mostra `header` così com'è. Serve per una casella "seleziona tutti" nell'intestazione di una colonna di selezione, o per una colonna che non ha senso ordinare. L'intestazione può essere un controllo solo in questo caso: un controllo dentro il pulsante di ordinamento sarebbe un controllo annidato, non valido.

Nella colonna di selezione ogni riga ha la sua casella (`Checkbox`) nel `render`, con il numero come etichetta. Lo stato "seleziona tutti" è indeterminato quando solo alcune righe sono scelte: la pagina lo calcola e lo passa alla casella.

## Stati

La tabella non ha stati interattivi, a parte l'ordinamento. Le righe non cambiano colore al passaggio del mouse: è una scelta del sistema, per tenere le tabelle sobrie e con pochi stati da verificare. In tabelle molto larghe l'evidenziazione della riga aiuta a seguirla con lo sguardo: se serve, va aggiunta come variante documentata, non in una pagina.

## Regole

- **Ogni tabella ha un titolo** (`caption`). Chi usa uno screen reader la trova nell'elenco delle tabelle e sa di che cosa parla.
- **Le intestazioni sono `th`**, con `scope`. Un `td` in grassetto non è un'intestazione per lo screen reader.
- **I numeri sono allineati a destra** con `.ds-table__cell--num`, e nella stessa unità: non mescolare euro e percentuali nella stessa colonna.
- **Niente celle unite** (`colspan`, `rowspan`) nelle tabelle di dati: rendono difficile seguire una colonna con lo screen reader. Se servono, la tabella probabilmente va divisa.
- **Il contenitore scorre**, non la pagina: una tabella larga non deve spingere fuori tutto il layout.
- **Niente combo box o menu dentro la tabella.** Il contenitore ha `overflow-x: auto` e taglierebbe l'elenco dei suggerimenti.

## Esempio

```html
<div class="ds-table-wrap" tabindex="0" role="region" aria-labelledby="ordini-caption">
  <table class="ds-table">
    <caption id="ordini-caption" class="ds-table__caption">Ordini del mese</caption>
    <thead>
      <tr>
        <th scope="col">Ordine</th>
        <th scope="col" class="ds-table__cell--num">Totale</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">1042</th>
        <td class="ds-table__cell--num">249,00 €</td>
      </tr>
    </tbody>
  </table>
</div>
```

Vedi `table.html` per la tabella completa, con un'intestazione ordinabile.

## Storie

Il componente React `Table` ha le sue storie in `src/ui/Table.stories.tsx`: una per variante e per stato, compresi i casi difficili, e la storia `ConSelezione` con la casella nell'intestazione. Si aprono con `npm run storybook`, nel gruppo `Componenti/Table`.
