import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { PackArt, type PackKind } from "@/components/ui/pack-art";
import { ProductCard, ProductCardSkeleton } from "@/components/products/product-card";
import { RequestProduct } from "@/components/products/request-product";
import { getAllCategories, getPopularProducts } from "@/services/drugsetu";
import { displayCategoryName } from "@/services/drugsetu/normalizers";
import type { Category, MedicineSummary } from "@/types/medicine";

function SectionTitle({ title, href, linkLabel }: { title: string; href: string; linkLabel: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1.5 text-[0.95rem] font-semibold text-brand hover:text-brand-dark">
        {linkLabel} <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

/* ------------------------- Categories: image tiles ------------------------ */

const TILE_KINDS: PackKind[] = ["blister", "bottle", "jar", "box"];

export async function CategoryTiles() {
  let categories: Category[] = [];
  try {
    categories = (await getAllCategories()).slice(0, 4);
  } catch {
    return null; // Catalogue unavailable: the page stays useful without this section.
  }
  if (!categories.length) return null;

  return (
    <section className="container-page mt-20 sm:mt-24">
      <SectionTitle title="Shop by category" href="/categories" linkLabel="All categories" />
      <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.05}>
            <Link
              href={`/categories/${c.id}`}
              className={`group relative block aspect-[4/5] overflow-hidden rounded-[1.75rem] ${i % 2 ? "bg-tint-strong" : "bg-tint"}`}
            >
              <div aria-hidden className="absolute left-1/2 top-[38%] size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/55" />
              <PackArt
                kind={TILE_KINDS[i % TILE_KINDS.length]}
                className="absolute inset-x-0 top-[6%] h-[72%] w-full transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 sm:inset-x-3.5 sm:bottom-3.5">
                <span className="truncate text-sm font-semibold sm:text-base">{displayCategoryName(c.name)}</span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="size-4" />
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function CategoryTilesSkeleton() {
  return (
    <section className="container-page mt-20 sm:mt-24">
      <div className="skeleton h-10 w-64" />
      <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton aspect-[4/5] rounded-[1.75rem]" />
        ))}
      </div>
    </section>
  );
}

/* ---------------------------- Popular products ---------------------------- */

export async function PopularProducts() {
  let products: MedicineSummary[] = [];
  let unavailable = false;
  try {
    products = (await getPopularProducts(8)).slice(0, 4);
  } catch {
    unavailable = true;
  }

  return (
    <section className="container-page mt-20 sm:mt-24">
      <SectionTitle title="Popular products" href="/products" linkLabel="View all" />
      {unavailable || products.length === 0 ? (
        // When the live catalogue is down, buyers can still build an enquiry by name.
        <RequestProduct className="mt-7" />
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.05}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

export function PopularProductsSkeleton() {
  return (
    <section className="container-page mt-20 sm:mt-24">
      <div className="skeleton h-10 w-64" />
      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------ Steps strip ------------------------------ */

const steps = [
  { title: "Pick products", text: "Search, browse or request by name" },
  { title: "Add quantities", text: "Any units, any volume" },
  { title: "Send on WhatsApp", text: "We reply with a quote" },
];

export function StepsStrip() {
  return (
    <section className="container-page mt-20 sm:mt-24">
      <div className="flex flex-col gap-8 rounded-[2rem] bg-brand p-8 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl lg:max-w-[14rem]">Quote in three steps</h2>
        <ol className="grid flex-1 gap-5 sm:grid-cols-3 lg:max-w-3xl">
          {steps.map((s, i) => (
            <li key={s.title} className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-lg font-bold text-on-accent">
                {i + 1}
              </span>
              <span className="flex flex-col">
                <span className="font-semibold">{s.title}</span>
                <span className="text-sm text-white/75">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
