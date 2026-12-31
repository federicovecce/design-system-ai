import { useEffect, useRef, type Ref } from 'react';
import { useLocation } from 'react-router';
import { useTraduttoreApp, type Chiave } from '../i18n/traduttore';

// Il focus va al titolo a ogni cambio di pagina, così chi usa la tastiera o uno
// lettore di schermo sa che la pagina è cambiata. Il ref esterno permette a una pagina
// di riportare il focus sul titolo dopo un'azione (per esempio dopo un'eliminazione).
export function Titolo({
  chiave,
  variabili,
  ref,
}: {
  chiave: Chiave;
  variabili?: Record<string, string | number>;
  ref?: Ref<HTMLHeadingElement>;
}) {
  const { t } = useTraduttoreApp();
  const interno = useRef<HTMLHeadingElement | null>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    interno.current?.focus();
  }, [pathname]);

  function collega(elemento: HTMLHeadingElement | null) {
    interno.current = elemento;
    if (typeof ref === 'function') ref(elemento);
    else if (ref) ref.current = elemento;
  }

  return (
    <h1 ref={collega} tabIndex={-1}>
      {t(chiave, variabili)}
    </h1>
  );
}
