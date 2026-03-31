import express from 'express';
import { supabase } from '../utils/supabase.js';
import { callAI } from '../utils/aiHelper.js';
import { authMiddleware } from './auth.js';

const router = express.Router();

const HR_QUESTIONS = [
  'Tell me about yourself.',
  'What are your greatest strengths?',
  'What are your weaknesses?',
  'Why should we hire you?',
  'Where do you see yourself in 5 years?',
  'Why do you want to work at this company?',
  'Describe a challenging situation and how you handled it.',
  'What motivates you?',
  'How do you handle pressure or stressful situations?',
  'Do you have any questions for us?'
];

// POST /api/hr/start-interview
router.post('/start-interview', authMiddleware, async (req, res) => {
  try {
    const { jobRole = 'Software Engineer' } = req.body;

    const { data: session, error } = await supabase
      .from('hr_sessions')
      .insert([{ user_id: req.user.id, job_role: jobRole, answers: [] }])
      .select('id')
      .single();

    if (error) throw error;

    const firstQuestion = HR_QUESTIONS[0];
    res.json({
      sessionId: session.id,
      jobRole,
      question: firstQuestion,
      questionIndex: 0,
      totalQuestions: HR_QUESTIONS.length,
      greeting: `Hello! Welcome. I'm your AI interviewer. Role: ${jobRole}. Question #1:`
    });
  } catch (err) {
    res.status(500).json({ error: 'Error starting HR interview', details: err.message });
  }
});

// POST /api/hr/answer
router.post('/answer', authMiddleware, async (req, res) => {
  try {
    const { sessionId, questionIndex, question, answer, jobRole = 'Software Engineer' } = req.body;

    // Evaluate answer with AI
    let evaluation;
    try {
      const prompt = `Task: expert HR evaluation for role: ${jobRole}.
Question: "${question}"
Answer: "${answer}"

Return JSON: 
{ "score": 1-10, "vocabulary": 1-10, "grammar": 1-10, "fluency": 1-10, "confidence": 1-10, "feedback": "", "betterAnswer": "" }`;
      
      const aiResponse = await callAI([{ role: 'user', content: prompt }]);
      evaluation = JSON.parse(aiResponse.match(/\{[\s\S]*\}/)[0]);
    } catch (e) {
       evaluation = { score: 7, vocabulary: 7, grammar: 8, fluency: 7, confidence: 6, feedback: 'Good start!', betterAnswer: 'Try STAR method.' };
    }

    const nextIndex = questionIndex + 1;
    let nextQuestion = nextIndex < HR_QUESTIONS.length ? HR_QUESTIONS[nextIndex] : null;

    // Update in Supabase
    if (sessionId) {
      await supabase.rpc('append_hr_answer', { 
        session_id: sessionId, 
        answer_data: {
          question, 
          answer, 
          score: evaluation.score, 
          feedback: evaluation.feedback,
          metrics: {
            vocabulary: evaluation.vocabulary,
            grammar: evaluation.grammar,
            fluency: evaluation.fluency,
            confidence: evaluation.confidence
          }
        }
      });
    }

    res.json({ evaluation, nextQuestion, nextIndex, isComplete: nextIndex >= HR_QUESTIONS.length });
  } catch (err) {
    res.status(500).json({ error: 'Error processing answer', details: err.message });
  }
});

// POST /api/hr/complete
router.post('/complete', authMiddleware, async (req, res) => {
  try {
    const { sessionId, allAnswers, jobRole } = req.body;

    let overallFeedback;
    try {
      const allText = allAnswers.map((a, i) => `Q${i+1}: ${a.question}\nA: ${a.answer}`).join('\n\n');
      const prompt = `Expert HR feedback for all answers in ${jobRole} interview:
${allText}

Return JSON:
{ "overallScore": 1-10, "overallFeedback": "", "suggestions": [], "hiringRecommendation": "Strong Hire / Hire / Maybe / No Hire" }`;

      const aiResponse = await callAI([{ role: 'user', content: prompt }]);
      overallFeedback = JSON.parse(aiResponse.match(/\{[\s\S]*\}/)[0]);
    } catch (e) {
      overallFeedback = { overallScore: 7, overallFeedback: 'Overall good performance.', suggestions: ['Focus on metrics'], hiringRecommendation: 'Maybe' };
    }

    if (sessionId) {
      await supabase
        .from('hr_sessions')
        .update({ 
           overall_score: overallFeedback.overallScore, 
           overall_feedback: overallFeedback.overallFeedback, 
           suggestions: overallFeedback.suggestions,
           hiring_recommendation: overallFeedback.hiringRecommendation,
           status: 'completed' 
        })
        .match({ id: sessionId });
    }

    res.json({ overallFeedback });
  } catch (err) {
    res.status(500).json({ error: 'Error completing interview', details: err.message });
  }
});

// GET /api/hr/sessions
router.get('/sessions', authMiddleware, async (req, res) => {
  const { data, error } = await supabase
    .from('hr_sessions')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  res.json({ sessions: data || [] });
});

export default router;
