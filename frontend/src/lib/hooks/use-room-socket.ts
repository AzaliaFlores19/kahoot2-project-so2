"use client";

import { useEffect } from "react";
import { getSocket } from "@/lib/api/socket";

/**
 * Une el navegador a la sala y avisa cuando el servidor publica un cambio.
 * El sondeo periódico se mantiene como respaldo si el socket se cae.
 *
 * En el estudiante se envía el seudónimo para que el servidor pueda detectar
 * cuándo se cierra su última pestaña en la sala de espera.
 */
export function useRoomSocket(
  code: string | null | undefined,
  onUpdate: () => void,
  identity?: { nickname?: string; role?: "student" | "host" }
): void {
  const nickname = identity?.nickname?.trim() ?? "";
  const role = identity?.role ?? "host";

  useEffect(() => {
    if (!code) return;

    const socket = getSocket();
    const room = code.trim().toUpperCase();

    const join = () => {
      socket.emit("session:join", { code: room, nickname, role });
    };

    const handleUpdate = (payload: { code?: string }) => {
      if (!payload?.code || payload.code === room) onUpdate();
    };

    join();
    socket.on("connect", join);
    socket.on("room:update", handleUpdate);

    return () => {
      socket.off("connect", join);
      socket.off("room:update", handleUpdate);
    };
  }, [code, onUpdate, nickname, role]);
}
