import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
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
  avatar!: string;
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
