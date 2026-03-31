import express from 'express';
import { startInterview, hrAnswer, completeInterview } from '../controllers/hrController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/start-interview', protect, startInterview);
router.post('/answer', protect, hrAnswer);
router.post('/complete', protect, completeInterview);

export default router;
