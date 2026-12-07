"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";
import { Logo } from "@/components/brand/logo";
import { TimerRing } from "@/components/game/timer-ring";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LeaderboardOverlay } from "@/components/student/leaderboard-overlay";
import { TimeUpOverlay } from "@/components/student/time-up-overlay";
import { Spinner } from "@/components/ui/spinner";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { submitAnswer } from "@/lib/api/answers";
import { getPlayer, listPlayers } from "@/lib/api/players";
import { getPlayerAnswers, getRoomQuestion } from "@/lib/api/rooms";
import { LETTERS, ROOM_COLORS } from "@/lib/api/constants";
import type { Player, Room } from "@/lib/api/types";
import { parseOptions, elapsedMsSince } from "@/lib/api/utils";

type SafeQuestion = {
  question_id: string;
  position: number;
  prompt: string;
  options: string[];
  time_limit_seconds: number;
  correct_index?: number;
};

type RevealedResult = {
  is_correct: boolean;
  points: number;
  choice_index: number;
};

function mapSubmitError(code?: string): string {
  switch (code) {
    case "time_expired":
      return "Se acabó el tiempo: la respuesta no fue aceptada.";
    case "already_answered":
      return "Ya habías respondido esta pregunta.";
    case "question_not_current":
      return "La pregunta cambió. Espera la siguiente...";
    default:
      return "No se pudo registrar tu respuesta.";
  }
}

export function PlayView({
  room,
  nickname,
  avatar,
}: {
  room: Room;
  nickname: string;
  avatar: string;
}) {
  const [question, setQuestion] = useState<SafeQuestion | null>(null);
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [revealed, setRevealed] = useState<RevealedResult | null>(null);
  const [me, setMe] = useState<Player | null>(null);
  const [standings, setStandings] = useState<Player[]>([]);

  const lockedRef = useRef(false);
  const questionIdRef = useRef<string | null>(null);
  const loadTimeRef = useRef(0);

  const secondsLeft = useCountdown(
    room.question_started_at,
    question?.time_limit_seconds ?? 20
  );
  const timeUp = secondsLeft <= 0;
  const isRevealed = room.show_answer;

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setQuestionError(null);
      setSelected(null);
      setSubmitted(false);
      setRevealed(null);
      lockedRef.current = false;

      try {
        const response = await getRoomQuestion(room.code);
        if (cancelled) return;

        if (!response.ok) {
          setQuestion(null);
          setQuestionError(response.error);
          return;
        }

        if (response.question_id !== questionIdRef.current) {
          questionIdRef.current = response.question_id;
          loadTimeRef.current = Date.now();
        }

        setQuestion({
          question_id: response.question_id,
          position: response.position,
          prompt: response.prompt,
          options: parseOptions(response.options),
          time_limit_seconds: response.time_limit_seconds,
          correct_index: response.correct_index,
        });
      } catch {
        if (!cancelled) {
          setQuestion(null);
          setQuestionError("question_not_found");
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [room.code, room.current_question]);

  useEffect(() => {
    let cancelled = false;

    const refresh = async () => {
      try {
        const [player, allPlayers] = await Promise.all([
          getPlayer(room.id, nickname),
          listPlayers(room.id),
        ]);
        if (cancelled) return;
        setMe(player);
        setStandings(allPlayers);
      } catch {
        // La clasificación se actualiza en el siguiente ciclo.
      }
    };

    void refresh();
    const interval = setInterval(() => void refresh(), 4000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [room.id, nickname]);

  // Al revelarse, se vuelve a pedir la pregunta para conocer la opción correcta
  // sin borrar lo que el estudiante ya seleccionó.
  useEffect(() => {
    if (!isRevealed || !question) return;

    let cancelled = false;

    getRoomQuestion(room.code)
      .then((response) => {
        if (cancelled || !response.ok) return;
        setQuestion((current) =>
          current ? { ...current, correct_index: response.correct_index } : current
        );
      })
      .catch(() => {
        // Si falla, el resultado se muestra sin resaltar la opción.
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRevealed, room.code, question?.question_id]);

  // Acierto y puntos solo se consultan cuando la sala ya reveló la respuesta.
  useEffect(() => {
    if (!isRevealed || !question) {
      setRevealed(null);
      return;
    }

    let cancelled = false;

    getPlayerAnswers(room.code, nickname)
      .then((response) => {
        if (cancelled || !response.ok || !response.revealed) return;

        const mine = response.answers.find(
          (answer) => answer.question_id === question.question_id
        );

        setRevealed(
          mine
            ? {
                is_correct: mine.is_correct,
                points: mine.points_awarded,
                choice_index: mine.choice_index,
              }
            : { is_correct: false, points: 0, choice_index: -1 }
        );
      })
      .catch(() => {
        // Sin datos: se muestra "calculando" hasta el siguiente ciclo.
      });

    return () => {
      cancelled = true;
    };
  }, [isRevealed, question, room.code, nickname]);

  const pick = async (choiceIndex: number) => {
    if (lockedRef.current || timeUp || !question || submitted) return;

    lockedRef.current = true;
    setSelected(choiceIndex);

    const response = await submitAnswer({
      roomCode: room.code,
      nickname,
      questionIndex: room.current_question,
      choiceIndex,
      timeTakenMs: elapsedMsSince(loadTimeRef.current),
    });

    if (!response.ok) {
      setQuestionError(mapSubmitError(response.error));
      return;
    }

    setSubmitted(true);
  };

  const sorted = [...standings].sort((a, b) => b.score - a.score);
  const myRank = sorted.findIndex((player) => player.nickname === nickname) + 1;
  const myChoice = revealed?.choice_index ?? selected;
  const correctOption =
    question && question.correct_index !== undefined
      ? question.options[question.correct_index]
      : null;

  return (
    <div className="min-h-screen border-t-4 border-accent-fill">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <a
              href="/"
              aria-label="HootKa, volver al inicio"
              className="inline-flex shrink-0 transition-opacity hover:opacity-70"
            >
              <Logo size="sm" />
            </a>
            <span className="h-5 w-px shrink-0 bg-line" aria-hidden />
            <Avatar avatarKey={avatar} size="sm" />
            <span className="min-w-0 truncate text-sm font-medium">{nickname}</span>
            <span className="code-chip shrink-0 text-[10px]">{room.code}</span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {me ? (
              <span className="font-mono text-xs font-semibold tabular-nums text-accent">
                {me.score} pts
              </span>
            ) : null}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-20 pt-8 sm:px-6">
        {!question && !questionError ? <Spinner label="Cargando pregunta..." /> : null}

        {!question && questionError ? (
          <div className="rounded-xl border border-dashed border-line bg-surface/60 p-8 text-center">
            <p className="text-sm font-medium">{questionError}</p>
          </div>
        ) : null}

        {question && !isRevealed ? (
          <div key={question.question_id} className="animate-rise">
            <div className="flex items-start justify-between gap-4">
              <span className="eyebrow pt-2">
                Pregunta {String(question.position).padStart(2, "0")}
              </span>
              <TimerRing
                secondsLeft={secondsLeft}
                totalSeconds={question.time_limit_seconds}
              />
            </div>

            <h1 className="mt-8 font-display text-2xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-3xl">
              {question.prompt}
            </h1>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {question.options.map((option, index) => {
                const color = ROOM_COLORS[index];
                const isChosen = selected === index;

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => pick(index)}
                    disabled={submitted || timeUp}
                    className={`rounded-xl p-5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:translate-y-px disabled:cursor-default ${color.bg} ${color.text} ${color.hover} ${
                      isChosen
                        ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                        : ""
                    }`}
                  >
                    <span className="font-mono text-xs opacity-80">
                      {LETTERS[index]}
                    </span>
                    <span className="mt-6 block text-lg font-semibold leading-snug">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            {submitted ? (
              <div className="mt-8 rounded-xl border border-line bg-surface p-8 text-center">
                <span
                  className="mx-auto mb-4 block h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent"
                  aria-hidden
                />
                <p className="text-lg font-semibold">Respuesta enviada</p>
                <p className="mt-2 text-sm text-muted">
                  Esperando a los demás participantes…
                </p>
              </div>
            ) : null}

            {!submitted && timeUp ? <TimeUpOverlay /> : null}
          </div>
        ) : null}

        {question && isRevealed ? (
          <div className="animate-rise flex min-h-[70vh] flex-col items-center justify-center text-center">
            <div
              className={`flex h-32 w-32 items-center justify-center rounded-full text-white shadow-lg ${
                revealed
                  ? revealed.is_correct
                    ? "bg-emerald-500"
                    : "bg-rose-500"
                  : "bg-zinc-400"
              }`}
            >
              {revealed ? (
                revealed.is_correct ? (
                  <Check size={64} strokeWidth={3} aria-hidden />
                ) : (
                  <X size={64} strokeWidth={3} aria-hidden />
                )
              ) : (
                <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/40 border-t-white" />
              )}
            </div>

            <h1 className="mt-8 font-display text-4xl font-semibold tracking-[-0.03em]">
              {revealed
                ? revealed.is_correct
                  ? "¡Correcto!"
                  : "Incorrecto"
                : "Calculando…"}
            </h1>

            <p className="mt-4 font-mono text-5xl font-bold tabular-nums text-accent">
              {revealed && revealed.is_correct ? `+${revealed.points}` : "+0"}
            </p>
            <p className="mt-1 text-sm text-muted">puntos en esta pregunta</p>

            <div className="mt-8 flex items-center gap-3 rounded-xl border border-line bg-surface px-5 py-3">
              <Avatar avatarKey={avatar} size="sm" />
              <div className="text-left">
                <p className="text-sm font-semibold">{nickname}</p>
                <p className="font-mono text-xs tabular-nums text-muted">
                  {me?.score ?? 0} pts · puesto #{myRank || "—"}
                </p>
              </div>
            </div>

            <div className="mt-8 max-w-md text-sm text-muted">
              <p>
                Respuesta correcta:{" "}
                <span className="font-semibold text-ink">
                  {correctOption ?? "—"}
                </span>
              </p>
              <p className="mt-2">
                {myChoice === null || myChoice < 0
                  ? "No respondiste esta pregunta."
                  : `Tu respuesta: ${question.options[myChoice] ?? "—"}`}
              </p>
            </div>

            <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Esperando la clasificación…
            </p>
          </div>
        ) : null}
      </main>

      {room.show_leaderboard ? (
        <LeaderboardOverlay code={room.code} nickname={nickname} players={standings} />
      ) : null}
    </div>
  );
}
