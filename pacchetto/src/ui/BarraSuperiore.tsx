import type { MouseEvent, ReactNode } from 'react';
import { useTraduttore } from '../i18n';
import { Button } from './Button';
import '../../components/barra-superiore/barra-superiore.css';

// Barra superiore: la testata dell'applicazione, con il marchio a sinistra e la sessione a destra.
// Il componente non sa come si accede: mostra lo stato che riceve (utente collegato o no)
// e chiama onAccedi o onEsci. Il marchio (logo e nome) è dell'applicazione e arriva come contenuto.
export type UtenteCollegato = {
  nome: string;
};

export type BarraSuperioreProps = {
  // Logo e nome dell'azienda o del prodotto. Il logo è decorativo: il nome è il testo del link.
  marchio: ReactNode;
  // L'indirizzo della pagina iniziale: il marchio è un link.
  hrefMarchio: string;
  onNaviga?: (href: string) => void;
  utente: UtenteCollegato | null;
  onAccedi: () => void;
  onEsci: () => void;
};

// Le iniziali dell'avatar: la prima lettera delle prime due parole del nome.
function iniziali(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parola) => parola.charAt(0).toLocaleUpperCase())
    .join('');
}

function clicSemplice(evento: MouseEvent<HTMLAnchorElement>) {
  return evento.button === 0 && !evento.metaKey && !evento.ctrlKey && !evento.shiftKey && !evento.altKey;
}

export function BarraSuperiore({ marchio, hrefMarchio, onNaviga, utente, onAccedi, onEsci }: BarraSuperioreProps) {
  const { t } = useTraduttore();
  return (
    <header className="barra-superiore">
      <a
        className="barra-superiore__marchio"
        href={hrefMarchio}
        onClick={(evento) => {
          if (onNaviga && clicSemplice(evento)) {
            evento.preventDefault();
            onNaviga(hrefMarchio);
          }
        }}
      >
        {marchio}
      </a>
      <div className="barra-superiore__sessione" role="group" aria-label={t('sessione.area')}>
        {utente ? (
          <>
            <span className="barra-superiore__avatar" aria-hidden="true">
              {iniziali(utente.nome)}
            </span>
            <span className="barra-superiore__utente">{utente.nome}</span>
            <Button variant="secondary" onClick={onEsci}>
              {t('sessione.esci')}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onAccedi}>
            {t('sessione.accedi')}
          </Button>
        )}
      </div>
    </header>
  );
}
