import { GDSession } from '../models/GDSession.js';
import { generateGDResponse, evaluateGDSession } from '../services/aiService.js';

export const startGD = async (req, res) => {
  try {
    const { topic } = req.body;
    const session = await GDSession.create({
      user_id: req.user._id,
      topic,
      conversation_log: [{
        speaker: 'Host Bot',
        message: `Welcome everyone to this Group Discussion. Today's topic is: "${topic}". User, please share your opening thoughts.`
      }]
    });
    
    res.json({ success: true, sessionId: session._id, hostMessage: session.conversation_log[0].message });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const gdResponse = async (req, res) => {
  try {
    const { sessionId, userMessage, topic } = req.body;
    const session = await GDSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    
    // add user message
    session.conversation_log.push({ speaker: 'User', message: userMessage });
    
    // Choose which bots will reply (e.g., support, oppose, neutral)
    const activeBots = ['support', 'oppose', 'neutral'];
    
    // generate replies in a map format `{ support: "...", oppose: "..." }`
    const botReplies = await generateGDResponse(session.topic, userMessage, activeBots);
    
    Object.entries(botReplies).forEach(([bot, msg]) => {
       session.conversation_log.push({ speaker: bot, message: msg });
    });
    
    await session.save();
    
    res.json({ botResponses: botReplies });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const gdEvaluation = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = await GDSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const evalResult = await evaluateGDSession(session.topic, session.conversation_log);
    
    session.score = evalResult.overallScore;
    session.feedback = {
      strengths: evalResult.strengths,
      weaknesses: evalResult.weaknesses,
      overall: evalResult.feedback
    };
    await session.save();
    
    res.json({ evaluation: evalResult });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
