import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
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
    console.log(`cliente conectado: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    console.log(`cliente desconectado: ${client.id}`);
  }
}
