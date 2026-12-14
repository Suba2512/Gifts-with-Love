import type {
  ElfArgument,
  ExperienceResult,
  GiftRecommendation,
  ProductResult,
  RecipientInput,
  SantaSelection,
  TutorialResult,
} from '../types/gift';
import { supabase } from './supabaseClient';

const API_BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      headers.Authorization = `Bearer ${data.session.access_token}`;
    }
  }
  return headers;
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      data.error || `Request failed with status ${res.status}`,
      res.status,
      data.code
    );
  }
  return data as T;
}

export async function generateGifts(recipient: RecipientInput): Promise<GiftRecommendation[]> {
  const data = await requestJson<{ recommendations: GiftRecommendation[] }>('/api/gifts/generate', {
    method: 'POST',
    body: JSON.stringify(recipient),
  });
  return data.recommendations;
}

export async function regenerateGifts(
  recipient: RecipientInput,
  excludedTitles: string[]
): Promise<GiftRecommendation[]> {
  const data = await requestJson<{ recommendations: GiftRecommendation[] }>('/api/gifts/regenerate', {
    method: 'POST',
    body: JSON.stringify({ recipient, excludedTitles }),
  });
  return data.recommendations;
}

export async function fetchElfDebate(
  recipient: RecipientInput,
  recommendations: GiftRecommendation[]
): Promise<ElfArgument[]> {
  const data = await requestJson<{ arguments: ElfArgument[] }>('/api/gifts/debate', {
    method: 'POST',
    body: JSON.stringify({ recipient, recommendations }),
  });
  return data.arguments;
}

export async function fetchSantaSelection(
  recipient: RecipientInput,
  recommendations: GiftRecommendation[],
  preferredGiftId?: string
): Promise<SantaSelection> {
  const data = await requestJson<{ selection: SantaSelection }>('/api/gifts/select', {
    method: 'POST',
    body: JSON.stringify({ recipient, recommendations, preferredGiftId }),
  });
  return data.selection;
}

export async function discoverTutorialsApi(recommendation: GiftRecommendation): Promise<{
  tutorials: TutorialResult[];
  fallbackSearchUrl: string;
  notice?: string;
}> {
  return requestJson('/api/gifts/tutorials', {
    method: 'POST',
    body: JSON.stringify({ recommendation }),
  });
}

export async function discoverProductsApi(recommendation: GiftRecommendation): Promise<{
  products: ProductResult[];
  fallbackSearchUrl: string;
  notice?: string;
}> {
  return requestJson('/api/gifts/products', {
    method: 'POST',
    body: JSON.stringify({ recommendation }),
  });
}

export async function discoverExperiencesApi(
  recommendation: GiftRecommendation,
  location?: string
): Promise<{
  experiences: ExperienceResult[];
  fallbackSearchUrl: string;
  notice?: string;
}> {
  return requestJson('/api/gifts/experiences', {
    method: 'POST',
    body: JSON.stringify({ recommendation, location }),
  });
}
