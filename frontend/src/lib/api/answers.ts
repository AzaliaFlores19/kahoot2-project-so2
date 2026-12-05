import { api } from "./client";
import type { Answer, SubmitAnswerResult } from "./types";

export async function listAnswers(roomId: string): Promise<Answer[]> {
  return api.get<Answer[]>(`/api/rooms/${roomId}/answers`);
}

/**
 * Registra la respuesta en el backend. La validación de tiempo, los duplicados
 * y el puntaje se calculan en el servidor.
 */
export async function submitAnswer(params: {
  roomCode: string;
  nickname: string;
  questionIndex: number;
  choiceIndex: number;
  timeTakenMs: number;
}): Promise<SubmitAnswerResult> {
  try {
    return await api.post<SubmitAnswerResult>(
      `/api/rooms/answers/${encodeURIComponent(params.roomCode)}`,
      {
        nickname: params.nickname,
        questionIndex: params.questionIndex,
        choiceIndex: params.choiceIndex,
        timeTakenMs: Math.round(params.timeTakenMs),
      }
    );
  } catch {
    return { ok: false, error: "rpc_error" };
  }
}
