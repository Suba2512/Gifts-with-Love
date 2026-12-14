import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env, isGeminiConfigured, isSupabaseConfigured } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { giftRouter } from './routes/giftRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', apiRateLimiter);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      workshop: 'THE ELVES ARE AWAKE',
      geminiConfigured: isGeminiConfigured(),
      supabaseConfigured: isSupabaseConfigured(),
      youtubeConfigured: Boolean(env.youtubeApiKey),
      searchConfigured: Boolean(env.searchProviderApiKey),
    });
  });

  app.use('/api/gifts', giftRouter);

  app.use(errorHandler);
  return app;
}
