import { Router } from 'express';
import { studioKnowledge } from '../assistant/knowledge.js';

type Message = { role: 'user' | 'assistant'; content: string };
type Language = 'english' | 'hinglish' | 'auto';
const router = Router();

function guideReply(message: string, language: Language): string {
  const text = message.toLowerCase();
  const has = (...words: string[]) => words.some((word) => text.includes(word));
  const hindi = language === 'hinglish' || (language === 'auto' &&
    has('kya', 'kaise', 'kitna', 'kitne', 'hai', 'hain', 'mujhe', 'batao', 'chahiye', 'mein'));
  const say = (english: string, hinglish: string) => hindi ? hinglish : english;
  const studio = studioKnowledge.studio;
  if (has('address', 'location', 'located', 'where', 'pata', 'kahan', 'map'))
    return say('Our studio address is ' + studio.address + '.', 'Studio ka address ' + studio.address + ' hai.');
  if (has('contact', 'phone', 'call', 'whatsapp', 'email', 'instagram', 'number'))
    return say('Call or WhatsApp ' + studio.phone + ', or email ' + studio.email + '.',
      'Aap ' + studio.phone + ' par call ya WhatsApp kar sakte hain. Email ' + studio.email + ' bhi hai.');
  if (has('book', 'appointment', 'reserve', 'availability', 'available'))
    return say('Use Book Now to submit your preferred service, date and time. The team confirms availability after your request.',
      'Book Now se service, date aur time select karke request bhejiye. Team availability confirm karegi.');
  if (has('cancel', 'refund', 'deposit', 'policy'))
    return say(studioKnowledge.faqs.find((faq) => faq.question.toLowerCase().includes('cancellation'))?.answer ||
      'Please check the Cancellation Policy page.',
      'Cancellation ya date change ke liye advance notice chahiye. Deposit applicable ho toh non-refundable ho sakta hai. Cancellation Policy page par details hain.');
  if (has('hours', 'timing', 'open', 'closed', 'sunday', 'monday')) {
    const hours = studio.hours.map((item) => item.day + ' ' + item.hours).join('; ');
    return say('Studio hours are ' + hours + '.', 'Studio timings ' + hours + ' hain.');
  }
  if (has('package', 'bundle')) {
    const match = studioKnowledge.packages.find((item) =>
      text.includes(item.name.toLowerCase().replace(' package', '')));
    const packs = match ? [match] : studioKnowledge.packages;
    return packs.map((item) => item.name + ' — ' +
      (item.price === null ? 'Custom quote' : '₹' + item.price.toLocaleString('en-IN')) +
      '. ' + item.included.join(', ') + '.').join('\n\n') +
      say('\nPlease confirm final details with the team.', '\nFinal details team se confirm kar lijiye.');
  }
  const service = studioKnowledge.services.find((item) =>
    text.includes(item.category.toLowerCase()) ||
    (item.category === 'Styling' && (has('hairstyl') && item.name.toLowerCase().includes('hairstyl') ||
      has('draping') && item.name.toLowerCase().includes('draping'))));
  if (service) {
    const price = service.startingPrice === null ? 'Contact for price' : '₹' + service.startingPrice.toLocaleString('en-IN') + ' starting';
    return say(service.name + ': ' + service.description + ' Duration: ' + service.duration + '. ' + price + '.',
      service.name + ' mein ' + service.duration + ' lagte hain. Price: ' + price + '. Final details team se confirm kar lijiye.');
  }
  if (has('service', 'makeup', 'offer'))
    return say('We offer bridal, engagement, party, reception, HD and airbrush makeup, hairstyling, draping and photoshoot makeup. Which look are you planning?',
      'Bridal, engagement, party, reception, HD aur airbrush makeup ke saath hairstyling, draping aur photoshoot makeup bhi available hain. Aap kis occasion ke liye pooch rahe hain?');
  return say('I can help with services, packages, prices, timings, bookings and location. What would you like to know?',
    'Main services, packages, prices, timings, booking aur location mein help kar sakta hoon. Aap kya jaanna chahenge?');
}

router.post('/', async (req, res) => {
  const messages: unknown = req.body?.messages;
  const language: Language = ['english', 'hinglish', 'auto'].includes(req.body?.language) ? req.body.language : 'auto';
  if (!Array.isArray(messages) || !messages.length || messages.length > 12 ||
      !messages.every((m: Message) => m && ['user', 'assistant'].includes(m.role) &&
        typeof m.content === 'string' && m.content.length > 0 && m.content.length <= 2000) ||
      messages[messages.length - 1].role !== 'user') {
    res.status(400).json({ error: 'Please send a valid conversation.' });
    return;
  }
  const chat = messages as Message[];
  const fallback = () => res.json({ reply: guideReply(chat[chat.length - 1].content, language), mode: 'guide' });
  if (!process.env.OPENAI_API_KEY) { fallback(); return; }
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-6.3-astra',
        store: false,
        instructions: 'You are the friendly website assistant for the makeup studio. Answer in ' +
          (language === 'auto' ? 'the user language, using Roman-script Hinglish for Hindi' : language) +
          '. Be concise and helpful. Use only the studio facts provided. Never invent prices, availability, bookings or policies. Explain that booking requests need team confirmation. Direct clients to Book Now or the studio WhatsApp for confirmation. Studio reference data:\n' +
          JSON.stringify(studioKnowledge),
        input: chat,
        max_output_tokens: 450,
      }),
    });
    if (!response.ok) { fallback(); return; }
    const data = await response.json() as { output?: { content?: { type: string; text?: string }[] }[] };
    const answer = data.output?.flatMap((item) => item.content ?? [])
      .filter((part) => part.type === 'output_text').map((part) => part.text ?? '').join('\n').trim();
    if (!answer) { fallback(); return; }
    res.json({ reply: answer, mode: 'ai' });
  } catch {
    fallback();
  }
});

export const assistantRouter = router;
