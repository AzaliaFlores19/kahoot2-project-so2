"use client";

import { useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";

type Status = "connecting" | "connected" | "disconnected";

const LABELS: Record<Status, string> = {
  connecting: "Conectando al servidor...",
  connected: "Conectado al servidor",
  disconnected: "Sin conexion con el servidor",
};

const STYLES: Record<Status, string> = {
  connecting: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  connected: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200",
  disconnected: "border-red-400/40 bg-red-400/10 text-red-200",
};

export function SocketStatus() {
  const [status, setStatus] = useState<Status>("connecting");
  const [socketId, setSocketId] = useState<string | null>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_API_URL;

    const socket: Socket = url
      ? io(url, { transports: ["websocket"] })
      : io({ transports: ["websocket"] });

    const onConnect = () => {
      setStatus("connected");
      setSocketId(socket.id ?? null);
    };

    const onDisconnect = () => {
      setStatus("disconnected");
      setSocketId(null);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.disconnect();
    };
  }, []);

  return (
    <div
      className={`w-full max-w-sm rounded-xl border px-5 py-4 text-center text-sm ${STYLES[status]}`}
    >
      <p className="font-medium">{LABELS[status]}</p>
      {socketId ? (
        <p className="mt-1 font-mono text-xs opacity-70">socket: {socketId}</p>
      ) : null}
    </div>
  );
}
