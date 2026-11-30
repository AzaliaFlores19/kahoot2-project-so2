"use client";

import { Check, Loader2 } from "lucide-react";
import { TIME_LIMITS } from "@/lib/supabase/constants";
import type { DraftQuestion } from "@/lib/supabase/questions";

export function QuestionForm({
  draft,
  nextNumber,
  saving,
  error,
  onChange,
  onSave,
  onCancel,
}: {
  draft: DraftQuestion;
  nextNumber: number;
  saving: boolean;
  error: string | null;
  onChange: (draft: DraftQuestion) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="mt-8 animate-rise rounded-xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-lg font-semibold">
          {draft.id ? "Editar pregunta" : "Nueva pregunta"}
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {draft.id ? "edición" : `posición ${String(nextNumber).padStart(2, "0")}`}
        </span>
      </div>

      <label htmlFor="question-prompt" className="field-label mt-5">
        Enunciado
      </label>
      <textarea
        id="question-prompt"
        value={draft.prompt}
        onChange={(event) => onChange({ ...draft, prompt: event.target.value })}
        placeholder="Escribe la pregunta..."
        rows={2}
        className="input resize-none"
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {draft.options.map((option, index) => {
          const letter = String.fromCharCode(65 + index);
          const isCorrect = draft.correct_index === index;

          return (
            <div key={index} className="relative">
              <label htmlFor={`question-option-${index}`} className="sr-only">
                Opción {letter}
              </label>
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-muted"
                aria-hidden
              >
                {letter}
              </span>
              <input
                id={`question-option-${index}`}
                value={option}
                onChange={(event) => {
                  const options = [...draft.options];
                  options[index] = event.target.value;
                  onChange({ ...draft, options });
                }}
                placeholder={`Opción ${letter}`}
                className={`input pl-9 pr-12 ${
                  isCorrect ? "border-ink ring-1 ring-ink" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => onChange({ ...draft, correct_index: index })}
                title="Marcar como correcta"
                aria-label={`Marcar la opción ${letter} como correcta`}
                aria-pressed={isCorrect}
                className={`absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md border transition-colors ${
                  isCorrect
                    ? "border-ink bg-ink text-canvas"
                    : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                <Check size={14} aria-hidden />
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <label htmlFor="question-time" className="field-label mb-0">
          Tiempo
        </label>
        <select
          id="question-time"
          value={draft.time_limit_seconds}
          onChange={(event) =>
            onChange({ ...draft, time_limit_seconds: Number(event.target.value) })
          }
          className="input w-auto py-1.5"
        >
          {TIME_LIMITS.map((seconds) => (
            <option key={seconds} value={seconds}>
              {seconds} segundos
            </option>
          ))}
        </select>

        <div className="ml-auto flex gap-2">
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancelar
          </button>
          <button type="button" onClick={onSave} disabled={saving} className="btn-primary">
            {saving ? (
              <Loader2 size={16} className="animate-spin" aria-hidden />
            ) : (
              <Check size={16} aria-hidden />
            )}
            Guardar
          </button>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
