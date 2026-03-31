import OpenAI from 'openai';
import 'dotenv/config';

let openaiClient = null;

function getOpenAIClient() {
  if (!openaiClient && process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

/**
 * Call AI with messages array. Falls back to static responses if no API key.
 * @param {Array} messages - Array of {role, content} objects
 * @param {string} model - OpenAI model to use
 * @returns {Promise<string>} - AI response text
 */
export async function callAI(messages, model = 'gpt-3.5-turbo') {
  const client = getOpenAIClient();
  if (!client) {
    throw new Error('No OpenAI API key configured');
  }

  const response = await client.chat.completions.create({
    model,
    messages,
    temperature: 0.7,
    max_tokens: 500
  });

  return response.choices[0].message.content;
}
