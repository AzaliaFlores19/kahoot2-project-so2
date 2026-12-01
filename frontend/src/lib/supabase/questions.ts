import { getSupabase } from "./client";
import type { Question } from "./types";

export type DraftQuestion = {
  id?: string;
  prompt: string;
  options: string[];
  correct_index: number;
  time_limit_seconds: number;
};

export async function listQuestions(quizId: string): Promise<Question[]> {
  const { data, error } = await getSupabase()
    .from("questions")
    .select("*")
    .eq("quiz_id", quizId)
    .order("position", { ascending: true });

  if (error) throw error;
  return (data ?? []) as Question[];
}

/**
 * Crea o actualiza una pregunta. Al crear usa la siguiente posición libre y al
 * editar conserva la posición que ya tenía.
 */
export async function saveQuestion(
  quizId: string,
  draft: DraftQuestion,
  currentQuestions: Question[]
): Promise<void> {
  const existing = draft.id
    ? currentQuestions.find((question) => question.id === draft.id)
    : undefined;

  const row = {
    quiz_id: quizId,
    position: existing ? existing.position : currentQuestions.length + 1,
    prompt: draft.prompt.trim(),
    options: JSON.stringify(draft.options.map((option) => option.trim())),
    correct_index: draft.correct_index,
    time_limit_seconds: draft.time_limit_seconds,
  };

  const supabase = getSupabase();
  const { error } = draft.id
    ? await supabase.from("questions").update(row).eq("id", draft.id)
    : await supabase.from("questions").insert(row);

  if (error) throw error;
}

/** Elimina la pregunta y renumera las restantes para no dejar huecos. */
export async function deleteQuestionAndReorder(
  questionId: string,
  quizId: string
): Promise<void> {
  const supabase = getSupabase();

  const { error } = await supabase
    .from("questions")
    .delete()
    .eq("id", questionId);
  if (error) throw error;

  const { data, error: listError } = await supabase
    .from("questions")
    .select("id, position")
    .eq("quiz_id", quizId)
    .order("position", { ascending: true });
  if (listError) throw listError;

  const remaining = (data ?? []) as { id: string; position: number }[];
  for (let index = 0; index < remaining.length; index++) {
    const question = remaining[index];
    if (question.position !== index + 1) {
      const { error: updateError } = await supabase
        .from("questions")
        .update({ position: index + 1 })
        .eq("id", question.id);
      if (updateError) throw updateError;
    }
  }
}
