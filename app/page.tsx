import { Suspense } from "react";
import { Hero } from "@/components/home/hero";
import {
  CategoryTiles,
  CategoryTilesSkeleton,
  PopularProducts,
  PopularProductsSkeleton,
  StepsStrip,
} from "@/components/home/sections";

// Catalogue sections are regenerated in the background at most every 6 hours (ISR).
export const revalidate = 21600;

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={<CategoryTilesSkeleton />}>
        <CategoryTiles />
      </Suspense>
      <Suspense fallback={<PopularProductsSkeleton />}>
        <PopularProducts />
      </Suspense>
      <StepsStrip />
    </>
  );
}
