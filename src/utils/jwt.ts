import jwt from 'jsonwebtoken';

const accessSecret = process.env.JWT_ACCESS_SECRET!;
const refreshSecret = process.env.JWT_REFRESH_SECRET!;

export interface AccessTokenPayload {
    sub: string;
    sid: string;
    type: 'access';
}

export interface RefreshTokenPayload {
    sub: string;
    sid: string;
    type: 'refresh';
}

export function generateAccessToken(userId: string, sessionId: string): string {
    const payload: AccessTokenPayload = {
        sub: userId,
        sid: sessionId,
        type: 'access',
    };

    return jwt.sign(payload, accessSecret, {
        expiresIn: '3h',
    });
}

export function generateRefreshToken(userId: string, sessionId: string): string {
    const payload: RefreshTokenPayload = {
        sub: userId,
        sid: sessionId,
        type: 'refresh',
    };

    return jwt.sign(payload, refreshSecret, {
        expiresIn: '30d',
    });
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
    try {
        const payload = jwt.verify(token, accessSecret) as AccessTokenPayload;

        if (payload.type !== 'access') {
            return null;
        }

        return payload;
    } catch {
        return null;
    }
}

export function verifyRefreshToken(token: string): RefreshTokenPayload | null {
    try {
        const payload = jwt.verify(token, refreshSecret) as RefreshTokenPayload;

        if (payload.type !== 'refresh') {
            return null;
        }

        return payload;
    } catch {
        return null;
    }
}
