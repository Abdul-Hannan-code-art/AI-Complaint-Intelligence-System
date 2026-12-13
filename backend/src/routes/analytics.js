import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { getAnalyticsSummary } from '../controllers/analyticsController.js';

const router = Router();

router.get('/summary', requireAuth, requireAdmin, getAnalyticsSummary);

export default router;
