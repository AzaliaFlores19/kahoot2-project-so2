"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Home } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";
import { LogoLink } from "@/components/brand/logo";
import { Podium } from "@/components/game/podium";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Spinner } from "@/components/ui/spinner";
import { listPlayers } from "@/lib/supabase/players";
import type { Player, Room } from "@/lib/supabase/types";

export function HostResults({
  room,
  quizTitle,
  onHome,
}: {
  room: Room;
  quizTitle: string;
  onHome: () => void;
}) {
  const [players, setPlayers] = useState<Player[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    listPlayers(room.id)
      .then((rows) => {
        if (!cancelled) setPlayers(rows);
      })
      .catch(() => {
        if (!cancelled) setPlayers([]);
      });

    return () => {
      cancelled = true;
    };
  }, [room.id]);

  if (players === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner label="Calculando posiciones..." />
      </div>
    );
  }

  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen border-t-4 border-accent-fill">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5 sm:px-6">
          <LogoLink href="/docente" size="sm" />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pb-16 pt-10 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-accent">Partida terminada</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
              Podio final
            </h1>
            <p className="mt-2 text-sm text-muted">
              {quizTitle} · sala <span className="code-chip">{room.code}</span>
            </p>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
            {sorted.length} jugadores
          </p>
        </div>

        <div className="py-12">
          <Podium standings={sorted} />
        </div>

        {sorted.length > 3 ? (
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="border-b border-line px-5 py-3">
              <h2 className="eyebrow">Clasificación completa</h2>
            </div>
            <ol className="divide-y divide-line">
              {sorted.slice(3).map((player, index) => (
                <li key={player.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="w-6 font-mono text-[11px] text-muted">
                    {String(index + 4).padStart(2, "0")}
                  </span>
                  <Avatar avatarKey={player.avatar} size="sm" />
                  <span className="flex-1 truncate text-sm font-medium">
                    {player.nickname}
                  </span>
                  <span className="font-mono text-xs tabular-nums">{player.score}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        <div className="mt-10 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={onHome} className="btn-outline h-11 flex-1">
            <Home size={15} aria-hidden /> Panel
          </button>
          <Link href="/docente/quizzes" className="btn-primary h-11 flex-1">
            Mis cuestionarios
          </Link>
        </div>
      </main>
    </div>
  );
}
