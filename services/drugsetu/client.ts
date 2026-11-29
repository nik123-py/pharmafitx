import "server-only";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import type { z } from "zod";
import { integrations } from "@/config/integrations";

export type DrugsetuErrorCode =
  | "not_configured"
  | "unauthorized"
  | "rate_limited"
  | "timeout"
  | "not_found"
  | "bad_request"
  | "upstream"
  | "malformed";

export class DrugsetuError extends Error {
  constructor(
    public code: DrugsetuErrorCode,
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "DrugsetuError";
  }
}

/** Public, user-safe messages (never leak upstream internals to the browser). */
export const drugsetuErrorMessages: Record<DrugsetuErrorCode, string> = {
  not_configured: "The live product catalogue is unavailable right now.",
  unauthorized: "The live product catalogue is unavailable right now.",
  rate_limited: "The catalogue is receiving many requests. Please retry in a moment.",
  timeout: "The catalogue took too long to respond. Please retry.",
  not_found: "We couldn't find that product in the catalogue.",
  bad_request: "That search couldn't be processed. Try different keywords.",
  upstream: "The product catalogue is temporarily unavailable. Please retry shortly.",
  malformed: "The catalogue returned an unexpected response. Please retry shortly.",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Plan rate limit (Starter: 1 request/second). Requests from this server instance
 * run strictly one at a time, each starting at least DRUGSETU_MIN_INTERVAL_MS after
 * the previous one, so a page that needs several lookups never fires them in parallel.
 */
interface Throttle {
  chain: Promise<unknown>;
  lastStart: number;
  recent: number[];
  pausedUntil: number;
}
// Next.js bundles pages and route handlers separately, so module-level variables would
// give each bundle its own queue. Keep one shared state per server process instead.
const g = globalThis as typeof globalThis & { __drugsetuThrottle?: Throttle };
const state: Throttle = (g.__drugsetuThrottle ??= { chain: Promise.resolve(), lastStart: 0, recent: [], pausedUntil: 0 });

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = state.chain.then(async () => {
    // Gap is measured from when the previous request FINISHED, so slow connections
    // can't squeeze two arrivals at DrugSetu into the same second.
    const wait = state.lastStart + integrations.drugsetu.minIntervalMs - Date.now();
    if (wait > 0) await sleep(wait);
    try {
      return await task();
    } finally {
      state.lastStart = Date.now();
    }
  });
  state.chain = run.catch(() => undefined);
  return run;
}

/**
 * Guardrails that keep usage inside DrugSetu's policy (on-demand use, no spikes):
 *  - a per-instance cap of DRUGSETU_MAX_PER_MINUTE upstream requests per minute;
 *  - after a 401/403 the client stops calling for 15 minutes, after a 429 for 2,
 *    instead of retrying into a restriction.
 */
function takeBudget(path: string) {
  const now = Date.now();
  if (now < state.pausedUntil) {
    throw new DrugsetuError("rate_limited", `DrugSetu calls paused for ${Math.ceil((state.pausedUntil - now) / 1000)}s (${path})`);
  }
  while (state.recent.length && now - state.recent[0] > 60_000) state.recent.shift();
  if (state.recent.length >= integrations.drugsetu.maxPerMinute) {
    throw new DrugsetuError("rate_limited", `Local DrugSetu budget reached (${path})`);
  }
  state.recent.push(now);
}

function pause(ms: number) {
  state.pausedUntil = Math.max(state.pausedUntil, Date.now() + ms);
}

type Query = Record<string, string | number | undefined | null>;

interface RequestOptions<T> {
  path: string;
  query?: Query;
  schema: z.ZodType<T>;
  /** Next.js data-cache revalidation in seconds. */
  revalidate?: number;
  retries?: number;
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(integrations.drugsetu.baseUrl + path);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  return url.toString();
}

/** Performs the network call (throttled, budgeted) and returns the raw JSON body. */
async function fetchJson(url: string, path: string, apiKey: string, retries: number): Promise<unknown> {
  const { timeoutMs } = integrations.drugsetu;
  for (let attempt = 0; ; attempt++) {
    const res = await enqueue(async () => {
      takeBudget(path);
      try {
        return await fetch(url, {
          headers: { "X-API-Key": apiKey, Accept: "application/json" },
          signal: AbortSignal.timeout(timeoutMs),
          cache: "no-store", // caching happens one level up, outside the queue
        });
      } catch (err) {
        const name = (err as Error)?.name;
        if (name === "TimeoutError" || name === "AbortError") {
          throw new DrugsetuError("timeout", `DrugSetu timed out: ${path}`);
        }
        throw new DrugsetuError("upstream", `DrugSetu network error: ${(err as Error)?.message}`);
      }
    }).catch((e: unknown) => e as DrugsetuError);

    if (res instanceof DrugsetuError) {
      if (attempt < retries && (res.code === "timeout" || res.code === "upstream")) {
        await sleep(600 * (attempt + 1));
        continue;
      }
      throw res;
    }

    if (res.status === 429) {
      pause(120_000);
      throw new DrugsetuError("rate_limited", `DrugSetu 429 for ${path}`, 429);
    }
    if (res.status >= 500) {
      if (attempt < retries) {
        await sleep(1500);
        continue;
      }
      throw new DrugsetuError("upstream", `DrugSetu ${res.status} for ${path}`, res.status);
    }
    if (res.status === 401 || res.status === 403) {
      pause(15 * 60_000);
      throw new DrugsetuError("unauthorized", `DrugSetu rejected the API key (${res.status})`, res.status);
    }
    if (res.status === 404) throw new DrugsetuError("not_found", `Not found: ${path}`, 404);
    if (res.status === 400) {
      let detail = "";
      try {
        detail = JSON.stringify(((await res.json()) as { message?: unknown }).message);
      } catch {
        /* ignore */
      }
      throw new DrugsetuError("bad_request", `DrugSetu 400 for ${path} ${detail}`, 400);
    }
    if (!res.ok) throw new DrugsetuError("upstream", `DrugSetu ${res.status} for ${path}`, res.status);

    try {
      return await res.json();
    } catch {
      throw new DrugsetuError("malformed", `DrugSetu returned non-JSON for ${path}`);
    }
  }
}

export async function drugsetuRequest<T>({
  path,
  query,
  schema,
  revalidate = integrations.drugsetu.revalidate,
  retries = 1,
}: RequestOptions<T>): Promise<T> {
  // Never call DrugSetu while building or prerendering: data is fetched only for real
  // visitors (and then served from the cache), so a deploy can't cause a burst.
  await connection();
  const { apiKey } = integrations.drugsetu;
  if (!apiKey) throw new DrugsetuError("not_configured", "DRUGSETU_API_KEY is not set");

  const url = buildUrl(path, query);
  // Short-term cache (Terms of Use s.12.8). A cache hit returns immediately and never
  // enters the 1-request-per-second queue; failures are not cached.
  const json = await unstable_cache(() => fetchJson(url, path, apiKey, retries), ["drugsetu-v1", url], {
    revalidate,
  })();

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    console.error("[drugsetu] schema mismatch", path, parsed.error.issues.slice(0, 5));
    throw new DrugsetuError("malformed", `DrugSetu response for ${path} did not match the expected schema`);
  }
  return parsed.data;
}
