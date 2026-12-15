import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { LinguaProvider } from '@federicovecce/design-system';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LinguaProvider lingua="it">
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </LinguaProvider>
  </StrictMode>,
);
