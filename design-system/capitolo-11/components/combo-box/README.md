# Combo box

Campo di testo con un elenco di suggerimenti che si filtra mentre si scrive. Serve quando l'utente può scrivere un valore, ma di solito sceglie tra molte opzioni note: un paese, una città, una lingua, un prodotto.

## Quando usarla

- Per un elenco lungo, per esempio più di sette o otto voci, dove un menu a tendina obbliga a scorrere.
- Quando l'utente conosce già il valore, o ne conosce le prime lettere.
- Per scegliere più valori da un elenco lungo, con la modalità multipla.

Non usarla per una scelta tra poche opzioni, come sì o no o tre tipi di spedizione: per quelle servono un menu a tendina (`<select class="input">`, descritto nel README di `input`) o dei pulsanti radio, che il sistema non ha ancora.

## Anatomia

1. **Etichetta** (`.field__label`): come nel campo di testo, sempre visibile.
2. **Campo** (`.combo-box__input`): un campo con `role="combobox"`. Riusa lo stile di `.input`.
3. **Elenco** (`.combo-box__list`): un `ul` con `role="listbox"`, nascosto con `hidden` quando non serve.
4. **Opzioni** (`.combo-box__option`): gli `li` con `role="option"`, uno per suggerimento.
5. **Messaggio di nessun risultato** (`.combo-box__empty`, facoltativo): un paragrafo con `role="status"`, sempre presente e vuoto. Il testo da mostrare sta in `data-message`: lo script lo inserisce quando nessuna opzione corrisponde e lo toglie quando torna un suggerimento. Non nasconderlo con `hidden`: molti screen reader non annunciano una regione che compare all'improvviso.
6. **Chip** (`.combo-box__chips`, solo modalità multipla): le scelte fatte, ciascuna con un pulsante per toglierla e un campo nascosto con il nome del campo, così il form invia tutte le scelte.
7. **Messaggio di errore** (`.field__message--error`, facoltativo): nel `.field`, nascosto finché l'invio non fallisce.

## Modalità

| Modalità | Come si attiva | Invio | Scelte |
|---|---|---|---|
| Singola | predefinita | sceglie e chiude l'elenco | un solo valore nel campo |
| Multipla | `data-multiple` sul contenitore `.combo-box` | aggiunge o toglie la scelta, l'elenco resta aperto | chip sotto il campo, inviate come campi nascosti |

In entrambe le modalità, `data-required` sul contenitore rende la scelta obbligatoria.

Nella modalità multipla l'elenco ha `aria-multiselectable="true"`. Ogni opzione scelta ha `aria-selected="true"` e un segno di spunta visivo (`.combo-box__option--selected`), che è decorativo: lo stato lo comunica `aria-selected`.

## Stati

| Stato | Come si ottiene | Cosa si vede |
|---|---|---|
| Chiuso | nessuna scrittura, o Esc | solo il campo, `aria-expanded="false"` |
| Aperto | scrittura o freccia giù | l'elenco sotto il campo, `aria-expanded="true"` |
| Opzione evidenziata | frecce o mouse | sfondo `surface.subtle`, testo in grassetto |
| Scelta | Invio o clic | singola: il campo prende il valore. Multipla: il chip compare |
| Nessun risultato | il testo non corrisponde a nessuna opzione | testo di `data-message` in `.combo-box__empty` |
| Errore | invio del form con un valore non valido | `aria-invalid="true"`, bordo `border.danger`, messaggio di errore collegato |

## Tastiera

La combo box deve funzionare senza mouse:

- **Freccia giù**: apre l'elenco se è chiuso, poi sposta l'evidenziazione in basso.
- **Freccia su**: apre l'elenco se è chiuso, evidenziando l'ultima opzione; poi sposta l'evidenziazione in alto.
- **Invio**: sceglie l'opzione evidenziata (o la toglie, nella modalità multipla, dove l'evidenziazione resta sulla voce). Senza evidenziazione non fa nulla, e nel form lascia il comportamento normale di invio.
- **Esc**: chiude l'elenco senza scegliere. Il testo scritto resta nel campo.
- **Backspace**: a campo vuoto, nella modalità multipla, toglie l'ultimo chip.
- **Tab**: esce dal campo e chiude l'elenco, senza scegliere. Il testo scritto resta nel campo, e viene controllato all'invio.

Non sono gestiti Home e Fine, Alt + frecce e la ricerca per prima lettera, che il modello di riferimento ARIA prevede come facoltativi.

Il focus resta sempre sul campo: l'opzione evidenziata si comunica con `aria-activedescendant`. Il pulsante di rimozione di un chip è raggiungibile con Tab e ha un nome (`aria-label="Rimuovi Italiano"`).

## Errore

Una combo box con valore obbligatorio segnala l'errore come il campo di testo, con tre elementi insieme:

- `aria-invalid="true"` sul campo, che attiva il bordo di errore;
- un messaggio di testo che dice che cosa scegliere, per esempio "Scegli un paese dall'elenco.";
- `aria-describedby` che collega il messaggio al campo.

Il messaggio compare quando l'utente invia il form, non mentre scrive: `combo-box.js` controlla il valore all'invio, mostra il messaggio, mette `aria-invalid`, aggiunge il messaggio ad `aria-describedby` e porta il focus sul campo. L'errore sparisce appena l'utente fa una scelta valida. Il messaggio va scritto nel `.field` con l'attributo `hidden`. Un valore è valido se corrisponde a un'opzione dell'elenco: scrivere un testo libero che non è nell'elenco è un errore, non una scelta. Nella modalità multipla con `data-required`, l'errore compare se non c'è nessuna scelta.

Il messaggio di nessun risultato è diverso dall'errore: non dice che il valore è sbagliato, ma che l'elenco non ha quel valore. Per questo ha `role="status"` e non è collegato come errore.

## Regole

- **Un'etichetta visibile**, come per ogni campo. Il placeholder non la sostituisce.
- **Il filtro non distingue maiuscole e minuscole**, e ignora gli spazi all'inizio e alla fine.
- **Un messaggio se non ci sono risultati**: un elenco vuoto senza spiegazione sembra rotto.
- **Il valore libero va validato all'invio**, con un messaggio di errore come nel capitolo 3. Lo fa `combo-box.js`: non serve un secondo script.
- **Preferisci il `select` nativo quando basta.** Una combo box fatta a mano è uno dei componenti su cui gli screen reader si comportano in modo più diverso: verificala con almeno due (per esempio NVDA e VoiceOver).
- **Altezza massima** dal token `--layout-list-max`: l'elenco scorre invece di coprire la pagina.
- **Nella modalità multipla, le scelte si vedono sempre** come chip, anche dopo che l'elenco si chiude. Non nasconderle dietro un conteggio.

## Esempio

```html
<div class="field">
  <label class="field__label" for="paese">Paese di residenza</label>
  <div class="combo-box">
    <input class="input combo-box__input" id="paese" type="text" role="combobox"
           autocomplete="off" aria-autocomplete="list"
           aria-expanded="false" aria-controls="paese-elenco">
    <ul class="combo-box__list" id="paese-elenco" role="listbox" hidden>
      <li class="combo-box__option" id="paese-it" role="option" aria-selected="false">Italia</li>
    </ul>
  </div>
</div>
```

Vedi `combo-box.html` per l'esempio completo: una scelta singola con errore, e una selezione multipla con chip. Il file `combo-box.js` gestisce la tastiera di entrambe.

## Storie

Il componente React `ComboBox` ha le sue storie in `src/ui/ComboBox.stories.tsx`: una per variante e per stato, compresi i casi difficili. Si aprono con `npm run storybook`, nel gruppo `Componenti/ComboBox`.
