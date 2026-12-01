import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { QuestionCountBadge } from "@/components/teacher/question-count-badge";
import type { QuizWithCount } from "@/lib/supabase/quizzes";
import { formatQuizDate } from "@/lib/supabase/utils";

export function QuizCard({
  quiz,
  onDelete,
}: {
  quiz: QuizWithCount;
  onDelete: (quiz: QuizWithCount) => void;
}) {
  return (
    <div className="relative flex flex-col gap-4 overflow-hidden rounded-xl border border-line bg-surface p-5 transition-colors hover:border-accent/40 sm:flex-row sm:items-center sm:justify-between">
      <span className="absolute inset-y-0 left-0 w-1 bg-accent-fill" aria-hidden />
      <div className="min-w-0">
        <h2 className="truncate font-display text-lg font-semibold">{quiz.title}</h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {formatQuizDate(quiz.created_at)}
          </span>
          <QuestionCountBadge count={quiz.question_count} />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Link href={`/docente/quizzes/${quiz.id}`} className="btn-ghost">
          Editar
        </Link>
        <button type="button" onClick={() => onDelete(quiz)} className="btn-danger">
          Eliminar
        </button>
        <Link
          href={`/docente/sala/${quiz.id}`}
          className="btn-outline ml-1 h-9 px-3.5"
        >
          Abrir sala
          <ArrowUpRight size={14} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
