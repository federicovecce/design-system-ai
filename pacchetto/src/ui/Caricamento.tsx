import { useTraduttore } from '../i18n';
import '../../components/caricamento/caricamento.css';

// Segnaposto di caricamento: dice a chi legge che la schermata sta caricando.
// Il testo è letto dallo screen reader (role="status"); la barra grafica è nascosta ai lettori.
export function Caricamento() {
  const { t } = useTraduttore();
  return (
    <div className="caricamento">
      <p role="status">{t('caricamento.testo')}</p>
      <div className="caricamento__barra" aria-hidden="true" />
    </div>
  );
}
