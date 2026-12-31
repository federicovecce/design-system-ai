# Card

Contenitore per un gruppo di informazioni che stanno insieme: un ordine, un profilo, una spedizione.

## Quando usarla

- Per raggruppare informazioni correlate che l'utente legge in blocco.
- Quando serve separare visivamente più gruppi nella stessa schermata.

Non usarla per tutto: una pagina fatta di sole card perde gerarchia, e l'utente non capisce quale sia la cosa più importante.

## Anatomia

1. **Titolo** (`.card__title`): un titolo di sezione. Usa un elemento `h2` o `h3`, a seconda della gerarchia della pagina, non un `div`.
2. **Corpo** (`.card__body`): il contenuto, di solito un paragrafo.
3. **Azioni** (`.card__actions`, facoltativo): i pulsanti o i link che l'utente può usare.

## Varianti

- **`tono="predefinito"`** (il valore se manca): la card informativa.
- **`tono="pericolo"`**: la conferma di un'azione distruttiva, per esempio l'eliminazione. Il bordo usa il ruolo `border.danger`. Il pulsante che esegue l'azione è `danger`, non `primary`. Il tono non cambia il testo: il titolo e la frase dicono che cosa succede.

## Stati

La card non ha stati interattivi. Non cambia aspetto al passaggio del mouse, e non è un elemento da premere. Le azioni dentro la card sono elementi a sé, e hanno i loro stati: quelli del pulsante.

## Regole

- **La card non è cliccabile nel suo insieme.** Non mettere un `onclick` su un `div` che è una card: chi usa la tastiera non lo raggiunge, e lo screen reader non lo annuncia come azione. Se serve un'azione, usa un pulsante o un link dentro la card.
- **Il titolo è un titolo vero.** Usa `h2` o `h3`, così chi naviga con lo screen reader trova la card nell'elenco dei titoli.
- **Niente ombre, per ora.** La card si distingue con il bordo `border.default`. Un token per le ombre non esiste ancora nel sistema: lo aggiungeremo solo quando serve davvero.
- **La variante `primary` solo se la card è il contenuto principale della schermata.** In un elenco di card, le azioni sono `secondary` o link: dieci card con dieci pulsanti primari non hanno più un'azione principale.
- **Un link con l'aspetto di pulsante va bene** se l'azione porta a un'altra pagina, come "Vedi dettagli": l'elemento resta un `<a>`, la classe `button` cambia solo l'aspetto.

## Esempio

```html
<article class="card">
  <h2 class="card__title">Ordine n. 1042</h2>
  <p class="card__body">Consegna prevista giovedì.</p>
  <div class="card__actions">
    <a class="button button--primary" href="#">Vedi dettagli</a>
  </div>
</article>
```

Vedi `card.html` per una card con azioni e una senza.

## Storie

Il componente React `Card` ha le sue storie in `src/ui/Card.stories.tsx`: una per variante e per stato, compresi i casi difficili. Si aprono con `npm run storybook`, nel gruppo `Componenti/Card`.
