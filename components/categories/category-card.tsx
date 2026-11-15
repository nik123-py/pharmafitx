import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/types/medicine";
import { displayCategoryName } from "@/services/drugsetu/normalizers";
import { PackArt, type PackKind } from "@/components/ui/pack-art";
import { cn } from "@/lib/utils/cn";

const KINDS: PackKind[] = ["blister", "bottle", "jar", "box"];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Picture tile: packaging illustration plus the category name. */
export function CategoryCard({ category }: { category: Category }) {
  const name = displayCategoryName(category.name);
  const h = hash(category.id);
  return (
    <Link
      href={`/categories/${category.id}`}
      className={cn(
        "group relative block aspect-[4/5] overflow-hidden rounded-[1.75rem]",
        h % 2 ? "bg-tint-strong" : "bg-tint",
      )}
    >
      <div aria-hidden className="absolute left-1/2 top-[38%] size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/55" />
      <PackArt
        kind={KINDS[h % KINDS.length]}
        className="absolute inset-x-0 top-[6%] h-[72%] w-full transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3">
        <span className="line-clamp-2 text-sm font-semibold leading-snug sm:text-base">{name}</span>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white transition-transform group-hover:translate-x-0.5">
          <ArrowRight className="size-4" />
        </span>
      </span>
    </Link>
  );
}
