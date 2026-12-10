import { ApiError, api } from "./client";
import type { Quiz } from "./types";

export type QuizWithCount = Quiz & { question_count: number };

export async function listQuizzes(): Promise<QuizWithCount[]> {
  return api.get<QuizWithCount[]>("/api/quizzes");
}

export async function getQuiz(quizId: string): Promise<Quiz | null> {
  try {
    return await api.get<Quiz>(`/api/quizzes/${quizId}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function createQuiz(title: string): Promise<Quiz> {
  return api.post<Quiz>("/api/quizzes", { title: title.trim() });
}

export async function updateQuiz(quizId: string, title: string): Promise<Quiz> {
  return api.patch<Quiz>(`/api/quizzes/${quizId}`, { title: title.trim() });
}

export async function deleteQuiz(quizId: string): Promise<void> {
  await api.delete<void>(`/api/quizzes/${quizId}`);
}
