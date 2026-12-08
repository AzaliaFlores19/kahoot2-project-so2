import { api } from "./client";
import type { Question } from "./types";

export type DraftQuestion = {
  id?: string;
  prompt: string;
  options: string[];
  correct_index: number;
  time_limit_seconds: number;
};

export async function listQuestions(quizId: string): Promise<Question[]> {
  return api.get<Question[]>(`/api/quizzes/${quizId}/questions`);
}

/**
 * Crea o actualiza una pregunta. El servidor calcula la siguiente posición
 * libre al crear y conserva la posición existente al editar.
 */
export async function saveQuestion(
  quizId: string,
  draft: DraftQuestion
): Promise<Question> {
  return api.post<Question>(`/api/quizzes/${quizId}/questions`, {
    id: draft.id,
    prompt: draft.prompt.trim(),
    options: draft.options.map((option) => option.trim()),
    correct_index: draft.correct_index,
    time_limit_seconds: draft.time_limit_seconds,
  });
}

/** Elimina la pregunta y el servidor renumera las restantes. */
export async function deleteQuestionAndReorder(
  questionId: string,
  quizId: string
): Promise<void> {
  await api.delete<void>(`/api/quizzes/${quizId}/questions/${questionId}`);
}
