import { api } from "./client";
import type { PlayerAnswersResult, Room, RoomQuestionResult } from "./types";

export async function getRoomByCode(code: string): Promise<Room | null> {
  return api.get<Room | null>(`/api/rooms/by-code/${encodeURIComponent(code)}`);
}

export async function getRoomById(roomId: string): Promise<Room | null> {
  return api.get<Room | null>(`/api/rooms/${roomId}`);
}

/** Reutiliza la sala abierta del cuestionario o crea una nueva. */
export async function ensureRoom(quizId: string): Promise<Room | null> {
  return api.post<Room | null>("/api/rooms/ensure", { quizId });
}

export async function startRoom(roomId: string): Promise<Room | null> {
  return api.post<Room | null>(`/api/rooms/${roomId}/start`);
}

/** Avanza a la siguiente pregunta o cierra la sala si ya era la última. */
export async function advanceRoom(roomId: string): Promise<Room | null> {
  return api.post<Room | null>(`/api/rooms/${roomId}/advance`);
}

/** El docente revela la respuesta correcta (o se dispara al terminar el tiempo). */
export async function revealRoom(roomId: string): Promise<Room | null> {
  return api.post<Room | null>(`/api/rooms/${roomId}/reveal`);
}

export async function setRoomLeaderboard(
  roomId: string,
  visible: boolean
): Promise<Room | null> {
  return api.post<Room | null>(`/api/rooms/${roomId}/leaderboard`, { visible });
}

export async function closeRoom(roomId: string): Promise<Room | null> {
  return api.post<Room | null>(`/api/rooms/${roomId}/close`);
}

/** Pregunta actual para estudiantes: sin la respuesta correcta hasta el revelado. */
export async function getRoomQuestion(
  roomCode: string
): Promise<RoomQuestionResult> {
  return api.get<RoomQuestionResult>(
    `/api/rooms/question/${encodeURIComponent(roomCode)}`
  );
}

/** Aciertos y puntos del jugador. Vacío hasta que la sala revele la respuesta. */
export async function getPlayerAnswers(
  roomCode: string,
  nickname: string
): Promise<PlayerAnswersResult> {
  return api.get<PlayerAnswersResult>(
    `/api/rooms/${encodeURIComponent(roomCode)}/players/${encodeURIComponent(
      nickname
    )}/answers`
  );
}
