export function RoomTicket({
  code,
  status = "lista",
  className = "",
}: {
  code: string;
  status?: string;
  className?: string;
}) {
  return (
    <div className={`relative rounded-xl bg-accent-fill text-on-accent ${className}`}>
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-on-accent/85">
          Sala en vivo
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-on-accent/85">
          <span className="h-1.5 w-1.5 rounded-full bg-on-accent/80" aria-hidden />
          {status}
        </span>
      </div>

      <div className="px-5 pb-6 pt-3">
        <p className="font-mono text-4xl font-semibold tracking-[0.18em] sm:text-5xl">
          {code}
        </p>
      </div>

      <div className="relative border-t border-dashed border-on-accent/30 px-5 py-3">
        <span
          className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-canvas"
          aria-hidden
        />
        <span
          className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-canvas"
          aria-hidden
        />
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-on-accent/85">
          HootKa · únete desde tu teléfono
        </p>
      </div>
    </div>
  );
}
