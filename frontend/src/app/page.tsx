import { SocketStatus } from "./socket-status";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 bg-zinc-950 px-6 text-zinc-100">
      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-[0.35em] text-zinc-500">
          Sistemas Operativos II
        </p>
        <h1 className="mt-4 text-5xl font-bold tracking-tight sm:text-6xl">
          Kahoot<span className="text-violet-400">2</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-zinc-400">
          Plataforma de cuestionarios en tiempo real. Docentes crean salas,
          estudiantes responden desde cualquier dispositivo.
        </p>
      </div>

      <SocketStatus />

      <p className="text-xs text-zinc-600">
        Esqueleto de despliegue: Next.js 3000 &middot; NestJS 4000
      </p>
    </main>
  );
}
