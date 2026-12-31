import { useEffect, useRef, type Ref } from 'react';
import { useLocation } from 'react-router';
import { useAppTranslator, type MessageKey } from '../i18n/translator';

// The focus goes to the title on every page change, so whoever uses the keyboard or a
// screen reader knows that the page has changed. The external ref lets a page
// bring the focus back to the title after an action (for example after a deletion).
export function Title({
  messageKey,
  variables,
  ref,
}: {
  messageKey: MessageKey;
  variables?: Record<string, string | number>;
  ref?: Ref<HTMLHeadingElement>;
}) {
  const { t } = useAppTranslator();
  const inner = useRef<HTMLHeadingElement | null>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    inner.current?.focus();
  }, [pathname]);

  function attach(element: HTMLHeadingElement | null) {
    inner.current = element;
    if (typeof ref === 'function') ref(element);
    else if (ref) ref.current = element;
  }

  return (
    <h1 ref={attach} tabIndex={-1}>
      {t(messageKey, variables)}
    </h1>
  );
}
