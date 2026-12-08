import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class EnsureRoomDto {
  @IsUUID()
  quizId!: string;
}

export class JoinRoomDto {
  @IsString()
  @IsNotEmpty({ message: 'Ingresa tu seudónimo.' })
  @MaxLength(24)
  nickname!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^(?:[0-9]|1[0-5])$/, { message: 'Avatar inválido.' })
  avatar!: string;

  /** Token de una sesión anterior; permite reconectar sin perder el puntaje. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  token?: string;
}

/**
 * El seudónimo puede venir en el cuerpo o en la query. El cuerpo se usa desde
 * la UI; la query la usa `navigator.sendBeacon` al cerrar la pestaña.
 */
export class LeaveRoomDto {
  @IsOptional()
  @IsString()
  @MaxLength(24)
  nickname?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  token?: string;
}

export class SubmitAnswerDto {
  @IsString()
  @IsNotEmpty()
  nickname!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  questionIndex!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  choiceIndex!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeTakenMs!: number;
}

export class LeaderboardDto {
  @IsBoolean()
  visible!: boolean;
}
