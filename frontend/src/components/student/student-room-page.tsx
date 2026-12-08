"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { LogoLink } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { JoinForm, type JoinValues } from "@/components/student/join-form";
import { PlayView } from "@/components/student/play-view";
import { StudentLobby } from "@/components/student/student-lobby";
import { StudentResults } from "@/components/student/student-results";
import { joinRoom, leaveRoom } from "@/lib/api/players";
import { getRoomByCode, getRoomById } from "@/lib/api/rooms";
import { getSocket } from "@/lib/api/socket";
import { useRoomSocket } from "@/lib/hooks/use-room-socket";
import { readPlayerSession, savePlayerSession } from "@/lib/player-session";
import type { Room } from "@/lib/api/types";

export function StudentRoomPage() {
  const searchParams = useSearchParams();
  const presetCode = searchParams.get("codigo")?.trim().toUpperCase() || undefined;

  const [room, setRoom] = useState<Room | null>(null);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState("0");
  const [playerToken, setPlayerToken] = useState("");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const roomId = room?.id ?? null;
  const roomCode = room?.code ?? null;

  const refreshRoom = useCallback(async () => {
    if (!roomId) return;
    try {
      const fresh = await getRoomById(roomId);
      if (fresh) setRoom(fresh);
    } catch {
      // Se reintenta en el siguiente ciclo.
    }
  }, [roomId]);

  useRoomSocket(roomCode, refreshRoom, { nickname, role: "student" });

  // Si el socket se reconecta (corte de red, pestaña en segundo plano...),
  // vuelve a registrar al jugador por si la limpieza de presencia lo borró.
  useEffect(() => {
    if (!roomCode || !nickname || !playerToken) return;

    const socket = getSocket();
    const rejoin = async () => {
      try {
        const response = await joinRoom(roomCode, nickname, avatar, playerToken);
        if (!response.ok) return;

        setPlayerToken(response.token);
        savePlayerSession(roomCode, {
          nickname,
          avatar,
          token: response.token,
        });
      } catch {
        // El siguiente ciclo de sondeo o una nueva entrada lo reintenta.
      }
    };

    socket.on("connect", rejoin);
    return () => {
      socket.off("connect", rejoin);
    };
  }, [roomCode, nickname, avatar, playerToken]);

  useEffect(() => {
    if (!roomId) return;

    // Respaldo por sondeo; Socket.IO avisa los cambios al instante.
    const poll = setInterval(() => void refreshRoom(), 4000);

    return () => {
      clearInterval(poll);
    };
  }, [roomId, refreshRoom]);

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
      const trimmedNickname = values.nickname.trim();
      const stored = readPlayerSession(values.code);
      const token =
        stored && stored.nickname === trimmedNickname ? stored.token : undefined;

      const response = await joinRoom(
        values.code,
        trimmedNickname,
        values.avatar,
        token
      );
      if (!response.ok) {
        setError(response.error);
        return;
      }

      setNickname(response.nickname);
      setAvatar(values.avatar);
      setPlayerToken(response.token);
      setRoom(response.room);
      savePlayerSession(response.room.code, {
        nickname: response.nickname,
        avatar: values.avatar,
        token: response.token,
      });
    } catch {
      setError("No se pudo unir. Intenta de nuevo.");
    } finally {
      setJoining(false);
    }
  };

  const handleExit = async () => {
    if (room) {
      try {
        await leaveRoom(room.code, nickname, playerToken || undefined);
      } catch {
        // Aunque falle el aviso, el estudiante puede salir.
      }
    }
    // Recarga completa para cerrar también el socket de la sala.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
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
              HootKa · trivia en vivo
            </p>
          </div>
        </main>

        <footer className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-6 font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Proyecto final · Sistemas Operativos II</span>
          <span className="text-accent">HootKa · 2026</span>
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
        onExit={() => void handleExit()}
      />
    );
  }

  if (room.status === "closed") {
    return <StudentResults room={room} nickname={nickname} avatar={avatar} />;
  }

  return <PlayView room={room} nickname={nickname} avatar={avatar} />;
}
