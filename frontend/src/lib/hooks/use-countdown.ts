"use client";

import { useEffect, useRef, useState } from "react";
import { getSupabaseUrl } from "@/lib/supabase/client";

/**
 * Desfase entre el reloj del dispositivo y el del servidor. Los temporizadores
 * se calculan con la hora del servidor para que todos los clientes coincidan.
 */
let serverOffsetMs: number | null = null;
let offsetPromise: Promise<number> | null = null;

function getServerOffset(): Promise<number> {
  if (serverOffsetMs !== null) return Promise.resolve(serverOffsetMs);

  if (!offsetPromise) {
    offsetPromise = (async () => {
      try {
        const response = await fetch(`${getSupabaseUrl()}/auth/v1/health`);
        const dateHeader = response.headers.get("date");
        if (dateHeader) {
          serverOffsetMs = new Date(dateHeader).getTime() - Date.now();
          return serverOffsetMs;
        }
      } catch {
        // Sin conexión: se usa el reloj local.
      }
      serverOffsetMs = 0;
      return 0;
    })();
  }

  return offsetPromise;
}

type CountdownState = { key: string; seconds: number };

/** Cuenta atrás en segundos desde `startedAt`, con el reloj del servidor. */
export function useCountdown(
  startedAt: string | null,
  limitSeconds: number
): number {
  const key = `${startedAt ?? "idle"}:${limitSeconds}`;
  const [state, setState] = useState<CountdownState>({
    key,
    seconds: limitSeconds,
  });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!startedAt) return;

    let cancelled = false;
    const startedMs = new Date(startedAt).getTime();

    getServerOffset().then((offset) => {
      if (cancelled) return;

      const tick = () => {
        const elapsed = (Date.now() + offset - startedMs) / 1000;
        setState({
          key,
          seconds: Math.max(0, Math.ceil(limitSeconds - elapsed)),
        });
      };

      tick();
      timerRef.current = setInterval(tick, 250);
    });

    return () => {
      cancelled = true;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startedAt, limitSeconds, key]);

  // Si la pregunta cambió, el valor anterior no aplica: se muestra el límite.
  return state.key === key ? state.seconds : limitSeconds;
}
