import { Check, Pencil, Trash2 } from "lucide-react";
import type { Question } from "@/lib/api/types";
import { parseOptions } from "@/lib/api/utils";

export function QuestionRow({
  question,
  highlighted = false,
  onEdit,
  onDelete,
}: {
  question: Question;
  highlighted?: boolean;
  onEdit: (question: Question) => void;
  onDelete: (question: Question) => void;
}) {
  const options = parseOptions(question.options);

  return (
    <div
      id={`question-${question.id}`}
      className={`flex scroll-mt-28 items-start gap-4 px-5 py-4 transition-colors ${
        highlighted ? "bg-accent-soft/60" : ""
      }`}
    >
      <span className="w-6 shrink-0 pt-0.5 font-mono text-xs text-accent">
        {String(question.position).padStart(2, "0")}
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug">{question.prompt}</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {options.map((option, optionIndex) => {
            const isCorrect = optionIndex === question.correct_index;
            return (
              <span
                key={optionIndex}
                className={isCorrect ? "font-medium text-ink" : ""}
              >
                {String.fromCharCode(65 + optionIndex)}. {option}
                {isCorrect ? (
                  <Check
                    size={12}
                    className="ml-1 inline text-accent"
                    aria-label="Respuesta correcta"
                  />
                ) : null}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <span className="mr-1 font-mono text-[10px] text-muted">
          {question.time_limit_seconds}s
        </span>
        <button
          type="button"
          onClick={() => onEdit(question)}
          className="btn-ghost p-1.5"
          aria-label={`Editar pregunta ${question.position}`}
        >
          <Pencil size={15} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => onDelete(question)}
          className="btn-ghost p-1.5 text-rose-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400"
          aria-label={`Eliminar pregunta ${question.position}`}
        >
          <Trash2 size={15} aria-hidden />
        </button>
      </div>
    </div>
  );
}
