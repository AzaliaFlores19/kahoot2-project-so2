"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Lock, Mail } from "lucide-react";
import { loginTeacher, registerTeacher } from "@/lib/api/auth";
import { DEMO } from "@/lib/api/constants";
import { useSession } from "@/lib/hooks/use-session";

type Mode = "signin" | "signup";

export function TeacherAuthForm() {
  const router = useRouter();
  const { refresh } = useSession();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      if (mode === "signup") {
        await registerTeacher(email, password);
        await refresh();
        router.replace("/docente");
        return;
      }

      await loginTeacher(email, password);
      await refresh();
      router.replace("/docente");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Algo salió mal";
      setError(message);
    } finally {
      setBusy(false);
    }
  };

  const loginDemo = async () => {
    setError(null);
    setBusy(true);

    try {
      await loginTeacher(DEMO.teacherEmail, DEMO.teacherPassword);
      await refresh();
      router.replace("/docente");
    } catch {
      setError("No se pudo iniciar la sesión demo. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => {
    setMode(mode === "signin" ? "signup" : "signin");
    setError(null);
  };

  return (
    <div className="p-6 sm:p-8">
      <h1 className="font-display text-2xl font-semibold tracking-[-0.02em]">
        {mode === "signin" ? "Entra a tu panel" : "Crea tu cuenta"}
      </h1>
      <p className="mt-1.5 text-sm text-muted">
        {mode === "signin"
          ? "Gestiona tus cuestionarios y abre salas en vivo."
          : "Regístrate con tu correo y una contraseña."}
      </p>

      {mode === "signin" ? (
        <button
          type="button"
          onClick={loginDemo}
          disabled={busy}
          className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-accent/25 bg-accent-soft/60 px-4 text-sm font-semibold text-accent transition-colors hover:border-accent/50 hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-45"
        >
          Entrar con la cuenta demo
        </button>
      ) : null}

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="eyebrow">o usa tu cuenta</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="teacher-email" className="field-label">
            Correo
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id="teacher-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tu@correo.com"
              className="input pl-10"
              aria-invalid={Boolean(error)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="teacher-password" className="field-label">
            Contraseña
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id="teacher-password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="input pl-10"
              aria-invalid={Boolean(error)}
            />
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400"
          >
            {error}
          </p>
        ) : null}

        <button type="submit" disabled={busy} className="btn-primary h-11 w-full">
          {busy ? (
            <Loader2 size={16} className="animate-spin" aria-hidden />
          ) : null}
          {mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {mode === "signin" ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
        <button
          type="button"
          onClick={switchMode}
          className="font-semibold text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
        >
          {mode === "signin" ? "Regístrate" : "Inicia sesión"}
        </button>
      </p>
    </div>
  );
}
