import { createHmac, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';

export const SESSION_COOKIE = 'kahoot_session';
const SESSION_DAYS = 7;

export type SessionUser = {
  id: number;
  email: string;
  role: Role;
};

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET es obligatorio en producción.');
  }

  return 'dev-secret-cambiar-en-produccion';
}

/**
 * Token del jugador anónimo. No se guarda en la base: se deriva del id con el
 * secreto de sesión. Sirve para distinguir una reconexión legítima de otro
 * estudiante que escribe el mismo seudónimo.
 */
export function createPlayerToken(playerId: string): string {
  return createHmac('sha256', sessionSecret())
    .update(`hootka-player:${playerId}`)
    .digest('base64url');
}

export function verifyPlayerToken(
  playerId: string,
  token: string | null | undefined,
): boolean {
  if (!token) return false;

  const expected = Buffer.from(createPlayerToken(playerId));
  const received = Buffer.from(token);
  if (expected.length !== received.length) return false;

  return timingSafeEqual(expected, received);
}

export function createSessionToken(user: SessionUser): string {
  return jwt.sign({ email: user.email, role: user.role }, sessionSecret(), {
    subject: String(user.id),
    expiresIn: `${SESSION_DAYS}d`,
  });
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    const payload = jwt.verify(token, sessionSecret());
    if (typeof payload === 'string' || !payload.sub) return null;

    const id = Number(payload.sub);
    if (!Number.isInteger(id)) return null;

    return {
      id,
      email: String(payload.email ?? ''),
      role: payload.role === 'ESTUDIANTE' ? 'ESTUDIANTE' : 'DOCENTE',
    };
  } catch {
    return null;
  }
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;

    const name = part.slice(0, separator).trim();
    const rawValue = part.slice(separator + 1).trim();
    if (!name) continue;

    try {
      cookies[name] = decodeURIComponent(rawValue);
    } catch {
      cookies[name] = rawValue;
    }
  }

  return cookies;
}

export function readSessionToken(cookieHeader: string | undefined): SessionUser | null {
  const token = parseCookies(cookieHeader)[SESSION_COOKIE];
  if (!token) return null;
  return verifySessionToken(token);
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
};
