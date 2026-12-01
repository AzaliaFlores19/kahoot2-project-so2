export function TimeUpOverlay() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-40 flex animate-fade flex-col items-center justify-center bg-answer-3 px-6 text-center text-[#11140f]"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#11140f]">
        Tiempo agotado
      </p>
      <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em]">
        Se acabó el tiempo
      </h2>
      <p className="mt-2 text-sm text-[#11140f]">
        Espera la siguiente pregunta…
      </p>
    </div>
  );
}
