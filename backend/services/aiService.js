import { GoogleGenAI } from '@google/genai';

const genai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

export const generateGDResponse = async (topic, userMessage, bots) => {
  if (!genai) {
    // Return mock response if no api key
    const dummyReplies = {};
    bots.forEach(bot => {
      dummyReplies[bot] = `[Mock] I am the ${bot}. Based on "${userMessage}", my perspective on "${topic}" is that we should consider multiple angles.`;
    });
    return dummyReplies;
  }

  try {
    // Generate actual prompt
    const prompt = `You are simulating a Group Discussion. The topic is "${topic}". 
The user just said: "${userMessage}".
The bots present in the discussion are: ${bots.join(', ')}.
For each bot, generate a brief response (1-2 sentences) in character:
- Host Bot: Moderate the discussion.
- Support Bot: Support the user's opinion.
- Oppose Bot: Challenge user arguments.
- Neutral Bot: Balanced reasoning.
Return it as a JSON object where the keys are the bot names (e.g. "support", "oppose") and the values are their messages.`;

    const response = await genai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    return JSON.parse(response.text());
  } catch (err) {
    console.error('AI Error:', err);
    const errorReplies = {};
    bots.forEach(bot => errorReplies[bot] = `System error generating response for ${bot}`);
    return errorReplies;
  }
};

export const evaluateGDSession = async (topic, log) => {
  if (!genai) {
    return {
      overallScore: 7,
      confidence: 8,
      clarity: 7,
      grammar: 8,
      argumentStrength: 6,
      strengths: ["Good points raised", "Clear expression"],
      weaknesses: ["Could use more data to back claims"],
      feedback: "Solid performance, but ensure you address the oppose bot directly."
    };
  }
  
  try {
      const prompt = `You are a Group Discussion Evaluator. 
The topic was: "${topic}".
Conversation Log: ${JSON.stringify(log)}
Evaluate the user's performance on Confidence, Clarity, Grammar, and Argument strength.
Return JSON with { "overallScore": number, "confidence": number, "clarity": number, "grammar": number, "argumentStrength": number, "strengths": ["...", "..."], "weaknesses": ["...", "..."], "feedback": "Detailed overall feedback..." }. Scores are out of 10.`;

      const response = await genai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: { responseMimeType: "application/json" }
      });
      return JSON.parse(response.text());
  } catch(err) {
      console.error(err);
      return { overallScore: 5, confidence: 5, clarity: 5, grammar: 5, argumentStrength: 5, strengths: [], weaknesses: [], feedback: "Evaluation failed" };
  }
};

export const getNextHRQuestion = async (history) => {
   if (!genai) {
       const mockQ = history.length === 0 ? "Tell me about yourself." : "What are your greatest strengths and weaknesses?";
       return { question: mockQ };
   }
   
   try {
       const prompt = `You are an HR Interviewer. 
So far, the conversation is: ${JSON.stringify(history)}.
Generate the next appropriate follow-up question. If history is empty, ask 'Tell me about yourself'.
Return JSON { "question": "..." }`;
       const response = await genai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: "application/json" }
       });
       return JSON.parse(response.text());
   } catch (err) {
       console.error(err);
       return { question: "Could you elaborate on that?"};
   }
};

export const evaluateHRAnswer = async (question, answer, jobRole) => {
    if (!genai) {
       return { score: 8, feedback: "Good answer, hit the key points."};
   }
   
    try {
        const prompt = `You are an HR Interviewer hiring for the role of ${jobRole}. 
The question was: "${question}".
The user answered: "${answer}".
Evaluate the answer for Vocabulary, Grammar, Fluency, and Confidence. Provide suggestions for improvement.
Return JSON { "score": number, "feedback": "Detailed suggestions..." } score out of 10.`;
       const response = await genai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: "application/json" }
       });
       return JSON.parse(response.text());
   } catch (err) {
       console.error(err);
       return { score: 7, feedback: "Error evaluating response."};
   }
};
