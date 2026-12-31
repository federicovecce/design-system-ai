import type { ReactNode } from 'react';
import '../../components/notifica/notifica.css';

// Notifica: comunica l'esito di un'azione. Il testo arriva già tradotto, come per Button.
// "errore" usa role="alert" (letto subito); "informativo" usa role="status" (letto quando serve).
// Il testo è facoltativo: una regione di stato viene letta solo se esiste già quando il testo
// cambia. La pagina la tiene sempre presente, vuota, e le dà il testo quando arriva l'esito.
export type NotificaProps = {
  tono: 'informativo' | 'errore';
  children?: ReactNode;
};

export function Notifica({ tono, children }: NotificaProps) {
  const vuota = children === undefined || children === null || children === false || children === '';
  return (
    <div
      className={`notifica notifica--${tono}${vuota ? ' notifica--vuota' : ''}`}
      role={tono === 'errore' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
