import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { SessionUser } from '../auth/session.js';
import { EnsureRoomDto, JoinRoomDto, LeaderboardDto, SubmitAnswerDto } from './game.dto.js';
import { GameService } from './game.service.js';

@Controller('rooms')
export class GameController {
  constructor(private readonly game: GameService) {}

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
  join(@Param('code') code: string, @Body() dto: JoinRoomDto) {
    return this.game.joinRoom(code, dto);
  }

  @Post('answers/:code')
  @HttpCode(200)
  answer(@Param('code') code: string, @Body() dto: SubmitAnswerDto) {
    return this.game.submitAnswer(code, dto);
  }

  @Post('ensure')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  ensure(@CurrentUser() user: SessionUser, @Body() dto: EnsureRoomDto) {
    return this.game.ensureRoom(dto.quizId, user.id);
  }

  @Get(':roomId')
  byId(@Param('roomId') roomId: string) {
    return this.game.getRoomById(roomId);
  }

  @Get(':roomId/players')
  players(@Param('roomId') roomId: string) {
    return this.game.listPlayers(roomId);
  }

  @Get(':roomId/players/:nickname')
  player(@Param('roomId') roomId: string, @Param('nickname') nickname: string) {
    return this.game.getPlayer(roomId, nickname);
  }

  @Get(':code/players/:nickname/answers')
  playerAnswers(@Param('code') code: string, @Param('nickname') nickname: string) {
    return this.game.getPlayerAnswers(code, nickname);
  }

  @Get(':roomId/answers')
  @UseGuards(AuthGuard)
  answers(@CurrentUser() user: SessionUser, @Param('roomId') roomId: string) {
    return this.game.listAnswers(roomId, user.id);
  }

  @Post(':roomId/start')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  start(@CurrentUser() user: SessionUser, @Param('roomId') roomId: string) {
    return this.game.startRoom(roomId, user.id);
  }

  @Post(':roomId/advance')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  advance(@CurrentUser() user: SessionUser, @Param('roomId') roomId: string) {
    return this.game.advanceRoom(roomId, user.id);
  }

  @Post(':roomId/leaderboard')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  leaderboard(
    @CurrentUser() user: SessionUser,
    @Param('roomId') roomId: string,
    @Body() dto: LeaderboardDto,
  ) {
    return this.game.setLeaderboard(roomId, user.id, dto.visible);
  }

  @Post(':roomId/reveal')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  reveal(@CurrentUser() user: SessionUser, @Param('roomId') roomId: string) {
    return this.game.revealRoom(roomId, user.id);
  }

  @Post(':roomId/close')
  @UseGuards(AuthGuard)
  @HttpCode(200)
  close(@CurrentUser() user: SessionUser, @Param('roomId') roomId: string) {
    return this.game.closeRoom(roomId, user.id);
  }
}
