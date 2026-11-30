import { getSupabase } from "./client";
import type { Answer, SubmitAnswerResult } from "./types";

export async function listAnswers(roomId: string): Promise<Answer[]> {
  const { data, error } = await getSupabase()
    .from("answers")
    .select("*")
    .eq("room_id", roomId);

  if (error) throw error;
  return (data ?? []) as Answer[];
}

/**
 * Registra la respuesta mediante la función SQL `submit_answer`. La validación
 * de tiempo, los duplicados y el puntaje se calculan en Postgres.
 */
export async function submitAnswer(params: {
  roomCode: string;
  nickname: string;
  questionIndex: number;
  choiceIndex: number;
  timeTakenMs: number;
}): Promise<SubmitAnswerResult> {
  const { data, error } = await getSupabase().rpc("submit_answer", {
    p_room_code: params.roomCode,
    p_nickname: params.nickname,
    p_question_index: params.questionIndex,
    p_choice_index: params.choiceIndex,
    p_time_taken_ms: Math.round(params.timeTakenMs),
  });

  if (error) return { ok: false, error: "rpc_error" };
  return data as SubmitAnswerResult;
}
