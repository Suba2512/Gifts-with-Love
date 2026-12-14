import { env } from '../../config/env.js';

export interface TutorialResult {
  id: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string | null;
  url: string;
  source: 'youtube_api' | 'youtube_search_fallback';
  isVerified: boolean;
}

export interface TutorialDiscoveryResponse {
  query: string;
  tutorials: TutorialResult[];
  fallbackSearchUrl: string;
  providerConfigured: boolean;
  notice?: string;
}

export function buildYouTubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export async function discoverTutorials(query: string): Promise<TutorialDiscoveryResponse> {
  const cleanQuery = query.trim();
  const fallbackSearchUrl = buildYouTubeSearchUrl(cleanQuery);

  if (!env.youtubeApiKey) {
    return {
      query: cleanQuery,
      tutorials: [
        {
          id: 'search-fallback',
          title: `Search YouTube tutorials for "${cleanQuery}"`,
          channelTitle: 'YouTube Search',
          thumbnailUrl: null,
          url: fallbackSearchUrl,
          source: 'youtube_search_fallback',
          isVerified: false,
        },
      ],
      fallbackSearchUrl,
      providerConfigured: false,
      notice:
        'YOUTUBE_API_KEY is not configured. Showing a clearly labeled YouTube search link instead of verified video results.',
    };
  }

  const endpoint = new URL('https://www.googleapis.com/youtube/v3/search');
  endpoint.searchParams.set('part', 'snippet');
  endpoint.searchParams.set('q', cleanQuery);
  endpoint.searchParams.set('type', 'video');
  endpoint.searchParams.set('maxResults', '4');
  endpoint.searchParams.set('safeSearch', 'strict');
  endpoint.searchParams.set('key', env.youtubeApiKey);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(endpoint.toString(), { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`YouTube API returned ${res.status}`);
    }
    const data = (await res.json()) as {
      items?: Array<{
        id?: { videoId?: string };
        snippet?: {
          title?: string;
          channelTitle?: string;
          thumbnails?: { medium?: { url?: string }; default?: { url?: string } };
        };
      }>;
    };

    const items = (data.items || [])
      .filter((item) => item.id?.videoId)
      .map((item) => ({
        id: item.id!.videoId!,
        title: item.snippet?.title || cleanQuery,
        channelTitle: item.snippet?.channelTitle || 'YouTube Creator',
        thumbnailUrl:
          item.snippet?.thumbnails?.medium?.url ||
          item.snippet?.thumbnails?.default?.url ||
          null,
        url: `https://www.youtube.com/watch?v=${item.id!.videoId!}`,
        source: 'youtube_api' as const,
        isVerified: true,
      }));

    if (items.length === 0) {
      return {
        query: cleanQuery,
        tutorials: [
          {
            id: 'search-fallback',
            title: `Search YouTube tutorials for "${cleanQuery}"`,
            channelTitle: 'YouTube Search',
            thumbnailUrl: null,
            url: fallbackSearchUrl,
            source: 'youtube_search_fallback',
            isVerified: false,
          },
        ],
        fallbackSearchUrl,
        providerConfigured: true,
        notice: 'No direct YouTube videos matched; providing a manual search link.',
      };
    }

    return {
      query: cleanQuery,
      tutorials: items,
      fallbackSearchUrl,
      providerConfigured: true,
    };
  } finally {
    clearTimeout(timer);
  }
}
