import { ConflictException, Injectable } from '@nestjs/common';
import {DatabaseService} from "../database/database.service";
import {CreateUserDto} from "./dto/create-user.dto";
import {users} from "@spotifytracker/db";

export interface PublicUser {
    id: number;
    email: string;
    displayName: string | null;
    createdAt: Date;
}

@Injectable()
export class UsersService {
    constructor(private readonly database: DatabaseService) { }

    async create(dto: CreateUserDto): Promise<PublicUser> {
        const passwordHash = await Bun.password.hash(dto.password);
        try {
            const [user] = await this.database.db
                .insert(users)
                .values({
                    email: dto.email,
                    displayName: dto.displayName,
                    password: passwordHash,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    accountActive: true,
                })
                .returning({
                    id: users.id,
                    email: users.email,
                    displayName: users.displayName,
                    createdAt: users.createdAt
                })
            return user;
        } catch (error) {
            if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
                throw new ConflictException('User with this email already exists');
            }
            throw error;
        }
    }
}
