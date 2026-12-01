export function Spinner({ label }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-3 py-16 text-muted"
    >
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent-fill"
        aria-hidden
      />
      <span className="text-sm font-medium">{label ?? "Cargando..."}</span>
    </div>
  );
}
