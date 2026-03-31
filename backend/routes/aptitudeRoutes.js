import express from 'express';
import { getCompanies, getQuestions, submitQuiz } from '../controllers/aptitudeController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/companies', protect, getCompanies);
router.get('/questions', protect, getQuestions);
router.post('/submit-quiz', protect, submitQuiz);

export default router;
