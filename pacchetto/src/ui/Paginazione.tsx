import { useTraduttore } from '../i18n';
import { Button } from './Button';
import '../../components/paginazione/paginazione.css';

// Paginazione: sceglie la pagina di un elenco. Pagine a partire da 1.
// Il componente non carica dati: chi usa il componente decide che cosa succede in onCambia.
export type PaginazioneProps = {
  pagina: number;
  pagineTotali: number;
  onCambia: (pagina: number) => void;
};

export function Paginazione({ pagina, pagineTotali, onCambia }: PaginazioneProps) {
  const { t } = useTraduttore();
  const totale = Math.max(1, pagineTotali);
  return (
    <nav aria-label={t('paginazione.navigazione')} className="paginazione">
      <Button variant="secondary" disabled={pagina <= 1} onClick={() => onCambia(pagina - 1)}>
        {t('paginazione.precedente')}
      </Button>
      <span className="paginazione__stato" aria-live="polite">
        {t('paginazione.stato', { n: pagina, totale })}
      </span>
      <Button variant="secondary" disabled={pagina >= totale} onClick={() => onCambia(pagina + 1)}>
        {t('paginazione.successiva')}
      </Button>
    </nav>
  );
}
