import { IsEmail, IsString, MinLength } from 'class-validator';

export class CredentialsDto {
  @IsEmail({}, { message: 'Ingresa un correo válido.' })
  email!: string;

  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres.' })
  password!: string;
}
