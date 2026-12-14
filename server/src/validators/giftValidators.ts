import { z } from 'zod';

export const SupportedCurrencySchema = z.enum(['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY']);
export type SupportedCurrency = z.infer<typeof SupportedCurrencySchema>;

export const ExecutionMethodSchema = z.enum(['MAKE', 'BUY', 'EXPERIENCE']);
export type ExecutionMethod = z.infer<typeof ExecutionMethodSchema>;

export const RecipientInputSchema = z.object({
  recipientName: z.string().trim().min(1, 'Recipient name is required').max(100),
  relationship: z.string().trim().min(1, 'Relationship is required').max(100),
  occasion: z.string().trim().min(1, 'Occasion is required').max(100),
  budget: z.number().finite().positive('Budget must be greater than 0').max(10000000),
  currency: SupportedCurrencySchema.default('INR'),
  interests: z.array(z.string().trim().min(1).max(80)).min(1, 'Select or enter at least one interest').max(15),
  needs: z.string().trim().max(500).optional().default(''),
  emotionalImpact: z.string().trim().min(1, 'Desired emotional impact is required').max(300),
  additionalContext: z.string().trim().max(1000).optional().default(''),
});

export type RecipientInput = z.infer<typeof RecipientInputSchema>;

export const DiyDetailsSchema = z.object({
  summary: z.string().min(1),
  steps: z.array(z.string().min(1)).min(1),
  estimatedMaterialCost: z.number().nonnegative().nullable().optional(),
}).nullable().optional();

export const GiftRecommendationSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2).max(160),
  description: z.string().min(10).max(800),
  giftCategory: z.string().min(2).max(80),
  estimatedCost: z.number().nonnegative(),
  currency: SupportedCurrencySchema,
  whyItFits: z.string().min(10).max(600),
  personalization: z.string().min(5).max(500),
  emotionalImpact: z.string().min(5).max(400),
  executionMethod: ExecutionMethodSchema,
  diyDetails: DiyDetailsSchema,
  materials: z.array(z.string()).nullable().optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Challenging']).nullable().optional(),
  estimatedTime: z.string().nullable().optional(),
  tutorialSearchQuery: z.string().min(2).max(200),
  shoppingSearchQuery: z.string().min(2).max(200),
  experienceSearchQuery: z.string().min(2).max(200),
});

export type GiftRecommendation = z.infer<typeof GiftRecommendationSchema>;

export const GenerateGiftsResponseSchema = z.object({
  recommendations: z.array(GiftRecommendationSchema).length(3),
});

export const RegenerateGiftsRequestSchema = z.object({
  recipient: RecipientInputSchema,
  excludedTitles: z.array(z.string()).default([]),
});

export const ElfArgumentSchema = z.object({
  elfName: z.enum(['Pip', 'Jingle', 'Noel']),
  role: z.string(),
  supportedGiftId: z.string().min(1),
  argument: z.string().min(15).max(600),
  catchphrase: z.string().min(3).max(150),
});

export const ElfDebateResponseSchema = z.object({
  arguments: z.array(ElfArgumentSchema).length(3),
});

export const DebateRequestSchema = z.object({
  recipient: RecipientInputSchema,
  recommendations: z.array(GiftRecommendationSchema).length(3),
});

export const SelectGiftRequestSchema = z.object({
  recipient: RecipientInputSchema,
  recommendations: z.array(GiftRecommendationSchema).length(3),
  preferredGiftId: z.string().optional(),
});

export const SantaSelectionSchema = z.object({
  selectedGiftId: z.string().min(1),
  whyItFits: z.string().min(15).max(600),
  budgetAlignment: z.string().min(10).max(400),
  recipientMatch: z.string().min(10).max(400),
  emotionalResonance: z.string().min(10).max(400),
});

export type SantaSelection = z.infer<typeof SantaSelectionSchema>;

export const SaveGiftPlanSchema = z.object({
  recipient: RecipientInputSchema,
  recommendations: z.array(GiftRecommendationSchema).length(3),
  selection: SantaSelectionSchema.nullable().optional(),
  checklistData: z.array(z.object({
    item: z.string(),
    checked: z.boolean(),
  })).optional().default([]),
  completedSteps: z.array(z.number().int().nonnegative()).optional().default([]),
});

export const UpdateProgressSchema = z.object({
  checklistData: z.array(z.object({
    item: z.string(),
    checked: z.boolean(),
  })).optional(),
  completedSteps: z.array(z.number().int().nonnegative()).optional(),
});
