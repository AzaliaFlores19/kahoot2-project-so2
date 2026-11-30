import { getSupabase } from "./client";
import type { Room, RoomQuestionResult } from "./types";
import { generateRoomCode } from "./utils";

type RoomPatch = Partial<
  Pick<
    Room,
    | "status"
    | "current_question"
    | "question_started_at"
    | "show_leaderboard"
  >
>;

export async function getRoomByCode(code: string): Promise<Room | null> {
  const { data, error } = await getSupabase()
    .from("rooms")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (error) throw error;
  return (data as Room | null) ?? null;
}

export async function getRoomById(roomId: string): Promise<Room | null> {
  const { data, error } = await getSupabase()
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .maybeSingle();

  if (error) throw error;
  return (data as Room | null) ?? null;
}

/**
 * Reutiliza la sala abierta del cuestionario o crea una nueva con un código
 * único (reintenta si el código generado ya está ocupado).
 */
export async function ensureRoom(quizId: string): Promise<Room | null> {
  const supabase = getSupabase();

  const { data: existing, error: findError } = await supabase
    .from("rooms")
    .select("*")
    .eq("quiz_id", quizId)
    .in("status", ["lobby", "active"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (findError) throw findError;
  if (existing) return existing as Room;

  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await supabase
      .from("rooms")
      .insert({ quiz_id: quizId, code: generateRoomCode() })
      .select()
      .single();

    if (data) return data as Room;

    // Código duplicado: se reintenta. Cualquier otro error es real.
    if (error && error.code !== "23505") throw error;
  }

  return null;
}

async function updateRoomRow(
  roomId: string,
  patch: RoomPatch
): Promise<Room | null> {
  const { data, error } = await getSupabase()
    .from("rooms")
    .update(patch)
    .eq("id", roomId)
    .select()
    .single();

  if (error) throw error;
  return (data as Room | null) ?? null;
}

export async function startRoom(roomId: string): Promise<Room | null> {
  return updateRoomRow(roomId, {
    status: "active",
    current_question: 0,
    question_started_at: new Date().toISOString(),
    show_leaderboard: false,
  });
}

/** Avanza a la siguiente pregunta o cierra la sala si ya era la última. */
export async function advanceRoom(
  roomId: string,
  currentQuestion: number,
  totalQuestions: number
): Promise<Room | null> {
  if (currentQuestion >= totalQuestions - 1) {
    return updateRoomRow(roomId, { status: "closed", show_leaderboard: false });
  }

  return updateRoomRow(roomId, {
    current_question: currentQuestion + 1,
    question_started_at: new Date().toISOString(),
    show_leaderboard: false,
  });
}

export async function setRoomLeaderboard(
  roomId: string,
  visible: boolean
): Promise<Room | null> {
  return updateRoomRow(roomId, { show_leaderboard: visible });
}

export async function closeRoom(roomId: string): Promise<Room | null> {
  return updateRoomRow(roomId, { status: "closed", show_leaderboard: false });
}

/** Pregunta actual para estudiantes: sin la respuesta correcta. */
export async function getRoomQuestion(
  roomCode: string
): Promise<RoomQuestionResult> {
  const { data, error } = await getSupabase().rpc("get_room_question", {
    p_room_code: roomCode,
  });

  if (error) return { ok: false, error: error.message };
  return data as RoomQuestionResult;
}
