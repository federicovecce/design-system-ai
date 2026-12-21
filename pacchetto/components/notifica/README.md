# Notifica

Messaggio che resta nella pagina e dice che cosa è successo. Il lettore di schermo lo annuncia quando il testo cambia.

## Quando usarla

- Per l'esito di un'azione: "3 ordini eliminati."
- Per un errore che riguarda la pagina, non un campo: "L'eliminazione non è riuscita."

Non usarla per chiedere una decisione: la conferma è una `Card` nella pagina, come nel capitolo 15. Non usarla per l'errore di un campo: lo mostra `Input`. Non è una notifica temporanea (toast): non sparisce da sola.

## Toni

| Tono | Aspetto | Ruolo |
|---|---|---|
| `informativo` | bordo e testo normali | `role="status"`: annunciata senza interrompere |
| `errore` | bordo e testo di pericolo | `role="alert"`: annunciata subito |

## Stati

- **Con testo**: il messaggio visibile.
- **Vuota** (`notifica--vuota`): la regione resta nella pagina e non occupa spazio.

## Regole

- **La regione esiste sempre**, anche vuota: mettila nella pagina dall'inizio e cambia solo il testo. Non scrivere `{esito && <Notifica …>}`.
- **Una regione per tono.** Non cambiare `tono` a una regione che ha già un testo: cambia anche il ruolo, e l'annuncio non è garantito.
- **Il testo arriva già tradotto**, con il plurale giusto. Il componente non ha testi suoi.
- **Un errore dice che cosa non è successo e che cosa fare.**
- **Non spostare il focus sulla notifica**: è la regione a farsi leggere.
- **Limite noto.** Due testi uguali di seguito non vengono riannunciati.

## Storie

`src/ui/Notifica.stories.tsx`: informativo, errore, vuota, tema scuro. I testi sono chiavi di `src/i18n/messaggi.ts`.
