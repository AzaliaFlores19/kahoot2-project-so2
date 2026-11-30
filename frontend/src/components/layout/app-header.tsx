import type { ReactNode } from "react";

export function AppHeader({
  left,
  actions,
  maxWidth = "max-w-6xl",
}: {
  left: ReactNode;
  actions: ReactNode;
  maxWidth?: string;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-b-line border-t-2 border-t-accent-fill bg-canvas">
      <div
        className={`mx-auto flex h-16 items-center justify-between gap-3 px-5 sm:px-6 ${maxWidth}`}
      >
        <div className="flex min-w-0 items-center gap-3">{left}</div>
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
    </header>
  );
}
