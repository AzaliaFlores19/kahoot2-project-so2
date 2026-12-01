import { getSupabase } from "./client";
import type { Quiz } from "./types";

export type QuizWithCount = Quiz & { question_count: number };

type QuizListRow = Quiz & { questions: { count: number }[] | null };

export async function listQuizzes(): Promise<QuizWithCount[]> {
  const { data, error } = await getSupabase()
    .from("quizzes")
    .select("id, title, description, created_at, questions(count)")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return ((data ?? []) as QuizListRow[]).map(({ questions, ...quiz }) => ({
    ...quiz,
    question_count: questions?.[0]?.count ?? 0,
  }));
}

export async function getQuiz(quizId: string): Promise<Quiz | null> {
  const { data, error } = await getSupabase()
    .from("quizzes")
    .select("*")
    .eq("id", quizId)
    .maybeSingle();

  if (error) throw error;
  return (data as Quiz | null) ?? null;
}

export async function createQuiz(title: string): Promise<Quiz> {
  const { data, error } = await getSupabase()
    .from("quizzes")
    .insert({ title: title.trim(), description: null })
    .select()
    .single();

  if (error) throw error;
  return data as Quiz;
}

export async function deleteQuiz(quizId: string): Promise<void> {
  const { error } = await getSupabase()
    .from("quizzes")
    .delete()
    .eq("id", quizId);

  if (error) throw error;
}
