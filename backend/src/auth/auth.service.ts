import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CredentialsDto } from './credentials.dto.js';
import type { SessionUser } from './session.js';

const INVALID_CREDENTIALS = 'Correo o contraseña incorrectos.';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: CredentialsDto): Promise<SessionUser> {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Ese correo ya está registrado.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email, passwordHash, role: 'DOCENTE' },
    });

    return { id: user.id, email: user.email, role: user.role };
  }

  async login(dto: CredentialsDto): Promise<SessionUser> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    return { id: user.id, email: user.email, role: user.role };
  }

  async me(session: SessionUser): Promise<SessionUser> {
    const user = await this.prisma.user.findUnique({ where: { id: session.id } });
    if (!user) {
      throw new UnauthorizedException('Sesión no válida o expirada.');
    }

    return { id: user.id, email: user.email, role: user.role };
  }
}
