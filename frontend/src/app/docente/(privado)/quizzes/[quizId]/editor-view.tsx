"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Plus, Play } from "lucide-react";
import { LogoLink } from "@/components/brand/logo";
import { AppHeader } from "@/components/layout/app-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { QuestionForm } from "@/components/teacher/question-form";
import { QuestionRow } from "@/components/teacher/question-row";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { EMPTY_OPTIONS, MIN_QUESTIONS } from "@/lib/supabase/constants";
import {
  deleteQuestionAndReorder,
  listQuestions,
  saveQuestion,
  type DraftQuestion,
} from "@/lib/supabase/questions";
import { getQuiz } from "@/lib/supabase/quizzes";
import type { Question, Quiz } from "@/lib/supabase/types";
import { parseOptions } from "@/lib/supabase/utils";

export default function QuizEditorView() {
  const params = useParams<{ quizId: string }>();
  const quizId = params.quizId;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftQuestion | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const reloadQuestions = async () => {
    setQuestions(await listQuestions(quizId));
  };

  const startNew = () => {
    setDraftError(null);
    setDraft({
      prompt: "",
      options: [...EMPTY_OPTIONS],
      correct_index: 0,
      time_limit_seconds: 20,
    });
  };

  const startEdit = (question: Question) => {
    setDraftError(null);
    setDraft({
      id: question.id,
      prompt: question.prompt,
      options: [...parseOptions(question.options), ...EMPTY_OPTIONS].slice(0, 4),
      correct_index: question.correct_index,
      time_limit_seconds: question.time_limit_seconds,
    });
  };

  const handleSave = async () => {
    if (!draft || !questions) return;

    if (!draft.prompt.trim()) {
      setDraftError("Escribe la pregunta.");
      return;
    }
    if (draft.options.some((option) => !option.trim())) {
      setDraftError("Completa las 4 opciones.");
      return;
    }

    setSaving(true);
    setDraftError(null);
    try {
      await saveQuestion(quizId, draft, questions);
      setDraft(null);
      setShowSaved(true);
      await reloadQuestions();
    } catch {
      setDraftError("No se pudo guardar la pregunta. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!questionToDelete) return;

    setDeleting(true);
    try {
      await deleteQuestionAndReorder(questionToDelete.id, quizId);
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
        <div className="animate-rise rounded-xl border border-accent/15 bg-accent-soft/60 p-6">
          <p className="eyebrow text-accent">Cuestionario</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
            {quiz.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
              {questions.length} preguntas · mínimo {MIN_QUESTIONS}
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
        </div>

        {draft ? (
          <QuestionForm
            draft={draft}
            nextNumber={questions.length + 1}
            saving={saving}
            error={draftError}
            onChange={setDraft}
            onSave={handleSave}
            onCancel={() => {
              setDraft(null);
              setDraftError(null);
            }}
          />
        ) : null}

        {questions.length === 0 ? (
          <EmptyState
            className="mt-8"
            title="Sin preguntas todavía"
            description='Añade la primera con "Añadir pregunta". Necesitas 10 para abrir la sala.'
          />
        ) : (
          <div className="mt-8 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {questions.map((question) => (
              <QuestionRow
                key={question.id}
                question={question}
                onEdit={startEdit}
                onDelete={setQuestionToDelete}
              />
            ))}
          </div>
        )}

        {!draft ? (
          <button type="button" onClick={startNew} className="btn-outline mt-4 h-10">
            <Plus size={16} aria-hidden /> Añadir pregunta
          </button>
        ) : null}

        <div className="sticky bottom-4 mt-10 flex flex-col gap-3 rounded-xl border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {canOpenRoom
              ? "Listo para jugar"
              : `Faltan ${MIN_QUESTIONS - questions.length} preguntas`}
          </p>
          <Link
            href={`/docente/sala/${quiz.id}`}
            aria-disabled={!canOpenRoom}
            className={`btn-primary h-10 ${canOpenRoom ? "" : "pointer-events-none opacity-45"}`}
          >
            <Play size={15} aria-hidden /> Abrir sala en vivo
          </Link>
        </div>
      </main>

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
