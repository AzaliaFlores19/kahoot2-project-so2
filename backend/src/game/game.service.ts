import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type Room } from '@prisma/client';
import {
  createPlayerToken,
  verifyPlayerToken,
} from '../auth/session.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JoinRoomDto, SubmitAnswerDto } from './game.dto.js';

const ROOM_NOT_FOUND = 'No encontramos esa sala.';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MIN_QUESTIONS = 10;

export type JoinRoomResult =
  | { ok: true; room: Room; nickname: string; token: string }
  | { ok: false; error: string };

export type SubmitAnswerResult =
  | { ok: true }
  | { ok: false; error: string };

export function generateRoomCode(): string {
  let code = '';
  for (let index = 0; index < 6; index += 1) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return code;
}

@Injectable()
export class GameService {
  constructor(private readonly prisma: PrismaService) {}

  async getRoomByCode(rawCode: string) {
    return this.prisma.room.findUnique({
      where: { code: rawCode.trim().toUpperCase() },
    });
  }

  async getRoomById(roomId: string) {
    const room = await this.prisma.room.findUnique({ where: { id: roomId } });
    if (!room) return null;
    return this.maybeReveal(room);
  }

  /**
   * Revela la respuesta cuando el tiempo ya terminó, incluso si el docente
   * cerró la pestaña. El host también puede adelantar el revelado.
   */
  private async maybeReveal(room: Room): Promise<Room> {
    if (room.status !== 'active' || room.show_answer || !room.question_started_at) {
      return room;
    }

    const question = await this.prisma.question.findFirst({
      where: { quiz_id: room.quiz_id, position: room.current_question + 1 },
      select: { time_limit_seconds: true },
    });
    if (!question) return room;

    const deadline =
      room.question_started_at.getTime() + question.time_limit_seconds * 1000 + 2000;
    if (Date.now() < deadline) return room;

    return this.prisma.room.update({
      where: { id: room.id },
      data: { show_answer: true },
    });
  }

  private async getOwnedRoom(roomId: string, hostId: number) {
    const room = await this.prisma.room.findFirst({
      where: { id: roomId, quiz: { host_id: hostId } },
    });

    if (!room) throw new NotFoundException(ROOM_NOT_FOUND);
    return room;
  }

  /** Reutiliza la sala abierta del cuestionario o crea una nueva con código único. */
  async ensureRoom(quizId: string, hostId: number) {
    const quiz = await this.prisma.quiz.findFirst({
      where: { id: quizId, host_id: hostId },
      select: { id: true, _count: { select: { questions: true } } },
    });
    if (!quiz) {
      throw new NotFoundException(
        'No encontramos ese cuestionario o no pertenece a tu cuenta.',
      );
    }
    if (quiz._count.questions < MIN_QUESTIONS) {
      throw new BadRequestException(
        `El cuestionario necesita al menos ${MIN_QUESTIONS} preguntas para abrir la sala.`,
      );
    }

    const existing = await this.prisma.room.findFirst({
      where: { quiz_id: quizId, status: { in: ['lobby', 'active'] } },
      orderBy: { created_at: 'desc' },
    });
    if (existing) return existing;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        return await this.prisma.room.create({
          data: { quiz_id: quizId, code: generateRoomCode() },
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          continue;
        }
        throw error;
      }
    }

    return null;
  }

  async startRoom(roomId: string, hostId: number) {
    const room = await this.getOwnedRoom(roomId, hostId);

    const questionCount = await this.prisma.question.count({
      where: { quiz_id: room.quiz_id },
    });
    if (questionCount < MIN_QUESTIONS) {
      throw new BadRequestException(
        `El cuestionario necesita al menos ${MIN_QUESTIONS} preguntas para iniciar la partida.`,
      );
    }

    return this.prisma.room.update({
      where: { id: roomId },
      data: {
        status: 'active',
        current_question: 0,
        question_started_at: new Date(),
        show_answer: false,
        show_leaderboard: false,
      },
    });
  }

  /** Avanza a la siguiente pregunta o cierra la sala si ya era la última. */
  async advanceRoom(roomId: string, hostId: number) {
    const room = await this.getOwnedRoom(roomId, hostId);
    const total = await this.prisma.question.count({
      where: { quiz_id: room.quiz_id },
    });

    if (room.current_question >= total - 1) {
      return this.prisma.room.update({
        where: { id: roomId },
        data: { status: 'closed', show_leaderboard: false },
      });
    }

    return this.prisma.room.update({
      where: { id: roomId },
      data: {
        current_question: room.current_question + 1,
        question_started_at: new Date(),
        show_answer: false,
        show_leaderboard: false,
      },
    });
  }

  async setLeaderboard(roomId: string, hostId: number, visible: boolean) {
    await this.getOwnedRoom(roomId, hostId);

    return this.prisma.room.update({
      where: { id: roomId },
      data: { show_leaderboard: visible },
    });
  }

  /** El docente revela la respuesta antes de que termine el tiempo. */
  async revealRoom(roomId: string, hostId: number) {
    await this.getOwnedRoom(roomId, hostId);

    return this.prisma.room.update({
      where: { id: roomId },
      data: { show_answer: true },
    });
  }

  async closeRoom(roomId: string, hostId: number) {
    await this.getOwnedRoom(roomId, hostId);

    return this.prisma.room.update({
      where: { id: roomId },
      data: { status: 'closed', show_leaderboard: false },
    });
  }

  async listPlayers(roomId: string) {
    return this.prisma.player.findMany({ where: { room_id: roomId } });
  }

  async getPlayer(roomId: string, nickname: string) {
    return this.prisma.player.findUnique({
      where: { room_id_nickname: { room_id: roomId, nickname } },
    });
  }

  /**
   * Salida explícita de un estudiante. Solo se elimina en la sala de espera:
   * durante la partida se conservan su puntaje y sus respuestas.
   */
  async leaveRoom(rawCode: string, rawNickname: string, token?: string) {
    const nickname = rawNickname.trim();
    if (!nickname) return { ok: false as const, error: 'Jugador inválido.' };

    const room = await this.getRoomByCode(rawCode);
    if (!room) {
      return { ok: false as const, error: 'No encontramos esa sala.' };
    }

    if (room.status !== 'lobby') return { ok: true as const };

    const player = await this.prisma.player.findUnique({
      where: { room_id_nickname: { room_id: room.id, nickname } },
    });
    if (!player) return { ok: true as const };
    if (!verifyPlayerToken(player.id, token)) {
      return { ok: false as const, error: 'Sesión de jugador no válida.' };
    }

    await this.prisma.player.delete({ where: { id: player.id } });
    return { ok: true as const };
  }

  /** El docente quita un jugador de la sala de espera. */
  async removePlayer(roomId: string, playerId: string, hostId: number) {
    const room = await this.getOwnedRoom(roomId, hostId);

    if (room.status !== 'lobby') {
      throw new BadRequestException(
        'Solo puedes quitar jugadores en la sala de espera.',
      );
    }

    const { count } = await this.prisma.player.deleteMany({
      where: { id: playerId, room_id: roomId },
    });
    if (count === 0) {
      throw new NotFoundException('No encontramos ese jugador.');
    }

    return { ok: true as const, code: room.code };
  }

  /** Une a un estudiante a una sala abierta, reutilizando el seudónimo si existe. */
  async joinRoom(rawCode: string, dto: JoinRoomDto): Promise<JoinRoomResult> {
    const code = rawCode.trim().toUpperCase();
    const nickname = dto.nickname.trim();

    if (!code || !nickname) {
      return { ok: false, error: 'Ingresa el código de la sala y tu seudónimo.' };
    }

    const room = await this.getRoomByCode(code);
    if (!room) {
      return { ok: false, error: 'No existe una sala con ese código.' };
    }
    if (room.status === 'closed') {
      return { ok: false, error: 'Esa sala ya cerró.' };
    }

    const existing = await this.prisma.player.findUnique({
      where: { room_id_nickname: { room_id: room.id, nickname } },
    });

    if (existing) {
      // Solo la misma sesión puede recuperar un jugador existente.
      if (!verifyPlayerToken(existing.id, dto.token)) {
        return {
          ok: false,
          error: 'Ese seudónimo ya está en uso en esta sala.',
        };
      }

      if (existing.avatar !== dto.avatar) {
        await this.prisma.player.update({
          where: { id: existing.id },
          data: { avatar: dto.avatar },
        });
      }

      return { ok: true, room, nickname, token: dto.token! };
    }

    try {
      const player = await this.prisma.player.create({
        data: { room_id: room.id, nickname, avatar: dto.avatar },
      });

      return {
        ok: true,
        room,
        nickname,
        token: createPlayerToken(player.id),
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return {
          ok: false,
          error: 'Ese seudónimo ya está en uso en esta sala.',
        };
      }
      return { ok: false, error: 'No se pudo unir. Intenta de nuevo.' };
    }
  }

  async listAnswers(roomId: string, hostId: number) {
    await this.getOwnedRoom(roomId, hostId);
    return this.prisma.answer.findMany({ where: { room_id: roomId } });
  }

  /** Pregunta actual para estudiantes: nunca incluye la respuesta correcta. */
  async getRoomQuestion(rawCode: string) {
    const found = await this.getRoomByCode(rawCode);
    if (!found) return { ok: false as const, error: 'room_not_found' };

    const room = await this.maybeReveal(found);
    if (room.status !== 'active') return { ok: false as const, error: 'room_not_active' };

    const question = await this.prisma.question.findFirst({
      where: { quiz_id: room.quiz_id, position: room.current_question + 1 },
    });
    if (!question) return { ok: false as const, error: 'question_not_found' };

    return {
      ok: true as const,
      question_id: question.id,
      position: question.position,
      prompt: question.prompt,
      options: question.options,
      time_limit_seconds: question.time_limit_seconds,
      ...(room.show_answer ? { correct_index: question.correct_index } : {}),
    };
  }

  /**
   * Registra una respuesta. Valida estado de la sala, ventana de tiempo y
   * duplicados, y calcula el puntaje por velocidad en el servidor.
   */
  async submitAnswer(
    rawCode: string,
    dto: SubmitAnswerDto,
  ): Promise<SubmitAnswerResult> {
    const room = await this.getRoomByCode(rawCode);
    if (!room) return { ok: false, error: 'room_not_found' };
    if (room.status !== 'active') return { ok: false, error: 'room_not_active' };
    if (dto.questionIndex !== room.current_question) {
      return { ok: false, error: 'question_not_current' };
    }

    const question = await this.prisma.question.findFirst({
      where: { quiz_id: room.quiz_id, position: room.current_question + 1 },
    });
    if (!question) return { ok: false, error: 'question_not_found' };
    if (!room.question_started_at) return { ok: false, error: 'question_not_started' };

    const elapsedMs = Date.now() - room.question_started_at.getTime();
    if (elapsedMs > question.time_limit_seconds * 1000 + 2000) {
      return { ok: false, error: 'time_expired' };
    }

    const nickname = dto.nickname.trim();
    const player = await this.prisma.player.findUnique({
      where: { room_id_nickname: { room_id: room.id, nickname } },
    });
    if (!player) return { ok: false, error: 'player_not_found' };

    const already = await this.prisma.answer.findUnique({
      where: {
        player_id_question_id: {
          player_id: player.id,
          question_id: question.id,
        },
      },
    });
    if (already) return { ok: false, error: 'already_answered' };

    const isCorrect = dto.choiceIndex === question.correct_index;
    const remaining = Math.max(
      0,
      Math.min(1, 1 - elapsedMs / (question.time_limit_seconds * 1000)),
    );
    const points = isCorrect ? Math.round(500 + remaining * 500) : 0;

    try {
      await this.prisma.$transaction([
        this.prisma.answer.create({
          data: {
            player_id: player.id,
            question_id: question.id,
            room_id: room.id,
            choice_index: dto.choiceIndex,
            is_correct: isCorrect,
            points_awarded: points,
            time_taken_ms: Math.round(dto.timeTakenMs),
          },
        }),
        this.prisma.player.update({
          where: { id: player.id },
          data: { score: { increment: points } },
        }),
      ]);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return { ok: false, error: 'already_answered' };
      }
      throw error;
    }

    // Si ya respondieron todos los jugadores, la pregunta termina sola.
    const [playerCount, answerCount] = await Promise.all([
      this.prisma.player.count({ where: { room_id: room.id } }),
      this.prisma.answer.count({
        where: { room_id: room.id, question_id: question.id },
      }),
    ]);

    if (playerCount > 0 && answerCount >= playerCount) {
      await this.prisma.room.update({
        where: { id: room.id },
        data: { show_answer: true },
      });
    }

    return { ok: true };
  }

  /**
   * Respuestas del jugador. Solo se exponen acierto y puntos cuando la sala ya
   * reveló la respuesta; antes de eso el estudiante no debe saber nada.
   */
  async getPlayerAnswers(rawCode: string, nickname: string) {
    const room = await this.getRoomByCode(rawCode);
    if (!room) return { ok: false as const, error: 'room_not_found' };

    const player = await this.prisma.player.findUnique({
      where: { room_id_nickname: { room_id: room.id, nickname } },
    });
    if (!player) return { ok: false as const, error: 'player_not_found' };

    if (!room.show_answer) {
      return { ok: true as const, revealed: false, answers: [] };
    }

    const answers = await this.prisma.answer.findMany({
      where: { player_id: player.id, room_id: room.id },
      select: {
        question_id: true,
        choice_index: true,
        is_correct: true,
        points_awarded: true,
      },
    });

    return { ok: true as const, revealed: true, answers };
  }
}
