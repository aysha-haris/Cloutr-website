import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { PRODUCTS, CATEGORIES } from "@/lib/data";
import ProductCard from "@/components/cards/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const SORT_OPTIONS = [
  { label: "Trending", value: "trending" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Top Rated", value: "rating" },
];

const PRICE_RANGES = [
  { label: "All Prices", min: 0, max: Infinity },
  { label: "Under $20", min: 0, max: 20 },
  { label: "$20 – $50", min: 20, max: 50 },
  { label: "$50 – $100", min: 50, max: 100 },
  { label: "Over $100", min: 100, max: Infinity },
];

export default function Shop() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState("trending");
  const [priceRange, setPriceRange] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const allCategories = [{ id: "all", name: "All" }, ...CATEGORIES];
  const selectedPrice = PRICE_RANGES[priceRange];

  const filtered = useMemo(() => {
    let list = [...PRODUCTS];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.title.toLowerCase().includes(q));
    }
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }
    list = list.filter((p) => p.price >= selectedPrice.min && p.price < selectedPrice.max);
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [search, activeCategory, sortBy, priceRange]);

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("all");
    setSortBy("trending");
    setPriceRange(0);
  };

  const hasActiveFilters = search || activeCategory !== "all" || sortBy !== "trending" || priceRange !== 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-[hsl(270,40%,97%)] via-[hsl(340,60%,97%)] to-[hsl(20,80%,97%)] py-16 px-4">
        <div className="container mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary/70 mb-4 px-4 py-1.5 rounded-full bg-primary/8 border border-primary/15">
              Shop All Finds
            </span>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
              Everything You'll Love
            </h1>
            <p className="text-muted-foreground text-lg max-w-lg mx-auto">
              Browse our full collection of curated picks across fashion, beauty, home, and more.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-8 max-w-xl mx-auto relative"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="pl-11 pr-10 h-12 rounded-full border-primary/20 bg-white/80 backdrop-blur-sm focus-visible:ring-primary/30 text-sm shadow-sm"
              data-testid="input-shop-search"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                data-testid="button-clear-search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide flex-nowrap">
              {allCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  data-testid={`button-filter-${cat.id}`}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border
                    ${activeCategory === cat.id
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-white text-foreground border-border hover:border-primary/40 hover:text-primary"
                    }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full border-border gap-2 text-sm"
                onClick={() => setShowFilters((v) => !v)}
                data-testid="button-toggle-filters"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </Button>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-primary hover:underline"
                  data-testid="button-clear-filters"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white rounded-2xl border border-border p-5 grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Price Range</p>
                <div className="flex flex-wrap gap-2">
                  {PRICE_RANGES.map((range, i) => (
                    <button
                      key={i}
                      onClick={() => setPriceRange(i)}
                      data-testid={`button-price-${i}`}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200
                        ${priceRange === i
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-foreground border-border hover:border-primary/40"
                        }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Sort By</p>
                <div className="flex flex-wrap gap-2">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setSortBy(opt.value)}
                      data-testid={`button-sort-${opt.value}`}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200
                        ${sortBy === opt.value
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-foreground border-border hover:border-primary/40"
                        }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground" data-testid="text-result-count">
              {filtered.length} {filtered.length === 1 ? "find" : "finds"}
              {activeCategory !== "all" && ` in ${allCategories.find((c) => c.id === activeCategory)?.name}`}
            </p>
          </div>
        </div>

        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <p className="text-4xl mb-4">✨</p>
            <p className="text-lg font-medium text-foreground mb-2">No finds match your search</p>
            <p className="text-sm text-muted-foreground mb-6">Try a different keyword or clear your filters.</p>
            <Button variant="outline" onClick={clearFilters} className="rounded-full" data-testid="button-empty-clear">
              Clear Filters
            </Button>
          </motion.div>
        ) : (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
