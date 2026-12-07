import { z } from "zod";

const braveResponseSchema = z.object({
  web: z.object({
    results: z.array(z.object({
      title: z.string().optional(),
      url: z.string().url(),
      description: z.string().optional(),
    })).optional(),
  }).optional(),
});

export type SearchCandidate = {
  title?: string;
  url: string;
  description?: string;
};

export async function searchPublicWeb(query: string, count = 10): Promise<SearchCandidate[]> {
  const apiKey = process.env.SEARCH_PROVIDER_API_KEY;
  if (!apiKey) throw new Error("Search provider is not configured");

  const params = new URLSearchParams({ q: query, count: String(Math.min(count, 20)) });
  const response = await fetch(`https://api.search.brave.com/res/v1/web/search?${params}`, {
    headers: {
      Accept: "application/json",
      "X-Subscription-Token": apiKey,
    },
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Search provider returned ${response.status}`);
  const parsed = braveResponseSchema.parse(await response.json());
  return parsed.web?.results?.map((result) => ({
    title: result.title,
    url: result.url,
    description: result.description,
  })) ?? [];
}
