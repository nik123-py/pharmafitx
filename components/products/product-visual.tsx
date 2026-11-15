"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { PackArt, packKindFor } from "@/components/ui/pack-art";

/**
 * Shows the DrugSetu product image when one exists; otherwise an illustrative
 * pack for the dosage form, captioned so it is never mistaken for a product photo.
 */
export function ProductVisual({
  image,
  name,
  dosageForm,
  className,
  size = "md",
}: {
  image?: string;
  name: string;
  dosageForm?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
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
        <img
          src={image}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-[8%] mix-blend-multiply"
        />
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
