import { Router } from 'express';
import {
  handleDiscoverExperiences,
  handleDiscoverProducts,
  handleDiscoverTutorials,
  handleElfDebate,
  handleGenerateGifts,
  handleRegenerateGifts,
  handleSantaSelect,
} from '../controllers/giftController.js';
import {
  handleDeleteGiftPlan,
  handleGetGiftPlan,
  handleListGiftPlans,
  handleSaveGiftPlan,
  handleUpdateProgress,
} from '../controllers/persistenceController.js';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimit.js';

export const giftRouter = Router();

// AI & Discovery endpoints
giftRouter.post('/generate', aiRateLimiter, handleGenerateGifts);
giftRouter.post('/regenerate', aiRateLimiter, handleRegenerateGifts);
giftRouter.post('/debate', aiRateLimiter, handleElfDebate);
giftRouter.post('/select', aiRateLimiter, handleSantaSelect);
giftRouter.post('/tutorials', handleDiscoverTutorials);
giftRouter.post('/products', handleDiscoverProducts);
giftRouter.post('/experiences', handleDiscoverExperiences);

// Authenticated Persistence endpoints
giftRouter.post('/save', requireAuth, handleSaveGiftPlan);
giftRouter.get('/', requireAuth, handleListGiftPlans);
giftRouter.get('/:id', requireAuth, handleGetGiftPlan);
giftRouter.patch('/:id/progress', requireAuth, handleUpdateProgress);
giftRouter.delete('/:id', requireAuth, handleDeleteGiftPlan);
