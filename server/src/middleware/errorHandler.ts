import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { GeminiConfigError, GeminiValidationError } from '../services/gemini/geminiService.js';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Invalid request data.',
      details: err.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  if (err instanceof GeminiConfigError) {
    res.status(503).json({
      error: 'Gemini AI is not configured. Please set GEMINI_API_KEY on the server.',
      code: 'GEMINI_NOT_CONFIGURED',
    });
    return;
  }

  if (err instanceof GeminiValidationError) {
    res.status(502).json({
      error: 'Santa’s workshop received an unexpected AI response. Please try again.',
      code: 'GEMINI_VALIDATION_FAILED',
    });
    return;
  }

  console.error('[Server Error]', err instanceof Error ? err.message : err);
  res.status(500).json({
    error: 'An unexpected error occurred in Santa’s Workshop.',
    code: 'INTERNAL_ERROR',
  });
}
