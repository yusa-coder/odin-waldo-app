import { Router } from 'express';
import { startSession, getSession } from '../controllers/session.js';
import { validateClick } from '../controllers/validation.js';
import { submitScore, getLeaderboard } from '../controllers/leaderboard.js';
import { asyncWrap } from '../middleware/errorHandler.js';

const router = Router();

router.post('/sessions/start',        asyncWrap(startSession));
router.get('/sessions/:id',           asyncWrap(getSession));
router.post('/sessions/:id/validate', asyncWrap(validateClick));
router.post('/sessions/:id/complete', asyncWrap(submitScore));
router.get('/leaderboard',            asyncWrap(getLeaderboard));

export default router;