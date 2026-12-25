import { GoogleGenAI } from '@google/genai';
import { CATEGORIES, SEASONS, FORMALITIES } from '@/constants';

export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }
  return new GoogleGenAI({ apiKey });
}

function parseGeminiJson<T>(raw: string): T | null {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  const candidate = start !== -1 && end > start ? cleaned.slice(start, end + 1) : cleaned;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    return null;
  }
}

export async function askGemini(prompt: string): Promise<string> {
  const response = await getClient().models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
  });
  return response.text || '';
}

export async function generateOutfitReasoning(
  selectedItems: { color: string; category: string }[],
  weather: string,
  calendarEvent: string
): Promise<string> {
  const prompt = `You are a friendly wardrobe stylist. Write one short, plain-language sentence explaining why these pieces work together today. Return ONLY JSON: {"reasoning": "..."}.\n\nItems: ${JSON.stringify(selectedItems)}\nWeather: ${weather}\nPlan: ${calendarEvent}`;

  try {
    const raw = await askGemini(prompt);
    const parsed = parseGeminiJson<{ reasoning?: string }>(raw);
    return parsed?.reasoning?.trim() || 'A balanced combo picked for today’s weather and wear history.';
  } catch (error) {
    console.error('generateOutfitReasoning fallback:', error);
    return 'A balanced combo picked from your closet for today’s weather.';
  }
}

function stripDataUrlPrefix(base64Image: string): string {
  const commaIndex = base64Image.indexOf(',');
  return base64Image.startsWith('data:') && commaIndex !== -1
    ? base64Image.slice(commaIndex + 1)
    : base64Image;
}

export interface GarmentTags {
  category: (typeof CATEGORIES)[number];
  color: string;
  season: (typeof SEASONS)[number];
  formality: (typeof FORMALITIES)[number];
}

export const DEFAULT_TAGS: GarmentTags = {
  category: 'Tops',
  color: '#4A1D6E',
  season: 'All Season',
  formality: 'Casual',
};

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function pickOne<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
  return typeof val === 'string' && (allowed as readonly string[]).includes(val)
    ? (val as T)
    : fallback;
}

export async function tagGarmentImage(
  base64Image: string,
  mimeType: string
): Promise<{ tags: GarmentTags; aiFailed: boolean }> {
  const prompt = `Look at this garment photo and return ONLY JSON: {"category": "${CATEGORIES.join('|')}", "color": "#RRGGBB dominant fabric hex", "season": "${SEASONS.join('|')}", "formality": "${FORMALITIES.join('|')}"}.`;

  try {
    const response = await getClient().models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { mimeType, data: stripDataUrlPrefix(base64Image) } },
            { text: prompt },
          ],
        },
      ],
    });

    const parsed = parseGeminiJson<Record<string, unknown>>(response.text || '');
    if (!parsed) {
      return { tags: DEFAULT_TAGS, aiFailed: true };
    }

    return {
      tags: {
        category: pickOne(parsed.category, CATEGORIES, DEFAULT_TAGS.category),
        color: typeof parsed.color === 'string' && HEX_COLOR.test(parsed.color)
          ? parsed.color
          : DEFAULT_TAGS.color,
        season: pickOne(parsed.season, SEASONS, DEFAULT_TAGS.season),
        formality: pickOne(parsed.formality, FORMALITIES, DEFAULT_TAGS.formality),
      },
      aiFailed: false,
    };
  } catch (error) {
    console.error('tagGarmentImage error:', error);
    return { tags: DEFAULT_TAGS, aiFailed: true };
  }
}
