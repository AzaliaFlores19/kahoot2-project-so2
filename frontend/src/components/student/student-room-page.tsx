"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { LogoLink } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { JoinForm, type JoinValues } from "@/components/student/join-form";
import { PlayView } from "@/components/student/play-view";
import { StudentLobby } from "@/components/student/student-lobby";
import { StudentResults } from "@/components/student/student-results";
import { getSupabase } from "@/lib/supabase/client";
import { joinRoom } from "@/lib/supabase/players";
import { getRoomByCode, getRoomById } from "@/lib/supabase/rooms";
import type { Room } from "@/lib/supabase/types";

export function StudentRoomPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetCode = searchParams.get("codigo")?.trim().toUpperCase() || undefined;

  const [room, setRoom] = useState<Room | null>(null);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState("0");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const roomId = room?.id ?? null;

  useEffect(() => {
    if (!roomId) return;

    let cancelled = false;
    const supabase = getSupabase();

    const channel = supabase
      .channel(`student-room-${roomId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
        (payload) => {
          if (!cancelled) setRoom(payload.new as Room);
        }
      )
      .subscribe();

    // Respaldo por si el WebSocket no entrega los cambios.
    const poll = setInterval(async () => {
      try {
        const fresh = await getRoomById(roomId);
        if (fresh && !cancelled) setRoom(fresh);
      } catch {
        // Se reintenta en el siguiente ciclo.
      }
    }, 2000);

    return () => {
      cancelled = true;
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  const checkCode = useCallback(async (rawCode: string): Promise<string | null> => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return "Ingresa el código de la sala.";

    try {
      const found = await getRoomByCode(code);
      if (!found) return "No existe una sala con ese código.";
      if (found.status === "closed") return "Esa sala ya cerró.";
      return null;
    } catch {
      return "No se pudo consultar la sala. Intenta de nuevo.";
    }
  }, []);

  const handleJoin = async (values: JoinValues) => {
    if (joining) return;

    setJoining(true);
    setError(null);

    try {
      const response = await joinRoom(values.code, values.nickname, values.avatar);
      if (!response.ok) {
        setError(response.error);
        return;
      }

      setNickname(response.nickname);
      setAvatar(values.avatar);
      setRoom(response.room);
    } catch {
      setError("No se pudo unir. Intenta de nuevo.");
    } finally {
      setJoining(false);
    }
  };

  if (!room) {
    return (
      <div className="flex min-h-screen flex-col border-t-4 border-accent-fill">
        <header className="border-b border-line">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 sm:px-6">
            <LogoLink size="md" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/docente/login"
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-accent/25 bg-accent-soft/60 px-3 text-[13px] font-semibold text-accent transition-colors hover:border-accent/50 hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                Soy docente
                <ArrowUpRight size={14} aria-hidden />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex flex-1 items-start justify-center px-5 py-10 sm:items-center sm:py-14">
          <div className="w-full max-w-md animate-rise">
            <JoinForm
              presetCode={presetCode}
              busy={joining}
              error={error}
              onCheckCode={checkCode}
              onSubmit={handleJoin}
            />

            <p className="mt-4 flex items-center justify-center gap-2 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-fill" aria-hidden />
              Kahoot · trivia en vivo
            </p>
          </div>
        </main>

        <footer className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-6 font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Proyecto final · Sistemas Operativos II</span>
          <span className="text-accent">Kahoot · 2026</span>
        </footer>
      </div>
    );
  }

  if (room.status === "lobby") {
    return (
      <StudentLobby
        nickname={nickname}
        avatar={avatar}
        code={room.code}
        onExit={() => router.push("/")}
      />
    );
  }

  if (room.status === "closed") {
    return <StudentResults room={room} nickname={nickname} avatar={avatar} />;
  }

  return <PlayView room={room} nickname={nickname} avatar={avatar} />;
}
