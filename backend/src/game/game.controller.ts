import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { SessionUser } from '../auth/session.js';
import { QuizGateway } from '../quiz/quiz.gateway.js';
import {
  EnsureRoomDto,
  JoinRoomDto,
  LeaderboardDto,
  LeaveRoomDto,
  SubmitAnswerDto,
} from './game.dto.js';
import { GameService } from './game.service.js';

@Controller('rooms')
export class GameController {
  constructor(
    private readonly game: GameService,
    private readonly gateway: QuizGateway,
  ) {}

  @Get('by-code/:code')
  byCode(@Param('code') code: string) {
    return this.game.getRoomByCode(code);
  }

  @Get('question/:code')
  question(@Param('code') code: string) {
    return this.game.getRoomQuestion(code);
  }

  @Post('join/:code')
  @HttpCode(200)
  async join(@Param('code') code: string, @Body() dto: JoinRoomDto) {
    const result = await this.game.joinRoom(code, dto);
    if (result.ok) this.gateway.notifyRoom(result.room.code);
    return result;
  }

  @Post(':code/leave')
  @HttpCode(200)
  async leave(
    @Param('code') code: string,
    @Body() dto: LeaveRoomDto,
    @Query('nickname') queryNickname?: string,
    @Query('token') queryToken?: string,
  ) {
    const result = await this.game.leaveRoom(
      code,
      dto?.nickname ?? queryNickname ?? '',
      dto?.token ?? queryToken,
    );
    if (result.ok) this.gateway.notifyRoom(code.trim().toUpperCase());
    return result;
  }

  @Post('answers/:code')
  @HttpCode(200)
  async answer(@Param('code') code: string, @Body() dto: SubmitAnswerDto) {
    const result = await this.game.submitAnswer(code, dto);
    if (result.ok) this.gateway.notifyRoom(code.trim().toUpperCase());
    return result;
  }

  @Post('ensure')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  async ensure(@CurrentUser() user: SessionUser, @Body() dto: EnsureRoomDto) {
    const room = await this.game.ensureRoom(dto.quizId, user.id);
    if (room) this.gateway.notifyRoom(room.code);
    return room;
  }

  @Get(':roomId')
  byId(@Param('roomId', new ParseUUIDPipe()) roomId: string) {
    return this.game.getRoomById(roomId);
  }

  @Get(':roomId/players')
  players(@Param('roomId', new ParseUUIDPipe()) roomId: string) {
    return this.game.listPlayers(roomId);
  }

  @Get(':roomId/players/:nickname')
  player(@Param('roomId', new ParseUUIDPipe()) roomId: string, @Param('nickname') nickname: string) {
    return this.game.getPlayer(roomId, nickname);
  }

  @Get(':code/players/:nickname/answers')
  playerAnswers(@Param('code') code: string, @Param('nickname') nickname: string) {
    return this.game.getPlayerAnswers(code, nickname);
  }

  @Delete(':roomId/players/:playerId')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  async removePlayer(
    @CurrentUser() user: SessionUser,
    @Param('roomId', new ParseUUIDPipe()) roomId: string,
    @Param('playerId', new ParseUUIDPipe()) playerId: string,
  ) {
    const result = await this.game.removePlayer(roomId, playerId, user.id);
    this.gateway.notifyRoom(result.code);
    return { ok: true };
  }

  @Get(':roomId/answers')
  @UseGuards(AuthGuard)
  answers(@CurrentUser() user: SessionUser, @Param('roomId', new ParseUUIDPipe()) roomId: string) {
    return this.game.listAnswers(roomId, user.id);
  }

  @Post(':roomId/start')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  async start(@CurrentUser() user: SessionUser, @Param('roomId', new ParseUUIDPipe()) roomId: string) {
    const room = await this.game.startRoom(roomId, user.id);
    this.gateway.notifyRoom(room.code);
    return room;
  }

  @Post(':roomId/advance')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  async advance(@CurrentUser() user: SessionUser, @Param('roomId', new ParseUUIDPipe()) roomId: string) {
    const room = await this.game.advanceRoom(roomId, user.id);
    this.gateway.notifyRoom(room.code);
    return room;
  }

  @Post(':roomId/leaderboard')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  async leaderboard(
    @CurrentUser() user: SessionUser,
    @Param('roomId', new ParseUUIDPipe()) roomId: string,
    @Body() dto: LeaderboardDto,
  ) {
    const room = await this.game.setLeaderboard(roomId, user.id, dto.visible);
    this.gateway.notifyRoom(room.code);
    return room;
  }

  @Post(':roomId/reveal')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  async reveal(@CurrentUser() user: SessionUser, @Param('roomId', new ParseUUIDPipe()) roomId: string) {
    const room = await this.game.revealRoom(roomId, user.id);
    this.gateway.notifyRoom(room.code);
    return room;
  }

  @Post(':roomId/close')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  async close(@CurrentUser() user: SessionUser, @Param('roomId', new ParseUUIDPipe()) roomId: string) {
    const room = await this.game.closeRoom(roomId, user.id);
    this.gateway.notifyRoom(room.code);
    return room;
  }
}
