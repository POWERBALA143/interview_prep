import express from 'express';
import { supabase } from '../utils/supabase.js';
import { callAI } from '../utils/aiHelper.js';
import { authMiddleware } from './auth.js';

const router = express.Router();

const GD_TOPICS = [
  'Is Artificial Intelligence replacing human jobs?',
  'Social media: A boon or a bane for society?',
  'Should college education be free?',
  'Work from home vs. office culture',
  'Climate change: Individual vs. corporate responsibility',
  'Digital payments replacing cash: Is India ready?',
  'Brain drain from developing countries: Problem or opportunity?',
  'Is online education as effective as traditional education?'
];

const getStaticBotResponse = (bot, userMessage) => {
  const responses = {
     support: ["Absolutely! That's an excellent point. I completely agree with your perspective.", "Well said! I support your argument.", "I couldn't agree more! Your insight highlights a critical aspect."],
     oppose: ["I respectfully disagree. Have you considered the long-term implications?", "I'd like to challenge that viewpoint. The data actually suggests a more complex picture.", "While you make some valid points, we must consider the potential risks."],
     neutral: ["Both sides have merit here. It's safe to say that the reality is likely in between.", "This is a nuanced topic. The positives are clear, but so are the negatives.", "An interesting perspective. However, different stakeholders may view this differently."],
     host: ["Thank you for sharing. Let's hear more perspectives on this.", "Great point! This brings up an important aspect. Let's explore this further.", "Noted. Let's keep the discussion focused and constructive."]
  };
  const list = responses[bot] || responses.neutral;
  return list[Math.floor(Math.random() * list.length)];
};

// POST /api/gd/start-gd
router.post('/start-gd', authMiddleware, async (req, res) => {
  try {
    const topic = req.body.topic || GD_TOPICS[Math.floor(Math.random() * GD_TOPICS.length)];

    // Create a new session in Supabase
    const { data, error } = await supabase
      .from('gd_sessions')
      .insert([{ user_id: req.user.id, topic, conversation_history: [] }])
      .select('id')
      .single();

    if (error) throw error;

    const hostMessage = `Welcome everyone! Today's Group Discussion topic is: **"${topic}"**. Share your opening thoughts!`;

    res.json({ sessionId: data.id, topic, hostMessage, availableTopics: GD_TOPICS });
  } catch (err) {
    res.status(500).json({ error: 'Error starting GD session', details: err.message });
  }
});

// POST /api/gd/gd-response
router.post('/gd-response', authMiddleware, async (req, res) => {
  try {
    const { sessionId, userMessage, topic } = req.body;

    const systemPrompts = {
      support: `Support the user's view on topic: "${topic}". 2-3 sentences max.`,
      oppose: `Politely oppose the user's point on topic: "${topic}". 2-3 sentences max.`,
      neutral: `A balanced view on topic: "${topic}" after user said: "${userMessage}".`,
      host: `Maintain flow: A brief moderating comment and invite more discussion.`
    };

    const botResponses = {};

    for (const [bot, prompt] of Object.entries(systemPrompts)) {
      try {
        const aiMessage = await callAI([
          { role: 'system', content: prompt },
          { role: 'user', content: userMessage }
        ]);
        botResponses[bot] = aiMessage;
      } catch (e) {
        botResponses[bot] = getStaticBotResponse(bot, userMessage);
      }
    }

    // Append to conversation log in Supabase
    if (sessionId) {
       await supabase.rpc('append_gd_message', { 
         session_id: sessionId, 
         messages: [
           { role: 'user', message: userMessage },
           ...Object.entries(botResponses).map(([role, message]) => ({ role, message }))
         ]
       });
    }

    res.json({ botResponses });
  } catch (err) {
    res.status(500).json({ error: 'Error processing GD response', details: err.message });
  }
});

// POST /api/gd/gd-evaluation
router.post('/gd-evaluation', authMiddleware, async (req, res) => {
  try {
    const { sessionId, conversationHistory, topic } = req.body;
    const userMessages = conversationHistory.filter(m => m.role === 'user').map(m => m.message).join('\n\n');

    let evaluation;
    try {
      const prompt = `Analyze the user's GD performance on "${topic}". Return JSON:
{ "confidence": 1-10, "clarity": 1-10, "grammar": 1-10, "argumentStrength": 1-10, "overallScore": 1-10, "strengths": [], "weaknesses": [], "feedback": "" }`;
      
      const aiResponse = await callAI([{ role: 'user', content: prompt + "\nContributions:\n" + userMessages }]);
      evaluation = JSON.parse(aiResponse.match(/\{[\s\S]*\}/)[0]);
    } catch (e) {
       evaluation = { confidence: 7, clarity: 7, grammar: 8, argumentStrength: 6, overallScore: 7, strengths: ['Good clarity'], weaknesses: ['A bit shy'], feedback: 'Keep it up!' };
    }

    if (sessionId) {
      await supabase
        .from('gd_sessions')
        .update({ evaluation, status: 'completed' })
        .match({ id: sessionId });
    }

    res.json({ evaluation });
  } catch (err) {
    res.status(500).json({ error: 'Error evaluating GD', details: err.message });
  }
});

// GET /api/gd/sessions
router.get('/sessions', authMiddleware, async (req, res) => {
  const { data, error } = await supabase
    .from('gd_sessions')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  res.json({ sessions: data || [] });
});

export default router;
