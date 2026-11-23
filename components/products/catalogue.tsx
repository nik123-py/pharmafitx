"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Pill, RotateCcw, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import type { MedicineSummary, ProductType } from "@/types/medicine";
import { apiFetch, ApiClientError } from "@/lib/api/client";
import { useDebounce } from "@/hooks/use-debounce";
import { displayCategoryName } from "@/services/drugsetu/normalizers";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn } from "@/lib/utils/cn";
import { ProductCard, ProductCardSkeleton } from "./product-card";
import { RequestProduct } from "./request-product";
import { POPULAR_TOPICS, suggest, topicByLabel, type Suggestion } from "@/lib/search/vocabulary";

type Mode = "search" | "browse" | "category";

interface ApiPage {
  mode: Mode;
  topic?: { label: string; terms: string[] };
  correctedTo?: string;
  items: MedicineSummary[];
  nextCursor: string | null;
  hasNext: boolean;
  scanned?: number;
}

type Sort = "relevance" | "name-asc" | "name-desc";

interface ResultState {
  key: string;
  items: MedicineSummary[];
  nextCursor: string | null;
  hasNext: boolean;
  mode: Mode;
  topic?: { label: string; terms: string[] };
  correctedTo?: string;
  scanned: number;
  error: string | null;
}

const TYPES: Array<{ value: ProductType | "all"; label: string }> = [
  { value: "all", label: "All products" },
  { value: "drug", label: "Medicines" },
  { value: "non-med", label: "Healthcare & wellness" },
];

function uniqueSorted(values: Array<string | undefined>) {
  return [...new Set(values.filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b));
}

export function Catalogue({ categoryId, categoryName }: { categoryId?: string; categoryName?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const q = (params.get("q") ?? "").slice(0, 100);
  const typeParam = params.get("type");
  const type: ProductType | "all" = typeParam === "drug" || typeParam === "non-med" ? typeParam : "all";
  const key = `${q}|${type}|${categoryId ?? ""}`;

  const [input, setInput] = useState(q);
  // Wait until the buyer pauses typing: each search uses DrugSetu request quota.
  const debounced = useDebounce(input, 800);
  const [result, setResult] = useState<ResultState | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestions = useMemo(() => suggest(input), [input]);
  const fallbackSuggestions = useMemo(() => suggest(q, 6), [q]);

  // Client-side refinements of loaded results (DrugSetu has no server filters for these).
  const [manufacturer, setManufacturer] = useState("");
  const [dosageForm, setDosageForm] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<Sort>("relevance");

  const setParams = useCallback(
    (next: Record<string, string | null>) => {
      const sp = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(next)) {
        if (v) sp.set(k, v);
        else sp.delete(k);
      }
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  // Push debounced input into the URL (single source of truth for the query).
  useEffect(() => {
    const trimmed = debounced.trim();
    if (trimmed === q) return;
    if (trimmed.length > 0 && trimmed.length < 3) return; // wait for at least 3 characters
    setParams({ q: trimmed || null });
  }, [debounced, q, setParams]);

  // Fetch first page whenever the query / type / category changes.
  useEffect(() => {
    const ctrl = new AbortController();
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (type !== "all") sp.set("type", type);
    if (categoryId && !q) sp.set("category", categoryId);
    apiFetch<ApiPage>(`/api/products?${sp.toString()}`, { signal: ctrl.signal })
      .then((page) =>
        setResult({
          key,
          items: page.items,
          nextCursor: page.nextCursor,
          hasNext: page.hasNext,
          mode: page.mode,
          topic: page.topic,
          correctedTo: page.correctedTo,
          scanned: page.scanned ?? page.items.length,
          error: null,
        }),
      )
      .catch((err: unknown) => {
        if ((err as Error).name === "AbortError") return;
        setResult({
          key,
          items: [],
          nextCursor: null,
          hasNext: false,
          mode: q ? "search" : categoryId ? "category" : "browse",
          scanned: 0,
          error: err instanceof ApiClientError ? err.message : "Could not load products.",
        });
      });
    return () => ctrl.abort();
  }, [key, q, type, categoryId, reloadToken]);

  const loading = !result || result.key !== key;
  const current = loading ? null : result;

  const loadMore = async () => {
    if (!current?.nextCursor) return;
    setLoadingMore(true);
    const sp = new URLSearchParams({ cursor: current.nextCursor });
    if (type !== "all") sp.set("type", type);
    if (categoryId) sp.set("category", categoryId);
    try {
      const page = await apiFetch<ApiPage>(`/api/products?${sp.toString()}`);
      setResult((r) =>
        r && r.key === key
          ? {
              ...r,
              items: [...r.items, ...page.items.filter((p) => !r.items.some((x) => x.id === p.id))],
              nextCursor: page.nextCursor,
              hasNext: page.hasNext,
              scanned: r.scanned + (page.scanned ?? page.items.length),
            }
          : r,
      );
    } catch (err) {
      setResult((r) =>
        r ? { ...r, error: err instanceof ApiClientError ? err.message : "Could not load more products." } : r,
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const items = useMemo(() => current?.items ?? [], [current]);
  const manufacturers = useMemo(() => uniqueSorted(items.map((i) => i.manufacturer)), [items]);
  const forms = useMemo(() => uniqueSorted(items.map((i) => i.dosageForm)), [items]);
  const categories = useMemo(() => uniqueSorted(items.map((i) => i.categoryName)), [items]);

  const visible = useMemo(() => {
    let list = items.filter(
      (i) =>
        (!manufacturer || i.manufacturer === manufacturer) &&
        (!dosageForm || i.dosageForm === dosageForm) &&
        (!category || i.categoryName === category),
    );
    if (sort !== "relevance") {
      list = [...list].sort((a, b) => (sort === "name-asc" ? 1 : -1) * a.name.localeCompare(b.name));
    }
    return list;
  }, [items, manufacturer, dosageForm, category, sort]);

  const refinements = [manufacturer, dosageForm, category].filter(Boolean).length;
  const anyFilter = refinements > 0 || type !== "all" || !!q || sort !== "relevance";

  /** Run a search now (suggestion, chip or Enter) instead of waiting for the debounce. */
  const runSearch = (value: string) => {
    const v = value.trim().slice(0, 100);
    setInput(v);
    setSuggestOpen(false);
    setHighlight(-1);
    setParams({ q: v || null });
  };

  const pickSuggestion = (sg: Suggestion) => runSearch(sg.query);

  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const open = suggestOpen && suggestions.length > 0;
    if (e.key === "ArrowDown" && open) {
      e.preventDefault();
      setHighlight((h) => (h + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && open) {
      e.preventDefault();
      setHighlight((h) => (h <= 0 ? suggestions.length - 1 : h - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && highlight >= 0) pickSuggestion(suggestions[highlight]);
      else runSearch(input);
    } else if (e.key === "Escape") {
      setSuggestOpen(false);
    }
  };

  const clearAll = () => {
    setManufacturer("");
    setDosageForm("");
    setCategory("");
    setSort("relevance");
    setInput("");
    setParams({ q: null, type: null });
  };

  return (
    <div>
      {/* Search + controls */}
      <div className="rounded-3xl border border-line bg-white p-3 shadow-soft sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <label htmlFor="catalogue-search" className="sr-only">
              Search by medicine, brand, generic name or manufacturer
            </label>
            <input
              id="catalogue-search"
              type="text"
              inputMode="search"
              enterKeyHint="search"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setSuggestOpen(true);
                setHighlight(-1);
              }}
              onFocus={() => setSuggestOpen(true)}
              onBlur={() => {
                blurTimer.current = setTimeout(() => setSuggestOpen(false), 120);
              }}
              onKeyDown={onSearchKey}
              maxLength={100}
              placeholder="Try “antibiotics”, “fever”, a medicine or brand name"
              className="field h-12 rounded-full pl-11 pr-11"
              autoComplete="off"
              role="combobox"
              aria-expanded={suggestOpen && suggestions.length > 0}
              aria-controls="catalogue-suggestions"
              aria-autocomplete="list"
              aria-activedescendant={highlight >= 0 ? `suggestion-${highlight}` : undefined}
            />
            {suggestOpen && suggestions.length > 0 && (
              <ul
                id="catalogue-suggestions"
                role="listbox"
                className="absolute inset-x-0 top-[calc(100%+0.4rem)] z-30 overflow-hidden rounded-2xl border border-line bg-white py-1.5 shadow-lift"
              >
                {suggestions.map((sg, i) => (
                  <li
                    key={sg.kind + sg.label}
                    id={`suggestion-${i}`}
                    role="option"
                    aria-selected={i === highlight}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pickSuggestion(sg)}
                    onMouseEnter={() => setHighlight(i)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm",
                      i === highlight ? "bg-surface" : "hover:bg-surface",
                    )}
                  >
                    {sg.kind === "topic" ? (
                      <Sparkles className="size-4 shrink-0 text-accent" />
                    ) : (
                      <Pill className="size-4 shrink-0 text-brand" />
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      <span className="font-medium text-ink">{sg.label}</span>
                      {sg.hint && <span className="text-muted"> · {sg.hint}</span>}
                    </span>
                    <span className="hidden shrink-0 text-xs text-muted sm:inline">
                      {sg.kind === "topic" ? "Type of medicine" : "Generic"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:pb-0" role="tablist" aria-label="Product type">
            {TYPES.map((t) => (
              <button
                key={t.value}
                role="tab"
                aria-selected={type === t.value}
                onClick={() => setParams({ type: t.value === "all" ? null : t.value })}
                className={cn(
                  "h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors",
                  type === t.value ? "bg-brand text-white" : "bg-surface text-ink hover:bg-tint",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={cn(
              "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
              showFilters || refinements ? "border-brand-light bg-tint text-brand-dark" : "border-line text-ink hover:bg-surface",
            )}
          >
            <SlidersHorizontal className="size-4" /> Filters {refinements > 0 && `(${refinements})`}
          </button>
        </div>

        {showFilters && (
          <div className="mt-3 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <FilterSelect label="Manufacturer" value={manufacturer} onChange={setManufacturer} options={manufacturers} />
            <FilterSelect label="Dosage form" value={dosageForm} onChange={setDosageForm} options={forms} />
            {!categoryId && (
              <FilterSelect
                label="Category"
                value={category}
                onChange={setCategory}
                options={categories}
                format={displayCategoryName}
                emptyHint={current?.mode === "search" ? "Not available for these results" : undefined}
              />
            )}
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted">Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field h-11 py-0">
                <option value="relevance">{q ? "Best match" : "Catalogue order"}</option>
                <option value="name-asc">Name A–Z</option>
                <option value="name-desc">Name Z–A</option>
              </select>
            </label>
            <p className="text-xs leading-relaxed text-muted sm:col-span-2 lg:col-span-4">
              Filters refine the products currently loaded. Use search to look up a specific medicine, composition or
              manufacturer across the full catalogue.
            </p>
          </div>
        )}
      </div>

      {!q && !categoryId && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Popular:</span>
          {POPULAR_TOPICS.map((label) => {
            const t = topicByLabel(label);
            return (
              <button
                key={label}
                type="button"
                onClick={() => runSearch(t?.aliases[0] ?? label)}
                className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Status line */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p aria-live="polite">
          {loading
            ? "Loading products…"
            : current?.error && !items.length
              ? " "
              : current?.mode === "search" && current.topic
                ? `${visible.length} products for ${current.topic.label.toLowerCase()} — including ${current.topic.terms.join(", ")}`
                : current?.mode === "search" && current.correctedTo
                  ? `No exact match for “${q}” — showing ${visible.length} results for “${current.correctedTo}”`
                  : current?.mode === "search"
                    ? `${visible.length} of top ${items.length} matches for “${q}”`
                    : current?.mode === "category"
                      ? `${visible.length} product${visible.length === 1 ? "" : "s"} for ${categoryName ?? "this category"}${current.topic?.terms.length ? ` — including ${current.topic.terms.join(", ")}` : ""}`
                      : `Showing ${visible.length} product${visible.length === 1 ? "" : "s"}`}
        </p>
        {anyFilter && (
          <button onClick={clearAll} className="inline-flex items-center gap-1.5 font-medium text-brand hover:text-brand-dark">
            <RotateCcw className="size-3.5" /> Clear all
          </button>
        )}
      </div>

      {/* Results */}
      <div className="mt-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : current?.error && !items.length ? (
          <div className="grid gap-4">
            <ErrorState
              title="The live catalogue is unavailable right now"
              description="You can still send an enquiry: add the products you need by name below."
              action={
                <Button variant="outline" onClick={() => setReloadToken((t) => t + 1)}>
                  <RotateCcw className="size-4" /> Try again
                </Button>
              }
            />
            <RequestProduct />
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            title={items.length ? "No products match these filters" : q ? `No results for “${q}”` : "No products found yet"}
            description={
              items.length
                ? "Try removing a filter."
                : q
                  ? "Try a type of medicine such as “antibiotics” or “fever”, a generic name such as “Azithromycin”, or a manufacturer. You can also request it by name below."
                  : categoryId
                    ? "We couldn't find products for this category right now. Search above or request what you need by name below."
                    : "Please try again shortly."
            }
            action={
              !items.length && fallbackSuggestions.length ? (
                <div className="flex flex-wrap justify-center gap-2">
                  <span className="w-full text-sm text-muted">Did you mean:</span>
                  {fallbackSuggestions.map((sg) => (
                    <button
                      key={sg.label}
                      type="button"
                      onClick={() => pickSuggestion(sg)}
                      className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink hover:border-brand hover:text-brand"
                    >
                      {sg.label}
                    </button>
                  ))}
                </div>
              ) : items.length ? (
                <Button variant="outline" onClick={clearAll}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
            {loadingMore && Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={`s${i}`} />)}
          </div>
        )}

        {current?.error && items.length > 0 && (
          <p role="alert" className="mt-6 text-center text-sm text-danger">
            {current.error}
          </p>
        )}

        {!loading && current?.mode === "browse" && current.hasNext && visible.length > 0 && (
          <div className="mt-10 flex justify-center">
            <Button variant="outline" size="lg" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? <Loader2 className="size-4 animate-spin" /> : null}
              {loadingMore ? "Loading…" : "Load more products"}
            </Button>
          </div>
        )}
        {!loading && current?.mode === "search" && !current.topic && items.length >= 10 && (
          <p className="mt-8 text-center text-sm text-muted">
            Showing the top matches. Refine your search with a strength, dosage form or manufacturer for more specific
            results.
          </p>
        )}
      </div>

      {!loading && !(current?.error && !items.length) && <RequestProduct className="mt-14" />}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  format = (s: string) => s,
  emptyHint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  format?: (s: string) => string;
  emptyHint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field h-11 py-0"
        disabled={!options.length}
      >
        <option value="">{options.length ? `All (${options.length})` : (emptyHint ?? "No options in results")}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {format(o)}
          </option>
        ))}
      </select>
    </label>
  );
}
