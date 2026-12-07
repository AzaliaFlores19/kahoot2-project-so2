import { io, type Socket } from "socket.io-client";
import { getApiBase } from "./client";

let socket: Socket | null = null;

/**
 * Conexión única de Socket.IO.
 * En producción la base es el mismo origen y Nginx enruta /socket.io al API.
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(getApiBase() || undefined, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });
  }
  return socket;
}
