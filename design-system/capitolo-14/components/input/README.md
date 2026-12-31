# Input

Campo di testo con etichetta e messaggio. È il secondo componente base del sistema, dopo il pulsante.

## Quando usarlo

- Per chiedere all'utente un testo libero o un valore breve: email, nome, codice.
- Non usarlo per scegliere tra opzioni predefinite: per quello servono un menu a tendina (`<select class="input">`, descritto più sotto) o dei pulsanti radio (non ancora nel sistema).

## Anatomia

Un campo è sempre composto da tre parti, nell'ordine:

1. **Etichetta** (`.field__label`): dice che cosa va inserito. È sempre visibile.
2. **Campo** (`.input`): dove l'utente scrive.
3. **Messaggio** (`.field__message`, facoltativo): un aiuto, oppure un errore (`.field__message--error`).

Le tre parti stanno in un contenitore `.field`.

## Stati

| Stato | Come si ottiene | Aspetto |
|---|---|---|
| Default | nessun attributo | bordo `border.input`, sfondo bianco |
| Focus | tastiera o clic, `:focus-visible` | contorno `focus`, sempre visibile |
| Errore | `aria-invalid="true"` | bordo `border.danger`, messaggio in `text.danger` |
| Sola lettura | `readonly` | sfondo `surface.subtle`, testo e bordo a contrasto pieno |
| Disabilitato | `disabled` | sfondo `surface.subtle`, testo attenuato |

Il componente non ha uno stato *hover*: il campo non cambia aspetto al passaggio del mouse. È una scelta: un cambio di colore al passaggio fa pensare a un elemento cliccabile, e un campo non lo è.

## Regole

- **Ogni campo ha un'etichetta visibile**, collegata con `for` all'`id` del campo. Il placeholder non sostituisce l'etichetta: scompare appena si scrive, e per chi usa un lettore di schermo può non essere letto.
- **Un errore ha tre elementi:** `aria-invalid="true"` sul campo, un messaggio di testo, e il collegamento tra i due con `aria-describedby`. Il colore del bordo da solo non basta.
- **Il messaggio dice cosa fare**, non solo che c'è un problema: "La password deve avere almeno 8 caratteri", non "Errore".
- **Il bordo dei campi usa `border.input`**, che raggiunge 3:1 sul bianco. Non sostituirlo con `border.default`, che è più chiaro e non basta a identificare il campo.
- **Ogni messaggio è collegato al campo** con `aria-describedby`, anche quello di aiuto: così lo screen reader lo legge quando l'utente entra nel campo.
- **Tipo e `autocomplete` giusti.** `type="email"`, `type="tel"`, `autocomplete="email"`, `autocomplete="tel"`: il telefono mostra la tastiera adatta e il browser può compilare il campo.
- **Sola lettura o disabilitato?** Un valore che l'utente deve leggere o copiare (un codice, un numero d'ordine) è `readonly`: resta raggiungibile e leggibile. `disabled` è per un campo che ora non si può usare, e il motivo va scritto nel messaggio.
- **Campi obbligatori.** Se quasi tutti i campi sono obbligatori, segna quelli facoltativi con "(facoltativo)" nell'etichetta; altrimenti segna gli obbligatori. Usa l'attributo `required`, e metti `novalidate` sul form se mostri i tuoi messaggi invece di quelli del browser.
- **Menu a tendina: `<select class="input">`.** Per scegliere tra poche opzioni (fino a sette o otto) usa il `select` nativo con la classe `input`: stessa etichetta, stessi messaggi, stessi stati. Per elenchi lunghi da filtrare c'è la combo box.
- **Non rimuovere il focus visibile.**

## Esempio

```html
<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" name="email" type="email" autocomplete="email">
</div>
```

Vedi `input.html` per il campo in errore e quello disabilitato.

## Storie

Il componente React `Input` ha le sue storie in `src/ui/Input.stories.tsx`: una per variante e per stato, compresi i casi difficili. Si aprono con `npm run storybook`, nel gruppo `Componenti/Input`.

Nei temi: `StatiTemaChiaro` e `StatiTemaScuro` mostrano tutti gli stati del campo nei due temi.
