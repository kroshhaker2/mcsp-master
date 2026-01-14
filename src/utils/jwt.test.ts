import 'dotenv/config';

import { describe, expect, test } from 'vitest';

import {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
} from './jwt.js';

describe('jwt', () => {
    const userId = 'user123';
    const sessionId = 'session456';

    describe('generateAccessToken', () => {
        test('дано: userId и sessionId, ожидается: возврат валидного токена', () => {
            const token = generateAccessToken(userId, sessionId);

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            expect(token.length).toBeGreaterThan(0);
        });
    });

    describe('generateRefreshToken', () => {
        test('дано: userId и sessionId, ожидается: возврат валидного токена', () => {
            const token = generateRefreshToken(userId, sessionId);

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            expect(token.length).toBeGreaterThan(0);
        });
    });

    describe('verifyAccessToken', () => {
        test('дано: валидный access токен, ожидается: возврат payload с правильными данными', () => {
            const token = generateAccessToken(userId, sessionId);
            const payload = verifyAccessToken(token);

            expect(payload).not.toBeNull();
            expect(payload?.sub).toBe(userId);
            expect(payload?.sid).toBe(sessionId);
            expect(payload?.type).toBe('access');
        });

        test('дано: refresh токен вместо access токена, ожидается: возврат null', () => {
            const refreshToken = generateRefreshToken(userId, sessionId);
            const payload = verifyAccessToken(refreshToken);

            expect(payload).toBeNull();
        });

        test('дано: невалидный токен, ожидается: возврат null', () => {
            const invalidToken = 'invalid.token.here';
            const payload = verifyAccessToken(invalidToken);

            expect(payload).toBeNull();
        });

        test('дано: пустая строка, ожидается: возврат null', () => {
            const payload = verifyAccessToken('');

            expect(payload).toBeNull();
        });
    });

    describe('verifyRefreshToken', () => {
        test('дано: валидный refresh токен, ожидается: возврат payload с правильными данными', () => {
            const token = generateRefreshToken(userId, sessionId);
            const payload = verifyRefreshToken(token);

            expect(payload).not.toBeNull();
            expect(payload?.sub).toBe(userId);
            expect(payload?.sid).toBe(sessionId);
            expect(payload?.type).toBe('refresh');
        });

        test('дано: access токен вместо refresh токена, ожидается: возврат null', () => {
            const accessToken = generateAccessToken(userId, sessionId);
            const payload = verifyRefreshToken(accessToken);

            expect(payload).toBeNull();
        });

        test('дано: невалидный токен, ожидается: возврат null', () => {
            const invalidToken = 'invalid.token.here';
            const payload = verifyRefreshToken(invalidToken);

            expect(payload).toBeNull();
        });

        test('дано: пустая строка, ожидается: возврат null', () => {
            const payload = verifyRefreshToken('');

            expect(payload).toBeNull();
        });
    });
});
