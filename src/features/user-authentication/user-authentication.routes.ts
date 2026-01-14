import { Router } from 'express';

import { authMiddleware } from '~/features/user-authentication/user-authentication.middleware';
import { asyncHandler } from '~/middleware/async-handler.js';

import * as controller from './user-authentication.controller.js';

const router = Router();

router.post('/login', asyncHandler(controller.login));
router.post('/register', asyncHandler(controller.register));
router.post('/refresh', asyncHandler(controller.refresh));
router.post('/logout', authMiddleware, asyncHandler(controller.logout));

export { router as userAuthenticationRoutes };
