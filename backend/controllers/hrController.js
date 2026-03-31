import { HRSession } from '../models/HRSession.js';
import { getNextHRQuestion, evaluateHRAnswer } from '../services/aiService.js';

export const startInterview = async (req, res) => {
  try {
    const session = await HRSession.create({
      user_id: req.user._id,
      questions_answers: []
    });

    // Get the first question
    const { question } = await getNextHRQuestion([]);
    
    res.json({ sessionId: session._id, questionIndex: 0, question, totalQuestions: 5 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const hrAnswer = async (req, res) => {
  try {
    const { sessionId, questionIndex, question, answer, jobRole } = req.body;
    const session = await HRSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Evaluate the answer
    const evaluation = await evaluateHRAnswer(question, answer, jobRole);
    
    // Append to conversation log
    session.questions_answers.push({
      question,
      answer,
      score: evaluation.score,
      feedback: evaluation.feedback
    });
    
    await session.save();

    // Get the next question
    const history = session.questions_answers.map(qa => `Q: ${qa.question} | A: ${qa.answer}`);
    const isComplete = questionIndex >= 4; // 5 questions total
    let nextQ = { question: '' };
    if (!isComplete) {
       nextQ = await getNextHRQuestion(history);
    }
    
    res.json({ 
      evaluation,
      nextQuestion: nextQ.question,
      nextIndex: questionIndex + 1,
      isComplete
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const completeInterview = async (req, res) => {
  try {
    const { sessionId, allAnswers, jobRole } = req.body;
    const session = await HRSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    
    let totalScore = 0;
    allAnswers.forEach(qa => totalScore += qa.score);
    const avgScore = totalScore / (allAnswers.length || 1);
    
    // Quick mock overall feedback if no complex AI summary is used, or write an actual prompt:
    session.overall_score = Math.round(avgScore);
    const overallFeedbackResult = {
      overallScore: session.overall_score,
      overallFeedback: "Good attempt. You covered the basic points well.",
      hiringRecommendation: session.overall_score >= 7 ? "Hire" : "Keep Preparing",
      suggestions: ["Use the STAR method more distinctly", "Provide more metric-driven impacts"]
    };
    
    session.overall_feedback = JSON.stringify(overallFeedbackResult);
    await session.save();

    res.json({ overallFeedback: overallFeedbackResult });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
