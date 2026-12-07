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

const isDev = process.env.NODE_ENV !== 'production';
const DEV_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000'];

@WebSocketGateway({
  cors: isDev ? { origin: DEV_ORIGINS, credentials: true } : undefined,
})
export class QuizGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket): void {
    console.log(`[socket] conectado ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    console.log(`[socket] desconectado ${client.id}`);
  }

  /** Cada cliente entra a la sala del código para recibir sus actualizaciones. */
  @SubscribeMessage('session:join')
  joinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { code?: string },
  ): { ok: boolean; code?: string } {
    const code = String(payload?.code ?? '')
      .trim()
      .toUpperCase();

    if (!code) return { ok: false };

    void client.join(`room:${code}`);
    console.log(`[socket] ${client.id} unido a sala ${code}`);
    return { ok: true, code };
  }

  /** Avisa a todos los clientes de una sala que deben refrescar su estado. */
  notifyRoom(code: string): void {
    this.server?.to(`room:${code}`).emit('room:update', { code });
  }
}
