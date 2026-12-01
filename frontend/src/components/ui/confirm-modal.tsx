"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Modal } from "./modal";

export function ConfirmModal({
  open,
  title,
  children,
  confirmLabel,
  busy,
  tone = "primary",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  busy?: boolean;
  tone?: "primary" | "danger";
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const confirmClass =
    tone === "danger"
      ? "inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-45"
      : "btn-primary flex-1";

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className="btn-outline flex-1">
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={confirmClass}
          >
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
            {confirmLabel}
          </button>
        </div>
      }
    >
      <div className="text-sm leading-relaxed text-muted">{children}</div>
    </Modal>
  );
}
