import "server-only";
import { cache } from "react";
import { z } from "zod";
import { integrations } from "@/config/integrations";
import type { Category, MedicineSummary, ProductType } from "@/types/medicine";
import { correctSpelling, matchTopic, topicsForCategory } from "@/lib/search/vocabulary";
import { drugsetuRequest } from "./client";
import { normalizeSearchItem, toSummary } from "./normalizers";
import { getProduct } from "./products";
import { rawSearchItemSchema } from "./types";

const searchSchema = z.array(rawSearchItemSchema);

/** At most this many results get a photo lookup (1 request each, cached for a week). */
const ENRICH_LIMIT = 8;
/** Generic names searched for a plain-language query or a category page. */
const TERMS_PER_TOPIC = 3;

/** DrugSetu limits `q` to 1–100 characters. */
export function sanitiseQuery(q: string) {
  return q.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export interface SearchResult {
  items: MedicineSummary[];
  /** Set when a plain-language query was expanded, e.g. "antibiotics". */
  topic?: { label: string; terms: string[] };
  /** Set when a misspelt query was corrected. */
  correctedTo?: string;
}

/**
 * GET /products/search — matches brand/product name, composition (generic / salt)
 * and marketing company (manufacturer). Top 10 matches, no pagination.
 */
async function rawSearch(q: string, type?: ProductType): Promise<MedicineSummary[]> {
  const res = await drugsetuRequest({
    path: "/products/search",
    query: { q, type },
    schema: searchSchema,
    revalidate: integrations.drugsetu.searchRevalidate,
  });
  return res.map(normalizeSearchItem);
}

/** Search results carry no photo, pack or category: fill them in from the (cached) detail. */
async function enrich(items: MedicineSummary[], limit = ENRICH_LIMIT): Promise<MedicineSummary[]> {
  if (!integrations.drugsetu.searchImages) return items;
  return Promise.all(
    items.map((item, i) =>
      i >= limit
        ? item
        : getProduct(item.id)
            .then((full) => ({ ...item, ...toSummary(full) }))
            .catch(() => item),
    ),
  );
}

/** Runs several searches and interleaves them so every generic gets a share of the list. */
async function searchMany(terms: string[], type?: ProductType, max = 24): Promise<MedicineSummary[]> {
  const settled = await Promise.allSettled(terms.map((t) => rawSearch(t, type)));
  const lists = settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  if (!lists.length) {
    const failure = settled.find((r): r is PromiseRejectedResult => r.status === "rejected");
    throw failure?.reason ?? new Error("Search failed");
  }
  const seen = new Set<string>();
  const out: MedicineSummary[] = [];
  for (let i = 0; out.length < max && lists.some((l) => i < l.length); i++) {
    for (const l of lists) {
      const item = l[i];
      if (item && !seen.has(item.id) && out.length < max) {
        seen.add(item.id);
        out.push(item);
      }
    }
  }
  return out;
}

/**
 * Catalogue search that understands everyday words:
 *  - "antibiotics", "sugar", "BP tablets" → searches the matching generics
 *  - "amoxicilin" (typo) with no results → retries with "amoxicillin"
 *  - anything else → plain DrugSetu search
 */
export async function searchProducts(q: string, type?: ProductType): Promise<SearchResult> {
  const query = sanitiseQuery(q);
  if (!query) return { items: [] };

  const topic = matchTopic(query);
  if (topic) {
    const terms = topic.terms.slice(0, TERMS_PER_TOPIC);
    const [byTerms, byQuery] = await Promise.all([
      searchMany(terms, type),
      // Products that merely mention the word (e.g. herbal "antibiotic" capsules) go last.
      rawSearch(query, type).catch(() => [] as MedicineSummary[]),
    ]);
    const seen = new Set(byTerms.map((p) => p.id));
    const items = [...byTerms, ...byQuery.filter((p) => !seen.has(p.id))].slice(0, 24);
    return { items: await enrich(items), topic: { label: topic.label, terms } };
  }

  let items = await rawSearch(query, type);
  let correctedTo: string | undefined;
  if (!items.length) {
    const fix = correctSpelling(query);
    if (fix) {
      const fixedTopic = matchTopic(fix);
      if (fixedTopic) return searchProducts(fix, type).then((r) => ({ ...r, correctedTo: fix }));
      items = await rawSearch(fix, type);
      if (items.length) correctedTo = fix;
    }
  }
  return { items: await enrich(items), correctedTo };
}

/**
 * Products for a category page. DrugSetu has no category filter, so the page shows
 * the medicines its vocabulary topics name (e.g. Anti Infectives → amoxicillin,
 * azithromycin…). Categories without a topic fall back to searching their name.
 */
export async function getCategoryProducts(category: Category, type?: ProductType): Promise<SearchResult> {
  const topics = topicsForCategory(category.name);
  const terms = topics.length
    ? [...new Set(topics.flatMap((t) => t.terms.slice(0, 2)))].slice(0, 4)
    : [category.name.replace(/&.*$/, "").trim()];
  const items = await enrich(await searchMany(terms, type, 24));
  // Products DrugSetu files under this exact category go first.
  const inCategory = items.filter((p) => p.categoryId === category.id);
  const others = items.filter((p) => p.categoryId !== category.id);
  return { items: [...inCategory, ...others], topic: { label: category.name, terms } };
}

/** Generics used for "popular products" (homepage and the catalogue before a search). */
const POPULAR_TERMS = ["paracetamol", "azithromycin", "pantoprazole"];

/**
 * Popular products without paging through the catalogue: a few cached searches for
 * widely traded generics, products with photos first.
 */
export const getPopularProducts = cache(async (count = 12): Promise<MedicineSummary[]> => {
  const items = await enrich(await searchMany(POPULAR_TERMS, "drug", count), count);
  return [...items.filter((p) => p.image), ...items.filter((p) => !p.image)];
});
