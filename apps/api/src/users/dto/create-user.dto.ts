import { IsString, IsEmail, MinLength } from 'class-validator';

export class CreateUserDto {
    @IsEmail()
    email!: string;

    @IsString()
    @MinLength(10)
    password!: string;

    @IsString()
    displayName!: string;

    @IsString()
    firstName!: string;

    @IsString()
    lastName!: string;

}