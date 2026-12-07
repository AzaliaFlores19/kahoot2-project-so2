"use client";

import { useEffect } from "react";
import { getSocket } from "@/lib/api/socket";

/**
 * Une el navegador a la sala y avisa cuando el servidor publica un cambio.
 * El sondeo periódico se mantiene como respaldo si el socket se cae.
 */
export function useRoomSocket(
  code: string | null | undefined,
  onUpdate: () => void
): void {
  useEffect(() => {
    if (!code) return;

    const socket = getSocket();
    const room = code.trim().toUpperCase();

    const join = () => {
      socket.emit("session:join", { code: room });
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
  }, [code, onUpdate]);
}
