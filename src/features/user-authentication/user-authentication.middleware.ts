import type { NextFunction, Request, Response } from 'express';

import { verifyAccessToken } from '~/utils/jwt.js';

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
        const token = req.cookies?.access_token;

        if (!token || typeof token !== 'string') {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }

        const payload = verifyAccessToken(token);

        if (!payload) {
            res.status(401).json({ message: 'Invalid or expired token' });
            return;
        }

        req.user = payload;
        next();
    } catch (error) {
        next(error);
    }
}
