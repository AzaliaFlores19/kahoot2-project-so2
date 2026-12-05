import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { CredentialsDto } from './credentials.dto.js';
import { CurrentUser } from './current-user.decorator.js';
import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
  type SessionUser,
} from './session.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(
    @Body() dto: CredentialsDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.auth.register(dto);
    this.startSession(response, user);
    return { user };
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: CredentialsDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.auth.login(dto);
    this.startSession(response, user);
    return { user };
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(SESSION_COOKIE, SESSION_COOKIE_OPTIONS);
    return { ok: true };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@CurrentUser() session: SessionUser) {
    return { user: await this.auth.me(session) };
  }

  private startSession(response: Response, user: SessionUser): void {
    response.cookie(SESSION_COOKIE, createSessionToken(user), SESSION_COOKIE_OPTIONS);
  }
}
