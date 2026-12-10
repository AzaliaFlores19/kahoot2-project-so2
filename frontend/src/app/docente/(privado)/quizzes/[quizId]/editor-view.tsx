"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Loader2, Pencil, Plus, Play } from "lucide-react";
import { LogoLink } from "@/components/brand/logo";
import { AppHeader } from "@/components/layout/app-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { QuestionForm } from "@/components/teacher/question-form";
import { QuestionRow } from "@/components/teacher/question-row";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";
import { EMPTY_OPTIONS, MIN_QUESTIONS } from "@/lib/api/constants";
import {
  deleteQuestionAndReorder,
  listQuestions,
  saveQuestion,
  type DraftQuestion,
} from "@/lib/api/questions";
import { getQuiz, updateQuiz } from "@/lib/api/quizzes";
import type { Question, Quiz } from "@/lib/api/types";
import { parseOptions } from "@/lib/api/utils";

type SaveMode = "close" | "another";

const blankDraft = (): DraftQuestion => ({
  prompt: "",
  options: [...EMPTY_OPTIONS],
  correct_index: 0,
  time_limit_seconds: 20,
});

export default function QuizEditorView() {
  const params = useParams<{ quizId: string }>();
  const quizId = params.quizId;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftQuestion | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState<SaveMode | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showTitleModal, setShowTitleModal] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [titleSaving, setTitleSaving] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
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
      } catch {
        if (!cancelled) setLoadError("No se pudo cargar el cuestionario.");
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [quizId]);

  useEffect(() => {
    if (!showSaved) return;
    const timeout = setTimeout(() => setShowSaved(false), 2000);
    return () => clearTimeout(timeout);
  }, [showSaved]);

  useEffect(() => {
    if (!highlightedId) return;
    const timeout = setTimeout(() => setHighlightedId(null), 2600);
    return () => clearTimeout(timeout);
  }, [highlightedId]);

  const reloadQuestions = async () => {
    const rows = await listQuestions(quizId);
    setQuestions(rows);
    return rows;
  };

  const scrollToQuestion = (questionId: string) => {
    window.setTimeout(() => {
      document
        .getElementById(`question-${questionId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 140);
  };

  const startNew = () => {
    setDraftError(null);
    setDraftNotice(null);
    setDraft(blankDraft());
  };

  const startEdit = (question: Question) => {
    setDraftError(null);
    setDraftNotice(null);
    setDraft({
      id: question.id,
      prompt: question.prompt,
      options: [...parseOptions(question.options), ...EMPTY_OPTIONS].slice(0, 4),
      correct_index: question.correct_index,
      time_limit_seconds: question.time_limit_seconds,
    });
  };

  const closeDraft = () => {
    if (saving) return;
    setDraft(null);
    setDraftError(null);
    setDraftNotice(null);
  };

  const handleSave = async (mode: SaveMode) => {
    if (!draft || saving) return;

    if (!draft.prompt.trim()) {
      setDraftError("Escribe la pregunta.");
      return;
    }
    if (draft.options.some((option) => !option.trim())) {
      setDraftError("Completa las 4 opciones.");
      return;
    }

    setSaving(mode);
    setDraftError(null);
    setDraftNotice(null);
    try {
      const saved = await saveQuestion(quizId, draft);
      setShowSaved(true);
      await reloadQuestions();

      if (mode === "another") {
        setDraft(blankDraft());
        setDraftNotice("Pregunta guardada. Escribe la siguiente.");
        window.setTimeout(
          () => document.getElementById("question-prompt")?.focus(),
          0
        );
      } else {
        setHighlightedId(saved.id);
        setDraft(null);
        scrollToQuestion(saved.id);
      }
    } catch {
      setDraftError("No se pudo guardar la pregunta. Intenta de nuevo.");
    } finally {
      setSaving(null);
    }
  };

  const startEditTitle = () => {
    if (!quiz) return;
    setTitleDraft(quiz.title);
    setTitleError(null);
    setShowTitleModal(true);
  };

  const handleSaveTitle = async () => {
    if (!quiz || titleSaving) return;

    const title = titleDraft.trim();
    if (!title) {
      setTitleError("Escribe un nombre para el cuestionario.");
      return;
    }

    setTitleSaving(true);
    setTitleError(null);
    try {
      const updated = await updateQuiz(quiz.id, title);
      setQuiz(updated);
      setShowTitleModal(false);
      setShowSaved(true);
    } catch (error) {
      setTitleError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el nombre."
      );
    } finally {
      setTitleSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!questionToDelete) return;

    setDeleting(true);
    try {
      await deleteQuestionAndReorder(questionToDelete.id, quizId);
      if (highlightedId === questionToDelete.id) setHighlightedId(null);
      setQuestionToDelete(null);
      setDraft(null);
      await reloadQuestions();
    } catch {
      setDraftError("No se pudo eliminar la pregunta.");
    } finally {
      setDeleting(false);
    }
  };

  const header = (
    <AppHeader
      left={
        <>
          <LogoLink href="/docente" size="sm" />
          <span className="h-5 w-px bg-line" aria-hidden />
          <Link href="/docente/quizzes" className="btn-ghost px-2 sm:px-3">
            <ArrowLeft size={15} aria-hidden />
            <span className="hidden sm:inline">Mis cuestionarios</span>
          </Link>
        </>
      }
      actions={<ThemeToggle />}
      maxWidth="max-w-5xl"
    />
  );

  if (loadError) {
    return (
      <div className="min-h-screen">
        {header}
        <main className="mx-auto max-w-5xl px-5 py-16 sm:px-6">
          <EmptyState
            title="Cuestionario no disponible"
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

  if (!quiz || questions === null) {
    return (
      <div className="min-h-screen">
        {header}
        <Spinner label="Cargando cuestionario..." />
      </div>
    );
  }

  const canOpenRoom = questions.length >= MIN_QUESTIONS;

  return (
    <div className="min-h-screen">
      {header}

      <main className="mx-auto max-w-5xl px-5 pb-16 pt-10 sm:px-6">
        <div className="animate-rise flex items-start justify-between gap-4 rounded-xl border border-accent/15 bg-accent-soft/60 p-6">
          <div className="min-w-0">
            <p className="eyebrow text-accent">Cuestionario</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
              {quiz.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                {questions.length} preguntas · mínimo {MIN_QUESTIONS}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={startEditTitle}
            className="btn-ghost h-9 w-9 shrink-0 p-0"
            aria-label="Editar nombre del cuestionario"
            title="Editar nombre del cuestionario"
          >
            <Pencil size={16} aria-hidden />
          </button>
        </div>

        <div className="sticky top-[4.25rem] z-20 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/95 px-4 py-3 shadow-sm backdrop-blur">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="eyebrow">Preguntas</span>
            <span className="font-mono text-xs tabular-nums text-muted">
              {questions.length} guardadas
            </span>
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                canOpenRoom ? "text-accent" : "text-muted"
              }`}
            >
              {canOpenRoom
                ? "Listo para jugar"
                : `Faltan ${MIN_QUESTIONS - questions.length} para abrir`}
            </span>
            {showSaved ? (
              <span
                role="status"
                className="flex animate-fade items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent"
              >
                <Check size={12} aria-hidden /> Guardado
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`/docente/sala/${quiz.id}`}
              aria-disabled={!canOpenRoom}
              aria-label="Abrir sala en vivo"
              tabIndex={canOpenRoom ? undefined : -1}
              onClick={(event) => {
                if (!canOpenRoom) event.preventDefault();
              }}
              title={
                canOpenRoom
                  ? "Abrir sala en vivo"
                  : `Faltan ${MIN_QUESTIONS - questions.length} preguntas`
              }
              className={`btn-outline h-9 w-9 px-0 sm:w-auto sm:px-3 ${
                canOpenRoom ? "" : "pointer-events-none opacity-45"
              }`}
            >
              <Play size={15} aria-hidden />
              <span className="hidden sm:inline">Abrir sala</span>
            </Link>
            <button
              type="button"
              onClick={startNew}
              className="btn-primary h-9 px-3"
            >
              <Plus size={16} aria-hidden />
              <span className="hidden sm:inline">Añadir pregunta</span>
              <span className="sm:hidden">Añadir</span>
            </button>
          </div>
        </div>

        {questions.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="Sin preguntas todavía"
            description="Añade la primera con el botón de arriba. Necesitas 10 para abrir la sala."
            action={
              <button type="button" onClick={startNew} className="btn-outline h-9">
                <Plus size={16} aria-hidden /> Añadir la primera
              </button>
            }
          />
        ) : (
          <div className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {questions.map((question) => (
              <QuestionRow
                key={question.id}
                question={question}
                highlighted={highlightedId === question.id}
                onEdit={startEdit}
                onDelete={setQuestionToDelete}
              />
            ))}
          </div>
        )}

      </main>

      <Modal
        open={Boolean(draft)}
        onClose={closeDraft}
        closeOnOverlay={false}
        maxWidth="max-w-2xl"
        title={draft?.id ? "Editar pregunta" : "Nueva pregunta"}
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={closeDraft}
              disabled={Boolean(saving)}
              className="btn-ghost"
            >
              Cancelar
            </button>

            <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
              {draft && !draft.id ? (
                <button
                  type="button"
                  onClick={() => void handleSave("another")}
                  disabled={Boolean(saving)}
                  className="btn-outline"
                >
                  {saving === "another" ? (
                    <Loader2 size={16} className="animate-spin" aria-hidden />
                  ) : (
                    <Plus size={16} aria-hidden />
                  )}
                  Guardar y añadir otra
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => void handleSave("close")}
                disabled={Boolean(saving)}
                className="btn-primary"
              >
                {saving === "close" ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden />
                ) : (
                  <Check size={16} aria-hidden />
                )}
                {draft?.id ? "Guardar cambios" : "Añadir pregunta"}
              </button>
            </div>
          </div>
        }
      >
        {draft ? (
          <>
            {draftNotice ? (
              <p
                role="status"
                className="mb-4 flex items-center gap-2 rounded-lg border border-accent/20 bg-accent-soft/60 px-3 py-2 text-sm text-accent"
              >
                <Check size={15} aria-hidden /> {draftNotice}
              </p>
            ) : null}
            <QuestionForm
              draft={draft}
              nextNumber={questions.length + 1}
              error={draftError}
              onChange={(next) => {
                setDraft(next);
                if (draftNotice) setDraftNotice(null);
              }}
            />
          </>
        ) : null}
      </Modal>

      <Modal
        open={showTitleModal}
        onClose={() => {
          if (!titleSaving) setShowTitleModal(false);
        }}
        title="Editar nombre del cuestionario"
        footer={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (!titleSaving) setShowTitleModal(false);
              }}
              disabled={titleSaving}
              className="btn-outline flex-1"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void handleSaveTitle()}
              disabled={titleSaving}
              className="btn-primary flex-1"
            >
              {titleSaving ? (
                <Loader2 size={16} className="animate-spin" aria-hidden />
              ) : (
                <Check size={16} aria-hidden />
              )}
              Guardar
            </button>
          </div>
        }
      >
        <label htmlFor="quiz-title-edit" className="field-label">
          Nombre
        </label>
        <input
          id="quiz-title-edit"
          data-autofocus
          value={titleDraft}
          onChange={(event) => {
            setTitleDraft(event.target.value);
            if (titleError) setTitleError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") void handleSaveTitle();
          }}
          maxLength={120}
          placeholder="Ej. Repaso de historia"
          className="input"
        />
        {titleError ? (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400"
          >
            {titleError}
          </p>
        ) : null}
      </Modal>

      <ConfirmModal
        open={Boolean(questionToDelete)}
        title="Eliminar pregunta"
        confirmLabel="Eliminar"
        tone="danger"
        busy={deleting}
        onCancel={() => setQuestionToDelete(null)}
        onConfirm={handleDelete}
      >
        ¿Eliminar esta pregunta? Las siguientes se renumerarán.
      </ConfirmModal>
    </div>
  );
}
