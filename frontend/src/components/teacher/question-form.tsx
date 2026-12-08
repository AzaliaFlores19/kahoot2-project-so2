"use client";

import { Check } from "lucide-react";
import { LETTERS, ROOM_COLORS, TIME_LIMITS } from "@/lib/api/constants";
import type { DraftQuestion } from "@/lib/api/questions";

export function QuestionForm({
  draft,
  nextNumber,
  error,
  onChange,
}: {
  draft: DraftQuestion;
  nextNumber: number;
  error: string | null;
  onChange: (draft: DraftQuestion) => void;
}) {
  return (
    <div>
      <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        {draft.id
          ? "Editando una pregunta existente"
          : `Se guardará como pregunta ${String(nextNumber).padStart(2, "0")}`}
      </p>

      <label htmlFor="question-prompt" className="field-label">
        Enunciado
      </label>
      <textarea
        id="question-prompt"
        data-autofocus
        value={draft.prompt}
        onChange={(event) => onChange({ ...draft, prompt: event.target.value })}
        placeholder="Escribe la pregunta..."
        rows={3}
        className="input resize-none"
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {draft.options.map((option, index) => {
          const letter = LETTERS[index];
          const color = ROOM_COLORS[index];
          const isCorrect = draft.correct_index === index;

          return (
            <div key={index} className="relative">
              <label htmlFor={`question-option-${index}`} className="sr-only">
                Opción {letter}
              </label>
              <span
                className={`pointer-events-none absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md font-mono text-xs font-semibold ${color.bg} ${color.text}`}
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
                className={`input pl-12 pr-12 ${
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

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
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
        <p className="text-xs text-muted">
          Marca con ✓ la opción correcta.
        </p>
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
