import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';
import '../../components/dialogo/dialogo.css';

// Dialogo di conferma: chiede una scelta prima di un'azione (per esempio eliminare).
// Usa l'elemento nativo <dialog>: il focus resta dentro, Esc chiude, il resto della pagina è inerte.
// Il pulsante di conferma è "danger" quando l'azione è distruttiva. Il focus parte da "Annulla".
export type DialogoProps = {
  aperto: boolean;
  titolo: string;
  children: ReactNode;
  etichettaAnnulla: string;
  etichettaConferma: string;
  pericolo?: boolean;
  onAnnulla: () => void;
  onConferma: () => void;
};

export function Dialogo({
  aperto,
  titolo,
  children,
  etichettaAnnulla,
  etichettaConferma,
  pericolo = false,
  onAnnulla,
  onConferma,
}: DialogoProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titoloId = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aperto && !dialogo.open) dialogo.showModal();
    if (!aperto && dialogo.open) dialogo.close();
  }, [aperto]);

  return (
    <dialog
      ref={ref}
      className="dialogo"
      aria-labelledby={titoloId}
      onCancel={(evento) => {
        evento.preventDefault();
        onAnnulla();
      }}
    >
      <h2 id={titoloId} className="dialogo__titolo">{titolo}</h2>
      <div className="dialogo__testo">{children}</div>
      <div className="dialogo__azioni">
        <Button variant="secondary" onClick={onAnnulla}>{etichettaAnnulla}</Button>
        <Button variant={pericolo ? 'danger' : 'primary'} onClick={onConferma}>{etichettaConferma}</Button>
      </div>
    </dialog>
  );
}
