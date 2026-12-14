import { env } from '../../config/env.js';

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

export interface ProductDiscoveryResponse {
  query: string;
  products: ProductResult[];
  fallbackSearchUrl: string;
  providerConfigured: boolean;
  notice?: string;
}

export function buildGoogleShoppingSearchUrl(query: string): string {
  return `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(query)}`;
}

export async function discoverProducts(query: string): Promise<ProductDiscoveryResponse> {
  const cleanQuery = query.trim();
  const fallbackSearchUrl = buildGoogleShoppingSearchUrl(cleanQuery);

  if (!env.searchProviderApiKey) {
    return {
      query: cleanQuery,
      products: [
        {
          id: 'shopping-fallback',
          title: `Search products for "${cleanQuery}"`,
          price: null,
          merchant: 'Google Shopping Search',
          imageUrl: null,
          url: fallbackSearchUrl,
          source: 'search_fallback',
          isVerified: false,
        },
      ],
      fallbackSearchUrl,
      providerConfigured: false,
      notice:
        'SEARCH_PROVIDER_API_KEY is not configured. Showing a clearly labeled shopping search link instead of live merchant listings.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('https://google.serper.dev/shopping', {
      method: 'POST',
      headers: {
        'X-API-KEY': env.searchProviderApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ q: cleanQuery, num: 4 }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Search provider returned ${res.status}`);
    }

    const data = (await res.json()) as {
      shopping?: Array<{
        title?: string;
        price?: string;
        source?: string;
        imageUrl?: string;
        link?: string;
      }>;
    };

    const products = (data.shopping || [])
      .filter((item) => item.link && item.title)
      .slice(0, 4)
      .map((item, idx) => ({
        id: `prod-${idx + 1}`,
        title: item.title!,
        price: item.price || null,
        merchant: item.source || 'Online Merchant',
        imageUrl: item.imageUrl || null,
        url: item.link!,
        source: 'search_api' as const,
        isVerified: true,
      }));

    if (products.length === 0) {
      return {
        query: cleanQuery,
        products: [
          {
            id: 'shopping-fallback',
            title: `Search products for "${cleanQuery}"`,
            price: null,
            merchant: 'Google Shopping Search',
            imageUrl: null,
            url: fallbackSearchUrl,
            source: 'search_fallback',
            isVerified: false,
          },
        ],
        fallbackSearchUrl,
        providerConfigured: true,
        notice: 'No live shopping listings matched; providing a manual search link.',
      };
    }

    return {
      query: cleanQuery,
      products,
      fallbackSearchUrl,
      providerConfigured: true,
    };
  } finally {
    clearTimeout(timer);
  }
}
