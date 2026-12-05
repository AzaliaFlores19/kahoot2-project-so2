"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, BookOpenCheck, LogOut, Plus } from "lucide-react";
import { LogoLink } from "@/components/brand/logo";
import { AppHeader } from "@/components/layout/app-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CreateQuizModal } from "@/components/teacher/create-quiz-modal";
import { logoutTeacher } from "@/lib/api/auth";
import { useSession } from "@/lib/hooks/use-session";
import { createQuiz } from "@/lib/api/quizzes";

export default function TeacherPanelView() {
  const router = useRouter();
  const { session, refresh } = useSession();
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = async (title: string): Promise<string | null> => {
    try {
      const quiz = await createQuiz(title);
      setShowCreate(false);
      router.push(`/docente/quizzes/${quiz.id}`);
      return null;
    } catch (error) {
      const message = error instanceof Error ? error.message : "error desconocido";
      return `No se pudo crear: ${message}`;
    }
  };

  const logout = async () => {
    await logoutTeacher();
    router.replace("/");
    // Refresca el contexto ya en la página pública, sin guard de sesión.
    void refresh();
  };

  return (
    <div className="min-h-screen">
      <AppHeader
        left={<LogoLink href="/docente" />}
        actions={
          <>
            <ThemeToggle />
            <button type="button" onClick={logout} className="btn-ghost p-2 sm:px-3">
              <LogOut size={15} aria-hidden />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </>
        }
        maxWidth="max-w-4xl"
      />

      <main className="mx-auto max-w-4xl px-5 pb-20 pt-8 sm:px-6">
        <section className="relative overflow-hidden rounded-2xl bg-[#5D737E] text-[#FCFFFD]">
          <span
            className="pointer-events-none absolute -right-4 -top-16 select-none font-display text-[13rem] font-semibold leading-none text-[#FCFFFD]/10"
            aria-hidden
          >
            K
          </span>

          <div className="relative grid gap-8 p-7 sm:grid-cols-[1.35fr_1fr] sm:p-10">
            <div className="flex flex-col justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#DAFFEF]">
                  Panel docente
                </p>
                <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                  Tu clase,
                  <br />
                  en juego.
                </h1>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FCFFFD]">
                  Crea un cuestionario, comparte el código y juega con toda el
                  aula.
                </p>
              </div>

              <p className="mt-7 inline-flex max-w-full items-center gap-2 self-start rounded-full border border-[#FCFFFD]/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FCFFFD]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#DAFFEF]" aria-hidden />
                <span className="truncate">
                  {session?.user.email ?? "Sesión activa"}
                </span>
              </p>
            </div>

            <div className="grid content-start gap-3">
              <div className="rounded-xl bg-[#2F6F68] p-4 text-[#FCFFFD]">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DAFFEF]">
                  Mínimo
                </p>
                <p className="mt-1 font-display text-3xl font-semibold">10+</p>
                <p className="text-xs text-[#FCFFFD]/90">
                  preguntas por cuestionario
                </p>
              </div>

              <div className="rounded-xl bg-[#C0FDFB] p-4 text-[#2F6F68]">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em]">
                  Puntaje
                </p>
                <p className="mt-1 font-display text-2xl font-semibold sm:text-3xl">
                  Servidor
                </p>
                <p className="text-xs">sin trampas ni ediciones</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="group relative flex min-h-48 flex-col justify-between overflow-hidden rounded-xl bg-accent-fill p-6 text-left text-on-accent transition-colors hover:bg-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            <span
              className="pointer-events-none absolute -bottom-6 -right-1 select-none font-display text-[7rem] font-semibold leading-none text-on-accent/10"
              aria-hidden
            >
              01
            </span>
            <span
              className="relative flex h-11 w-11 items-center justify-center rounded-lg bg-on-accent/15"
              aria-hidden
            >
              <Plus size={20} />
            </span>
            <span className="relative mt-8 block">
              <span className="flex items-center gap-2 font-display text-xl font-semibold">
                Crear cuestionario
                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
              <span className="mt-1 block text-sm text-on-accent/85">
                Arma uno nuevo con al menos 10 preguntas.
              </span>
            </span>
          </button>

          <Link
            href="/docente/quizzes"
            className="group relative flex min-h-48 flex-col justify-between overflow-hidden rounded-xl border border-accent/15 bg-accent-soft p-6 text-left text-accent transition-colors hover:border-accent/40"
          >
            <span
              className="pointer-events-none absolute -bottom-6 -right-1 select-none font-display text-[7rem] font-semibold leading-none text-accent/10"
              aria-hidden
            >
              02
            </span>
            <span
              className="relative flex h-11 w-11 items-center justify-center rounded-lg bg-accent-fill/10"
              aria-hidden
            >
              <BookOpenCheck size={20} />
            </span>
            <span className="relative mt-8 block">
              <span className="flex items-center gap-2 font-display text-xl font-semibold">
                Mis cuestionarios
                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
              <span className="mt-1 block text-sm text-accent">
                Edita preguntas, elimina o abre una sala en vivo.
              </span>
            </span>
          </Link>
        </div>

        <p className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-fill" aria-hidden />
          Mínimo 10 preguntas para abrir sala · puntaje en el servidor
        </p>
      </main>

      <CreateQuizModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
