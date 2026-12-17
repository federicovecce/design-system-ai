# Notifica

Messaggio che comunica l'esito di un'azione: "3 ordini eliminati", "Il salvataggio non è riuscito".

## Quando usarla

- Per l'esito di un'azione che l'utente ha appena fatto, nella stessa schermata.
- Per un errore che riguarda la schermata intera, per esempio dati che non si caricano.

Non usarla per l'errore di un campo: quello sta sotto il campo, con `Input`. Non usarla come notifica temporanea che sparisce da sola (toast): il sistema non la ha.

## Anatomia

1. **Contenitore** (`.notifica`): un `div` con il ruolo che dice allo screen reader quando leggerla.
2. **Testo**: il messaggio, già tradotto. È facoltativo: senza testo la notifica è vuota.

## Varianti

- **`tono="informativo"`**: `role="status"`. Lo screen reader legge il testo quando ha finito quello che stava leggendo.
- **`tono="errore"`**: `role="alert"`. Lo screen reader lo legge subito. Il bordo usa `border.danger` e il testo `text.danger`, ma il messaggio dice da solo che è un errore: il colore non basta.

## Stati

- **Con testo**: il messaggio visibile.
- **Vuota** (`notifica--vuota`): la regione resta nella pagina e nell'albero di accessibilità, ma non occupa spazio. Serve a far leggere il testo quando arriva: una regione che nasce insieme al testo spesso non viene letta.

## Regole

- **La notifica esiste prima dell'esito.** La pagina la mette vuota al caricamento e le dà il testo quando l'azione finisce. Non scrivere `{esito && <Notifica …>}`.
- **Il testo dice che cosa è successo**, con il numero se c'è: "3 ordini eliminati", non "Operazione completata".
- **Un errore dice che cosa fare**, se si può: "Riprova", "Controlla la connessione".
- **Non spostare il focus sulla notifica.** È la regione a farsi leggere: il focus resta dove l'utente lavorava.

## Esempio

```tsx
const [esito, setEsito] = useState('');

<Notifica tono="informativo">{esito}</Notifica>
```

## Storie

Il componente React `Notifica` ha le sue storie in `src/ui/Notifica.stories.tsx`: `Informativo`, `Errore` e `Vuota`. Si aprono con `npm run storybook`, nel gruppo `Componenti/Notifica`.
