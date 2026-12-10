import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateQuizDto,
  SaveQuestionDto,
  UpdateQuizDto,
} from './quiz.dto.js';

const QUIZ_NOT_FOUND = 'No encontramos ese cuestionario o no pertenece a tu cuenta.';

@Injectable()
export class QuizService {
  constructor(private readonly prisma: PrismaService) {}

  async listQuizzes(hostId: number) {
    const rows = await this.prisma.quiz.findMany({
      where: { host_id: hostId },
      orderBy: { created_at: 'desc' },
      include: { _count: { select: { questions: true } } },
    });

    return rows.map(({ _count, ...quiz }) => ({
      ...quiz,
      question_count: _count.questions,
    }));
  }

  async getQuiz(quizId: string, hostId: number) {
    const quiz = await this.prisma.quiz.findFirst({
      where: { id: quizId, host_id: hostId },
    });

    if (!quiz) throw new NotFoundException(QUIZ_NOT_FOUND);
    return quiz;
  }

  async createQuiz(hostId: number, dto: CreateQuizDto) {
    const title = dto.title.trim();
    if (!title) {
      throw new BadRequestException('Escribe un título para el cuestionario.');
    }

    return this.prisma.quiz.create({
      data: {
        host_id: hostId,
        title,
        description: null,
      },
    });
  }

  async updateQuiz(quizId: string, hostId: number, dto: UpdateQuizDto) {
    await this.getQuiz(quizId, hostId);

    const title = dto.title.trim();
    if (!title) {
      throw new BadRequestException('Escribe un título para el cuestionario.');
    }

    return this.prisma.quiz.update({
      where: { id: quizId },
      data: { title },
    });
  }

  async deleteQuiz(quizId: string, hostId: number): Promise<void> {
    const { count } = await this.prisma.quiz.deleteMany({
      where: { id: quizId, host_id: hostId },
    });

    if (count === 0) throw new NotFoundException(QUIZ_NOT_FOUND);
  }

  async listQuestions(quizId: string, hostId: number) {
    await this.getQuiz(quizId, hostId);

    return this.prisma.question.findMany({
      where: { quiz_id: quizId },
      orderBy: { position: 'asc' },
    });
  }

  async saveQuestion(quizId: string, hostId: number, dto: SaveQuestionDto) {
    await this.getQuiz(quizId, hostId);

    const options = dto.options.map((option) => option.trim());
    if (options.some((option) => option.length === 0)) {
      throw new BadRequestException('Completa las 4 opciones.');
    }

    const data = {
      prompt: dto.prompt.trim(),
      options,
      correct_index: dto.correct_index,
      time_limit_seconds: dto.time_limit_seconds,
    };

    if (dto.id) {
      const existing = await this.prisma.question.findFirst({
        where: { id: dto.id, quiz_id: quizId },
      });
      if (!existing) throw new NotFoundException('No encontramos esa pregunta.');

      return this.prisma.question.update({
        where: { id: dto.id },
        data,
      });
    }

    const count = await this.prisma.question.count({ where: { quiz_id: quizId } });

    return this.prisma.question.create({
      data: { ...data, quiz_id: quizId, position: count + 1 },
    });
  }

  /** Elimina la pregunta y renumera las restantes para no dejar huecos. */
  async deleteQuestion(
    quizId: string,
    questionId: string,
    hostId: number,
  ): Promise<void> {
    await this.getQuiz(quizId, hostId);

    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.question.deleteMany({
        where: { id: questionId, quiz_id: quizId },
      });
      if (count === 0) throw new NotFoundException('No encontramos esa pregunta.');

      const remaining = await tx.question.findMany({
        where: { quiz_id: quizId },
        orderBy: { position: 'asc' },
        select: { id: true, position: true },
      });

      for (const [index, question] of remaining.entries()) {
        const position = index + 1;
        if (question.position !== position) {
          await tx.question.update({
            where: { id: question.id },
            data: { position },
          });
        }
      }
    });
  }
}
