import { getSupabase } from "./client";
import type { Player, Room } from "./types";

export type JoinRoomResult =
  | { ok: true; room: Room; nickname: string }
  | { ok: false; error: string };

export async function listPlayers(roomId: string): Promise<Player[]> {
  const { data, error } = await getSupabase()
    .from("players")
    .select("*")
    .eq("room_id", roomId);

  if (error) throw error;
  return (data ?? []) as Player[];
}

export async function getPlayer(
  roomId: string,
  nickname: string
): Promise<Player | null> {
  const { data, error } = await getSupabase()
    .from("players")
    .select("*")
    .eq("room_id", roomId)
    .eq("nickname", nickname)
    .maybeSingle();

  if (error) throw error;
  return (data as Player | null) ?? null;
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

  const supabase = getSupabase();

  const { data: roomRow, error: roomError } = await supabase
    .from("rooms")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (roomError) {
    return { ok: false, error: "No se pudo consultar la sala. Intenta de nuevo." };
  }
  if (!roomRow) {
    return { ok: false, error: "No existe una sala con ese código." };
  }

  const room = roomRow as Room;
  if (room.status === "closed") {
    return { ok: false, error: "Esa sala ya cerró." };
  }

  const { data: existing, error: existingError } = await supabase
    .from("players")
    .select("id")
    .eq("room_id", room.id)
    .eq("nickname", nickname)
    .maybeSingle();

  if (existingError) {
    return { ok: false, error: "No se pudo unir. Intenta de nuevo." };
  }

  if (!existing) {
    const { error: insertError } = await supabase
      .from("players")
      .insert({ room_id: room.id, nickname, avatar });

    if (insertError) {
      return {
        ok: false,
        error: insertError.message.includes("duplicate")
          ? "Ese seudónimo ya está en uso en esta sala."
          : "No se pudo unir. Intenta de nuevo.",
      };
    }
  }

  return { ok: true, room, nickname };
}
