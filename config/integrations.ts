import "server-only";
import { normaliseWhatsAppNumber } from "./business";

/**
 * Server-only integration configuration. Never import this from a client component —
 * the `server-only` import makes the build fail if that happens.
 */
export const integrations = {
  drugsetu: {
    baseUrl: (process.env.DRUGSETU_API_BASE_URL || "https://api.drugsetu.com/v1").replace(/\/$/, ""),
    apiKey: process.env.DRUGSETU_API_KEY || "",
    /** Plan maximum page size for list endpoints (paid plan: 10). */
    pageSize: Number(process.env.DRUGSETU_PAGE_SIZE || 10),
    /** Parallel upstream requests per server instance. */
    /** Minimum gap between upstream requests (Starter plan allows 1 request/second). */
    minIntervalMs: Number(process.env.DRUGSETU_MIN_INTERVAL_MS || 1100),
    /** Hard cap on upstream requests per minute per server instance. */
    maxPerMinute: Number(process.env.DRUGSETU_MAX_PER_MINUTE || 45),
    timeoutMs: 10_000,
    /**
     * How long DrugSetu responses are reused from the Next.js data cache before
     * being fetched again (seconds). Every upstream call counts against the plan's
     * request quota, so these are deliberately long; catalogue data changes rarely.
     */
    revalidate: Number(process.env.DRUGSETU_LIST_CACHE_HOURS || 24) * 3600, // product list pages
    detailRevalidate: Number(process.env.DRUGSETU_DETAIL_CACHE_HOURS || 24) * 3600, // one product (7 days)
    searchRevalidate: Number(process.env.DRUGSETU_SEARCH_CACHE_HOURS || 24) * 3600, // search results
    categoriesRevalidate: Number(process.env.DRUGSETU_CATEGORIES_CACHE_HOURS || 24) * 3600, // category list (7 days)
    /** Add photos to search results (1 detail request per result, cached for detailRevalidate). */
    searchImages: process.env.DRUGSETU_SEARCH_IMAGES !== "0",
  },
  groq: {
    apiKey: process.env.GROQ_API_KEY || "",
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    baseUrl: "https://api.groq.com/openai/v1",
    timeoutMs: 20_000,
  },
  whatsapp: {
    ownerNumber: normaliseWhatsAppNumber(
      process.env.WHATSAPP_OWNER_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_OWNER_NUMBER,
    ),
  },
} as const;

export function isDrugsetuConfigured() {
  return integrations.drugsetu.apiKey.length > 0;
}

export function isGroqConfigured() {
  return integrations.groq.apiKey.length > 0;
}
