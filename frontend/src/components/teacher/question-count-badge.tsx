import { MIN_QUESTIONS } from "@/lib/supabase/constants";

export function QuestionCountBadge({ count }: { count: number }) {
  const valid = count >= MIN_QUESTIONS;

  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
        valid
          ? "bg-accent-soft text-accent"
          : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
      }`}
    >
      {count} preguntas{valid ? "" : ` · mín. ${MIN_QUESTIONS}`}
    </span>
  );
}
