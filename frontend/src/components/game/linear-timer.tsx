export function LinearTimer({
  secondsLeft,
  totalSeconds,
}: {
  secondsLeft: number;
  totalSeconds: number;
}) {
  const percentage = totalSeconds > 0 ? (secondsLeft / totalSeconds) * 100 : 0;
  const urgent = secondsLeft <= 5;

  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-line">
      <div
        className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
          urgent ? "bg-rose-500" : "bg-accent-fill"
        }`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
