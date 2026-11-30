"use client";

import { Loader2, Play } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";
import { RoomTicket } from "@/components/home/room-ticket";
import type { Player } from "@/lib/supabase/types";

export function HostLobby({
  quizTitle,
  code,
  players,
  starting,
  onStart,
}: {
  quizTitle: string;
  code: string;
  players: Player[];
  starting: boolean;
  onStart: () => void;
}) {
  return (
    <div className="grid animate-rise gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
      <div>
        <p className="eyebrow text-accent">Sala abierta</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          {quizTitle}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Comparte el código y espera a que se una tu clase.
        </p>

        <div className="mt-8 flex items-center justify-between border-y border-line py-3">
          <span className="eyebrow">Jugadores conectados</span>
          <span className="font-mono text-sm tabular-nums text-accent">
            {String(players.length).padStart(2, "0")}
          </span>
        </div>

        {players.length === 0 ? (
          <p className="py-8 text-sm text-muted">Esperando jugadores...</p>
        ) : (
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {players.map((player) => (
              <li
                key={player.id}
                className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2"
              >
                <Avatar avatarKey={player.avatar} size="sm" />
                <span className="truncate text-sm font-medium">{player.nickname}</span>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onStart}
          disabled={players.length === 0 || starting}
          className="btn-primary mt-8 h-11 w-full px-6 sm:w-auto"
        >
          {starting ? (
            <Loader2 size={16} className="animate-spin" aria-hidden />
          ) : (
            <Play size={16} aria-hidden />
          )}
          Comenzar partida
        </button>
      </div>

      <div className="order-first lg:order-none">
        <RoomTicket code={code} status="abierta" />
        <p className="mt-3 text-xs leading-relaxed text-muted">
          El código se mantiene visible en la cabecera mientras la sala esté abierta.
        </p>
      </div>
    </div>
  );
}
