import express from 'express';
import { getAnalyticsSummary, logSignEvent } from '../controllers/analyticsController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/summary', getAnalyticsSummary);
router.post('/events', logSignEvent);

export default router;
