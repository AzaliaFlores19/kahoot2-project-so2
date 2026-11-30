import { Avatar } from "@/components/brand/avatar";
import type { Player } from "@/lib/supabase/types";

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

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 animate-fade overflow-y-auto bg-canvas px-5 py-12"
    >
      <div className="mx-auto w-full max-w-md">
        <p className="eyebrow text-center">Clasificación · sala {code}</p>
        <h2 className="mt-2 text-center font-display text-3xl font-semibold tracking-[-0.03em]">
          Top 5
        </h2>

        <ol className="mt-8 divide-y divide-line border-y border-line">
          {sorted.slice(0, 5).map((player, index) => {
            const isMe = player.nickname === nickname;
            return (
              <li
                key={player.id}
                className={`flex items-center gap-3 py-3 ${
                  isMe ? "font-semibold" : ""
                }`}
              >
                <span
                  className={`w-5 font-mono text-xs ${
                    index === 0 ? "text-accent" : "text-muted"
                  }`}
                >
                  {index + 1}
                </span>
                <Avatar avatarKey={player.avatar} size="sm" />
                <span className="flex-1 truncate text-sm">
                  {player.nickname}
                  {isMe ? (
                    <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
                      tú
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-xs tabular-nums">{player.score}</span>
              </li>
            );
          })}
        </ol>

        <p className="mt-8 text-center text-xs text-muted">
          Espera a que el docente pase a la siguiente pregunta…
        </p>
      </div>
    </div>
  );
}
