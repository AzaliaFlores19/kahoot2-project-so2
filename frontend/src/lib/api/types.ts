export type Role = "DOCENTE" | "ESTUDIANTE";

export type AuthUser = {
  id: number;
  email: string;
  role: Role;
};

export type Session = {
  user: AuthUser;
};

export type Quiz = {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
};

export type Question = {
  id: string;
  quiz_id: string;
  position: number;
  prompt: string;
  /** Puede llegar como arreglo JSON o como string JSON; usar parseOptions. */
  options: unknown;
  correct_index: number;
  time_limit_seconds: number;
};

export type RoomStatus = "lobby" | "active" | "closed";

export type Room = {
  id: string;
  quiz_id: string;
  code: string;
  status: RoomStatus;
  current_question: number;
  question_started_at: string | null;
  show_answer: boolean;
  show_leaderboard: boolean;
};

export type Player = {
  id: string;
  room_id: string;
  nickname: string;
  score: number;
  avatar: string | null;
};

export type Answer = {
  id: string;
  player_id: string;
  question_id: string;
  room_id: string;
  choice_index: number;
  is_correct: boolean;
  points_awarded: number;
};

export type RoomQuestionResult =
  | {
      ok: true;
      question_id: string;
      position: number;
      prompt: string;
      options: unknown;
      time_limit_seconds: number;
      /** Solo se envía cuando la sala ya reveló la respuesta. */
      correct_index?: number;
    }
  | { ok: false; error: string };

/** La respuesta aceptada nunca informa acierto ni puntos: eso se revela después. */
export type SubmitAnswerResult = {
  ok: boolean;
  error?: string;
};

export type RevealedAnswer = {
  question_id: string;
  choice_index: number;
  is_correct: boolean;
  points_awarded: number;
};

export type PlayerAnswersResult =
  | { ok: true; revealed: boolean; answers: RevealedAnswer[] }
  | { ok: false; error: string };
