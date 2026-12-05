import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { GameModule } from './game/game.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { QuizGateway } from './quiz/quiz.gateway.js';
import { QuizModule } from './quizzes/quiz.module.js';

@Module({
  imports: [PrismaModule, AuthModule, QuizModule, GameModule],
  controllers: [AppController],
  providers: [AppService, QuizGateway],
})
export class AppModule {}
