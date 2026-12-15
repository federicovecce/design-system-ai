import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, LinguaProvider, useTraduttore } from '@federicovecce/design-system';

function Prova() {
  const { t } = useTraduttore();
  return (
    <main className="p-lg">
      <Button variant="primary">{t('azione.salva')}</Button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LinguaProvider lingua="it">
      <Prova />
    </LinguaProvider>
  </StrictMode>,
);
