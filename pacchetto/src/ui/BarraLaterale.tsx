import type { MouseEvent } from 'react';
import { useTraduttore } from '../i18n';
import '../../components/barra-laterale/barra-laterale.css';

// Barra laterale: la navigazione principale dell'applicazione, sempre visibile.
// Il componente non conosce il router: riceve le voci e la voce corrente, e con onNaviga
// lascia all'applicazione il cambio di pagina. I link restano link veri (href), così
// il clic con Ctrl o con il tasto centrale apre la pagina in una scheda nuova.
export type VoceNavigazione = {
  href: string;
  etichetta: string;
};

export type BarraLateraleProps = {
  voci: VoceNavigazione[];
  // L'href della voce della pagina attuale: riceve aria-current="page".
  corrente?: string;
  // Se c'è, un clic semplice non ricarica la pagina: l'applicazione naviga da sé.
  onNaviga?: (href: string) => void;
};

function clicSemplice(evento: MouseEvent<HTMLAnchorElement>) {
  return evento.button === 0 && !evento.metaKey && !evento.ctrlKey && !evento.shiftKey && !evento.altKey;
}

export function BarraLaterale({ voci, corrente, onNaviga }: BarraLateraleProps) {
  const { t } = useTraduttore();
  return (
    <nav className="barra-laterale" aria-label={t('navigazione.principale')}>
      <ul className="barra-laterale__elenco">
        {voci.map((voce) => (
          <li key={voce.href}>
            <a
              className="barra-laterale__voce"
              href={voce.href}
              aria-current={voce.href === corrente ? 'page' : undefined}
              onClick={(evento) => {
                if (onNaviga && clicSemplice(evento)) {
                  evento.preventDefault();
                  onNaviga(voce.href);
                }
              }}
            >
              {voce.etichetta}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
