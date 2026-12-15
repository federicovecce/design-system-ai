import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { App } from './App';
import { PreferenzeProvider } from './preferenze/PreferenzeProvider';

// Il router con dati serve a bloccare l'uscita da un form con modifiche (passo C10, useBlocker).
const router = createBrowserRouter([{ path: '*', element: <App /> }]);

// Le preferenze (lingua, formato, fuso, tema) stanno sopra il router: ogni schermata le legge.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreferenzeProvider>
      <RouterProvider router={router} />
    </PreferenzeProvider>
  </StrictMode>,
);
