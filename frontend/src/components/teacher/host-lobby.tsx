"use client";

import { useState } from "react";
import { Loader2, Play, X } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";
import { RoomTicket } from "@/components/home/room-ticket";
import type { Player } from "@/lib/api/types";

const STEPS = [
  {
    number: "01",
    title: "Abre el enlace",
    detail: "Desde el navegador del teléfono.",
  },
  {
    number: "02",
    title: "Escribe el código",
    detail: "El de la tarjeta de la sala.",
  },
  {
    number: "03",
    title: "Elige tu avatar",
    detail: "Y espera a que empiece.",
  },
];

export function HostLobby({
  quizTitle,
  code,
  players,
  starting,
  removingId,
  onStart,
  onRemovePlayer,
}: {
  quizTitle: string;
  code: string;
  players: Player[];
  starting: boolean;
  removingId?: string | null;
  onStart: () => void;
  onRemovePlayer: (player: Player) => void;
}) {
  // El lobby solo se monta en el cliente, cuando la sala ya está cargada.
  const [joinLabel] = useState(() =>
    typeof window === "undefined"
      ? "/jugar"
      : `${window.location.origin.replace(/^https?:\/\//, "")}/jugar`
  );

  return (
    <div className="animate-rise">
      <section className="relative overflow-hidden rounded-3xl bg-accent-fill text-on-accent">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-on-accent/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full border-[36px] border-on-accent/10"
          aria-hidden
        />

        <div className="relative p-6 pb-16 sm:p-10 sm:pb-20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-on-accent">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-on-accent/50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-on-accent" />
              </span>
              Sala abierta
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-on-accent/80">
              {players.length} {players.length === 1 ? "conectado" : "conectados"}
            </span>
          </div>

          <h1 className="mt-4 max-w-2xl font-display text-3xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-4xl md:text-5xl">
            {quizTitle}
          </h1>

          <div className="mt-8 grid items-end gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <RoomTicket code={code} joinUrl={joinLabel} status="en vivo" />

            <ol className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-on-accent/15">
              {STEPS.map((step) => (
                <li
                  key={step.number}
                  className="flex items-start gap-3 lg:py-3 lg:first:pt-0 lg:last:pb-0"
                >
                  <span className="font-mono text-lg font-semibold leading-none text-on-accent/60">
                    {step.number}
                  </span>
                  <div>
                    <p className="text-sm font-semibold leading-snug">{step.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-on-accent/80">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-3 -mt-10 rounded-2xl border border-line bg-surface p-4 shadow-[0_18px_40px_-28px_rgba(20,35,39,0.55)] sm:mx-6 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2 className="eyebrow">Jugadores</h2>
            <span
              className="font-mono text-2xl font-semibold tabular-nums text-accent"
              aria-live="polite"
            >
              {String(players.length).padStart(2, "0")}
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            en la sala
          </span>
        </div>

        {players.length === 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-line px-4 py-5">
            <div className="flex gap-2" aria-hidden>
              {[0, 1, 2].map((slot) => (
                <span
                  key={slot}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-line-strong bg-surface-2/40 font-mono text-xs text-muted"
                >
                  ?
                </span>
              ))}
            </div>
            <p className="text-sm text-muted">
              Comparte el código. La bandada aparecerá aquí en cuanto se unan.
            </p>
          </div>
        ) : (
          <ul className="mt-4 grid max-h-96 gap-2 overflow-y-auto pr-1 sm:max-h-64 sm:grid-cols-2 lg:grid-cols-3">
            {players.map((player, index) => (
              <li
                key={player.id}
                className="flex animate-rise items-center gap-2.5 rounded-lg border border-line bg-surface-2/35 px-2.5 py-2"
                style={{ animationDelay: `${Math.min(index, 12) * 0.035}s` }}
              >
                <Avatar avatarKey={player.avatar} size="sm" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">
                  {player.nickname}
                </span>
                <button
                  type="button"
                  onClick={() => onRemovePlayer(player)}
                  disabled={removingId === player.id}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-40 dark:hover:text-rose-400"
                  aria-label={`Quitar a ${player.nickname}`}
                  title={`Quitar a ${player.nickname}`}
                >
                  {removingId === player.id ? (
                    <Loader2 size={13} className="animate-spin" aria-hidden />
                  ) : (
                    <X size={13} aria-hidden />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="px-1 text-xs text-muted" aria-live="polite">
          {players.length === 0
            ? "Esperando al primer jugador…"
            : `${players.length} ${
                players.length === 1 ? "jugador listo" : "jugadores listos"
              } para empezar.`}
        </p>
        <button
          type="button"
          onClick={onStart}
          disabled={players.length === 0 || starting}
          className="btn-primary h-11 w-full sm:w-auto sm:px-6"
        >
          {starting ? (
            <Loader2 size={16} className="animate-spin" aria-hidden />
          ) : (
            <Play size={16} aria-hidden />
          )}
          {starting ? "Comenzando…" : "Comenzar partida"}
        </button>
      </div>
    </div>
  );
}
