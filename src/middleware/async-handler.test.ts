import type { NextFunction, Request, Response } from 'express';
import { describe, expect, test, vi } from 'vitest';

import { asyncHandler } from './async-handler.js';

describe('asyncHandler', () => {
    test('дано: асинхронная функция без ошибок, ожидается: вызов функции и не вызов next', async () => {
        const mockRequest = {} as Request;
        const mockResponse = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        } as unknown as Response;
        const mockNext = vi.fn() as NextFunction;

        const handler = vi.fn().mockResolvedValue(undefined);

        const wrappedHandler = asyncHandler(handler);

        await wrappedHandler(mockRequest, mockResponse, mockNext);

        expect(handler).toHaveBeenCalledWith(mockRequest, mockResponse);
        expect(mockNext).not.toHaveBeenCalled();
    });

    test('дано: асинхронная функция с ошибкой, ожидается: вызов next с ошибкой', async () => {
        const mockRequest = {} as Request;
        const mockResponse = {} as Response;
        const mockNext = vi.fn() as NextFunction;

        const error = new Error('Test error');
        const handler = vi.fn().mockRejectedValue(error);

        const wrappedHandler = asyncHandler(handler);

        await wrappedHandler(mockRequest, mockResponse, mockNext);

        expect(handler).toHaveBeenCalledWith(mockRequest, mockResponse);
        expect(mockNext).toHaveBeenCalledWith(error);
    });

    test('дано: синхронная функция с ошибкой, ожидается: вызов next с ошибкой', async () => {
        const mockRequest = {} as Request;
        const mockResponse = {} as Response;
        const mockNext = vi.fn() as NextFunction;

        const error = new Error('Test error');
        const handler = vi.fn().mockImplementation(() => {
            throw error;
        });

        const wrappedHandler = asyncHandler(handler);

        await wrappedHandler(mockRequest, mockResponse, mockNext);

        expect(handler).toHaveBeenCalledWith(mockRequest, mockResponse);
        expect(mockNext).toHaveBeenCalledWith(error);
    });
});
