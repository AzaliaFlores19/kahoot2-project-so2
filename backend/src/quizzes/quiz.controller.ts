import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { SessionUser } from '../auth/session.js';
import {
  CreateQuizDto,
  SaveQuestionDto,
  UpdateQuizDto,
} from './quiz.dto.js';
import { QuizService } from './quiz.service.js';

@Controller('quizzes')
@UseGuards(AuthGuard)
export class QuizController {
  constructor(private readonly quizzes: QuizService) {}

  @Get()
  list(@CurrentUser() user: SessionUser) {
    return this.quizzes.listQuizzes(user.id);
  }

  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateQuizDto) {
    return this.quizzes.createQuiz(user.id, dto);
  }

  @Get(':quizId')
  get(@CurrentUser() user: SessionUser, @Param('quizId', new ParseUUIDPipe()) quizId: string) {
    return this.quizzes.getQuiz(quizId, user.id);
  }

  @Patch(':quizId')
  update(
    @CurrentUser() user: SessionUser,
    @Param('quizId', new ParseUUIDPipe()) quizId: string,
    @Body() dto: UpdateQuizDto,
  ) {
    return this.quizzes.updateQuiz(quizId, user.id, dto);
  }

  @Delete(':quizId')
  @HttpCode(204)
  async remove(
    @CurrentUser() user: SessionUser,
    @Param('quizId', new ParseUUIDPipe()) quizId: string,
  ): Promise<void> {
    await this.quizzes.deleteQuiz(quizId, user.id);
  }

  @Get(':quizId/questions')
  questions(@CurrentUser() user: SessionUser, @Param('quizId', new ParseUUIDPipe()) quizId: string) {
    return this.quizzes.listQuestions(quizId, user.id);
  }

  @Post(':quizId/questions')
  saveQuestion(
    @CurrentUser() user: SessionUser,
    @Param('quizId', new ParseUUIDPipe()) quizId: string,
    @Body() dto: SaveQuestionDto,
  ) {
    return this.quizzes.saveQuestion(quizId, user.id, dto);
  }

  @Delete(':quizId/questions/:questionId')
  @HttpCode(204)
  async removeQuestion(
    @CurrentUser() user: SessionUser,
    @Param('quizId', new ParseUUIDPipe()) quizId: string,
    @Param('questionId', new ParseUUIDPipe()) questionId: string,
  ): Promise<void> {
    await this.quizzes.deleteQuestion(quizId, questionId, user.id);
  }
}
