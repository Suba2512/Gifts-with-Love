import { describe, expect, it } from 'vitest';
import {
  RecipientInputSchema,
  GiftRecommendationSchema,
} from '../../src/validators/giftValidators.js';
import { buildYouTubeSearchUrl } from '../../src/services/tutorials/tutorialService.js';
import { buildGoogleShoppingSearchUrl } from '../../src/services/products/productService.js';
import { buildExperienceSearchUrl } from '../../src/services/experiences/experienceService.js';

describe('Gift Validators & Discovery URLs', () => {
  it('validates a valid recipient input with default INR currency', () => {
    const parsed = RecipientInputSchema.parse({
      recipientName: 'Aarav',
      relationship: 'Best Friend',
      occasion: 'Christmas',
      budget: 2500,
      interests: ['Attack on Titan', 'Coffee'],
      emotionalImpact: 'Deeply seen & understood',
    });

    expect(parsed.currency).toBe('INR');
    expect(parsed.budget).toBe(2500);
    expect(parsed.interests).toHaveLength(2);
  });

  it('rejects non-positive budget and empty interests', () => {
    const result = RecipientInputSchema.safeParse({
      recipientName: 'Aarav',
      relationship: 'Friend',
      occasion: 'Christmas',
      budget: -100,
      interests: [],
      emotionalImpact: 'Happy',
    });
    expect(result.success).toBe(false);
  });

  it('validates a complete GiftRecommendation object', () => {
    const rec = GiftRecommendationSchema.parse({
      id: 'gift-1',
      title: 'Mikasa-Inspired Red Knit Scarf',
      description: 'A warm hand-knitted crimson scarf inspired by Attack on Titan.',
      giftCategory: 'Handmade Apparel',
      estimatedCost: 1200,
      currency: 'INR',
      whyItFits: 'Combines their love for Attack on Titan with winter warmth.',
      personalization: 'Embroider their initials discreetly on the hem.',
      emotionalImpact: 'Makes them feel deeply understood.',
      executionMethod: 'MAKE',
      diyDetails: {
        summary: 'Knit using chunky crimson yarn.',
        steps: ['Cast on 32 stitches', 'Knit garter stitch until 60 inches'],
        estimatedMaterialCost: 900,
      },
      materials: ['Crimson wool yarn', '8mm knitting needles'],
      difficulty: 'Easy',
      estimatedTime: '4 hours',
      tutorialSearchQuery: 'beginner chunky knit scarf tutorial',
      shoppingSearchQuery: 'crimson knit winter scarf',
      experienceSearchQuery: 'knitting workshop near me',
    });

    expect(rec.executionMethod).toBe('MAKE');
  });

  it('builds safe encoded search fallback URLs', () => {
    expect(buildYouTubeSearchUrl('knit scarf')).toBe(
      'https://www.youtube.com/results?search_query=knit%20scarf'
    );
    expect(buildGoogleShoppingSearchUrl('red scarf')).toBe(
      'https://www.google.com/search?tbm=shop&q=red%20scarf'
    );
    expect(buildExperienceSearchUrl('pottery class', 'Bengaluru')).toBe(
      'https://www.google.com/search?q=pottery%20class%20in%20Bengaluru'
    );
  });
});
