import { Avatar } from "@/components/brand/avatar";

export function AnswerFeedback({
  correct,
  points,
  avatar,
  score,
}: {
  correct: boolean;
  points: number;
  avatar: string;
  score: number;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-40 flex animate-fade flex-col items-center justify-center px-6 text-center text-white ${
        correct ? "bg-answer-4" : "bg-answer-1"
      }`}
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white">
        {correct ? "Respuesta correcta" : "Respuesta incorrecta"}
      </p>

      <p className="mt-4 font-display text-7xl font-semibold tracking-[-0.05em]">
        {correct ? `+${points}` : "0"}
      </p>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white">
        puntos
      </p>

      <div className="mt-10 flex items-center gap-2 border-t border-white/20 pt-4">
        <Avatar avatarKey={avatar} size="sm" />
        <span className="font-mono text-xs tabular-nums text-white">
          {score} pts totales
        </span>
      </div>

      <p className="mt-8 max-w-xs text-sm text-white">
        Espera a que el docente muestre el podio o pase a la siguiente pregunta.
      </p>
    </div>
  );
}
