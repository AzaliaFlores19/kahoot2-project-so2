import { Avatar } from "@/components/brand/avatar";
import type { Player } from "@/lib/api/types";

const MEDALS = ["🥇", "🥈", "🥉"];

export function LeaderboardOverlay({
  code,
  nickname,
  players,
}: {
  code: string;
  nickname: string;
  players: Player[];
}) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const myIndex = sorted.findIndex((player) => player.nickname === nickname);
  const top = sorted.slice(0, 5);
  const me = myIndex >= 0 ? sorted[myIndex] : null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 animate-fade overflow-y-auto bg-canvas/97 px-5 py-12 backdrop-blur"
    >
      <div className="mx-auto w-full max-w-md">
        <p className="eyebrow text-center text-accent">
          Clasificación · sala {code}
        </p>
        <h2 className="mt-2 text-center font-display text-4xl font-semibold tracking-[-0.03em]">
          Marcador
        </h2>
        <p className="mt-1 text-center text-sm text-muted">
          {sorted.length} {sorted.length === 1 ? "jugador" : "jugadores"}
        </p>

        <ol className="mt-8 divide-y divide-line border-y border-line">
          {top.map((player, index) => {
            const isMe = player.nickname === nickname;

            return (
              <li
                key={player.id}
                className={`flex items-center gap-3 py-3 ${
                  isMe ? "font-semibold" : ""
                }`}
              >
                <span className="w-7 text-center text-lg" aria-hidden>
                  {MEDALS[index] ?? (
                    <span className="font-mono text-xs text-muted">{index + 1}</span>
                  )}
                </span>
                <Avatar avatarKey={player.avatar} size="sm" />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {player.nickname}
                  {isMe ? (
                    <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
                      tú
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-sm tabular-nums">{player.score}</span>
              </li>
            );
          })}
        </ol>

        {me && myIndex >= 5 ? (
          <div className="mt-6 rounded-xl border border-accent/30 bg-accent-soft/60 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              Tu posición
            </p>
            <div className="mt-2 flex items-center gap-3">
              <span className="w-7 text-center font-mono text-xs text-muted">
                {myIndex + 1}
              </span>
              <Avatar avatarKey={me.avatar} size="sm" />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                {me.nickname}
              </span>
              <span className="font-mono text-sm tabular-nums">{me.score}</span>
            </div>
          </div>
        ) : null}

        <p className="mt-10 text-center text-xs text-muted">
          Esperando a que el docente pase a la siguiente pregunta…
        </p>
      </div>
    </div>
  );
}
