"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { fetchSession } from "@/lib/api/auth";
import type { Session } from "@/lib/api/types";

type SessionContextValue = {
  session: Session | null;
  loading: boolean;
  /** Vuelve a consultar la sesión al backend (tras login o logout). */
  refresh: () => Promise<Session | null>;
};

const SessionContext = createContext<SessionContextValue>({
  session: null,
  loading: true,
  refresh: async () => null,
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (): Promise<Session | null> => {
    try {
      const nextSession = await fetchSession();
      setSession(nextSession);
      return nextSession;
    } catch {
      setSession(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetchSession()
      .then((nextSession) => {
        if (cancelled) return;
        setSession(nextSession);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setSession(null);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SessionContext.Provider value={{ session, loading, refresh }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  return useContext(SessionContext);
}
