"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Plus,
} from "lucide-react";
import { LogoLink } from "@/components/brand/logo";
import { AppHeader } from "@/components/layout/app-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CreateQuizModal } from "@/components/teacher/create-quiz-modal";
import { QuizCard } from "@/components/teacher/quiz-card";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { logoutTeacher } from "@/lib/api/auth";
import {
  createQuiz,
  deleteQuiz,
  listQuizzes,
  type QuizWithCount,
} from "@/lib/api/quizzes";
import { useSession } from "@/lib/hooks/use-session";

const LOAD_ERROR = "No se pudieron cargar tus cuestionarios. Intenta de nuevo.";
const PAGE_SIZE = 6;

export default function QuizzesView() {
  const router = useRouter();
  const { refresh } = useSession();
  const [quizzes, setQuizzes] = useState<QuizWithCount[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState<QuizWithCount | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    listQuizzes()
      .then((rows) => {
        if (cancelled) return;
        setQuizzes(rows);
        setLoadError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setQuizzes([]);
        setLoadError(LOAD_ERROR);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const reloadQuizzes = async () => {
    setLoadError(null);
    try {
      setQuizzes(await listQuizzes());
    } catch {
      setQuizzes([]);
      setLoadError(LOAD_ERROR);
    }
  };

  const handleCreate = async (title: string): Promise<string | null> => {
    try {
      const quiz = await createQuiz(title);
      setShowCreate(false);
      router.push(`/docente/quizzes/${quiz.id}`);
      return null;
    } catch (error) {
      const message = error instanceof Error ? error.message : "error desconocido";
      return `No se pudo crear: ${message}`;
    }
  };

  const handleDelete = async () => {
    if (!quizToDelete) return;

    setDeleting(true);
    setActionError(null);
    try {
      await deleteQuiz(quizToDelete.id);
      setQuizToDelete(null);
      await reloadQuizzes();
    } catch {
      setActionError("No se pudo eliminar el cuestionario.");
    } finally {
      setDeleting(false);
    }
  };

  const logout = async () => {
    await logoutTeacher();
    router.replace("/");
    // Refresca el contexto ya en la página pública, sin guard de sesión.
    void refresh();
  };

  const pageCount = quizzes
    ? Math.max(1, Math.ceil(quizzes.length / PAGE_SIZE))
    : 1;
  const currentPage = Math.min(page, pageCount);
  const visibleQuizzes = quizzes
    ? quizzes.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : [];

  return (
    <div className="min-h-screen">
      <AppHeader
        left={
          <>
            <LogoLink href="/docente" />
            <span className="h-5 w-px bg-line" aria-hidden />
            <Link href="/docente" className="btn-ghost px-2 sm:px-3">
              <ArrowLeft size={15} aria-hidden />
              <span className="hidden sm:inline">Panel</span>
            </Link>
          </>
        }
        actions={
          <>
            <ThemeToggle />
            <button type="button" onClick={logout} className="btn-ghost p-2 sm:px-3">
              <LogOut size={15} aria-hidden />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </>
        }
      />

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-6">
        <div className="flex flex-col gap-5 rounded-xl border border-accent/15 bg-accent-soft/60 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-accent">Docente</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
              Mis cuestionarios
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              Mínimo 10 preguntas para abrir una sala en vivo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="btn-primary h-10 shrink-0"
          >
            <Plus size={16} aria-hidden /> Nuevo
          </button>
        </div>

        {quizzes && quizzes.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#5D737E] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FCFFFD]">
              {quizzes.length}{" "}
              {quizzes.length === 1 ? "cuestionario" : "cuestionarios"}
            </span>
            <span className="rounded-full bg-accent-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              Mínimo 10 preguntas
            </span>
          </div>
        ) : null}

        {actionError ? (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400"
          >
            {actionError}
          </p>
        ) : null}

        <div className="mt-6">
          {quizzes === null ? (
            <Spinner label="Cargando cuestionarios..." />
          ) : loadError ? (
            <EmptyState
              title="No se pudieron cargar los cuestionarios"
              description={loadError}
              action={
                <button
                  type="button"
                  onClick={() => void reloadQuizzes()}
                  className="btn-primary h-9"
                >
                  Reintentar
                </button>
              }
            />
          ) : quizzes.length === 0 ? (
            <EmptyState
              icon={BookOpenCheck}
              title="Aún no tienes cuestionarios"
              description="Crea el primero con al menos 10 preguntas para poder abrir una sala."
              action={
                <button
                  type="button"
                  onClick={() => setShowCreate(true)}
                  className="btn-primary h-9"
                >
                  <Plus size={16} aria-hidden /> Crear cuestionario
                </button>
              }
            />
          ) : (
            <>
              <div className="space-y-3">
                {visibleQuizzes.map((quiz) => (
                  <QuizCard key={quiz.id} quiz={quiz} onDelete={setQuizToDelete} />
                ))}
              </div>

              {quizzes.length > PAGE_SIZE ? (
                <div className="mt-4 flex flex-col gap-3 rounded-xl border border-line bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    Página {currentPage} de {pageCount} · {quizzes.length} cuestionarios
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage <= 1}
                      className="btn-outline h-9 px-3"
                    >
                      <ChevronLeft size={15} aria-hidden /> Anterior
                    </button>
                    <button
                      type="button"
                      onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
                      disabled={currentPage >= pageCount}
                      className="btn-outline h-9 px-3"
                    >
                      Siguiente <ChevronRight size={15} aria-hidden />
                    </button>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </main>

      <CreateQuizModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreate}
      />

      <ConfirmModal
        open={Boolean(quizToDelete)}
        title="Eliminar cuestionario"
        confirmLabel="Eliminar"
        tone="danger"
        busy={deleting}
        onCancel={() => setQuizToDelete(null)}
        onConfirm={handleDelete}
      >
        ¿Seguro que quieres eliminar <strong>{quizToDelete?.title}</strong>? Se
        borrarán todas sus preguntas.
      </ConfirmModal>
    </div>
  );
}
