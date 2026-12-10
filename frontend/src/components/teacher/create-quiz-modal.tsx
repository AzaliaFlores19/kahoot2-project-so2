"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";

export function CreateQuizModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  /** Devuelve un mensaje de error, o null si se creó correctamente. */
  onCreate: (title: string) => Promise<string | null>;
}) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setTitle("");
    setError(null);
    setBusy(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = async () => {
    if (busy) return;
    if (!title.trim()) {
      setError("Escribe un título.");
      return;
    }

    setBusy(true);
    const message = await onCreate(title);
    setBusy(false);

    if (message) {
      setError(message);
      return;
    }

    reset();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Nuevo cuestionario"
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={close} className="btn-outline flex-1">
            Cancelar
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="btn-primary flex-1"
          >
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
            Crear
          </button>
        </div>
      }
    >
      <label htmlFor="quiz-title" className="field-label">
        Título del cuestionario
      </label>
      <input
        id="quiz-title"
        data-autofocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") void submit();
        }}
        placeholder="Ej. Repaso de historia"
        maxLength={120}
        className="input"
      />
      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400"
        >
          {error}
        </p>
      ) : null}
    </Modal>
  );
}
