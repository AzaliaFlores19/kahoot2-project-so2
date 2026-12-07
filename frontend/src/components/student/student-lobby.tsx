import { LogOut } from "lucide-react";
import { Avatar } from "@/components/brand/avatar";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function StudentLobby({
  nickname,
  avatar,
  code,
  onExit,
}: {
  nickname: string;
  avatar: string;
  code: string;
  onExit: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col border-t-4 border-accent-fill">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 w-full max-w-2xl items-center justify-between px-5 sm:px-6">
          <a
            href="/"
            aria-label="HootKa, volver al inicio"
            className="inline-flex transition-opacity hover:opacity-70"
          >
            <Logo size="sm" />
          </a>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm text-center">
          <p className="eyebrow">
            Sala <span className="code-chip ml-1">{code}</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em]">
            Estás dentro
          </h1>

          <div className="mt-8 flex items-center justify-center gap-3 rounded-xl border border-accent/20 bg-accent-soft/60 p-4">
            <Avatar avatarKey={avatar} size="lg" />
            <div className="text-left">
              <p className="font-semibold text-ink">{nickname}</p>
              <p className="text-xs text-accent">esperando el inicio…</p>
            </div>
          </div>

          <p className="mt-6 text-sm text-muted">
            El docente iniciará la partida en breve.
          </p>

          <button type="button" onClick={onExit} className="btn-ghost mt-6">
            <LogOut size={15} aria-hidden /> Salir
          </button>
        </div>
      </main>
    </div>
  );
}
