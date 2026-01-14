import type { Response } from 'express';

import * as sessionModel from '~/features/user-authentication/user-authentication.model.js';
import { getSessionById } from '~/features/user-authentication/user-authentication.model.js';
import * as crypt from '~/utils/crypt.js';
import { generateAccessToken, generateRefreshToken } from '~/utils/jwt.js';

export function setAccessTokenCookie(res: Response, token: string) {
    res.cookie('access_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 3,
        sameSite: 'strict',
    });
}

export function setRefreshTokenCookie(res: Response, token: string) {
    res.cookie('refresh_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 24 * 30,
        sameSite: 'strict',
        path: '/api/v1/auth/refresh',
    });
}

export function clearAccessTokenCookie(res: Response) {
    res.clearCookie('access_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    });
}

export function clearRefreshTokenCookie(res: Response) {
    res.clearCookie('refresh_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/api/v1/auth/refresh',
    });
}

export async function createSession(userId: string) {
    const session = await sessionModel.createSession({
        expiresAt: new Date(Date.now() + 30 * 60 * 60 * 1000),
        userId,
        refreshToken: '',
    });

    const accessToken = generateAccessToken(userId, session.id);
    const refreshToken = generateRefreshToken(userId, session.id);
    const hashRefreshToken = await crypt.hash(refreshToken);

    await sessionModel.updateSessionById({
        id: session.id,
        data: { refreshToken: hashRefreshToken },
    });

    return { accessToken, refreshToken };
}

export async function updateSession(
    sessionId: string,
    oldRefreshToken: string,
): Promise<{ accessToken: string; refreshToken: string } | null> {
    const session = await getSessionById(sessionId);

    if (!session) return null;

    const isValid = await crypt.compare(oldRefreshToken, session.refreshToken);

    if (!isValid) return null;

    const accessToken = generateAccessToken(session.userId, session.id);
    const refreshToken = generateRefreshToken(session.userId, session.id);
    const hashRefreshToken = await crypt.hash(refreshToken);

    await sessionModel.updateSessionById({
        id: sessionId,
        data: { refreshToken: hashRefreshToken },
    });

    return { accessToken, refreshToken };
}

export async function deleteSession(sessionId: string) {
    await sessionModel.deleteSessionById(sessionId);
}
