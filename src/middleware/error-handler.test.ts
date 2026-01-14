import type { NextFunction, Request, Response } from 'express';
import { describe, expect, test, vi } from 'vitest';

import { errorHandler } from './error-handler.js';

describe('errorHandler', () => {
    test('дано: ошибка, ожидается: возврат статуса 500 и сообщения об ошибке', () => {
        const mockRequest = {} as Request;
        const mockResponse = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        } as unknown as Response;
        const mockNext = vi.fn() as NextFunction;

        const error = new Error('Test error');
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        errorHandler(error, mockRequest, mockResponse, mockNext);

        expect(consoleErrorSpy).toHaveBeenCalledWith('ERROR:', error);
        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Internal server error' });
        expect(mockNext).not.toHaveBeenCalled();

        consoleErrorSpy.mockRestore();
    });

    test('дано: не Error объект, ожидается: обработка как ошибка', () => {
        const mockRequest = {} as Request;
        const mockResponse = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        } as unknown as Response;
        const mockNext = vi.fn() as NextFunction;

        const error = 'String error';
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        errorHandler(error, mockRequest, mockResponse, mockNext);

        expect(consoleErrorSpy).toHaveBeenCalledWith('ERROR:', error);
        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Internal server error' });

        consoleErrorSpy.mockRestore();
    });
});
