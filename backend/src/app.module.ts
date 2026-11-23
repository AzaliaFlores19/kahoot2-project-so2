import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { QuizGateway } from './quiz/quiz.gateway.js';

@Module({
  imports: [PrismaModule],
  controllers: [AppController],
  providers: [AppService, QuizGateway],
})
export class AppModule {}
