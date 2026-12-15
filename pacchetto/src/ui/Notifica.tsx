import type { ReactNode } from 'react';
import '../../components/notifica/notifica.css';

// Notifica: comunica l'esito di un'azione. Il testo arriva già tradotto, come per Button.
// "errore" usa role="alert" (letto subito); "informativo" usa role="status" (letto quando serve).
export type NotificaProps = {
  tono: 'informativo' | 'errore';
  children: ReactNode;
};

export function Notifica({ tono, children }: NotificaProps) {
  return (
    <div className={`notifica notifica--${tono}`} role={tono === 'errore' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
