"use client";

import { useEffect, useRef } from "react";
import { Check, Eye, SkipForward, Trophy } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";
import { LinearTimer } from "@/components/game/linear-timer";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { LETTERS, ROOM_COLORS } from "@/lib/api/constants";
import type { Answer, Player, Question, Room } from "@/lib/api/types";
import { parseOptions } from "@/lib/api/utils";

export function HostQuestion({
  room,
  question,
  total,
  answers,
  players,
  isLast,
  onReveal,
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
  onReveal: () => void;
  onNext: () => void;
  onEnd: () => void;
  onShowLeaderboard: (visible: boolean) => void;
}) {
  const secondsLeft = useCountdown(
    room.question_started_at,
    question.time_limit_seconds
  );
  const autoRevealRef = useRef<string | null>(null);

  // Al terminar el tiempo, el docente revela automáticamente (el servidor
  // también lo marca por su cuenta si esta pestaña se cierra).
  useEffect(() => {
    if (room.show_answer || secondsLeft > 0) return;
    if (autoRevealRef.current === question.id) return;

    autoRevealRef.current = question.id;
    onReveal();
  }, [secondsLeft, room.show_answer, question.id, onReveal]);

  const options = parseOptions(question.options);
  const answersForQuestion = answers.filter(
    (answer) => answer.question_id === question.id
  );
  const answeredCount = answersForQuestion.length;
  const playerCount = players.length;
  const allAnswered = playerCount > 0 && answeredCount >= playerCount;
  const counts = options.map(
    (_, index) =>
      answersForQuestion.filter((answer) => answer.choice_index === index).length
  );

  const pointsThisQuestion = new Map<string, number>();
  for (const answer of answersForQuestion) {
    pointsThisQuestion.set(answer.player_id, answer.points_awarded);
  }

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const urgent = secondsLeft <= 5;
  const revealed = room.show_answer;
  const showBoard = room.show_leaderboard;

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
            urgent && !revealed ? "text-rose-500" : "text-ink"
          }`}
        >
          {revealed ? "⏱" : `${secondsLeft}s`}
        </span>
      </div>

      <div className="mt-3">
        <LinearTimer
          secondsLeft={revealed ? 0 : secondsLeft}
          totalSeconds={question.time_limit_seconds}
        />
      </div>

      <h1 className="mt-10 max-w-4xl font-display text-3xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-4xl md:text-5xl">
        {question.prompt}
      </h1>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        {answeredCount} / {playerCount} respuestas
        {allAnswered && !revealed ? " · todos respondieron" : ""}
        {revealed ? " · respuesta revelada" : ""}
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
                  <span className="flex items-center gap-1 font-mono text-xs tabular-nums">
                    {isCorrect ? <Check size={12} aria-hidden /> : null}
                    {counts[index]} · {percentage}%
                  </span>
                ) : null}
              </div>
              <p className="mt-6 text-lg font-semibold leading-snug sm:text-xl">{option}</p>
            </div>
          );
        })}
      </div>

      {showBoard ? (
        <div className="mt-8 overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="eyebrow">Clasificación</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {playerCount} jugadores
            </span>
          </div>
          <ol className="max-h-[22rem] divide-y divide-line overflow-y-auto">
            {sortedPlayers.map((player, index) => {
              const gained = pointsThisQuestion.get(player.id) ?? 0;

              return (
                <li
                  key={player.id}
                  className={`flex items-center gap-3 px-5 py-3 ${
                    index === 0 ? "bg-accent-soft/50" : ""
                  }`}
                >
                  <span className="w-6 font-mono text-xs text-muted">{index + 1}</span>
                  <Avatar avatarKey={player.avatar} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {player.nickname}
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      gained > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-muted"
                    }`}
                  >
                    {gained > 0 ? `+${gained}` : "—"}
                  </span>
                  <span className="w-16 text-right font-mono text-sm font-semibold tabular-nums">
                    {player.score}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-2">
        {!revealed ? (
          <button type="button" onClick={onReveal} className="btn-primary h-11 px-5">
            <Eye size={16} aria-hidden />
            Revelar respuesta
          </button>
        ) : !showBoard ? (
          <button
            type="button"
            onClick={() => onShowLeaderboard(true)}
            className="btn-primary h-11 px-5"
          >
            <Trophy size={16} aria-hidden />
            Ver clasificación
          </button>
        ) : (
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
        )}

        {revealed && !showBoard && !isLast ? (
          <button
            type="button"
            onClick={onNext}
            className="btn-outline h-11"
          >
            Siguiente pregunta
            <SkipForward size={16} aria-hidden />
          </button>
        ) : null}

        {showBoard ? (
          <button
            type="button"
            onClick={() => onShowLeaderboard(false)}
            className="btn-outline h-11"
          >
            Ocultar clasificación
          </button>
        ) : null}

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
