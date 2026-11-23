import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

const isDev = process.env.NODE_ENV !== 'production';

@WebSocketGateway({
  cors: isDev ? { origin: 'http://localhost:3000', credentials: true } : undefined,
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
