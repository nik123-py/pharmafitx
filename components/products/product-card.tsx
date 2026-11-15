import Link from "next/link";
import type { MedicineSummary } from "@/types/medicine";
import { ProductVisual } from "./product-visual";
import { AddIconButton } from "./add-to-enquiry";

export function SpecChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex max-w-full items-center truncate rounded-full border border-line bg-white px-2.5 py-1 text-[0.72rem] font-medium text-ink/80">
      {children}
    </span>
  );
}

/** Image-led card: picture, name, one line of detail, add button. */
export function ProductCard({ product }: { product: MedicineSummary }) {
  const href = `/products/${product.id}`;
  const detail = [product.strength, product.manufacturer].filter(Boolean).join(" · ") || product.composition;
  return (
    <article className="group flex h-full flex-col gap-3.5">
      <Link href={href} className="relative block" aria-label={`View ${product.name}`}>
        <ProductVisual
          image={product.image}
          name={product.name}
          dosageForm={product.dosageForm}
          className="aspect-square w-full border border-line transition-shadow duration-300 group-hover:shadow-lift"
        />
        {product.dosageForm && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-brand shadow-sm">
            {product.dosageForm}
          </span>
        )}
      </Link>
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <h3 className="text-[0.98rem] font-semibold leading-snug">
            <Link href={href} className="line-clamp-2 hover:text-brand">
              {product.name}
            </Link>
          </h3>
          {detail && <p className="mt-1 truncate text-sm text-muted">{detail}</p>}
        </div>
        <AddIconButton product={product} />
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col gap-3.5">
      <div className="skeleton aspect-square w-full rounded-3xl" />
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-4/5" />
          <div className="skeleton h-3 w-1/2" />
        </div>
        <div className="skeleton size-11 rounded-full" />
      </div>
    </div>
  );
}
