"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { AvatarPicker, AVATAR_COUNT } from "@/components/brand/avatar";
import { DEMO } from "@/lib/supabase/constants";

export type JoinValues = {
  code: string;
  nickname: string;
  avatar: string;
};

type Step = "code" | "identity";

export function JoinForm({
  presetCode,
  busy,
  error,
  onCheckCode,
  onSubmit,
}: {
  presetCode?: string;
  busy: boolean;
  error: string | null;
  /** Devuelve un mensaje de error, o null si el código es válido. */
  onCheckCode: (code: string) => Promise<string | null>;
  onSubmit: (values: JoinValues) => void;
}) {
  const [step, setStep] = useState<Step>("code");
  const [code, setCode] = useState(presetCode ?? "");
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState("0");
  const [checking, setChecking] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setAvatar(String(Math.floor(Math.random() * AVATAR_COUNT)));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const normalize = (value: string) => value.trim().toUpperCase();

  const submitCode = async (event: React.FormEvent) => {
    event.preventDefault();
    if (checking) return;

    const normalized = normalize(code);
    if (!normalized) {
      setCodeError("Ingresa el código de la sala.");
      return;
    }

    setChecking(true);
    setCodeError(null);
    const message = await onCheckCode(normalized);
    setChecking(false);

    if (message) {
      setCodeError(message);
      return;
    }

    setCode(normalized);
    setStep("identity");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit({ code, nickname, avatar });
  };

  const fillDemo = () => {
    setCode(DEMO.roomCode);
    setCodeError(null);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 bg-accent-fill px-6 py-4 text-on-accent sm:px-8">
        <p className="font-display text-sm font-semibold tracking-[-0.01em]">
          Únete a una partida
        </p>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-on-accent/85">
          Kahoot · en vivo
        </p>
      </div>

      <div className="p-6 sm:p-8">
        <ol className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
          <li
            aria-current={step === "code" ? "step" : undefined}
            className={step === "code" ? "text-accent" : "text-muted"}
          >
            01 Código
          </li>
          <li className="h-px w-6 bg-accent-fill/30" aria-hidden />
          <li
            aria-current={step === "identity" ? "step" : undefined}
            className={step === "identity" ? "text-accent" : "text-muted"}
          >
            02 Identidad
          </li>
        </ol>

        {step === "code" ? (
          <form onSubmit={submitCode} className="mt-5">
            <h1 className="font-display text-3xl font-semibold tracking-[-0.03em]">
              Ingresa el código
            </h1>
            <p className="mt-2 text-sm text-muted">
              Tu docente lo proyecta en clase. Tiene seis caracteres.
            </p>

            <label htmlFor="room-code" className="field-label mt-8">
              Código de sala
            </label>
            <input
              id="room-code"
              value={code}
              onChange={(event) => {
                setCode(
                  event.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
                );
                if (codeError) setCodeError(null);
              }}
              placeholder="ABC123"
              maxLength={6}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              autoFocus
              enterKeyHint="go"
              aria-invalid={Boolean(codeError)}
              aria-describedby={codeError ? "room-code-error" : undefined}
              className="input h-16 text-center font-mono text-3xl font-semibold uppercase tracking-[0.32em] text-accent"
            />

            {codeError ? (
              <p
                id="room-code-error"
                role="alert"
                className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400"
              >
                {codeError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={checking}
              className="btn-primary mt-5 h-12 w-full"
            >
              {checking ? (
                <Loader2 size={16} className="animate-spin" aria-hidden />
              ) : null}
              Continuar
              <ArrowRight size={16} aria-hidden />
            </button>

            <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Demo ·{" "}
              <button
                type="button"
                onClick={fillDemo}
                className="text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
              >
                usa el código {DEMO.roomCode}
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">
                  Sala · <span className="text-accent">{code}</span>
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
                  Elige tu identidad
                </h1>
                <p className="mt-2 text-sm text-muted">
                  Así aparecerás en el podio.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep("code");
                  setCodeError(null);
                }}
                className="btn-ghost -mr-2 shrink-0 px-2 text-xs"
              >
                <ArrowLeft size={14} aria-hidden />
                Cambiar
              </button>
            </div>

            <div className="mt-7 space-y-5">
              <div>
                <label htmlFor="nickname" className="field-label">
                  Seudónimo
                </label>
                <input
                  id="nickname"
                  value={nickname}
                  onChange={(event) => setNickname(event.target.value)}
                  placeholder="Ej. ZorroRápido"
                  maxLength={20}
                  required
                  autoComplete="nickname"
                  autoFocus
                  className="input"
                />
              </div>

              <div>
                <span className="field-label">Avatar</span>
                <AvatarPicker value={avatar} onChange={setAvatar} />
              </div>
            </div>

            {error ? (
              <p
                role="alert"
                className="mt-5 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="btn-primary mt-6 h-12 w-full"
            >
              {busy ? (
                <Loader2 size={16} className="animate-spin" aria-hidden />
              ) : null}
              Entrar a la partida
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
