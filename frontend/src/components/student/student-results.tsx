"use client";

import { useEffect, useState } from "react";
import { Home } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";
import { Logo } from "@/components/brand/logo";
import { Podium } from "@/components/game/podium";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Spinner } from "@/components/ui/spinner";
import { listPlayers } from "@/lib/api/players";
import type { Player, Room } from "@/lib/api/types";

export function StudentResults({
  room,
  nickname,
  avatar,
}: {
  room: Room;
  nickname: string;
  avatar: string;
}) {
  const [players, setPlayers] = useState<Player[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const rows = await listPlayers(room.id);
        if (!cancelled) setPlayers(rows);
      } catch {
        if (!cancelled) setPlayers([]);
      }
    };

    void load();
    const interval = setInterval(() => void load(), 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [room.id]);

  if (players === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner label="Consultando clasificación..." />
      </div>
    );
  }

  const sorted = [...players].sort((a, b) => b.score - a.score);
  const myRank = sorted.findIndex((player) => player.nickname === nickname) + 1;
  const me = sorted.find((player) => player.nickname === nickname);

  return (
    <div className="min-h-screen border-t-4 border-accent-fill">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5 sm:px-6">
          <a
            href="/"
            aria-label="HootKa, volver al inicio"
            className="inline-flex transition-opacity hover:opacity-70"
          >
            <Logo size="sm" />
          </a>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-16 pt-10 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-accent">Resultado final</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
              Puesto #{myRank || "—"}
            </h1>
            <div className="mt-4 flex items-center gap-3">
              <Avatar avatarKey={avatar} size="lg" />
              <div>
                <p className="font-medium">{nickname}</p>
                <p className="font-mono text-xs tabular-nums text-accent">
                  {me?.score ?? 0} puntos
                </p>
              </div>
            </div>
          </div>
          <p className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {sorted.length} jugadores · sala <span className="code-chip">{room.code}</span>
          </p>
        </div>

        <div className="py-12">
          <Podium standings={sorted} />
        </div>

        {sorted.length > 3 ? (
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="border-b border-line px-5 py-3">
              <h2 className="eyebrow">Todos los jugadores</h2>
            </div>
            <ol className="divide-y divide-line">
              {sorted.slice(3).map((player, index) => {
                const isMe = player.nickname === nickname;
                return (
                  <li
                    key={player.id}
                    className={`flex items-center gap-3 px-5 py-3 ${
                      isMe ? "bg-accent-soft/50" : ""
                    }`}
                  >
                    <span className="w-6 font-mono text-[11px] text-muted">
                      {String(index + 4).padStart(2, "0")}
                    </span>
                    <Avatar avatarKey={player.avatar} size="sm" />
                    <span className="flex-1 truncate text-sm font-medium">
                      {player.nickname}
                      {isMe ? (
                        <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
                          tú
                        </span>
                      ) : null}
                    </span>
                    <span className="font-mono text-xs tabular-nums">
                      {player.score}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}

        <a href="/" className="btn-primary mt-10 h-11 w-full">
          <Home size={15} aria-hidden /> Unirme a otra sala
        </a>
      </main>
    </div>
  );
}
