import { useMemo } from "react";
import { useGetCategories, getGetCategoriesQueryKey } from "@workspace/api-client-react";
import { CATEGORIES } from "./data";

export interface MergedCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  isCustom: boolean;
}

export function useCategoryList() {
  const { data: dbCategories = [], isLoading } = useGetCategories({
    query: { queryKey: getGetCategoriesQueryKey(), staleTime: 30_000 },
  });

  const categories = useMemo<MergedCategory[]>(() => {
    const defaults = CATEGORIES.map((c) => {
      const db = dbCategories.find((d) => d.id === c.id);
      return {
        id: c.id,
        name: db?.name || c.name,
        description: db?.description || c.description,
        image: db?.imageUrl || c.image,
        isCustom: false,
      };
    });

    const customOnes = dbCategories
      .filter((d) => !CATEGORIES.find((c) => c.id === d.id))
      .map((d) => ({
        id: d.id,
        name: d.name,
        description: d.description || "",
        image: d.imageUrl || "",
        isCustom: true,
      }));

    return [...defaults, ...customOnes];
  }, [dbCategories]);

  return { categories, isLoading };
}
