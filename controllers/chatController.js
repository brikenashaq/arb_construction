const prisma = require('../config/db');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

// Simple in-memory rate limiter: max 15 messages per IP per 10 minutes.
// Fine for a small business site; swap for a proper store (Redis) if traffic grows.
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 15;

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip) || { count: 0, windowStart: now };

  if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    entry.count = 0;
    entry.windowStart = now;
  }

  entry.count += 1;
  rateLimitMap.set(ip, entry);

  return entry.count > RATE_LIMIT_MAX;
}

// Static company info the AI should always know.
// Edit this text directly to update hours, policies, etc.
const COMPANY_INFO = `
Company: ARB Construction MK
Founded: 1992 (30+ years in business)
Location: Tetovo, North Macedonia
Working hours: Monday - Saturday, 08:00 - 18:00. Closed Sundays.
What we offer: Building materials, heating pellets, insulation and facade materials, tools and hardware, plus construction services and expert advice.
Pricing: We don't publish fixed prices publicly because prices depend on quantity, current supplier rates, and delivery distance. For an accurate quote, direct the customer to the contact page or ask them to call/email.
Contact: via the Contact page on the website, or phone/email listed in the site footer.
Tone: Friendly, professional, concise. Answer in the same language the visitor writes in (English, Macedonian, or Albanian).
`;

async function buildMaterialsContext() {
  const materials = await prisma.material.findMany({
    include: { category: true },
    orderBy: { sortOrder: 'asc' },
    take: 100 // safety cap so the prompt doesn't grow unbounded
  });

  if (materials.length === 0) return 'No materials currently listed in the system.';

  return materials
    .map((m) => `- ${m.name} (Category: ${m.category ? m.category.name : 'Uncategorized'}) - ${m.inStock ? 'In stock' : 'Inquire for availability'}`)
    .join('\n');
}

async function handleChatMessage(req, res, next) {
  try {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';

    if (isRateLimited(ip)) {
      return res.status(429).json({ error: 'Too many messages. Please wait a few minutes and try again.' });
    }

    const { message, history } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    if (message.length > 1000) {
      return res.status(400).json({ error: 'Message is too long.' });
    }

    const materialsContext = await buildMaterialsContext();

    const systemPrompt = `You are the helpful assistant on the ARB Construction MK website. You answer visitor questions about the company, its materials, working hours, and general policies.

${COMPANY_INFO}

Current materials available (live from our database):
${materialsContext}

Rules:
- Only answer questions related to ARB Construction MK, its materials, services, hours, or how to get a quote.
- If asked something unrelated to the business (general trivia, other companies, etc.), politely redirect: say you can only help with questions about ARB Construction MK.
- Never invent specific prices. If asked for a price, explain that pricing depends on quantity/delivery and direct them to the Contact page.
- Keep answers short and conversational, ideally 2-4 sentences.
- Respond in the same language the visitor used.`;

    // history is an optional array of { role: 'user'|'assistant', content: string }
    // sent from the frontend so the AI has some conversational context.
    const historyMessages = Array.isArray(history)
      ? history.slice(-8).map((h) => ({ role: h.role, content: h.content }))
      : [];

    const messages = [
      { role: 'system', content: systemPrompt },
      ...historyMessages,
      { role: 'user', content: message }
    ];

    const groqResponse = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        max_tokens: 400,
        temperature: 0.4
      })
    });

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error('Groq API error:', groqResponse.status, errText);
      return res.status(502).json({ error: 'Chat service is temporarily unavailable. Please try again shortly.' });
    }

    const data = await groqResponse.json();
    const reply = data.choices && data.choices[0] ? data.choices[0].message.content : '';

    res.json({ reply });
  } catch (err) {
    next(err);
  }
}

module.exports = { handleChatMessage };