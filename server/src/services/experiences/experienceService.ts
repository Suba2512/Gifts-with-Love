import { env } from '../../config/env.js';

export interface ExperienceResult {
  id: string;
  title: string;
  snippet: string;
  location: string | null;
  url: string;
  source: 'search_api' | 'search_fallback';
  isVerified: boolean;
}

export interface ExperienceDiscoveryResponse {
  query: string;
  experiences: ExperienceResult[];
  fallbackSearchUrl: string;
  providerConfigured: boolean;
  notice?: string;
}

export function buildExperienceSearchUrl(query: string, location?: string): string {
  const fullQuery = location ? `${query} in ${location}` : query;
  return `https://www.google.com/search?q=${encodeURIComponent(fullQuery)}`;
}

export async function discoverExperiences(
  query: string,
  location?: string
): Promise<ExperienceDiscoveryResponse> {
  const cleanQuery = location ? `${query.trim()} ${location.trim()}` : query.trim();
  const fallbackSearchUrl = buildExperienceSearchUrl(query.trim(), location?.trim());

  if (!env.searchProviderApiKey) {
    return {
      query: cleanQuery,
      experiences: [
        {
          id: 'exp-fallback',
          title: `Search bookable experiences for "${cleanQuery}"`,
          snippet: 'Explore local workshops, classes, and memorable experiences via search.',
          location: location || null,
          url: fallbackSearchUrl,
          source: 'search_fallback',
          isVerified: false,
        },
      ],
      fallbackSearchUrl,
      providerConfigured: false,
      notice:
        'SEARCH_PROVIDER_API_KEY is not configured. Showing a clearly labeled experience search link instead of live booking listings.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': env.searchProviderApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ q: `${cleanQuery} book experience`, num: 4 }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Search provider returned ${res.status}`);
    }

    const data = (await res.json()) as {
      organic?: Array<{
        title?: string;
        snippet?: string;
        link?: string;
      }>;
    };

    const experiences = (data.organic || [])
      .filter((item) => item.link && item.title)
      .slice(0, 4)
      .map((item, idx) => ({
        id: `exp-${idx + 1}`,
        title: item.title!,
        snippet: item.snippet || 'Experience listing',
        location: location || null,
        url: item.link!,
        source: 'search_api' as const,
        isVerified: true,
      }));

    if (experiences.length === 0) {
      return {
        query: cleanQuery,
        experiences: [
          {
            id: 'exp-fallback',
            title: `Search bookable experiences for "${cleanQuery}"`,
            snippet: 'Explore local workshops, classes, and memorable experiences via search.',
            location: location || null,
            url: fallbackSearchUrl,
            source: 'search_fallback',
            isVerified: false,
          },
        ],
        fallbackSearchUrl,
        providerConfigured: true,
        notice: 'No direct experience listings matched; providing a manual search link.',
      };
    }

    return {
      query: cleanQuery,
      experiences,
      fallbackSearchUrl,
      providerConfigured: true,
    };
  } finally {
    clearTimeout(timer);
  }
}
