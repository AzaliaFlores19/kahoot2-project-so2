"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function RoomTicket({
  code,
  joinUrl = "/jugar",
  status = "en vivo",
  className = "",
}: {
  code: string;
  joinUrl?: string;
  status?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-on-accent/20 bg-on-accent/10 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-on-accent/80">
          Código de sala
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-on-accent/80">
          <span className="h-1.5 w-1.5 rounded-full bg-on-accent/80" aria-hidden />
          {status}
        </span>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-5 pt-2">
        <p className="font-mono text-4xl font-semibold leading-none tracking-[0.2em] sm:text-5xl">
          {code}
        </p>

        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-on-accent/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-on-accent transition-colors hover:bg-on-accent/10"
          aria-label={copied ? "Código copiado" : "Copiar código de sala"}
        >
          {copied ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>

      <div className="relative border-t border-dashed border-on-accent/30 px-5 py-3">
        <span
          className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-accent-fill"
          aria-hidden
        />
        <span
          className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-accent-fill"
          aria-hidden
        />
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-on-accent/80">
          Entra en{" "}
          <span className="normal-case tracking-normal text-on-accent">{joinUrl}</span>
        </p>
      </div>

      <span role="status" className="sr-only">
        {copied ? "Código copiado" : ""}
      </span>
    </div>
  );
}
