import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { useTraduttoreApp, type Chiave } from '../i18n/traduttore';

// Il focus va al titolo a ogni cambio di pagina, così chi usa la tastiera o uno
// screen reader sa che la pagina è cambiata.
export function Titolo({ chiave }: { chiave: Chiave }) {
  const { t } = useTraduttoreApp();
  const ref = useRef<HTMLHeadingElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    ref.current?.focus();
  }, [pathname]);
  return (
    <h1 ref={ref} tabIndex={-1}>
      {t(chiave)}
    </h1>
  );
}
