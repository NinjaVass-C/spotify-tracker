import {IsString, IsEmail, MinLength, IsInt} from 'class-validator';

export class UpdateUserDto {
    @IsInt()
    id!: number;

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