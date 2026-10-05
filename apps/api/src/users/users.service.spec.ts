import { describe, expect, it } from 'bun:test';
import { ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { UsersService } from './users.service';

describe('UsersService', () => {
    it('creates a user without returning the password hash', async () => {
        let insertedValues: Record<string, unknown> | undefined;

        const publicUser = {
            id: 1,
            email: 'alex@example.com',
            displayName: 'Alex',
            createdAt: new Date(),
        };

        const database = {
            db: {
                insert: () => ({
                    values: (values: Record<string, unknown>) => {
                        insertedValues = values;
                        return {
                            returning: async () => [publicUser],
                        };
                    },
                }),
            },
        } as unknown as DatabaseService;

        const service = new UsersService(database);

        const result = await service.create({
            firstName: "alex",
            lastName: "test",
            email: 'alex@example.com',
            password: 'a-long-password',
            displayName: 'Alex'
        });

        expect(insertedValues?.email).toBe('alex@example.com');
        expect(insertedValues?.password).not.toBe('a-long-password');
        expect(result).toEqual(publicUser);
        expect(result).not.toHaveProperty('password');
    });

    it('converts a duplicate-email database error to a conflict', async () => {
        const duplicateError = Object.assign(new Error('duplicate'), { code: '23505' });

        const database = {
            db: {
                insert: () => ({
                    values: () => ({
                        returning: async () => {
                            throw duplicateError;
                        },
                    }),
                }),
            },
        } as unknown as DatabaseService;

        const service = new UsersService(database);

        expect(
            service.create({
                firstName: "alex",
                lastName: "test",
                email: 'alex@example.com',
                password: 'a-long-password',
                displayName: 'Alex'
            })
        ).rejects.toBeInstanceOf(ConflictException);
    });
});