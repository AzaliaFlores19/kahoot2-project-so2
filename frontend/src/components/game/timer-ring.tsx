export function TimerRing({
  secondsLeft,
  totalSeconds,
}: {
  secondsLeft: number;
  totalSeconds: number;
}) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const fraction = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const urgent = secondsLeft <= 5;

  return (
    <div className="relative h-16 w-16">
      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden>
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="3"
          className="stroke-line"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className={`transition-[stroke-dashoffset] duration-1000 ease-linear ${
            urgent ? "stroke-rose-500" : "stroke-accent"
          }`}
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center font-mono text-lg font-semibold tabular-nums ${
          urgent ? "text-rose-500" : "text-ink"
        }`}
      >
        {secondsLeft}
      </span>
    </div>
  );
}
