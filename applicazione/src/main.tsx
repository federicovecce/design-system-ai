import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { LinguaProvider } from '@federicovecce/design-system';
import { App } from './App';

// Il router con dati serve a bloccare l'uscita da un form con modifiche (passo C10, useBlocker).
const router = createBrowserRouter([{ path: '*', element: <App /> }]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LinguaProvider lingua="it">
      <RouterProvider router={router} />
    </LinguaProvider>
  </StrictMode>,
);
