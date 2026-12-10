"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Home, LogOut, Trophy } from "lucide-react";
import { LogoLink } from "@/components/brand/logo";
import { AppHeader } from "@/components/layout/app-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { HostLobby } from "@/components/teacher/host-lobby";
import { HostQuestion } from "@/components/teacher/host-question";
import { HostResults } from "@/components/teacher/host-results";
import { Podium } from "@/components/game/podium";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { MIN_QUESTIONS } from "@/lib/api/constants";
import { useRoomSocket } from "@/lib/hooks/use-room-socket";
import { listAnswers } from "@/lib/api/answers";
import { listPlayers, removePlayer } from "@/lib/api/players";
import { listQuestions } from "@/lib/api/questions";
import { getQuiz } from "@/lib/api/quizzes";
import {
  advanceRoom,
  closeRoom,
  ensureRoom,
  getRoomById,
  revealRoom,
  setRoomLeaderboard,
  startRoom,
} from "@/lib/api/rooms";
import type { Answer, Player, Question, Quiz, Room } from "@/lib/api/types";

export default function HostRoomView() {
  const params = useParams<{ quizId: string }>();
  const quizId = params.quizId;
  const router = useRouter();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<{ count: number } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [removingPlayerId, setRemovingPlayerId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [ending, setEnding] = useState(false);
  const [showPodium, setShowPodium] = useState(false);

  const refreshRef = useRef<() => void>(() => {});
  const refreshNow = useCallback(() => refreshRef.current(), []);

  useRoomSocket(room?.code ?? null, refreshNow);

  useEffect(() => {
    let cancelled = false;
    let poll: ReturnType<typeof setInterval> | null = null;

    const watchRoom = (roomId: string) => {
      const reload = () => {
        listPlayers(roomId)
          .then((rows) => {
            if (!cancelled) setPlayers(rows);
          })
          .catch(() => {});
        listAnswers(roomId)
          .then((rows) => {
            if (!cancelled) setAnswers(rows);
          })
          .catch(() => {});
        getRoomById(roomId)
          .then((fresh) => {
            if (!cancelled && fresh) setRoom(fresh);
          })
          .catch(() => {});
      };

      refreshRef.current = reload;
      reload();
      // Respaldo por sondeo; Socket.IO notifica los cambios al instante.
      poll = setInterval(reload, 4000);
    };

    const setup = async () => {
      try {
        const [loadedQuiz, loadedQuestions] = await Promise.all([
          getQuiz(quizId),
          listQuestions(quizId),
        ]);

        if (cancelled) return;
        if (!loadedQuiz) {
          setLoadError("No encontramos ese cuestionario o no pertenece a tu cuenta.");
          return;
        }

        setQuiz(loadedQuiz);
        setQuestions(loadedQuestions);

        if (loadedQuestions.length < MIN_QUESTIONS) {
          setBlocked({ count: loadedQuestions.length });
          return;
        }

        const targetRoom = await ensureRoom(quizId);
        if (cancelled) return;
        if (!targetRoom) {
          setLoadError("No se pudo crear la sala. Intenta de nuevo.");
          return;
        }

        setRoom(targetRoom);
        watchRoom(targetRoom.id);
      } catch {
        if (!cancelled) setLoadError("No se pudo preparar la sala.");
      }
    };

    void setup();

    return () => {
      cancelled = true;
      if (poll) clearInterval(poll);
    };
  }, [quizId]);

  const copyCode = async () => {
    if (!room) return;
    try {
      await navigator.clipboard?.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const handleStart = async () => {
    if (!room) return;
    setStarting(true);
    setActionError(null);
    try {
      const updated = await startRoom(room.id);
      if (updated) setRoom(updated);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "No se pudo iniciar la partida."
      );
    } finally {
      setStarting(false);
    }
  };

  const handleRemovePlayer = async (player: Player) => {
    if (!room || removingPlayerId) return;

    setRemovingPlayerId(player.id);
    setActionError(null);
    try {
      await removePlayer(room.id, player.id);
      refreshNow();
    } catch {
      setActionError("No se pudo quitar al jugador.");
    } finally {
      setRemovingPlayerId(null);
    }
  };

  const handleNext = async () => {
    if (!room) return;
    setActionError(null);
    try {
      const updated = await advanceRoom(room.id);
      if (updated) setRoom(updated);
    } catch {
      setActionError("No se pudo avanzar de pregunta.");
    }
  };

  const handleShowLeaderboard = async (visible: boolean) => {
    if (!room) return;
    setActionError(null);
    try {
      const updated = await setRoomLeaderboard(room.id, visible);
      if (updated) setRoom(updated);
    } catch {
      setActionError("No se pudo actualizar el podio.");
    }
  };

  const handleReveal = useCallback(async () => {
    if (!room) return;
    setActionError(null);
    try {
      const updated = await revealRoom(room.id);
      if (updated) setRoom(updated);
    } catch {
      setActionError("No se pudo revelar la respuesta.");
    }
  }, [room]);

  const handleEnd = async () => {
    if (!room) return;
    setEnding(true);
    setActionError(null);
    try {
      const updated = await closeRoom(room.id);
      if (updated) setRoom(updated);
      setConfirmEnd(false);
    } catch {
      setActionError("No se pudo cerrar la sala.");
    } finally {
      setEnding(false);
    }
  };

  const exitAndClose = async () => {
    if (room && room.status !== "closed") {
      try {
        await closeRoom(room.id);
      } catch {
        // Aunque falle el cierre, el docente puede salir.
      }
    }
    router.push("/docente");
  };

  if (blocked) {
    return (
      <div className="min-h-screen">
        <main className="mx-auto max-w-3xl px-5 py-16 sm:px-6">
          <EmptyState
            title="Faltan preguntas para abrir la sala"
            description={`${
              quiz?.title ? `"${quiz.title}"` : "Este cuestionario"
            } tiene ${blocked.count} preguntas. Necesitas al menos ${MIN_QUESTIONS}.`}
            action={
              <Link
                href={`/docente/quizzes/${quizId}`}
                className="btn-primary h-9"
              >
                Añadir preguntas
              </Link>
            }
          />
        </main>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen">
        <main className="mx-auto max-w-3xl px-5 py-16 sm:px-6">
          <EmptyState
            title="No se pudo abrir la sala"
            description={loadError}
            action={
              <Link href="/docente/quizzes" className="btn-primary h-9">
                Volver a mis cuestionarios
              </Link>
            }
          />
        </main>
      </div>
    );
  }

  if (!quiz || !room) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner label="Preparando la sala..." />
      </div>
    );
  }

  if (room.status === "closed") {
    return (
      <HostResults
        room={room}
        quizTitle={quiz.title}
        onHome={() => router.push("/docente")}
      />
    );
  }

  const currentQuestion = questions[room.current_question];
  const isLast = room.current_question >= questions.length - 1;

  return (
    <div className="min-h-screen">
      <AppHeader
        left={
          <>
            <LogoLink href="/docente" size="sm" />
            <span className="hidden h-5 w-px bg-line sm:block" aria-hidden />
            <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-accent sm:flex">
              <span
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-fill"
                aria-hidden
              />
              En vivo
            </span>
            <button
              type="button"
              onClick={copyCode}
              className="code-chip text-xs transition-colors hover:border-line-strong"
              title="Copiar código"
              aria-label={`Copiar el código de sala ${room.code}`}
            >
              {room.code}
              {copied ? <Check size={11} aria-hidden /> : <Copy size={11} aria-hidden />}
            </button>
            <span role="status" className="sr-only">
              {copied ? "Código copiado" : ""}
            </span>
          </>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowPodium(true)}
              className="btn-ghost p-2"
              title="Ver podio"
              aria-label="Ver podio en vivo"
            >
              <Trophy size={16} aria-hidden />
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={exitAndClose}
              className="btn-ghost hidden p-2 sm:inline-flex"
              title="Inicio (cierra la sala)"
              aria-label="Ir al inicio y cerrar la sala"
            >
              <Home size={16} aria-hidden />
            </button>
            <button
              type="button"
              onClick={exitAndClose}
              className="btn-ghost p-2"
              title="Salir y cerrar la sala"
              aria-label="Salir y cerrar la sala"
            >
              <LogOut size={16} aria-hidden />
            </button>
          </>
        }
      />

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-6">
        {actionError ? (
          <p
            role="alert"
            className="mb-6 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400"
          >
            {actionError}
          </p>
        ) : null}

        {room.status === "lobby" ? (
          <HostLobby
            quizTitle={quiz.title}
            code={room.code}
            players={players}
            starting={starting}
            removingId={removingPlayerId}
            onStart={handleStart}
            onRemovePlayer={handleRemovePlayer}
          />
        ) : currentQuestion ? (
          <HostQuestion
            key={currentQuestion.id}
            room={room}
            question={currentQuestion}
            total={questions.length}
            answers={answers}
            players={players}
            isLast={isLast}
            onNext={handleNext}
            onReveal={handleReveal}
            onEnd={() => setConfirmEnd(true)}
            onShowLeaderboard={handleShowLeaderboard}
          />
        ) : (
          <EmptyState
            title="Este cuestionario aún no tiene preguntas"
            description="Añade al menos 10 antes de abrir la sala."
            action={
              <button type="button" onClick={exitAndClose} className="btn-primary h-9">
                Volver a mis cuestionarios
              </button>
            }
          />
        )}
      </main>

      {showPodium ? (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-canvas/95 px-6 py-10 backdrop-blur">
          <div className="text-center">
            <p className="eyebrow">Vista previa</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
              Podio en vivo
            </h2>
          </div>
          <Podium
            standings={[...players]
              .sort((a, b) => b.score - a.score)
              .map((player) => ({
                nickname: player.nickname,
                score: player.score,
                avatar: player.avatar,
              }))}
          />
          <button
            type="button"
            onClick={() => setShowPodium(false)}
            className="btn-outline h-11"
          >
            Cerrar vista previa
          </button>
        </div>
      ) : null}

      <ConfirmModal
        open={confirmEnd}
        title="Cerrar la sala"
        confirmLabel="Ver podio"
        busy={ending}
        onCancel={() => setConfirmEnd(false)}
        onConfirm={handleEnd}
      >
        <p>¿Cerrar la sala y ver el podio final?</p>
        <p className="mt-2 flex items-center gap-2 text-xs text-muted">
          <Trophy size={13} aria-hidden /> Los estudiantes verán la clasificación final.
        </p>
      </ConfirmModal>
    </div>
  );
}
