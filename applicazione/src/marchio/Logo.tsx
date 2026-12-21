// Il logo di Acme s.r.l.: una "A" stilizzata, una vetta, in un quadrato con gli angoli arrotondati.
// È un marchio inventato per l'esempio. I colori sono ruoli del tema (fill-action-primary,
// fill-text-on-action), così il logo segue il tema chiaro e quello scuro senza condizioni nel codice.
// È decorativo: il nome dell'azienda è scritto accanto, ed è quello che il lettore di schermo legge.
export function Logo() {
  return (
    <svg className="size-(--space-xl) shrink-0" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect className="fill-action-primary" width="32" height="32" rx="8" />
      <path className="fill-text-on-action" d="M16 6 L26 25 H21.4 L16 14.6 L10.6 25 H6 Z" />
      <path className="fill-text-on-action" d="M12.6 20.5 H19.4 L20.6 23 H11.4 Z" />
    </svg>
  );
}
