// The user's session. The prototype has no authentication server (outside the scope
// of appendix C): signing in means typing a name, which is remembered in the browser.
// With a real server, signIn and signOut will call the server; the pages do not change.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { SignedInUser } from '@federicovecce/design-system';

const STORAGE_KEY = 'orders.session';

// The browser can block local storage: in that case the session lasts only for this visit.
function readUser(): SignedInUser | null {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as unknown;
    if (raw && typeof raw === 'object' && typeof (raw as { name?: unknown }).name === 'string') {
      const name = (raw as { name: string }).name.trim();
      return name ? { name } : null;
    }
  } catch {
    // A broken value counts as no session.
  }
  return null;
}

function writeUser(user: SignedInUser | null) {
  try {
    if (user) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing saved: the session stays for this visit.
  }
}

type SessionValue = {
  user: SignedInUser | null;
  signIn: (name: string) => void;
  signOut: () => void;
};

const Context = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SignedInUser | null>(readUser);

  const signIn = useCallback((name: string) => {
    const signedIn = { name: name.trim() };
    writeUser(signedIn);
    setUser(signedIn);
  }, []);

  const signOut = useCallback(() => {
    writeUser(null);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(Context);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}
