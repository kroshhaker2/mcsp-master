import type { Response } from 'express';
import { describe, expect, test, vi, beforeEach } from 'vitest';

import * as sessionModel from '~/features/user-authentication/user-authentication.model.js';
import * as crypt from '~/utils/crypt.js';
import * as jwt from '~/utils/jwt.js';

import {
    clearAccessTokenCookie,
    clearRefreshTokenCookie,
    createSession,
    deleteSession,
    setAccessTokenCookie,
    setRefreshTokenCookie,
    updateSession,
} from './user-authentication.services.js';

// Мокируем зависимости
vi.mock('~/features/user-authentication/user-authentication.model.js');
vi.mock('~/utils/crypt.js');
vi.mock('~/utils/jwt.js');

describe('user-authentication.services', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('setAccessTokenCookie', () => {
        test('дано: Response и токен, ожидается: установка куки с правильными параметрами', () => {
            const mockResponse = {
                cookie: vi.fn(),
            } as unknown as Response;
            const token = 'test-access-token';

            setAccessTokenCookie(mockResponse, token);

            expect(mockResponse.cookie).toHaveBeenCalledWith('access_token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 1000 * 60 * 60 * 3,
                sameSite: 'strict',
            });
        });
    });

    describe('setRefreshTokenCookie', () => {
        test('дано: Response и токен, ожидается: установка куки с правильными параметрами', () => {
            const mockResponse = {
                cookie: vi.fn(),
            } as unknown as Response;
            const token = 'test-refresh-token';

            setRefreshTokenCookie(mockResponse, token);

            expect(mockResponse.cookie).toHaveBeenCalledWith('refresh_token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 1000 * 60 * 60 * 24 * 30,
                sameSite: 'strict',
                path: '/api/v1/auth/refresh',
            });
        });
    });

    describe('clearAccessTokenCookie', () => {
        test('дано: Response, ожидается: очистка куки с правильными параметрами', () => {
            const mockResponse = {
                clearCookie: vi.fn(),
            } as unknown as Response;

            clearAccessTokenCookie(mockResponse);

            expect(mockResponse.clearCookie).toHaveBeenCalledWith('access_token', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
            });
        });
    });

    describe('clearRefreshTokenCookie', () => {
        test('дано: Response, ожидается: очистка куки с правильными параметрами', () => {
            const mockResponse = {
                clearCookie: vi.fn(),
            } as unknown as Response;

            clearRefreshTokenCookie(mockResponse);

            expect(mockResponse.clearCookie).toHaveBeenCalledWith('refresh_token', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                path: '/api/v1/auth/refresh',
            });
        });
    });

    describe('createSession', () => {
        test('дано: userId, ожидается: создание сессии и возврат токенов', async () => {
            const userId = 'user123';
            const sessionId = 'session456';
            const accessToken = 'access-token';
            const refreshToken = 'refresh-token';
            const hashedRefreshToken = 'hashed-refresh-token';

            const mockSession = {
                id: sessionId,
                userId,
                refreshToken: '',
                expiresAt: new Date(),
            };

            vi.mocked(sessionModel.createSession).mockResolvedValue(mockSession as any);
            vi.mocked(sessionModel.updateSessionById).mockResolvedValue(mockSession as any);
            vi.mocked(jwt.generateAccessToken).mockReturnValue(accessToken);
            vi.mocked(jwt.generateRefreshToken).mockReturnValue(refreshToken);
            vi.mocked(crypt.hash).mockResolvedValue(hashedRefreshToken);

            const result = await createSession(userId);

            expect(sessionModel.createSession).toHaveBeenCalledWith({
                expiresAt: expect.any(Date),
                userId,
                refreshToken: '',
            });
            expect(jwt.generateAccessToken).toHaveBeenCalledWith(userId, sessionId);
            expect(jwt.generateRefreshToken).toHaveBeenCalledWith(userId, sessionId);
            expect(crypt.hash).toHaveBeenCalledWith(refreshToken);
            expect(sessionModel.updateSessionById).toHaveBeenCalledWith({
                id: sessionId,
                data: { refreshToken: hashedRefreshToken },
            });
            expect(result).toEqual({ accessToken, refreshToken });
        });
    });

    describe('updateSession', () => {
        test('дано: валидный sessionId и refreshToken, ожидается: обновление сессии и возврат новых токенов', async () => {
            const sessionId = 'session456';
            const userId = 'user123';
            const oldRefreshToken = 'old-refresh-token';
            const newAccessToken = 'new-access-token';
            const newRefreshToken = 'new-refresh-token';
            const hashedNewRefreshToken = 'hashed-new-refresh-token';

            const mockSession = {
                id: sessionId,
                userId,
                refreshToken: 'hashed-old-refresh-token',
                expiresAt: new Date(),
            };

            vi.mocked(sessionModel.getSessionById).mockResolvedValue(mockSession as any);
            vi.mocked(crypt.compare).mockResolvedValue(true);
            vi.mocked(jwt.generateAccessToken).mockReturnValue(newAccessToken);
            vi.mocked(jwt.generateRefreshToken).mockReturnValue(newRefreshToken);
            vi.mocked(crypt.hash).mockResolvedValue(hashedNewRefreshToken);
            vi.mocked(sessionModel.updateSessionById).mockResolvedValue(mockSession as any);

            const result = await updateSession(sessionId, oldRefreshToken);

            expect(sessionModel.getSessionById).toHaveBeenCalledWith(sessionId);
            expect(crypt.compare).toHaveBeenCalledWith(oldRefreshToken, mockSession.refreshToken);
            expect(jwt.generateAccessToken).toHaveBeenCalledWith(userId, sessionId);
            expect(jwt.generateRefreshToken).toHaveBeenCalledWith(userId, sessionId);
            expect(crypt.hash).toHaveBeenCalledWith(newRefreshToken);
            expect(sessionModel.updateSessionById).toHaveBeenCalledWith({
                id: sessionId,
                data: { refreshToken: hashedNewRefreshToken },
            });
            expect(result).toEqual({ accessToken: newAccessToken, refreshToken: newRefreshToken });
        });

        test('дано: несуществующий sessionId, ожидается: возврат null', async () => {
            const sessionId = 'non-existent-session';
            const oldRefreshToken = 'old-refresh-token';

            vi.mocked(sessionModel.getSessionById).mockResolvedValue(null);

            const result = await updateSession(sessionId, oldRefreshToken);

            expect(sessionModel.getSessionById).toHaveBeenCalledWith(sessionId);
            expect(crypt.compare).not.toHaveBeenCalled();
            expect(result).toBeNull();
        });

        test('дано: невалидный refreshToken, ожидается: возврат null', async () => {
            const sessionId = 'session456';
            const userId = 'user123';
            const invalidRefreshToken = 'invalid-refresh-token';

            const mockSession = {
                id: sessionId,
                userId,
                refreshToken: 'hashed-refresh-token',
                expiresAt: new Date(),
            };

            vi.mocked(sessionModel.getSessionById).mockResolvedValue(mockSession as any);
            vi.mocked(crypt.compare).mockResolvedValue(false);

            const result = await updateSession(sessionId, invalidRefreshToken);

            expect(sessionModel.getSessionById).toHaveBeenCalledWith(sessionId);
            expect(crypt.compare).toHaveBeenCalledWith(invalidRefreshToken, mockSession.refreshToken);
            expect(jwt.generateAccessToken).not.toHaveBeenCalled();
            expect(result).toBeNull();
        });
    });

    describe('deleteSession', () => {
        test('дано: sessionId, ожидается: удаление сессии', async () => {
            const sessionId = 'session456';

            vi.mocked(sessionModel.deleteSessionById).mockResolvedValue(undefined as any);

            await deleteSession(sessionId);

            expect(sessionModel.deleteSessionById).toHaveBeenCalledWith(sessionId);
        });
    });
});
