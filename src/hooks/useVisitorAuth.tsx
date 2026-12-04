import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { validateVisitorSession } from '../services/visitorApi';
import type { VisitorSessionState } from '../types';

const SESSION_STORAGE_KEY = 'ola_visitor_session';

interface VisitorAuthContextValue {
  session: VisitorSessionState | null;
  isCheckingSession: boolean;
  isUnlocked: boolean;
  unlockedByUserAction: boolean;
  unlockWithSession: (session: VisitorSessionState) => void;
  lockSession: () => void;
}

const VisitorAuthContext = createContext<VisitorAuthContextValue | undefined>(undefined);

function readStoredSession(): VisitorSessionState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VisitorSessionState;
    if (!parsed?.token || !parsed?.expiresAt) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export const VisitorAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [session, setSession] = useState<VisitorSessionState | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);
  const [unlockedByUserAction, setUnlockedByUserAction] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const stored = readStoredSession();

    if (!stored) {
      setIsCheckingSession(false);
      return;
    }

    validateVisitorSession(stored.token).then((valid) => {
      if (!active) return;
      if (valid) {
        setSession(stored);
      } else {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
        setSession(null);
      }
      setIsCheckingSession(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const unlockWithSession = useCallback((nextSession: VisitorSessionState) => {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    setUnlockedByUserAction(true);
    setSession(nextSession);
  }, []);

  const lockSession = useCallback(() => {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    setUnlockedByUserAction(false);
    setSession(null);
  }, []);

  return (
    <VisitorAuthContext.Provider
      value={{
        session,
        isCheckingSession,
        isUnlocked: Boolean(session?.token),
        unlockedByUserAction,
        unlockWithSession,
        lockSession,
      }}
    >
      {children}
    </VisitorAuthContext.Provider>
  );
};

export function useVisitorAuth(): VisitorAuthContextValue {
  const ctx = useContext(VisitorAuthContext);
  if (!ctx) {
    throw new Error('useVisitorAuth must be used within VisitorAuthProvider');
  }
  return ctx;
}
