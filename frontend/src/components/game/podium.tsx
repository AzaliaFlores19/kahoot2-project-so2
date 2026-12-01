import { Avatar } from "@/components/brand/avatar";

export type Standing = {
  nickname: string;
  score: number;
  avatar?: string | null;
};

export function Podium({ standings }: { standings: Standing[] }) {
  const places = [standings[1], standings[0], standings[2]];
  const heights = ["h-16", "h-24", "h-12"];
  const ranks = [2, 1, 3];

  return (
    <div className="flex items-end justify-center gap-3 sm:gap-6">
      {places.map((player, index) => {
        const rank = ranks[index];
        const isWinner = rank === 1;

        if (!player) {
          return (
            <div key={index} className="flex w-20 flex-col items-center sm:w-28">
              <div
                className={`w-full rounded-t-lg border border-dashed border-line ${heights[index]}`}
              />
              <p className="mt-2 font-mono text-xs text-muted">#{rank}</p>
            </div>
          );
        }

        return (
          <div
            key={index}
            className="flex w-20 animate-rise flex-col items-center sm:w-28"
            style={{ animationDelay: `${index * 0.06}s` }}
          >
            <Avatar avatarKey={player.avatar ?? null} size="lg" />
            <p className="mt-2 w-full truncate text-center text-sm font-semibold">
              {player.nickname}
            </p>
            <p className="font-mono text-xs tabular-nums text-muted">
              {player.score} pts
            </p>
            <div
              className={`mt-3 flex w-full items-start justify-center rounded-t-lg border pt-2 font-mono text-xs font-semibold ${
                isWinner
                  ? "border-accent bg-accent-fill text-on-accent"
                  : "border-line bg-surface-2 text-ink-soft"
              } ${heights[index]}`}
            >
              {rank}
            </div>
          </div>
        );
      })}
    </div>
  );
}
