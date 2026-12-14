import { expect, test } from '@playwright/test';

const MOCK_RECS = [
  {
    id: 'gift-1',
    title: 'Mikasa-Inspired Red Knit Scarf',
    description: 'A warm hand-knitted crimson scarf inspired by Attack on Titan.',
    giftCategory: 'Handmade Apparel',
    estimatedCost: 1200,
    currency: 'INR',
    whyItFits: 'Combines their love for Attack on Titan with winter warmth.',
    personalization: 'Embroider their initials on the hem.',
    emotionalImpact: 'Deeply seen & understood',
    executionMethod: 'MAKE',
    diyDetails: {
      summary: 'Knit with chunky crimson wool.',
      steps: ['Cast on 32 stitches', 'Knit garter stitch'],
      estimatedMaterialCost: 900,
    },
    materials: ['Crimson wool yarn', '8mm knitting needles'],
    difficulty: 'Easy',
    estimatedTime: '4 hours',
    tutorialSearchQuery: 'chunky knit scarf tutorial',
    shoppingSearchQuery: 'crimson wool scarf',
    experienceSearchQuery: 'knitting workshop',
  },
  {
    id: 'gift-2',
    title: 'Pour-Over Ceramic Coffee Dripper',
    description: 'Artisanal stoneware pour-over set for slow mornings.',
    giftCategory: 'Kitchen & Coffee',
    estimatedCost: 1800,
    currency: 'INR',
    whyItFits: 'Elevates their daily coffee ritual.',
    personalization: 'Pair with single-origin beans.',
    emotionalImpact: 'Cozy & comforted',
    executionMethod: 'BUY',
    diyDetails: null,
    materials: null,
    difficulty: null,
    estimatedTime: null,
    tutorialSearchQuery: 'pour over coffee guide',
    shoppingSearchQuery: 'ceramic pour over coffee dripper',
    experienceSearchQuery: 'coffee cupping class',
  },
  {
    id: 'gift-3',
    title: 'Private Pottery Wheel Session',
    description: 'A 2-hour hands-on pottery wheel experience for two.',
    giftCategory: 'Creative Experience',
    estimatedCost: 2400,
    currency: 'INR',
    whyItFits: 'Creates a lasting memory together.',
    personalization: 'Glaze a mug for each other.',
    emotionalImpact: 'Excited & adventurous',
    executionMethod: 'EXPERIENCE',
    diyDetails: null,
    materials: null,
    difficulty: null,
    estimatedTime: null,
    tutorialSearchQuery: 'beginner pottery wheel',
    shoppingSearchQuery: 'pottery starter kit',
    experienceSearchQuery: 'pottery wheel workshop',
  },
];

test.describe("Santa's Workshop E2E", () => {
  test('complete gift discovery, debate, selection, workshop, and guest save flow', async ({ page }) => {
    await page.route('**/api/gifts/generate', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ recommendations: MOCK_RECS }) })
    );
    await page.route('**/api/gifts/debate', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          arguments: [
            { elfName: 'Pip', role: 'The Creative Elf', supportedGiftId: 'gift-1', argument: 'Handmade scarves carry warmth.', catchphrase: 'Made by hand, felt by heart!' },
            { elfName: 'Jingle', role: 'The Practical Elf', supportedGiftId: 'gift-2', argument: 'Used every morning!', catchphrase: 'Practicality is magic!' },
            { elfName: 'Noel', role: 'The Dreamer', supportedGiftId: 'gift-3', argument: 'Memories last forever.', catchphrase: 'Adventure awaits!' },
          ],
        }),
      })
    );
    await page.route('**/api/gifts/select', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          selection: {
            selectedGiftId: 'gift-1',
            whyItFits: 'It blends their favorite anime with warmth.',
            budgetAlignment: 'Well within 2500 INR.',
            recipientMatch: 'Thoughtful and personal.',
            emotionalResonance: 'Makes them feel deeply seen.',
          },
        }),
      })
    );

    await page.goto('/');
    await expect(page.getByText(/Some gifts are bought/i)).toBeVisible();

    await page.getByRole('button', { name: /Find Their Christmas Magic/i }).click();
    await page.getByLabel(/Recipient’s Name/i).fill('Aarav');
    await page.getByLabel(/Your Relationship/i).fill('Best Friend');
    await page.getByRole('button', { name: /Next/i }).click();

    await page.getByRole('button', { name: 'Anime & Manga' }).click();
    await page.getByRole('button', { name: /Next/i }).click();

    await page.getByRole('button', { name: 'Deeply seen & understood' }).click();
    await page.getByRole('button', { name: /Consult Santa/i }).click();

    await expect(page.getByText('Mikasa-Inspired Red Knit Scarf')).toBeVisible();
    await expect(page.getByText(/Santa has made his choice/i)).toBeVisible();

    await page.getByRole('button', { name: /Save Gift Plan/i }).click();
    await expect(page.getByText(/Saved to Your Workshop/i)).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: /Saved \(1\)/i }).click();
    await expect(page.getByText('Aarav')).toBeVisible();
  });

  test('displays error when Gemini fails without showing fake recommendations', async ({ page }) => {
    await page.route('**/api/gifts/generate', (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Gemini AI is not configured.' }),
      })
    );

    await page.goto('/');
    await page.getByRole('button', { name: /Find Their Christmas Magic/i }).click();
    await page.getByLabel(/Recipient’s Name/i).fill('Maya');
    await page.getByLabel(/Your Relationship/i).fill('Sister');
    await page.getByRole('button', { name: /Next/i }).click();
    await page.getByRole('button', { name: 'Reading & Fiction' }).click();
    await page.getByRole('button', { name: /Next/i }).click();
    await page.getByRole('button', { name: 'Cozy & comforted' }).click();
    await page.getByRole('button', { name: /Consult Santa/i }).click();

    await expect(page.getByRole('alert')).toContainText(/Gemini AI is not configured/i);
    await expect(page.getByText(/Three Personalized Gift Ideas/i)).not.toBeVisible();
  });
});
