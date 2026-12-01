export const ROOM_COLORS = [
  { bg: "bg-answer-1", text: "text-white", hover: "hover:brightness-95" },
  { bg: "bg-answer-2", text: "text-white", hover: "hover:brightness-95" },
  { bg: "bg-answer-3", text: "text-[#11140f]", hover: "hover:brightness-95" },
  { bg: "bg-answer-4", text: "text-white", hover: "hover:brightness-95" },
];

export const LETTERS = ["A", "B", "C", "D"];

export const MIN_QUESTIONS = 10;

export const TIME_LIMITS = [10, 20, 30, 45, 60, 90];

export const EMPTY_OPTIONS = ["", "", "", ""];

/** Accesos rápidos del prototipo. */
export const DEMO = {
  teacherEmail: "docente@demo.com",
  teacherPassword: "demo1234",
  roomCode: "DEMO24",
} as const;
