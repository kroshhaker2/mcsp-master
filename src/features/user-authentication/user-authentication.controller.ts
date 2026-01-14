import type { Request, Response } from 'express';
import { z } from 'zod';

import { createUser, getUserByEmail } from '~/features/user/user.model.js';
import * as services from '~/features/user-authentication/user-authentication.services.js';
import { validateBody } from '~/middleware/validate.js';
import * as crypt from '~/utils/crypt.js';
import { verifyRefreshToken } from '~/utils/jwt';

const loginRequestSchema = z.object({
    email: z.email(),
    password: z.string(),
});

const registerRequestSchema = z.object({
    email: z.email(),
    password: z
        .string()
        .min(8)
        .regex(/[A-Za-z]/, 'Password must contain a letter')
        .regex(/\d/, 'Password must contain a digit'),
});

export async function login(req: Request, res: Response) {
    const body = await validateBody(loginRequestSchema, req, res);

    const user = await getUserByEmail(body.email);

    if (!user) {
        res.status(401).json({ message: 'Invalid credentials' });
        return;
    }

    const isValidPassword = await crypt.compare(body.password, user.hashedPassword);

    if (!isValidPassword) {
        res.status(401).json({ message: 'Invalid credentials' });
        return;
    }

    const token = await services.createSession(user.id);

    services.setAccessTokenCookie(res, token.accessToken);
    services.setRefreshTokenCookie(res, token.refreshToken);

    res.status(200).json({ message: 'Logged in successfully' });
}

export async function register(req: Request, res: Response) {
    const body = await validateBody(registerRequestSchema, req, res);

    let user = await getUserByEmail(body.email);

    if (user) {
        res.status(409).json({ message: 'User already exists' });
        return;
    }

    const hashedPassword = await crypt.hash(body.password);

    user = await createUser({
        email: body.email,
        hashedPassword,
    });

    const token = await services.createSession(user.id);

    services.setAccessTokenCookie(res, token.accessToken);
    services.setRefreshTokenCookie(res, token.refreshToken);

    res.status(201).json({ message: 'User registered successfully' });
}

export async function refresh(req: Request, res: Response) {
    const token = req.cookies?.refresh_token;

    if (!token || typeof token !== 'string') {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }

    const payload = verifyRefreshToken(token);

    if (!payload) {
        res.status(401).json({ message: 'Invalid or expired token' });
        return;
    }

    const tokens = await services.updateSession(payload.sid, token);

    if (!tokens) {
        res.status(401).json({ message: 'Invalid or expired token' });
        return;
    }

    services.setAccessTokenCookie(res, tokens.accessToken);
    services.setRefreshTokenCookie(res, tokens.refreshToken);

    res.status(200).json({ message: 'Logged in successfully' });
}

export async function logout(req: Request, res: Response) {
    await services.deleteSession(req.user.sid);

    services.clearAccessTokenCookie(res);
    services.clearRefreshTokenCookie(res);

    res.status(200).json({ message: 'Logged out successfully' });
}
