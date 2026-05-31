import { useMemo } from "react";
import { useGetProductOverrides, useGetAffiliateLinks, getGetProductOverridesQueryKey, getGetAffiliateLinksQueryKey } from "@workspace/api-client-react";
import { PRODUCTS } from "./data";

export interface MergedProduct {
  id: number;
  title: string;
  category: string;
  price: number;
  rating: number;
  image: string;
  affiliateUrl: string;
  hasOverride: boolean;
}

export function useProductList() {
  const { data: overrides = [], isLoading: overridesLoading } = useGetProductOverrides({
    query: { queryKey: getGetProductOverridesQueryKey(), staleTime: 30_000 },
  });
  const { data: links = [], isLoading: linksLoading } = useGetAffiliateLinks({
    query: { queryKey: getGetAffiliateLinksQueryKey(), staleTime: 30_000 },
  });

  const products = useMemo<MergedProduct[]>(() => {
    return PRODUCTS.map((p) => {
      const override = overrides.find((o) => o.productId === p.id);
      const link = links.find((l) => l.productId === p.id);
      return {
        id: p.id,
        title: override?.title || p.title,
        category: override?.category || p.category,
        price: link?.price ?? p.price,
        rating: p.rating,
        image: override?.imageUrl || p.image,
        affiliateUrl: link?.url || "",
        hasOverride: !!(override || link),
      };
    });
  }, [overrides, links]);

  return { products, isLoading: overridesLoading || linksLoading };
}
