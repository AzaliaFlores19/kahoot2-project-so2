import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateQuizDto {
  @IsString()
  @MinLength(1, { message: 'Escribe un título para el cuestionario.' })
  @MaxLength(120, { message: 'El título es demasiado largo.' })
  title!: string;
}

export class UpdateQuizDto {
  @IsString()
  @MinLength(1, { message: 'Escribe un título para el cuestionario.' })
  @MaxLength(120, { message: 'El título es demasiado largo.' })
  title!: string;
}

export class SaveQuestionDto {
  @IsOptional()
  @IsUUID()
  id?: string;

  @IsString()
  @MinLength(1, { message: 'Escribe la pregunta.' })
  prompt!: string;

  @IsArray()
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  @IsString({ each: true })
  options!: string[];

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  correct_index!: number;

  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(120)
  time_limit_seconds!: number;
}
