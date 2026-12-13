# Combo box

Campo di testo con un elenco di suggerimenti che si filtra mentre si scrive. Serve quando l'utente può scrivere un valore libero, ma di solito sceglie tra molte opzioni note: un paese, una città, un prodotto.

## Quando usarla

- Per un elenco lungo, per esempio più di sette o otto voci, dove un menu a tendina obbliga a scorrere.
- Quando l'utente conosce già il valore, o ne conosce le prime lettere.

Non usarla per una scelta tra poche opzioni, come sì o no o tre tipi di spedizione: per quelle servono pulsanti radio o un menu a tendina, che il sistema non ha ancora.

## Anatomia

1. **Etichetta** (`.field__label`): come nel campo di testo, sempre visibile.
2. **Campo** (`.combo-box__input`): un campo con `role="combobox"`. Riusa lo stile di `.input`.
3. **Elenco** (`.combo-box__list`): un `ul` con `role="listbox"`, nascosto con `hidden` quando non serve.
4. **Opzioni** (`.combo-box__option`): gli `li` con `role="option"`, uno per suggerimento.

## Stati

| Stato | Come si ottiene | Aspetto |
|---|---|---|
| Chiuso | `hidden` sull'elenco, `aria-expanded="false"` | solo il campo |
| Aperto | scrivendo o con la freccia giù | elenco sotto il campo |
| Opzione evidenziata | frecce o mouse | sfondo `surface.subtle`, testo in grassetto |
| Scelta | Invio o clic | il valore del campo diventa l'opzione, `aria-selected="true"` |

## Tastiera

La combo box deve funzionare senza mouse. Il comportamento è questo, ed è implementato in `combo-box.js`:

- **Freccia giù**: apre l'elenco se è chiuso, poi sposta l'evidenziazione in basso.
- **Freccia su**: sposta l'evidenziazione in alto.
- **Invio**: sceglie l'opzione evidenziata. Senza evidenziazione, Invio non fa nulla.
- **Esc**: chiude l'elenco e lascia il valore com'era.
- **Tab**: esce dal campo senza scegliere. Il valore resta quello scritto.

Il focus resta sempre sul campo: l'opzione evidenziata si comunica con `aria-activedescendant`, non spostando il focus. È il modello che usano gli screen reader per leggere l'opzione giusta.

## Regole

- **Un'etichetta visibile**, come per ogni campo. Il placeholder non la sostituisce.
- **Il filtro non distingue maiuscole e minuscole**, e ignora gli spazi all'inizio e alla fine.
- **Un messaggio se non ci sono risultati**, per esempio "Nessun paese trovato". Un elenco vuoto senza spiegazione sembra rotto.
- **Il valore scritto a mano è accettato solo se è valido**: se il campo deve avere un valore dell'elenco, la validazione va fatta al momento dell'invio, con un messaggio di errore come nel capitolo 3.
- **Altezza massima** dal token `--layout-list-max`: l'elenco scorre invece di coprire la pagina.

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

Vedi `combo-box.html` per l'esempio completo, con il file `combo-box.js` che gestisce la tastiera.
