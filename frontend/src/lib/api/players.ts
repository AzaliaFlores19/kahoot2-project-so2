import { ApiError, api } from "./client";
import type { Player, Room } from "./types";

export type JoinRoomResult =
  | { ok: true; room: Room; nickname: string; token: string }
  | { ok: false; error: string };

export async function listPlayers(roomId: string): Promise<Player[]> {
  return api.get<Player[]>(`/api/rooms/${roomId}/players`);
}

export async function getPlayer(
  roomId: string,
  nickname: string
): Promise<Player | null> {
  return api.get<Player | null>(
    `/api/rooms/${roomId}/players/${encodeURIComponent(nickname)}`
  );
}

/**
 * Salida explícita del estudiante. El servidor solo elimina al jugador si la
 * sala sigue en espera; durante la partida conserva su puntaje.
 */
export async function leaveRoom(
  code: string,
  nickname: string,
  token?: string
): Promise<void> {
  await api.post<void>(`/api/rooms/${encodeURIComponent(code)}/leave`, {
    nickname,
    token,
  });
}

/** El docente quita un jugador de la sala de espera. */
export async function removePlayer(
  roomId: string,
  playerId: string
): Promise<void> {
  await api.delete<void>(`/api/rooms/${roomId}/players/${playerId}`);
}

/**
 * Une a un estudiante a una sala abierta. Reutiliza el jugador si ya existe el
 * seudónimo en esa sala, igual que el prototipo.
 */
export async function joinRoom(
  rawCode: string,
  rawNickname: string,
  avatar: string,
  token?: string
): Promise<JoinRoomResult> {
  const code = rawCode.trim().toUpperCase();
  const nickname = rawNickname.trim();

  if (!code || !nickname) {
    return { ok: false, error: "Ingresa el código de la sala y tu seudónimo." };
  }

  try {
    return await api.post<JoinRoomResult>(
      `/api/rooms/join/${encodeURIComponent(code)}`,
      { nickname, avatar, token }
    );
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof ApiError
          ? error.message
          : "No se pudo unir. Intenta de nuevo.",
    };
  }
}
