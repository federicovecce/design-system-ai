import { useTranslator } from '../i18n';
import '../../components/loading/loading.css';

// Loading placeholder: tells the reader that the screen is loading.
// The text is read by the screen reader (role="status"); the graphic bar is hidden from readers.
export function Loading() {
  const { t } = useTranslator();
  return (
    <div className="loading">
      <p role="status">{t('loading.text')}</p>
      <div className="loading__bar" aria-hidden="true" />
    </div>
  );
}
