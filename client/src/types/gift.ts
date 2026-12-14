export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AUD' | 'CAD' | 'JPY';
export type ExecutionMethod = 'MAKE' | 'BUY' | 'EXPERIENCE';

export interface RecipientInput {
  recipientName: string;
  relationship: string;
  occasion: string;
  budget: number;
  currency: SupportedCurrency;
  interests: string[];
  needs: string;
  emotionalImpact: string;
  additionalContext: string;
}

export interface DiyDetails {
  summary: string;
  steps: string[];
  estimatedMaterialCost?: number | null;
}

export interface GiftRecommendation {
  id: string;
  title: string;
  description: string;
  giftCategory: string;
  estimatedCost: number;
  currency: SupportedCurrency;
  whyItFits: string;
  personalization: string;
  emotionalImpact: string;
  executionMethod: ExecutionMethod;
  diyDetails?: DiyDetails | null;
  materials?: string[] | null;
  difficulty?: 'Easy' | 'Medium' | 'Challenging' | null;
  estimatedTime?: string | null;
  tutorialSearchQuery: string;
  shoppingSearchQuery: string;
  experienceSearchQuery: string;
}

export interface ElfArgument {
  elfName: 'Pip' | 'Jingle' | 'Noel';
  role: string;
  supportedGiftId: string;
  argument: string;
  catchphrase: string;
}

export interface SantaSelection {
  selectedGiftId: string;
  whyItFits: string;
  budgetAlignment: string;
  recipientMatch: string;
  emotionalResonance: string;
}

export interface TutorialResult {
  id: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string | null;
  url: string;
  source: 'youtube_api' | 'youtube_search_fallback';
  isVerified: boolean;
}

export interface ProductResult {
  id: string;
  title: string;
  price: string | null;
  merchant: string;
  imageUrl: string | null;
  url: string;
  source: 'search_api' | 'search_fallback';
  isVerified: boolean;
}

export interface ExperienceResult {
  id: string;
  title: string;
  snippet: string;
  location: string | null;
  url: string;
  source: 'search_api' | 'search_fallback';
  isVerified: boolean;
}

export interface ChecklistItem {
  item: string;
  checked: boolean;
}

export interface SavedGiftPlan {
  id: string;
  recipient: RecipientInput;
  recommendations: GiftRecommendation[];
  selection: SantaSelection | null;
  checklistData: ChecklistItem[];
  completedSteps: number[];
  createdAt: string;
  source: 'guest' | 'supabase';
}
