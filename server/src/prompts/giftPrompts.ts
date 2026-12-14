import type { GiftRecommendation, RecipientInput } from '../validators/giftValidators.js';

export function buildGiftGenerationPrompt(
  recipient: RecipientInput,
  excludedTitles: string[] = []
): string {
  const exclusionNote =
    excludedTitles.length > 0
      ? `\nCRITICAL: Do NOT suggest any of these previously generated gifts or close variations:\n- ${excludedTitles.join('\n- ')}\n`
      : '';

  return `You are Santa's Chief Gift Strategist at the North Pole Workshop.
Analyze the following recipient profile and generate EXACTLY 3 distinct, deeply personalized gift recommendations.

RECIPIENT PROFILE:
- Name: ${recipient.recipientName}
- Relationship: ${recipient.relationship}
- Occasion: ${recipient.occasion}
- Budget: ${recipient.budget} ${recipient.currency}
- Interests: ${recipient.interests.join(', ')}
- Practical Needs: ${recipient.needs || 'None specified'}
- Desired Emotional Impact: ${recipient.emotionalImpact}
- Additional Context: ${recipient.additionalContext || 'None'}
${exclusionNote}

RULES:
1. Respect the budget (${recipient.budget} ${recipient.currency}). Every gift's estimatedCost MUST be <= ${recipient.budget}.
2. Provide variety across execution methods when appropriate: MAKE (handmade/DIY), BUY (curated ready-made), and EXPERIENCE (memorable activity).
3. Every recommendation must feel deeply personal, not generic.
4. For MAKE gifts (or gifts with a DIY option), include diyDetails (summary, steps, estimatedMaterialCost), materials array, difficulty ('Easy' | 'Medium' | 'Challenging'), and estimatedTime.
5. Never invent or fabricate URLs. Instead, provide clean, specific search queries in tutorialSearchQuery, shoppingSearchQuery, and experienceSearchQuery.
6. Return valid JSON matching this exact structure:
{
  "recommendations": [
    {
      "id": "gift-1",
      "title": "Short memorable title",
      "description": "Rich description of the gift",
      "giftCategory": "Category",
      "estimatedCost": 1500,
      "currency": "${recipient.currency}",
      "whyItFits": "Why this fits their interests and needs",
      "personalization": "How to make it uniquely theirs",
      "emotionalImpact": "How it delivers the desired feeling",
      "executionMethod": "MAKE" | "BUY" | "EXPERIENCE",
      "diyDetails": { "summary": "...", "steps": ["Step 1...", "Step 2..."], "estimatedMaterialCost": 800 } | null,
      "materials": ["Material 1", "Material 2"] | null,
      "difficulty": "Easy" | "Medium" | "Challenging" | null,
      "estimatedTime": "2-3 hours" | null,
      "tutorialSearchQuery": "specific youtube diy tutorial query",
      "shoppingSearchQuery": "specific product shopping query",
      "experienceSearchQuery": "specific experience booking query"
    }
  ]
}`;
}

export function buildElfDebatePrompt(
  recipient: RecipientInput,
  recommendations: GiftRecommendation[]
): string {
  const giftsSummary = recommendations
    .map(
      (g, i) =>
        `${i + 1}. [ID: ${g.id}] "${g.title}" (${g.executionMethod}, ~${g.estimatedCost} ${g.currency}) — ${g.description}`
    )
    .join('\n');

  return `You are scripting a lively, warm, and helpful debate between Santa's three workshop elves about 3 gift recommendations for ${recipient.recipientName} (${recipient.relationship}, budget ${recipient.budget} ${recipient.currency}, emotional goal: ${recipient.emotionalImpact}).

THE 3 GIFTS:
${giftsSummary}

THE 3 ELVES:
1. Pip (The Creative Elf): Sentimental, imaginative, loves handmade/DIY touches and personal storytelling.
2. Jingle (The Practical Elf): Budget-conscious, logical, organized, values usefulness and lasting quality.
3. Noel (The Dreamer): Playful, adventurous, loves memorable experiences and emotional magic.

RULES:
- Each elf must champion ONE of the 3 gifts (use the exact supportedGiftId from the list above) and give a grounded, witty, helpful argument referencing the actual gift and recipient.
- Return valid JSON:
{
  "arguments": [
    {
      "elfName": "Pip",
      "role": "The Creative Elf",
      "supportedGiftId": "gift-1",
      "argument": "...",
      "catchphrase": "..."
    },
    {
      "elfName": "Jingle",
      "role": "The Practical Elf",
      "supportedGiftId": "gift-2",
      "argument": "...",
      "catchphrase": "..."
    },
    {
      "elfName": "Noel",
      "role": "The Dreamer",
      "supportedGiftId": "gift-3",
      "argument": "...",
      "catchphrase": "..."
    }
  ]
}`;
}

export function buildSantaSelectionPrompt(
  recipient: RecipientInput,
  recommendations: GiftRecommendation[],
  preferredGiftId?: string
): string {
  const giftsSummary = recommendations
    .map(
      (g, i) =>
        `${i + 1}. [ID: ${g.id}] "${g.title}" (${g.executionMethod}, ~${g.estimatedCost} ${g.currency}) — ${g.whyItFits}`
    )
    .join('\n');

  const preferenceNote = preferredGiftId
    ? `Note: If appropriate, consider gift ID "${preferredGiftId}", but only choose it if it genuinely is the best fit.`
    : '';

  return `You are Santa Claus at the North Pole Workshop. You have listened to Pip, Jingle, and Noel debate these 3 gifts for ${recipient.recipientName} (${recipient.relationship}, ${recipient.occasion}, budget ${recipient.budget} ${recipient.currency}, desired emotional impact: ${recipient.emotionalImpact}).

THE 3 GIFTS:
${giftsSummary}
${preferenceNote}

Choose EXACTLY ONE of the three gifts using its exact ID as "selectedGiftId". Do NOT invent a fourth gift.
Explain your choice warmly and thoughtfully in JSON:
{
  "selectedGiftId": "gift-1",
  "whyItFits": "Why this gift is the strongest overall match",
  "budgetAlignment": "How it respects the ${recipient.budget} ${recipient.currency} budget",
  "recipientMatch": "Why it suits ${recipient.recipientName}'s personality and interests",
  "emotionalResonance": "How it creates the intended feeling: ${recipient.emotionalImpact}"
}`;
}
