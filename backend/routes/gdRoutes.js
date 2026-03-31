import express from 'express';
import { startGD, gdResponse, gdEvaluation } from '../controllers/gdController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/start-gd', protect, startGD);
router.post('/gd-response', protect, gdResponse);
router.post('/gd-evaluation', protect, gdEvaluation);

export default router;
