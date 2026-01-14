import type { Request, Response } from 'express';
import { describe, expect, test, vi } from 'vitest';
import { z } from 'zod';

import { validateBody, validateParams, validateQuery } from './validate.js';

describe('validate', () => {
    const emailSchema = z.object({
        email: z.string().email(),
    });

    const idSchema = z.object({
        id: z.string(),
    });

    describe('validateBody', () => {
        test('дано: валидные данные, ожидается: возврат распарсенных данных', async () => {
            const mockRequest = {
                body: { email: 'test@example.com' },
            } as Request;
            const mockResponse = {} as Response;

            const result = await validateBody(emailSchema, mockRequest, mockResponse);

            expect(result).toEqual({ email: 'test@example.com' });
        });

        test('дано: невалидные данные, ожидается: возврат статуса 400 и ошибок валидации', async () => {
            const mockRequest = {
                body: { email: 'invalid-email' },
            } as Request;
            const mockResponse = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn().mockReturnThis(),
            } as unknown as Response;

            await expect(
                validateBody(emailSchema, mockRequest, mockResponse),
            ).rejects.toThrow('Validation failed');

            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Bad Request',
                errors: expect.arrayContaining([
                    expect.objectContaining({
                        path: ['email'],
                    }),
                ]),
            });
        });

        test('дано: отсутствующие данные, ожидается: возврат статуса 400 и ошибок валидации', async () => {
            const mockRequest = {
                body: {},
            } as Request;
            const mockResponse = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn().mockReturnThis(),
            } as unknown as Response;

            await expect(
                validateBody(emailSchema, mockRequest, mockResponse),
            ).rejects.toThrow('Validation failed');

            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Bad Request',
                errors: expect.arrayContaining([
                    expect.objectContaining({
                        path: ['email'],
                    }),
                ]),
            });
        });
    });

    describe('validateQuery', () => {
        test('дано: валидные данные, ожидается: возврат распарсенных данных', async () => {
            const mockRequest = {
                query: { id: '123' },
            } as Request;
            const mockResponse = {} as Response;

            const result = await validateQuery(idSchema, mockRequest, mockResponse);

            expect(result).toEqual({ id: '123' });
        });

        test('дано: невалидные данные, ожидается: возврат статуса 400 и ошибок валидации', async () => {
            const mockRequest = {
                query: {},
            } as Request;
            const mockResponse = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn().mockReturnThis(),
            } as unknown as Response;

            await expect(
                validateQuery(idSchema, mockRequest, mockResponse),
            ).rejects.toThrow('Validation failed');

            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Bad Request',
                errors: expect.arrayContaining([
                    expect.objectContaining({
                        path: ['id'],
                    }),
                ]),
            });
        });
    });

    describe('validateParams', () => {
        test('дано: валидные данные, ожидается: возврат распарсенных данных', async () => {
            const mockRequest = {
                params: { id: '123' },
            } as Request;
            const mockResponse = {} as Response;

            const result = await validateParams(idSchema, mockRequest, mockResponse);

            expect(result).toEqual({ id: '123' });
        });

        test('дано: невалидные данные, ожидается: возврат статуса 400 и ошибок валидации', async () => {
            const mockRequest = {
                params: {},
            } as Request;
            const mockResponse = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn().mockReturnThis(),
            } as unknown as Response;

            await expect(
                validateParams(idSchema, mockRequest, mockResponse),
            ).rejects.toThrow('Validation failed');

            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Bad Request',
                errors: expect.arrayContaining([
                    expect.objectContaining({
                        path: ['id'],
                    }),
                ]),
            });
        });
    });
});
