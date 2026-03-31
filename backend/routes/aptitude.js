import express from 'express';
import { supabase } from '../utils/supabase.js';

const router = express.Router();

// Static fallback companies
const STATIC_COMPANIES = [
  { id: 'tcs', name: 'TCS', logo: '🔵', description: 'Tata Consultancy Services', color: '#0052CC' },
  { id: 'infosys', name: 'Infosys', logo: '🟢', description: 'Infosys Limited', color: '#007CC3' },
  { id: 'wipro', name: 'Wipro', logo: '🟣', description: 'Wipro Technologies', color: '#6B2D8B' },
  { id: 'google', name: 'Google', logo: '🔴', description: 'Google LLC', color: '#EA4335' },
  { id: 'amazon', name: 'Amazon', logo: '🟠', description: 'Amazon Web Services', color: '#FF9900' },
  { id: 'microsoft', name: 'Microsoft', logo: '🪟', description: 'Microsoft Corporation', color: '#00A4EF' }
];

// GET /api/aptitude/companies
router.get('/companies', async (req, res) => {
  // 1. Try to fetch from Supabase
  const { data, error } = await supabase.from('companies').select('*');
  
  if (error || !data || data.length === 0) {
    return res.json({ companies: STATIC_COMPANIES });
  }

  res.json({ companies: data });
});

// GET /api/aptitude/questions?company=tcs&category=Quantitative
router.get('/questions', async (req, res) => {
  try {
    const { company, category } = req.query;

    let query = supabase.from('questions').select('*');

    if (company) query = query.ilike('company_id', company);
    if (category && category !== 'All') query = query.eq('category', category);

    const { data: questions, error } = await query.limit(20);

    // If no Supabase questions, return static sample data
    if (error || !questions || questions.length === 0) {
      return res.json({ questions: getStaticQuestions(company || 'tcs', category) });
    }

    res.json({ questions });
  } catch (err) {
    res.json({ questions: getStaticQuestions(req.query.company || 'tcs', req.query.category) });
  }
});

// POST /api/aptitude/submit-quiz
router.post('/submit-quiz', async (req, res) => {
  try {
    const { answers, questions, timeTaken, userId } = req.body;
    let score = 0;
    const results = questions.map((q, idx) => {
      const isCorrect = String(answers[idx]) === String(q.correctAnswer);
      if (isCorrect) score++;
      return { questionId: q.id || idx, isCorrect, selectedAnswer: answers[idx], correctAnswer: q.correctAnswer };
    });

    const percentage = Math.round((score / questions.length) * 100);

    // Track user progress in profiles if userId provided
    if (userId) {
       await supabase
        .from('profiles')
        .update({ 
           last_aptitude_score: percentage,
           total_quizzes_completed: supabase.rpc('increment') || 1 // hypothetical
        })
        .match({ id: userId });
    }

    res.json({ score, total: questions.length, percentage, timeTaken, results });
  } catch (err) {
    res.status(500).json({ error: 'Error submitting quiz', details: err.message });
  }
});

function getStaticQuestions(company, category) {
  const allQuestions = [
    { id: '1', company_id: company, category: 'Quantitative', question: 'A train travels 360 km in 4 hours. What is the speed of the train?', options: ['80 km/h', '90 km/h', '100 km/h', '75 km/h'], correctAnswer: 1, explanation: 'Speed = Distance/Time = 360/4 = 90 km/h', difficulty: 'Easy' },
    { id: '2', company_id: company, category: 'Quantitative', question: 'If 20% of a number is 50, what is the number?', options: ['200', '250', '300', '150'], correctAnswer: 1, explanation: '20% of x = 50 → x = 50/0.20 = 250', difficulty: 'Easy' },
    { id: '3', company_id: company, category: 'Quantitative', question: 'What is the compound interest on ₹10,000 at 10% per annum for 2 years?', options: ['₹2,000', '₹2,100', '₹1,900', '₹2,200'], correctAnswer: 1, explanation: 'CI = P(1+r)^t - P = 10000(1.1)^2 - 10000 = 12100-10000 = 2100', difficulty: 'Medium' },
    { id: '7', company_id: company, category: 'Logical', question: 'Find the missing number: 2, 6, 12, 20, 30, ?', options: ['40', '42', '44', '38'], correctAnswer: 1, explanation: 'Pattern: n(n+1). So 6×7=42', difficulty: 'Medium' },
    { id: '13', company_id: company, category: 'Verbal', question: 'Choose the synonym of BENEVOLENT:', options: ['Cruel', 'Kind', 'Selfish', 'Greedy'], correctAnswer: 1, explanation: 'Benevolent means well-meaning and kindly.', difficulty: 'Easy' }
  ];

  if (category && category !== 'All') return allQuestions.filter(q => q.category === category);
  return allQuestions;
}

export default router;
