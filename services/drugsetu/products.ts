import "server-only";
import { cache } from "react";
import { integrations } from "@/config/integrations";
import type { Medicine } from "@/types/medicine";
import { DrugsetuError, drugsetuRequest } from "./client";
import { isProductId } from "./ids";
import { normalizeProduct } from "./normalizers";
import { rawProductSchema } from "./types";

/** GET /products/:id — cached per request (React cache) and in the Next data cache. */
export const getProduct = cache(async (id: string): Promise<Medicine> => {
  if (!isProductId(id)) throw new DrugsetuError("not_found", `Invalid product id ${id}`, 404);
  const raw = await drugsetuRequest({
    path: `/products/${encodeURIComponent(id)}`,
    schema: rawProductSchema,
    revalidate: integrations.drugsetu.detailRevalidate,
  });
  return normalizeProduct(raw);
});
