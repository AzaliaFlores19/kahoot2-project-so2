"use client";

import { useState } from "react";
import { ArrowRight, SkipForward, Trophy } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";
import { LinearTimer } from "@/components/game/linear-timer";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { LETTERS, ROOM_COLORS } from "@/lib/supabase/constants";
import type { Answer, Player, Question, Room } from "@/lib/supabase/types";
import { parseOptions } from "@/lib/supabase/utils";

export function HostQuestion({
  room,
  question,
  total,
  answers,
  players,
  isLast,
  onNext,
  onEnd,
  onShowLeaderboard,
}: {
  room: Room;
  question: Question;
  total: number;
  answers: Answer[];
  players: Player[];
  isLast: boolean;
  onNext: () => void;
  onEnd: () => void;
  onShowLeaderboard: (visible: boolean) => void;
}) {
  const [revealed, setRevealed] = useState(false);

  const secondsLeft = useCountdown(room.question_started_at, question.time_limit_seconds);
  const options = parseOptions(question.options);
  const answeredCount = answers.filter(
    (answer) => answer.question_id === question.id
  ).length;
  const playerCount = players.length;
  const allAnswered = playerCount > 0 && answeredCount >= playerCount;
  const counts = options.map(
    (_, index) =>
      answers.filter(
        (answer) =>
          answer.question_id === question.id && answer.choice_index === index
      ).length
  );
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const urgent = secondsLeft <= 5;

  return (
    <div className="animate-rise">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="eyebrow">Pregunta</span>
          <span className="font-mono text-sm font-medium tabular-nums">
            <span className="text-accent">
              {String(room.current_question + 1).padStart(2, "0")}
            </span>
            <span className="text-muted"> / {String(total).padStart(2, "0")}</span>
          </span>
        </div>
        <span
          className={`font-mono text-2xl font-semibold tabular-nums ${
            urgent ? "text-rose-500" : "text-ink"
          }`}
        >
          {secondsLeft}s
        </span>
      </div>

      <div className="mt-3">
        <LinearTimer
          secondsLeft={secondsLeft}
          totalSeconds={question.time_limit_seconds}
        />
      </div>

      <h1 className="mt-10 max-w-4xl font-display text-3xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-4xl md:text-5xl">
        {question.prompt}
      </h1>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        {answeredCount} / {playerCount} respuestas
        {allAnswered && !revealed ? " · procesando" : ""}
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {options.map((option, index) => {
          const color = ROOM_COLORS[index];
          const isCorrect = index === question.correct_index;
          const percentage =
            playerCount > 0 ? Math.round((counts[index] / playerCount) * 100) : 0;

          return (
            <div
              key={index}
              className={`rounded-xl p-5 transition-all duration-300 ${color.bg} ${color.text} ${color.hover} ${
                revealed && !isCorrect ? "opacity-30" : ""
              } ${
                revealed && isCorrect
                  ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                  : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-xs opacity-80">{LETTERS[index]}</span>
                {revealed ? (
                  <span className="font-mono text-xs tabular-nums">
                    {counts[index]} · {percentage}%
                  </span>
                ) : null}
              </div>
              <p className="mt-6 text-lg font-semibold leading-snug sm:text-xl">{option}</p>
            </div>
          );
        })}
      </div>

      {revealed && room.show_leaderboard ? (
        <div className="mt-8 overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="eyebrow">Clasificación</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              top 5
            </span>
          </div>
          <ol className="divide-y divide-line">
            {sortedPlayers.slice(0, 5).map((player, index) => (
              <li
                key={player.id}
                className={`flex items-center gap-3 px-5 py-3 ${
                  index === 0 ? "bg-accent-soft/50" : ""
                }`}
              >
                <span className="w-5 font-mono text-xs text-muted">{index + 1}</span>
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

      <div className="mt-8 flex flex-wrap items-center gap-2">
        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="btn-primary h-11 px-5"
          >
            Revelar respuesta
            <ArrowRight size={16} aria-hidden />
          </button>
        ) : (
          <>
            <button type="button" onClick={onNext} className="btn-primary h-11 px-5">
              {isLast ? (
                <>
                  Ver podio final
                  <Trophy size={16} aria-hidden />
                </>
              ) : (
                <>
                  Siguiente pregunta
                  <SkipForward size={16} aria-hidden />
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onShowLeaderboard(!room.show_leaderboard)}
              className="btn-outline h-11"
            >
              {room.show_leaderboard ? "Ocultar podio" : "Mostrar podio"}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onEnd}
          className="btn-ghost text-rose-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400"
        >
          Cerrar sala
        </button>
      </div>
    </div>
  );
}
