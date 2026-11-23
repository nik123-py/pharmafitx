"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { PackArt, packKindFor } from "@/components/ui/pack-art";

/** Only DrugSetu's image host is configured for optimisation in next.config.ts. */
function isOptimisable(src: string) {
  try {
    const u = new URL(src);
    return u.protocol === "https:" && u.hostname === "img.drugsetu.com" && u.pathname.startsWith("/product-images/");
  } catch {
    return false;
  }
}

const SIZES = {
  sm: "96px",
  md: "(max-width: 1024px) 50vw, 25vw",
  lg: "(max-width: 1024px) 90vw, 45vw",
} as const;

/**
 * Shows the DrugSetu product photo when one exists (resized and served as
 * AVIF/WebP by next/image); otherwise an illustrative pack for the dosage form,
 * captioned so it is never mistaken for a product photo.
 */
export function ProductVisual({
  image,
  name,
  dosageForm,
  className,
  size = "md",
  priority = false,
}: {
  image?: string;
  name: string;
  dosageForm?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Load immediately (above-the-fold images, e.g. the product page photo). */
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = image && !failed;

  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden bg-surface",
        size === "sm" ? "rounded-xl" : "rounded-3xl",
        className,
      )}
    >
      {showImage ? (
        <div className="absolute inset-[8%]">
          <Image
            src={image}
            alt={name}
            fill
            sizes={SIZES[size]}
            preload={priority}
            loading={priority ? "eager" : "lazy"}
            unoptimized={!isOptimisable(image)}
            onError={() => setFailed(true)}
            className="object-contain mix-blend-multiply"
          />
        </div>
      ) : (
        <>
          <PackArt kind={packKindFor(dosageForm, name)} className="h-full w-full" />
          {size !== "sm" && (
            <span className="absolute bottom-3 right-3 rounded-full bg-white/85 px-2 py-0.5 text-[0.62rem] font-medium uppercase tracking-[0.12em] text-muted">
              Illustration
            </span>
          )}
        </>
      )}
    </div>
  );
}
