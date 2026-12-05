import { ApiError, api } from "./client";
import type { Player, Room } from "./types";

export type JoinRoomResult =
  | { ok: true; room: Room; nickname: string }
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
 * Une a un estudiante a una sala abierta. Reutiliza el jugador si ya existe el
 * seudónimo en esa sala, igual que el prototipo.
 */
export async function joinRoom(
  rawCode: string,
  rawNickname: string,
  avatar: string
): Promise<JoinRoomResult> {
  const code = rawCode.trim().toUpperCase();
  const nickname = rawNickname.trim();

  if (!code || !nickname) {
    return { ok: false, error: "Ingresa el código de la sala y tu seudónimo." };
  }

  try {
    return await api.post<JoinRoomResult>(
      `/api/rooms/join/${encodeURIComponent(code)}`,
      { nickname, avatar }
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
