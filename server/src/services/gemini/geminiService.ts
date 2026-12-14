import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env, isGeminiConfigured } from '../../config/env.js';
import {
  buildElfDebatePrompt,
  buildGiftGenerationPrompt,
  buildSantaSelectionPrompt,
} from '../../prompts/giftPrompts.js';
import {
  ElfDebateResponseSchema,
  GenerateGiftsResponseSchema,
  type GiftRecommendation,
  type RecipientInput,
  SantaSelectionSchema,
} from '../../validators/giftValidators.js';

export class GeminiConfigError extends Error {
  constructor(message = 'GEMINI_API_KEY is not configured on the server.') {
    super(message);
    this.name = 'GeminiConfigError';
  }
}

export class GeminiValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeminiValidationError';
  }
}

function getClient(): GoogleGenAI {
  if (!isGeminiConfigured()) {
    throw new GeminiConfigError();
  }
  return new GoogleGenAI({ apiKey: env.geminiApiKey });
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate);
}

async function generateValidatedJson<T>(
  prompt: string,
  schema: z.ZodType<T>,
  timeoutMs = 30000
): Promise<T> {
  const ai = getClient();

  const runOnce = async (activePrompt: string): Promise<string> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await ai.models.generateContent({
        model: env.geminiModel,
        contents: activePrompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.85,
          maxOutputTokens: 4096,
        },
      });
      const text = response.text;
      if (!text) {
        throw new Error('Empty response from Gemini.');
      }
      return text;
    } finally {
      clearTimeout(timer);
    }
  };

  let rawText = await runOnce(prompt);
  try {
    const parsed = extractJson(rawText);
    return schema.parse(parsed);
  } catch (firstErr) {
    // Controlled single repair retry
    const repairPrompt = `${prompt}\n\nYour previous output failed JSON/schema validation (${
      firstErr instanceof Error ? firstErr.message : 'invalid format'
    }). Return ONLY valid JSON strictly matching the schema.`;
    rawText = await runOnce(repairPrompt);
    try {
      const parsedRetry = extractJson(rawText);
      return schema.parse(parsedRetry);
    } catch (secondErr) {
      throw new GeminiValidationError(
        `Gemini response failed validation after retry: ${
          secondErr instanceof Error ? secondErr.message : 'unknown error'
        }`
      );
    }
  }
}

export async function generateGiftRecommendations(
  recipient: RecipientInput,
  excludedTitles: string[] = []
): Promise<GiftRecommendation[]> {
  const prompt = buildGiftGenerationPrompt(recipient, excludedTitles);
  const result = await generateValidatedJson(prompt, GenerateGiftsResponseSchema);

  // Ensure unique IDs and titles
  const seenTitles = new Set<string>();
  return result.recommendations.map((rec, idx) => {
    let title = rec.title;
    if (seenTitles.has(title.toLowerCase())) {
      title = `${title} (${idx + 1})`;
    }
    seenTitles.add(title.toLowerCase());
    return {
      ...rec,
      id: rec.id || `gift-${idx + 1}`,
      title,
    };
  });
}

export async function generateElfDebate(
  recipient: RecipientInput,
  recommendations: GiftRecommendation[]
) {
  const prompt = buildElfDebatePrompt(recipient, recommendations);
  const result = await generateValidatedJson(prompt, ElfDebateResponseSchema);
  const validIds = new Set(recommendations.map((r) => r.id));

  return result.arguments.map((arg, idx) => ({
    ...arg,
    supportedGiftId: validIds.has(arg.supportedGiftId)
      ? arg.supportedGiftId
      : recommendations[idx % recommendations.length].id,
  }));
}

export async function generateSantaSelection(
  recipient: RecipientInput,
  recommendations: GiftRecommendation[],
  preferredGiftId?: string
) {
  const prompt = buildSantaSelectionPrompt(recipient, recommendations, preferredGiftId);
  const result = await generateValidatedJson(prompt, SantaSelectionSchema);
  const validIds = new Set(recommendations.map((r) => r.id));

  if (!validIds.has(result.selectedGiftId)) {
    return {
      ...result,
      selectedGiftId: recommendations[0].id,
    };
  }
  return result;
}
