import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { App } from './App';
import { PreferenzeProvider } from './preferenze/PreferenzeProvider';
import { SessioneProvider } from './sessione/SessioneProvider';

// Il router con dati serve a bloccare l'uscita da un form con modifiche (passo C10, useBlocker).
// La base è '/' in sviluppo e '/design-system-ai/' nella build per GitHub Pages (script build:pages).
const router = createBrowserRouter([{ path: '*', element: <App /> }], { basename: import.meta.env.BASE_URL });

// Le preferenze (lingua, formato, fuso, tema) e la sessione stanno sopra il router: ogni schermata le legge.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreferenzeProvider>
      <SessioneProvider>
        <RouterProvider router={router} />
      </SessioneProvider>
    </PreferenzeProvider>
  </StrictMode>,
);
