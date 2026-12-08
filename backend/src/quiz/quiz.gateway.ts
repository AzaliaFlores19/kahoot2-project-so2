import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service.js';

const isDev = process.env.NODE_ENV !== 'production';
const DEV_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000'];
const LEAVE_GRACE_MS = 5000;

type SessionRole = 'student' | 'host';

type SessionData = {
  code?: string;
  nickname?: string;
  role?: SessionRole;
};

@WebSocketGateway({
  cors: isDev ? { origin: DEV_ORIGINS, credentials: true } : undefined,
})
export class QuizGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  /** Pestañas activas por sala y seudónimo. */
  private readonly connections = new Map<string, Set<string>>();

  /** Borrados pendientes tras un cierre de pestaña. */
  private readonly pendingLeaves = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(private readonly prisma: PrismaService) {}

  handleConnection(client: Socket): void {
    console.log(`[socket] conectado ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    const data = client.data as SessionData;
    const { code, nickname, role } = data;

    this.detachClient(client);
    console.log(`[socket] desconectado ${client.id}`);

    if (role !== 'student' || !code || !nickname) return;

    const key = this.key(code, nickname);
    const previous = this.pendingLeaves.get(key);
    if (previous) clearTimeout(previous);

    // Damos unos segundos por si fue una recarga o un corte breve de red.
    const timer = setTimeout(() => {
      this.pendingLeaves.delete(key);
      void this.removePlayerIfStillGone(code, nickname);
    }, LEAVE_GRACE_MS);

    this.pendingLeaves.set(key, timer);
  }

  /** Cada cliente entra a la sala del código para recibir sus actualizaciones. */
  @SubscribeMessage('session:join')
  joinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: { code?: string; nickname?: string; role?: string },
  ): { ok: boolean; code?: string } {
    const code = String(payload?.code ?? '')
      .trim()
      .toUpperCase();

    if (!code) return { ok: false };

    const nickname = String(payload?.nickname ?? '').trim();
    const role: SessionRole =
      payload?.role === 'student' && nickname ? 'student' : 'host';

    this.detachClient(client);

    const data = client.data as SessionData;
    data.code = code;
    data.nickname = role === 'student' ? nickname : undefined;
    data.role = role;

    void client.join(`room:${code}`);

    if (role === 'student') {
      const key = this.key(code, nickname);
      const sockets = this.connections.get(key) ?? new Set<string>();
      sockets.add(client.id);
      this.connections.set(key, sockets);

      const pending = this.pendingLeaves.get(key);
      if (pending) {
        clearTimeout(pending);
        this.pendingLeaves.delete(key);
      }
    }

    console.log(
      `[socket] ${client.id} unido a sala ${code}${
        role === 'student' ? ` como ${nickname}` : ''
      }`,
    );
    return { ok: true, code };
  }

  /** Avisa a todos los clientes de una sala que deben refrescar su estado. */
  notifyRoom(code: string): void {
    this.server?.to(`room:${code}`).emit('room:update', { code });
  }

  private key(code: string, nickname: string): string {
    return `${code}:${nickname}`;
  }

  private detachClient(client: Socket): void {
    const data = client.data as SessionData;

    if (data.code) {
      void client.leave(`room:${data.code}`);
    }

    if (data.role === 'student' && data.code && data.nickname) {
      const key = this.key(data.code, data.nickname);
      const sockets = this.connections.get(key);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) this.connections.delete(key);
      }
    }

    data.code = undefined;
    data.nickname = undefined;
    data.role = undefined;
  }

  /**
   * Si la última pestaña del jugador se cerró y la sala sigue en espera,
   * se elimina su fila. Durante la partida no se borra para conservar puntos.
   */
  private async removePlayerIfStillGone(
    code: string,
    nickname: string,
  ): Promise<void> {
    const key = this.key(code, nickname);
    if ((this.connections.get(key)?.size ?? 0) > 0) return;

    try {
      const room = await this.prisma.room.findUnique({ where: { code } });
      if (!room || room.status !== 'lobby') return;

      const { count } = await this.prisma.player.deleteMany({
        where: { room_id: room.id, nickname },
      });

      if (count > 0) {
        console.log(`[socket] jugador ${nickname} fuera de la sala ${code}`);
        this.notifyRoom(code);
      }
    } catch {
      // Si falla la limpieza, el docente puede quitarlo manualmente.
    }
  }
}
