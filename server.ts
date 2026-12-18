import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface VoiceAssistBody {
  transcript?: unknown;
  countries?: unknown;
  currentCountry?: unknown;
  currentDiet?: unknown;
  preferredLanguage?: unknown;
  pantryIngredients?: unknown;
}

const LANGUAGE_DIRECTIVES: Record<string, string> = {
  en: 'Reply in clear, friendly English.',
  hi: 'Reply in natural, friendly Hindi written in Devanagari script.',
  hinglish: 'Reply in natural, friendly Hinglish (conversational Hindi written in Latin/English script).',
  es: 'Reply in natural, friendly Spanish.',
  fr: 'Reply in natural, friendly French.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/voice-assist', async (req, res) => {
    const body = (req.body || {}) as VoiceAssistBody;
    const transcript = typeof body.transcript === 'string' ? body.transcript.trim() : '';

    if (!transcript) {
      res.status(400).json({ error: 'Please speak or type what you want to cook.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const countries = Array.isArray(body.countries)
      ? body.countries.filter((c): c is string => typeof c === 'string').slice(0, 40)
      : [];
    const currentCountry = typeof body.currentCountry === 'string' ? body.currentCountry : 'All';
    const currentDiet = typeof body.currentDiet === 'string' ? body.currentDiet : 'all';
    const preferredLanguage =
      typeof body.preferredLanguage === 'string' && body.preferredLanguage in LANGUAGE_DIRECTIVES
        ? body.preferredLanguage
        : 'en';
    const pantryList = Array.isArray(body.pantryIngredients)
      ? body.pantryIngredients.filter((p): p is string => typeof p === 'string').slice(0, 30)
      : [];

    const systemInstruction = [
      'You are the friendly culinary Voice Assistant for Recipe Cross, a global recipe app with 1,450+ Veg and Non-Veg recipes across 30 countries.',
      'Help the user choose a dish or filter recipes based on their spoken request (which may be in English, Hindi, Hinglish, Spanish, or French).',
      `${LANGUAGE_DIRECTIVES[preferredLanguage]} Keep replyText to 1-2 short spoken sentences.`,
      `Valid countries: All, ${countries.join(', ')}. Only return a country from this exact list or "All" or empty string if no country was requested.`,
      'Return dietaryFilter as "veg", "non-veg", "all", or empty string if unchanged.',
      'Return targetTab as "home", "recipes", "special", or empty string.',
      'Return 1 to 4 concise English searchKeywords (ingredients, dish styles, or flavors like "paneer", "pasta", "spicy", "soup", "biryani", "chicken", "eggplant") to match recipes.',
    ].join(' ');

    const userPrompt = JSON.stringify({
      userRequest: transcript.slice(0, 400),
      currentCountry,
      currentDiet,
      preferredLanguage,
      userPantry: pantryList,
    });

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              replyText: {
                type: 'string',
                description: 'Short, warm spoken recommendation in 1-2 sentences.',
              },
              country: {
                type: 'string',
                description: 'Matched country name or "All" or empty string.',
              },
              dietaryFilter: {
                type: 'string',
                description: 'One of "veg", "non-veg", "all", or empty string.',
              },
              targetTab: {
                type: 'string',
                description: 'One of "home", "recipes", "special", or empty string.',
              },
              specialOnly: {
                type: 'boolean',
                description: 'True if user asked for unique/special dishes.',
              },
              searchKeywords: {
                type: 'array',
                items: { type: 'string' },
                description: '1 to 4 English search keywords matching ingredients or dish names.',
              },
            },
            required: [
              'replyText',
              'country',
              'dietaryFilter',
              'targetTab',
              'specialOnly',
              'searchKeywords',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      console.error('Voice assistant Gemini error:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to reach Gemini voice assistant.';
      res.status(502).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use('/src/assets', express.static(path.resolve(distPath, 'src/assets')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Recipe Cross server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
