import { useTranslator } from '../i18n';
import { Button } from './Button';
import '../../components/pagination/pagination.css';

// Pagination: chooses the page of a list. Pages start from 1.
// The component does not load data: whoever uses the component decides what happens in onChange.
export type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const { t } = useTranslator();
  const total = Math.max(1, totalPages);
  return (
    <nav aria-label={t('pagination.navigation')} className="pagination">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        {t('pagination.previous')}
      </Button>
      <span className="pagination__status" aria-live="polite">
        {t('pagination.status', { n: page, total })}
      </span>
      <Button variant="secondary" disabled={page >= total} onClick={() => onChange(page + 1)}>
        {t('pagination.next')}
      </Button>
    </nav>
  );
}
