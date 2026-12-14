import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import {
  generateElfDebate,
  generateGiftRecommendations,
  generateSantaSelection,
} from '../services/gemini/geminiService.js';
import { discoverTutorials } from '../services/tutorials/tutorialService.js';
import { discoverProducts } from '../services/products/productService.js';
import { discoverExperiences } from '../services/experiences/experienceService.js';
import {
  DebateRequestSchema,
  GiftRecommendationSchema,
  RecipientInputSchema,
  RegenerateGiftsRequestSchema,
  SelectGiftRequestSchema,
} from '../validators/giftValidators.js';

export async function handleGenerateGifts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const recipient = RecipientInputSchema.parse(req.body);
    const recommendations = await generateGiftRecommendations(recipient);
    res.status(200).json({ recommendations });
  } catch (err) {
    next(err);
  }
}

export async function handleRegenerateGifts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { recipient, excludedTitles } = RegenerateGiftsRequestSchema.parse(req.body);
    const recommendations = await generateGiftRecommendations(recipient, excludedTitles);
    res.status(200).json({ recommendations });
  } catch (err) {
    next(err);
  }
}

export async function handleElfDebate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { recipient, recommendations } = DebateRequestSchema.parse(req.body);
    const argumentsList = await generateElfDebate(recipient, recommendations);
    res.status(200).json({ arguments: argumentsList });
  } catch (err) {
    next(err);
  }
}

export async function handleSantaSelect(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { recipient, recommendations, preferredGiftId } = SelectGiftRequestSchema.parse(req.body);
    const selection = await generateSantaSelection(recipient, recommendations, preferredGiftId);
    res.status(200).json({ selection });
  } catch (err) {
    next(err);
  }
}

export async function handleDiscoverTutorials(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bodySchema = z.object({
      recommendation: GiftRecommendationSchema.optional(),
      query: z.string().min(2).optional(),
    });
    const parsed = bodySchema.parse(req.body);
    const query = parsed.recommendation?.tutorialSearchQuery || parsed.query;
    if (!query) {
      res.status(400).json({ error: 'A recommendation or search query is required.' });
      return;
    }
    const result = await discoverTutorials(query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleDiscoverProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bodySchema = z.object({
      recommendation: GiftRecommendationSchema.optional(),
      query: z.string().min(2).optional(),
    });
    const parsed = bodySchema.parse(req.body);
    const query = parsed.recommendation?.shoppingSearchQuery || parsed.query;
    if (!query) {
      res.status(400).json({ error: 'A recommendation or search query is required.' });
      return;
    }
    const result = await discoverProducts(query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleDiscoverExperiences(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bodySchema = z.object({
      recommendation: GiftRecommendationSchema.optional(),
      query: z.string().min(2).optional(),
      location: z.string().max(120).optional(),
    });
    const parsed = bodySchema.parse(req.body);
    const query = parsed.recommendation?.experienceSearchQuery || parsed.query;
    if (!query) {
      res.status(400).json({ error: 'A recommendation or search query is required.' });
      return;
    }
    const result = await discoverExperiences(query, parsed.location);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
