import { Crown } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";

export type Standing = {
  nickname: string;
  score: number;
  avatar?: string | null;
};

const GOLD =
  "border-amber-400/70 bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950";
const SILVER =
  "border-zinc-300/70 bg-gradient-to-b from-zinc-200 to-zinc-400 text-zinc-900";
const BRONZE =
  "border-orange-400/70 bg-gradient-to-b from-orange-300 to-orange-600 text-orange-950";

const CONFETTI = ["#f59e0b", "#22c55e", "#3b82f6", "#ec4899", "#a855f7"];

export function Podium({ standings }: { standings: Standing[] }) {
  const places = [
    {
      player: standings[1],
      rank: 2,
      height: "h-28 sm:h-36",
      tone: SILVER,
      delay: "0.12s",
    },
    {
      player: standings[0],
      rank: 1,
      height: "h-40 sm:h-52",
      tone: GOLD,
      delay: "0s",
    },
    {
      player: standings[2],
      rank: 3,
      height: "h-20 sm:h-28",
      tone: BRONZE,
      delay: "0.24s",
    },
  ];

  return (
    <div className="relative flex w-full items-end justify-center gap-2 sm:gap-5">
      <div className="pointer-events-none absolute inset-x-0 -top-8 h-28 overflow-hidden" aria-hidden>
        {Array.from({ length: 18 }).map((_, index) => (
          <span
            key={index}
            className="absolute h-2 w-2 animate-bounce rounded-sm"
            style={{
              left: `${(index * 7) % 98}%`,
              top: `${(index * 11) % 60}%`,
              backgroundColor: CONFETTI[index % CONFETTI.length],
              animationDelay: `${(index % 6) * 0.15}s`,
              animationDuration: `${1.1 + (index % 4) * 0.3}s`,
              opacity: 0.75,
            }}
          />
        ))}
      </div>

      {places.map(({ player, rank, height, tone, delay }) => (
        <div
          key={rank}
          className="flex w-20 animate-rise flex-col items-center sm:w-32"
          style={{ animationDelay: delay }}
        >
          {rank === 1 && player ? (
            <Crown size={22} className="mb-1 text-amber-500" aria-hidden />
          ) : null}

          {player ? (
            <>
              <Avatar avatarKey={player.avatar ?? null} size={rank === 1 ? "xl" : "lg"} />
              <p className="mt-2 w-full truncate text-center text-sm font-semibold">
                {player.nickname}
              </p>
              <p className="font-mono text-xs tabular-nums text-muted">
                {player.score} pts
              </p>
            </>
          ) : (
            <>
              <div className="h-12 w-12 rounded-lg border border-dashed border-line sm:h-16 sm:w-16" />
              <p className="mt-2 font-mono text-xs text-muted">—</p>
            </>
          )}

          <div
            className={`mt-3 flex w-full items-start justify-center rounded-t-lg border pt-3 ${height} ${tone}`}
          >
            <span className="font-mono text-2xl font-bold leading-none">{rank}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
