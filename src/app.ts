import cookieParser from 'cookie-parser';
import type { Express } from 'express';
import express from 'express';

import { errorHandler } from '~/middleware/error-handler';

import { apiV1Router } from './routes.js';

export function buildApp(): Express {
    const app = express();

    app.use(express.json());

    app.use(cookieParser());

    app.use('/api/v1', apiV1Router);

    app.use(errorHandler);

    return app;
}
