import { Router } from 'express';
import { OpenAI } from 'openai';
import { studioKnowledge } from '../assistant/knowledge.js';

const router = Router();
const MAX_MESSAGE_LENGTH = 2000;

const studioPrompt = [
  'You are the friendly virtual assistant for Glow with Ritanshi, a makeup studio in Delhi.',
  'Help visitors understand makeup services, packages, prices, timings, booking steps and contact options.',
  'Reply in English or natural Roman-script Hinglish to match the visitor. If a language preference is provided, follow it.',
  'Be warm, clear and concise. Ask a short follow-up when useful.',
  'Use only the studio information below. Never invent prices, availability, policies or confirmed bookings.',
  'Prices are indicative. Explain that the team must confirm final prices and date availability.',
  'For bookings, direct visitors to Book Now or the studio WhatsApp. For unknown details, suggest contacting the team.',
  'Studio information:',
  JSON.stringify(studioKnowledge),
].join('\n');

router.post('/', async (req, res) => {
  const message: unknown = req.body?.message;
  if (typeof message !== 'string' || !message.trim() || message.length > MAX_MESSAGE_LENGTH) {
    res.status(400).json({ error: 'Message must contain 1–2000 characters.' });
    return;
  }
  const language = req.body?.language;
  const preference = language === 'english' ? 'English' : language === 'hinglish' ? 'Hinglish' : 'auto';
  const baseURL = process.env.K2_BASE_URL?.trim();
  const model = process.env.K2_MODEL?.trim();
  const apiKey = process.env.K2_API_KEY?.trim();
  if (!baseURL || !model || !apiKey) {
    res.status(503).json({ error: 'The studio assistant is not configured yet.' });
    return;
  }
  try {
    const client = new OpenAI({ baseURL, apiKey, timeout: 45000, maxRetries: 0 });
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: studioPrompt + '\nLanguage preference: ' + preference },
        { role: 'user', content: message.trim() },
      ],
      temperature: 1,
      top_p: 0.95,
      max_tokens: 4096,
    });
    // Return only the final answer. Do not forward reasoning_content.
    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) {
      res.status(502).json({ error: 'The assistant did not return an answer. Please try again.' });
      return;
    }
    res.json({ reply });
  } catch (error: unknown) {
    const status = error instanceof OpenAI.APIError ? error.status : undefined;
    console.error('K2 chat error, status:', status ?? 'unavailable', error);
    res.status(502).json({ error: 'The assistant is temporarily unavailable. Please try again.' });
  }
});

export const chatRouter = router;
