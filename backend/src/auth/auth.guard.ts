import { Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { readSessionToken, type SessionUser } from './session.js';

export type AuthenticatedRequest = Request & { user: SessionUser };

/** Exige una cookie de sesión válida y adjunta el usuario a la petición. */
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = readSessionToken(request.headers.cookie);

    if (!user) {
      throw new UnauthorizedException('Sesión no válida o expirada.');
    }

    request.user = user;
    return true;
  }
}
