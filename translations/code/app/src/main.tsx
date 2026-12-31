import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { App } from './App';
import { PreferencesProvider } from './preferences/PreferencesProvider';
import { SessionProvider } from './session/SessionProvider';

// The data router is needed to block leaving a form with changes (step C10, useBlocker).
// The base is '/' in development and '/design-system-ai/' in the GitHub Pages build (build:pages script).
const router = createBrowserRouter([{ path: '*', element: <App /> }], { basename: import.meta.env.BASE_URL });

// The preferences (language, format, time zone, theme) and the session sit above the router: every screen reads them.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreferencesProvider>
      <SessionProvider>
        <RouterProvider router={router} />
      </SessionProvider>
    </PreferencesProvider>
  </StrictMode>,
);
